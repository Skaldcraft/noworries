import { describe, expect, it } from 'vitest';
import { getMarketGifts } from '../src/data/market-gifts.js';

describe('getMarketGifts (home española sin filtros)', () => {
  it('resuelve con regalos en lugar de rechazar', async () => {
    const gifts = await getMarketGifts();

    expect(gifts.length).toBeGreaterThan(0);
    expect(gifts[0].title).toBeTruthy();
    expect(gifts[0].affiliateUrl).toContain('amazon.es');
  });
});
