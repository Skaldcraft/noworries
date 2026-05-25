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

  const firstWord = normalized.split(/\s+/)[0] || '';
  const lettersOnly = firstWord.replace(/[^A-Za-z0-9]/g, '');

  if (lettersOnly.length < 3) return '';
  if (!/^[A-Z0-9][A-Za-z0-9]+$/.test(lettersOnly)) return '';
  if (/^[A-Z0-9]+$/.test(lettersOnly)) return lettersOnly;
  if (lettersOnly[0] === lettersOnly[0].toUpperCase()) return lettersOnly;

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

function getProfileFocus(recipientRaw = '') {
  const recipient = recipientRaw.toLowerCase();

  if (recipient.includes('pareja')) {
    return {
      profile: 'tu pareja',
      useCase: 'cuando una persona de la pareja quiere sorprender a la otra o montarlo como plan para los dos',
      context: 'tiempo compartido y conexión',
    };
  }
  if (recipient.includes('mama')) return { profile: 'mamá', useCase: 'para su rutina de casa, descanso o autocuidado', context: 'comodidad y bienestar diario' };
  if (recipient.includes('papa')) return { profile: 'papá', useCase: 'para trabajo, ocio o uso diario', context: 'practicidad y continuidad' };
  if (recipient.includes('abuel')) return { profile: 'abuelos', useCase: 'para lectura, descanso o tareas tranquilas en casa', context: 'comodidad y autonomía' };
  if (recipient.includes('adolescent')) return { profile: 'adolescentes', useCase: 'para música, estudio o entretenimiento', context: 'uso intensivo y sencillo' };
  if (recipient.includes('beb')) return { profile: 'bebés y nuevos padres', useCase: 'para etapas de cuidado y descanso', context: 'seguridad y practicidad' };
  if (recipient.includes('ninos')) return { profile: 'niños', useCase: 'para juego activo o creativo', context: 'diversión sostenida' };
  if (recipient.includes('amigo invisible')) return { profile: 'amigo invisible', useCase: 'para intercambios con presupuesto ajustado', context: 'impacto inmediato' };
  if (recipient.includes('tecnolog') || recipient.includes('gamer')) return { profile: 'gente tecnológica y gamers', useCase: 'para setup, trabajo y ocio digital', context: 'mejora real del uso diario' };
  if (recipient.includes('viajer')) return { profile: 'gente viajera', useCase: 'para escapadas, trayectos largos y maleta ligera', context: 'movilidad y orden' };
  if (recipient.includes('casera')) return { profile: 'gente casera', useCase: 'para salón, dormitorio o rincón de descanso', context: 'confort en casa' };
  if (recipient.includes('deport')) return { profile: 'deportistas', useCase: 'para entrenamiento, recuperación o actividad al aire libre', context: 'rendimiento y continuidad' };
  if (recipient.includes('ecolog')) return { profile: 'personas con foco ecológico', useCase: 'para hábitos sostenibles de cada día', context: 'uso responsable y duradero' };
  if (recipient.includes('cocin')) return { profile: 'cocinillas', useCase: 'para cocina diaria y mejora de preparaciones', context: 'precisión y facilidad' };
  if (recipient.includes('lectores')) return { profile: 'lectores', useCase: 'para lectura cómoda y orden de biblioteca', context: 'ritmo tranquilo y uso constante' };
  if (recipient.includes('creativ')) return { profile: 'creativos', useCase: 'para sesiones de dibujo, pintura o trabajo manual', context: 'flujo creativo' };

  return {
    profile: cleanRecipient(recipientRaw || 'ese perfil').toLowerCase(),
    useCase: 'para su rutina concreta',
    context: 'uso real y repetido',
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
  if (/(organizador|kit|monitor|comprobador|humidificador|lavadora|tester|masajeador|filtro|germinador|set|vigilabebes|difusor)/.test(hay)) return 'solution';
  return 'object';
}

function buildAutoJustification(gift) {
  const brandRelevant = isBrandRelevant(gift);
  const item = getCopyTitle(gift);
  const brand = extractLeadingBrand(gift.product_name);
  const { profile, useCase, context } = getProfileFocus(gift.recipient || '');
  const opening = pick(gift.id + '_open', [
    `${item} encaja con ${profile} ${useCase}.`,
    `${item} tiene sentido para ${profile} ${useCase}.`,
    `${item} funciona bien para ${profile} ${useCase}.`,
  ]);

  const brandHint = brandRelevant && brand
    ? pick(gift.id + '_brand', [
      `La marca ${brand} aporta un punto extra de fiabilidad en este tipo de producto.`,
      `En este caso, la marca ${brand} suma confianza por calidad y consistencia.`,
    ])
    : '';

  const detail = pick(gift.id + '_detail', [
    `La propuesta se centra en ${context}, sin añadir complejidad innecesaria.`,
    `Su punto fuerte es que aterriza una necesidad concreta de ${context}.`,
    `Aporta una mejora tangible en ${context} desde el uso cotidiano.`,
  ]);

  return normalizeSentenceSpacing([
    opening,
    brandHint,
    detail,
    getBudgetFocus(gift.price_range, gift.id),
  ].filter(Boolean).join(' '));
}

function buildAutoWhyItWorks(gift) {
  const { profile } = getProfileFocus(gift.recipient || '');
  const item = firstNounPhrase(gift.product_name);
  const productType = detectProductType(gift.product_name, gift.tier);

  if (productType === 'experience') {
    return `${item} se convierte en plan concreto: se elige fecha, se reserva y se disfruta sin pasos ambiguos. ` +
      `Durante ese tiempo el foco pasa a la experiencia compartida, y lo que queda después es un recuerdo claro del momento vivido.`;
  }

  if (productType === 'solution') {
    return `${item} ataca un problema concreto de ${profile}: ordena la tarea, reduce fricción y deja un resultado visible desde el primer uso. ` +
      `No pide curva de aprendizaje larga y se integra rápido en la rutina.`;
  }

  return `${item} funciona porque tiene uso repetido y encaja en contextos reales de ${profile}. ` +
    `No depende del efecto novedad: con el paso de las semanas mantiene utilidad y presencia.`;
}

function buildSearchableTail(gift) {
  const item = firstNounPhrase(gift.product_name).toLowerCase();
  const { profile, useCase, context } = getProfileFocus(gift.recipient || '');
  const productType = detectProductType(gift.product_name, gift.tier);

  return [
    `${item}`,
    `para ${profile}`,
    `${useCase}`,
    `${context}`,
    productType === 'experience' ? 'plan para dos experiencia compartida escapada spa' : '',
    productType === 'solution' ? 'solucion practica uso diario mejora concreta' : '',
    'detalle practico original resulton',
  ].filter(Boolean).join('. ');
}

function isStrongCopy(text) {
  return text.trim().length >= 180;
}

function buildFitSnippet(gift) {
  const { context } = getProfileFocus(gift.recipient || '');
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
  const baseJustification = (gift.justification || '').trim();
  const baseWhy = (gift.why_it_works || '').trim();

  const generatedJustification = buildAutoJustification(gift).trim();
  const generatedWhy = buildAutoWhyItWorks(gift).trim();

  const mergedJustification = baseJustification
    ? (isStrongCopy(baseJustification) ? baseJustification : `${baseJustification} ${generatedJustification}`)
    : generatedJustification;

  const mergedWhy = baseWhy
    ? (isStrongCopy(baseWhy) ? baseWhy : `${baseWhy} ${generatedWhy}`)
    : generatedWhy;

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
