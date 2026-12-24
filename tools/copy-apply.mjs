#!/usr/bin/env node
/**
 * Aplica un borrador revisado de copy al catálogo publicado (ES o EN).
 * Nunca sobrescribe un copy manual salvo que se pase --force explícitamente.
 *
 *   npm run copy:apply -- --locale en --asin B0XXXX
 *   npm run copy:apply -- --locale en --asin B0XXXX --force
 *   npm run copy:apply -- --locale en --asin B0XXXX --reject
 *
 * Los borradores viven en copy-drafts-<locale>.json y se generan con copy:draft.
 */
import { localeConfig, loadCatalog, parseArgs, readJson, saveCatalog, writeJsonAtomic } from './lib/catalog-config.mjs';
import { checkEnglishGift } from '../src/lib/english-copy-rules.mjs';
import { checkSpanishGiftCopy } from '../src/lib/spanish-copy-rules.mjs';

const { flags } = parseArgs(process.argv.slice(2));
const locale = String(flags.locale || flags.l || 'en').toLowerCase();
const cfg = localeConfig(locale);
const onlyAsin = flags.asin ? String(flags.asin).trim() : null;
const onlyId = flags.id ? String(flags.id).trim() : null;
const force = Boolean(flags.force);
const reject = Boolean(flags.reject);

if (!onlyAsin && !onlyId) {
  console.error('[copy:apply] Indica --asin B0XXXX o --id <id>.');
  process.exit(1);
}

const drafts = readJson(cfg.draftPath, {});
const key = onlyAsin || onlyId;
const draft = drafts[key];

if (!draft) {
  console.error(`[copy:apply] No hay borrador para "${key}" en ${cfg.draftPath}. Genera uno con npm run copy:draft.`);
  process.exit(1);
}

if (reject) {
  draft.status = 'rejected';
  draft.reviewed_at = new Date().toISOString().slice(0, 10);
  writeJsonAtomic(cfg.draftPath, drafts);
  console.log(`[copy:apply] Borrador de ${key} marcado como rechazado; el catálogo no se ha tocado.`);
  process.exit(0);
}

if (draft.status === 'applied' && !force) {
  console.error(`[copy:apply] El borrador de ${key} ya fue aplicado. Usa --force para reaplicarlo.`);
  process.exit(1);
}

const catalog = loadCatalog(locale);
const index = catalog.findIndex((gift) => (onlyAsin ? gift.asin === onlyAsin : gift.id === onlyId));
if (index < 0) {
  console.error(`[copy:apply] El regalo "${key}" no existe en ${cfg.catalogPath}.`);
  process.exit(1);
}

const gift = catalog[index];
// Un alta EN nace como 'manual' y sin texto: solo se protege el copy que ya existe.
if (gift.copy_source === 'manual' && (gift.justification || gift.why_it_works) && !force) {
  console.error(`[copy:apply] ${key} tiene copy manual protegido; pasa --force si quieres sustituirlo.`);
  process.exit(1);
}

const updated = {
  ...gift,
  justification: draft.justification,
  why_it_works: draft.why_it_works,
  copy_source: 'ai',
};
// Al aplicar el copy revisado, el regalo pasa a estar publicado.
delete updated.copy_status;

if (locale === 'es') {
  const issues = checkSpanishGiftCopy(updated, { minLength: 100 });
  if (issues.length) {
    console.error(`[copy:apply] El borrador no cumple las reglas ES: ${issues.join('; ')}`);
    process.exit(1);
  }
}

if (locale === 'en') {
  // Se valida con copy_source 'manual' para evitar el rechazo por el propio marcador.
  const issues = checkEnglishGift({ ...updated, copy_source: 'manual' });
  if (issues.length) {
    console.error(`[copy:apply] El borrador no cumple las reglas EN: ${issues.join('; ')}`);
    process.exit(1);
  }
}

catalog[index] = updated;
saveCatalog(locale, catalog);
draft.status = 'applied';
draft.reviewed_at = new Date().toISOString().slice(0, 10);
writeJsonAtomic(cfg.draftPath, drafts);

console.log(`[copy:apply] ✔ Copy de ${key} aplicado en ${cfg.catalogPath} (copy_source: ai).`);
if (locale === 'en') console.log('  Valida con: npm run check:english-copy');
