import { describe, it, expect } from 'vitest';
import {
  ENGLISH_PROFILES,
  ENGLISH_PROFILE_ORDER,
  ENGLISH_SITE_COPY,
  getEnglishProfile,
  getEnglishDisclosure,
} from './english-site-content.js';
import { ENGLISH_GIFTS } from './english-market-gifts.js';
import { ENGLISH_INFO_PAGES, getEnglishInfoPage } from './english-info-content.js';
import { buildAffiliateUrl } from './market-gifts.js';

describe('English phase-1 content', () => {
  it('contains only the five verified profiles', () => {
    expect(ENGLISH_PROFILE_ORDER).toEqual([
      'mom', 'pet-lovers', 'book-lovers', 'wellness-self-care', 'baby-shower-new-parents',
    ]);
    expect(Object.keys(ENGLISH_PROFILES)).toEqual(ENGLISH_PROFILE_ORDER);
    expect(getEnglishProfile('mom')).toBe(ENGLISH_PROFILES.mom);
    expect(getEnglishProfile('dad')).toBeNull();
  });

  it('maps every profile to a Spanish equivalent', () => {
    for (const profile of Object.values(ENGLISH_PROFILES)) {
      expect(profile.spanishSlug).toBeTruthy();
      expect(profile.canonicalPath).toBe(`/profile/${profile.slug}/`);
      expect(profile.metaTitle).toBeTruthy();
      expect(profile.metaDescription).toBeTruthy();
    }
  });

  it('answers what works, what to avoid and which budget fits', () => {
    for (const profile of Object.values(ENGLISH_PROFILES)) {
      const copy = profile.introParagraphs.join(' ');
      expect(copy).toMatch(/avoid|Skip|Be careful|don’t/i);
      expect(copy).toMatch(/\$15|\$35|\$70|\$150/);
    }
  });

  it('shows a neutral note before the cards until affiliate links are live', () => {
    expect(ENGLISH_SITE_COPY.home.disclosure).toContain('Amazon Associate');
    expect(ENGLISH_SITE_COPY.home.disclosure).toMatch(/Prices and availability can change/);
    expect(getEnglishDisclosure('us')).toBe(ENGLISH_SITE_COPY.home.disclosurePreAffiliate);
    expect(getEnglishDisclosure('ca')).toMatch(/do not use affiliate links yet/);
    expect(getEnglishInfoPage('/how-it-works').paragraphs.join(' '))
      .toContain('do not use affiliate links yet');
  });

  it('drops the creatives profile and Spanish-only customs', () => {
    expect(ENGLISH_PROFILE_ORDER).not.toContain('creatives');
    const allCopy = JSON.stringify({ ENGLISH_PROFILES, ENGLISH_SITE_COPY, ENGLISH_GIFTS });
    expect(allCopy.toLowerCase()).not.toContain('reyes magos');
  });

  it('uses valid unique ASINs and complete budgeted copy', () => {
    const asins = ENGLISH_GIFTS.map((gift) => gift.asin);
    expect(asins.every((asin) => /^[A-Z0-9]{10}$/.test(asin))).toBe(true);
    expect(new Set(asins).size).toBe(asins.length);

    for (const gift of ENGLISH_GIFTS) {
      expect(ENGLISH_PROFILES[gift.profileTags[0]]).toBeTruthy();
      expect(['under15', '15-35', '35-70', '70-150']).toContain(gift.price_range);
      expect(gift.justification).toBeTruthy();
      expect(gift.why_it_works).toBeTruthy();
    }
  });

  it('links every profile product id to a catalog item', () => {
    const ids = new Set(ENGLISH_GIFTS.map((gift) => gift.id));
    for (const profile of Object.values(ENGLISH_PROFILES)) {
      expect(profile.productIds.length).toBeGreaterThan(0);
      for (const id of profile.productIds) expect(ids.has(id)).toBe(true);
    }
  });

  it('produces a plain product URL (no affiliate tag) until a real tag is configured', () => {
    const asin = 'B0GSGKV1HC';
    expect(buildAffiliateUrl(asin, 'www.amazon.com', '')).toBe('https://www.amazon.com/dp/B0GSGKV1HC/');
    expect(buildAffiliateUrl(asin, 'www.amazon.ca', '')).toBe('https://www.amazon.ca/dp/B0GSGKV1HC/');
  });

  it('builds market-specific affiliate URLs once real tags are supplied', () => {
    const asin = 'B0GSGKV1HC';
    expect(buildAffiliateUrl(asin, 'www.amazon.com', 'real-us-tag'))
      .toBe('https://www.amazon.com/dp/B0GSGKV1HC/?tag=real-us-tag');
    expect(buildAffiliateUrl(asin, 'www.amazon.ca', 'real-ca-tag'))
      .toBe('https://www.amazon.ca/dp/B0GSGKV1HC/?tag=real-ca-tag');
  });

  it('provides English support pages including the cookie policy', () => {
    expect(Object.keys(ENGLISH_INFO_PAGES)).toEqual(expect.arrayContaining([
      '/how-it-works', '/about-us', '/legal-notice',
      '/privacy-policy', '/cookie-policy',
    ]));
    expect(ENGLISH_INFO_PAGES['/cookie-policy'].paragraphs.join(' '))
      .toContain('cookiealert_consent_us');
  });
});
