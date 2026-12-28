// src/config.js
// Configuracion de la API de Publicidad de Productos de Amazon (PAAPI)

import { getSiteVariantConfig, resolveSiteVariant } from '../app-config.js';
import { getAffiliateTag, hasAffiliateTag } from './lib/affiliate-config.js';

const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
const viteEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
const manualProductMode = true;

const LANGUAGE_PREFERENCE_KEY = 'nw_lang_pref';
const LANGUAGE_PREFERENCE_COOKIE = 'nw_lang_pref';
const MARKET_PREFERENCE_KEY = 'nw_market_pref';

function readStoredPreference(key) {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function readCookie(name) {
  if (typeof document === 'undefined') return null;
  const prefix = `${name}=`;
  const cookie = document.cookie.split(';').map((item) => item.trim()).find((item) => item.startsWith(prefix));
  if (!cookie) return null;
  try {
    return decodeURIComponent(cookie.slice(prefix.length));
  } catch {
    return null;
  }
}

function writeLanguageCookie(value) {
  if (typeof document === 'undefined') return;
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  const domain = host.endsWith('.noworries.gift') || host === 'noworries.gift'
    ? '; Domain=.noworries.gift'
    : '';
  const expires = value ? `; Expires=${new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString()}` : '; Expires=Thu, 01 Jan 1970 00:00:00 GMT';
  const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${LANGUAGE_PREFERENCE_COOKIE}=${encodeURIComponent(value || '')}; Path=/; SameSite=Lax${domain}${expires}${secure}`;
}

export function getStoredLanguagePreference() {
  const fromCookie = readCookie(LANGUAGE_PREFERENCE_COOKIE);
  const value = fromCookie || readStoredPreference(LANGUAGE_PREFERENCE_KEY);
  return value === 'en' || value === 'es' ? value : null;
}

export function storeLanguagePreference(value) {
  if (typeof window === 'undefined') return;
  const normalized = value === 'en' || value === 'es' ? value : null;
  try {
    if (normalized) window.localStorage.setItem(LANGUAGE_PREFERENCE_KEY, normalized);
    else window.localStorage.removeItem(LANGUAGE_PREFERENCE_KEY);
  } catch {
    /* ignore storage failures */
  }
  writeLanguageCookie(normalized);
}

export function getStoredMarketPreference() {
  const value = readStoredPreference(MARKET_PREFERENCE_KEY);
  return value === 'us' || value === 'ca' || value === 'es' ? value : null;
}

export function storeMarketPreference(value) {
  if (typeof window === 'undefined') return;
  try {
    if (value === 'us' || value === 'ca' || value === 'es') window.localStorage.setItem(MARKET_PREFERENCE_KEY, value);
    else window.localStorage.removeItem(MARKET_PREFERENCE_KEY);
  } catch {
    /* ignore storage failures */
  }
}

// The variant is always detected from the host. There are no /en/ routes and
// a query string cannot change which language variant is rendered.
const siteVariant = resolveSiteVariant(hostname);
const siteConfig = getSiteVariantConfig(siteVariant);
const finalLang = siteConfig.language;

const MARKET_CONFIG = {
  es: {
    partnerTag: 'skaldcraft-21',
    marketplace: 'www.amazon.es',
    region: 'eu-west-1',
    currency: 'EUR',
    locale: 'es-ES',
    label: 'España',
  },
  us: {
    partnerTag: getAffiliateTag('us'),
    marketplace: 'www.amazon.com',
    region: 'us-east-1',
    currency: 'USD',
    locale: 'en-US',
    label: 'United States',
  },
  ca: {
    // Same Amazon Associates account/ID; CA marketplace uses CAD.
    // Both tags are empty until the US/CA accounts are approved.
    partnerTag: getAffiliateTag('ca'),
    marketplace: 'www.amazon.ca',
    region: 'us-east-1',
    currency: 'CAD',
    locale: 'en-CA',
    label: 'Canada',
  },
};

function resolveMarketCode() {
  const forced = (urlParams.get('market') || '').toLowerCase();
  if (forced && siteConfig.markets.includes(forced) && MARKET_CONFIG[forced]) return forced;
  const stored = getStoredMarketPreference();
  if (stored && siteConfig.markets.includes(stored) && MARKET_CONFIG[stored]) return stored;
  if (siteVariant === 'en' && typeof navigator !== 'undefined') {
    const nav = String(navigator.language || '').toLowerCase();
    if (nav === 'en-ca' || nav.startsWith('en-ca')) return 'ca';
  }
  return siteConfig.defaultMarket || 'es';
}

const marketCode = resolveMarketCode();
const market = MARKET_CONFIG[marketCode] || MARKET_CONFIG[siteConfig.defaultMarket] || MARKET_CONFIG.es;

export const AMAZON_CONFIG = {
  // Tags según el mercado
  PARTNER_TAG: market.partnerTag,
  AFFILIATE_LINKS_ENABLED: hasAffiliateTag(marketCode),
  MARKETPLACE: market.marketplace,
  REGION: market.region,
  CURRENCY: market.currency,
  MARKET: marketCode,
  MARKET_LOCALE: market.locale,
  MARKET_LABEL: market.label,

  // Configuracion de la aplicacion
  MANUAL_PRODUCT_MODE: manualProductMode,
  DEBUG_MODE: false,
  DEBUG_VERBOSE: false,
  API_ENDPOINT: viteEnv.VITE_API_URL || '/api/products',

  // Idioma actual detectado
  LANGUAGE: finalLang,
  SITE_VARIANT: siteVariant,
  SITE_INDEXABLE: Boolean(siteConfig.indexable),
  CANONICAL_DOMAIN: siteConfig.canonicalDomain,
};

// Shared budget-to-price-range mapping (used by ResultsGrid, etc.)
export const BUDGET_RANGE_MAP = {
  low: 'under15',
  mid: '15-35',
  high: '35-70',
  wow: '70-150',
};

// Schema obligatorio para nuevos regalos en gifts.json
// Cada regalo NUEVO debe incluir estos campos además de los existentes:
export const GIFT_SCHEMA_REQUIRED = {
  season: {
    type: 'string',
    enum: ['verano', 'invierno'],
    description: 'Estacionalidad inequívoca. verano: visible abril-septiembre; invierno: visible octubre-marzo.',
    required: false,
  },
  bannerThemes: {
    type: 'array',
    items: { type: 'string' },
    description: 'Temas de banner que activan este producto. Debe coincidir con bannerSchedule[].themes. Ej: ["viaje", "escapada", "aire-libre"]',
    required: true,
  },
};