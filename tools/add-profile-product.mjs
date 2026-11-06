#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const SECONDARY_PATH = path.join(ROOT, 'src', 'data', 'secondary-gifts-es.json');
const IMAGES_DIR = path.join(ROOT, 'public', 'images');

const PREFIX_MAP = {
  pareja: 'for-couple',
  mama: 'for-mom',
  papa: 'for-dad',
  bebes: 'for-babies',
  ninos: 'for-kids',
  adolescentes: 'for-teens',
  abuelos: 'for-grandparents',
  mejor_amigo: 'for-best-friend',
  deportistas: 'for-fitness',
  viajeros: 'for-traveler',
  mascotas: 'for-petowner',
  cocinillas: 'for-cooks',
  creativos: 'for-creative-persons',
  videojugadores: 'for-gamers',
  tecnologicos: 'for-techies',
  vidaconsciente: 'for-selfcare',
  amigo_invisible: 'for-invisible-friend',
  companeros: 'for-coworker',
  celebraciones: 'for-celebration',
  basicos_utiles: 'basicos-utiles',
  nueva_etapa: 'new-job',
  detalle: 'small-gift',
  quien_lo_tiene_todo: 'for-someone-who-has-everything',
};

const PROFILE_DISPLAY_LABELS = {
  pareja: 'PARA TU PAREJA',
  mama: 'PARA MAMÁ',
  papa: 'PARA PAPÁ',
  bebes: 'PARA BEBÉS / NUEVOS PAPÁS',
  ninos: 'PARA NIÑOS (5-12 AÑOS)',
  adolescentes: 'PARA ADOLESCENTES',
  abuelos: 'PARA ABUELOS',
  mejor_amigo: 'PARA TU MEJOR AMIGO/A',
  deportistas: 'PARA DEPORTISTAS',
  viajeros: 'PARA VIAJEROS',
  mascotas: 'PARA AMANTES DE LOS ANIMALES',
  cocinillas: 'PARA COCINILLAS',
  creativos: 'PARA CREATIVOS',
  videojugadores: 'PARA VIDEOJUGADORES',
  tecnologicos: 'PARA TECNOLÓGICOS',
  vidaconsciente: 'VIDA CONSCIENTE',
  amigo_invisible: 'PARA AMIGO INVISIBLE',
  companeros: 'PARA COMPAÑEROS',
  celebraciones: 'PARA CELEBRACIONES',
  basicos_utiles: 'BÁSICOS ÚTILES',
  nueva_etapa: 'NUEVA ETAPA',
  detalle: 'UN DETALLE SIN MÁS',
  quien_lo_tiene_todo: 'PARA QUIEN LO TIENE TODO',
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
  return String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
}

