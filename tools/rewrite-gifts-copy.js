#!/usr/bin/env node
/**
 * Regenera con IA (Ollama) el copy de cada regalo y sus metadatos SEO.
 *
 *   Copy -> src/data/gifts.json     (solo justification y why_it_works)
 *   SEO  -> src/data/gift-seo.json  (por asin: keyword, meta_title, meta_description, summary, faq)
 *
 * Uso:
 *   node tools/rewrite-gifts-copy.js                procesa los regalos sin entrada SEO (se puede relanzar: continúa)
 *   node tools/rewrite-gifts-copy.js --limit=5      solo los 5 primeros pendientes (para probar)
 *   node tools/rewrite-gifts-copy.js --asin=B0XXXX  solo ese regalo
 *   node tools/rewrite-gifts-copy.js --force        rehace todos, también los que ya tienen SEO
 *   node tools/rewrite-gifts-copy.js --dry-run      no escribe nada
 *
 * Prioridad del copy: IA (Ollama) > plantilla. Cada regalo lleva `copy_source` en gifts.json:
 *   'ai'      → escrito por esta IA.
 *   'manual'  → editado a mano: no se sobrescribe salvo con --force.
 *   'template'→ respaldo de plantilla: la IA lo reemplaza en cuanto puede.
 * Si la IA falla con un regalo: se conserva su texto actual si es utilizable; si falta o tiene
 * restos de notas internas, se usa la plantilla de respaldo. En ambos casos no se crea su entrada SEO:
 * la siguiente ejecución lo reintenta. Los archivos se guardan cada pocos regalos y al pulsar Ctrl+C.
 *
 * La web lee el texto de gifts-detail.json, que se genera a partir de gifts.json
 * (tools/build-market-data.mjs). Por eso, al guardar cambios se regeneran también gifts-light.json
 * y gifts-detail.json; sin eso, la web seguiría mostrando el texto antiguo.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateGiftContent } from '../src/lib/giftCopyAI.mjs';
import { hasUsableCopy, rewriteGiftCopy } from '../src/lib/giftCopy.js';
import { buildMarketCatalogSnapshots } from './build-market-data.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const giftsPath = path.join(__dirname, '..', 'src', 'data', 'gifts.json');
const seoPath = path.join(__dirname, '..', 'src', 'data', 'gift-seo.json');

const args = process.argv.slice(2);
const hasFlag = (name) => args.includes(`--${name}`);
const valueOf = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.split('=')[1];

const force = hasFlag('force');
const dryRun = hasFlag('dry-run');
const onlyAsin = valueOf('asin');
const limit = Number(valueOf('limit')) || Infinity;
const CHECKPOINT_EVERY = 5;

function readJson(file, fallback) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : fallback;
}

// Escritura atómica: un corte a mitad de escritura no deja el JSON a medias.
function writeJsonAtomic(file, data) {
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, file);
}

const gifts = readJson(giftsPath, null);
if (!Array.isArray(gifts)) {
  console.error(`[rewrite-gifts-copy] ${giftsPath} no es una lista de regalos.`);
  process.exit(1);
}
const seo = readJson(seoPath, {});

const isReady = (gift) => {
  const status = String(gift?.staging?.status || '').trim();
  return !status || status === 'ready_to_promote';
};

const queue = gifts
  .filter((gift) => gift?.asin && isReady(gift))
  .filter((gift) => (onlyAsin ? gift.asin === onlyAsin : force || !seo[gift.asin]))
  .slice(0, limit);

let dirty = false;
let savedAny = false;

// Guarda gifts.json y gift-seo.json (checkpoint). No toca los derivados.
function save() {
  if (dryRun || !dirty) return;
  writeJsonAtomic(giftsPath, gifts);
  writeJsonAtomic(seoPath, seo);
  dirty = false;
  savedAny = true;
}

// Cierra la ejecución: guarda y regenera gifts-light.json / gifts-detail.json si hubo cambios.
function finish() {
  save();
  if (savedAny) buildMarketCatalogSnapshots();
}

process.on('SIGINT', () => {
  console.log('\n[rewrite-gifts-copy] Interrumpido: guardando lo hecho hasta ahora…');
  finish();
  process.exit(130);
});

console.log(`[rewrite-gifts-copy] ${queue.length} regalos por procesar${dryRun ? ' (dry-run)' : ''}.`);

const seoThisRun = new Set();
let done = 0;
let failed = 0;
let withoutSeo = 0;

for (const [index, gift] of queue.entries()) {
  console.log(`[${index + 1}/${queue.length}] ${gift.asin} · ${gift.product_name}`);

  // Un asin puede estar en varios regalos: su SEO se genera una sola vez.
  const needsSeo = !seoThisRun.has(gift.asin) && (force || !seo[gift.asin]);
  const content = await generateGiftContent(gift, { withSeo: needsSeo });

  if (!content) {
    failed += 1;
    if (hasUsableCopy(gift)) {
      console.warn('  ✗ La IA no devolvió un resultado válido; se conserva el texto actual.');
    } else {
      Object.assign(gift, rewriteGiftCopy(gift)); // respaldo: plantilla (respeta 'ai' y 'manual')
      dirty = true;
      console.warn('  ✗ La IA no devolvió un resultado válido y el texto actual no es utilizable; se usa la plantilla.');
    }
    continue;
  }

  if (gift.copy_source !== 'manual' || force) {
    gift.justification = content.justification;
    gift.why_it_works = content.whyItWorks;
    gift.copy_source = 'ai';
  }

  if (content.seo) {
    seo[gift.asin] = { ...content.seo, generated_at: new Date().toISOString().slice(0, 10) };
    seoThisRun.add(gift.asin);
  } else if (needsSeo) {
    withoutSeo += 1;
    console.warn('  ! Copy actualizado, pero sin metadatos SEO; se reintentará en la próxima ejecución.');
  }

  dirty = true;
done += 1;

if (dryRun) {
  console.log(`  → ${content.justification}`);
  console.log(`     ${content.whyItWorks}`);
}

if (done % CHECKPOINT_EVERY === 0) save();
}

finish();
console.log(`[rewrite-gifts-copy] Hecho: ${done} actualizados, ${failed} fallidos, ${withoutSeo} sin SEO.`);
if (failed + withoutSeo > 0) console.log('  Vuelve a lanzar el script para reintentar los pendientes.');
