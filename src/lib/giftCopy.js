import styleGuide from '../config/style-guide.json' with { type: 'json' };
import { getProfileIdFromGiftId } from './profiles.js';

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

function getProfileStyleGuide(gift) {
  const profileId = (gift && gift.id) ? getProfileIdFromGiftId(gift.id) : null;
  const recipient = String(gift?.recipient || '').trim().toLowerCase();
  const normalizedRecipient = recipient.replace(/\s+/g, ' ');

  const detectedProfileId = profileId || Object.entries(styleGuide.profiles || {}).find(([id, profile]) => {
    const profileLabel = String(profile?.title || '').toLowerCase();
    const profileDescription = String(profile?.description || '').toLowerCase();
    const keywordMatch = (profile?.keywords || []).some((keyword) => normalizedRecipient.includes(String(keyword).toLowerCase()));
    return normalizedRecipient.includes(id.toLowerCase()) || normalizedRecipient.includes(profileLabel.replace(/[^a-záéíóúüñ ]/g, '')) || keywordMatch || profileDescription.includes(normalizedRecipient);
  })?.[0] || 'sin_ocasion_especial';

  const profile = styleGuide.profiles?.[detectedProfileId] || {};
  const profileKeywords = Array.isArray(profile.keywords) ? profile.keywords : [];

  return {
    profileId: detectedProfileId,
    profile: profile.title ? String(profile.title).toLowerCase() : cleanRecipient(recipient || 'ese perfil').toLowerCase(),
    useCase: 'para su rutina concreta',
    context: profile.description ? String(profile.description).toLowerCase() : 'uso real y repetido',
    keywords: profileKeywords,
    description: profile.description || 'factores de uso real y repetido',
  };
}

function getProfileFocus(gift) {
  const profileStyle = getProfileStyleGuide(gift);
  const profileId = profileStyle.profileId || '';
  const recipient = (gift?.recipient || '').toLowerCase();
  const idOrRec = (profileId || recipient).toLowerCase();

  if (idOrRec.includes('pareja')) {
    return {
      profile: 'tu pareja',
      useCase: 'cuando una persona de la pareja quiere sorprender a la otra o montarlo como plan para los dos',
      context: 'tiempo compartido y conexión',
      keywords: profileStyle.keywords,
      description: profileStyle.description,
    };
  }
  if (idOrRec.includes('mama')) return { profile: 'mamá', useCase: 'para su rutina de casa, descanso o autocuidado', context: 'comodidad y bienestar diario', keywords: profileStyle.keywords, description: profileStyle.description };
  if (idOrRec.includes('papa')) return { profile: 'papá', useCase: 'para trabajo, ocio o uso diario', context: 'practicidad y continuidad', keywords: profileStyle.keywords, description: profileStyle.description };
  if (idOrRec.includes('abuel')) return { profile: 'abuelos', useCase: 'para lectura, descanso o tareas tranquilas en casa', context: 'comodidad y autonomía', keywords: profileStyle.keywords, description: profileStyle.description };
  if (idOrRec.includes('adolescent') || idOrRec.includes('teen')) return { profile: 'adolescentes', useCase: 'para música, estudio o entretenimiento', context: 'uso intensivo y sencillo', keywords: profileStyle.keywords, description: profileStyle.description };
  if (idOrRec.includes('beb') || idOrRec.includes('newparent')) return { profile: 'bebés y nuevos padres', useCase: 'para etapas de cuidado y descanso', context: 'seguridad y practicidad', keywords: profileStyle.keywords, description: profileStyle.description };
  if (idOrRec.includes('nino') || idOrRec.includes('kid')) return { profile: 'niños', useCase: 'para juego activo o creativo', context: 'diversión sostenida', keywords: profileStyle.keywords, description: profileStyle.description };
  if ((idOrRec.includes('amigo') && idOrRec.includes('invisible')) || idOrRec.includes('invisible-friend')) return { profile: 'amigo invisible', useCase: 'para intercambios con presupuesto ajustado', context: 'impacto inmediato', keywords: profileStyle.keywords, description: profileStyle.description };
  if (idOrRec.includes('tecnolog') || idOrRec.includes('gamer') || idOrRec.includes('techie')) return { profile: 'gente tecnológica y gamers', useCase: 'para setup, trabajo y ocio digital', context: 'mejora real del uso diario', keywords: profileStyle.keywords, description: profileStyle.description };
  if (idOrRec.includes('viajer') || idOrRec.includes('travel')) return { profile: 'gente viajera', useCase: 'para escapadas, trayectos largos y maleta ligera', context: 'movilidad y orden', keywords: profileStyle.keywords, description: profileStyle.description };
  if (idOrRec.includes('deport') || idOrRec.includes('fit')) return { profile: 'deportistas', useCase: 'para entrenamiento, recuperación o actividad al aire libre', context: 'rendimiento y continuidad', keywords: profileStyle.keywords, description: profileStyle.description };
  if (idOrRec.includes('ecolog') || idOrRec.includes('eco')) return { profile: 'personas con foco ecológico', useCase: 'para hábitos sostenibles de cada día', context: 'uso responsable y duradero', keywords: profileStyle.keywords, description: profileStyle.description };
  if (idOrRec.includes('cocin') || idOrRec.includes('cook')) return { profile: 'cocinillas', useCase: 'para cocina diaria y mejora de preparaciones', context: 'precisión y facilidad', keywords: profileStyle.keywords, description: profileStyle.description };
  if (idOrRec.includes('lector') || idOrRec.includes('reader')) return { profile: 'lectores', useCase: 'para lectura cómoda y orden de biblioteca', context: 'ritmo tranquilo y uso constante', keywords: profileStyle.keywords, description: profileStyle.description };
  if (idOrRec.includes('creativ') || idOrRec.includes('diy')) return { profile: 'creativos', useCase: 'para proyectos, dibujo o trabajo manual', context: 'flujo creativo y práctico', keywords: profileStyle.keywords, description: profileStyle.description };
  if (idOrRec.includes('basicos')) return { profile: 'básicos útiles', useCase: 'para el día a día y detalles prácticos', context: 'uso cotidiano y útil', keywords: profileStyle.keywords, description: profileStyle.description };

  return {
    profile: cleanRecipient(recipient || 'ese perfil').toLowerCase(),
    useCase: 'para su rutina concreta',
    context: 'uso real y repetido',
    keywords: profileStyle.keywords,
    description: profileStyle.description,
  };
}

