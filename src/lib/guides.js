/**
 * Guías temáticas (eventos, temporadas, permanentes): modelo de datos y lógica pura.
 * Sin React ni alias '@/': lo usan la web, los tests y tools/validate-data.mjs.
 *
 * Una guía es un archivo JSON en src/data/guides/<slug>.json:
 *
 *   {
 *     "slug": "regalos-contra-el-calor",
 *     "kind": "season",                // event | season | evergreen
 *     "status": "archived",            // draft | published | archived
 *     "window": { "from": "2027-06-01", "to": "2027-09-15" },   // opcional
 *     "card":  { "tag": "TEMPORADA · VERANO", "emoji": "🌞", "title": "...", "desc": "...", "bg": "#c91606", "text": "#FFFFFF" },
 *     "seo":   { "title": "... {count} ideas", "description": "≤155 caracteres", "keywords": "...", "socialImage": "/images/x.webp" },
 *     "hero":  { "tagline": "...", "title": "...", "introHtml": "..." },
 *     "sections": [
 *       { "id": "...", "type": "products", "layout": "grid" | "featured", "label": "...", "title": "...",
 *         "introHtml": "...", "items": [ { "id": "<id del catálogo o de guide-gifts>", "note": "...",
 *                                           "badge": "...", "bestFor": "...", "notFor": "...", "context": "..." } ] },
 *       { "id": "...", "type": "cards" | "text" | "criterio" | "faq", ... }
 *     ]
 *   }
 *
 * Los productos viven en el catálogo (gifts.json). La guía solo guarda ids y el texto propio de cada producto
 * en esa guía. Solo los que no deben estar en el catálogo (p. ej. por encima de 150 €) van a
 * src/data/guide-gifts.json. Una entrada con "pending_catalog": true es transitoria: está pendiente de
 * pasar al catálogo (npm run profile:add) y de cambiar su id en la guía.
 */

const MAX_META_DESCRIPTION = 155;
const MAX_META_TITLE = 65;

export const GUIDE_STATUSES = ['draft', 'published', 'archived'];
export const GUIDE_KINDS = ['event', 'season', 'evergreen'];
export const SECTION_TYPES = ['products', 'cards', 'text', 'criterio', 'faq'];

// ---------------------------------------------------------------------------
// Texto
// ---------------------------------------------------------------------------

