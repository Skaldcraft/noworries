// Generación de borradores de copy EN con Ollama (modelo local fijo: qwen3:4b).
// No hay fallback ni selección automática de modelos: usa el mismo modelo y
// reintenta sobre él con el feedback de las reglas EN (english-copy-rules.mjs).
// El copy EN es contenido original para US/CA, nunca traducción del copy ES.

import { generateValidated, OLLAMA_MODEL } from './ollama-client.mjs';
import { ENGLISH_PROFILES } from '../data/english-site-content.js';
import {
  FORBIDDEN,
  UNVERIFIABLE,
  checkEnglishGift,
  normalize,
  sharedSequence,
  wordCount,
} from './english-copy-rules.mjs';

const PROFILE_MENTIONS = {
  mom: ['mom', 'mother', 'mum'],
  'pet-lovers': ['pet', 'dog', 'cat', 'animal'],
  'book-lovers': ['book', 'read', 'reader', 'reading'],
  'wellness-self-care': ['wellness', 'self-care', 'care', 'rest', 'sleep', 'comfort', 'calm', 'relax'],
  'baby-shower-new-parents': ['baby', 'newborn', 'new parent', 'nursery', 'little one'],
};

// Ejemplo de registro (otro producto y otro perfil; el validador rechaza copias).
const STYLE_EXAMPLE = {
  product: 'Collapsible travel bowls for walks',
  profile: 'pet-lovers',
  justification:
    'A walk that runs longer than planned usually ends with a thirsty dog and no bowl in sight. These collapsible bowls flatten down to slip into a pocket or bag, then pop open when it is time for water or food. The non-slip base keeps them steady on pavement, and having two means one can stay in the car while the other goes along. They rinse clean quickly, so the walk does not turn into a cleanup job afterwards.',
  why_it_works:
    'For someone who takes their dog everywhere, this is the kind of gear that removes a small annoyance they already know well. It does not ask for a new routine or extra space in the car, and it works just as well on a day trip as on the block around the corner. The gesture reads as attention to the walks they take every week rather than a generic pet item.',
};

const SYSTEM_PROMPT = `You write original, grounded product copy for NoWorries (US/Canada gift recommendations).
Write in natural, plain English for shoppers buying a gift for someone else. No marketing hype, no translation from Spanish, no invented facts.
Return ONLY valid JSON: {"justification": "...", "why_it_works": "..."}`;

function buildPrompt({ productName, profileLabel, profileContext, useCase, featuresList, sourceText, angle, opening }) {
  const rules = [
    `1. "justification": 80-90 words (never fewer than 70 or more than 95). Open with ${opening}. Never start with "This", "These", "That", "Those" or the product name. Describe what the item actually is, one concrete detail from the source, and what changes in everyday use. Mention ${profileLabel} naturally.`,
    `2. "why_it_works": 60-68 words (never fewer than 55 or more than 72). A DIFFERENT angle (${angle}): why it suits ${profileLabel} and what the giver's attention means. Do not restate the justification or copy phrases from it.`,
    '3. Ground every concrete claim in the product name, Amazon description or feature bullets provided. Do not invent materials, sizes, quantities, benefits, brands or claims.',
    '4. NO numbers, prices, currency, measurements, percentages, product counts, rankings, stars, reviews or superlatives.',
    '5. NO exclamation marks, NO generic marketing clichés such as: ' + FORBIDDEN.slice(0, 12).join(', ') + '.',
    '6. NO unverifiable claims such as: ' + UNVERIFIABLE.slice(0, 10).join(', ') + '.',
    '7. Do not copy long phrases from the Amazon description; rewrite in your own words.',
    '8. Avoid repeating content words (especially words from the product name) more than twice per field.',
    '9. Write in English only. No Spanish, no other languages.',
  ].join('\n');

  return `PRODUCT TO DESCRIBE:
- Name: ${productName}
- Recipient / profile: ${profileLabel}${profileContext ? `\n- Profile context: ${profileContext}` : ''}
- Usage context: ${useCase || 'everyday use'}
- Amazon description: ${sourceText || 'Not provided; use only the product name and features below.'}
- Feature bullets: ${featuresList || 'Not provided.'}

TASK: Write two original English paragraphs following these rules:
${rules}

STYLE REFERENCE (different product and recipient; do NOT copy its wording or facts):
Product: ${STYLE_EXAMPLE.product}
Recipient: ${STYLE_EXAMPLE.profile}
"justification": ${STYLE_EXAMPLE.justification}
"why_it_works": ${STYLE_EXAMPLE.why_it_works}

Respond only with this JSON (no markdown):
{"justification": "...", "why_it_works": "..."}`;
}

