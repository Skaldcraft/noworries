import { AMAZON_CONFIG } from '@/config';
import { enrichGiftClassification } from '@/lib/giftClassification';
import baseGifts from '@/data/gifts.json';

function normalizeBaseGift(gift) {
  const tag = gift.tag || AMAZON_CONFIG.PARTNER_TAG;
  const marketplace = gift.marketplace || AMAZON_CONFIG.MARKETPLACE;

  return {
    ...gift,
    tag,
    marketplace,
    affiliate_url_format: `https://${marketplace}/dp/${gift.asin}/?tag=${tag}`,
  };
}

const allGifts = Array.isArray(baseGifts) ? baseGifts : [];
let giftsPromise = null;

export async function getGiftDetailByAsin(asin) {
  const match = allGifts.find((gift) => gift.asin === asin || gift.id === asin);

  if (!match) return null;

  return {
    ...match,
    searchable_text: undefined,
  };
}

export async function getMarketGifts() {
  if (giftsPromise) return giftsPromise;

  giftsPromise = Promise.resolve(
    allGifts.map((gift) => enrichGiftClassification(normalizeBaseGift(gift)))
  );

  return giftsPromise;
}