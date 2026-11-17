#!/usr/bin/env node
/**
 * Valida los catálogos contra el código real (src/lib/profiles.js y giftCopy.js).
 * Sustituye a scripts/validate-profiles.mjs, que comprobaba una copia propia del mapa de ids.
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

const DATA_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data');
const readCatalog = (file) => {
  const full = path.join(DATA_DIR, file);
  return fs.existsSync(full) ? JSON.parse(fs.readFileSync(full, 'utf8')) : [];
};

const gifts = readCatalog('gifts.json');
const secondary = readCatalog('secondary-gifts-es.json');
const errors = [];
const warnings = [];

const duplicates = (values) => [...new Set(values.filter((value, i) => values.indexOf(value) !== i))];

// Identificadores
for (const id of duplicates(gifts.map((gift) => gift.id))) errors.push(`id duplicado: ${id}`);
for (const asin of duplicates(gifts.map((gift) => gift.asin).filter(Boolean))) errors.push(`ASIN duplicado: ${asin}`);

// Perfil reconocible (también en el almacén secundario)
for (const gift of [...gifts, ...secondary]) {
  if (!getProfileIdFromGiftId(gift.id)) errors.push(`sin perfil reconocible: ${gift.id} (recipient: ${gift.recipient})`);
}

// Coherencia de cada regalo con profiles.js
for (const gift of gifts) {
  const profileId = getProfileIdFromGiftId(gift.id);
  if (gift.affiliate_url_format && !gift.affiliate_url_format.includes(gift.asin)) errors.push(`enlace sin su ASIN: ${gift.id}`);
  if (profileId && gift.emoji !== PROFILE_EMOJI_MAP[profileId]) errors.push(`emoji ≠ ${PROFILE_EMOJI_MAP[profileId]}: ${gift.id} (${gift.emoji || 'vacío'})`);
  if (profileId && gift.tier !== profileSegmentById[profileId]) errors.push(`tier ≠ ${profileSegmentById[profileId]}: ${gift.id} (${gift.tier})`);
}

// Perfiles del mapa que el style guide no conoce
const profileIds = [...new Set(Object.values(idToProfileMap).map(normalizeProfileId))];
for (const profileId of profileIds.filter((id) => !PROFILE_DISPLAY_ORDER.includes(id))) {
  errors.push(`perfil ausente del style guide: ${profileId}`);
}

// Avisos: copy con restos de notas internas o sin escribir
const badCopy = gifts.filter((gift) => !hasUsableCopy(gift));
if (badCopy.length) warnings.push(`${badCopy.length} regalos con copy ausente o con restos de notas internas (rewrite-gifts-copy.js / copy:enrich)`);

// Aviso: clasificación sin revisar (la deja add-profile-product con valores por defecto)
const unreviewed = gifts.filter((gift) => /^(Sin revisar:|Regalo para .+ en rango )/.test(gift.classification?.editorial_note || ''));
if (unreviewed.length) warnings.push(`${unreviewed.length} regalos con clasificación sin revisar: ${unreviewed.slice(0, 4).map((gift) => gift.id).join(', ')}${unreviewed.length > 4 ? '…' : ''}`);

console.log(`[validate-data] ${gifts.length} regalos, ${secondary.length} en almacén secundario.`);
warnings.forEach((warning) => console.warn(`  aviso: ${warning}`));
errors.forEach((error) => console.error(`  ERROR: ${error}`));

if (errors.length) {
  console.error(`\n✗ ${errors.length} errores.`);
  process.exitCode = 1;
} else {
  console.log('✔ Catálogo coherente con profiles.js.');
}
