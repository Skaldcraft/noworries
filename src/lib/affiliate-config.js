// Associate tags are deliberately empty for the English launch phase.
// Paste the real US/CA tags into VITE_US_AFFILIATE_TAG / VITE_CA_AFFILIATE_TAG
// (or edit the values below) when the accounts are approved. Until then we
// generate plain (non-affiliate) product URLs, not tagged affiliate URLs.
//
// Kept free of aliases and React so the Node SSR server can import it too.

const browserEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
const nodeEnv = globalThis.process?.env || {};

const usTagFromVite = browserEnv.VITE_US_AFFILIATE_TAG || '';
const caTagFromVite = browserEnv.VITE_CA_AFFILIATE_TAG || '';

export const AFFILIATE_TAGS = {
  es: 'skaldcraft-21',
  us: usTagFromVite || nodeEnv.VITE_US_AFFILIATE_TAG || '',
  ca: caTagFromVite || nodeEnv.VITE_CA_AFFILIATE_TAG || '',
};

export function getAffiliateTag(market = 'es') {
  return AFFILIATE_TAGS[market] || '';
}

export function hasAffiliateTag(market = 'es') {
  return Boolean(getAffiliateTag(market));
}
