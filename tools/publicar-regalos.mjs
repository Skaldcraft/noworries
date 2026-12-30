#!/usr/bin/env node
/** Publica regalos ocultos ya revisados: node tools/publicar-regalos.mjs <asin> [<asin>...] */
import { loadCatalog, saveCatalog } from './lib/catalog-config.mjs';
import { applyLinkCheck } from '../src/lib/linkCheck.js';

const asins = process.argv.slice(2);
const gifts = loadCatalog('es');
const unknown = asins.filter((asin) => !gifts.some((gift) => gift.asin === asin));

if (!asins.length || unknown.length) {
  console.error(unknown.length ? `ASIN no encontrado: ${unknown.join(', ')}` : 'Indica al menos un ASIN.');
  process.exit(1);
}

saveCatalog('es', gifts.map((gift) => {
  if (!asins.includes(gift.asin)) return gift;
  const { copy_status: _pending, ...published } = applyLinkCheck(gift, { status: 'ok' });
  return published;
}));
console.log(`Publicados: ${asins.length}`);