function getBudgetFocus(priceRange, seed = '') {
  const byRange = {
    under15: [
      'Tiene un coste contenido y se aprovecha desde el primer uso.',
      'Es fácil de encajar en compra rápida y mantiene utilidad real.',
    ],
    '15-35': [
      'Por un precio muy razonable, aporta una mejora clara en el día a día.',
      'Queda en un punto equilibrado de coste y percepción de calidad.',
    ],
    '35-70': [
      'Se nota como una opción cuidada, pensada para uso frecuente.',
      'Tiene presencia y calidad suficiente para que el uso no sea puntual.',
    ],
    '70-150': [
      'Aporta un salto claro en experiencia y acabados.',
      'Es una opción de tramo alto con impacto real en el uso.',
    ],
  };

  return pick(seed + priceRange, byRange[priceRange] || ['Mantiene una relación equilibrada entre coste y uso.']);
}

function detectProductType(productName = '', tier = '') {
  const hay = `${productName} ${tier}`.toLowerCase();

  if (/(smartbox|escapada|experiencia|spa|masaje|cluebox|entrada|hotel|conduccion)/.test(hay)) return 'experience';
  if (/(organizador|kit|monitor|comprobador|barra|humidificador|lavadora|tester|masajeador|filtro|germinador|set|vigilabebes|difusor)/.test(hay)) return 'solution';
  return 'object';
}

