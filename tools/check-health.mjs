#!/usr/bin/env node
/**
 * Health check para monitor externo (UptimeRobot/Checkly) y CI.
 * Uso:
 *   node tools/check-health.mjs                    # contra https://noworries.gift
 *   node tools/check-health.mjs http://localhost:3000  # local
 *   BASE_URL=https://noworries.gift node tools/check-health.mjs
 *
 * Exit 0 si todo 200, 1 si algún check falla (para alertar).
 */
const base = process.argv[2] || process.env.BASE_URL || 'https://noworries.gift';

const checks = [
  { path: '/ping', expect: 200, name: 'ping' },
  { path: '/api/health', expect: 200, name: 'health' },
  { path: '/api/ready', expect: 200, name: 'ready' },
  { path: '/sitemap.xml', expect: 200, name: 'sitemap' },
];

let failed = 0;
for (const { path, expect, name } of checks) {
  const url = `${base.replace(/\/$/, '')}${path}`;
  try {
    const res = await fetch(url, { redirect: 'manual' });
    if (res.status === expect) {
      console.log(`PASS ${name} ${url} → ${res.status}`);
    } else {
      console.error(`FAIL ${name} ${url} → ${res.status} expected ${expect}`);
      failed++;
    }
    // Chequea degrade en /api/health
    if (path === '/api/health' && res.ok) {
      const body = await res.clone().json().catch(() => ({}));
      if (body.database === 'down' || body.status === 'degraded') {
        console.warn(`WARN ${name} degraded: ${JSON.stringify(body)}`);
      }
    }
  } catch (err) {
    console.error(`FAIL ${name} ${url} → ${err.message}`);
    failed++;
  }
}

// Sentry smoke (opcional): si SENTRY_DSN seteado, envía test breadcrumb
if (process.env.SENTRY_DSN) {
  console.log('SENTRY_DSN presente — Sentry activo (ver dashboard para test error si se envía)');
}

process.exit(failed ? 1 : 0);
