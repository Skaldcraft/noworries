#!/usr/bin/env node
/**
 * ACT-013 — Pipeline único de contenido
 * Orquesta los scripts existentes en orden determinístico:
 * 1. rewrite-gifts-copy.js        → genera justification/why_it_works y SEO con IA (Ollama)
 * 2. rewrite-description-style.mjs → normaliza estilo (DIRECT_RANGE_RE, title stem)
 * 3. build-market-data.mjs         → regenera gifts-light.json y gifts-detail.json desde gifts.json
 * 4. validate-description-style.mjs → valida warnings (gift word overuse, similarity)
 *
 * Uso:
 *   node tools/rewrite-pipeline.mjs
 *   node tools/rewrite-pipeline.mjs src/data/gifts.json
 *
 * Los scripts se mantienen como steps, pero este pipeline es el único entrypoint
 * documentado en README/tools. No duplica lógica, solo secuencia.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';

// [script, acepta argumentos extra]. rewrite-gifts-copy.js tiene sus propias opciones
// (--limit, --asin, --force, --dry-run): se lanza directamente, no a través del pipeline.
const steps = [
  ['tools/rewrite-gifts-copy.js', false],
  ['tools/rewrite-description-style.mjs', true],
  ['tools/build-market-data.mjs', false], // el paso 2 vuelve a modificar gifts.json: se sincroniza después
  ['tools/validate-description-style.mjs', true],
];

const extraArgs = process.argv.slice(2);
for (const [script, acceptsArgs] of steps) {
  const args = [script, ...(acceptsArgs ? extraArgs : [])];
  console.log(`\n▶ node ${args.join(' ')}`);
  const res = spawnSync('node', args, { stdio: 'inherit', cwd: path.resolve('.') });
  if (res.status !== 0) {
    console.error(`\n[rewrite-pipeline] Step failed: node ${args.join(' ')} (exit ${res.status})`);
    process.exit(res.status ?? 1);
  }
}
console.log('\n[rewrite-pipeline] Done — 4 steps completed. Check warnings above.');
