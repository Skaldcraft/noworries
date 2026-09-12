#!/usr/bin/env node
/**
 * ACT-013 — Pipeline único de contenido
 * Orquesta los 3 scripts existentes en orden determinístico:
 * 1. rewrite-gifts-copy.js        → genera justification/why_it_works vía giftCopy.js
 * 2. rewrite-description-style.mjs → normaliza estilo (DIRECT_RANGE_RE, title stem)
 * 3. validate-description-style.mjs → valida warnings (gift word overuse, similarity)
 *
 * Uso:
 *   node tools/rewrite-pipeline.mjs
 *   node tools/rewrite-pipeline.mjs src/data/gifts.json
 *
 * Los 3 scripts se mantienen como steps, pero este pipeline es el único entrypoint
 * documentado en README/tools. No duplica lógica, solo secuencia.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const steps = [
  ['node', ['tools/rewrite-gifts-copy.js']],
  ['node', ['tools/rewrite-description-style.mjs']],
  ['node', ['tools/validate-description-style.mjs']],
];

const extraArgs = process.argv.slice(2);
for (const [cmd, baseArgs] of steps) {
  const args = [...baseArgs.slice(1), ...extraArgs];
  // rewrite-gifts-copy.js no acepta args, ignora extra
  const effectiveArgs = cmd === 'node' && baseArgs[0].includes('rewrite-gifts-copy') ? baseArgs.slice(1) : args;
  console.log(`\n▶ ${cmd} ${effectiveArgs.join(' ')}`);
  const res = spawnSync(cmd, effectiveArgs, { stdio: 'inherit', cwd: path.resolve('.') });
  if (res.status !== 0) {
    console.error(`\n[rewrite-pipeline] Step failed: ${cmd} ${effectiveArgs.join(' ')} (exit ${res.status})`);
    process.exit(res.status ?? 1);
  }
}
console.log('\n[rewrite-pipeline] Done — 3 steps completed. Check warnings above.');
