// Configuración compartida del tooling de catálogos ES y EN.
// Un solo conjunto de comandos (gift:add, copy:draft, copy:apply, gift:review,
// gift:pending) trabaja sobre ambos mercados sin mezclar ASINs, tags ni perfiles.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PROFILE_EMOJI_MAP,
  getProfileIdFromGiftId,
  profileSegmentById,
} from '../../src/lib/profiles.js';
import { ENGLISH_PROFILES } from '../../src/data/english-site-content.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const DATA_DIR = path.join(ROOT, 'src', 'data');
export const IMAGES_DIR = path.join(ROOT, 'public', 'images');

export const LOCALES = {
  es: {
    locale: 'es',
    catalogPath: path.join(DATA_DIR, 'gifts.json'),
    // Archivo de retirados (manage.js demote/promote); ya no es paso del alta.
    secondaryPath: path.join(DATA_DIR, 'secondary-gifts-es.json'),
    draftPath: path.join(DATA_DIR, 'copy-drafts-es.json'),
    marketplace: 'www.amazon.es',
    tag: 'skaldcraft-21',
    profileDisplayLabels: {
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
    },
    prefixMap: {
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
    },
  },
  en: {
    locale: 'en',
    catalogPath: path.join(DATA_DIR, 'english-gifts.json'),
    secondaryPath: null,
    draftPath: path.join(DATA_DIR, 'copy-drafts-en.json'),
    marketplace: 'www.amazon.com',
    tag: null,
    profileDisplayLabels: Object.fromEntries(
      Object.entries(ENGLISH_PROFILES).map(([id, profile]) => [id, profile.title]),
    ),
    prefixMap: {
      mom: 'en-mom',
      'pet-lovers': 'en-pets',
      'book-lovers': 'en-books',
      'wellness-self-care': 'en-wellness',
      'baby-shower-new-parents': 'en-baby',
    },
  },
};

export const PRICE_RANGES = new Set(['under15', '15-35', '35-70', '70-150']);

export function localeConfig(locale = 'es') {
  const cfg = LOCALES[String(locale).toLowerCase()];
  if (!cfg) throw new Error(`Locale no válido: ${locale} (usa es | en)`);
  return cfg;
}

export function parseArgs(argv) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (!arg.startsWith('--')) {
      positional.push(arg);
      continue;
    }
    const [key, inline] = arg.slice(2).split(/=(.*)/s);
    if (inline !== undefined) flags[key] = inline;
    else if (argv[i + 1] && !argv[i + 1].startsWith('--')) flags[key] = argv[++i];
    else flags[key] = true;
  }
  return { flags, positional };
}

export function readJson(file, fallback) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : fallback;
}

export function writeJsonAtomic(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, file);
}

export function loadCatalog(locale) {
  return readJson(localeConfig(locale).catalogPath, []);
}

/** Guarda el catálogo de un locale (fuente única, sin copias derivadas). */
export function saveCatalog(locale, data) {
  writeJsonAtomic(localeConfig(locale).catalogPath, data);
}

