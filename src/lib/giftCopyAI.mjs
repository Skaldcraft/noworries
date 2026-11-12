// Versión con IA (Ollama) de las funciones de giftCopy.js.
// SOLO para scripts de Node (tools/). La web importa giftCopy.js (plantillas, síncrono y apto
// para el navegador) y nunca este archivo, así el generador no entra en el bundle de Vite.
//
// Prioridad del copy: IA > plantilla. La plantilla (giftCopy.js) solo se usa como respaldo y
// respeta el copy protegido (`copy_source: 'ai' | 'manual'`). Por eso aquí nunca se reimplementa
// esa lógica: se delega en `rewriteGiftCopy` / `enrichGiftCopy` de giftCopy.js.

import { generateCopyWithOllama } from './ollama-client.mjs';
import {
  enrichGiftCopy as enrichGiftCopyWithTemplate,
  rewriteGiftCopy as rewriteGiftCopyWithTemplate,
} from './giftCopy.js';
import { getProfileIdFromGiftId } from './profiles.js';

const PLACEHOLDER_RE = /descripci[oó]n de prueba|validar classification|lorem ipsum|placeholder|example/i;

// La mayoría de regalos no tiene descripción de Amazon. Se usa entonces lo que el catálogo ya sabe
// del producto, para que el modelo no tenga que adivinar.
function catalogContext(gift) {
  const parts = [];
  const classification = gift?.classification || {};
  if (classification.gift_type) parts.push(`Tipo de regalo: ${classification.gift_type}.`);
  if (Array.isArray(classification.use_contexts) && classification.use_contexts.length) {
    parts.push(`Contextos de uso: ${classification.use_contexts.join(', ')}.`);
  }
  if (Array.isArray(gift?.searchTerms) && gift.searchTerms.length) {
    parts.push(`Términos relacionados: ${gift.searchTerms.join(', ')}.`);
  }
  return parts.join(' ');
}

// Descripción de Amazon o artículo ya publicado, sin notas entre corchetes ni URLs.
function sourceTextOf(gift) {
  const raw = String(gift?.amazon_description || gift?.descriptionShort || gift?.description || '');
  if (!raw || PLACEHOLDER_RE.test(raw)) return '';

  return raw
    .replace(/\[[^\]]*\]|【[^】]*】/g, ' ')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Frases con datos concretos de la descripción. giftCopy.js tiene su propia versión, pero es
// privada (solo la usa la plantilla); aquí se extraen las señales que espera el prompt de Ollama.
function descriptionFeatures(gift) {
  const raw = String(gift?.amazon_description || gift?.descriptionShort || gift?.description || '');
  if (!raw || PLACEHOLDER_RE.test(raw)) return [];

  return raw
    .replace(/\[[^\]]*\]|【[^】]*】/g, '')
    .replace(/https?:\/\/\S+/g, '')
    .split(/[.;\n]+/)
    .map((sentence) => sentence.replace(/\s+/g, ' ').trim().replace(/^[-•*\s]+/, ''))
    .filter((sentence) => sentence.length > 18)
    .slice(0, 4)
    .map((sentence) => sentence.charAt(0).toUpperCase() + sentence.slice(1));
}

// El cliente de Ollama resuelve el contexto editorial a partir del id de profiles.js; si el id
// del regalo no lo identifica, se le pasa el destinatario para que intente mapearlo por etiqueta.
function profileOf(gift) {
  return getProfileIdFromGiftId(gift?.id) || gift?.recipient || '';
}

// Contextos ya curados en el catálogo (p. ej. 'uso_diario' -> 'uso diario'). Si no hay, se deja
// vacío y el cliente usa el contexto del perfil o un genérico.
function useCaseOf(gift) {
  const contexts = gift?.classification?.use_contexts;
  if (!Array.isArray(contexts) || !contexts.length) return '';

  return contexts
    .map((context) => String(context).replace(/_/g, ' ').trim())
    .filter(Boolean)
    .join(', ');
}

// tools/enrich-copy.mjs sigue pasando el forzado como booleano posicional; giftCopy.js usa objetos.
function normalizeOptions(forceOrOptions = false, options = {}) {
  const isObject = forceOrOptions !== null && typeof forceOrOptions === 'object';
  return { ...(isObject ? forceOrOptions : { force: Boolean(forceOrOptions) }), ...options };
}

/**
 * Genera copy + metadatos SEO con IA.
 * Devuelve { justification, whyItWorks, copySource, seo, source } o null si la IA no da un resultado válido.
 *   options.withSeo           true (por defecto) para generar también los metadatos SEO
 *   options.templateFallback  true para usar la plantilla de giftCopy.js si la IA falla (por defecto, false)
 *   options.force             true para que la plantilla ignore el copy protegido al usarse como respaldo
 * `copySource` es el valor que debe guardarse en `gift.copy_source` ('ai', 'template' o el que ya tuviera).
 */
export async function generateGiftContent(gift, { withSeo = true, templateFallback = false, force = false } = {}) {
  const sourceText = sourceTextOf(gift);

  // Se pasa el id del perfil (no su texto) para que el cliente cargue el contexto de profiles.js.
  const ai = await generateCopyWithOllama(gift, profileOf(gift), useCaseOf(gift), descriptionFeatures(gift), {
    sourceText: sourceText || catalogContext(gift),
    seo: withSeo,
  });

  if (ai?.justification && ai?.why_it_works) {
    return {
      justification: ai.justification,
      whyItWorks: ai.why_it_works,
      copySource: 'ai',
      seo: ai.seo ?? null,
      source: 'ai',
    };
  }

  if (!templateFallback) return null;

  // La plantilla respeta el copy de IA o manual; solo `force` lo sustituye.
  const fallback = rewriteGiftCopyWithTemplate(gift, { force });

  return {
    justification: fallback.justification,
    whyItWorks: fallback.why_it_works,
    copySource: fallback.copy_source,
    seo: null,
    source: fallback.copy_source === 'template' ? 'template' : 'existing',
  };
}

// Mismos nombres que giftCopy.js, pero asíncronos (hay que usar `await`) y con la IA por delante.
// No generan SEO: quien lo necesite debe usar generateGiftContent.
export async function rewriteGiftCopy(gift, options = {}) {
  const content = await generateGiftContent(gift, { withSeo: false, templateFallback: true, ...options });
  if (!content) return gift;

  return {
    ...gift,
    justification: content.justification,
    why_it_works: content.whyItWorks,
    ...(content.copySource ? { copy_source: content.copySource } : {}),
  };
}

export async function enrichGiftCopy(gift, forceOrOptions = false, options = {}) {
  const opts = normalizeOptions(forceOrOptions, options);
  const content = await generateGiftContent(gift, { withSeo: false, templateFallback: true, ...opts });
  if (!content) return gift;

  // Se quita searchable_text para que giftCopy.js lo recalcule con el copy definitivo: su
  // enrichGiftCopy solo lo rellena cuando falta y, al estar el copy marcado como 'ai', lo conserva.
  const { searchable_text: _previousSearchableText, ...withoutSearchableText } = {
    ...gift,
    justification: content.justification,
    why_it_works: content.whyItWorks,
    copy_source: content.copySource ?? gift.copy_source,
  };

  return enrichGiftCopyWithTemplate(withoutSearchableText);
}
