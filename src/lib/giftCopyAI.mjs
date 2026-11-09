// Versión con IA (Ollama) de las funciones de giftCopy.js.
// SOLO para scripts de Node (tools/). La web importa giftCopy.js (plantillas, síncrono y apto
// para el navegador) y nunca este archivo, así el generador no entra en el bundle de Vite.

import { generateCopyWithOllama } from './ollama-client.mjs';
import { buildTemplateCopy, finalizeGiftCopy, getCopyInputs } from './giftCopy.js';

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

/**
 * Genera copy + metadatos SEO con IA.
 * Devuelve { justification, whyItWorks, focus, seo, source } o null si la IA no da un resultado válido.
 *   options.withSeo           true (por defecto) para generar también los metadatos SEO
 *   options.templateFallback  true para usar plantillas si la IA falla (por defecto, null)
 */
export async function generateGiftContent(gift, { withSeo = true, templateFallback = false } = {}) {
  const { focus, profileId, useCase, features, sourceText } = getCopyInputs(gift);

  // Se pasa el id del perfil (no su texto) para que el cliente cargue el contexto de profiles.js.
  const ai = await generateCopyWithOllama(gift, profileId, useCase, features, {
    sourceText: sourceText || catalogContext(gift),
    seo: withSeo,
  });

  if (ai?.justification && ai?.why_it_works) {
    return { justification: ai.justification, whyItWorks: ai.why_it_works, focus, seo: ai.seo ?? null, source: 'ai' };
  }

  if (!templateFallback) return null;
  return { ...buildTemplateCopy(gift, focus), seo: null, source: 'template' };
}

// Mismos nombres que giftCopy.js, pero asíncronos (hay que usar `await`) y con plantillas como respaldo.
// No generan SEO: quien lo necesite debe usar generateGiftContent.
export async function rewriteGiftCopy(gift, options = {}) {
  const content = await generateGiftContent(gift, { withSeo: false, templateFallback: true, ...options });
  return { ...gift, justification: content.justification, why_it_works: content.whyItWorks };
}

export async function enrichGiftCopy(gift, forceRewrite = false, options = {}) {
  const content = await generateGiftContent(gift, { withSeo: false, templateFallback: true, ...options });
  return finalizeGiftCopy(gift, content);
}
