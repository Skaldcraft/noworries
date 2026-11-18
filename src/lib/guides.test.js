import { describe, expect, it } from 'vitest';
import {
  affiliateUrl,
  countGuideProducts,
  defineGuide,
  fallbackNote,
  guideProblems,
  isGuideLive,
  resolveGuide,
  stripMarkup,
  truncateAtWord,
} from './guides.js';

const catalog = [
  { id: 'for-dad-1', asin: 'B000000001', product_name: 'Termo', image: '/images/termo.webp', justification: 'Primera frase. Segunda frase. Tercera frase.' },
];
const guideGifts = [
  { id: 'guide-tele', asin: 'B000000002', product_name: 'Televisor grande', image: '/images/tele.webp' },
];
const baseGuide = () => ({
  slug: 'prueba',
  status: 'archived',
  seo: { title: 'Regalos · {count} ideas', description: '**Enlaces:** texto largo '.repeat(12), socialImage: '/images/x.webp' },
  hero: { title: 'Titular' },
  sections: [
    { id: 'uno', type: 'products', label: 'Uno', items: [{ id: 'for-dad-1' }, { id: 'guide-tele', note: 'Nota propia' }] },
    { id: 'criterio', type: 'criterio', label: 'Criterio', html: '<p>x</p>' },
  ],
});

describe('texto', () => {
  it('stripMarkup quita HTML y Markdown', () => {
    expect(stripMarkup('<p>Hola **mundo**</p>&nbsp;ok')).toBe('Hola mundo ok');
  });

  it('truncateAtWord corta en límite de palabra y no deja conectores', () => {
    const out = truncateAtWord('uno dos tres cuatro cinco seis siete ocho nueve diez y once', 40);
    expect(out.length).toBeLessThanOrEqual(40);
    expect(out.endsWith('…')).toBe(true);
    expect(out).not.toMatch(/ y…$/);
  });

  it('fallbackNote devuelve dos frases', () => {
    expect(fallbackNote(catalog[0])).toBe('Primera frase. Segunda frase.');
    expect(fallbackNote({})).toBe('');
  });
});

describe('enlaces', () => {
  it('construye el enlace con etiqueta desde el ASIN', () => {
    expect(affiliateUrl({ asin: 'B1' })).toBe('https://www.amazon.es/dp/B1/?tag=skaldcraft-21');
  });
  it('añade la etiqueta a una URL de Amazon sin ella y respeta amzn.to', () => {
    expect(affiliateUrl({ amazon_url: 'https://www.amazon.es/dp/B1' })).toContain('tag=skaldcraft-21');
    expect(affiliateUrl({ amazon_url: 'https://amzn.to/abc' })).toBe('https://amzn.to/abc');
  });
});

describe('defineGuide', () => {
  it('deriva og/twitter, recuento y navegación', () => {
    const guide = defineGuide(baseGuide());
    expect(countGuideProducts(baseGuide())).toBe(2);
    expect(guide.seo.title).toBe('Regalos · 2 ideas');
    expect(guide.seo.description.length).toBeLessThanOrEqual(155);
    expect(guide.seo.description).not.toContain('**');
    expect(guide.seo.ogTitle).toBe(guide.seo.title);
    expect(guide.seo.twitterDescription).toBe(guide.seo.description);
    expect(guide.seo.socialImagePath).toBe('/images/x.webp');
    expect(guide.hero.anchorLinks).toEqual([{ href: '#uno', label: 'Uno' }]);
  });
});

describe('resolveGuide', () => {
  it('resuelve ids del catálogo y de guide-gifts y avisa de los que faltan', () => {
    const guide = baseGuide();
    guide.sections[0].items.push({ id: 'no-existe' });
    const resolved = resolveGuide(defineGuide(guide), { catalog, guideGifts });
    const [first, second] = resolved.sections[0].cards;
    expect(first.source).toBe('catalog');
    expect(first.note).toBe('Primera frase. Segunda frase.');
    expect(second.source).toBe('guide');
    expect(second.note).toBe('Nota propia');
    expect(second.amazon_url).toContain('tag=skaldcraft-21');
    expect(resolved.missing).toEqual(['no-existe']);
  });
});

describe('estado', () => {
  it('solo las publicadas y dentro de su ventana están activas', () => {
    expect(isGuideLive({ status: 'archived' })).toBe(false);
    expect(isGuideLive({ status: 'published' })).toBe(true);
    expect(isGuideLive({ status: 'published', window: { from: '2027-06-01', to: '2027-09-15' } }, new Date('2027-07-01'))).toBe(true);
    expect(isGuideLive({ status: 'published', window: { from: '2027-06-01', to: '2027-09-15' } }, new Date('2027-10-01'))).toBe(false);
  });
});

describe('guideProblems', () => {
  const knownIds = new Set(['for-dad-1', 'guide-tele']);

  it('no da errores en una guía correcta', () => {
    expect(guideProblems(baseGuide(), { knownIds, guideOnlyIds: new Set(['guide-tele']), fileSlug: 'prueba' }).errors).toEqual([]);
  });

  it('detecta ids inexistentes, repetidos y secciones duplicadas', () => {
    const guide = baseGuide();
    guide.sections[0].items.push({ id: 'zzz' }, { id: 'for-dad-1' });
    guide.sections.push({ id: 'uno', type: 'text' });
    const { errors } = guideProblems(guide, { knownIds });
    expect(errors.join('|')).toMatch(/inexistente: zzz/);
    expect(errors.join('|')).toMatch(/repetido en la guía: for-dad-1/);
    expect(errors.join('|')).toMatch(/id de sección repetido: uno/);
  });

  it('avisa de Markdown, recuentos a mano, imagen social y notas que faltan', () => {
    const guide = baseGuide();
    guide.seo.title = 'Regalos · 32 ideas';
    guide.seo.socialImage = '/images/placeholder.jpg';
    guide.sections[0].items = [{ id: 'guide-tele' }];
    const { warnings } = guideProblems(guide, { knownIds, guideOnlyIds: new Set(['guide-tele']) });
    const text = warnings.join('|');
    expect(text).toMatch(/Markdown o HTML/);
    expect(text).toMatch(/recuento escrito a mano/);
    expect(text).toMatch(/placeholder/);
    expect(text).toMatch(/sin "note"/);
  });
});