// El validador devuelve mensajes en español para la CLI; al modelo EN se le pasa
// una traducción fiel para que corrija el borrador sin mezclar idiomas.
function englishProblem(issue) {
  return issue
    .replace(/tiene \d+ palabras \(objetivo (\d+)-(\d+); (add at least \d+ words|remove at least \d+ words)\)/, 'must be $1-$2 words: $3')
    .replace(/usa frases prohibidas:/, 'uses forbidden phrases:')
    .replace(/incluye afirmaciones no verificables:/, 'includes unverifiable claims:')
    .replace(/empieza con demostrativo; abre con una situación concreta/, 'starts with a demonstrative; open with a concrete everyday situation')
    .replace(/empieza con el nombre del producto/, 'starts with the product name; open with a concrete situation')
    .replace(/empieza con signo de exclamación/, 'starts with an exclamation mark')
    .replace(/contiene exclamaciones/, 'contains exclamation marks')
    .replace(/incluye cifras[^;]*/, 'contains numbers; do not mention prices, measurements, quantities or ratings')
    .replace(/incluye especificaciones técnicas/, 'contains technical specifications')
    .replace(/incluye precios/, 'contains prices')
    .replace(/repite "([^"]+)" (\d+) veces \(máx\. (\d+)\)/, 'repeats "$1" $2 times (max $3)')
    .replace(/los dos campos repiten la secuencia de 5 palabras "([^"]+)"/, 'both fields repeat the 5-word sequence "$1"')
    .replace(/copy literal de la fuente de Amazon: "([^"]+)"/, 'copies verbatim from the Amazon description: "$1"')
    .replace(/se repite la secuencia "([^"]+)" del ejemplo de estilo/, 'repeats the style example sequence "$1"')
    .replace(/el copy debe mencionar al destinatario\/perfil \(([^)]+)\) de forma natural/, 'the copy must naturally mention the recipient ($1)')
    .replace(/falta "([^"]+)"/, 'missing "$1"');
}

function validateEnglishCopy(raw, gift, profileId, sourceText) {
  let parsed;
  try {
    parsed = JSON.parse(String(raw).replace(/^```(?:json)?\s*|\s*```$/gi, '').trim());
  } catch {
    return { value: null, problems: ['the response is not valid JSON'] };
  }

  const draft = {
    ...gift,
    copy_source: 'manual', // se valida como si fuera copy publicado
    justification: normalize(parsed.justification),
    why_it_works: normalize(parsed.why_it_works),
  };

  const problems = checkEnglishGift(draft)
    .map((issue) => englishProblem(issue.replace(/^✗ [^:]+: /, '')));

  const mentions = PROFILE_MENTIONS[profileId] || [];
  if (mentions.length) {
    const combined = `${draft.justification} ${draft.why_it_works}`.toLowerCase();
    if (!mentions.some((term) => combined.includes(term))) {
      problems.push(`the copy must naturally mention the recipient (${mentions.slice(0, 3).join(', ')})`);
    }
  }

  const combined = `${draft.justification} ${draft.why_it_works}`;
  const fromExample = sharedSequence(combined, `${STYLE_EXAMPLE.justification} ${STYLE_EXAMPLE.why_it_works}`, 8);
  if (fromExample) problems.push(`repeats the style example sequence "${fromExample}"`);

  if (sourceText && wordCount(sourceText) > 8) {
    const fromSource = sharedSequence(combined, sourceText, 12);
    if (fromSource) problems.push(`copies verbatim from the Amazon description: "${fromSource}"`);
  }

  return {
    value: { justification: draft.justification, why_it_works: draft.why_it_works },
    problems,
  };
}

/**
 * Genera un borrador de copy EN validado con qwen3:4b.
 * Devuelve { justification, why_it_works } o null si el modelo no da un resultado válido.
 */
export async function generateEnglishCopyWithOllama(gift, options = {}) {
  const profileId = options.profile || gift.profileTags?.[0] || gift.classification?.primary_profile || '';
  const profile = ENGLISH_PROFILES[profileId] || null;
  const profileLabel = profile?.title || profileId || 'the recipient';
  const profileContext = profile?.introParagraphs?.[0] || '';
  const useCase = options.useCase || gift.classification?.use_contexts?.join(', ') || 'everyday use';
  const sourceText = normalize(options.sourceText || gift.amazon_description || '').slice(0, 3000);
  const features = Array.isArray(options.features) ? options.features : [];
  const featuresList = features.slice(0, 4).join(' | ');

  // Variación estable por ASIN: mismo producto, mismo enfoque y misma apertura.
  const seed = Array.from(String(gift.asin || gift.id || ''))
    .reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 7);
  const angles = [
    'practical use: what small annoyance it removes and how it fits an existing routine.',
    'personal detail: how it shows attention to the recipient\'s habits or interests.',
    'everyday longevity: how it keeps earning its place after the first week.',
    'surprise and ease: what the recipient discovers and how little effort it takes to give.',
  ];
  const openings = [
    'a concrete everyday situation the recipient already knows',
    'a specific feature of the product and what it allows',
    'the exact moment the recipient would first use it',
    'a habit or interest that fits this profile',
  ];
  const angle = angles[seed % angles.length];
  const opening = openings[Math.floor(seed / 4) % openings.length];

  return generateValidated(
    gift,
    'copy-en',
    [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: buildPrompt({
          productName: gift.product_name,
          profileLabel,
          profileContext,
          useCase,
          featuresList,
          sourceText,
          angle,
          opening,
        }),
      },
    ],
    (raw) => validateEnglishCopy(raw, gift, profileId, sourceText),
    (attempt) =>
      attempt === 1
        ? 'The draft was rejected for these reasons:\n'
        : 'DISREGARD your previous JSON completely and write a brand-new, LONGER draft. ' +
          'Use 4-5 sentences in "justification" (80-90 words) and 3-4 sentences in "why_it_works" (60-68 words). ' +
          'Expand with concrete details already present in the product description and its everyday use; ' +
          'do not invent features. Count the words before answering. Fix these exact problems:\n',
    5,
  );
}

// Reexportado para que el tooling informe del modelo exacto sin duplicar config.
export { OLLAMA_MODEL };
