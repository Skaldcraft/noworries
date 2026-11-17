#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawnSync } from 'node:child_process';
import { PROFILE_EMOJI_MAP, getProfileIdFromGiftId, profileSegmentById } from '../src/lib/profiles.js';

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
  viajeros: 'PARA GENTE VIAJERA',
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

// Clasificación editorial opcional. Sin estas opciones la ficha queda con valores por defecto
// y una nota "Sin revisar", que `npm run validate:data` señala como aviso.
//   --type practico|hobby|accesorio|...  --contexts viaje,maleta  --effort facil|pensado|sorprendente|potente
//   --risk bajo|medio|alto  --novelty ...  --practicality ...  --value ...  --premium ...  --note "texto"
const classificationOverrides = {
  gift_type: args.type,
  use_contexts: typeof args.contexts === 'string' ? args.contexts.split(',').map((item) => item.trim()).filter(Boolean) : undefined,
  effort_level: args.effort,
  risk_level: args.risk,
  novelty_level: args.novelty,
  practicality_level: args.practicality,
  perceived_value_level: args.value,
  premium_level: args.premium,
  editorial_note: args.note,
};

if (!asin) fail('Falta --asin');
if (!profile || !PREFIX_MAP[profile]) fail(`Perfil inválido. Usa: ${Object.keys(PREFIX_MAP).join(', ')}`);
if (!range) fail('Falta --range (under15, 15-35, 35-70, 70-150)');
if (!image) fail('Falta --image');

const title = finalTitle || optimizeTitle(amazonTitle);
if (!title) fail('Falta --title o --amazon-title');

const secondary = JSON.parse(fs.readFileSync(SECONDARY_PATH, 'utf8'));
const id = args.id || `${PREFIX_MAP[profile]}-${range}-${slugify(title)}`;
if (secondary.some((p) => p.id === id || p.asin === asin)) fail('Ya existe un producto con ese id o ASIN');
if (getProfileIdFromGiftId(id) !== profile) fail(`El id "${id}" no se reconoce como del perfil ${profile} en src/lib/profiles.js`);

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

  const defaults = {
    primary_profile: profile,
    gift_type: giftTypes[priceRange] || 'accesorio',
    use_contexts: ['uso_diario'],
    effort_level: effortLevels[priceRange] || 'pensado',
    risk_level: riskLevels[priceRange] || 'bajo',
    novelty_level: noveltyLevels[priceRange] || 'alto',
    practicality_level: practicalityLevels[priceRange] || 'medio',
    perceived_value_level: perceivedValueLevels[priceRange] || 'alto',
    premium_level: premiumLevels[priceRange] || 'medio',
    editorial_note: `Sin revisar: ${PROFILE_DISPLAY_LABELS[profile]} en rango ${priceRange}`,
  };
  const overrides = Object.fromEntries(Object.entries(classificationOverrides).filter(([, value]) => value !== undefined && value !== true));
  return { ...defaults, ...overrides };
}

const entry = {
  id,
  recipient: PROFILE_DISPLAY_LABELS[profile],
  emoji: emoji || PROFILE_EMOJI_MAP[profile] || '',
  tier: profileSegmentById[profile] || 'person',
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