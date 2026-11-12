import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./ollama-client.mjs', () => ({
  generateCopyWithOllama: vi.fn(),
}));

import { generateCopyWithOllama } from './ollama-client.mjs';
import { enrichGiftCopy, generateGiftContent } from './giftCopyAI.mjs';

const baseGift = {
  id: 'for-dad-002',
  asin: 'B0TEST0001',
  product_name: 'Termo de acero',
  recipient: 'PARA PAPÁ',
  price_range: '15-35',
  amazon_description: 'Termo de acero inoxidable con doble pared y cierre hermético. Mantiene la temperatura durante horas.',
  classification: { gift_type: 'objeto', use_contexts: ['uso_diario'] },
};

const AI_COPY = {
  justification: 'Copy generado por la IA para el termo.',
  why_it_works: 'Motivo generado por la IA para el termo.',
  searchable_text: 'texto que no debe usarse tal cual',
  seo: { keyword: 'termo para papá' },
};

describe('giftCopyAI', () => {
  beforeEach(() => {
    generateCopyWithOllama.mockReset();
  });

  it('pasa al cliente el perfil, los contextos y las señales de la descripción', async () => {
    generateCopyWithOllama.mockResolvedValue(AI_COPY);

    await generateGiftContent(baseGift, { withSeo: true });

    const [gift, profile, useCase, features, extra] = generateCopyWithOllama.mock.calls[0];
    expect(gift).toBe(baseGift);
    expect(profile).toBe('papa');
    expect(useCase).toBe('uso diario');
    expect(features.length).toBeGreaterThan(0);
    expect(extra).toMatchObject({ seo: true });
    expect(extra.sourceText).toContain('doble pared');
  });

  it('marca el copy de IA como copy_source "ai"', async () => {
    generateCopyWithOllama.mockResolvedValue(AI_COPY);

    const content = await generateGiftContent(baseGift);

    expect(content).toMatchObject({
      justification: AI_COPY.justification,
      whyItWorks: AI_COPY.why_it_works,
      copySource: 'ai',
      source: 'ai',
      seo: AI_COPY.seo,
    });
  });

  it('recalcula searchable_text con el copy de IA al enriquecer', async () => {
    generateCopyWithOllama.mockResolvedValue(AI_COPY);
    const gift = { ...baseGift, justification: 'Copy anterior', why_it_works: 'Motivo anterior', searchable_text: 'viejo' };

    const enriched = await enrichGiftCopy(gift);

    expect(enriched.justification).toBe(AI_COPY.justification);
    expect(enriched.why_it_works).toBe(AI_COPY.why_it_works);
    expect(enriched.copy_source).toBe('ai');
    expect(enriched.searchable_text).not.toBe('viejo');
    expect(enriched.searchable_text).toContain(AI_COPY.justification);
  });

  it('usa la plantilla como respaldo y la marca como "template"', async () => {
    generateCopyWithOllama.mockResolvedValue(null);
    const gift = { ...baseGift, justification: '', why_it_works: '' };

    const enriched = await enrichGiftCopy(gift);

    expect(enriched.copy_source).toBe('template');
    expect(enriched.justification.length).toBeGreaterThan(35);
    expect(enriched.why_it_works.length).toBeGreaterThan(35);
    expect(enriched.searchable_text).toContain(enriched.justification);
  });

  it('no pisa el copy protegido cuando la IA falla', async () => {
    generateCopyWithOllama.mockResolvedValue(null);
    const gift = {
      ...baseGift,
      justification: 'Texto de IA válido y suficientemente largo para conservarse sin cambios.',
      why_it_works: 'Motivo de IA válido y suficientemente largo para conservarse sin cambios.',
      copy_source: 'ai',
      searchable_text: 'viejo',
    };

    const enriched = await enrichGiftCopy(gift);

    expect(enriched.justification).toBe(gift.justification);
    expect(enriched.why_it_works).toBe(gift.why_it_works);
    expect(enriched.copy_source).toBe('ai');
    expect(enriched.searchable_text).not.toBe('viejo');
  });

  it('devuelve null sin fallback si la IA no da un resultado válido', async () => {
    generateCopyWithOllama.mockResolvedValue(null);

    await expect(generateGiftContent(baseGift, { templateFallback: false })).resolves.toBeNull();
  });
});
