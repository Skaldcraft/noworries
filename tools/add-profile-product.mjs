#!/usr/bin/env node
/**
 * Compatibilidad: `npm run profile:add` pasa a ser un alias de `gift:add --locale es`.
 * Toda la lógica de alta, autoinferencia y normalización vive en tools/gift-add.mjs
 * y tools/lib/catalog-config.mjs, compartida con la versión EN.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const result = spawnSync(
  process.execPath,
  [path.join(ROOT, 'tools', 'gift-add.mjs'), '--locale', 'es', ...process.argv.slice(2)],
  { cwd: ROOT, stdio: 'inherit' },
);
if (result.error) {
  console.error('[add-profile-product]', result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 1);
