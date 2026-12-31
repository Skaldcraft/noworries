import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGiftSearchEngine } from '../server/gift-search.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const gifts = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'gifts.json'), 'utf8'));
const engine = createGiftSearchEngine(gifts);

describe('in-memory gift search (sin PostgreSQL)', () => {
  it('encuentra regalos por texto en español con sinónimos y devuelve el shape esperado', () => {
    const res = engine.search({ q: 'lego', limit: 24, offset: 0 });
    expect(res.gifts.length).toBeGreaterThan(0);
    expect(res.pagination.total).toBeGreaterThanOrEqual(res.gifts.length);
    expect(res.pagination).toMatchObject({ limit: 24, offset: 0 });
    expect(res).toHaveProperty('expanded_query');
    expect(res.gifts[0]).toHaveProperty('product_name');
  });

  it('respeta filtros de price_range y paginación sin duplicar ASIN', () => {
    const res = engine.search({ q: 'regalo', priceRange: 'under15', limit: 10, offset: 0 });
    expect(res.gifts.every((g) => g.price_range === 'under15')).toBe(true);
    expect(res.gifts.length).toBeLessThanOrEqual(10);

    const page2 = engine.search({ q: 'regalo', priceRange: 'under15', limit: 10, offset: 10 });
    const ids1 = new Set(res.gifts.map((g) => g.asin || g.id));
    for (const g of page2.gifts) expect(ids1.has(g.asin || g.id)).toBe(false);
  });

  it('pagina resultados con un término específico (limit pequeño)', () => {
    const first = engine.search({ q: 'juguete', limit: 5, offset: 0 });
    const second = engine.search({ q: 'juguete', limit: 5, offset: 5 });
    expect(first.gifts.length).toBeLessThanOrEqual(5);
    const asins = new Set(first.gifts.map((g) => g.asin));
    for (const g of second.gifts) expect(asins.has(g.asin)).toBe(false);
  });

  it('genera sugerencias en español con { text, source, score }', () => {
    const res = engine.suggest({ q: 'leg', limit: 5 });
    expect(res.query).toBe('leg');
    expect(res.suggestions.length).toBeGreaterThan(0);
    expect(res.suggestions.length).toBeLessThanOrEqual(5);
    expect(res.suggestions[0].text).toBe('lego');
    for (const s of res.suggestions) {
      expect(typeof s.text).toBe('string');
      expect(typeof s.source).toBe('string');
      expect(typeof s.score).toBe('number');
    }

    expect(engine.suggest({ q: 'a' }).suggestions).toEqual([]);
  });
});
