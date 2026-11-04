import { AMAZON_CONFIG } from '@/config';
import { enrichGiftClassification } from '@/lib/giftClassification';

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

let giftsPromise = null;
let detailGiftsPromise = null;

export async function getGiftDetailByAsin(asin) {
  if (!detailGiftsPromise) {
    detailGiftsPromise = import('@/data/gifts-detail.json').then(({ default: detailGifts }) => detailGifts);
  }

  const detailGifts = await detailGiftsPromise;
  const match = detailGifts.find((gift) => gift.asin === asin || gift.id === asin);

  if (!match) return null;

  return {
    ...match,
    searchable_text: undefined,
  };
}

export async function getMarketGifts() {
  if (giftsPromise) return giftsPromise;

  giftsPromise = (async () => {
    const { default: baseGifts } = await import('@/data/gifts-light.json');
    return baseGifts.map((gift) => enrichGiftClassification(normalizeBaseGift(gift)));
  })();

  return giftsPromise;
}
