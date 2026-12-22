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
  let t = String(raw).split(/[|]/)[0].trim();
  // Elimina sufijos de marketing típicos de Amazon (al final o tras separador).
  t = t
    .replace(/[.,;:\-–—]\s*(regalos?|ideas? de regalo|gift ideas?|regalo original\w*|original\w*|para (hombre|mujer|ella|[eé]l|mam[aá]|pap[aá]|niñ[oa]s?).*)$/i, '')
    .replace(/\s+(regalos?|ideas? de regalo|gift ideas?)$/i, '')
    .replace(/[.,;:\-–—\s]+$/, '')
    .trim();
  // Si queda muy largo, corta por separador natural o por palabra.
  if (t.length > 65) {
    const cut = t.slice(0, 66);
    const sep = Math.max(cut.lastIndexOf(','), cut.lastIndexOf(' - '), cut.lastIndexOf(':'));
    t = (sep >= 35 ? cut.slice(0, sep) : cut).replace(/\s+\S*$/, '').replace(/[.,;:\-–—\s]+$/, '').trim();
  }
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
const amazonDesc = String(args['amazon-desc'] || args.amazonDesc || args.desc || args.description || '').trim();
const emoji = String(args.emoji || '').trim();

// Clasificación editorial: se autoinfiere desde descripción + título + perfil + rango.
// Los flags son opcionales y solo sirven para sobreescribir un caso concreto.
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
if (!amazonDesc) fail('Falta --amazon-desc (la descripción de Amazon se usa para clasificar y generar el copy)');

const title = finalTitle || optimizeTitle(amazonTitle);
if (!title) fail('Falta --title o --amazon-title');

const secondary = JSON.parse(fs.readFileSync(SECONDARY_PATH, 'utf8'));
const id = args.id || `${PREFIX_MAP[profile]}-${range}-${slugify(title)}`;
if (secondary.some((p) => p.id === id || p.asin === asin)) fail('Ya existe un producto con ese id o ASIN');
if (getProfileIdFromGiftId(id) !== profile) fail(`El id "${id}" no se reconoce como del perfil ${profile} en src/lib/profiles.js`);