function optimizeTitle(raw) {
  if (!raw) return '';
  let t = String(raw).split(/[|,]/)[0].trim();
  if (t.length > 65) t = t.slice(0, 65).replace(/\s+\S*$/, '');
  if (!t) return '';
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function fail(msg) { console.error(`[add-profile-product] ${msg}`); process.exit(1); }

const args = parseArgs(process.argv.slice(2));
const asin = String(args.asin || '').trim();
const profile = String(args.profile || '').trim();
const range = String(args.range || args['price-range'] || '').trim();
const image = String(args.image || '').trim();
const amazonTitle = String(args['amazon-title'] || args.amazonTitle || '').trim();
const finalTitle = String(args.title || '').trim();
const amazonDesc = String(args['amazon-desc'] || args.amazonDesc || '').trim();
const emoji = String(args.emoji || '').trim();

if (!asin) fail('Falta --asin');
if (!profile || !PREFIX_MAP[profile]) fail(`Perfil inválido. Usa: ${Object.keys(PREFIX_MAP).join(', ')}`);
if (!range) fail('Falta --range (under15, 15-35, 35-70, 70-150)');
if (!image) fail('Falta --image');

const title = finalTitle || optimizeTitle(amazonTitle);
if (!title) fail('Falta --title o --amazon-title');

const secondary = JSON.parse(fs.readFileSync(SECONDARY_PATH, 'utf8'));
const id = args.id || `${PREFIX_MAP[profile]}-${range}-${slugify(title)}`;
if (secondary.some((p) => p.id === id || p.asin === asin)) fail('Ya existe un producto con ese id o ASIN');

const imageName = image.replace('/images/', '').split('?')[0];
const imageExists = fs.existsSync(path.join(IMAGES_DIR, imageName)) ||
  fs.readdirSync(IMAGES_DIR).some((f) => f.startsWith(imageName + '.') || f === imageName);
if (!imageExists) console.warn(`[add-profile-product] Aviso: imagen ${imageName} no existe`);

function getClassification(profile, priceRange) {
  const giftTypes = {
    'under15': 'accesorio',
    '15-35': 'accesorio',
    '35-70': 'accesorio',
    '70-150': 'accesorio'
  };
  const effortLevels = {
    'under15': 'facil',
    '15-35': 'pensado',
    '35-70': 'pensado',
    '70-150': 'potente'
  };
  const riskLevels = {
    'under15': 'bajo',
    '15-35': 'medio',
    '35-70': 'medio',
    '70-150': 'medio'
  };
  const noveltyLevels = {
    'under15': 'medio',
    '15-35': 'medio',
    '35-70': 'alto',
    '70-150': 'alto'
  };
  const practicalityLevels = {
    'under15': 'alto',
    '15-35': 'medio',
    '35-70': 'alto',
    '70-150': 'bajo'
  };
  const perceivedValueLevels = {
    'under15': 'medio',
    '15-35': 'alto',
    '35-70': 'alto',
    '70-150': 'alto'
  };
  const premiumLevels = {
    'under15': 'bajo',
    '15-35': 'medio',
    '35-70': 'medio',
    '70-150': 'alto'
  };

  return {
    primary_profile: profile,
    gift_type: giftTypes[priceRange] || 'accesorio',
    use_contexts: ['uso_diario'],
    effort_level: effortLevels[priceRange] || 'pensado',
    risk_level: riskLevels[priceRange] || 'bajo',
    novelty_level: noveltyLevels[priceRange] || 'alto',
    practicality_level: practicalityLevels[priceRange] || 'medio',
    perceived_value_level: perceivedValueLevels[priceRange] || 'alto',
    premium_level: premiumLevels[priceRange] || 'medio',
    editorial_note: `Regalo para ${profile.toUpperCase().replace(/_/g, ' ')} en rango ${priceRange}`
  };
}

const entry = {
  id,
  recipient: profile.toUpperCase().replace(/_/g, ' '),
  emoji: emoji || '',
  tier: 'person',
  price_range: range,
  asin,
  product_name: title,
  image,
  tag: 'skaldcraft-21',
  marketplace: 'www.amazon.es',
  affiliate_url_format: `https://www.amazon.es/dp/${asin}/?tag=skaldcraft-21`,
  ...(amazonDesc ? { amazon_description: amazonDesc } : {}),
  classification: getClassification(profile, range)
};

secondary.push(entry);
fs.writeFileSync(SECONDARY_PATH, JSON.stringify(secondary, null, 2), 'utf8');
console.log('[add-profile-product] Ficha creada en secondary:');
console.log(JSON.stringify(entry, null, 2));

// Promote
console.log('\n[add-profile-product] Promoviendo...');
const promote = spawnSync('node', ['manage.js', 'promote', id], { cwd: ROOT, stdio: 'inherit' });
if (promote.status !== 0) fail('Error en promote');

// Enrich copy for this ASIN
console.log('\n[add-profile-product] Generando copy...');
const enrich = spawnSync('node', ['tools/enrich-copy.mjs', '--asin', asin], { cwd: ROOT, stdio: 'inherit' });
if (enrich.status !== 0) fail('Error en enrich-copy');

console.log('\n[add-profile-product] Listo. Valida con: npm run validate:titles && npm run check:health');