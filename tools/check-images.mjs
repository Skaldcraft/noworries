#!/usr/bin/env node
/**
 * Comprueba que las imágenes que citan los catálogos existen en public/images
 * y lista las que ya no usa ningún producto.
 *
 *   node tools/check-images.mjs     (sale con código 1 si falta alguna imagen)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const IMAGES_DIR = path.join(ROOT, 'public', 'images');
const CATALOGS = ['gifts.json', 'secondary-gifts-es.json', 'guide-gifts.json', 'english-gifts.json']
  .map((file) => path.join(ROOT, 'src', 'data', file))
  .filter((file) => fs.existsSync(file));

const LANDING_FILES = ['regalos_sin_estres.html', 'server/under-construction.html'];
const products = CATALOGS.flatMap((file) => JSON.parse(fs.readFileSync(file, 'utf8')));
const filesInDir = new Set(fs.readdirSync(IMAGES_DIR));
const referenced = new Set();
const missing = [];
const withoutImage = [];

for (const product of products) {
  const image = String(product.image || '').trim();
  if (!image) {
    withoutImage.push(product);
    continue;
  }
  const name = image.replace(/^\/images\//, '').split('?')[0];
  referenced.add(name);
  // GiftCard.jsx generates .webp and -320.webp srcset derivatives from the catalog image.
  const baseName = name.replace(/\.(jpe?g|png|webp)$/i, '');
  for (const variant of [`${baseName}.webp`, `${baseName}-320.webp`]) {
    if (filesInDir.has(variant)) referenced.add(variant);
  }
  if (!filesInDir.has(name)) missing.push(product);
}

// Static landing pages reference images/videos directly (not via catalogs).
for (const file of LANDING_FILES) {
  const fullPath = path.join(ROOT, file);
  if (!fs.existsSync(fullPath)) continue;
  for (const match of fs.readFileSync(fullPath, 'utf8').matchAll(/\/images\/([A-Za-z0-9._-]+)/g)) {
    referenced.add(match[1]);
  }
}

const unused = [...filesInDir].filter((file) => !referenced.has(file) && file !== '.gitkeep');
const print = (title, items, format) => {
  if (items.length) console.log(`\n${title} (${items.length}):\n${items.map(format).join('\n')}`);
};

console.log(`[check-images] ${products.length} productos en ${CATALOGS.length} catálogos, ${filesInDir.size} archivos en public/images.`);
print('Imágenes que faltan', missing, (p) => `- ${p.product_name} (${p.id}): ${p.image}`);
print('Productos sin imagen', withoutImage, (p) => `- ${p.product_name} (${p.id})`);
print('Imágenes sin usar', unused, (file) => `- ${file}`);

if (missing.length) {
  process.exitCode = 1;
} else {
  console.log('\n✔ Todas las imágenes referenciadas existen.');
}
