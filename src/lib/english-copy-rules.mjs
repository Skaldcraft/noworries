// Reglas editoriales del copy inglés (NoWorries EN). Módulo puro, sin imports de Node:
// lo usan tools/check-english-copy.mjs, los borradores de copy y el cliente Ollama EN.

export const TARGET = { justification: [70, 95], why_it_works: [55, 72] };

export const FORBIDDEN = [
  'ideal for', 'perfect for', 'perfect gift', 'must-have', 'must have',
  'incredible', 'hassle-free', 'fits perfectly', 'great option',
  'excellent choice', 'smart buy', 'no-brainer', 'easy to use',
  'good choice', 'you will love', "you'll love", 'seamlessly',
];

export const UNVERIFIABLE = [
  'best ', 'the best', 'number 1', '#1', 'guarantee', '100%', 'clinically',
  'miracle', 'stars', 'reviews', 'ratings', 'best seller', 'top rated',
];

export const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'but', 'by', 'can', 'because',
  'does', 'does not', 'do not', 'for', 'from', 'gets', 'give', 'gift', 'has', 'have',
  'he', 'her', 'here', 'hers', 'him', 'his', 'how', 'in', 'is', 'it', 'its', 'just',
  'know', 'like', 'more', 'most', 'much', 'no', 'not', 'of', 'on', 'one', 'only',
  'or', 'other', 'our', 'out', 'people', 'perhaps', 'really', 'she', 'should', 'so',
  'some', 'someone', 'something', 'that', 'the', 'their', 'them', 'then', 'there',
  'they', 'this', 'those', 'through', 'time', 'to', 'up', 'use', 'used', 'uses',
  'usually', 'want', 'was', 'way', 'well', 'were', 'what', 'when', 'where', 'which',
  'while', 'who', 'whom', 'whose', 'why', 'will', 'with', 'within', 'without',
  'would', 'you', 'your', 'day', 'days', 'week', 'weeks', 'month', 'months', 'year',
  'years', 'night', 'nights', 'home', 'room', 'need', 'needs', 'put', 'keeps',
  'makes', 'made', 'find', 'found', 'worth', 'rather', 'instead', 'simply', 'also',
]);

export const normalize = (text) => String(text ?? '').replace(/\s+/g, ' ').trim();
export const wordCount = (text) => normalize(text).split(' ').filter(Boolean).length;
const lower = (text) => normalize(text).toLowerCase();
const stem = (word) => (word.length > 4 && word.endsWith('s') ? word.slice(0, -1) : word);
export const tokens = (text) =>
  lower(text).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean).map(stem);

export function productWordsOf(name) {
  const cleaned = String(name).replace(/\([^)]*\)/g, ' ');
  return new Set(tokens(cleaned).filter((w) => w.length >= 4 && !/^\d/.test(w) && !STOPWORDS.has(w)));
}

export function sharedSequence(a, b, n) {
  const ta = tokens(a);
  const tb = tokens(b);
  const seen = new Set();
  for (let i = 0; i + n <= ta.length; i += 1) seen.add(ta.slice(i, i + n).join(' '));
  for (let j = 0; j + n <= tb.length; j += 1) {
    const seq = tb.slice(j, j + n).join(' ');
    if (seen.has(seq)) return seq;
  }
  return null;
}

export function repetitionProblems(label, text, productWords, maxProduct, maxAny) {
  const counts = new Map();
  for (const word of tokens(text)) {
    if (word.length < 4 || STOPWORDS.has(word)) continue;
    counts.set(word, (counts.get(word) || 0) + 1);
  }
  const issues = [];
  for (const [word, count] of counts) {
    const limit = productWords.has(word) ? maxProduct : maxAny;
    if (count > limit) issues.push(`${label} repite "${word}" ${count} veces (máx. ${limit})`);
  }
  return issues;
}

/** Devuelve la lista de problemas de copy de un regalo EN (sin prefijo de etiqueta). */
export function checkEnglishGift(gift) {
  const issues = [];
  const label = `${gift.id} (${gift.asin})`;

  if (!['manual', 'ai'].includes(gift.copy_source)) {
    issues.push('copy_source debe ser "manual" o "ai" (copy EN protegido frente al generador ES)');
  }

  for (const field of Object.keys(TARGET)) {
    const text = normalize(gift[field]);
    if (!text) {
      issues.push(`falta "${field}"`);
      continue;
    }

    const count = wordCount(text);
    const [min, max] = TARGET[field];
    if (count < min || count > max) {
      const fix = count < min ? `add at least ${min - count} words` : `remove at least ${count - max} words`;
      issues.push(`"${field}" tiene ${count} palabras (objetivo ${min}-${max}; ${fix})`);
    }

    if (/^[¡!]/.test(text)) issues.push(`"${field}" empieza con signo de exclamación`);
    if (/[¡!]/.test(text)) issues.push(`"${field}" contiene exclamaciones`);
    if (/^(this|these|that|those)\b/i.test(text)) issues.push(`"${field}" empieza con demostrativo; abre con una situación concreta`);
    if (lower(text).startsWith(lower(gift.product_name).slice(0, 18))) {
      issues.push(`"${field}" empieza con el nombre del producto`);
    }

    const found = FORBIDDEN.filter((phrase) => lower(text).includes(phrase));
    if (found.length) issues.push(`"${field}" usa frases prohibidas: ${found.join(', ')}`);

    const claims = UNVERIFIABLE.filter((phrase) => lower(text).includes(phrase));
    if (claims.length) issues.push(`"${field}" incluye afirmaciones no verificables: ${claims.join(', ')}`);

    if (/\d/.test(text)) issues.push(`"${field}" incluye cifras; el copy no debe repetir precios, medidas ni clasificaciones`);
    if (/\d+\s*(cm|mm|kg|g|ml|l|oz|pcs|pieces)\b/i.test(text)) issues.push(`"${field}" incluye especificaciones técnicas`);
    if (/[$€£]/.test(text)) issues.push(`"${field}" incluye precios`);

    issues.push(...repetitionProblems(`"${field}"`, text, productWordsOf(gift.product_name), 2, 4));
  }

  const justification = normalize(gift.justification);
  const why = normalize(gift.why_it_works);
  if (justification && why) {
    issues.push(...repetitionProblems('ambos campos', `${justification} ${why}`, productWordsOf(gift.product_name), 3, Infinity));

    const sameFields = sharedSequence(justification, why, 5);
    if (sameFields) issues.push(`los dos campos repiten la secuencia de 5 palabras "${sameFields}"`);

    if (gift.amazon_description) {
      const fromSource = sharedSequence(`${justification} ${why}`, gift.amazon_description, 12);
      if (fromSource) issues.push(`copy literal de la fuente de Amazon: "${fromSource}"`);
    }
  }

  return issues.map((issue) => `✗ ${label}: ${issue}`);
}

export function checkEnglishCatalog(gifts) {
  return gifts.flatMap(checkEnglishGift);
}
