import { enrichGiftCopy } from './giftCopy.js';

function normalizeSentenceSpacing(text = '') {
  return String(text)
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();
}

function capitalize(text = '') {
  const value = String(text).trim();
  if (!value) return '';
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export function buildGuideCard(entry = {}) {
  const title = String(entry.title || '').trim();
  const asin = String(entry.asin || '').trim();
  const image = String(entry.image || entry.image_url || '').trim();
  const context = String(entry.context || '').trim();
  const amazon_url = String(entry.amazon_url || '').trim() || (asin ? `https://amazon.es/dp/${asin}/?tag=skaldcraft-21` : '');

  let html = String(entry.html || '').trim();
  if (!html) {
    const syntheticGift = {
      id: entry.id || `guide-${asin || slugify(title)}`,
      product_name: title,
      recipient: context || 'guia editorial',
      price_range: entry.priceRange || '35-70',
      tier: entry.tier || '',
      amazon_description: entry.amazonDescription || entry.amazon_description || '',
    };
    const enriched = enrichGiftCopy(syntheticGift);
    const contextLead = context ? `${capitalize(context)}. ` : '';
    html = normalizeSentenceSpacing(contextLead + enriched.justification);
  }

  return {
    title,
    html,
    amazon_url,
    image_url: image,
  };
}

export function buildGuideCards(entries = []) {
  return (Array.isArray(entries) ? entries : []).map((entry) => buildGuideCard(entry));
}

export { slugify };