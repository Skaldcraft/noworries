import { describe, expect, it } from 'vitest';
import { getGuide, guideCards, guides, liveGuides } from './index.js';

describe('registro de guías', () => {
  it('carga las guías y aplica defineGuide (recuento de productos en el título)', () => {
    const calor = getGuide('regalos-contra-el-calor');
    expect(calor).toBeTruthy();
    expect(calor.seo.title).toMatch(/\b\d+ ideas\b/);
    expect(calor.seo.description.length).toBeLessThanOrEqual(155);
    expect(Object.keys(guides).length).toBeGreaterThan(0);
  });

  it('las guías archivadas no se listan', () => {
    expect(liveGuides().every((guide) => guide.status === 'published')).toBe(true);
    expect(guideCards().map((card) => card.url)).not.toContain('/regalos-contra-el-calor');
  });
});
