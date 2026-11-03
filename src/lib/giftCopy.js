let styleGuide;

if (typeof globalThis !== 'undefined' && !!globalThis.process?.versions?.node) {
  const { readFileSync } = await import('node:fs');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const currentFile = fileURLToPath(import.meta.url);
  const styleGuidePath = path.join(path.dirname(currentFile), '..', 'config', 'style-guide.json');
  styleGuide = JSON.parse(readFileSync(styleGuidePath, 'utf8'));
} else {
  styleGuide = (await import('../config/style-guide.json')).default;
}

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
    ''
  );

  if (!raw) return [];
  if (/descripci[oó]n de prueba|validar classification|lorem ipsum|placeholder|example/i.test(raw)) {
    return [];
  }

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

function cleanFeatureSentence(sentence = '') {
  const cleaned = String(sentence || '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s•\-*]+/, '')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();

  if (!cleaned) return '';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function inferProductDefaultFacts(gift) {
  const name = String(gift?.product_name || '').toLowerCase();

  if (/(thermo|botella|flask|vacuum|bottle)/.test(name)) {
    return [
      'Mantiene la bebida a temperatura durante horas y resulta cómodo de llevar en viajes o salidas diarias.',
      'La botella está pensada para moverse con facilidad en la mochila, el bolso o el maletero.',
      'La combinación de aislamiento, portabilidad y resistencia hace que valga la pena llevarla siempre.',
    ];
  }

  if (/(organizador|organizer|caja|almohada|bolso|maleta|mochila|estuche)/.test(name)) {
    return [
      'Ayuda a mantener el espacio ordenado y reduce el caos diario.',
      'Se adapta bien a la rutina y mejora la comodidad al usarlo a diario.',
      'Tiene un uso práctico muy claro y una sensación de calidad que acompaña cada salida.',
    ];
  }

  if (/(auriculares|teclado|monitor|proyector|camara|cámara|sensor|wifi|bluetooth|usb)/.test(name)) {
    return [
      'La conectividad y la facilidad de uso hacen que se integre muy bien en la rutina.',
      'La experiencia de uso es más cómoda y más fluida que la de productos más básicos.',
      'Tiene una propuesta útil y muy clara para quienes buscan algo práctico y fiable.',
    ];
  }

  return [
    'Diseño práctico y cómodo para uso frecuente en la vida diaria.',
    'Se lleva y guarda sin complicar la rutina ni ocupar demasiado espacio.',
    'Tiene un equilibrio muy bueno entre utilidad, resistencia y presencia visual.',
  ];
}

function buildAmazonDrivenCopy(gift) {
  const item = getCopyTitle(gift);
  const { profile, useCase } = getProfileFocus(gift);
  const profileAnchor = buildProfileKeywordAnchor(gift);
  const useCaseText = String(useCase || '').replace(/^para\s+/i, '');
  const features = getAmazonFeatureSignals(gift);
  const inferredFacts = inferProductDefaultFacts(gift);
  const factA = cleanFeatureSentence(features[0] || inferredFacts[0]);
  const factB = cleanFeatureSentence(features[1] || inferredFacts[1]);
  const factC = cleanFeatureSentence(features[2] || inferredFacts[2]);
  const factAFragment = factA.replace(/[.!?]+$/, '');
  const factBFragment = factB.replace(/[.!?]+$/, '');
  const factCFragment = factC.replace(/[.!?]+$/, '');

  const introOptions = [
    `${item} es una buena opción para ${useCaseText} y ayuda a mantener ${profileAnchor} en cada salida.`,
    `${item} entra muy bien en ${useCaseText} porque aporta utilidad real sin complicar la rutina.`,
    `${item} destaca por su practicidad en ${useCaseText} y por ese punto de calidad que se nota en el uso diario.`,
    `${item} se siente bien elegido para ${useCaseText}: útil, claro en su propósito y fácil de aprovechar al día siguiente.`,
  ];
  const intro = pick(`${gift.id}-intro-${item}`, introOptions);

  const brand = extractLeadingBrand(gift.product_name);
  const brandSentence = brand && (gift.price_range === '35-70' || gift.price_range === '70-150' || /wifi|bluetooth|usb|smart|camera|camara|proyector|auriculares|monitor|teclado|electr|sensor/i.test(String(gift.product_name || '')))
    ? `La marca ${brand} suma confianza por su reputación y por la calidad general del producto.`
    : '';

  const detailOptions = [
    `${factAFragment}. ${factB}`,
    `${factAFragment}. ${factC}`,
    `Es una compra con sentido para ${profile} porque ${factAFragment.toLowerCase()} y ${factBFragment.toLowerCase()}.`,
  ];
  const justificationDetail = pick(`${gift.id}-detail-${item}`, detailOptions);

  const whyVariants = [
    `Es una compra con sentido para ${profile} porque ${factAFragment.toLowerCase()} y ${factBFragment.toLowerCase()}.`,
    `Lo que funciona aquí es que ${factBFragment.toLowerCase()} y además ${factAFragment.toLowerCase()} encaja bien en la rutina de ${profile}.`,
    `No hace falta más que ${factBFragment.toLowerCase()} para que este regalo siga teniendo sentido en la vida real de ${profile}.`,
  ];
  const whyItWorks = normalizeSentenceSpacing([
    pick(`${gift.id}-why-${item}`, whyVariants),
    brandSentence,
  ].filter(Boolean).join(' '));

  const justification = normalizeSentenceSpacing([
    intro,
    justificationDetail,
    brandSentence,
    getBudgetFocus(gift.price_range, gift.id),
  ].filter(Boolean).join(' '));

  return { justification, whyItWorks };
}

function buildProfileKeywordAnchor(gift) {
  const { keywords = [] } = getProfileFocus(gift);
  const seed = (keywords || []).map((keyword) => String(keyword).toLowerCase());
  const preferred = seed.filter((keyword) => /(organización|tránsito|compacto|universal|comodidad|confort|seguridad|descanso|calidad|practicidad|estilo|personalidad|experiencia|rapidez|durabilidad|orden)/.test(keyword));
  return preferred[0] || seed[0] || 'utilidad';
}

function buildAutoJustification(gift) {
  return buildAmazonDrivenCopy(gift).justification;
}

function buildAutoWhyItWorks(gift) {
  return buildAmazonDrivenCopy(gift).whyItWorks;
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
