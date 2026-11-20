#!/usr/bin/env node
/**
 * Revisión mensual de enlaces: qué regalos ya no están en Amazon o llevan a otro producto.
 *
 *   node tools/review-links.mjs                       lista los regalos pendientes de revisar (sesión mensual)
 *   node tools/review-links.mjs ok <id|asin> ...      marca como correctos (varios a la vez)
 *   node tools/review-links.mjs ok --batch            marca como correctos los que quedan de la última lista
 *   node tools/review-links.mjs gone <id|asin> [--note "..."] [--replaced-by <id>]
 *                                                     ya no está en Amazon: se oculta en la web
 *   node tools/review-links.mjs changed <id|asin> [--note "..."] [--replaced-by <id>]
 *                                                     el enlace lleva a otro producto: se oculta en la web
 *   node tools/review-links.mjs report                resumen: estados, pendientes y retirados sin sustituto
 *
 *   Opciones: --days N (pendiente si no se revisa en N días, por defecto 35), --limit N (solo los N primeros)
 *
 * Sesión mensual:
 *   1. Ejecuta el comando sin argumentos. Los enlaces que imprime NO llevan etiqueta de afiliado: así
 *      comprobar la disponibilidad no genera clics tuyos.
 *   2. Ábrelos tú (Ctrl+clic) y mira que la página exista, esté disponible y sea el mismo producto.
 *   3. Marca primero los problemáticos (gone / changed) y después `ok --batch`, que da por buenos solo los
 *      de la última lista que sigan pendientes (no marca nada que no hayas visto listado). También puedes
 *      marcar uno a uno con ok <id> ...
 *   4. Para sustituir uno retirado: añade el equivalente con `npm run profile:add` (mismo perfil y rango) y
 *      anótalo con `gone <id-viejo> --replaced-by <id-nuevo>`.
 *
 * No hace ninguna petición a Amazon: la comprobación la haces tú. Cuando haya acceso a la Creators API, un
 * comprobador automático solo tendrá que llamar a applyLinkCheck({ source: 'api' }) de src/lib/linkCheck.js.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildMarketCatalogSnapshots } from './build-market-data.mjs';
import { getProfileIdFromGiftId } from '../src/lib/profiles.js';
import {
  DEFAULT_REVIEW_DAYS,
  LINK_STATUSES,
  applyLinkCheck,
  dueGifts,
  isLinkUsable,
  plainProductUrl,
  summarizeLinkChecks,
} from '../src/lib/linkCheck.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const GIFTS_PATH = path.join(ROOT, 'src', 'data', 'gifts.json');
// Última lista mostrada (fuera del repositorio): `ok --batch` solo marca lo que esa lista contenía.
const BATCH_PATH = path.join(os.tmpdir(), 'noworries-review-links-batch.json');
const BATCH_MAX_AGE_MS = 48 * 60 * 60 * 1000;

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const [key, inline] = arg.slice(2).split(/=(.*)/s);
    flags[key] = inline ?? (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true);
  }
  return { positional, flags };
}

const fail = (message) => {
  console.error(`✗ ${message}`);
  process.exitCode = 1;
};

function loadGifts() {
  return JSON.parse(fs.readFileSync(GIFTS_PATH, 'utf8'));
}

// Escritura atómica, con el mismo formato que manage.js, y derivados regenerados.
function saveGifts(gifts) {
  const tmp = `${GIFTS_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(gifts, null, 2), 'utf8');
  fs.renameSync(tmp, GIFTS_PATH);
  buildMarketCatalogSnapshots();
}

function findGift(gifts, key) {
  const matches = gifts.filter((gift) => gift.id === key || gift.asin === key);
  return matches.length === 1 ? matches[0] : null;
}

const describe = (gift) => `${gift.id}  (${getProfileIdFromGiftId(gift.id) || 'sin perfil'} · ${gift.price_range})`;

function list(gifts, flags) {
  const days = Number(flags.days) || DEFAULT_REVIEW_DAYS;
  const limit = Number(flags.limit) || Infinity;
  const due = dueGifts(gifts, { days }).slice(0, limit);

  if (!due.length) {
    fs.rmSync(BATCH_PATH, { force: true });
    console.log(`✔ Nada pendiente: todos los enlaces se han revisado en los últimos ${days} días.`);
    return;
  }

  fs.writeFileSync(BATCH_PATH, JSON.stringify({ created_at: new Date().toISOString(), days, ids: due.map((gift) => gift.id) }));

  console.log(`${due.length} regalos por revisar (sin comprobar en ${days} días o más). Enlaces sin etiqueta de afiliado:\n`);
  due.forEach((gift, index) => {
    const last = gift.link_check ? `última revisión ${gift.link_check.checked_at} (${gift.link_check.status})` : 'nunca revisado';
    console.log(`${String(index + 1).padStart(3)}. ${gift.product_name.slice(0, 70)}`);
    console.log(`     ${plainProductUrl(gift)}   ${last}`);
    console.log(`     id: ${gift.id}`);
  });
  console.log('\nCuando los hayas abierto: marca primero los problemáticos  gone <id> --note "..."  |  changed <id> --note "..."');
  console.log('y después da por buenos los demás de esta lista:  node tools/review-links.mjs ok --batch');
}

/** Ids de la última lista que siguen pendientes y utilizables. */
function readBatch(gifts, days) {
  if (!fs.existsSync(BATCH_PATH)) return { error: 'No hay una lista reciente: ejecuta primero `node tools/review-links.mjs`.' };
  const batch = JSON.parse(fs.readFileSync(BATCH_PATH, 'utf8'));
  if (Date.now() - new Date(batch.created_at).getTime() > BATCH_MAX_AGE_MS) {
    return { error: 'La última lista tiene más de 48 horas: vuelve a ejecutar `node tools/review-links.mjs` para generar una nueva.' };
  }
  const pending = new Set(dueGifts(gifts, { days: days || batch.days }).map((gift) => gift.id));
  const ids = batch.ids.filter((id) => pending.has(id));
  return { ids, skipped: batch.ids.length - ids.length };
}

