import { describe, it, expect } from 'vitest';
import { enrichGiftCopy } from './giftCopy.js';

describe('giftCopy', () => {
  it('enriches gift with justification', () => {
    const gift = { id: 'for-mom-001', product_name: 'Vela aromática', recipient: 'mamá', price_range: '15-35', tier: 'personality' };
    const enriched = enrichGiftCopy(gift);
    expect(enriched.justification.length).toBeGreaterThan(20);
    expect(enriched.searchable_text).toContain('Vela');
  });

  it('handles missing fields gracefully', () => {
    const enriched = enrichGiftCopy({ id: 'for-dad-002', price_range: 'under15' });
    expect(enriched.why_it_works.length).toBeGreaterThan(10);
  });

  it('does not open copy with the exact product title', () => {
    const gift = {
      id: 'for-couple-35-70-smartbox-parejas',
      product_name: 'Smartbox para parejas con escapadas y experiencias',
      recipient: 'PARA TU PAREJA',
      price_range: '35-70',
      tier: 'person',
      amazon_description: 'Reserva sencilla y bono válido para escapadas y spa en pareja.',
    };
    const enriched = enrichGiftCopy(gift);
    expect(enriched.justification.toLowerCase().startsWith(gift.product_name.toLowerCase())).toBe(false);
    expect(enriched.why_it_works.toLowerCase().startsWith(gift.product_name.toLowerCase())).toBe(false);
  });

  it('uses amazon_description as specificity signal when available', () => {
    const gift = {
      id: 'for-mom-under15-test-anchor',
      product_name: 'Secador de zapatos portátil',
      recipient: 'PARA MAMÁ',
      price_range: 'under15',
      tier: 'person',
      amazon_description: 'Control de temperatura preciso para mantener 55 ℃ y evitar sobrecalentamiento.',
    };
    const enriched = enrichGiftCopy(gift);
    expect(enriched.justification.toLowerCase()).toContain('55');
    expect(enriched.why_it_works.toLowerCase()).toContain('temperatura');
  });
});