/** Quita etiquetas HTML, entidades básicas y restos de Markdown. */
export function stripMarkup(text = '') {
  return String(text ?? '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\*{2,}/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Recorta en límite de palabra, sin dejar conectores ni puntuación colgando. */
export function truncateAtWord(text = '', max = MAX_META_DESCRIPTION) {
  const value = String(text).trim();
  if (value.length <= max) return value;

  const cut = value.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  const base = (lastSpace > 0 ? cut.slice(0, lastSpace) : cut)
    .replace(/[\s,;:.\-–—]+$/g, '')
    .replace(/\s+(?:y|e|o|u|de|del|la|el|los|las|un|una|que|con|para|por|en|a)$/i, '');
  return `${base}…`;
}

/** Hasta dos frases: nota de respaldo cuando una guía no tiene texto propio para el producto. */
export function fallbackNote(gift, sentences = 2) {
  const text = String(gift?.justification || '').trim();
  if (!text) return '';
  return text.split(/(?<=[.!?])\s+/).slice(0, sentences).join(' ');
}

// ---------------------------------------------------------------------------
// Enlaces de afiliado (única forma de construirlos)
// ---------------------------------------------------------------------------

function withAffiliateTag(url, tag) {
  try {
    const parsed = new URL(url);
    if (/(^|\.)amazon\./i.test(parsed.hostname) && !parsed.searchParams.has('tag')) parsed.searchParams.set('tag', tag);
    return parsed.toString();
  } catch {
    return url;
  }
}

export function affiliateUrl(gift, { marketplace = 'www.amazon.es', tag = 'skaldcraft-21' } = {}) {
  if (gift?.asin) return `https://${gift.marketplace || marketplace}/dp/${gift.asin}/?tag=${gift.tag || tag}`;
  if (gift?.amazon_url) return withAffiliateTag(gift.amazon_url, tag);
  return '';
}

// ---------------------------------------------------------------------------
// Definición de la guía (valores por defecto y derivados)
// ---------------------------------------------------------------------------

export function productItems(guide) {
  return (guide?.sections || []).filter((section) => section.type === 'products').flatMap((section) => section.items || []);
}

/** Número de productos distintos de la guía (para "{count}" en títulos y descripciones). */
export function countGuideProducts(guide) {
  return new Set(productItems(guide).map((item) => item.id)).size;
}

export function isGuideLive(guide, now = new Date()) {
  if (guide?.status !== 'published') return false;
  const { from, to } = guide.window || {};
  const time = now.getTime();
  if (from && time < new Date(`${from}T00:00:00`).getTime()) return false;
  if (to && time > new Date(`${to}T23:59:59`).getTime()) return false;
  return true;
}

/**
 * Completa lo derivable: og/twitter, esquema de colección, navegación del hero y "{count}".
 * Los campos que la guía defina a mano tienen prioridad.
 */
export function defineGuide(raw = {}) {
  const count = countGuideProducts(raw);
  const fill = (value) => String(value ?? '').replace(/\{count\}/g, String(count));

  const seo = raw.seo || {};
  const title = fill(seo.title);
  const description = truncateAtWord(stripMarkup(fill(seo.description)));
  const sections = raw.sections || [];

  return {
    ...raw,
    status: raw.status || 'draft',
    seo: {
      ...seo,
      title,
      description,
      ogTitle: fill(seo.ogTitle) || title,
      ogDescription: truncateAtWord(stripMarkup(fill(seo.ogDescription))) || description,
      twitterTitle: fill(seo.twitterTitle) || fill(seo.ogTitle) || title,
      twitterDescription: truncateAtWord(stripMarkup(fill(seo.twitterDescription))) || description,
      socialImagePath: seo.socialImage || seo.socialImagePath || undefined,
    },
    collectionSchema: raw.collectionSchema || {
      name: title,
      description,
      about: [{ '@type': 'Thing', name: title }],
    },
    hero: {
      ...raw.hero,
      anchorLinks: raw.hero?.anchorLinks
        || sections
          .filter((section) => section.nav !== false && !['criterio', 'faq'].includes(section.type) && (section.navLabel || section.label || section.title))
          .map((section) => ({ href: `#${section.id}`, label: section.navLabel || section.label || section.title })),
    },
  };
}

// ---------------------------------------------------------------------------
// Resolución: de ids a tarjetas listas para pintar
// ---------------------------------------------------------------------------

/**
 * Sustituye los ids de cada sección `products` por tarjetas con imagen, enlace y texto.
 * Los ids que no existen se devuelven en `missing` y no rompen la página.
 */
export function resolveGuide(guide, { catalog = [], guideGifts = [], config } = {}) {
  const byId = new Map([...guideGifts, ...catalog].map((gift) => [gift.id, gift]));
  const missing = [];

  const sections = (guide.sections || []).map((section) => {
    if (section.type !== 'products') return section;

    const cards = [];
    for (const item of section.items || []) {
      const gift = byId.get(item.id);
      if (!gift) {
        missing.push(item.id);
        continue;
      }
      cards.push({
        id: item.id,
        title: item.title || gift.product_name,
        image_url: gift.image,
        amazon_url: affiliateUrl(gift, config),
        note: item.note || fallbackNote(gift),
        badge: item.badge,
        bestFor: item.bestFor,
        notFor: item.notFor,
        source: catalog.some((candidate) => candidate.id === item.id) ? 'catalog' : 'guide',
      });
    }
    return { ...section, cards };
  });

  return { ...guide, sections, missing };
}

// ---------------------------------------------------------------------------
// Validación (la usa tools/validate-data.mjs)
// ---------------------------------------------------------------------------

const PLACEHOLDER_IMAGE = /placeholder/i;

/** @returns {{ errors: string[], warnings: string[] }} */
export function guideProblems(raw, { knownIds = new Set(), guideOnlyIds = new Set(), fileSlug } = {}) {
  const errors = [];
  const warnings = [];
  const label = raw?.slug || fileSlug || '(sin slug)';

  if (!raw?.slug) errors.push(`${label}: falta "slug"`);
  if (fileSlug && raw?.slug && raw.slug !== fileSlug) errors.push(`${label}: el slug no coincide con el nombre del archivo (${fileSlug})`);
  if (!GUIDE_STATUSES.includes(raw?.status)) errors.push(`${label}: "status" debe ser ${GUIDE_STATUSES.join(' | ')}`);
  if (raw?.kind && !GUIDE_KINDS.includes(raw.kind)) errors.push(`${label}: "kind" debe ser ${GUIDE_KINDS.join(' | ')}`);
  if (!raw?.seo?.title) errors.push(`${label}: falta "seo.title"`);
  if (!raw?.seo?.description) errors.push(`${label}: falta "seo.description"`);
  if (!raw?.hero?.title) errors.push(`${label}: falta "hero.title"`);
  if (!Array.isArray(raw?.sections) || !raw.sections.length) {
    errors.push(`${label}: "sections" vacío`);
    return { errors, warnings };
  }

  const sectionIds = new Set();
  for (const section of raw.sections) {
    if (!section.id) errors.push(`${label}: hay una sección sin "id"`);
    else if (sectionIds.has(section.id)) errors.push(`${label}: id de sección repetido: ${section.id}`);
    sectionIds.add(section.id);
    if (!SECTION_TYPES.includes(section.type)) errors.push(`${label}/${section.id}: "type" debe ser ${SECTION_TYPES.join(' | ')}`);
  }

  const seen = new Set();
  for (const section of raw.sections.filter((item) => item.type === 'products')) {
    for (const item of section.items || []) {
      if (!knownIds.has(item.id)) errors.push(`${label}/${section.id}: producto inexistente: ${item.id}`);
      if (seen.has(item.id)) errors.push(`${label}: producto repetido en la guía: ${item.id}`);
      seen.add(item.id);
    }
  }

  const defined = defineGuide(raw);
  const rawDescription = String(raw.seo?.description || '');
  const rawTitle = String(raw.seo?.title || '');
  if (stripMarkup(rawDescription.replace(/\{count\}/g, '99')).length > MAX_META_DESCRIPTION) warnings.push(`${label}: "seo.description" supera ${MAX_META_DESCRIPTION} caracteres (se recortará a "${defined.seo.description}")`);
  if (/\*{2,}|<[^>]+>/.test(rawDescription)) warnings.push(`${label}: "seo.description" lleva Markdown o HTML`);
  if (rawTitle.replace(/\{count\}/g, '99').length > MAX_META_TITLE) warnings.push(`${label}: "seo.title" supera ${MAX_META_TITLE} caracteres`);
  if (/\b\d{2,3}\s+(ideas|regalos|productos)\b/i.test(`${rawTitle} ${rawDescription}`)) warnings.push(`${label}: recuento escrito a mano; usa {count} (la guía tiene ${countGuideProducts(raw)} productos)`);
  if (!raw.seo?.socialImage) warnings.push(`${label}: sin "seo.socialImage"`);
  else if (PLACEHOLDER_IMAGE.test(raw.seo.socialImage)) warnings.push(`${label}: "seo.socialImage" es un placeholder`);

  const withoutNote = productItems(raw).filter((item) => guideOnlyIds.has(item.id) && !item.note);
  if (withoutNote.length) warnings.push(`${label}: ${withoutNote.length} productos propios de guías sin "note" (lo generará Ollama)`);

  if (raw.status === 'published' && raw.window?.to && new Date(`${raw.window.to}T23:59:59`) < new Date()) {
    warnings.push(`${label}: publicada con la ventana ya terminada (${raw.window.to})`);
  }

  return { errors, warnings };
}
