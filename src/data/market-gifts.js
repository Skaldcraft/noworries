import { AMAZON_CONFIG } from '@/config';
import { enrichGiftClassification } from '@/lib/giftClassification';
import baseGifts from '@/data/gifts.json';
import { ENGLISH_GIFTS } from '@/data/english-market-gifts.js';
import { ENGLISH_PROFILES } from '@/data/english-site-content.js';

export function buildAffiliateUrl(asin, marketplace = AMAZON_CONFIG.MARKETPLACE, tag = AMAZON_CONFIG.PARTNER_TAG) {
  // No tag means no link at all — never ship a placeholder or borrowed tag.
  if (!asin || !marketplace || !tag) return null;
  return `https://${marketplace}/dp/${asin}/?tag=${tag}`;
}

function normalizeBaseGift(gift) {
  const tag = gift.tag || AMAZON_CONFIG.PARTNER_TAG;
  const marketplace = gift.marketplace || AMAZON_CONFIG.MARKETPLACE;
  const englishProfile = isEnglishSite()
    ? ENGLISH_PROFILES[gift?.profileTags?.[0] || gift?.classification?.primary_profile]
    : null;

  return {
    ...gift,
    tag,
    marketplace,
    ...(englishProfile ? { profileLabel: englishProfile.title, emoji: gift.emoji || englishProfile.emoji } : {}),
    affiliate_url_format: buildAffiliateUrl(gift.asin, marketplace, tag),
  };
}

const isEnglishSite = AMAZON_CONFIG.SITE_VARIANT === 'en';
const allGifts = isEnglishSite ? ENGLISH_GIFTS : (Array.isArray(baseGifts) ? baseGifts : []);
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
