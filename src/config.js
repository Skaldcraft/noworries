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
    // noworriesgift-20 reservado para fase en — hasta entonces usa skaldcraft-21 en ambos mercados
    partnerTag: 'skaldcraft-21',
    marketplace: 'www.amazon.es',
    region: 'eu-west-1',
    currency: 'EUR',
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

// Shared budget-to-price-range mapping (used by ResultsGrid, FilterBar, etc.)
export const BUDGET_RANGE_MAP = {
  low: 'under15',
  mid: '15-35',
  high: '35-70',
  wow: '70-150',
};

// Schema obligatorio para nuevos regalos en gifts.json
// Cada regalo NUEVO debe incluir estos campos además de los existentes:
export const GIFT_SCHEMA_REQUIRED = {
  bannerThemes: {
    type: 'array',
    items: { type: 'string' },
    description: 'Temas de banner que activan este producto. Debe coincidir con bannerSchedule[].themes. Ej: ["viaje", "escapada", "aire-libre"]',
    required: true,
  },
};