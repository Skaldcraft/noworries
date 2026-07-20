/**
 * Amazon PA API 5.0 — backend handler for /api/products
 *
 * Firmado con AWS Signature V4. Las credenciales solo viven en variables de entorno;
 * nunca se exponen al cliente.
 *
 * Variables de entorno requeridas para activar:
 *   AMAZON_ACCESS_KEY  — AWS Access Key ID
 *   AMAZON_SECRET_KEY  — AWS Secret Access Key
 *
 * Mientras las variables no estén configuradas, el endpoint devuelve 503
 * y el frontend cae al fallback de datos locales de forma transparente.
 */

import crypto from 'node:crypto';
import rateLimit from 'express-rate-limit';

// --- Constantes de PAAPI por región ----------------------------------------
const ENDPOINTS = {
  'eu-west-1': 'webservices.amazon.es',
  'us-east-1': 'webservices.amazon.com',
};

const MARKETPLACES = {
  'eu-west-1': 'www.amazon.es',
  'us-east-1': 'www.amazon.com',
};

const DEFAULT_TAGS = {
  'eu-west-1': 'skaldcraft-21',
  'us-east-1': 'noworriesgift-20',
};

const PAAPI_PATH   = '/paapi5/getitems';
const PAAPI_TARGET = 'com.amazon.paapi5.v1.ProductAdvertisingAPIv1.GetItems';
const CONTENT_TYPE = 'application/json; charset=utf-8';

// Los recursos que necesitamos de cada producto
const RESOURCES = [
  'ItemInfo.Title',
  'Offers.Listings.Price',
  'Offers.Listings.Availability.Message',
  'Images.Primary.Large',
];

// --- Rate limiter: 10 req/s por IP para respetar la cuota de PAAPI -----------
export const amazonRateLimit = rateLimit({
  windowMs:       1000,
  max:            10,
  standardHeaders: true,
  legacyHeaders:  false,
  message:        { error: 'Too many requests.' },
  handler:        (req, res) => {
    const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';
    console.warn(`[rate-limit] 429 — ${req.method} ${req.path} (amazon) from ${clientIp}`);
    res.set('X-Noworries-RateLimit', 'express-rate-limit');
    res.status(429).json({
      error: 'Too many requests.',
      source: 'app-rate-limit',
      path: req.path,
    });
  },
});

// --- AWS Signature V4 helpers -----------------------------------------------
function hmac(key, data, encoding) {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest(encoding);
}

function sha256hex(data) {
  return crypto.createHash('sha256').update(data, 'utf8').digest('hex');
}

function signingKey(secret, dateStamp, region, service) {
  const kDate    = hmac('AWS4' + secret, dateStamp);
  const kRegion  = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  return hmac(kService, 'aws4_request');
}

function buildAuthorizationHeader({ accessKey, secret, region, host, body, amzDate, dateStamp }) {
  const service    = 'ProductAdvertisingAPI';
  const payloadHash = sha256hex(body);

  const canonicalHeaders =
    `content-type:${CONTENT_TYPE}\n` +
    `host:${host}\n` +
    `x-amz-date:${amzDate}\n` +
    `x-amz-target:${PAAPI_TARGET}\n`;
  const signedHeaders = 'content-type;host;x-amz-date;x-amz-target';

  const canonicalRequest = [
    'POST',
    PAAPI_PATH,
    '',              // query string vacío
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256hex(canonicalRequest),
  ].join('\n');

  const signature = hmac(signingKey(secret, dateStamp, region, service), stringToSign, 'hex');

  return (
    `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}, ` +
    `SignedHeaders=${signedHeaders}, Signature=${signature}`
  );
}

// --- Detección de región a partir del partner tag ---------------------------
function regionFromTag(tag) {
  if (!tag) return 'eu-west-1';
  return tag.endsWith('-20') ? 'us-east-1' : 'eu-west-1';
}

// --- Handler principal ------------------------------------------------------
export async function handleProductsRequest(req, res) {
  const accessKey = process.env.AMAZON_ACCESS_KEY;
  const secretKey = process.env.AMAZON_SECRET_KEY;

  if (!accessKey || !secretKey) {
    // Sin credenciales → fallback transparente para el frontend
    return res.status(503).json({
      error: 'Amazon PA API credentials not configured.',
      code:  'CREDENTIALS_MISSING',
    });
  }

  const { asins, asin, tag } = req.body ?? {};

  let targetAsins = [];
  if (Array.isArray(asins)) {
    targetAsins = asins.slice(0, 10);
  } else if (asin && typeof asin === 'string') {
    targetAsins = [asin];
  }

  if (targetAsins.length === 0 || !targetAsins.every(a => /^[A-Z0-9]{10}$/.test(a))) {
    return res.status(400).json({ error: 'Invalid or missing ASINs.' });
  }

  const region      = regionFromTag(tag);
  const host        = ENDPOINTS[region];
  const marketplace = MARKETPLACES[region];
  const partnerTag  = (tag && typeof tag === 'string') ? tag : DEFAULT_TAGS[region];

  // Timestamp en formato AWS: YYYYMMDDTHHmmssZ
  const now       = new Date();
  const amzDate   = now.toISOString().replace(/[:\-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);

  const payload = JSON.stringify({
    ItemIds:     targetAsins,
    Resources:   RESOURCES,
    PartnerTag:  partnerTag,
    PartnerType: 'Associates',
    Marketplace: marketplace,
  });

  const authorization = buildAuthorizationHeader({
    accessKey, secret: secretKey,
    region, host, body: payload, amzDate, dateStamp,
  });

  try {
    const response = await fetch(`https://${host}${PAAPI_PATH}`, {
      method:  'POST',
      headers: {
        'content-type':  CONTENT_TYPE,
        'host':          host,
        'x-amz-date':   amzDate,
        'x-amz-target': PAAPI_TARGET,
        'Authorization': authorization,
      },
      body: payload,
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`[amazon-api] PAAPI ${response.status}:`, errText);
      return res.status(502).json({ error: 'Amazon API error.', status: response.status });
    }

    const data = await response.json();
    const items = data?.ItemsResult?.Items || [];

    if (items.length === 0) {
      return res.status(404).json({ error: 'Products not found.' });
    }

    const results = {};
    items.forEach(item => {
      const currentAsin = item.ASIN;
      const title         = item.ItemInfo?.Title?.DisplayValue ?? null;
      const price         = item.Offers?.Listings?.[0]?.Price?.Amount ?? null;
      const available     = !!item.Offers?.Listings?.[0];
      const image         = item.Images?.Primary?.Large?.URL ?? null;
      const affiliate_url = `https://${marketplace}/dp/${currentAsin}/?tag=${partnerTag}`;

      results[currentAsin] = { title, price, available, image, affiliate_url };
    });

    if (asin && !asins) {
      return res.json(results[targetAsins[0]] || { error: 'Not found' });
    }

    return res.json(results);

  } catch (err) {
    console.error('[amazon-api] Network error:', err.message);
    return res.status(503).json({ error: 'Failed to reach Amazon API.' });
  }
}

/**
 * API key authentication middleware.
 * If API_KEY env var is set, requires matching x-api-key header.
 * If API_KEY is not set, acts as a no-op (safe for development).
 */
export function apiKeyAuth(req, res, next) {
  const expected = process.env.API_KEY;
  if (!expected) return next();
  const provided = req.headers['x-api-key'];
  if (!provided || provided !== expected) {
    return res.status(401).json({ error: 'Unauthorized. Provide a valid x-api-key header.' });
  }
  next();
}
