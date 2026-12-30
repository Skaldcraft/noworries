import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import baseGifts from '@/data/gifts.json';
import { isPublished } from '@/lib/linkCheck';
import { getProfileIdFromGiftId, normalizePriceRange } from '@/lib/profiles';

const publishedGifts = baseGifts.filter(isPublished);

vi.mock('@/hooks/useGifts', () => ({
  useGifts: () => ({ gifts: publishedGifts, isLoading: false, error: null }),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => ({
      'card.view_details': 'Por qué elegirlo',
      'card.view_store': 'Ver tienda',
      'card.verifying': 'Comprobando',
      'card.unavailable': 'No disponible',
      'card.error': 'Error',
      'card.no_image': 'Sin imagen',
      'card.external': 'Externo',
    }[key] || key),
  }),
}));

vi.mock('@/lib/consented-analytics', () => ({
  trackProfileViewed: vi.fn(),
  trackGiftSelected: vi.fn(),
  trackOutboundClick: vi.fn(),
}));

const { default: ProfilePage } = await import('./ProfilePage.jsx');
const { default: ProductDetailPage } = await import('./ProductDetailPage.jsx');

afterEach(() => {
  cleanup();
});

function renderRoute(initialEntry, routePath, element) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path={routePath} element={element} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>,
  );
}

function countGiftsFor(profileId, priceRange) {
  return publishedGifts.filter((gift) => (
    getProfileIdFromGiftId(gift.id) === profileId
    && (!priceRange || normalizePriceRange(gift.price_range) === priceRange)
  )).length;
}

