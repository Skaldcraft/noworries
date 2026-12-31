import { afterEach, describe, expect, it } from 'vitest';
import http from 'node:http';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'tools', 'smoke-production.mjs');
const TEST_COMMIT = '0123456789abcdef0123456789abcdef01234567';
const CF_HTML = '<!DOCTYPE html><html><head><title>Attention Required! | Cloudflare</title></head><body>blocked</body></html>';

const PILOT_HTML = `<!DOCTYPE html><html lang="es"><head><link rel="canonical" href="https://noworries.gift/perfil/mejor-amigo/"></head><body><h1>Regalos para tu mejor amigo/a</h1><script type="module" src="/assets/index-test123.js"></script></body></html>`;
const EN_HTML = `<!DOCTYPE html><html lang="en"><head><link rel="canonical" href="https://en.noworries.gift/"></head><body><h1>Gift ideas</h1></body></html>`;

let servers = [];

afterEach(async () => {
  await Promise.all(servers.map((s) => new Promise((resolve) => s.close(resolve))));
  servers = [];
});

async function startServer(handler) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    handler(url.pathname, res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  servers.push(server);
  return `http://127.0.0.1:${server.address().port}`;
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', ...headers });
  res.end(body);
}

function sendCfBlock(res) {
  send(res, 403, CF_HTML, { server: 'cloudflare', 'cache-control': 'no-cache,no-store,private' });
}

function sendHealthy(pathname, res, commit = TEST_COMMIT) {
  switch (pathname) {
    case '/ping':
      return send(res, 200, 'pong');
    case '/api/health':
      return send(res, 200, JSON.stringify({ status: 'healthy' }), { 'content-type': 'application/json' });
    case '/build-meta.json':
      return send(res, 200, JSON.stringify({ commit }), { 'content-type': 'application/json', 'cache-control': 'no-store' });
    case '/perfil/mejor-amigo/':
      return send(res, 200, PILOT_HTML);
    case '/assets/index-test123.js':
      return send(res, 200, 'console.log(1);', { 'content-type': 'text/javascript' });
    case '/sitemap.xml':
      return send(res, 200, '<urlset><url><loc>https://noworries.gift/perfil/mejor-amigo/</loc></url><url><loc>https://en.noworries.gift/</loc></url></urlset>', { 'content-type': 'application/xml' });
    case '/':
      return send(res, 200, EN_HTML);
    default:
      return send(res, 404, 'not found');
  }
}

async function runSmoke(env = {}) {
  const options = {
    encoding: 'utf8',
    timeout: 20_000,
    env: {
      ...process.env,
      ES_BASE_URL: env.ES_BASE_URL,
      EN_BASE_URL: env.EN_BASE_URL || env.ES_BASE_URL,
      EXPECTED_COMMIT: '',
      DEPLOY_TIMEOUT_MS: '1200',
      POLL_INTERVAL_MS: '150',
      ...env,
    },
  };
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, [SCRIPT], options);
    return { status: 0, output: `${stdout}\n${stderr}` };
  } catch (err) {
    return { status: err.code ?? 1, output: `${err.stdout || ''}\n${err.stderr || ''}` };
  }
}

describe('tools/smoke-production.mjs', { timeout: 25_000 }, () => {
  it('sale 0 cuando producción responde sana (incluido EXPECTED_COMMIT coincidente)', async () => {
    const base = await startServer((p, res) => sendHealthy(p, res));
    const r = await runSmoke({ ES_BASE_URL: base, EXPECTED_COMMIT: TEST_COMMIT });
    expect(r.output).toContain('SMOKE OK');
    expect(r.status).toBe(0);
  });

  it('sale 0 con ::warning:: si todo es 403 HTML del borde de Cloudflare (sin alerta)', async () => {
    const base = await startServer((p, res) => sendCfBlock(res));
    const r = await runSmoke({ ES_BASE_URL: base });
    expect(r.status).toBe(0);
    expect(r.output).toContain('::warning::');
    expect(r.output).toContain('Cloudflare edge');
    expect(r.output).not.toContain('SMOKE FAILED');
  });

  it('sale 1 si /api/health da 503 real aunque el resto sea bloqueo 403 de Cloudflare', async () => {
    const base = await startServer((p, res) => {
      if (p === '/api/health') return send(res, 503, '{"status":"down"}', { 'content-type': 'application/json', server: 'cloudflare' });
      return sendCfBlock(res);
    });
    const r = await runSmoke({ ES_BASE_URL: base });
    expect(r.status).toBe(1);
    expect(r.output).toContain('FAIL ES /api/health healthy');
    expect(r.output).toContain('SMOKE FAILED');
  });

  it('no confunde un 403 JSON (no HTML de Cloudflare) con bloqueo de borde: sale 1', async () => {
    const base = await startServer((p, res) => {
      if (p === '/ping') return send(res, 403, '{"error":"forbidden"}', { 'content-type': 'application/json', server: 'cloudflare' });
      return sendHealthy(p, res);
    });
    const r = await runSmoke({ ES_BASE_URL: base });
    expect(r.status).toBe(1);
    expect(r.output).toContain('FAIL ES /ping returns pong');
  });

  it('con EXPECTED_COMMIT y solo bloqueo Cloudflare en /build-meta.json sale 0 (indeterminado)', async () => {
    const base = await startServer((p, res) => sendCfBlock(res));
    const r = await runSmoke({ ES_BASE_URL: base, EXPECTED_COMMIT: TEST_COMMIT });
    expect(r.status).toBe(0);
    expect(r.output).toContain('::warning::');
    expect(r.output).toContain('could not be verified');
  });

  it('con EXPECTED_COMMIT y 200 sirviendo otro commit sale 1 tras el timeout', async () => {
    const base = await startServer((p, res) => sendHealthy(p, res, 'ffffffffffffffffffffffffffffffffffffffff'));
    const r = await runSmoke({ ES_BASE_URL: base, EXPECTED_COMMIT: TEST_COMMIT });
    expect(r.status).toBe(1);
    expect(r.output).toContain(`Production did not report commit ${TEST_COMMIT}`);
  });
});
