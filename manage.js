#!/usr/bin/env node
/**
 * Gestión del archivo de retirados ES (src/data/secondary-gifts-es.json).
 * El alta habitual NO pasa por aquí: usa `npm run gift:add`.
 *
 *   node manage.js status             - Ver estado general
 *   node manage.js clean              - Eliminar duplicados del archivo de retirados
 *   node manage.js list [perfil]      - Listar retirados
 *   node manage.js promote [ID/ASIN]  - Devolver un retirado al final de gifts.json
 *   node manage.js demote [ID/ASIN]   - Retirar de gifts.json (sin borrar)
 */
import process from 'node:process';
import {
  localeConfig,
  loadCatalog,
  normalizeImage,
  readJson,
  saveCatalog,
  writeJsonAtomic,
} from './tools/lib/catalog-config.mjs';
import { profileDisplayLabels } from './src/lib/profiles.js';

const cfg = localeConfig('es');
const RETIRED_PATH = cfg.secondaryPath;

// Compatibilidad con los stubs antiguos del archivo de retirados.
const LEGACY_PREFIX_MAP = {
  'invisible-friend': 'for-invisible-friend',
  detalle: 'small-gift',
  'solo-porque-si': 'just-because',
  'quien-lo-tiene-todo': 'for-someone-who-has-everything',
};
const LEGACY_PROFILE_NAMES = {
  'amigo-invisible': 'PARA AMIGO INVISIBLE',
  detalle: 'EL DETALLE',
  'solo-porque-si': 'SOLO PORQUE SÍ',
  'quien-lo-tiene-todo': 'PARA QUIEN LO TIENE TODO',
  'basicos-utiles': 'BÁSICOS ÚTILES',
  ninos: 'PARA NIÑOS (5–12 AÑOS)',
};

function normalizeRetired(product) {
  const next = { ...product };
  if (next.profile_fit && !next.profiles) {
    const fit = next.profile_fit.replace(/-/g, '_');
    next.profiles = [
      profileDisplayLabels[fit] ||
      LEGACY_PROFILE_NAMES[next.profile_fit] ||
      `Perfil: ${next.profile_fit}`,
    ];
  }
  for (const [oldPrefix, newPrefix] of Object.entries(LEGACY_PREFIX_MAP)) {
    if (next.id.startsWith(`${oldPrefix}-`)) {
      next.id = next.id.replace(`${oldPrefix}-`, `${newPrefix}-`);
      break;
    }
  }
  if (next.image) next.image = normalizeImage(next.image);
  return next;
}

function load() {
  return { gifts: loadCatalog('es'), retired: readJson(RETIRED_PATH, []) };
}

function save(gifts, retired) {
  saveCatalog('es', gifts);
  writeJsonAtomic(RETIRED_PATH, retired);
}

function status() {
  const { gifts, retired } = load();
  const giftAsins = new Set(gifts.map((gift) => gift.asin));
  const duplicates = retired.filter((gift) => giftAsins.has(gift.asin));
  console.log(`\n=== ESTADO DEL PROYECTO ===`);
  console.log(`Catálogo ES (gifts.json): ${gifts.length} productos`);
  console.log(`Retirados (secondary-gifts-es.json): ${retired.length} productos`);
  if (duplicates.length) console.log(`\n[!] Aviso: ${duplicates.length} retirados ya están en el catálogo.`);
}

function clean() {
  const { gifts, retired } = load();
  const giftAsins = new Set(gifts.map((gift) => gift.asin).filter(Boolean));
  const giftIds = new Set(gifts.map((gift) => gift.id));
  const cleaned = retired.filter((gift) => !giftAsins.has(gift.asin) && !giftIds.has(gift.id));
  if (cleaned.length < retired.length) {
    save(gifts, cleaned);
    console.log(`\n[+] Limpieza completada: ${retired.length - cleaned.length} duplicados eliminados.`);
  } else {
    console.log('\n[+] El archivo de retirados ya está limpio.');
  }
}

function list(profile) {
  const { retired } = load();
  const filtered = profile
    ? retired.filter((gift) => String(gift.profile_fit || '').includes(profile))
    : retired;
  console.log(`\n=== RETIRADOS${profile ? ` (Perfil: ${profile})` : ''} ===`);
  if (!filtered.length) return console.log('No hay productos que coincidan.');
  filtered.forEach((gift) => {
    const hasImg = gift.image ? '[IMG]' : '[   ]';
    console.log(`${hasImg} ID: ${gift.id.padEnd(35)} | ASIN: ${String(gift.asin || '').padEnd(10)} | ${gift.product_name}`);
  });
}

function promote(idOrAsin) {
  if (!idOrAsin) return console.log('\n[!] Indica el ID o ASIN a promover.');
  const { gifts, retired } = load();
  const retiredIndex = retired.findIndex((gift) => gift.id === idOrAsin || gift.asin === idOrAsin);
  const showcaseIndex = gifts.findIndex((gift) => gift.id === idOrAsin || gift.asin === idOrAsin);

  if (retiredIndex === -1 && showcaseIndex === -1) {
    return console.log(`\n[!] No se encontró '${idOrAsin}' ni en retirados ni en el catálogo.`);
  }

  const product = normalizeRetired(retiredIndex !== -1 ? retired[retiredIndex] : gifts[showcaseIndex]);
  if (product.asin && gifts.some((gift, index) => gift.asin === product.asin && index !== showcaseIndex)) {
    return console.log(`\n[!] Ya existe un producto con el ASIN ${product.asin} en el catálogo.`);
  }
  if (gifts.some((gift, index) => gift.id === product.id && index !== showcaseIndex)) {
    return console.log(`\n[!] Ya existe un producto con el id ${product.id} en el catálogo.`);
  }

  // La homepage y las páginas de perfil priorizan el último índice:
  // añadir al final basta, sin reordenar el catálogo entero.
  const nextGifts = gifts.filter((_, index) => index !== showcaseIndex);
  nextGifts.push(product);
  const nextRetired = retired.filter((_, index) => index !== retiredIndex);
  save(nextGifts, nextRetired);
  console.log(`\n[+] PROMOVIDO: '${product.product_name}' añadido al final de gifts.json.`);
}

function demote(idOrAsin) {
  if (!idOrAsin) return console.log('\n[!] Indica el ID o ASIN a retirar.');
  const { gifts, retired } = load();
  const index = gifts.findIndex((gift) => gift.id === idOrAsin || gift.asin === idOrAsin);
  if (index === -1) return console.log(`\n[!] No se encontró '${idOrAsin}' en el catálogo.`);

  const [product] = gifts.splice(index, 1);
  retired.push(product);
  save(gifts, retired);
  console.log(`\n[-] RETIRADO: '${product.product_name}' guardado en secondary-gifts-es.json.`);
}

const [cmd, target] = process.argv.slice(2);
const commands = { status, clean, list, promote, demote };
if (commands[cmd]) commands[cmd](target);
else {
  console.log('\nUso de manage.js:');
  console.log('  node manage.js status             - Ver estado general');
  console.log('  node manage.js clean              - Eliminar duplicados del archivo de retirados');
  console.log('  node manage.js list [perfil]      - Listar retirados');
  console.log('  node manage.js promote [ID/ASIN]  - Devolver un retirado al catálogo');
  console.log('  node manage.js demote [ID/ASIN]   - Retirar del catálogo sin borrar');
}
