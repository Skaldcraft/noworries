import styleGuide from '../config/style-guide-data.js';
import { getProfileIdFromGiftId } from './profiles.js';

const DEFAULT_PROFILE_ID = 'sin_ocasion_especial';
const HIGH_TICKET_RANGES = ['35-70', '70-150'];
const RELIABILITY_RE = /(wifi|bluetooth|usb|smart|camara|camera|detector|proyector|auriculares|teclado|monitor|electr|inalambr|sensor)/;

// Marcas reales que no se pueden detectar por forma (se escriben como una palabra normal).
// Alternativa más limpia: añadir un campo `brand` al producto.
const KNOWN_BRANDS = new Set(['Smartbox', 'Rocketbook', 'Stanley', 'Glocusent', 'Impact']);

// ---------------------------------------------------------------------------
// Utilidades de texto
// ---------------------------------------------------------------------------

/** Minúsculas y sin tildes, para comparar sin depender de acentos. */
function plain(value = '') {
  return String(value ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function normalizeText(value = '') {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();
}

/** Minúscula inicial, salvo que la primera palabra sea una sigla, marca o tenga dígitos (USB, WiFi, 3D...). */
function lowerFirst(text = '') {
  const [first = ''] = text.split(/\s+/);
  return /[A-Z].*[A-Z]|\d/.test(first) ? text : text.charAt(0).toLowerCase() + text.slice(1);
}

function stripFinalPunctuation(text = '') {
  return text.replace(/[.!?]+$/, '');
}

function cleanRecipient(recipient = '') {
  return normalizeText(String(recipient).replace(/^\s*(PARA|EL|LA|LOS|LAS)\s+/i, ''));
}

function firstNounPhrase(productName = '') {
  // Corta en " - ", "|" o ",", pero no en guiones internos (Wi-Fi, anti-caídas...).
  const raw = String(productName).split(/\s[-–—]\s|[|,]/)[0].trim();
  return raw || 'este producto';
}

function toKey(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/** Elección determinista: el mismo seed da siempre la misma variante. */
function pick(seed, options) {
  if (!options?.length) return '';
  return options[toKey(String(seed)) % options.length];
}

// ---------------------------------------------------------------------------
// Marca
// ---------------------------------------------------------------------------

function extractBrand(gift) {
  const explicit = normalizeText(gift?.brand || '');
  const name = normalizeText(gift?.product_name || '');
  if (!explicit && !name) return '';

  const [firstWord = ''] = name.split(' ');
  const separatorBrand = name.match(/^(\S+(?:\s\S+)?)\s[-–—|]\s/)?.[1];
  const camelCase = /^[A-Za-z]*[a-z][A-Z][A-Za-z]*$/.test(firstWord) ? firstWord : '';

  const brand = explicit || (KNOWN_BRANDS.has(firstWord) ? firstWord : '') || separatorBrand || camelCase;
  return brand.replace(/[^A-Za-z0-9]/g, '').length >= 3 ? brand : '';
}

function isBrandRelevant(gift) {
  return HIGH_TICKET_RANGES.includes(gift?.price_range) || RELIABILITY_RE.test(plain(gift?.product_name));
}

// ---------------------------------------------------------------------------
// Perfil
// ---------------------------------------------------------------------------

function getProfileStyleGuide(gift) {
  const fromId = gift?.id ? getProfileIdFromGiftId(gift.id) : null;
  const recipient = plain(gift?.recipient).replace(/\s+/g, ' ').trim();

  let profileId = fromId;
  if (!profileId && recipient) {
    profileId = Object.entries(styleGuide.profiles || {}).find(([id, profile]) => {
      const label = plain(profile?.title).replace(/[^a-z ]/g, '').trim();
      const description = plain(profile?.description);
      const keywordMatch = (profile?.keywords || []).some((keyword) => keyword && recipient.includes(plain(keyword)));
      return (id && recipient.includes(plain(id)))
        || (label && recipient.includes(label))
        || keywordMatch
        || (description && description.includes(recipient));
    })?.[0];
  }

  profileId = profileId || DEFAULT_PROFILE_ID;
  const keywords = styleGuide.profiles?.[profileId]?.keywords;
  return { profileId, keywords: Array.isArray(keywords) ? keywords : [] };
}

// El orden importa: la primera regla que coincide gana (bebés va antes que papá).
const PROFILE_RULES = [
  { re: /pareja/, profile: 'tu pareja', useCase: 'cuando una persona de la pareja quiere sorprender a la otra o montarlo como plan para los dos', context: 'tiempo compartido y conexión' },
  { re: /mama/, profile: 'mamá', useCase: 'para su rutina de casa, descanso o autocuidado', context: 'comodidad y bienestar diario' },
  { re: /abuel/, profile: 'abuelos', useCase: 'para lectura, descanso o tareas tranquilas en casa', context: 'comodidad y autonomía' },
  { re: /adolescent|\bteen/, profile: 'adolescentes', useCase: 'para música, estudio o entretenimiento', context: 'uso intensivo y sencillo' },
  { re: /beb|newparent/, profile: 'bebés y nuevos padres', useCase: 'para etapas de cuidado y descanso', context: 'seguridad y practicidad' },
  { re: /papa/, profile: 'papá', useCase: 'para trabajo, ocio o uso diario', context: 'practicidad y continuidad' },
  { re: /nino|\bkid/, profile: 'niños', useCase: 'para juego activo o creativo', context: 'diversión sostenida' },
  { re: /invisible/, profile: 'amigo invisible', useCase: 'para intercambios con presupuesto ajustado', context: 'impacto inmediato' },
  { re: /tecnolog|gamer|techie|videojug/, profile: 'gente tecnológica y gamers', useCase: 'para setup, trabajo y ocio digital', context: 'mejora real del uso diario' },
  { re: /viajer|travel/, profile: 'gente viajera', useCase: 'para escapadas, trayectos largos y maleta ligera', context: 'movilidad y orden' },
  { re: /deport|\bfit/, profile: 'deportistas', useCase: 'para entrenamiento, recuperación o actividad al aire libre', context: 'rendimiento y continuidad' },
  { re: /\beco/, profile: 'personas con foco ecológico', useCase: 'para hábitos sostenibles de cada día', context: 'uso responsable y duradero' },
  { re: /cocin|\bcook/, profile: 'cocinillas', useCase: 'para cocina diaria y mejora de preparaciones', context: 'precisión y facilidad' },
  { re: /lector|reader/, profile: 'lectores', useCase: 'para lectura cómoda y orden de biblioteca', context: 'ritmo tranquilo y uso constante' },
  { re: /creativ|\bdiy/, profile: 'creativos', useCase: 'para proyectos, dibujo o trabajo manual', context: 'flujo creativo y práctico' },
  { re: /basicos/, profile: 'básicos útiles', useCase: 'para el día a día y detalles prácticos', context: 'uso cotidiano y útil' },
];

function getProfileFocus(gift) {
  const { profileId, keywords } = getProfileStyleGuide(gift);
  const recipient = plain(gift?.recipient);

  // Primero el id del perfil; si no encaja con ninguna regla, el destinatario.
  const rule = PROFILE_RULES.find(({ re }) => re.test(plain(profileId)))
    || PROFILE_RULES.find(({ re }) => re.test(recipient));

  if (rule) {
    const { profile, useCase, context } = rule;
    return { profile, useCase, context, keywords };
  }

  return {
    profile: cleanRecipient(gift?.recipient || 'ese perfil').toLowerCase(),
    useCase: 'para su rutina concreta',
    context: 'uso real y repetido',
    keywords,
    fallback: true, // sin regla propia: no hay un "uso" fiable que pasar a un generador externo
  };
}

const PREFERRED_ANCHOR_RE = /(organización|tránsito|compacto|universal|comodidad|confort|seguridad|descanso|calidad|practicidad|estilo|personalidad|experiencia|rapidez|durabilidad|orden)/;

function getProfileKeywordAnchor(keywords = []) {
  const lower = keywords.map((keyword) => String(keyword).toLowerCase());
  return lower.find((keyword) => PREFERRED_ANCHOR_RE.test(keyword)) || lower[0] || 'utilidad';
}

// ---------------------------------------------------------------------------
// Presupuesto, tipo de producto y datos del producto
// ---------------------------------------------------------------------------

const BUDGET_SENTENCES = {
  under15: [
    'Es una compra práctica y fácil de justificar por su uso diario.',
    'Aporta valor sin que el desembolso se sienta excesivo.',
  ],
  '15-35': [
    'Mantiene una relación muy buena entre precio y uso real.',
    'Es una compra útil sin caer en el gasto innecesario.',
  ],
  '35-70': [
    'La calidad y la resistencia compensan muy bien el precio.',
    'Se nota que está pensado para uso frecuente y duradero.',
  ],
  '70-150': [
    'El precio se justifica por acabados, resistencia y experiencia de uso.',
    'Es una compra de alto nivel cuando se busca algo que dure y se use mucho.',
  ],
};

function getBudgetFocus(priceRange, seed = '') {
  const options = BUDGET_SENTENCES[priceRange] || ['Mantiene una relación equilibrada entre coste y uso.'];
  return pick(seed + priceRange, options);
}

const EXPERIENCE_RE = /\b(?:smartbox|escapadas?|experiencias?|spa|masajes?|cluebox|entradas?|hoteles?|conduccion)\b/;
const SOLUTION_RE = /\b(?:organizador|kit|monitor|comprobador|barra|humidificador|lavadora|tester|masajeador|filtro|germinador|set|vigilabebes|difusor)/;

function detectProductType(productName = '') {
  const name = plain(productName);
  if (EXPERIENCE_RE.test(name)) return 'experience';
  if (SOLUTION_RE.test(name)) return 'solution';
  return 'object';
}

const PLACEHOLDER_RE = /descripci[oó]n de prueba|validar classification|lorem ipsum|placeholder|example/i;

function getAmazonFeatureSignals(gift) {
  const raw = String(gift?.amazon_description || gift?.descriptionShort || gift?.description || '');
  if (!raw || PLACEHOLDER_RE.test(raw)) return [];

  return raw
    .replace(/【[^】]*】/g, ' ')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[（）()]/g, ' ')
    .split(/[.;:\n]+/)
    .map((sentence) => normalizeText(sentence).replace(/^[-•*\s]+/, ''))
    .filter((sentence) => sentence.length > 20 && !/^\d+/.test(sentence))
    .slice(0, 4)
    .map((sentence) => sentence.charAt(0).toUpperCase() + sentence.slice(1));
}

const DEFAULT_FACTS = {
  bottle: [
    'Mantiene la bebida a temperatura durante horas y resulta cómodo de llevar en viajes o salidas diarias.',
    'La botella está pensada para moverse con facilidad en la mochila, el bolso o el maletero.',
    'La combinación de aislamiento, portabilidad y resistencia hace que valga la pena llevarla siempre.',
  ],
  storage: [
    'Ayuda a mantener el espacio ordenado y reduce el caos diario.',
    'Se adapta bien a la rutina y mejora la comodidad al usarlo a diario.',
    'Tiene un uso práctico muy claro y una sensación de calidad que acompaña cada salida.',
  ],
   tech: [
    'Funciona de inmediato, sin necesidad de configuraciones complicadas.',
    'Resuelve un problema real del día a día con un desempeño fiable.',
    'Gana con el tiempo: se convierte en algo indispensable en la rutina.',
  ],
  generic: [
    'Diseño práctico y cómodo para uso frecuente en la vida diaria.',
    'Se lleva y guarda sin complicar la rutina ni ocupar demasiado espacio.',
    'Tiene un equilibrio muy bueno entre utilidad, resistencia y presencia visual.',
  ],
};

function inferProductDefaultFacts(gift) {
  const name = plain(gift?.product_name);
  if (/(thermo|botella|flask|vacuum|bottle)/.test(name)) return DEFAULT_FACTS.bottle;
  if (/(organizador|organizer|caja|almohada|bolso|maleta|mochila|estuche)/.test(name)) return DEFAULT_FACTS.storage;
  if (/(auriculares|teclado|monitor|proyector|camara|sensor|wifi|bluetooth|usb)/.test(name)) return DEFAULT_FACTS.tech;
  return DEFAULT_FACTS.generic;
}

// ---------------------------------------------------------------------------
// Generación del copy (justification / why_it_works)
// ---------------------------------------------------------------------------

/** Copy por plantillas: síncrono y sin dependencias de Node, apto para el navegador. */
export function buildTemplateCopy(gift, focus = getProfileFocus(gift)) {
  const item = firstNounPhrase(gift?.product_name);
  const { profile, useCase, keywords } = focus;
  const useCaseText = String(useCase || '').replace(/^para\s+/i, '');
  const anchor = getProfileKeywordAnchor(keywords);

  const features = getAmazonFeatureSignals(gift);
  const defaults = inferProductDefaultFacts(gift);

  const [factA, factB, factC] = [0, 1, 2].map((i) => features[i] || defaults[i]);
  const a = lowerFirst(stripFinalPunctuation(factA));
  const b = lowerFirst(stripFinalPunctuation(factB));

  const intro = pick(`${gift.id}-intro-${item}`, [
    `${item} es una buena opción para ${useCaseText} y ayuda a mantener ${anchor} en el día a día.`,
    `${item} entra muy bien en ${useCaseText} porque aporta utilidad real sin complicar la rutina.`,
    `${item} destaca por su practicidad en ${useCaseText} y por ese punto de calidad que se nota en el uso diario.`,
    `${item} es una elección con criterio para ${useCaseText}: útil, claro en su propósito y fácil de aprovechar al día siguiente.`,
  ]);

  const detail = pick(`${gift.id}-detail-${item}`, [
    `${stripFinalPunctuation(factA)}. ${factB}`,
    `${stripFinalPunctuation(factA)}. ${factC}`,
  ]);

  const brand = extractBrand(gift);
  const brandSentence = brand && isBrandRelevant(gift)
    ? `La marca ${brand} suma confianza por su reputación y por la calidad general del producto.`
    : '';

  const whyItWorks = pick(`${gift.id}-why-${item}`, [
    `Es una compra con sentido para ${profile} porque ${a} y ${b}.`,
    `Lo que lo hace útil es que ${b} y que ${a}, algo que cuadra con la rutina de ${profile}.`,
    `No hace falta más que ${b} para que este regalo siga teniendo sentido en la vida real de ${profile}.`,
  ]);

  const justification = [intro, detail, brandSentence, getBudgetFocus(gift.price_range, gift.id)];

  return {
    justification: normalizeText(justification.filter(Boolean).join(' ')),
    whyItWorks: normalizeText(whyItWorks),
    focus,
  };
}

function buildSearchableTail(gift, focus) {
  const { profile, useCase, context, keywords } = focus;
  const productType = detectProductType(gift.product_name);
  const styleKeyword = pick(`${gift.id}_search`, keywords.length ? keywords : ['utilidad', 'calidad']);

  return [
    firstNounPhrase(gift.product_name).toLowerCase(),
    `para ${profile}`,
    useCase,
    context,
    styleKeyword,
    productType === 'experience' ? 'plan para dos experiencia compartida escapada spa' : '',
    productType === 'solution' ? 'solucion practica uso diario mejora concreta' : '',
    'detalle practico original resulton',
  ].filter(Boolean).join('. ');
}

/** Ensambla el resultado final (incluido searchable_text) a partir del copy ya generado. */
export function finalizeGiftCopy(gift, { justification, whyItWorks, focus }) {
  const searchableTail = buildSearchableTail(gift, focus);

  return {
    justification,
    why_it_works: whyItWorks,
    searchable_text: justification.substring(0, 200) + ' ' + searchableTail,
  };
}

/** Datos que necesita un generador externo (p. ej. Ollama, desde tools/giftCopyAI.mjs). */
export function getCopyInputs(gift) {
  const { profileId } = getProfileStyleGuide(gift);
  const focus = getProfileFocus(gift);

  const raw = String(gift?.amazon_description || gift?.descriptionShort || gift?.description || '');
  const sourceText = !raw || PLACEHOLDER_RE.test(raw)
    ? ''
    : normalizeText(raw.replace(/【[^】]*】/g, ' ').replace(/\[[^\]]*\]/g, '').replace(/https?:\/\/\S+/g, ''));

  return {
    focus,
    profileId,
    // Sin regla propia para el perfil se deja vacío, para que el generador use el contexto de profiles.js.
    useCase: focus.fallback ? '' : String(focus.useCase || '').replace(/^para\s+/i, ''),
    features: getAmazonFeatureSignals(gift),
    sourceText,
  };
}

export function rewriteGiftCopy(gift) {
  const { justification, whyItWorks } = buildTemplateCopy(gift);
  return { ...gift, justification, why_it_works: whyItWorks };
}

export function enrichGiftCopy(gift, forceRewrite = false) {
  return finalizeGiftCopy(gift, buildTemplateCopy(gift));
}


// ---------------------------------------------------------------------------
// Copy "útil" con perfil explícito (validado contra frases prohibidas)
// ---------------------------------------------------------------------------

const FORBIDDEN_COPY_PHRASES = [
  'ideal para',
  'sin complicaciones',
  'para cualquier persona',
  'soluciones inteligentes',
  'mejor experiencia',
  'encaja bien',
  'encaja porque',
  'se siente bien elegido',
  'relación calidad-precio',
  'uso prolongado',
  'perfecto para',
  'excelente compra',
  'gran opción',
  'compra inteligente',
  'lo que funciona aquí es que',
  'porque encaja con tu estilo de vida',
  'fácil de usar',
  'es una buena elección',
];

function makeUsefulTitle(gift, profile) {
  const name = normalizeText(gift?.product_name || '');
  const brand = extractBrand(gift);
  const withoutBrand = brand && name.startsWith(brand) ? name.slice(brand.length).replace(/^[\s\-–—:]+/, '') : name;

  const base = withoutBrand || 'regalo útil';
  const short = base.length > 56 ? `${base.slice(0, 53).replace(/\s+\S*$/, '').trim()}...` : base;

  return normalizeText(`${short} para ${profile?.context || 'la rutina diaria'}`);
}

function makeNaturalJustification(gift, profile) {
  const productName = normalizeText(gift?.product_name || '');
  const context = profile?.context || 'la rutina diaria';
  const benefit = gift?.benefit || 'comodidad útil';

  return normalizeText(pick(productName + context + benefit, [
    `Para ${context}, este regalo aporta ${benefit} sin complicarte la vida. Es una opción útil cuando buscas algo que se use de verdad y que tenga sentido con el día a día.`,
    `Un detalle con criterio para ${context}: aporta ${benefit} y funciona bien porque se integra sin esfuerzo en la rutina.`,
    `Si buscas un regalo con sentido para ${context}, esta opción aporta ${benefit} sin caer en lo genérico ni en la típica compra de catálogo.`,
    `No es un regalo por cumplir: es una elección útil para ${context}, con ${benefit} y un uso real desde el primer momento.`,
  ]));
}

function makeNaturalWhyItWorks(gift, profile) {
  const context = profile?.context || 'la rutina diaria';
  const benefit = gift?.practical_benefit || 'una solución útil y real';
  const audience = profile?.name || 'esa persona';

  // `benefit` es un sintagma nominal en todas las variantes.
  return normalizeText(pick(context + benefit + audience, [
    `La clave está en ${benefit}: funciona muy bien en ${context} y tiene un valor real para ${audience}.`,
    `No se trata de un detalle superficial: su verdadero valor está en ${benefit}, algo que encaja de verdad con ${context}.`,
    `Este regalo funciona gracias a ${benefit}, y eso lo hace una opción mucho más natural para ${context}.`,
    `La ventaja real es ${benefit}, así que encaja mejor con la vida cotidiana y con lo que realmente se usa.`,
  ]));
}

function makeSearchableText(gift, profile) {
  return normalizeText([
    gift?.product_name,
    gift?.category,
    profile.context,
    ...profile.keywords,
    gift?.recipient,
    gift?.price_range,
  ].filter(Boolean).map(normalizeText).join(' ').toLowerCase());
}

function validateUsefulCopy(text = '') {
  const normalized = normalizeText(text);
  const lower = normalized.toLowerCase();
  const issues = [];

  if (normalized.length < 35) issues.push('copy demasiado corto');

  for (const phrase of FORBIDDEN_COPY_PHRASES) {
    if (lower.includes(phrase)) issues.push(`frase prohibida: "${phrase}"`);
  }

  if (/\d+\s*(cm|mm|kg|g|ml|l|piezas|pcs)/i.test(normalized)) issues.push('demasiada especificación técnica');
  if (normalized.split(',').length > 3) issues.push('estilo catalogo o amazon');

  return issues;
}

export function buildUsefulGiftCopy(gift = {}, profile = {}) {
  const profileData = {
    name: profile?.name || 'esa persona',
    context: profile?.context || 'la rutina diaria',
    keywords: Array.isArray(profile?.keywords) ? profile.keywords : [],
  };

  const title = makeUsefulTitle(gift, profileData);
  const justification = makeNaturalJustification(gift, profileData);
  const whyItWorks = makeNaturalWhyItWorks(gift, profileData);

  const copyIssues = [title, justification, whyItWorks].flatMap(validateUsefulCopy);

  return {
    product_name: title,
    justification,
    why_it_works: whyItWorks,
    searchable_text: makeSearchableText(gift, profileData),
    copy_issues: copyIssues,
    valid: copyIssues.length === 0,
  };
}