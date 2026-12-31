#!/usr/bin/env node
/**
 * Post-deploy smoke check against production (no secrets, no SSH required).
 *
 * Usage:
 *   EXPECTED_COMMIT=<sha> node tools/smoke-production.mjs   # wait for deploy + verify
 *   node tools/smoke-production.mjs                         # verify current production only
 *
 * Env overrides: ES_BASE_URL, EN_BASE_URL, DEPLOY_TIMEOUT_MS, POLL_INTERVAL_MS.
 * Exits 0 if every check passes, 1 otherwise. If the only failures are Cloudflare
 * edge anti-bot 403 HTML pages served to the runner's shared IP, exits 0 with a
 * ::warning:: (origin is not down; avoids false alerts from GitHub Actions IPs).
 */

const ES_BASE = (process.env.ES_BASE_URL || 'https://noworries.gift').replace(/\/$/, '');
const EN_BASE = (process.env.EN_BASE_URL || 'https://en.noworries.gift').replace(/\/$/, '');
const EXPECTED_COMMIT = (process.env.EXPECTED_COMMIT || '').trim();
const DEPLOY_TIMEOUT_MS = Number(process.env.DEPLOY_TIMEOUT_MS || 240_000);
const POLL_INTERVAL_MS = Number(process.env.POLL_INTERVAL_MS || 10_000);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isCloudflareEdgeBlock(res, text) {
  const server = (res.headers.get('server') || '').toLowerCase();
  return (
    res.status === 403 &&
    server.includes('cloudflare') &&
    text.trimStart().toLowerCase().startsWith('<!doctype html')
  );
}

async function fetchRaw(base, pathName) {
  const res = await fetch(`${base}${pathName}`, {
    redirect: 'manual',
    signal: AbortSignal.timeout(15_000),
    headers: { 'Cache-Control': 'no-cache', 'User-Agent': 'noworries-smoke-check' },
  });
  const text = await res.text();
  return { res, status: res.status, text, cfBlocked: isCloudflareEdgeBlock(res, text) };
}

function getCanonical(html) {
  const tag = html.match(/<link[^>]*rel="canonical"[^>]*>/i)?.[0] || '';
  return tag.match(/href="([^"]+)"/i)?.[1] || '';
}

function getH1(html) {
  return (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '').replace(/<[^>]+>/g, '').trim();
}

async function waitForCommit() {
  if (!EXPECTED_COMMIT) return;
  const deadline = Date.now() + DEPLOY_TIMEOUT_MS;
  let attempt = 0;
  let sawNonCfResponse = false;

  while (Date.now() < deadline) {
    attempt += 1;
    try {
      const { status, text, cfBlocked } = await fetchRaw(ES_BASE, '/build-meta.json');
      if (cfBlocked) {
        console.log(`[wait ${attempt}] /build-meta.json -> HTTP 403 Cloudflare edge block (runner IP)`);
      } else {
        sawNonCfResponse = true;
        const commit = status === 200 ? JSON.parse(text).commit : null;
        console.log(`[wait ${attempt}] /build-meta.json -> HTTP ${status}, commit=${commit || 'n/a'} (expected ${EXPECTED_COMMIT})`);
        if (commit === EXPECTED_COMMIT) return;
      }
    } catch (err) {
      sawNonCfResponse = true;
      console.log(`[wait ${attempt}] /build-meta.json error: ${err.message}`);
    }
    await sleep(POLL_INTERVAL_MS);
  }

  if (!sawNonCfResponse) {
    const err = new Error(`Cloudflare edge blocked all /build-meta.json polls (HTTP 403 HTML) during ${Math.round(DEPLOY_TIMEOUT_MS / 1000)}s`);
    err.cfOnlyBlock = true;
    throw err;
  }
  throw new Error(`Production did not report commit ${EXPECTED_COMMIT} within ${Math.round(DEPLOY_TIMEOUT_MS / 1000)}s`);
}

