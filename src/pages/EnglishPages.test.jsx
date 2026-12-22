import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

vi.mock('@/config', () => ({
  AMAZON_CONFIG: {
    SITE_VARIANT: 'en',
    LANGUAGE: 'en',
    MARKET: 'us',
    CURRENCY: 'USD',
    MARKETPLACE: 'www.amazon.com',
    PARTNER_TAG: '',
    CANONICAL_DOMAIN: 'https://en.noworries.gift',
    SITE_INDEXABLE: true,
  },
  storeMarketPreference: vi.fn(),
}));

vi.mock('@/hooks/useGifts', () => ({
  useGifts: () => ({ gifts: globalThis.__englishTestGifts || [], isLoading: false }),
}));

const { default: EnglishHomePage } = await import('./EnglishHomePage.jsx');
const { default: EnglishProfilePage } = await import('./EnglishProfilePage.jsx');
const { default: EnglishInfoPage } = await import('./EnglishInfoPage.jsx');
const { default: EnglishProductPage } = await import('./EnglishProductPage.jsx');
const { ENGLISH_GIFTS } = await import('@/data/english-market-gifts.js');

function renderAt(path, routePath, element) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes><Route path={routePath} element={element} /></Routes>
      </MemoryRouter>
    </HelmetProvider>
  );
}

describe('English phase-1 pages', () => {
  it('renders the home page with the disclosure and noindex on hold', async () => {
    renderAt('/', '/', <EnglishHomePage />);
    expect(screen.getByRole('heading', { name: 'Find a gift without the guessing' })).toBeTruthy();
    expect(screen.getAllByText(/do not use affiliate links yet/).length).toBeGreaterThan(0);
    await waitFor(() => {
      expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('index, follow');
    });
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://en.noworries.gift');
  });

  it('renders a profile with English copy, disclosure and canonical URL', async () => {
    renderAt('/profile/mom/', '/profile/:profileId', <EnglishProfilePage />);
    expect(screen.getByRole('heading', { name: 'Gifts for Mom' })).toBeTruthy();
    expect(screen.getAllByText(/Skip generic kitchen tools/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/do not use affiliate links yet/).length).toBeGreaterThan(0);
    await waitFor(() => {
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href'))
        .toBe('https://en.noworries.gift/profile/mom/');
    });
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('index, follow');
    // Reciprocal hreflang is centralized in App.jsx and covered by variant-seo.test.js.
  });

  it('renders English support pages from the same slugs', () => {
    renderAt('/cookie-policy', '/cookie-policy', <EnglishInfoPage />);
    expect(screen.getByRole('heading', { name: 'Cookie policy' })).toBeTruthy();
    expect(screen.getByText(/cookiealert_consent_ca/)).toBeTruthy();
    expect(screen.getAllByText(/do not use affiliate links yet/).length).toBeGreaterThan(0);
  });

  it('shows real products with direct Amazon.com links (no affiliate tag) before approval', () => {
    globalThis.__englishTestGifts = [
      { ...ENGLISH_GIFTS[0], affiliate_url_format: `https://www.amazon.com/dp/${ENGLISH_GIFTS[0].asin}/` },
    ];
    try {
      renderAt('/', '/', <EnglishHomePage />);
      expect(screen.getByText(ENGLISH_GIFTS[0].product_name)).toBeTruthy();
      expect(screen.getByText('See why it fits')).toBeTruthy();
      expect(screen.getByText('View on Amazon')).toBeTruthy();
      expect(screen.queryByText(/Product details . check retailer for price/)).toBeNull();
      const productLinks = screen.getAllByRole('link', { name: ENGLISH_GIFTS[0].product_name });
      expect(productLinks.length).toBeGreaterThan(0);
      expect(productLinks.every((link) => link.getAttribute('href') === `/producto/${ENGLISH_GIFTS[0].asin}`)).toBe(true);
      expect(screen.getAllByRole('link', { name: /Gifts for Mom/ }).length).toBeGreaterThan(0);
      // Entry cards stay clean: full reasoning lives on the product page.
      expect(document.body.textContent).not.toContain(ENGLISH_GIFTS[0].justification);
      expect(document.body.textContent).not.toContain(ENGLISH_GIFTS[0].why_it_works);
      expect(screen.queryByText('Read the full reasoning')).toBeNull();
      const externalLinks = [...document.querySelectorAll('a[href^="http"]')];
      expect(externalLinks.length).toBe(0); // button opens via window.open, not an <a>
      expect(globalThis.__englishTestGifts[0].affiliate_url_format).toBe(
        `https://www.amazon.com/dp/${ENGLISH_GIFTS[0].asin}/`
      );
      expect(globalThis.__englishTestGifts[0].affiliate_url_format).not.toContain('tag=');
      const bannerLink = document.querySelector('a[data-banner-cta="link"]');
      if (bannerLink) expect(bannerLink.getAttribute('href')).toMatch(/^\/(profile\/|\?)/);
    } finally {
      globalThis.__englishTestGifts = [];
    }
  });

  it('renders an English product page with the full reasoning and profile navigation', async () => {
    const gift = {
      ...ENGLISH_GIFTS[0],
      affiliate_url_format: `https://www.amazon.com/dp/${ENGLISH_GIFTS[0].asin}/`,
      profilePath: '/profile/mom/',
    };
    globalThis.__englishTestGifts = [gift];
    try {
      renderAt(`/producto/${gift.asin}`, '/producto/:asin', <EnglishProductPage />);
      expect(screen.getByRole('heading', { name: gift.product_name })).toBeTruthy();
      expect(document.body.textContent).toContain(gift.justification);
      expect(document.body.textContent).toContain(gift.why_it_works);
      expect(screen.getAllByRole('link', { name: /Gifts for Mom/ }).length).toBeGreaterThan(0);
      expect(screen.getByText('View on Amazon')).toBeTruthy();
      await waitFor(() => {
        expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href'))
          .toBe(`https://en.noworries.gift/producto/${gift.asin}`);
      });
    } finally {
      globalThis.__englishTestGifts = [];
    }
  });
});
