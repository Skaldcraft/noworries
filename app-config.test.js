import { describe, it, expect } from 'vitest';
import {
  DEPLOYMENT_CONFIG,
  SITE_VARIANTS,
  DEFAULT_SITE_VARIANT,
  resolveSiteVariant,
  getSiteVariantConfig,
  isIndexableVariant,
} from './app-config.js';

describe('site variant configuration', () => {
  it('detects Spanish hosts', () => {
    expect(resolveSiteVariant('noworries.gift')).toBe('es');
    expect(resolveSiteVariant('www.noworries.gift')).toBe('es');
    expect(resolveSiteVariant('es.noworries.gift')).toBe('es');
  });

  it('detects English hosts, including www', () => {
    expect(resolveSiteVariant('en.noworries.gift')).toBe('en');
    expect(resolveSiteVariant('www.en.noworries.gift')).toBe('en');
  });

  it('defaults to Spanish for unknown or missing hosts', () => {
    expect(resolveSiteVariant('example.com')).toBe('es');
    expect(resolveSiteVariant('')).toBe('es');
    expect(DEFAULT_SITE_VARIANT).toBe('es');
  });

  it('keeps both Spanish and English indexable', () => {
    expect(isIndexableVariant('es')).toBe(true); expect(isIndexableVariant('en')).toBe(true);
    expect(isIndexableVariant('en')).toBe(true);
  });

  it('uses one English domain with two markets and no /en/ routes', () => {
    expect(DEPLOYMENT_CONFIG.CANONICAL_DOMAIN).toBe('https://noworries.gift');
    expect(SITE_VARIANTS.en.canonicalDomain).toBe('https://en.noworries.gift');
    expect(getSiteVariantConfig('en').markets).toEqual(['us', 'ca']);
    expect(getSiteVariantConfig('en').defaultMarket).toBe('us');
    expect(getSiteVariantConfig('unknown')).toBe(SITE_VARIANTS.es);
  });
});