async function runChecks() {
  const failures = [];
  const cfFailures = [];
  const check = (name, ok, detail = '', cfBlocked = false) => {
    if (ok) {
      console.log(`PASS ${name}`);
    } else if (cfBlocked) {
      cfFailures.push(name);
      console.warn(`WARN ${name} — Cloudflare edge returned HTTP 403 HTML to runner IP (not an origin failure)`);
    } else {
      failures.push(name);
      console.error(`FAIL ${name}${detail ? ` — ${detail}` : ''}`);
    }
  };

  try {
    const { status, text, cfBlocked } = await fetchRaw(ES_BASE, '/ping');
    check('ES /ping returns pong', status === 200 && text.trim() === 'pong', `HTTP ${status}, body=${text.slice(0, 40)}`, cfBlocked);
  } catch (err) {
    check('ES /ping returns pong', false, err.message);
  }

  try {
    const { status, text, cfBlocked } = await fetchRaw(ES_BASE, '/api/health');
    const body = status === 200 ? JSON.parse(text) : {};
    check(
      'ES /api/health healthy',
      status === 200 && body.status === 'healthy' && body.database !== 'down',
      `HTTP ${status}, body=${text.slice(0, 120)}`,
      cfBlocked,
    );
  } catch (err) {
    check('ES /api/health healthy', false, err.message);
  }

  try {
    const { res, status, text, cfBlocked } = await fetchRaw(ES_BASE, '/build-meta.json');
    const body = status === 200 ? JSON.parse(text) : {};
    const cacheControl = res.headers.get('cache-control') || '';
    const commitOk = !EXPECTED_COMMIT || body.commit === EXPECTED_COMMIT;
    check(
      'ES /build-meta.json no-store and expected commit',
      status === 200 && cacheControl.includes('no-store') && commitOk,
      `HTTP ${status}, cache-control=${cacheControl}, commit=${body.commit || 'n/a'}`,
      cfBlocked,
    );
  } catch (err) {
    check('ES /build-meta.json no-store and expected commit', false, err.message);
  }

  try {
    const expectedCanonical = 'https://noworries.gift/perfil/mejor-amigo/';
    const { status, text, cfBlocked } = await fetchRaw(ES_BASE, '/perfil/mejor-amigo/');
    const canonical = getCanonical(text);
    const h1 = getH1(text);
    check('ES pilot profile 200 + canonical + H1', status === 200 && canonical === expectedCanonical && h1 === 'Regalos para tu mejor amigo/a', `HTTP ${status}, canonical=${canonical}, h1=${h1}`, cfBlocked);

    const jsPath = text.match(/src="(\/assets\/index-[^"]+\.js)"/)?.[1];
    if (!jsPath) {
      check('ES hashed JS bundle referenced', false, 'no bundle script tag found', cfBlocked);
    } else {
      const asset = await fetchRaw(ES_BASE, jsPath);
      check('ES hashed JS bundle served', asset.status === 200 && (asset.res.headers.get('content-type') || '').includes('javascript'), `HTTP ${asset.status} ${jsPath}`, asset.cfBlocked);
    }
  } catch (err) {
    check('ES pilot profile 200 + canonical + H1', false, err.message);
  }

  try {
    const { status, text, cfBlocked } = await fetchRaw(ES_BASE, '/sitemap.xml');
    check('ES /sitemap.xml contains pilot URL', status === 200 && text.includes('<loc>https://noworries.gift/perfil/mejor-amigo/</loc>'), `HTTP ${status}`, cfBlocked);
  } catch (err) {
    check('ES /sitemap.xml contains pilot URL', false, err.message);
  }

  try {
    const { status, text, cfBlocked } = await fetchRaw(EN_BASE, '/');
    const canonical = getCanonical(text);
    check('EN homepage served in English', status === 200 && text.includes('<html lang="en">') && canonical.startsWith('https://en.noworries.gift'), `HTTP ${status}, canonical=${canonical}`, cfBlocked);
  } catch (err) {
    check('EN homepage served in English', false, err.message);
  }

  try {
    const { status, text, cfBlocked } = await fetchRaw(EN_BASE, '/sitemap.xml');
    check('EN /sitemap.xml served', status === 200 && text.includes('https://en.noworries.gift/'), `HTTP ${status}`, cfBlocked);
  } catch (err) {
    check('EN /sitemap.xml served', false, err.message);
  }

  return { realFailures: failures, cfFailures };
}

try {
  await waitForCommit();
} catch (err) {
  if (err.cfOnlyBlock) {
    console.log(`::warning::${err.message}. Commit ${EXPECTED_COMMIT} could not be verified from this runner IP; treating as inconclusive (not a deploy failure).`);
    process.exit(0);
  }
  console.error(`SMOKE FAILED: ${err.message}`);
  process.exit(1);
}

const maxAttempts = EXPECTED_COMMIT ? 6 : 1;
let lastResult = { realFailures: [], cfFailures: [] };
for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
  console.log(`--- Smoke checks (attempt ${attempt}/${maxAttempts}) ---`);
  lastResult = await runChecks();
  if (lastResult.realFailures.length === 0 && lastResult.cfFailures.length === 0) {
    console.log('SMOKE OK: all production checks passed.');
    process.exit(0);
  }
  if (lastResult.realFailures.length === 0) break;
  if (attempt < maxAttempts) await sleep(5_000);
}

if (lastResult.realFailures.length === 0 && lastResult.cfFailures.length > 0) {
  console.log(`::warning::Only Cloudflare edge 403 blocks affected ${lastResult.cfFailures.length} check(s) from this runner IP; origin did not return errors. Treating run as inconclusive (exit 0, no alert).`);
  process.exit(0);
}

console.error('SMOKE FAILED: production checks failed after retries.');
process.exit(1);
