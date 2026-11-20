// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineGuide } from '@/lib/guides';
import GuidePage from './GuidePage';

vi.mock('@/components/Footer', () => ({ default: () => null }));
vi.mock('@/components/GuidesSection', () => ({ default: () => null }));
vi.mock('@/utils/getImageUrl', () => ({ getImageUrl: (url) => url }));
vi.mock('../../app-config.js', () => ({ DEPLOYMENT_CONFIG: { CANONICAL_DOMAIN: 'https://noworries.gift' } }));

const catalog = [
  { id: 'cat-1', asin: 'B000000001', product_name: 'Termo de acero', image: '/images/termo.webp', justification: 'Mantiene la temperatura. Cierra bien. Cabe en la mochila.' },
  { id: 'cat-2', asin: 'B000000002', product_name: 'Ventilador', image: '/images/ventilador.webp', justification: 'Mueve el aire sin ruido.' },
];
const guideGifts = [{ id: 'guide-tele', asin: 'B000000003', product_name: 'Televisor grande', image: '/images/tele.webp' }];

const guide = defineGuide({
  slug: 'prueba',
  status: 'published',
  seo: { title: 'Guía de prueba · {count} ideas', description: 'Descripción corta de la guía.', socialImage: '/images/social.webp' },
  hero: { tagline: 'Guía', title: 'Titular de la guía', introHtml: 'Intro <strong>destacada</strong>' },
  sections: [
    { id: 'basicos', type: 'products', label: 'Simple', title: 'Básicos', items: [{ id: 'cat-1' }, { id: 'cat-2', note: 'Nota propia de la guía' }, { id: 'no-existe' }] },
    { id: 'vacia', type: 'products', label: 'Vacía', title: 'Sin productos', items: [{ id: 'tampoco-existe' }] },
    { id: 'estrella', type: 'products', layout: 'featured', label: 'Más', title: 'Destacados', items: [{ id: 'guide-tele', badge: 'PARA CAPRICHOS', bestFor: 've deporte en grupo', notFor: 'el salón es pequeño' }] },
    { id: 'criterio', type: 'criterio', label: 'Criterio', title: 'Cómo elegir', html: '<p>Elige según el uso.</p>' },
    { id: 'faq', type: 'faq', label: 'FAQ', title: 'Preguntas', items: [{ q: '¿Sirve?', a: 'Sí.' }] },
  ],
});

afterEach(cleanup);

const renderPage = (props = {}) =>
  render(
    <HelmetProvider>
      <MemoryRouter>
        <GuidePage guide={guide} gifts={catalog} guideGifts={guideGifts} {...props} />
      </MemoryRouter>
    </HelmetProvider>,
  );

describe('GuidePage', () => {
  it('pinta el hero, la navegación automática y las secciones en orden', () => {
    const { container } = renderPage();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Titular de la guía');
    const nav = [...container.querySelectorAll('nav a')].map((link) => link.getAttribute('href'));
    expect(nav).toEqual(['#basicos', '#vacia', '#estrella']);
    const ids = [...container.querySelectorAll('main section')].map((section) => section.id);
    expect(ids).toEqual(['hero', 'basicos', 'estrella', 'criterio', 'faq']);
  });

  it('resuelve productos del catálogo y propios, con enlace de afiliado y rel="sponsored"', () => {
    const { container } = renderPage();
    const links = [...container.querySelectorAll('a.themed-gift-card__button')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      'https://www.amazon.es/dp/B000000001/?tag=skaldcraft-21',
      'https://www.amazon.es/dp/B000000002/?tag=skaldcraft-21',
      'https://www.amazon.es/dp/B000000003/?tag=skaldcraft-21',
    ]);
    links.forEach((link) => expect(link.getAttribute('rel')).toContain('sponsored'));
  });

  it('usa la nota propia o, si falta, las dos primeras frases del catálogo', () => {
    renderPage();
    expect(screen.getByText('Mantiene la temperatura. Cierra bien.')).toBeTruthy();
    expect(screen.getByText('Nota propia de la guía')).toBeTruthy();
  });

  it('el diseño destacado muestra insignia y "es ideal si"', () => {
    const { container } = renderPage();
    expect(container.querySelector('.estrella-card__badge').textContent).toBe('PARA CAPRICHOS');
    expect(screen.getByText(/ve deporte en grupo/)).toBeTruthy();
    expect(screen.getByText(/el salón es pequeño/)).toBeTruthy();
  });

  it('no pinta secciones sin productos ni rompe con ids inexistentes', () => {
    const { container } = renderPage();
    expect(container.querySelector('#vacia')).toBeNull();
    expect(container.querySelectorAll('#basicos article')).toHaveLength(2);
  });

  it('con el catálogo aún vacío no falla', () => {
    expect(() => renderPage({ gifts: [] })).not.toThrow();
  });

  it('pone título, descripción y recuento en el SEO; noindex solo en vista previa', async () => {
    const { unmount } = renderPage();
    // el recuento cuenta los productos declarados en la guía (5, incluidos los dos ids inexistentes de este ejemplo)
    await waitFor(() => expect(document.title).toBe('Guía de prueba · 5 ideas'));
    expect(document.querySelector('meta[name="description"]').getAttribute('content')).toBe('Descripción corta de la guía.');
    expect(document.querySelector('meta[name="robots"]')).toBeNull();
    expect(document.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(2);
    unmount();

    renderPage({ preview: true });
    await waitFor(() => expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow'));
  });
});
