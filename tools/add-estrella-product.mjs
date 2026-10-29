#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const JSON_PATH = path.join(ROOT, 'src', 'data', 'guide-products', 'estrella.json');
const IMAGES_DIR = path.join(ROOT, 'public', 'images');

const BADGES = {
  REGALO_ESTRELLA: 'REGALO ESTRELLA',
  ANFITRION_INSUPERABLE: 'EL ANFITRIÓN INSUPERABLE',
  MAS_ALLA_DEL_MUNDIAL: 'MÁS ALLÁ DEL MUNDIAL',
  PARA_EL_VIAJE_DE_SU_VIDA: 'PARA EL VIAJE DE SU VIDA',
  EL_QUE_LO_SABE_TODO: 'EL QUE LO SABE TODO',
  PARA_CRECER_JUGANDO: 'PARA CRECER JUGANDO',
  UNA_VEZ_EN_LA_VIDA: 'UNA VEZ EN LA VIDA',
};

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
  console.error(`[add-estrella-product] ${message}`);
  process.exit(1);
}

const args = parseArgs(process.argv.slice(2));
const name = String(args.name || '').trim();
const asin = String(args.asin || '').trim();
const image = String(args.image || '').trim();
const section = String(args.section || '').trim();
const badgeInput = String(args.badge || 'REGALO_ESTRELLA').trim();
const context = String(args.context || '').trim();
const priceRange = String(args['price-range'] || args.priceRange || '').trim();
const amazonDesc = String(args['amazon-desc'] || args.amazonDesc || '').trim();
const why = String(args['why-here'] || args.why || '').trim();
const best = String(args['best-for'] || args.best || '').trim();
const notIdeal = String(args['not-ideal-for'] || args.notIdeal || '').trim();

if (!name) fail('Falta --name');
if (!asin) fail('Falta --asin');
if (!image) fail('Falta --image');
if (!section) fail('Falta --section (casa|viaje|compartir|animar)');

const badge = BADGES[badgeInput] || BADGES[badgeInput.toUpperCase()] || (Object.values(BADGES).includes(badgeInput) ? badgeInput : null);
if (!badge) fail(`Badge inválido. Usa una clave: ${Object.keys(BADGES).join(', ')}`);

const list = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
if (list.some((item) => item.id === (args.id || slugify(name)) || item.asin === asin)) {
  fail(`Ya existe un producto con ese id o ASIN`);
}

const imageName = image.replace('/images/', '').split('?')[0];
const imageExists = fs.existsSync(path.join(IMAGES_DIR, imageName)) ||
  fs.readdirSync(IMAGES_DIR).some((file) => file.startsWith(imageName + '.') || file === imageName);
if (!imageExists) {
  console.warn(`[add-estrella-product] Aviso: la imagen ${imageName} no existe en public/images`);
}

const entry = {
  id: args.id || slugify(name),
  badge,
  name,
  ...(context ? {} : {}),
  amazon_url: `https://amazon.es/dp/${asin}/?tag=skaldcraft-21`,
  image_url: image,
  section,
  ...(context ? { context } : {}),
  ...(priceRange ? { priceRange } : {}),
  ...(amazonDesc ? { amazon_description: amazonDesc } : {}),
  ...(why ? { why_here: why } : {}),
  ...(best ? { best_for: best } : {}),
  ...(notIdeal ? { not_ideal_for: notIdeal } : {}),
};

list.push(entry);
fs.writeFileSync(JSON_PATH, JSON.stringify(list, null, 2), 'utf8');

console.log('[add-estrella-product] Añadido:');
console.log(JSON.stringify(entry, null, 2));
console.log('\nSi no indicaste description, se generará automáticamente en build.');