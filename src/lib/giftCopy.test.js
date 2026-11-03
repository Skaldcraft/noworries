import { describe, it, expect } from 'vitest';
import { enrichGiftCopy } from './giftCopy.js';

describe('giftCopy', () => {
  it('enriches gift with justification', () => {
    const gift = { id: 'for-mom-001', product_name: 'Vela aromática', recipient: 'mamá', price_range: '15-35', tier: 'personality' };
    const enriched = enrichGiftCopy(gift);
    expect(enriched.justification.length).toBeGreaterThan(20);
    expect(enriched.searchable_text).toContain('Vela');
  });

  it('uses the configured profile tone from style-guide.json', () => {
    const gift = {
      id: 'for-traveler-001',
      product_name: 'Almohada de viaje ergonómica',
      recipient: 'PARA VIAJEROS',
      price_range: '15-35',
      tier: 'personality',
    };

    const enriched = enrichGiftCopy(gift);
    expect(enriched.justification.toLowerCase()).toMatch(/organización|tránsito|compacto|universal/);
    expect(enriched.searchable_text.toLowerCase()).toContain('organización');
  });

  it('handles missing fields gracefully', () => {
    const enriched = enrichGiftCopy({ id: 'for-dad-002', price_range: 'under15' });
    expect(enriched.why_it_works.length).toBeGreaterThan(10);
  });
});
