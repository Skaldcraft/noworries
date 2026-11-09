// Metadatos SEO por regalo (src/data/gift-seo.json), generados por tools/rewrite-gifts-copy.js.
// Se cargan bajo demanda, en un chunk aparte, para no engordar el bundle principal.
let seoPromise = null;

export function getGiftSeoByAsin(asin) {
  seoPromise ??= import('@/data/gift-seo.json')
    .then((module) => module.default ?? {})
    .catch(() => ({}));

  return seoPromise.then((all) => (asin && all[asin]) || null);
}