export function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export function normalizeText(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeImage(image) {
  const raw = String(image || '').trim();
  if (!raw || raw.startsWith('http') || raw.startsWith('data:')) return raw;
  const name = raw.replace(/^\/?images\//, '').split('?')[0].replace(/^\/+/, '');
  return `/images/${name}`;
}

export function imageExists(image) {
  const name = String(image || '').replace(/^\/?images\//, '').split('?')[0].replace(/^\/+/, '');
  if (!name) return false;
  return (
    fs.existsSync(path.join(IMAGES_DIR, name)) ||
    fs.readdirSync(IMAGES_DIR).some((file) => file === name || file.startsWith(`${name}.`))
  );
}

const ES_TITLE_SUFFIX = /[.,;:\-–—]\s*(regalos?|ideas? de regalo|gift ideas?|regalo original\w*|original\w*|para (hombre|mujer|ella|[eé]l|mam[aá]|pap[aá]|niñ[oa]s?).*)$/i;
const EN_TITLE_SUFFIX = /[.,;:\-–—]\s*(gift ideas?|gifts? for (?:her|him|mom|dad|women|men|kids|anyone)|gifts?|best .*|regalos?.*)$/i;

export function optimizeTitle(raw, locale = 'es') {
  if (!raw) return '';
  let title = String(raw).split(/[|]/)[0].trim();
  const suffix = locale === 'en' ? EN_TITLE_SUFFIX : ES_TITLE_SUFFIX;
  title = title
    .replace(suffix, '')
    .replace(/\s+(regalos?|ideas? de regalo|gift ideas?|gifts?)$/i, '')
    .replace(/[.,;:\-–—\s]+$/, '')
    .trim();

  if (title.length > 65) {
    const cut = title.slice(0, 66);
    const sep = Math.max(cut.lastIndexOf(','), cut.lastIndexOf(' - '), cut.lastIndexOf(':'));
    title = (sep >= 35 ? cut.slice(0, sep) : cut)
      .replace(/\s+\S*$/, '')
      .replace(/[.,;:\-–—\s]+$/, '')
      .trim();
  }
  if (!title) return '';
  return title.charAt(0).toUpperCase() + title.slice(1);
}

/** Clave estable de la idea de regalo: comparta ASIN o no, permite emparejar ES ↔ EN. */
export function conceptKeyOf(id) {
  return String(id || '')
    .replace(/^(?:en-|for-)/, '')
    .replace(/^(?:mom|pet-lovers|pets|book-lovers|books|wellness-self-care|wellness|baby-shower-new-parents|baby)-/, '')
    .replace(/^(?:couple|dad|babies|kids|teens|grandparents|best-friend|coworker|fitness|traveler|petowner|cooks|creative-persons|readers|gamers|techies|selfcare|invisible-friend|celebration|new-job|small-gift|someone-who-has-everything)-/, '')
    .replace(/^(?:under15|0-15|15-35|35-70|70-150)-/, '')
    .trim();
}

export function inferConceptKey({ concept, id, title, profile, range }) {
  const explicit = String(concept || '').trim();
  if (explicit) return slugify(explicit);
  const fromId = id ? conceptKeyOf(id) : '';
  if (fromId && fromId.length >= 4) return slugify(fromId);
  const cleanTitle = slugify(String(title || '').replace(/\b(regalos?|gift|gifts|para|for)\b/gi, ' '));
  return slugify([profile, range, cleanTitle].filter(Boolean).join('-')).slice(0, 64);
}

export function profileIdOf(gift, locale = 'es') {
  if (locale === 'en') {
    return gift?.profileTags?.[0] || gift?.classification?.primary_profile || null;
  }
  return getProfileIdFromGiftId(gift?.id) || gift?.classification?.primary_profile || null;
}

export function validProfile(profile, locale = 'es') {
  const cfg = localeConfig(locale);
  return Object.prototype.hasOwnProperty.call(cfg.profileDisplayLabels, profile);
}

export function emojiFor(profile, locale = 'es') {
  if (locale === 'en') return ENGLISH_PROFILES[profile]?.emoji || '🎁';
  return PROFILE_EMOJI_MAP[profile] || '';
}

export function makeGiftId(locale, profile, range, title, customId) {
  if (customId) return String(customId).trim();
  const cfg = localeConfig(locale);
  const prefix = cfg.prefixMap[profile] || `for-${profile}`;
  return `${prefix}-${range === 'under15' && locale === 'es' ? '0-15' : range}-${slugify(title)}`;
}

// --- Autoinferencia de clasificación (misma taxonomía en ES y EN) ------------

const GIFT_TYPE_RULES = {
  es: [
    { type: 'experiencia', words: ['experiencia', 'smartbox', 'escapada', 'curso', 'taller', 'entrada', 'suscripcion', 'plan para dos'] },
    { type: 'decorativo', words: ['decorac', 'lampara', 'cuadro', 'poster', 'figura', 'escultura', 'marco', 'maceta', 'planta', 'cojin', 'manta', 'cristal grabado', 'foto en cristal'] },
    { type: 'autocuidado', words: ['masaje', 'spa', 'relaj', 'aroma', 'vela', 'difusor', 'aceite', 'crema', 'skincare', 'cuidado personal', 'bienestar', 'meditac', 'descanso', 'almohada', 'bano', 'ducha', 'facial'] },
    { type: 'gadget', words: ['bluetooth', 'usb', 'smart', 'cargador', 'auricular', 'altavoz', 'webcam', 'led', 'pantalla', 'wifi', 'inalambr', 'camara', 'monitor', 'gadget', 'microfono', 'teclado', 'raton', 'power bank', 'proyector', 'recargable'] },
    { type: 'practico', words: ['organizador', 'herramienta', 'soporte', 'botella', 'taza', 'termica', 'termo', 'vaso', 'mochila', 'maleta', 'funda', 'estuche', 'llavero', 'paraguas', 'linterna', 'escalera', 'portatil'] },
    { type: 'hobby', words: ['libro', 'novela', 'comic', 'manga', 'puzzle', 'rompecabezas', 'lego', 'juego', 'juguete', 'carta', 'pintura', 'manualidad', 'dibujo', 'cocina', 'sarten', 'cuchillo', 'receta', 'instrumento', 'jardin', 'bricolaje', 'coser', 'crochet', 'coleccion'] },
    { type: 'comida', words: ['chocolate', 'cafe', 'te', 'vino', 'cava', 'gourmet', 'snack', 'dulce', 'galleta', 'mermelada', 'especia', 'reposteria', 'comida', 'bebida', 'queso', 'miel'] },
    { type: 'accesorio', words: ['accesorio', 'cartera', 'reloj', 'joya', 'pulsera', 'collar', 'gafas', 'calcetin', 'camiseta', 'sudadera', 'bolso', 'correa'] },
  ],
  en: [
    { type: 'experiencia', words: ['experience', 'voucher', 'getaway', 'class', 'workshop', 'ticket', 'subscription', 'spa day'] },
    { type: 'decorativo', words: ['decor', 'lamp', 'print', 'poster', 'figur', 'sculpture', 'frame', 'planter', 'plant', 'cushion', 'pillow', 'blanket', 'bookend'] },
    { type: 'autocuidado', words: ['massage', 'spa', 'relax', 'aroma', 'candle', 'diffuser', 'oil', 'cream', 'skincare', 'balm', 'wellness', 'meditat', 'sleep', 'pillow', 'bath', 'shower', 'cooling gel', 'massager'] },
    { type: 'gadget', words: ['bluetooth', 'usb', 'smart', 'charger', 'earbud', 'headphone', 'speaker', 'webcam', 'led', 'monitor', 'wifi', 'wireless', 'camera', 'gadget', 'microphone', 'keyboard', 'mouse', 'power bank', 'projector', 'rechargeable', 'baby monitor'] },
    { type: 'practico', words: ['organizer', 'tool', 'stand', 'holder', 'bottle', 'mug', 'tumbler', 'cup', 'backpack', 'luggage', 'case', 'keychain', 'umbrella', 'flashlight', 'bowl', 'mat', 'sheet', 'shade'] },
    { type: 'hobby', words: ['book', 'novel', 'comic', 'manga', 'puzzle', 'lego', 'game', 'toy', 'paint', 'craft', 'draw', 'cook', 'pan', 'knife', 'recipe', 'instrument', 'garden', 'sew', 'crochet', 'collect', 'reading'] },
    { type: 'comida', words: ['chocolate', 'coffee', 'tea', 'wine', 'gourmet', 'snack', 'sweet', 'cookie', 'jam', 'spice', 'bakery', 'cheese', 'honey'] },
    { type: 'accesorio', words: ['accessory', 'wallet', 'watch', 'jewel', 'bracelet', 'necklace', 'pendant', 'glasses', 'sunglasses', 'sock', 'shirt', 'hoodie', 'bag', 'collar', 'vest'] },
  ],
};

const USE_CONTEXT_RULES = {
  es: [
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
  ],
  en: [
    { context: 'movilidad', words: ['travel', 'trip', 'luggage', 'backpack', 'carry', 'walks', 'commute', 'stroller', 'outdoors', 'camping'] },
    { context: 'descanso', words: ['sleep', 'rest', 'bed', 'pillow', 'blanket', 'nap', 'night', 'relax'] },
    { context: 'bienestar', words: ['self care', 'wellness', 'skincare', 'massage', 'spa', 'balm', 'cooling', 'comfort', 'bath', 'shower'] },
    { context: 'lectura', words: ['read', 'reading', 'book', 'novel', 'page', 'bookend', 'book stand'] },
    { context: 'setup', words: ['desk', 'monitor', 'keyboard', 'mouse', 'microphone', 'webcam', 'streaming', 'gaming', 'office'] },
    { context: 'ambiente', words: ['candle', 'diffuser', 'scent', 'lamp', 'decor', 'shelf', 'room'] },
    { context: 'compartir', words: ['share', 'couple', 'game', 'family', 'friends', 'party', 'dinner', 'picnic'] },
    { context: 'confort', words: ['soft', 'cozy', 'warm', 'comfortable', 'cooling', 'muslin', 'blanket', 'pillow'] },
    { context: 'casa', words: ['home', 'kitchen', 'living room', 'bedroom', 'bathroom', 'garden', 'patio', 'shelf', 'pool'] },
    { context: 'escritorio', words: ['desk', 'workspace', 'notebook', 'planner', 'pen', 'paper'] },
    { context: 'trabajo', words: ['work', 'coworker', 'office', 'corporate'] },
    { context: 'detalle', words: ['small', 'simple', 'stocking', 'little'] },
    { context: 'uso_diario', words: ['daily', 'everyday', 'routine', 'day to day', 'every day'] },
  ],
};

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
  'pet-lovers': ['casa', 'uso_diario'],
  'book-lovers': ['lectura', 'descanso'],
  'wellness-self-care': ['bienestar', 'descanso'],
  'baby-shower-new-parents': ['casa', 'descanso'],
  mom: ['uso_diario', 'bienestar'],
};

function matchesAny(text, words) {
  const normalized = normalizeText(text);
  return words.map(normalizeText).filter(Boolean).some((word) => normalized.includes(word));
}

function inferGiftType(text, profile, locale) {
  for (const rule of GIFT_TYPE_RULES[locale]) {
    if (matchesAny(text, rule.words)) return rule.type;
  }
  if (locale === 'es') {
    if (profile === 'mascotas' || profile === 'bebes') return 'accesorio';
    if (profile === 'cocinillas') return 'hobby';
  }
  return 'accesorio';
}

function inferUseContexts(text, profile, priceRange, locale) {
  const found = [];
  const normalized = normalizeText(text);
  for (const rule of USE_CONTEXT_RULES[locale]) {
    if (rule.words.map(normalizeText).some((word) => normalized.includes(word))) found.push(rule.context);
  }
  if (priceRange === 'under15' && !found.includes('detalle')) found.push('detalle');
  const defaults = PROFILE_CONTEXT_DEFAULTS[profile] || ['uso_diario'];
  for (const ctx of defaults) if (!found.includes(ctx)) found.push(ctx);
  if (found.length === 1 && found[0] !== 'uso_diario') found.push('uso_diario');
  return [...new Set(found)].slice(0, 3);
}

function inferLevels(text, priceRange, locale) {
  const levels = {
    effort_level: { under15: 'facil', '15-35': 'pensado', '35-70': 'pensado', '70-150': 'potente' }[priceRange] || 'pensado',
    risk_level: { under15: 'bajo', '15-35': 'bajo', '35-70': 'medio', '70-150': 'medio' }[priceRange] || 'bajo',
    novelty_level: { under15: 'medio', '15-35': 'medio', '35-70': 'alto', '70-150': 'alto' }[priceRange] || 'medio',
    practicality_level: { under15: 'alto', '15-35': 'alto', '35-70': 'medio', '70-150': 'medio' }[priceRange] || 'medio',
    perceived_value_level: { under15: 'medio', '15-35': 'alto', '35-70': 'alto', '70-150': 'alto' }[priceRange] || 'alto',
    premium_level: { under15: 'bajo', '15-35': 'medio', '35-70': 'medio', '70-150': 'alto' }[priceRange] || 'medio',
  };

  const isConsumable = locale === 'es'
    ? /chocolate|cafe|vino|snack|comida|dulce|galleta|vela|aroma/.test(text)
    : /chocolate|coffee|wine|snack|food|sweet|cookie|candle|scent|balm/.test(text);
  const isPersonalFit = locale === 'es'
    ? /talla|ropa|camiseta|sudadera|zapato|anillo|perfume|colonia/.test(text)
    : /size|shirt|hoodie|shoe|ring|perfume|sunglasses/.test(text);
  const isSurprising = locale === 'es'
    ? /sorpresa|original|inusual|novedoso|curioso|divertido/.test(text)
    : /surprise|original|unusual|novel|curious|fun|unique/.test(text);
  const isEasy = locale === 'es'
    ? /facil|sin complicac|listo para usar|practico/.test(text)
    : /easy|simple|ready to use|practical/.test(text);
  const isDecor = locale === 'es'
    ? /decorac|cuadro|figura|maceta|lampara|cojin|cristal grabado/.test(text)
    : /decor|print|figur|planter|lamp|cushion|frame|bookend/.test(text);
  const isPractical = locale === 'es'
    ? /organizador|soporte|botella|termo|herramienta|maleta|mochila/.test(text)
    : /organizer|stand|holder|bottle|tumbler|tool|luggage|backpack|bowl/.test(text);
  const isExperience = locale === 'es'
    ? /experiencia|smartbox|escapada|curso|taller/.test(text)
    : /experience|voucher|getaway|class|workshop/.test(text);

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

export function inferClassification({ locale = 'es', profile, priceRange, title = '', amazonDesc = '', overrides = {} }) {
  const text = normalizeText(`${title} ${amazonDesc}`);
  const inferred = {
    primary_profile: profile,
    gift_type: inferGiftType(text, profile, locale),
    use_contexts: inferUseContexts(text, profile, priceRange, locale),
    ...inferLevels(text, priceRange, locale),
    editorial_note: `Autoclasificado desde descripción, título, perfil y rango (${priceRange})`,
  };
  const cleanOverrides = Object.fromEntries(
    Object.entries(overrides || {}).filter(([, value]) => value !== undefined && value !== true && value !== ''),
  );
  return { ...inferred, ...cleanOverrides };
}

// --- Alta: rango desde el precio, temas de banner y términos de búsqueda (ES) ---

export function priceRangeFrom(price) {
  const value = Number(String(price ?? '').replace('€', '').replace(',', '.').trim());
  if (!Number.isFinite(value) || value <= 0 || value > 150) return '';
  if (value < 15) return 'under15';
  if (value <= 35) return '15-35';
  return value <= 70 ? '35-70' : '70-150';
}

// Solo temas que ya usa el catálogo (ver src/data/banner-schedule.js).
const THEME_BY_CONTEXT = {
  casa: 'hogar', ambiente: 'hogar', movilidad: 'viaje', descanso: 'descanso', bienestar: 'bienestar',
  detalle: 'detalle', compartir: 'compartir', trabajo: 'trabajo', escritorio: 'trabajo', lectura: 'lectura',
};
const THEME_BY_PROFILE = {
  pareja: 'romance', mascotas: 'mascotas', deportistas: 'deporte', viajeros: 'viaje', cocinillas: 'cocina',
  bebes: 'bebe', creativos: 'creatividad', videojugadores: 'gaming', celebraciones: 'celebracion',
};
const THEME_BY_TYPE = { gadget: 'tecnologia', practico: 'practico', experiencia: 'escapada' };
const THEME_BY_WORD = [
  [/\b(ventilador|piscina|playa|nevera|refrescante|parasol)/, 'verano'],
  [/\b(camping|picnic|jardin|senderismo|terraza|playa)/, 'aire-libre'],
];

export function inferBannerThemes({ profile, classification = {}, text = '' }) {
  const normalized = normalizeText(text);
  const themes = [
    THEME_BY_PROFILE[profile],
    ...THEME_BY_WORD.filter(([re]) => re.test(normalized)).map(([, theme]) => theme),
    THEME_BY_TYPE[classification.gift_type],
    ...(classification.use_contexts || []).map((context) => THEME_BY_CONTEXT[context]),
  ];
  return [...new Set(themes.filter(Boolean))].slice(0, 4);
}

const SEARCH_STOPWORDS = new Set(['para', 'con', 'del', 'los', 'las', 'por', 'una', 'que', 'sin', 'regalo', 'regalos', 'juego']);

export function inferSearchTerms({ profile, title = '' }) {
  const words = normalizeText(`${String(profile).replace(/_/g, ' ')} ${title}`)
    .split(' ')
    .filter((word) => word.length > 2 && !SEARCH_STOPWORDS.has(word));
  return [...new Set(words)].slice(0, 8);
}
