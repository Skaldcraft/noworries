import { getProfileIdFromGiftId } from './profiles.js';
import styleGuide from '../config/style-guide.json' with { type: 'json' };

function cleanRecipient(recipient = '') {
  return String(recipient)
    .replace(/^\s*(PARA|EL|LA|LOS|LAS)\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstNounPhrase(productName = '') {
  const raw = String(productName).split(/[|,-]/)[0].trim();
  return raw || 'este producto';
}

function normalizeLooseText(value = '') {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[_\s]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const PROFILE_ID_ALIASES = {
  'gente-tecnologica': 'tecnologicos',
  'tecnologica': 'tecnologicos',
  'tecnologico': 'tecnologicos',
  'tecnologicos': 'tecnologicos',
  'para-videojugadores': 'videojugadores',
  'videojugadores': 'videojugadores',
  'vida-consciente': 'vida-consciente',
  'vidaconsciente': 'vida-consciente',
  'vida-conciente': 'vida-consciente',
  'sin-ocasion-especial': 'detalle',
  detalle: 'detalle',
  pareja: 'pareja',
  mama: 'mama',
  papa: 'papa',
  bebes: 'bebes',
  ninos: 'ninos',
  adolescentes: 'adolescentes',
  abuelos: 'abuelos',
  companeros: 'companeros',
  mascotas: 'mascotas',
  viajeros: 'viajeros',
  cocinillas: 'cocinillas',
  creativos: 'creativos',
  'amigo-invisible': 'amigo_invisible',
  amigo_invisible: 'amigo_invisible',
  celebraciones: 'celebraciones',
  nueva_etapa: 'nueva_etapa',
  'nueva-etapa': 'nueva_etapa',
  quien_lo_tiene_todo: 'quien_lo_tiene_todo',
  basicos_utiles: 'basicos_utiles',
  mejor_amigo: 'mejor_amigo',
};

function resolveProfileId(gift) {
  const candidates = [
    gift?.classification?.primary_profile,
    gift?.derived?.profile_id,
    gift?.profile_fit,
    gift?.profileFit,
    gift?.recipient,
    (gift && gift.id) ? getProfileIdFromGiftId(gift.id) : '',
  ];

  for (const candidate of candidates) {
    const normalized = normalizeLooseText(candidate);
    if (!normalized) continue;
    if (PROFILE_ID_ALIASES[normalized]) return PROFILE_ID_ALIASES[normalized];
    if (styleGuide?.profiles?.[normalized]) return normalized;
  }

  return '';
}

function extractLeadingBrand(productName = '') {
  const normalized = String(productName || '').trim();
  if (!normalized) return '';

  const brandRegex = /^([A-Z0-9][A-Za-z0-9\-]+(?:\s+[A-Z0-9][A-Za-z0-9\-]+)?)/;
  const match = normalized.match(brandRegex);
  
  if (match) {
    const brand = match[1];
    if (brand.replace(/[^A-Za-z0-9]/g, '').length < 3) return '';
    return brand;
  }

  return '';
}

function isBrandRelevant(gift) {
  const name = String(gift?.product_name || '').toLowerCase();
  const highTicket = gift?.price_range === '35-70' || gift?.price_range === '70-150';
  const reliabilitySensitive = /(wifi|bluetooth|usb|smart|camara|detector|proyector|auriculares|teclado|monitor|electr|inalambr|sensor)/.test(name);
  return highTicket || reliabilitySensitive;
}

function getCopyTitle(gift) {
  const fullTitle = firstNounPhrase(gift?.product_name || '');
  return fullTitle;
}

function normalizeSentenceSpacing(text = '') {
  return String(text)
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();
}

function toKey(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function pick(seed, options) {
  if (!options?.length) return '';
  return options[toKey(seed) % options.length];
}

function getProfileFocus(gift) {
  const profileId = resolveProfileId(gift);
  const profileInfo = styleGuide?.profiles?.[profileId] || null;
  const fallbackRecipient = cleanRecipient(gift?.recipient || 'esa persona').toLowerCase();
  const profile = profileInfo?.title
    ? cleanRecipient(profileInfo.title).toLowerCase()
    : fallbackRecipient;
  const keywords = Array.isArray(profileInfo?.keywords) ? profileInfo.keywords.filter(Boolean) : [];
  const useContexts = Array.isArray(gift?.classification?.use_contexts) ? gift.classification.use_contexts : [];
  const useCase = useContexts[0]
    ? String(useContexts[0]).replace(/_/g, ' ')
    : (profileInfo?.public_description
      ? String(profileInfo.public_description).split('.').shift()?.trim().toLowerCase()
      : `para ${fallbackRecipient}`);
  const context = keywords.length
    ? `${keywords.slice(0, 2).join(' y ')}`
    : (profileInfo?.description
      ? String(profileInfo.description).split('.').shift()?.trim().toLowerCase()
      : 'uso real y continuidad');

  return { profileId, profile, useCase, context, keywords, profileInfo };
}

function toUseCaseContext(useCase = '') {
  return String(useCase || '')
    .replace(/^en contexto de\s+/i, '')
    .replace(/^para\s+/i, '')
    .trim();
}

function getBudgetFocus(priceRange, seed = '') {
  const byRange = {
    under15: [
      'Es un detalle de entrada fácil que se usa de verdad.',
      'Con presupuesto ajustado, aporta valor desde el primer día.',
    ],
    '15-35': [
      'Se mueve en un tramo equilibrado entre coste y percepción de calidad.',
      'Es una compra razonable con sensación de acierto real.',
    ],
    '35-70': [
      'Tiene presencia de regalo pensado, sin caer en lo aparatoso.',
      'Se nota una opción cuidada y con recorrido de uso.',
    ],
    '70-150': [
      'Aporta un salto claro en acabados y experiencia de uso.',
      'Juega en tramo alto, pero con impacto tangible en el día a día.',
    ],
  };

  return pick(seed + priceRange, byRange[priceRange] || ['Mantiene buen equilibrio entre inversión y uso real.']);
}

function normalizeProductTitle(productName = '') {
  let title = String(productName || '')
    .replace(/\s+/g, ' ')
    .replace(/^[\-\•\*]+/, '')
    .trim();

  if (!title) return '';
  title = title.split('|')[0].trim();
  if (title.split(',').length > 2) title = title.split(',').slice(0, 2).join(',').trim();
  if (title.length > 65) title = title.slice(0, 65).replace(/\s+\S*$/, '').trim();

  return title.charAt(0).toUpperCase() + title.slice(1);
}

function looksAmazonTitle(productName = '') {
  const name = String(productName || '');
  if (!name) return false;
  return name.length > 70
    || name.split(',').length > 2
    || /\b\d+\s?(cm|mm|kg|g|ml|l|w|v|mAh|hz|pulgadas?)\b/i.test(name)
    || /q-max|arc-chill|midea|uplayteck|modelo|número de modelo/i.test(name);
}

function shortenSnippet(text = '', maxWords = 14) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  const slice = words.slice(0, maxWords).join(' ');
  return slice.replace(/[,:;.\-–]+$/, '').trim();
}

function getAmazonSnippet(gift) {
  const source = String(gift?.amazon_description || gift?.descriptionShort || '').replace(/\[[^\]]+\]/g, ' ');
  if (!source.trim()) return '';

  const chunks = source
    .split(/[.\n;]+/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length >= 20 && line.length <= 180);

  if (!chunks.length) return '';

  const featureChunks = chunks.filter((line) => (
    /(wifi|bluetooth|recargable|plegable|temporizador|ergon|lavable|impermeable|acero|silicona|madera|algod|filtro|ruido|potencia|autonom|calor|ajustable|protecci[oó]n|seguridad|\d+\s?(cm|mm|kg|g|ml|l|w|v|h|horas?))/i.test(line)
  ));

  const pool = featureChunks.length ? featureChunks : chunks;
  return shortenSnippet(pick(`${gift?.id || gift?.asin || ''}_amz`, pool), 15);
}

function getGiftSpecificAnchor(gift) {
  const terms = Array.isArray(gift?.searchTerms) ? gift.searchTerms : [];
  const contexts = Array.isArray(gift?.classification?.use_contexts) ? gift.classification.use_contexts : [];
  const genericSingles = new Set([
    'camara', 'cámara', 'kit', 'set', 'regalo', 'gadget', 'detalle', 'amazon', 'producto', 'casa',
  ]);
  const pool = [...contexts.map((c) => String(c).replace(/_/g, ' ')), ...terms]
    .map((item) => String(item || '').trim())
    .filter((item) => {
      if (item.length < 4 || item.length > 36) return false;
      const lower = item.toLowerCase();
      const isSingleWord = !/\s/.test(lower);
      if (isSingleWord && genericSingles.has(lower)) return false;
      if (isSingleWord && lower.length < 8) return false;
      return true;
    });
  return pool.length ? pick(`${gift?.id || ''}_anchor`, pool) : '';
}

function detectProductType(productName = '', tier = '') {
  const hay = `${productName} ${tier}`.toLowerCase();

  if (/(smartbox|escapada|experiencia|spa|masaje|cluebox|entrada|hotel|conduccion)/.test(hay)) return 'experience';
  if (/(organizador|kit|monitor|comprobador|barra|humidificador|lavadora|tester|masajeador|filtro|germinador|set|vigilabebes|difusor)/.test(hay)) return 'solution';
  return 'object';
}

function buildAutoJustification(gift) {
  const brandRelevant = isBrandRelevant(gift);
  const item = getCopyTitle(gift);
  const brand = extractLeadingBrand(gift.product_name);
  const { profile, useCase, context, keywords } = getProfileFocus(gift);
  const useCaseContext = toUseCaseContext(useCase);
  const amazonSnippet = getAmazonSnippet(gift);
  const specificAnchor = getGiftSpecificAnchor(gift);
  const keywordLead = keywords.length ? keywords.slice(0, 2).join(' y ') : context;
  const opening = pick(gift.id + '_open', [
    `Para ${profile}, encaja especialmente cuando buscas ${keywordLead}.`,
    `Cuando el objetivo es acertar con ${profile}, este regalo entra con naturalidad.`,
    `Si quieres algo que no suene genérico para ${profile}, esta propuesta tiene buena entrada.`,
  ]);

  const brandHint = brandRelevant && brand
    ? pick(gift.id + '_brand', [
      `Aquí la marca ${brand} suma fiabilidad real en un producto de este tipo.`,
      `En esta categoría, ${brand} aporta consistencia y reduce riesgo de compra.`,
    ])
    : '';

  const detail = pick(gift.id + '_detail', [
    amazonSnippet ? `En Amazon se describe ${amazonSnippet.toLowerCase()}, y eso aterriza bien en el uso diario.` : '',
    specificAnchor ? `Además, conecta con un contexto muy concreto: ${specificAnchor.toLowerCase()}.` : '',
    `Tiene foco en ${context}, con aplicación práctica y sin relleno.`,
    `La utilidad se entiende en contexto de ${useCaseContext || 'su uso real'}.`,
  ].filter(Boolean));

  const outcome = pick(gift.id + '_outcome', [
    `No se queda en efecto novedad: aporta valor continuo con el paso de las semanas.`,
    `Deja sensación de regalo pensado porque mejora una situación real, no solo la primera impresión.`,
    `Funciona como compra útil y con personalidad, en lugar de parecer un detalle intercambiable.`,
  ]);

  return normalizeSentenceSpacing([
    opening,
    brandHint,
    detail,
    outcome,
    getBudgetFocus(gift.price_range, gift.id),
  ].filter(Boolean).join(' '));
}

function buildAutoWhyItWorks(gift) {
  const { profile, useCase } = getProfileFocus(gift);
  const useCaseContext = toUseCaseContext(useCase);
  const item = firstNounPhrase(gift.product_name);
  const productType = detectProductType(gift.product_name, gift.tier);
  const amazonSnippet = getAmazonSnippet(gift);
  const specificAnchor = getGiftSpecificAnchor(gift);

  if (productType === 'experience') {
    return normalizeSentenceSpacing(
      `Se traduce en plan accionable: eliges fecha, reservas y lo conviertes en experiencia real.` +
      ` En ${useCaseContext || 'su contexto natural de uso'}, eso evita que el regalo se quede en intención.` +
      ` ${amazonSnippet ? `Además, ${amazonSnippet.toLowerCase()} refuerza que el uso sea claro desde el inicio.` : 'Deja recuerdo de momento vivido, no solo sorpresa inicial.'}`
    );
  }

  if (productType === 'solution') {
    return normalizeSentenceSpacing(
      `Resuelve una fricción concreta para ${profile}: simplifica la tarea y deja resultado visible desde el primer uso.` +
      ` ${amazonSnippet ? `La referencia de Amazon (${amazonSnippet.toLowerCase()}) apunta justo a esa mejora práctica.` : 'No requiere curva de aprendizaje larga para aportar valor.'}` +
      ` ${specificAnchor ? `Por eso encaja especialmente en contextos como ${specificAnchor.toLowerCase()}.` : ''}`
    );
  }

  return normalizeSentenceSpacing(
    `${item} tiene recorrido porque encaja en contextos reales de ${profile} y se integra sin fricción en la rutina.` +
    ` ${amazonSnippet ? `El propio producto destaca por ${amazonSnippet.toLowerCase()}, una señal concreta de utilidad.` : 'No depende de un impacto inicial: mantiene sentido con uso repetido.'}` +
    ` ${specificAnchor ? `Además, se aprovecha bien en escenarios como ${specificAnchor.toLowerCase()}.` : ''}`
  );
}

function buildSearchableTail(gift) {
  const item = firstNounPhrase(gift.product_name).toLowerCase();
  const { profile, useCase, context, keywords } = getProfileFocus(gift);
  const productType = detectProductType(gift.product_name, gift.tier);
  const amazonSnippet = getAmazonSnippet(gift);

  return [
    `${item}`,
    `para ${profile}`,
    `${useCase}`,
    `${context}`,
    keywords.join(' '),
    amazonSnippet.toLowerCase(),
    productType === 'experience' ? 'plan para dos experiencia compartida escapada spa' : '',
    productType === 'solution' ? 'solucion practica uso diario mejora concreta' : '',
    'detalle practico original resulton',
  ].filter(Boolean).join('. ');
}

function isStrongCopy(text) {
  return text.trim().length >= 100;
}

function buildFitSnippet(gift) {
  const { context } = getProfileFocus(gift);
  return pick(gift.id + '_fit', [
    `Ideal para ${context}.`,
    `Pensado para ${context}.`,
    `Enfocado en ${context}.`,
  ]);
}

export function rewriteGiftCopy(gift) {
  return {
    ...gift,
    justification: buildAutoJustification(gift).trim(),
    why_it_works: buildAutoWhyItWorks(gift).trim(),
    fitSnippet: buildFitSnippet(gift),
  };
}

export function enrichGiftCopy(gift) {
  const normalizedTitle = normalizeProductTitle(gift?.product_name || '');
  const finalTitle = looksAmazonTitle(gift?.product_name || '')
    ? (normalizedTitle || gift.product_name || '')
    : (gift.product_name || normalizedTitle || '');
  const generatedJustification = buildAutoJustification(gift).trim();
  const generatedWhy = buildAutoWhyItWorks(gift).trim();

  const mergedJustification = generatedJustification;
  const mergedWhy = generatedWhy;

  const searchableText = [
    finalTitle || '',
    gift.recipient || '',
    gift.descriptionShort || '',
    gift.amazon_description || '',
    Array.isArray(gift.searchTerms) ? gift.searchTerms.join(' ') : (gift.searchTerms || ''),
    mergedJustification,
    mergedWhy,
    buildSearchableTail(gift),
  ]
    .filter(Boolean)
    .join(' ');

  return {
    ...gift,
    product_name: finalTitle,
    justification: mergedJustification,
    why_it_works: mergedWhy,
    searchable_text: searchableText,
    fitSnippet: buildFitSnippet(gift),
  };
}
