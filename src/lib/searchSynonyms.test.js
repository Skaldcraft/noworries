import { describe, it, expect } from 'vitest';
import { normalizeSpanishText, tokenizeQuery, expandQueryTokens, inferRelatedProfiles } from './searchSynonyms.js';

describe('searchSynonyms', () => {
  it('normalizes spanish text', () => {
    expect(normalizeSpanishText('Regalo para Papá')).toBe('regalo para papa');
    expect(normalizeSpanishText('niño')).toBe('nino');
    expect(tokenizeQuery('  regalo   para   papa  ')).toEqual(['regalo', 'para', 'papa']);
  });

  it('expands tokens and infers profiles', () => {
    const expanded = expandQueryTokens(['mama']);
    expect(expanded).toContain('madre');
    const profiles = inferRelatedProfiles(['mama', 'madre']);
    expect(profiles).toContain('mama');
  });
});
