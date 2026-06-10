import { AMAZON_CONFIG } from '@/config';
import { enrichGiftCopy } from '@/lib/giftCopy';
import { enrichGiftClassification } from '@/lib/giftClassification';

function getEnrichedGifts(baseGifts) {
  return baseGifts.map(gift => {
    const tag = gift.tag || AMAZON_CONFIG.PARTNER_TAG;
    const marketplace = gift.marketplace || AMAZON_CONFIG.MARKETPLACE;
    return enrichGiftClassification(enrichGiftCopy({
      ...gift,
      tag,
      marketplace,
      affiliate_url_format: `https://${marketplace}/dp/${gift.asin}/?tag=${tag}`,
    }));
  });
}

let giftsPromise = null;

export async function getMarketGifts() {
  if (giftsPromise) return giftsPromise;
  giftsPromise = (async () => {
    const { default: baseGifts } = await import('@/data/gifts.json');
    return getEnrichedGifts(baseGifts);
  })();
  return giftsPromise;
}
