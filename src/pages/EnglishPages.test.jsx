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
    SITE_INDEXABLE: false,
  },
  storeMarketPreference: vi.fn(),
}));

vi.mock('@/hooks/useGifts', () => ({
  useGifts: () => ({ gifts: globalThis.__englishTestGifts || [], isLoading: false }),
}));

const { default: EnglishHomePage } = await import('./EnglishHomePage.jsx');
const { default: EnglishProfilePage } = await import('./EnglishProfilePage.jsx');
const { default: EnglishInfoPage } = await import('./EnglishInfoPage.jsx');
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
      expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow');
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
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow');
    // Reciprocal hreflang is centralized in App.jsx and covered by variant-seo.test.js.
  });

  it('renders English support pages from the same slugs', () => {
    renderAt('/politica-cookies', '/politica-cookies', <EnglishInfoPage />);
    expect(screen.getByRole('heading', { name: 'Cookie policy' })).toBeTruthy();
    expect(screen.getByText(/cookiealert_consent_ca/)).toBeTruthy();
    expect(screen.getAllByText(/do not use affiliate links yet/).length).toBeGreaterThan(0);
  });

  it('shows real products without affiliate links while tags are missing', () => {
    globalThis.__englishTestGifts = [ENGLISH_GIFTS[0]];
    try {
      renderAt('/', '/', <EnglishHomePage />);
      expect(screen.getByText(ENGLISH_GIFTS[0].product_name)).toBeTruthy();
      expect(screen.getByText(/Product details · check retailer for price/)).toBeTruthy();
      expect(screen.queryByText('View on Amazon')).toBeNull();
      expect(document.querySelectorAll('a[href^="http"]').length).toBe(0);
      const bannerLink = document.querySelector('a[data-banner-cta="link"]');
      if (bannerLink) expect(bannerLink.getAttribute('href')).toMatch(/^\/(profile\/|\?)/);
    } finally {
      globalThis.__englishTestGifts = [];
    }
  });
});
