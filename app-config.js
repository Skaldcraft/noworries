// app-config.js
/**
 * Unified deployment configuration for NoWorries.
 * This file is the single source of truth for the base path and other deployment-specific settings.
 * It is used by Vite, the React App, and the Node.js static servers.
 */

export const DEPLOYMENT_CONFIG = {
  BASE_PATH: '/',

  // Stable production host for the current Spanish launch.
  CANONICAL_DOMAIN: 'https://noworries.gift',
  ALTERNATE_DOMAINS: {
    es: 'https://noworries.gift',
    en: 'https://en.noworries.gift',
  },
};

export const SITE_VARIANTS = {
  es: {
    language: 'es',
    locale: 'es-ES',
    defaultMarket: 'es',
    markets: ['es'],
    indexable: true,
    canonicalDomain: 'https://noworries.gift',
    hosts: ['noworries.gift', 'www.noworries.gift', 'es.noworries.gift'],
  },
  en: {
    language: 'en',
    locale: 'en-US',
    defaultMarket: 'us',
    markets: ['us', 'ca'],
    // Phase 1 verified in production on 2026-12-20; English variant is indexable.
    indexable: true,
    canonicalDomain: 'https://en.noworries.gift',
    hosts: ['en.noworries.gift', 'www.en.noworries.gift'],
  },
};

export const DEFAULT_SITE_VARIANT = 'es';

export function resolveSiteVariant(hostname = '') {
  const normalizedHost = String(hostname || '').toLowerCase();

  for (const [variant, config] of Object.entries(SITE_VARIANTS)) {
    if (config.hosts.includes(normalizedHost)) {
      return variant;
    }
  }

  return DEFAULT_SITE_VARIANT;
}

export function getSiteVariantConfig(variant = DEFAULT_SITE_VARIANT) {
  return SITE_VARIANTS[variant] || SITE_VARIANTS[DEFAULT_SITE_VARIANT];
}

export function isIndexableVariant(variant = DEFAULT_SITE_VARIANT) {
  return Boolean(getSiteVariantConfig(variant).indexable);
}
