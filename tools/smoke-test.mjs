#!/usr/bin/env node
/**
 * Smoke test: comprueba que el servidor arranca y que el sitio se entrega bien.
 *
 * Modo local / CI (por defecto): arranca server/static-server.js y lo prueba.
 *   npm run build && node scripts/smoke-test.mjs
 *
 * Modo sitio desplegado: prueba una URL ya publicada, sin arrancar nada.
 *   SMOKE_URL=https://noworries.gift node scripts/smoke-test.mjs
 *
 * Variables opcionales: SMOKE_PORT (3999 por defecto).
 * Devuelve código 1 si falla cualquier comprobación.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const REMOTE = process.env.SMOKE_URL;
const PORT = process.env.SMOKE_PORT || '3999';
const BASE = (REMOTE || `http://127.0.0.1:${PORT}`).replace(/\/$/, '');
const BOOT_TIMEOUT_MS = 20000;
const REQUEST_TIMEOUT_MS = 8000;

let child = null;
let serverLog = '';
let failures = 0;

function check(ok, label, detail = '') {
  if (!ok) failures += 1;
  console.log(`${ok ? '✓' : '✗'} ${label}${!ok && detail ? ` — ${detail}` : ''}`);
  return ok;
}

async function get(path) {
  const url = new URL(path, `${BASE}/`);
  return fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
}

const typeOf = (res) => res.headers.get('content-type') || '';

function startServer() {
  if (!existsSync(join(ROOT, 'dist', 'index.html'))) {
    throw new Error('No existe dist/index.html. Ejecuta antes: npm run build');
  }
  child = spawn(process.execPath, ['server/static-server.js'], {
    cwd: ROOT,
    env: { ...process.env, PORT, ALLOW_DEFAULT_PG: 'true', NODE_ENV: 'production' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', (d) => { serverLog += d; });
  child.stderr.on('data', (d) => { serverLog += d; });
}

async function waitForServer() {
  const deadline = Date.now() + BOOT_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode) {
      throw new Error(`El servidor terminó al arrancar (código ${child.exitCode ?? child.signalCode}).`);
    }
    try {
      const res = await get('/ping');
      if (res.ok) return;
    } catch {
      // todavía no escucha
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`El servidor no respondió en /ping tras ${BOOT_TIMEOUT_MS / 1000}s.`);
}

async function runChecks() {
  // 1. Página principal
  const home = await get('/');
  check(home.status === 200, 'GET / devuelve 200', `status ${home.status}`);
  check(/text\/html/i.test(typeOf(home)), 'GET / es text/html', typeOf(home));
  check(!!home.headers.get('content-security-policy'), 'Cabecera Content-Security-Policy presente');
  check(/nosniff/i.test(home.headers.get('x-content-type-options') || ''), 'Cabecera X-Content-Type-Options: nosniff');
  const html = await home.text();

  // 2. Bundle JS referenciado por el HTML (la causa típica de la página en blanco)
  const scriptSrc = html.match(/<script[^>]+src=["']([^"']+\.m?js)["']/i)?.[1];
  if (check(!!scriptSrc, 'index.html referencia un bundle JS')) {
    const js = await get(scriptSrc);
    check(js.status === 200, `Bundle ${scriptSrc} devuelve 200`, `status ${js.status}`);
    check(/javascript/i.test(typeOf(js)), `Bundle ${scriptSrc} se sirve como JavaScript`, typeOf(js));
  }

  // 3. CSS referenciado (si lo hay)
  const cssHref = html.match(/<link[^>]+href=["']([^"']+\.css)["']/i)?.[1];
  if (cssHref) {
    const css = await get(cssHref);
    check(css.status === 200 && /text\/css/i.test(typeOf(css)), `CSS ${cssHref} se sirve como text/css`, `${css.status} ${typeOf(css)}`);
  }

  // 4. Un asset inexistente debe dar 404, nunca HTML
  const missing = await get(`/__smoke-missing-${Date.now()}.js`);
  check(missing.status === 404, 'Un .js inexistente devuelve 404', `status ${missing.status}`);
  const missingBody = await missing.text();
  check(!/<!doctype|<html|<script/i.test(missingBody), 'Un .js inexistente no devuelve el HTML de la SPA');

  // 5. Rutas de la SPA caen en index.html
  const spa = await get('/__smoke-ruta-spa');
  check(spa.status === 200 && /text\/html/i.test(typeOf(spa)), 'Una ruta de la SPA devuelve index.html', `${spa.status} ${typeOf(spa)}`);

  // 6. API viva (en local no hay base de datos: basta con que responda)
  const health = await get('/api/health');
  if (REMOTE) {
    check(health.status === 200, 'GET /api/health devuelve 200', `status ${health.status}`);
  } else {
    check(health.status !== 404 && health.status < 600, 'GET /api/health responde', `status ${health.status}`);
  }
}

let exitCode = 0;
try {
  if (!REMOTE) {
    startServer();
    await waitForServer();
    console.log(`Servidor local listo en ${BASE}`);
  } else {
    console.log(`Comprobando sitio desplegado: ${BASE}`);
  }
  await runChecks();
  exitCode = failures > 0 ? 1 : 0;
} catch (err) {
  console.error(`✗ ${err.message}`);
  exitCode = 1;
} finally {
  if (child && child.exitCode === null) child.kill();
}

if (exitCode !== 0) {
  console.error(`\nSmoke test FALLIDO${failures ? ` (${failures} comprobaciones)` : ''}.`);
  if (serverLog) console.error(`\n--- Últimas líneas del servidor ---\n${serverLog.trim().split('\n').slice(-25).join('\n')}`);
} else {
  console.log('\nSmoke test OK.');
}
process.exit(exitCode);