function mark(gifts, status, keys, flags) {
  if (flags.batch) {
    if (status !== 'ok') return fail('--batch solo se usa con "ok"');
    if (keys.length) return fail('Usa --batch sin ids: marca los de la última lista que sigan pendientes');
    const { ids, skipped, error } = readBatch(gifts, Number(flags.days) || undefined);
    if (error) return fail(error);
    if (!ids.length) return fail('Nada que marcar: todos los de la última lista ya están revisados o retirados.');
    keys = ids;
    console.log(`Se marcan como correctos ${ids.length} de la última lista (omitidos por estar ya marcados o retirados: ${skipped}).`);
  }
  if (!keys.length) return fail(`Indica al menos un id o ASIN: node tools/review-links.mjs ${status} <id> ...`);
  if (status === 'ok' && (flags['replaced-by'] || flags.note)) return fail('"ok" no admite --note ni --replaced-by');

  const replacedBy = flags['replaced-by'];
  if (replacedBy) {
    if (keys.length > 1) return fail('--replaced-by solo se puede usar con un producto cada vez');
    const replacement = findGift(gifts, replacedBy);
    if (!replacement) return fail(`El sustituto no existe en el catálogo: ${replacedBy}`);
    if (!isLinkUsable(replacement)) return fail(`El sustituto también está retirado: ${replacedBy}`);
  }

  const updated = [...gifts];
  const changes = [];
  for (const key of keys) {
    const gift = findGift(gifts, key);
    if (!gift) return fail(`No encuentro un único regalo con id o ASIN: ${key}`);
    if (replacedBy && gift.id === findGift(gifts, replacedBy).id) return fail('Un producto no puede sustituirse a sí mismo');

    const note = typeof flags.note === 'string' ? flags.note : undefined;
    const target = replacedBy ? findGift(gifts, replacedBy).id : undefined;
    updated[updated.indexOf(gift)] = applyLinkCheck(gift, { status, note, replacedBy: target });
    changes.push(gift);
  }

  saveGifts(updated);
  if (flags.batch) fs.rmSync(BATCH_PATH, { force: true }); // la lista queda consumida
  changes.forEach((gift) => console.log(`✔ ${status.padEnd(7)} ${describe(gift)}`));

  if (status !== 'ok' && !replacedBy) {
    console.log('\n⚠ Retirado sin sustituto: se oculta en la web. Añade un equivalente con `npm run profile:add` (mismo perfil y rango)');
    console.log(`  y anótalo con:  node tools/review-links.mjs ${status} ${keys[0]} --replaced-by <id-nuevo>`);
  }
}

function report(gifts, flags) {
  const summary = summarizeLinkChecks(gifts, { days: Number(flags.days) || DEFAULT_REVIEW_DAYS });
  console.log(`Regalos: ${summary.total} | ok: ${summary.ok} | sin revisar nunca: ${summary.unchecked} | pendientes de revisión: ${summary.due}`);
  console.log(`Retirados: gone ${summary.gone}, changed ${summary.changed} | sustituidos: ${summary.replaced.length} | sin sustituto: ${summary.withoutReplacement.length}`);
  summary.withoutReplacement.forEach((gift) => console.log(`  · sin sustituto: ${describe(gift)} — ${gift.link_check.note || 'sin nota'}`));
  summary.replaced.forEach((gift) => console.log(`  · ${gift.id} → ${gift.link_check.replaced_by}`));
}

function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  const [command = 'list', ...rest] = positional;
  const gifts = loadGifts();

  if (command === 'list') return list(gifts, flags);
  if (command === 'report') return report(gifts, flags);
  if (LINK_STATUSES.includes(command)) return mark(gifts, command, rest, flags);
  return fail(`Comando desconocido: ${command} (usa list | report | ${LINK_STATUSES.join(' | ')})`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
