import { AMAZON_CONFIG } from '@/config';
import { enrichGiftClassification } from '@/lib/giftClassification';
import baseGifts from '@/data/gifts.json';
import { ENGLISH_GIFTS } from '@/data/english-market-gifts.js';
import { ENGLISH_PROFILES } from '@/data/english-site-content.js';
import { isPublished } from '@/lib/linkCheck';
import { isGiftVisibleInSeason } from '@/lib/seasonal-gifts';

export function buildAffiliateUrl(asin, marketplace = AMAZON_CONFIG.MARKETPLACE, tag = AMAZON_CONFIG.PARTNER_TAG) {
  if (!asin || !marketplace) return null;
  const base = `https://${marketplace}/dp/${asin}/`;
  // Tag is optional: when present we emit an affiliate link; when absent we emit a
  // plain product URL (used before affiliate accounts are approved).
  if (!tag) return base;
  return `${base}?tag=${tag}`;
}

function normalizeBaseGift(gift) {
  const tag = gift.tag || AMAZON_CONFIG.PARTNER_TAG;
  const marketplace = gift.marketplace || AMAZON_CONFIG.MARKETPLACE;
  const englishProfile = isEnglishSite
    ? ENGLISH_PROFILES[gift?.profileTags?.[0] || gift?.classification?.primary_profile]
    : null;

  return {
    ...gift,
    tag,
    marketplace,
    // On the English site, keep one consistent icon per profile and expose the
    // internal profile URL so cards never need to guess it from Spanish slugs.
    ...(englishProfile ? {
      profileLabel: englishProfile.title,
      emoji: englishProfile.emoji || gift.emoji,
      profilePath: englishProfile.canonicalPath,
    } : {}),
    affiliate_url_format: buildAffiliateUrl(gift.asin, marketplace, tag),
  };
}

const isEnglishSite = AMAZON_CONFIG.SITE_VARIANT === 'en';
// Los enlaces marcados gone/changed se ocultan de la web y de la ficha de producto.
const allGifts = (isEnglishSite ? ENGLISH_GIFTS : (Array.isArray(baseGifts) ? baseGifts : []))
  .filter(isPublished)
  .filter((gift) => isGiftVisibleInSeason(gift));
let giftsPromise = null;

export async function getGiftDetailByAsin(asin) {
  const match = allGifts.find((gift) => gift.asin === asin || gift.id === asin);

  if (!match) return null;

  return { ...match };
}

export async function getMarketGifts() {
  if (giftsPromise) return giftsPromise;

  giftsPromise = Promise.resolve(
    allGifts.map((gift) => enrichGiftClassification(normalizeBaseGift(gift)))
  );

  return giftsPromise;
}
