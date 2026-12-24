#!/usr/bin/env node
/**
 * Valida los catálogos contra el código real (src/lib/profiles.js y giftCopy.js).
 *
 *   node tools/validate-data.mjs     sale con código 1 si hay errores; los avisos no bloquean.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PROFILE_DISPLAY_ORDER,
  PROFILE_EMOJI_MAP,
  getProfileIdFromGiftId,
  idToProfileMap,
  normalizeProfileId,
  profileSegmentById,
} from '../src/lib/profiles.js';
import { hasUsableCopy } from '../src/lib/giftCopy.js';
import { guideProblems } from '../src/lib/guides.js';
import { LINK_STATUSES, dueGifts, isLinkUsable } from '../src/lib/linkCheck.js';
import { readJson } from './lib/catalog-config.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const GUIDES_DIR = path.join(DATA_DIR, 'guides');
const IMAGES_DIR = path.join(ROOT, 'public', 'images');
const readCatalog = (file) => readJson(path.join(DATA_DIR, file), []);

const gifts = readCatalog('gifts.json');
const retired = readCatalog('secondary-gifts-es.json');
const guideGifts = readCatalog('guide-gifts.json');
const english = readCatalog('english-gifts.json');
const { ENGLISH_PROFILES } = await import('../src/data/english-site-content.js');
const EN_PROFILE_IDS = new Set(Object.keys(ENGLISH_PROFILES));
const imagesOnDisk = fs.existsSync(IMAGES_DIR) ? new Set(fs.readdirSync(IMAGES_DIR)) : new Set();

const errors = [];
const warnings = [];
const duplicates = (values) => [...new Set(values.filter((value, i) => values.indexOf(value) !== i))];

// --- Catálogo ES --------------------------------------------------------------
for (const id of duplicates(gifts.map((gift) => gift.id))) errors.push(`id duplicado: ${id}`);
for (const asin of duplicates(gifts.map((gift) => gift.asin).filter(Boolean))) errors.push(`ASIN duplicado: ${asin}`);

// Perfil reconocible (también en el archivo de retirados)
for (const gift of [...gifts, ...retired]) {
  if (!getProfileIdFromGiftId(gift.id)) errors.push(`sin perfil reconocible: ${gift.id} (recipient: ${gift.recipient})`);
}

// Coherencia de cada regalo con profiles.js
for (const gift of gifts) {
  const profileId = getProfileIdFromGiftId(gift.id);
  if (gift.affiliate_url_format && !gift.affiliate_url_format.includes(gift.asin)) errors.push(`enlace sin su ASIN: ${gift.id}`);
  if (profileId && gift.emoji !== PROFILE_EMOJI_MAP[profileId]) errors.push(`emoji ≠ ${PROFILE_EMOJI_MAP[profileId]}: ${gift.id} (${gift.emoji || 'vacío'})`);
  if (profileId && gift.tier !== profileSegmentById[profileId]) errors.push(`tier ≠ ${profileSegmentById[profileId]}: ${gift.id} (${gift.tier})`);
}

const profileIds = [...new Set(Object.values(idToProfileMap).map(normalizeProfileId))];
for (const profileId of profileIds.filter((id) => !PROFILE_DISPLAY_ORDER.includes(id))) {
  errors.push(`perfil ausente del style guide: ${profileId}`);
}

const badCopy = gifts.filter((gift) => !hasUsableCopy(gift));
if (badCopy.length) warnings.push(`${badCopy.length} regalos con copy ausente o con restos de notas internas`);

// --- Catálogo EN --------------------------------------------------------------
for (const id of duplicates(english.map((gift) => gift.id))) errors.push(`EN: id duplicado: ${id}`);
for (const asin of duplicates(english.map((gift) => gift.asin).filter(Boolean))) errors.push(`EN: ASIN duplicado: ${asin}`);
for (const gift of english) {
  const profile = gift.profileTags?.[0];
  if (!EN_PROFILE_IDS.has(profile)) errors.push(`EN: perfil inválido en ${gift.id}: ${profile}`);
  if (gift.classification?.primary_profile && gift.classification.primary_profile !== profile) {
    errors.push(`EN: classification.primary_profile no coincide con profileTags en ${gift.id}`);
  }
  if (!['manual', 'ai'].includes(gift.copy_source)) errors.push(`EN: copy_source inválido en ${gift.id}: ${gift.copy_source}`);
  const image = String(gift.image || '').replace(/^\/images\//, '').split('?')[0];
  if (!image || !imagesOnDisk.has(image)) errors.push(`EN: imagen ausente en ${gift.id}: ${gift.image}`);
  if (gift.copy_status === 'pending' && (gift.justification || gift.why_it_works)) {
    warnings.push(`EN: ${gift.id} tiene copy_status: pending pero ya trae texto`);
  }
}

// --- Validación común ES/EN: enlaces, imágenes y estado ------------------------
for (const { prefix, catalog } of [{ prefix: 'ES', catalog: gifts }, { prefix: 'EN', catalog: english }]) {
  const tag = prefix === 'EN' ? 'EN: ' : '';
  for (const gift of catalog) {
    if (gift.link_check && !LINK_STATUSES.includes(gift.link_check.status)) {
      errors.push(`${tag}link_check.status no válido en ${gift.id}: ${gift.link_check.status}`);
    }
    if (gift.link_check?.replaced_by && !catalog.some((item) => item.id === gift.link_check.replaced_by)) {
      errors.push(`${tag}${gift.id}: su sustituto no existe: ${gift.link_check.replaced_by}`);
    } else if (gift.link_check?.replaced_by) {
      const replacement = catalog.find((item) => item.id === gift.link_check.replaced_by);
      if (!isLinkUsable(replacement)) warnings.push(`${tag}${gift.id}: su sustituto ${replacement.id} también está retirado`);
    }
  }
  const due = dueGifts(catalog).length;
  if (due) warnings.push(`${due} regalos ${prefix} sin revisar su enlace en 35 días o más: ejecuta node tools/review-links.mjs --locale ${prefix.toLowerCase()}`);
}

const retiredWithoutReplacement = [...gifts, ...english].filter((gift) => !isLinkUsable(gift) && !gift.link_check.replaced_by);
if (retiredWithoutReplacement.length) {
  warnings.push(`${retiredWithoutReplacement.length} regalos retirados sin sustituto (ocultos en la web): ${retiredWithoutReplacement.slice(0, 3).map((gift) => gift.id).join(', ')}${retiredWithoutReplacement.length > 3 ? '…' : ''}`);
}

// --- Productos propios de guías (guide-gifts.json) -----------------------------
const catalogIdByAsin = new Map(gifts.map((gift) => [gift.asin, gift.id]));
const catalogIds = new Set(gifts.map((gift) => gift.id));
for (const id of duplicates(guideGifts.map((gift) => gift.id))) errors.push(`guide-gifts: id duplicado: ${id}`);
for (const gift of guideGifts) {
  if (catalogIds.has(gift.id)) errors.push(`guide-gifts: el id ya existe en el catálogo: ${gift.id}`);
  if (!gift.product_name || !gift.image) errors.push(`guide-gifts: falta product_name o image: ${gift.id}`);
  if (gift.asin && catalogIdByAsin.has(gift.asin)) errors.push(`guide-gifts: ${gift.id} ya está en el catálogo como ${catalogIdByAsin.get(gift.asin)}; usa ese id en la guía`);
  if (!gift.asin) warnings.push(`guide-gifts: sin ASIN (enlace sin comprobar): ${gift.id}`);
  if (gift.pending_catalog) warnings.push(`guide-gifts: pendiente de pasar al catálogo (gift:add) y de cambiar su id en la guía: ${gift.id}`);
  if (/placeholder/i.test(gift.image || '')) warnings.push(`guide-gifts: imagen placeholder: ${gift.id}`);
}
for (const asin of duplicates(guideGifts.map((gift) => gift.asin).filter(Boolean))) errors.push(`guide-gifts: ASIN duplicado: ${asin}`);

// --- Guías (src/data/guides/*.json) -------------------------------------------
const knownIds = new Set([...catalogIds, ...guideGifts.map((gift) => gift.id)]);
const guideOnlyIds = new Set(guideGifts.map((gift) => gift.id));
const guideFiles = fs.existsSync(GUIDES_DIR) ? fs.readdirSync(GUIDES_DIR).filter((file) => file.endsWith('.json')) : [];
const usedByGuides = new Set();
const retiredIds = new Set(gifts.filter((gift) => !isLinkUsable(gift)).map((gift) => gift.id));
for (const file of guideFiles) {
  let guide;
  try {
    guide = JSON.parse(fs.readFileSync(path.join(GUIDES_DIR, file), 'utf8'));
  } catch (error) {
    errors.push(`guía ${file}: JSON no válido (${error.message})`);
    continue;
  }
  const result = guideProblems(guide, { knownIds, guideOnlyIds, fileSlug: file.replace(/\.json$/, '') });
  errors.push(...result.errors);
  warnings.push(...result.warnings);
  (guide.sections || []).flatMap((section) => section.items || []).forEach((item) => {
    usedByGuides.add(item.id);
    if (retiredIds.has(item.id)) warnings.push(`guía ${guide.slug}: usa un producto retirado (ya no está en Amazon): ${item.id}`);
  });
}
for (const gift of guideGifts.filter((item) => !usedByGuides.has(item.id))) warnings.push(`guide-gifts: ninguna guía usa ${gift.id}`);

// Aviso: clasificación sin revisar
const unreviewed = gifts.filter((gift) => /^(Sin revisar:|Regalo para .+ en rango )/.test(gift.classification?.editorial_note || ''));
if (unreviewed.length) warnings.push(`${unreviewed.length} regalos con clasificación sin revisar: ${unreviewed.slice(0, 4).map((gift) => gift.id).join(', ')}${unreviewed.length > 4 ? '…' : ''}`);

console.log(`[validate-data] ${gifts.length} regalos ES, ${english.length} EN, ${retired.length} retirados, ${guideGifts.length} propios de guías, ${guideFiles.length} guías.`);
warnings.forEach((warning) => console.warn(`  aviso: ${warning}`));
errors.forEach((error) => console.error(`  ERROR: ${error}`));

if (errors.length) {
  console.error(`\n✗ ${errors.length} errores.`);
  process.exitCode = 1;
} else {
  console.log('✔ Catálogo coherente con profiles.js.');
}
