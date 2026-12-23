// Phase 1 English catalog for US/Canada.
// This selection is curated for the English audience; it is not inherited from
// the Spanish catalog. The source of truth is english-gifts.json so the same
// tooling can add, draft, review and validate gifts in both locales.
// Copy follows the NoWorries editorial rules (enforced by
// tools/check-english-copy.mjs): an enhanced, Amazon-grounded description in
// `justification` and a distinct `why_it_works`.

import englishGifts from './english-gifts.json' with { type: 'json' };

export const ENGLISH_GIFT_DEFAULTS = {
  language: 'en',
  markets: ['us', 'ca'],
  // Phase 0: direct, non-affiliate links to Amazon.com (US). The affiliate tag
  // is added later (phase 1) via VITE_US_AFFILIATE_TAG / normalizeBaseGift().
  marketplace: 'www.amazon.com',
  tag: null,
  affiliate_url_format: null,
  copy_source: 'manual',
};

const base = (gift) => ({ ...ENGLISH_GIFT_DEFAULTS, ...gift });

// Los regalos con copy pendiente se guardan en el mismo JSON pero no se publican
// en la web hasta que se revisa y aplica su borrador (npm run copy:apply).
export const ENGLISH_PENDING_GIFTS = englishGifts.filter((gift) => gift.copy_status === 'pending');
export const ENGLISH_GIFTS = englishGifts.filter((gift) => gift.copy_status !== 'pending').map(base);
