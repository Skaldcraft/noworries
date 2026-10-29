#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const PRODUCTS_DIR = path.join(ROOT, 'src', 'data', 'guide-products');
const IMAGES_DIR = path.join(ROOT, 'public', 'images');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const value = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    args[key] = value;
  }
  return args;
}

function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function fail(message) {
  console.error(`[add-guide-product] ${message}`);
  process.exit(1);
}

const args = parseArgs(process.argv.slice(2));
const guide = args.guide;
const section = args.section || 'profilesSection';
const asin = String(args.asin || '').trim();
const title = String(args.title || '').trim();
const image = String(args.image || '').trim();
const context = String(args.context || '').trim();
const html = String(args.html || '').trim();
const priceRange = String(args['price-range'] || args.priceRange || '').trim();
const amazonDesc = String(args['amazon-desc'] || args.amazonDesc || '').trim();

if (!guide) fail('Falta --guide (ej. regalos-contra-el-calor)');
if (!asin) fail('Falta --asin');
if (!title) fail('Falta --title');
if (!image) fail('Falta --image');

const filePath = path.join(PRODUCTS_DIR, `${guide}.json`);
if (!fs.existsSync(filePath)) {
  fs.mkdirSync(PRODUCTS_DIR, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify({ [section]: [] }, null, 2), 'utf8');
}

const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
if (!data[section] || !Array.isArray(data[section])) {
  data[section] = [];
}

if (data[section].some((item) => item.asin === asin)) {
  fail(`El ASIN ${asin} ya existe en ${guide}/${section}`);
}

const imageName = image.replace('/images/', '').split('?')[0];
const imageExists = fs.existsSync(path.join(IMAGES_DIR, imageName)) ||
  fs.readdirSync(IMAGES_DIR).some((file) => file.startsWith(imageName + '.') || file === imageName);
if (!imageExists) {
  console.warn(`[add-guide-product] Aviso: la imagen ${imageName} no existe en public/images`);
}

const entry = {
  id: args.id || slugify(title),
  asin,
  image,
  title,
  ...(context ? { context } : {}),
  ...(html ? { html } : {}),
  ...(priceRange ? { priceRange } : {}),
  ...(amazonDesc ? { amazon_description: amazonDesc } : {}),
};

data[section].push(entry);
fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');

console.log(`[add-guide-product] Añadido a ${guide}.json -> ${section}`);
console.log(JSON.stringify(entry, null, 2));
console.log('\nRecuerda: la guía debe importar buildGuideCards y usar buildGuideCards(data.section).');