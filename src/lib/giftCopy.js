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
      context: 'tiempo compartido y conexion',
    };
  }
  if (recipient.includes('mama')) return { profile: 'mamá', useCase: 'para su rutina de casa, descanso o autocuidado', context: 'comodidad y bienestar diario' };
  if (recipient.includes('papa')) return { profile: 'papá', useCase: 'para trabajo, ocio o uso diario', context: 'practicidad y continuidad' };
  if (recipient.includes('abuel')) return { profile: 'abuelos', useCase: 'para lectura, descanso o tareas tranquilas en casa', context: 'comodidad y autonomia' };
  if (recipient.includes('adolescent')) return { profile: 'adolescentes', useCase: 'para musica, estudio o entretenimiento', context: 'uso intensivo y sencillo' };
  if (recipient.includes('beb')) return { profile: 'bebes y nuevos padres', useCase: 'para etapas de cuidado y descanso', context: 'seguridad y practicidad' };
  if (recipient.includes('ninos')) return { profile: 'ninos', useCase: 'para juego activo o creativo', context: 'diversion sostenida' };
  if (recipient.includes('amigo invisible')) return { profile: 'amigo invisible', useCase: 'para intercambios con presupuesto ajustado', context: 'impacto inmediato' };
  if (recipient.includes('tecnolog') || recipient.includes('gamer')) return { profile: 'gente tecnologica y gamers', useCase: 'para setup, trabajo y ocio digital', context: 'mejora real del uso diario' };
  if (recipient.includes('viajer')) return { profile: 'gente viajera', useCase: 'para escapadas, trayectos largos y maleta ligera', context: 'movilidad y orden' };
  if (recipient.includes('casera')) return { profile: 'gente casera', useCase: 'para salon, dormitorio o rincon de descanso', context: 'confort en casa' };
  if (recipient.includes('deport')) return { profile: 'deportistas', useCase: 'para entrenamiento, recuperacion o actividad al aire libre', context: 'rendimiento y continuidad' };
  if (recipient.includes('ecolog')) return { profile: 'personas con foco ecologico', useCase: 'para habitos sostenibles de cada dia', context: 'uso responsable y duradero' };
  if (recipient.includes('cocin')) return { profile: 'cocinillas', useCase: 'para cocina diaria y mejora de preparaciones', context: 'precision y facilidad' };
  if (recipient.includes('lectores')) return { profile: 'lectores', useCase: 'para lectura comoda y orden de biblioteca', context: 'ritmo tranquilo y uso constante' };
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
      'Es facil de encajar en compra rapida y mantiene utilidad real.',
    ],
    '15-35': [
      'Por un precio muy razonable, aporta una mejora clara en el dia a dia.',
      'Queda en un punto equilibrado de coste y percepcion de calidad.',
    ],
    '35-70': [
      'Se nota como una opcion cuidada, pensada para uso frecuente.',
      'Tiene presencia y calidad suficiente para que el uso no sea puntual.',
    ],
    '70-150': [
      'Aporta un salto claro en experiencia y acabados.',
      'Es una opcion de tramo alto con impacto real en el uso.',
    ],
  };

  return pick(seed + priceRange, byRange[priceRange] || ['Mantiene una relacion equilibrada entre coste y uso.']);
}

function detectProductType(productName = '', tier = '') {
  const hay = `${productName} ${tier}`.toLowerCase();

  if (/(smartbox|escapada|experiencia|spa|masaje|cluebox|entrada|hotel|conduccion)/.test(hay)) return 'experience';
  if (/(organizador|kit|monitor|comprobador|humidificador|lavadora|tester|masajeador|filtro|germinador|set|vigilabebes|difusor)/.test(hay)) return 'solution';
  return 'object';
}

function buildAutoJustification(gift) {
  const item = firstNounPhrase(gift.product_name);
  const { profile, useCase, context } = getProfileFocus(gift.recipient || '');
  const opening = pick(gift.id + '_open', [
    `${item} encaja con ${profile} ${useCase}.`,
    `${item} tiene sentido para ${profile} ${useCase}.`,
    `En ${profile}, ${item} funciona bien ${useCase}.`,
  ]);

  const detail = pick(gift.id + '_detail', [
    `La propuesta se centra en ${context}, sin añadir complejidad innecesaria.`,
    `Su punto fuerte es que aterriza una necesidad concreta de ${context}.`,
    `Aporta una mejora tangible en ${context} desde el uso cotidiano.`,
  ]);

  return `${opening} ${detail} ${getBudgetFocus(gift.price_range, gift.id)} `;
}

function buildAutoWhyItWorks(gift) {
  const { profile } = getProfileFocus(gift.recipient || '');
  const item = firstNounPhrase(gift.product_name);
  const productType = detectProductType(gift.product_name, gift.tier);

  if (productType === 'experience') {
    return `${item} se convierte en plan concreto: se elige fecha, se reserva y se disfruta sin pasos ambiguos. ` +
      `Durante ese tiempo el foco pasa a la experiencia compartida, y lo que queda despues es un recuerdo claro del momento vivido.`;
  }

  if (productType === 'solution') {
    return `${item} ataca un problema concreto de ${profile}: ordena la tarea, reduce friccion y deja un resultado visible desde el primer uso. ` +
      `No pide curva de aprendizaje larga y se integra rapido en la rutina.`;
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

export function rewriteGiftCopy(gift) {
  return {
    ...gift,
    justification: buildAutoJustification(gift).trim(),
    why_it_works: buildAutoWhyItWorks(gift).trim(),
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
  };
}