function getAmazonFeatureSignals(gift) {
  const raw = String(
    gift?.amazon_description ||
    gift?.descriptionShort ||
    gift?.description ||
    gift?.product_name ||
    ''
  );

  if (!raw) return [];

  const compact = raw
    .replace(/\[[^\]]*\]/g, '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s*[:;]\s*/g, ': ')
    .split(/[.\n]+/)
    .map((sentence) => sentence.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .filter((sentence) => sentence.length > 18)
    .slice(0, 4);

  return compact.map((sentence) => sentence.replace(/^[-•*\s]+/, ''));
}

function buildAmazonDrivenCopy(gift) {
  const item = getCopyTitle(gift);
  const { profile, useCase, context } = getProfileFocus(gift);
  const features = getAmazonFeatureSignals(gift);
  const signalA = features[0] || 'funciona con un uso práctico y cómodo en la vida diaria';
  const signalB = features[1] || 'se integra sin complicar la rutina';
  const signalC = features[2] || 'tiene una propuesta útil y con presencia real';

  const justification = normalizeSentenceSpacing([
    `${item} encaja con ${profile} porque combina ${signalA.toLowerCase()} con un enfoque útil para ${useCase}.`,
    `Eso lo convierte en una elección que encaja muy bien en ${context} sin caer en lo genérico.`,
    `${signalB.charAt(0).toUpperCase() + signalB.slice(1).toLowerCase()}.`,
    `Y como punto extra, ${signalC.toLowerCase()}.`,
    getBudgetFocus(gift.price_range, gift.id),
  ].join(' '));

  const whyItWorks = normalizeSentenceSpacing([
    `${item} funciona porque no depende del efecto novedad: ${signalA.toLowerCase()} y se entiende bien en la rutina de ${profile}.`,
    `La mezcla de ${signalB.toLowerCase()} y ${signalC.toLowerCase()} hace que siga teniendo sentido con el paso de los días.`,
    `No es un detalle decorativo: encaja con la forma real de usarlo y aporta valor de verdad.`,
  ].join(' '));

  return { justification, whyItWorks };
}

function buildProfileKeywordAnchor(gift) {
  const { keywords = [] } = getProfileFocus(gift);
  const seed = (keywords || []).map((keyword) => String(keyword).toLowerCase());
  const preferred = seed.filter((keyword) => /(organización|tránsito|compacto|universal|comodidad|confort|seguridad|descanso|calidad|practicidad|estilo|personalidad|experiencia|rapidez|durabilidad|orden)/.test(keyword));
  return preferred[0] || seed[0] || 'utilidad';
}

function buildAutoJustification(gift) {
  const brandRelevant = isBrandRelevant(gift);
  const item = getCopyTitle(gift);
  const brand = extractLeadingBrand(gift.product_name);
  const { profile, useCase, context } = getProfileFocus(gift);
  const amazonDriven = buildAmazonDrivenCopy(gift);
  const profileAnchor = buildProfileKeywordAnchor(gift);
  const useCaseText = String(useCase || '').replace(/^para\s+/i, '');

  if (gift?.amazon_description || gift?.descriptionShort || gift?.description) {
    return amazonDriven.justification;
  }

  const opening = pick(gift.id + '_open', [
    `${item} encaja con ${profile} porque prioriza ${profileAnchor} y funciona muy bien para ${useCaseText}.`,
    `${item} tiene sentido para ${profile} porque ${profileAnchor} marca la diferencia en su uso diario.`,
    `${item} funciona bien para ${profile} cuando lo que más cuenta es ${profileAnchor} y una solución práctica.`,
  ]);

  const brandHint = brandRelevant && brand
    ? pick(gift.id + '_brand', [
      `La marca ${brand} aporta un punto extra de fiabilidad en este tipo de producto.`,
      `En este caso, la marca ${brand} suma confianza por calidad y consistencia.`,
    ])
    : '';

  const detail = pick(gift.id + '_detail', [
    `La propuesta se centra en ${context} y en ${profileAnchor}, sin añadir complejidad innecesaria.`,
    `Su punto fuerte es que aterriza una necesidad concreta de ${context} y refuerza ${profileAnchor}.`,
    `Aporta una mejora tangible en ${context} porque mantiene ${profileAnchor} como eje principal.`,
  ]);

  return normalizeSentenceSpacing([
    opening,
    brandHint,
    detail,
    getBudgetFocus(gift.price_range, gift.id),
  ].filter(Boolean).join(' '));
}

function buildAutoWhyItWorks(gift) {
  const { profile, context } = getProfileFocus(gift);
  const item = firstNounPhrase(gift.product_name);
  const productType = detectProductType(gift.product_name, gift.tier);
  const profileAnchor = buildProfileKeywordAnchor(gift);

  if (gift?.amazon_description || gift?.descriptionShort || gift?.description) {
    const amazonDriven = buildAmazonDrivenCopy(gift);
    return amazonDriven.whyItWorks;
  }

  if (productType === 'experience') {
    return `${item} funciona porque ${profileAnchor} y la experiencia de ${context} hacen que el regalo tenga sentido desde el primer momento. ` +
      `No depende del efecto novedad: se disfruta por el contexto, la comodidad y lo bien que encaja en la rutina.`;
  }

  if (productType === 'solution') {
    return `${item} ataca un problema concreto de ${profile}: reduce fricción, refuerza ${profileAnchor} y deja un resultado útil desde el primer uso. ` +
      `No pide curva de aprendizaje larga y se integra rápido en la vida real.`;
  }

  return `${item} funciona porque encaja en situaciones de ${context} y aporta ${profileAnchor} donde más se nota. ` +
    `No depende del efecto novedad: con el paso de las semanas mantiene utilidad, presencia y un valor claro para ${profile}.`;
}

function buildSearchableTail(gift) {
  const item = firstNounPhrase(gift.product_name).toLowerCase();
  const { profile, useCase, context, keywords } = getProfileFocus(gift);
  const productType = detectProductType(gift.product_name, gift.tier);
  const styleKeyword = pick(gift.id + '_search', (keywords.length ? keywords : ['utilidad', 'calidad']));

  return [
    `${item}`,
    `para ${profile}`,
    `${useCase}`,
    `${context}`,
    styleKeyword,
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
  // Always apply auto-generated copy using style-guide.json profiles
  // This ensures improved copy with profile context, natural language, SEO, etc.
  // The generated copy always uses: profile, useCase, context from style-guide.json
  // and avoids the generic tópicos present in older copy
  const generatedJustification = buildAutoJustification(gift).trim();
  const generatedWhy = buildAutoWhyItWorks(gift).trim();

  // Always use the generated copy - it applies the style-guide profiles consistently
  // and avoids the generic tópicos present in older copy
  const mergedJustification = generatedJustification;
  const mergedWhy = generatedWhy;

  const searchableText = [
    gift.product_name || '',
    gift.recipient || '',
    gift.descriptionShort || '',
    Array.isArray(gift.searchTerms) ? gift.searchTerms.join(' ') : (gift.searchTerms || ''),
    mergedJustification,
    mergedWhy,
    buildSearchableTail(gift),
  ]
    .filter(Boolean)
    .join(' ');

  return {
    ...gift,
    justification: mergedJustification,
    why_it_works: mergedWhy,
    searchable_text: searchableText,
    fitSnippet: buildFitSnippet(gift),
  };
}
