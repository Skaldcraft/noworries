// Reglas editoriales del copy español (NoWorries ES). Módulo puro, sin imports:
// lo comparten generación Ollama, plantillas, borradores, títulos y validación.
// Equivalente a src/lib/english-copy-rules.mjs para el catálogo ES.

export const FORBIDDEN_PHRASES = [
  'ideal para', 'ideal para regalar', 'regalo ideal', 'regalo perfecto',
  'perfecto para', 'imprescindible', 'indispensable', 'increíble',
  'sin complicaciones', 'perfectamente', 'encaja bien', 'encaja porque',
  'se siente bien elegido', 'propuesta útil', 'suma confianza',
  'te encantará', 'no podrás', 'no te arrepentirás', 'sin duda',
  'muy útil', 'muy práctico', 'para cualquier persona',
  'se adapta a cualquier estilo', 'soluciones inteligentes',
  'mejor experiencia', 'relación calidad-precio', 'uso prolongado',
  'detalles pensados para', 'excelente compra', 'gran opción',
  'compra inteligente', 'fácil de usar', 'es una buena elección',
  'lo que funciona aquí es que', 'porque encaja con tu estilo de vida',
];

// Subconjunto que se muestra al modelo y se exige en la salida de Ollama.
// El resto de FORBIDDEN_PHRASES se aplica en validaciones y títulos.
export const GENERATION_FORBIDDEN_PHRASES = [
  'ideal para', 'regalo ideal', 'regalo perfecto', 'imprescindible',
  'indispensable', 'increíble', 'sin complicaciones', 'perfectamente',
  'encaja bien', 'propuesta útil', 'suma confianza', 'te encantará',
  'no podrás',
];

export const UNVERIFIABLE_CLAIMS = [
  'el mejor', 'la mejor', 'los mejores', 'las mejores', 'número 1', 'nº 1',
  'garantiz', '100%', '100 %', 'clínicamente', 'milagro',
  '€', 'euros', 'estrellas', 'valoraciones', 'reseñas',
];

export const GENERIC_COPY_PATTERNS = [
  /encaja bien/i,
  /porque encaja/i,
  /se siente bien elegido/i,
  /calidad-precio/i,
  /uso prolongado/i,
  /ideal para cualquier persona/i,
  /sin complicaciones/i,
  /perfecto para/i,
  /excelente compra/i,
  /gran opción/i,
  // Patrones de plantillas genéricas antiguas (DEFAULT_FACTS)
  /tiene una propuesta útil/i,
  /propuesta útil y muy clara/i,
  /suma confianza por su reputación/i,
  /experiencia de uso es más cómoda/i,
  /sin caer en el gasto innecesario/i,
  /no hace falta más que/i,
];

export const TECHNICAL_SPEC_PATTERN = /\d+\s*(cm|mm|kg|g|ml|l|piezas|pcs)/i;

export const normalizeCopy = (text = '') =>
  String(text).replace(/\s+/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim();

/**
 * Devuelve los problemas de un texto de copy ES.
 * Opciones:
 *   productName: rechaza que el título completo se repita literalmente.
 *   minLength: longitud mínima (40 por defecto; 100 en borradores).
 *   phrases: lista de frases prohibidas (FORBIDDEN_PHRASES por defecto).
 *   maxCommas: opcional, rechaza estilo catálogo/Amazon.
 */
export function validateSpanishCopy(text = '', {
  productName = '',
  minLength = 40,
  phrases = FORBIDDEN_PHRASES,
  maxCommas = Infinity,
} = {}) {
  const normalized = normalizeCopy(text);
  const lower = normalized.toLowerCase();
  const issues = [];

  if (!normalized || normalized.length < minLength) issues.push('copy demasiado corto');

  if (productName) {
    const titleNorm = normalizeCopy(productName).toLowerCase();
    if (titleNorm.length > 20 && lower.includes(titleNorm)) {
      issues.push('título repetido literalmente en copy');
    }
  }

  for (const phrase of phrases) {
    if (lower.includes(phrase)) issues.push(`frase prohibida: "${phrase}"`);
  }
  for (const pattern of GENERIC_COPY_PATTERNS) {
    if (pattern.test(normalized)) issues.push(`copy genérico: ${pattern}`);
  }
  if (TECHNICAL_SPEC_PATTERN.test(normalized)) issues.push('demasiada especificación técnica');
  if (normalized.split(',').length > maxCommas) issues.push('estilo catálogo o amazon');

  return issues;
}

/** Valida los dos campos publicables de un regalo ES. */
export function checkSpanishGiftCopy(gift, options = {}) {
  const productName = options.productName ?? gift?.product_name ?? '';
  return [
    ...validateSpanishCopy(gift?.justification, { ...options, productName }).map((i) => `justification: ${i}`),
    ...validateSpanishCopy(gift?.why_it_works, { ...options, productName }).map((i) => `why_it_works: ${i}`),
  ];
}
