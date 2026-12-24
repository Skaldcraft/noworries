// src/lib/paapi.js
// Wrapper de la PA API: delega al proxy backend (server/api-proxy.js).
// HomePage.jsx importa fetchProductData desde aqui.

import { AMAZON_CONFIG } from '@/config';
import { buildAffiliateUrl } from '@/data/market-gifts';
import { recordCacheHit, recordCacheMiss } from './cacheDebug';
import { telemetry } from './telemetry';

const CACHE_PREFIX = 'paapi_';

function getCached(asin) {
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + asin);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.timestamp && (Date.now() - parsed.timestamp > 24 * 60 * 60 * 1000)) {
        clearCached(asin);
        return null;
      }
      recordCacheHit(asin);
      telemetry.log('PAAPI', `Cache hit for ${asin}`);
      return parsed.timestamp ? parsed.data : parsed;
    }
  } catch (err) { 
    telemetry.error('PAAPI', 'SessionStorage access error', err);
    return null; 
  }
  return null;
}

function setCache(asin, data) {
  try {
    sessionStorage.setItem(CACHE_PREFIX + asin, JSON.stringify({ data, timestamp: Date.now() }));
  } catch (err) { 
    telemetry.log('PAAPI', 'SessionStorage full, skipping cache write');
  }
}

function clearCached(asin) {
  try {
    sessionStorage.removeItem(CACHE_PREFIX + asin);
  } catch (err) {
    telemetry.log('PAAPI', `Failed clearing cache for ${asin}`);
  }
}

const fallbackUrl = (asin, tag) => buildAffiliateUrl(asin, AMAZON_CONFIG.MARKETPLACE, tag || AMAZON_CONFIG.PARTNER_TAG);

const makeFallback = (asin, tag) => ({
  title:         null,
  price:         null,
  available:     true,
  image:         null,
  affiliate_url: fallbackUrl(asin, tag)
});

const generateMockData = (asin, tag) => ({
  title:         null, // Al ser null, la UI usara el product_name de gifts.json
  price:         null, // Al ser null, la UI usara el rango de precio de gifts.json
  available:     true,
  image:         null,
  affiliate_url: fallbackUrl(asin, tag),
  isMock:        true
});

export async function fetchProductData(asin, tag) {
  if (!asin || asin === 'ASIN_PLACEHOLDER') {
    return makeFallback(asin || 'unknown', tag);
  }

  if (AMAZON_CONFIG.MANUAL_PRODUCT_MODE === true) {
    telemetry.log('PAAPI', `Manual mode enabled, skipping proxy fetch for ${asin}`);
    return generateMockData(asin, tag);
  }

  if (AMAZON_CONFIG.DEBUG_MODE === true) {
    telemetry.log('PAAPI', `Using mock data for ${asin}`);
    return generateMockData(asin, tag);
  }

  const cached = getCached(asin);
  if (cached) {
    // Ignore stale demo/mock entries once the live API mode is active.
    if (cached.isMock && AMAZON_CONFIG.DEBUG_MODE !== true) {
      clearCached(asin);
    } else {
    return cached;
    }
  }

  recordCacheMiss(asin);
  const startTime = performance.now();
  const proxyUrl = AMAZON_CONFIG.API_ENDPOINT || '/api/products';
  
  telemetry.log('PAAPI', `Fetching ${asin} from proxy`);

  try {
    const res = await fetch(proxyUrl, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        asin,
        tag: tag || AMAZON_CONFIG.PARTNER_TAG
      })
    });

    const duration = performance.now() - startTime;
    telemetry.trackTiming('PAAPI_Fetch', duration, { asin });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      telemetry.error('PAAPI', `HTTP ${res.status} for ${asin}`, errBody);
      return makeFallback(asin, tag);
    }

    const data = await res.json();
    telemetry.log('PAAPI', `Success fetching ${asin}`);
    
    setCache(asin, data);
    return data;

  } catch (err) {
    telemetry.error('PAAPI', `Network error for ${asin}`, { message: err.message });
    return makeFallback(asin, tag);
  }
}

export async function fetchProductsBatch(asins, tag) {
  if (AMAZON_CONFIG.MANUAL_PRODUCT_MODE || AMAZON_CONFIG.DEBUG_MODE) {
    return asins.reduce((acc, asin) => {
      acc[asin] = generateMockData(asin, tag);
      return acc;
    }, {});
  }

  const results = {};
  const missingAsins = [];
  
  for (const asin of asins) {
    if (!asin || asin === 'ASIN_PLACEHOLDER') {
      results[asin] = makeFallback(asin || 'unknown', tag);
      continue;
    }
    const cached = getCached(asin);
    if (cached && !(cached.isMock && AMAZON_CONFIG.DEBUG_MODE !== true)) {
      results[asin] = cached;
    } else {
      missingAsins.push(asin);
      recordCacheMiss(asin);
    }
  }

  if (missingAsins.length === 0) return results;

  const proxyUrl = AMAZON_CONFIG.API_ENDPOINT || '/api/products';
  
  try {
    const res = await fetch(proxyUrl, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ asins: missingAsins, tag: tag || AMAZON_CONFIG.PARTNER_TAG })
    });

    if (!res.ok) {
      missingAsins.forEach(asin => results[asin] = makeFallback(asin, tag));
      return results;
    }

    const data = await res.json();
    missingAsins.forEach(asin => {
      const productData = data[asin] || makeFallback(asin, tag);
      setCache(asin, productData);
      results[asin] = productData;
    });

  } catch (err) {
    missingAsins.forEach(asin => results[asin] = makeFallback(asin, tag));
  }
  
  return results;
}

export async function fetchAllProducts(gifts) {
  const asinsToFetch = gifts.map(g => ({ asin: g.asin, tag: g.tag })).filter(g => g.asin);
  const chunks = [];
  for (let i = 0; i < asinsToFetch.length; i += 10) {
    chunks.push(asinsToFetch.slice(i, i + 10));
  }

  const allResults = {};
  for (const chunk of chunks) {
    const asins = chunk.map(c => c.asin);
    const tag = chunk[0].tag;
    const batchResult = await fetchProductsBatch(asins, tag);
    Object.assign(allResults, batchResult);
  }

  return gifts.map(g => ({
    asin: g.asin,
    data: allResults[g.asin] || makeFallback(g.asin, g.tag)
  }));
}