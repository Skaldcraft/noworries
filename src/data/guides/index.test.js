import { describe, expect, it } from 'vitest';
import { getGuide, guideCards, liveGuides } from './index.js';

describe('registro de guías', () => {
  it('devuelve null para una guía inexistente', () => {
    expect(getGuide('guia-inexistente')).toBeNull();
  });

  it('solo lista guías publicadas dentro de su ventana', () => {
    expect(liveGuides().every((guide) => guide.status === 'published')).toBe(true);
    expect(guideCards().map((card) => card.url)).toEqual(liveGuides().map((guide) => `/${guide.slug}`));
  });
});
