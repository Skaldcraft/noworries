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

function getProfileFocus(recipientRaw = '') {
  const recipient = recipientRaw.toLowerCase();

  if (recipient.includes('pareja')) {
    return {
      profile: 'tu pareja',
      useCase: 'cuando quieres sorprender a tu pareja o montarlo como plan para los dos',
    };
  }

  if (recipient.includes('mama')) return { profile: 'mamá', useCase: 'para tardes en casa, autocuidado o descanso real' };
  if (recipient.includes('papa')) return { profile: 'papá', useCase: 'para su rutina diaria, ocio o momentos de desconexion' };
  if (recipient.includes('abuel')) return { profile: 'abuelos', useCase: 'para casa, lectura, descanso o planes tranquilos' };
  if (recipient.includes('amigo invisible')) return { profile: 'amigo invisible', useCase: 'para intercambios con presupuesto acotado' };
  if (recipient.includes('tecnolog')) return { profile: 'gente tecnologica', useCase: 'para setup, trabajo o entretenimiento digital' };
  if (recipient.includes('viajer')) return { profile: 'gente viajera', useCase: 'para escapadas, trayectos largos y maleta ligera' };
  if (recipient.includes('casera')) return { profile: 'gente casera', useCase: 'para mejorar salon, dormitorio o rincon de lectura' };

  return {
    profile: cleanRecipient(recipientRaw || 'ese perfil').toLowerCase(),
    useCase: 'para su dia a dia y su forma concreta de usarlo',
  };
}

function getBudgetFocus(priceRange) {
  if (priceRange === 'under15') return 'encaja en un presupuesto corto y se aprovecha desde el primer uso';
  if (priceRange === '15-35') return 'queda en un punto medio con utilidad clara y buena percepcion de calidad';
  if (priceRange === '35-70') return 'se siente especial sin subir al tramo alto de precio';
  if (priceRange === '70-150') return 'justifica un presupuesto alto con impacto real en la experiencia';
  return 'mantiene una relacion equilibrada entre precio y uso real';
}

function detectProductType(productName = '', tier = '') {
  const hay = `${productName} ${tier}`.toLowerCase();

  if (/(smartbox|escapada|experiencia|spa|masaje|cluebox|entrada|hotel)/.test(hay)) return 'experience';
  if (/(organizador|kit|monitor|comprobador|humidificador|lavadora|tester|masajeador|filtro|germinador)/.test(hay)) return 'solution';
  return 'object';
}

function buildAutoJustification(gift) {
  const item = firstNounPhrase(gift.product_name);
  const { profile, useCase } = getProfileFocus(gift.recipient || '');
  const budgetFocus = getBudgetFocus(gift.price_range);

  return `${item} encaja con ${profile} ${useCase}. ` +
    `Su punto fuerte es que ${budgetFocus}.`;
}

function buildAutoWhyItWorks(gift) {
  const { profile } = getProfileFocus(gift.recipient || '');
  const item = firstNounPhrase(gift.product_name);
  const productType = detectProductType(gift.product_name, gift.tier);

  if (productType === 'experience') {
    return `Con ${item}, ${profile} pasa de la idea al plan: elegir fecha, salir de la rutina y vivir una experiencia concreta que se recuerda despues.`;
  }

  if (productType === 'solution') {
    return `${item} resuelve una necesidad concreta de ${profile}: se usa en contexto real, simplifica una tarea y mejora el resultado desde el primer dia.`;
  }

  return `En ${profile}, ${item} funciona porque se integra en la rutina y aporta uso continuo en lugar de quedarse como algo decorativo o puntual.`;
}

function buildSearchableTail(gift) {
  const item = firstNounPhrase(gift.product_name).toLowerCase();
  const { profile, useCase } = getProfileFocus(gift.recipient || '');
  const productType = detectProductType(gift.product_name, gift.tier);
  const budgetFocus = getBudgetFocus(gift.price_range);

  return [
    `${item}`,
    `para ${profile}`,
    `${useCase}`,
    `${budgetFocus}`,
    productType === 'experience' ? 'plan para dos experiencia compartida escapada spa' : '',
    productType === 'solution' ? 'solucion practica uso diario mejora concreta' : '',
    'detalle practico original resulton',
  ].join('. ');
}

function isStrongCopy(text) {
  return text.trim().length >= 150;
}

export function enrichGiftCopy(gift) {
  const baseJustification = (gift.justification || '').trim();
  const baseWhy = (gift.why_it_works || '').trim();

  const generatedJustification = buildAutoJustification(gift);
  const generatedWhy = buildAutoWhyItWorks(gift);

  const mergedJustification = baseJustification
    ? (isStrongCopy(baseJustification) ? baseJustification : `${baseJustification} ${generatedJustification}`)
    : generatedJustification;

  const mergedWhy = baseWhy
    ? (isStrongCopy(baseWhy) ? baseWhy : `${baseWhy} ${generatedWhy}`)
    : generatedWhy;

  const searchableText = [
    gift.product_name || '',
    gift.recipient || '',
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