describe('Spanish pilot profiles: ninos and adolescentes', () => {
  it('renders /perfil/ninos/ with pilot layout, budget filter and canonical link', async () => {
    renderRoute('/perfil/ninos/', '/perfil/:profileId', <ProfilePage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Regalos para niños de 5 a 12 años' })).toBeTruthy();
    await waitFor(() => {
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href'))
        .toBe('https://noworries.gift/perfil/ninos/');
      expect(document.title).toBe('Regalos para niños de 5 a 12 años: ideas según tu presupuesto | noworries.gift');
    });
    expect(screen.queryByText('Selección principal')).toBeNull();

    const totalCards = screen.getAllByRole('button', { name: /^Por qué elegirlo:/ }).length;
    expect(totalCards).toBe(countGiftsFor('ninos'));

    const filterGroup = screen.getByRole('group', { name: 'Filtrar por presupuesto' });
    fireEvent.click(within(filterGroup).getByRole('button', { name: '35–70 €' }));
    expect(screen.getAllByRole('button', { name: /^Por qué elegirlo:/ }).length)
      .toBe(countGiftsFor('ninos', '35-70'));

    const closeNav = screen.getByRole('navigation', { name: 'Perfiles cercanos' });
    expect(within(closeNav).getByRole('link', { name: 'Regalos para adolescentes' }).getAttribute('href'))
      .toBe('/perfil/adolescentes/');
  });

  it('renders /perfil/adolescentes/ with pilot layout and canonical link', async () => {
    renderRoute('/perfil/adolescentes/', '/perfil/:profileId', <ProfilePage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Regalos para adolescentes' })).toBeTruthy();
    await waitFor(() => {
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href'))
        .toBe('https://noworries.gift/perfil/adolescentes/');
    });
    expect(screen.queryByText('Selección principal')).toBeNull();
    expect(screen.getAllByRole('button', { name: /^Por qué elegirlo:/ }).length)
      .toBe(countGiftsFor('adolescentes'));
  });

  it('points "Ver más" from a ninos product detail page to /perfil/ninos/', async () => {
    renderRoute('/producto/B00NVDP3ZU', '/producto/:asin', <ProductDetailPage />);

    const link = await screen.findByRole('link', { name: /Ver más para/ });
    expect(link.textContent).toContain('Ver más para niños (5-12 años)');
    expect(link.getAttribute('href')).toBe('/perfil/ninos/');
  });

  it('points "Ver más" from an adolescentes product detail page to /perfil/adolescentes/', async () => {
    renderRoute('/producto/B0C3HCD34R', '/producto/:asin', <ProductDetailPage />);

    const link = await screen.findByRole('link', { name: /Ver más para/ });
    expect(link.textContent).toContain('Ver más para adolescentes');
    expect(link.getAttribute('href')).toBe('/perfil/adolescentes/');
  });
});

describe('Spanish pilot profiles: mejor-amigo, deportistas, viajeros and creativos', () => {
  const cases = [
    {
      profileId: 'mejor_amigo',
      slug: 'mejor-amigo',
      heading: 'Regalos para tu mejor amigo/a',
      metaTitle: 'Regalos para tu mejor amigo/a: ideas por presupuesto | noworries.gift',
      relatedLabel: 'Regalos para creativos',
      relatedHref: '/perfil/creativos/',
      asin: 'B0D8L7CRVK',
      audienceText: 'Ver más para tu mejor amigo/a',
    },
    {
      profileId: 'deportistas',
      slug: 'deportistas',
      heading: 'Regalos para deportistas',
      metaTitle: 'Regalos para deportistas: ideas según tu presupuesto | noworries.gift',
      relatedLabel: 'Regalos para viajeros',
      relatedHref: '/perfil/viajeros/',
      asin: 'B0DPFQVN3X',
      audienceText: 'Ver más para deportistas',
    },
    {
      profileId: 'viajeros',
      slug: 'viajeros',
      heading: 'Regalos para viajeros',
      metaTitle: 'Regalos para viajeros: ideas según tu presupuesto | noworries.gift',
      relatedLabel: 'Regalos para deportistas',
      relatedHref: '/perfil/deportistas/',
      asin: 'B0CYPZBKV7',
      audienceText: 'Ver más para viajeros',
    },
    {
      profileId: 'creativos',
      slug: 'creativos',
      heading: 'Regalos para creativos',
      metaTitle: 'Regalos para creativos: ideas según tu presupuesto | noworries.gift',
      relatedLabel: 'Regalos para tu mejor amigo/a',
      relatedHref: '/perfil/mejor-amigo/',
      asin: 'B00OAOOUC6',
      audienceText: 'Ver más para creativos',
    },
  ];

  it.each(cases)('renders /perfil/$slug/ with pilot layout, budget filter and canonical link', async ({
    profileId, slug, heading, metaTitle, relatedLabel, relatedHref,
  }) => {
    renderRoute(`/perfil/${slug}/`, '/perfil/:profileId', <ProfilePage />);

    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeTruthy();
    await waitFor(() => {
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href'))
        .toBe(`https://noworries.gift/perfil/${slug}/`);
      expect(document.title).toBe(metaTitle);
    });
    expect(screen.queryByText('Selección principal')).toBeNull();

    expect(screen.getAllByRole('button', { name: /^Por qué elegirlo:/ }).length)
      .toBe(countGiftsFor(profileId));

    const filterGroup = screen.getByRole('group', { name: 'Filtrar por presupuesto' });
    fireEvent.click(within(filterGroup).getByRole('button', { name: '35–70 €' }));
    expect(screen.getAllByRole('button', { name: /^Por qué elegirlo:/ }).length)
      .toBe(countGiftsFor(profileId, '35-70'));

    const closeNav = screen.getByRole('navigation', { name: 'Perfiles cercanos' });
    expect(within(closeNav).getByRole('link', { name: relatedLabel }).getAttribute('href'))
      .toBe(relatedHref);
  });

  it.each(cases)('points "Ver más" from a $slug product detail page to its profile page', async ({
    slug, asin, audienceText,
  }) => {
    renderRoute(`/producto/${asin}`, '/producto/:asin', <ProductDetailPage />);

    const link = await screen.findByRole('link', { name: /Ver más para/ });
    expect(link.textContent).toContain(audienceText);
    expect(link.getAttribute('href')).toBe(`/perfil/${slug}/`);
  });
});
