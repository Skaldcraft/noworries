#!/usr/bin/env node
/**
 * Alta unificada de regalos para ES y EN. El ASIN es específico de cada mercado;
 * lo que identifica la idea de regalo en ambos es `concept_key`.
 *
 *   npm run gift:add -- --locale es --asin B0XXXX --profile mama --range 15-35 \
 *     --image /images/x.webp --amazon-title "..." --amazon-desc "..." [--concept 3d-photo-frame]
 *   npm run gift:add -- --locale en --asin B0YYYY --profile mom --range 15-35 \
 *     --image /images/y.webp --amazon-title "..." --amazon-desc "..." [--concept 3d-photo-frame]
 *
 * Por lote: npm run gift:add -- --file nuevos.json [--dry-run] [--no-copy]
 *   [{ "locale": "es", "asin": "B0XXXX", "profile": "mama", "price": 24.9,
 *      "image": "/images/x.webp", "amazon-title": "...", "amazon-desc": "..." }]
 * `price` (en la moneda del mercado) sustituye a --range.
 *
 * Con --amazon-desc se autoinfiere la clasificación (gift_type, use_contexts y
 * niveles). Los flags de clasificación quedan como sobrescritura opcional.
 * En ES se añade directamente a gifts.json y se genera copy con Ollama.
 * En EN el regalo queda con copy_status: 'pending' (invisible en la web) hasta que
 * se genera un borrador con `npm run copy:draft` y se aplica con `npm run copy:apply`.
 * Con --dry-run no escribe nada; con --no-copy no invoca a Ollama.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { profileSegmentById } from '../src/lib/profiles.js';
import {
  PRICE_RANGES,
  emojiFor,
  imageExists,
  inferBannerThemes,
  inferClassification,
  inferSearchTerms,
  inferConceptKey,
  loadCatalog,
  localeConfig,
  makeGiftId,
  normalizeImage,
  optimizeTitle,
  parseArgs,
  priceRangeFrom,
  readJson,
  saveCatalog,
  validProfile,
} from './lib/catalog-config.mjs';

const ROOT = process.cwd();
const fail = (message) => { console.error(`[gift:add] ${message}`); process.exit(1); };

const { flags } = parseArgs(process.argv.slice(2));

// Alta por lote: valida todas las fichas (dry-run) y solo entonces escribe.
if (flags.file) {
  let items;
  try {
    items = JSON.parse(fs.readFileSync(String(flags.file), 'utf8'));
  } catch (error) {
    fail(`No puedo leer ${flags.file}: ${error.message}`);
  }
  if (!Array.isArray(items) || !items.length) fail('El archivo debe ser un array JSON de regalos');
  const keys = items.map((item) => `${String(item.locale || flags.locale || 'es').toLowerCase()}:${String(item.asin).toUpperCase()}`);
  const repeated = keys.find((key, index) => keys.indexOf(key) !== index);
  if (repeated) fail(`Repetido en el archivo: ${repeated}`);
  const common = ['dry-run', 'no-copy'].filter((name) => flags[name]).map((name) => `--${name}`);
  if (flags.locale) common.push('--locale', String(flags.locale));
  const run = (item, extra) => spawnSync(process.execPath, [
    fileURLToPath(import.meta.url),
    ...common,
    ...Object.entries(item).map(([key, value]) => `--${key}=${value}`),
    ...extra,
  ], { cwd: ROOT, stdio: ['inherit', extra.length ? 'ignore' : 'inherit', 'inherit'] }).status === 0;
  const invalid = items.filter((item) => !run(item, ['--dry-run']));
  if (invalid.length) fail(`${invalid.length} fichas con errores; no se ha escrito nada.`);
  const failed = flags['dry-run'] ? [] : items.filter((item) => !run(item, []));
  if (failed.length) fail(`Fallaron: ${failed.map((item) => item.asin).join(', ')}`);
  console.log(`[gift:add] ✔ ${items.length} fichas ${flags['dry-run'] ? 'válidas (sin escritura)' : 'procesadas'}.`);
  process.exit(0);
}

const locale = String(flags.locale || flags.l || 'es').toLowerCase();
const cfg = localeConfig(locale);
const asin = String(flags.asin || '').trim().toUpperCase();
const profile = String(flags.profile || '').trim();
const range = String(flags.range || flags['price-range'] || priceRangeFrom(flags.price)).trim();
const image = String(flags.image || '').trim();
const amazonTitle = String(flags['amazon-title'] || flags.amazonTitle || '').trim();
const amazonDesc = String(flags['amazon-desc'] || flags.amazonDesc || flags.desc || flags.description || '').trim();
const finalTitle = String(flags.title || '').trim();
const concept = String(flags.concept || flags['concept-key'] || '').trim();
const dryRun = Boolean(flags['dry-run'] || flags.dryRun);
const noCopy = Boolean(flags['no-copy'] || flags.noCopy);

const classificationOverrides = {
  gift_type: flags.type,
  use_contexts: typeof flags.contexts === 'string' ? flags.contexts.split(',').map((item) => item.trim()).filter(Boolean) : undefined,
  effort_level: flags.effort,
  risk_level: flags.risk,
  novelty_level: flags.novelty,
  practicality_level: flags.practicality,
  perceived_value_level: flags.value,
  premium_level: flags.premium,
  editorial_note: flags.note,
};

if (!asin) fail('Falta --asin');
if (!validProfile(profile, locale)) fail(`Perfil inválido para ${locale.toUpperCase()}. Usa: ${Object.keys(cfg.profileDisplayLabels).join(', ')}`);
if (!PRICE_RANGES.has(range)) fail(`Rango inválido: ${range}. Usa: ${[...PRICE_RANGES].join(', ')}`);
if (!image) fail('Falta --image');
if (!amazonDesc) fail('Falta --amazon-desc (se usa para autoinferir la clasificación y generar el copy)');

const title = finalTitle || optimizeTitle(amazonTitle, locale);
if (!title) fail('Falta --title o --amazon-title');

const normalizedImage = normalizeImage(image);
if (!normalizedImage.startsWith('http') && !imageExists(normalizedImage)) {
  console.warn(`[gift:add] Aviso: la imagen ${normalizedImage} no existe en public/images`);
}

const id = makeGiftId(locale, profile, range, title, flags.id);
const catalog = loadCatalog(locale);
// El archivo de retirados solo se consulta para evitar reintroducir un ASIN o id ya usado.
const retired = cfg.secondaryPath ? readJson(cfg.secondaryPath, []) : [];
const allKnown = [...catalog, ...retired];

if (allKnown.some((item) => item.asin === asin)) {
  fail(`Ya existe un producto con el ASIN ${asin} en ${locale.toUpperCase()}. Para sustituirlo, edita esa entrada o retírala antes.`);
}
if (allKnown.some((item) => item.id === id)) fail(`Ya existe un producto con el id ${id} en ${locale.toUpperCase()}.`);

const classification = inferClassification({
  locale,
  profile,
  priceRange: range,
  title: `${title} ${amazonTitle}`,
  amazonDesc,
  overrides: classificationOverrides,
});

const baseEntry = {
  id,
  asin,
  product_name: title,
  price_range: range,
  image: normalizedImage,
  amazon_description: amazonDesc,
  concept_key: inferConceptKey({ concept, title, profile, range }),
  classification,
};

const entry = locale === 'es'
  ? {
      ...baseEntry,
      recipient: cfg.profileDisplayLabels[profile],
      profiles: [cfg.profileDisplayLabels[profile]],
      emoji: String(flags.emoji || '').trim() || emojiFor(profile, 'es'),
      tier: profileSegmentById[profile] || 'person',
      tag: cfg.tag,
      marketplace: cfg.marketplace,
      bannerThemes: inferBannerThemes({ profile, classification, text: `${title} ${amazonDesc}` }),
      searchTerms: inferSearchTerms({ profile, title }),
      affiliate_url_format: `https://${cfg.marketplace}/dp/${asin}/?tag=${cfg.tag}`,
    }
  : {
      ...baseEntry,
      emoji: String(flags.emoji || '').trim() || emojiFor(profile, 'en'),
      profileTags: [profile],
      copy_source: 'manual',
      copy_status: 'pending',
    };

console.log(`[gift:add] Ficha ${locale.toUpperCase()} (${dryRun ? 'dry-run, sin escritura' : 'a guardar'}):`);
console.log(JSON.stringify(entry, null, 2));

if (dryRun) process.exit(0);

// Alta directa en el catálogo del locale: sin almacén intermedio ni promotions.
catalog.push(entry);
saveCatalog(locale, catalog);

if (locale === 'en') {
  console.log(`\n[gift:add] ✔ Añadido a ${cfg.catalogPath} con copy pendiente (no visible en la web).`);
  if (!noCopy) console.log(`\n[gift:add] Siguiente paso: npm run copy:draft -- --locale en --asin ${asin}`);
  process.exit(0);
}

if (!noCopy) {
  console.log('\n[gift:add] Generando copy con Ollama...');
  const enrich = spawnSync('node', ['tools/enrich-copy.mjs', '--asin', asin], { cwd: ROOT, stdio: 'inherit' });
  if (enrich.status !== 0) fail('Error en tools/enrich-copy.mjs');
}

console.log('\n[gift:add] Listo. Valida con: npm run validate:titles && npm run check:health');
