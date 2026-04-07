function cleanRecipient(recipient = '') {
  return String(recipient)
    .replace(/^\s*(PARA|EL|LA|LOS|LAS)\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getOccasionHint(tier, recipient) {
  const r = recipient.toLowerCase();
  if (r.includes('amigo invisible')) return 'amigo invisible, detalles de ultima hora o regalos resultones';
  if (r.includes('cumple')) return 'cumpleanos, celebraciones o sorpresas de ultima hora';
  if (r.includes('nuevo hogar')) return 'mudanzas, estrenar piso o pequenos detalles para casa';
  if (r.includes('nuevo trabajo')) return 'nuevo trabajo, vuelta a oficina o teletrabajo';
  if (r.includes('despedida')) return 'despedidas, agradecimientos o detalles de fin de etapa';
  if (tier === 'occasion') return 'cumpleanos, amigo invisible o celebraciones practicas';
  if (tier === 'personality') return 'cumpleanos, detalles personales o regalos por afinidad';
  return 'cumpleanos, navidad o detalles para quedar bien sin complicarte';
}

function getPriceHint(priceRange) {
  if (priceRange === 'under15') return 'detalle economico que no parece barato';
  if (priceRange === '15-35') return 'regalo practico y facil de acertar';
  if (priceRange === '35-70') return 'regalo especial sin irse de presupuesto';
  if (priceRange === '70-150') return 'regalo potente para ocasiones importantes';
  return 'regalo util y resulton';
}

function getColloquialTerms(recipient, tier, priceRange) {
  const terms = ['detalle practico', 'regalo resulton'];

  if (priceRange === 'under15') {
    terms.push('regalo barato pero resulton');
  }

  const r = recipient.toLowerCase();
  if (r.includes('amigo invisible')) terms.push('apaño para amigo invisible');
  if (r.includes('gam')) terms.push('regalo para gamers y jugones');
  if (tier === 'personality') terms.push('regalo por aficion y estilo de vida');

  return terms.slice(0, 3).join(', ');
}

function firstNounPhrase(productName = '') {
  const raw = String(productName).split(/[|,-]/)[0].trim();
  return raw || 'este regalo';
}

function buildAutoJustification(gift) {
  const item = firstNounPhrase(gift.product_name);
  const recipient = cleanRecipient(gift.recipient || 'esa persona');
  const occasion = getOccasionHint(gift.tier, recipient);
  const valueHint = getPriceHint(gift.price_range);

  return `${item} es un regalo pensado para ${recipient.toLowerCase()} que quiere acertar rapido y sin estres. ` +
    `Ayuda a resolver el tipico "no se que regalar" con una opcion util, clara y facil de aprovechar desde el primer dia. ` +
    `Funciona muy bien para ${occasion}, y encaja como ${valueHint}.`;
}

function buildAutoWhyItWorks(gift) {
  const recipient = cleanRecipient(gift.recipient || 'esa persona');
  const occasion = getOccasionHint(gift.tier, recipient);
  const colloquial = getColloquialTerms(recipient, gift.tier, gift.price_range);

  return `Se lo regalaria a ${recipient.toLowerCase()} porque combina utilidad real con facilidad para acertar sin dar muchas vueltas. ` +
    `Es ideal cuando necesitas resolver un regalo rapido para ${occasion}. ` +
    `Tambien funciona como ${colloquial}.`;
}

function buildSearchableTail(gift) {
  const item = firstNounPhrase(gift.product_name).toLowerCase();
  const recipient = cleanRecipient(gift.recipient || '').toLowerCase();
  const occasion = getOccasionHint(gift.tier, recipient);
  const colloquial = getColloquialTerms(recipient, gift.tier, gift.price_range);

  return [
    `${item}`,
    `regalo para ${recipient}`,
    `${occasion}`,
    `${colloquial}`,
    'ahorrar tiempo y estres al elegir regalo',
  ].join('. ');
}

export function enrichGiftCopy(gift) {
  const baseJustification = (gift.justification || '').trim();
  const baseWhy = (gift.why_it_works || '').trim();

  const generatedJustification = buildAutoJustification(gift);
  const generatedWhy = buildAutoWhyItWorks(gift);

  const mergedJustification = baseJustification
    ? `${baseJustification} ${generatedJustification}`
    : generatedJustification;

  const mergedWhy = baseWhy
    ? `${baseWhy} ${generatedWhy}`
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
