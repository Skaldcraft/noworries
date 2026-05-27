// src/config.js
// Configuracion de la API de Publicidad de Productos de Amazon (PAAPI)

import { DEFAULT_SITE_VARIANT, SITE_VARIANTS, resolveSiteVariant } from '../app-config.js';

const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
const viteEnv = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams();
const forcedSiteVariant = urlParams.get('lang') === 'en'
  ? 'en'
  : urlParams.get('lang') === 'es'
    ? 'es'
    : null;
const manualProductMode = true;

const siteVariant = forcedSiteVariant || resolveSiteVariant(hostname);
const siteConfig = SITE_VARIANTS[siteVariant] || SITE_VARIANTS[DEFAULT_SITE_VARIANT];
const finalLang = siteConfig.language;
const marketCode = siteConfig.market;

const MARKET_CONFIG = {
  es: {
    partnerTag: 'skaldcraft-21',
    marketplace: 'www.amazon.es',
    region: 'eu-west-1',
    currency: 'EUR',
  },
  us: {
    partnerTag: 'noworriesgift-20',
    marketplace: 'www.amazon.com',
    region: 'us-east-1',
    currency: 'USD',
  },
};

const market = MARKET_CONFIG[marketCode];

export const AMAZON_CONFIG = {
  // Tags según el mercado
  PARTNER_TAG: market.partnerTag,
  MARKETPLACE: market.marketplace,
  REGION: market.region,
  CURRENCY: market.currency,
  MARKET: marketCode,

  // Configuracion de la aplicacion
  MANUAL_PRODUCT_MODE: manualProductMode,
  DEBUG_MODE: false,
  DEBUG_VERBOSE: false,
  API_ENDPOINT: viteEnv.VITE_API_URL || '/api/products',

  // Idioma actual detectado
  LANGUAGE: finalLang,
  SITE_VARIANT: siteVariant,
};

export const isConfigured = () => {
  return AMAZON_CONFIG.PARTNER_TAG === 'skaldcraft-21' || AMAZON_CONFIG.PARTNER_TAG === 'noworriesgift-20';
};

export const validateCredentials = () => {
  return true; // Las credenciales reales (API keys) ahora se gestionan de forma segura en el proxy backend
};

// Shared budget-to-price-range mapping (used by ResultsGrid, FilterBar, etc.)
export const BUDGET_RANGE_MAP = {
  low: 'under15',
  mid: '15-35',
  high: '35-70',
  wow: '70-150',
};