const imageName = image.replace(/^\/?images\//, '').split('?')[0].replace(/^\/+/, '');
const imageExists = fs.existsSync(path.join(IMAGES_DIR, imageName)) ||
  fs.readdirSync(IMAGES_DIR).some((f) => f.startsWith(imageName + '.') || f === imageName);
if (!imageExists) console.warn(`[add-profile-product] Aviso: imagen ${imageName} no existe en public/images`);
const normalizedImage = image.startsWith('http') ? image : `/images/${imageName}`;

function normalizeText(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const GIFT_TYPE_RULES = [
  { type: 'experiencia', words: ['experiencia', 'smartbox', 'escapada', 'curso', 'taller', 'entrada', 'suscripcion', 'plan para dos'] },
  { type: 'decorativo', words: ['decorac', 'lampara', 'cuadro', 'poster', 'figura', 'escultura', 'marco', 'maceta', 'planta', 'cojin', 'manta', 'cristal grabado', 'foto en cristal'] },
  { type: 'autocuidado', words: ['masaje', 'spa', 'relaj', 'aroma', 'vela', 'difusor', 'aceite', 'crema', 'skincare', 'cuidado personal', 'bienestar', 'meditac', 'descanso', 'almohada', 'bano', 'ducha', 'facial'] },
  { type: 'gadget', words: ['bluetooth', 'usb', 'smart', 'cargador', 'auricular', 'altavoz', 'webcam', 'led', 'pantalla', 'wifi', 'inalambr', 'camara', 'monitor', 'gadget', 'microfono', 'teclado', 'raton', 'power bank', 'proyector', 'recargable'] },
  { type: 'practico', words: ['organizador', 'herramienta', 'soporte', 'botella', 'taza', 'termica', 'termo', 'vaso', 'mochila', 'maleta', 'funda', 'estuche', 'llavero', 'paraguas', 'linterna', 'escalera', 'portatil'] },
  { type: 'hobby', words: ['libro', 'novela', 'comic', 'manga', 'puzzle', 'rompecabezas', 'lego', 'juego', 'juguete', 'carta', 'pintura', 'manualidad', 'dibujo', 'cocina', 'sarten', 'cuchillo', 'receta', 'instrumento', 'jardin', 'bricolaje', 'coser', 'crochet', 'coleccion'] },
  { type: 'comida', words: ['chocolate', 'cafe', 'te', 'vino', 'cava', 'gourmet', 'snack', 'dulce', 'galleta', 'mermelada', 'especia', 'reposteria', 'comida', 'bebida', 'queso', 'miel'] },
  { type: 'accesorio', words: ['accesorio', 'cartera', 'reloj', 'joya', 'pulsera', 'collar', 'gafas', 'calcetin', 'camiseta', 'sudadera', 'bolso', 'correa'] },
];

const USE_CONTEXT_RULES = [
  { context: 'movilidad', words: ['viaje', 'viajar', 'maleta', 'maletin', 'mochila', 'coche', 'tren', 'avion', 'trayecto', 'llevar encima', 'equipaje', 'camping', 'excursion', 'senderismo'] },
  { context: 'descanso', words: ['descanso', 'dormir', 'sueno', 'almohada', 'manta', 'pijama', 'relaj', 'siesta'] },
  { context: 'bienestar', words: ['autocuidado', 'bienestar', 'cuidado personal', 'masaje', 'spa', 'skincare', 'crema', 'aceite', 'salud', 'rutina de cuidado'] },
  { context: 'lectura', words: ['lectura', 'leer', 'libro', 'novela', 'manga', 'comic', 'soporte de lectura'] },
  { context: 'setup', words: ['setup', 'monitor', 'teclado', 'raton', 'microfono', 'webcam', 'auricular', 'streaming', 'gaming', 'videollamada'] },
  { context: 'ambiente', words: ['vela', 'difusor', 'aroma', 'lampara', 'luz decorativa', 'decorac', 'ambiente', 'musica', 'altavoz'] },
  { context: 'compartir', words: ['compartir', 'pareja', 'juego', 'partida', 'familia', 'amigos', 'fiesta', 'reunion', 'cena', 'picnic'] },
  { context: 'confort', words: ['calido', 'calidez', 'comodidad', 'confort', 'termico', 'abrigo', 'calcetin', 'cojin', 'suave'] },
  { context: 'casa', words: ['hogar', 'casa', 'cocina', 'salon', 'dormitorio', 'bano', 'jardin', 'terraza', 'limpieza', 'organizacion', 'garaje'] },
  { context: 'escritorio', words: ['escritorio', 'mesa de trabajo', 'oficina', 'ordenador', 'portatil', 'pc', 'lapiz', 'cuaderno', 'agenda', 'papel'] },
  { context: 'trabajo', words: ['trabajo', 'compañero', 'companero', 'jefe', 'corporativo', 'teletrabajo', 'empresa'] },
  { context: 'detalle', words: ['detalle', 'pequeno', 'sencillo', 'regalo facil'] },
  { context: 'uso_diario', words: ['diario', 'dia a dia', 'todos los dias', 'rutina', 'cotidiano'] },
];

const PROFILE_CONTEXT_DEFAULTS = {
  viajeros: ['movilidad', 'uso_diario'],
  cocinillas: ['casa', 'compartir'],
  deportistas: ['uso_diario', 'movilidad'],
  vidaconsciente: ['bienestar', 'descanso'],
  mascotas: ['casa', 'uso_diario'],
  bebes: ['casa', 'descanso'],
  companeros: ['trabajo', 'escritorio'],
  nueva_etapa: ['trabajo', 'casa'],
  celebraciones: ['compartir', 'detalle'],
  detalle: ['detalle', 'uso_diario'],
};

function matchesAny(text, words) {
  return words
    .map(normalizeText)
    .filter(Boolean)
    .some((word) => new RegExp(`(?:^|\\s)${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(text));
}

function inferGiftType(text, profile) {
  for (const rule of GIFT_TYPE_RULES) {
    if (matchesAny(text, rule.words)) return rule.type;
  }
  if (profile === 'mascotas' || profile === 'bebes') return 'accesorio';
  if (profile === 'cocinillas') return 'hobby';
  return 'accesorio';
}

function inferUseContexts(text, profile, priceRange) {
  const found = [];
  for (const rule of USE_CONTEXT_RULES) {
    const words = rule.words.map(normalizeText).filter(Boolean);
    if (words.some((word) => text.includes(word))) found.push(rule.context);
  }
  if (priceRange === 'under15' && !found.includes('detalle')) found.push('detalle');
  const defaults = PROFILE_CONTEXT_DEFAULTS[profile] || ['uso_diario'];
  for (const ctx of defaults) if (!found.includes(ctx)) found.push(ctx);
  if (found.length === 1 && found[0] !== 'uso_diario') found.push('uso_diario');
  return [...new Set(found)].slice(0, 3);
}

function inferLevels(text, priceRange) {
  const levels = {
    effort_level: { under15: 'facil', '15-35': 'pensado', '35-70': 'pensado', '70-150': 'potente' }[priceRange] || 'pensado',
    risk_level: { under15: 'bajo', '15-35': 'bajo', '35-70': 'medio', '70-150': 'medio' }[priceRange] || 'bajo',
    novelty_level: { under15: 'medio', '15-35': 'medio', '35-70': 'alto', '70-150': 'alto' }[priceRange] || 'medio',
    practicality_level: { under15: 'alto', '15-35': 'alto', '35-70': 'medio', '70-150': 'medio' }[priceRange] || 'medio',
    perceived_value_level: { under15: 'medio', '15-35': 'alto', '35-70': 'alto', '70-150': 'alto' }[priceRange] || 'alto',
    premium_level: { under15: 'bajo', '15-35': 'medio', '35-70': 'medio', '70-150': 'alto' }[priceRange] || 'medio',
  };

  const isConsumable = /chocolate|cafe|vino|snack|comida|dulce|galleta|vela|aroma/.test(text);
  const isPersonalFit = /talla|ropa|camiseta|sudadera|zapato|anillo|perfume|colonia/.test(text);
  const isSurprising = /sorpresa|original|inusual|novedoso|curioso|divertido/.test(text);
  const isEasy = /facil|sin complicac|listo para usar|practico/.test(text);
  const isDecor = /decorac|cuadro|figura|maceta|lampara|cojin|cristal grabado/.test(text);
  const isPractical = /organizador|soporte|botella|termo|herramienta|maleta|mochila/.test(text);
  const isExperience = /experiencia|smartbox|escapada|curso|taller/.test(text);

  if (isConsumable) { levels.risk_level = 'bajo'; levels.effort_level = 'facil'; levels.practicality_level = 'medio'; }
  if (isPersonalFit) levels.risk_level = 'alto';
  if (isSurprising) { levels.novelty_level = 'alto'; levels.effort_level = priceRange === '70-150' ? 'potente' : 'sorprendente'; }
  else if (isEasy) levels.effort_level = 'facil';
  if (isDecor) { levels.novelty_level = 'alto'; levels.practicality_level = 'medio'; levels.risk_level = 'medio'; }
  if (isPractical) { levels.practicality_level = 'alto'; levels.risk_level = 'bajo'; }
  if (isExperience) { levels.novelty_level = 'alto'; levels.effort_level = 'sorprendente'; levels.practicality_level = 'bajo'; }
  if (priceRange === '70-150') levels.perceived_value_level = 'alto';

  return levels;
}

function getClassification(profile, priceRange, { title = '', amazonDesc = '' } = {}) {
  const text = normalizeText(`${title} ${amazonDesc}`);
  const inferred = {
    primary_profile: profile,
    gift_type: inferGiftType(text, profile),
    use_contexts: inferUseContexts(text, profile, priceRange),
    ...inferLevels(text, priceRange),
    editorial_note: `Autoclasificado desde descripción, título, perfil y rango (${priceRange})`,
  };
  const overrides = Object.fromEntries(Object.entries(classificationOverrides).filter(([, value]) => value !== undefined && value !== true));
  return { ...inferred, ...overrides };
}

const entry = {
  id,
  recipient: PROFILE_DISPLAY_LABELS[profile],
  profiles: [PROFILE_DISPLAY_LABELS[profile]],
  emoji: emoji || PROFILE_EMOJI_MAP[profile] || '',
  tier: profileSegmentById[profile] || 'person',
  price_range: range,
  asin,
  product_name: title,
  image: normalizedImage,
  tag: 'skaldcraft-21',
  marketplace: 'www.amazon.es',
  affiliate_url_format: `https://www.amazon.es/dp/${asin}/?tag=skaldcraft-21`,
  ...(amazonDesc ? { amazon_description: amazonDesc } : {}),
  classification: getClassification(profile, range, { title: `${title} ${amazonTitle}`, amazonDesc })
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