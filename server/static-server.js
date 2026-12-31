/**
 * Static file server for Hostinger Node.js hosting.
 * Serves the Vite-built `dist/` folder under the ROOT path
 * and exposes the /api/products endpoint for Amazon PA API 5.0.
 *
 * Usage:
 * 1. npm run build
 * 2. node server/static-server.js
 */

import express from 'express';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join, relative } from 'path';
import * as Sentry from '@sentry/node';
import { DEPLOYMENT_CONFIG, SITE_VARIANTS, resolveSiteVariant } from '../app-config.js';
import { handleProductsRequest, amazonRateLimit, apiKeyAuth } from './amazon-api.js';
import { getAllSeoPaths, toAbsoluteUrl } from '../src/lib/seo-routes.js';
import { getProfilePilotContent } from '../src/lib/profilePilotContent.js';
import {
  getAlternateLinks,
  getCanonicalUrl,
  getRobotsContent,
} from '../src/lib/variant-seo.js';
import { EN_TO_ES_TRANSLATED_PATHS, ES_TO_EN_TRANSLATED_PATHS, SPANISH_INFO_PATHS } from '../src/lib/language.js';
import { ENGLISH_PROFILES, ENGLISH_SITE_COPY, getEnglishDisclosure } from '../src/data/english-site-content.js';
import { ENGLISH_GIFTS } from '../src/data/english-market-gifts.js';
import { isLinkUsable, isPublished } from '../src/lib/linkCheck.js';
import { isGiftVisibleInSeason } from '../src/lib/seasonal-gifts.js';
import { ENGLISH_INFO_PAGES, getEnglishInfoPage } from '../src/data/english-info-content.js';
import { getActiveCampaign } from '../src/data/banner-schedule.js';
import { createGiftSearchEngine } from './gift-search.js';
import { securityHeaders } from './middleware/securityHeaders.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// NOTE: Hostinger Passenger (lsnode.js) loads this entrypoint via require().
// Never use top-level await here — it triggers ERR_REQUIRE_ASYNC_MODULE and 503s.
// Initialize Sentry only when SENTRY_DSN is configured.
if (process.env.SENTRY_DSN) {
  try {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV || 'production',
      tracesSampleRate: 0.1,
    });
    console.log('[startup] Sentry initialized');
  } catch (e) {
    console.warn('[sentry] failed to initialize:', e.message);
  }
}

const app = express();
const PORT = process.env.PORT || DEPLOYMENT_CONFIG.PORT || 3000;
const DIST = join(__dirname, '..', 'dist');
const SUBPATH = DEPLOYMENT_CONFIG.BASE_PATH;
const STATIC_FILE_RE = /\.(?:js|mjs|css|map|png|jpg|jpeg|gif|webp|svg|ico|json|txt|xml|woff2?|ttf|eot)$/i;
const CANONICAL_HOST = new URL(DEPLOYMENT_CONFIG.CANONICAL_DOMAIN).hostname;
const ES_HOST_REDIRECTS = new Set(
  (SITE_VARIANTS.es?.hosts || []).filter((host) => host !== CANONICAL_HOST && host !== 'localhost' && host !== '127.0.0.1')
);

const MAX_SEARCH_LIMIT = 100;
const DEFAULT_SEARCH_LIMIT = 24;
const DEFAULT_SUGGEST_LIMIT = 8;
const MAX_SUGGEST_LIMIT = 20;
const GIFTS_SOURCE = join(__dirname, '..', 'src', 'data', 'gifts.json');

function toPositiveInt(value, fallback) {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function toNonNegativeInt(value, fallback) {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function getClientIp(req) {
  return req.ip || req.socket?.remoteAddress || '';
}

// Catalogue, sitemap and route caches: Passenger restarts the app on every deploy,
// so in-memory caching never serves stale data after a release.
let giftSearchEngine = null;
function getGiftSearchEngine() {
  if (!giftSearchEngine) {
    const visibleGifts = loadGiftsCatalog()
      .filter(isPublished)
      .filter((gift) => isGiftVisibleInSeason(gift));
    giftSearchEngine = createGiftSearchEngine(visibleGifts);
  }
  return giftSearchEngine;
}

let sitemapGiftsCache = null;
function loadGiftsCatalog() {
  if (sitemapGiftsCache) return sitemapGiftsCache;
  try {
    sitemapGiftsCache = JSON.parse(fs.readFileSync(GIFTS_SOURCE, 'utf8'));
    return sitemapGiftsCache;
  } catch (error) {
    console.error('[sitemap] Failed to read gifts.json:', error.message);
    return [];
  }
}

const ENGLISH_PRODUCT_PATHS = ENGLISH_GIFTS
  .filter(isLinkUsable)
  .map((gift) => `/producto/${gift.asin}`)
  .filter((path, index, paths) => paths.indexOf(path) === index);

const ENGLISH_SITE_PATHS = [
  '/',
  ...Object.values(ENGLISH_PROFILES).map((profile) => profile.canonicalPath),
  ...ENGLISH_PRODUCT_PATHS,
  ...Object.keys(ENGLISH_INFO_PAGES),
];

const sitemapXmlCache = new Map();
function buildSitemapXml(variant = 'es') {
  if (sitemapXmlCache.has(variant)) return sitemapXmlCache.get(variant);
  // lastmod from the catalogue file mtime: the date the gift data last changed on disk.
  let lastmod;
  try { lastmod = fs.statSync(GIFTS_SOURCE).mtime.toISOString().slice(0, 10); } catch { lastmod = new Date().toISOString().slice(0, 10); }
  const domain = SITE_VARIANTS[variant]?.canonicalDomain || DEPLOYMENT_CONFIG.CANONICAL_DOMAIN;
  const paths = variant === 'en'
    ? ENGLISH_SITE_PATHS
    : getAllSeoPaths(loadGiftsCatalog()).filter((path) => path !== '/regalos-sin-estrés');
  const urls = paths
    .map((path) => `  <url>\n    <loc>${toAbsoluteUrl(domain, path)}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`)
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  sitemapXmlCache.set(variant, xml);
  return xml;
}

function buildRobotsTxt(variant = 'es') {
  const domain = SITE_VARIANTS[variant]?.canonicalDomain || DEPLOYMENT_CONFIG.CANONICAL_DOMAIN;
  const onHoldNote = !SITE_VARIANTS[variant]?.indexable
    ? '# English variant is on hold: HTML carries noindex,nofollow until phase 1 is verified.\nNoindex: /\n'
    : '';
  return `User-agent: *\n${onHoldNote}Content-Signal: search=yes, ai-train=no\nAllow: /\nDisallow: /api/\nDisallow: /admin/\nCrawl-delay: 10\n\nSitemap: ${domain}/sitemap.xml\n`;
}


app.set('trust proxy', 1);
app.use(compression());
app.use(express.json({ limit: '16kb' }));
// Favicon: the site ships an SVG icon at /favicon.svg; redirect legacy /favicon.ico requests.
app.get('/favicon.ico', (req, res) => res.redirect(302, '/favicon.svg'));

// Retired campaign page: keep old links working.
app.get('/eclipse-agosto-2026', (req, res) => res.redirect(301, '/'));

// Security headers — shared middleware (see server/middleware/securityHeaders.js)
app.use(securityHeaders);

// Rate limiters for public endpoints (per-route, per-IP).
// Each route gets its own counter so one busy endpoint doesn't starve another.
function createRateLimit(max, windowSec) {
  return rateLimit({
    windowMs: windowSec * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please wait a moment.' },
    skip: (req) => {
      // Bypass solo en dev con flag explícito — no en producción (SEC-003)
      if (process.env.ALLOW_LOCALHOST_BYPASS !== 'true') return false;
      if (process.env.NODE_ENV === 'production') return false;
      const host = (req.headers.host || '').split(':')[0];
      return host === 'localhost' || host === '127.0.0.1';
    },
    keyGenerator: (req) => getClientIp(req) || 'unknown',
    handler: (req, res) => {
      const clientIp = getClientIp(req);
      console.warn(`[rate-limit] 429 — ${req.method} ${req.path} from ${clientIp} (${req.headers['user-agent']?.slice(0,80) || 'no-ua'})`);
      res.set('X-Noworries-RateLimit', 'express-rate-limit');
      res.status(429).json({
        error: 'Too many requests. Please wait a moment.',
        source: 'app-rate-limit',
        path: req.path,
      });
    },
  });
}
const apiRateLimit      = createRateLimit(1800, 60);  // 30 req/s safety net for /api/ (per-route limiters handle granular control)
const searchRateLimit   = createRateLimit(120, 60);   // 2 req/s — was 30, kept hitting limit on active laptop usage
const suggestRateLimit  = createRateLimit(180, 60);   // 3 req/s

// HTTPS and host normalization.
app.use((req, res, next) => {
  const rawHost = (req.headers.host || '').split(':')[0].toLowerCase();
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  const isHttps = forwardedProto === 'https' || req.secure;
  const isLocal = rawHost === 'localhost' || rawHost === '127.0.0.1';
  const hostNoWww = rawHost.startsWith('www.') ? rawHost.slice(4) : rawHost;
  const originalUrl = req.originalUrl || '/';
  const targetHost = ES_HOST_REDIRECTS.has(hostNoWww) ? CANONICAL_HOST : hostNoWww;
  req.siteVariant = resolveSiteVariant(targetHost);

  if (!isLocal && (!isHttps || targetHost !== rawHost)) {
    return res.redirect(301, `https://${targetHost}${originalUrl}`);
  }

  return next();
});

// 301 redirects for merged profiles
const PROFILE_301_REDIRECTS = {
  '/perfil/manitas': '/perfil/papa/',
  '/perfil/para-manitas': '/perfil/papa/',
  '/perfil/para-lectores': '/perfil/para-creativos',
  '/perfil/para-gente-casera': '/perfil/basicos-utiles/',
  '/perfil/basicos_utiles': '/perfil/basicos-utiles/',
  '/perfil/quien_lo_tiene_todo': '/perfil/quien-lo-tiene-todo/',
  '/perfil/amigo_invisible': '/perfil/amigo-invisible/',
  '/perfil/cuidarse': '/perfil/regalos-bienestar-autocuidado/',
  '/perfil/para-cuidarse': '/perfil/regalos-bienestar-autocuidado/',
  '/perfil/ecologistas': '/perfil/regalos-bienestar-autocuidado/',
  '/perfil/para-ecologistas': '/perfil/regalos-bienestar-autocuidado/',
};
app.use((req, res, next) => {
  const target = PROFILE_301_REDIRECTS[req.path];
  if (target) return res.redirect(301, target);
  return next();
});

// 0. Health check
app.get('/ping', (req, res) => res.send('pong'));

// Liveness check
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy' });
});

// Readiness check
app.get('/api/ready', (req, res) => {
  res.json({ status: 'ready' });
});

app.get('/sitemap.xml', (req, res) => {
  res.type('application/xml');
  res.set('Cache-Control', 'public, max-age=900');
  res.send(buildSitemapXml(req.siteVariant || 'es'));
});

app.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.set('Cache-Control', 'public, max-age=900');
  res.send(buildRobotsTxt(req.siteVariant || 'es'));
});

// Global API umbrella limiter — catches all /api/ traffic before per-route limits.
app.use('/api/', apiRateLimit);

// 1. Amazon PA API proxy — activado cuando AMAZON_ACCESS_KEY y AMAZON_SECRET_KEY
//    están en las variables de entorno; devuelve 503 si no están configuradas.
app.post('/api/products', apiKeyAuth, amazonRateLimit, handleProductsRequest);

// ─── In-memory search cache ────────────────────────────────────────
const searchCache = new Map();
const SEARCH_CACHE_TTL = 60_000; // 1 minute

function getCachedSearch(key) {
  const entry = searchCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > SEARCH_CACHE_TTL) {
    searchCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCachedSearch(key, data) {
  if (searchCache.size > 200) {
    const oldest = [...searchCache.entries()].sort((a, b) => a[1].timestamp - b[1].timestamp)[0];
    if (oldest) searchCache.delete(oldest[0]);
  }
  searchCache.set(key, { data, timestamp: Date.now() });
}

// 1. Búsqueda y sugerencias en memoria sobre gifts.json (sin PostgreSQL).
app.get('/api/gifts/search', searchRateLimit, (req, res) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const tier = typeof req.query.tier === 'string' ? req.query.tier.trim() : '';
    const priceRange = typeof req.query.price_range === 'string' ? req.query.price_range.trim() : '';
    const recipient = typeof req.query.recipient === 'string' ? req.query.recipient.trim() : '';

    if (q.length > 200) return res.status(400).json({ error: 'Query too long.' });
    if (recipient.length > 100) return res.status(400).json({ error: 'Recipient too long.' });

    const limit = Math.min(toPositiveInt(req.query.limit, DEFAULT_SEARCH_LIMIT), MAX_SEARCH_LIMIT);
    const offset = toNonNegativeInt(req.query.offset, 0);
    const cacheKey = `search:${q}|${tier}|${priceRange}|${recipient}|${limit}|${offset}`;
    const cached = getCachedSearch(cacheKey);
    if (cached) return res.json({ ...cached, cached: true });

    const payload = getGiftSearchEngine().search({ q, tier, priceRange, recipient, limit, offset });
    setCachedSearch(cacheKey, payload);
    return res.json(payload);
  } catch (error) {
    console.error('[gifts-search] Search failed:', error.message);
    return res.status(500).json({ error: 'Search processing error.' });
  }
});

app.get('/api/gifts/suggest', suggestRateLimit, (req, res) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q || q.length < 2) return res.json({ query: q, suggestions: [] });
    if (q.length > 200) return res.status(400).json({ error: 'Query too long.' });

    const limit = Math.min(toPositiveInt(req.query.limit, DEFAULT_SUGGEST_LIMIT), MAX_SUGGEST_LIMIT);
    const cacheKey = `suggest:${q}|${limit}`;
    const cached = getCachedSearch(cacheKey);
    if (cached) return res.json({ ...cached, cached: true });

    const payload = getGiftSearchEngine().suggest({ q, limit });
    setCachedSearch(cacheKey, payload);
    return res.json(payload);
  } catch (error) {
    console.error('[gifts-suggest] Suggest failed:', error.message);
    return res.status(500).json({ error: 'Suggest processing error.' });
  }
});

// Legacy search alias — devuelve array de gifts (mismo shape que antes).
app.get('/api/gifts', searchRateLimit, (req, res) => {
  const searchTerm = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  if (!searchTerm) return res.status(400).json({ error: 'Please provide a search term' });
  if (searchTerm.length > 200) return res.status(400).json({ error: 'Query too long.' });

  try {
    const { gifts } = getGiftSearchEngine().search({ q: searchTerm, limit: 20, offset: 0 });
    return res.json(gifts);
  } catch (err) {
    console.error('[gifts] Search failed:', err.message);
    return res.status(500).json({ error: 'Search failed' });
  }
});

// Build metadata for automated post-deploy verification (never cached).
app.get('/build-meta.json', (req, res) => {
  try {
    const content = fs.readFileSync(join(DIST, 'build-meta.json'), 'utf8');
    res.type('application/json').set('Cache-Control', 'no-store').send(content);
  } catch {
    res.status(404).set('Cache-Control', 'no-store').json({ error: 'build metadata unavailable' });
  }
});

// 2. Serve static assets for the app
// Only hashed bundles (Vite assets/) get immutable caching. Fixed-name images and
// icons get a short TTL so content updates propagate without manual cache purges.
app.use(SUBPATH, express.static(DIST, {
  index: false,
  maxAge: 0,
  setHeaders(res, filePath) {
    if (filePath.endsWith('.html')) return;
    const relPath = relative(DIST, filePath).replaceAll('\\', '/');
    if (relPath.startsWith('assets/') || /[.-][a-f0-9]{8,}\./.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      return;
    }
    if (/\.(png|jpe?g|gif|webp|svg|ico|woff2?|ttf|eot)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=3600');
    }
  },
}));

// 3. SPA Fallback for the app (root and all routes)
function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
}

// Pilot profile pages: serve their own title, description, canonical
// and intro in the initial HTML so crawlers read them without running
// the app. The anti-blank loading block stays untouched.
function injectProfilePilotHtml(html, pathName) {
    const match = pathName.match(/^\/perfil\/([^/]+)\/?$/);
    if (!match) return html;
    const pilot = getProfilePilotContent(match[1]);
    if (!pilot) return html;
    const canonical = `https://noworries.gift${pilot.canonicalPath}`;
    const intro = pilot.introParagraphs
        .map((paragraph) => `<p style="margin: 0 0 1rem; color: #57534e">${escapeHtml(paragraph)}</p>`)
        .join('');
    const alternateLinks = getAlternateLinks('es', pilot.canonicalPath)
        .map((link) => `<link rel="alternate" hreflang="${link.hreflang}" href="${link.href}" />`)
        .join('');
    return html
        .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(pilot.metaTitle)}</title>`)
        .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escapeHtml(pilot.metaDescription)}" />`)
        .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonical}" />`)
        .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escapeHtml(pilot.metaTitle)}" />`)
        .replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escapeHtml(pilot.metaDescription)}" />`)
        .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${canonical}" />`)
        .replace(/<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${escapeHtml(pilot.metaTitle)}" />`)
        .replace(/<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${escapeHtml(pilot.metaDescription)}" />`)
        .replace('</head>', `${alternateLinks}\n  </head>`)
        .replace('>El regalo perfecto en dos pasos</h1>', `>${escapeHtml(pilot.heading)}</h1>`)
        .replace('<p style="margin: 0 0 1.5rem; color: #57534e">Solo marca presupuesto y perfil: encuentra ideas geniales para cualquier ocasión.</p>', intro);
}

function injectSpanishAlternateHtml(html, pathName) {
    const normalized = normalizeServerPath(pathName);
    if (normalized !== '/' && !SPANISH_INFO_PATHS.includes(normalized)) return html;
    const alternateLinks = getAlternateLinks('es', normalized)
        .map((link) => `<link rel="alternate" hreflang="${link.hreflang}" href="${link.href}" />`)
        .join('');
    return html.replace('</head>', `${alternateLinks}\n  </head>`);
}

// Every indexable Spanish page must declare its own canonical in the initial HTML.
// The shared index.html points at the home page, and that conflicted with the
// canonical React adds later, so Google filed these pages as alternates of the home.
function injectSpanishCanonicalHtml(html, pathName) {
    let decoded = pathName;
    try { decoded = decodeURIComponent(pathName); } catch { /* keep raw path */ }
    const normalized = normalizeServerPath(decoded);
    if (normalized === '/') return html;
    if (!getEsSeoPaths().has(normalized)) return html;
    const canonicalPath = normalized === '/regalos-sin-estrés' ? '/regalos-sin-estres' : normalized;
    const canonical = escapeHtml(toAbsoluteUrl(DEPLOYMENT_CONFIG.CANONICAL_DOMAIN, canonicalPath));
    let page = html
        .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, () => `<link rel="canonical" href="${canonical}" />`)
        .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, () => `<meta property="og:url" content="${canonical}" />`);

    const asin = normalized.match(/^\/producto\/([^/]+)$/)?.[1];
    const gift = asin && loadGiftsCatalog().find((item) => item.asin === asin && isPublished(item));
    if (gift?.product_name) {
        const title = escapeHtml(`${gift.product_name} | noworries.gift`);
        page = page
            .replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
            .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, () => `<meta property="og:title" content="${title}" />`);
    }
    return page;
}

function getEnglishSeoPage(pathName, market = 'us') {
    const normalized = normalizeServerPath(pathName);
    if (normalized === '/') {
      return {
        canonicalPath: '/',
        title: ENGLISH_SITE_COPY.home.metaTitle,
        description: ENGLISH_SITE_COPY.home.metaDescription,
        heading: ENGLISH_SITE_COPY.home.h1,
        paragraphs: [ENGLISH_SITE_COPY.home.intro, getEnglishDisclosure(market)],
      };
    }

    const profileMatch = normalized.match(/^\/profile\/([^/]+)$/i);
    const profile = profileMatch ? ENGLISH_PROFILES[profileMatch[1]] : null;
    if (profile) {
      return {
        canonicalPath: profile.canonicalPath,
        title: profile.metaTitle,
        description: profile.metaDescription,
        heading: profile.title,
        paragraphs: [...profile.introParagraphs, getEnglishDisclosure(market)],
      };
    }

    const productMatch = normalized.match(/^\/producto\/([^/]+)$/i);
    const product = productMatch
      ? ENGLISH_GIFTS.find((gift) => isLinkUsable(gift) && isGiftVisibleInSeason(gift) && gift.asin.toLowerCase() === productMatch[1].toLowerCase())
      : null;
    if (product) {
      return {
        canonicalPath: `/producto/${product.asin}`,
        title: `${product.product_name} | NoWorries`,
        description: product.justification || product.product_name,
        heading: product.product_name,
        paragraphs: [
          product.justification,
          product.why_it_works,
          getEnglishDisclosure(market),
        ].filter(Boolean),
      };
    }

    const info = getEnglishInfoPage(normalized, market);
    if (info) {
      return {
        canonicalPath: info.canonicalPath,
        title: info.metaTitle,
        description: info.metaDescription,
        heading: info.heading,
        paragraphs: [...info.paragraphs, getEnglishDisclosure(market)],
      };
    }

    return null;
}

function injectEnglishSeoHtml(html, pathName, market = 'us') {
    const seo = getEnglishSeoPage(pathName, market);
    if (!seo) {
      return html
        .replace('<html lang="es">', '<html lang="en">')
        .replace(/<title>[^<]*<\/title>/, '<title>Page not found | NoWorries</title>')
        .replace('</head>', '    <meta name="robots" content="noindex, nofollow" />\n  </head>')
        .replace('>El regalo perfecto en dos pasos</h1>', '>This gift page is not available yet</h1>');
    }
    const canonicalUrl = getCanonicalUrl('en', seo.canonicalPath);
    const title = seo.title;
    const description = seo.description;
    const heading = seo.heading;
    const intro = seo.paragraphs
      .map((paragraph) => `<p style="margin: 0 0 1rem; color: #57534e">${escapeHtml(paragraph)}</p>`)
      .join('');
    const hreflangLinks = getAlternateLinks('en', seo.canonicalPath)
      .map((link) => `<link rel="alternate" hreflang="${link.hreflang}" href="${link.href}" />`)
      .join('');
    const robots = `<meta name="robots" content="${getRobotsContent('en')}" />`;
    const englishNav = '<a href="/how-it-works">How it works</a> · <a href="/about-us">About</a> · <a href="/legal-notice">Legal</a> · <a href="/privacy-policy">Privacy</a> · <a href="/cookie-policy">Cookies</a>';

    return html
      .replace('<html lang="es">', '<html lang="en">')
      .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`)
      .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escapeHtml(description)}" />`)
      .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${canonicalUrl}" />`)
      .replace(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${escapeHtml(title)}" />`)
      .replace(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${escapeHtml(description)}" />`)
      .replace(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${canonicalUrl}" />`)
      .replace(/<meta property="og:locale" content="[^"]*"\s*\/>/, '<meta property="og:locale" content="en_US" />')
      .replace(/<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${escapeHtml(title)}" />`)
      .replace(/<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${escapeHtml(description)}" />`)
      .replace('</head>', `    ${robots}\n    ${hreflangLinks}\n  </head>`)
      .replace('>El regalo perfecto en dos pasos</h1>', `>${escapeHtml(heading)}</h1>`)
      .replace(/<nav aria-label="Información"[^>]*>[\s\S]*?<\/nav>/, `<nav aria-label="Information" style="margin: 0 0 1.5rem">${englishNav}</nav>`)
      .replace('<p style="margin: 0 0 1.5rem; color: #57534e">Solo marca presupuesto y perfil: encuentra ideas geniales para cualquier ocasión.</p>', intro)
      .replace('id="carga-inicial" style="margin: 0; color: #78716c">Cargando ideas de regalo…', 'id="carga-inicial" style="margin: 0; color: #78716c">Loading gift ideas…')
      .replace("aviso.textContent = 'Está tardando más de lo normal. Comprueba tu conexión y recarga la página; si abriste el enlace dentro de otra app, ábrelo en tu navegador.';", "aviso.textContent = 'This is taking longer than expected. Check your connection and reload; if you opened this link inside another app, open it in your browser.';")
      .replace('Esta web necesita JavaScript para mostrar las ideas de regalo. Actívalo en tu navegador o prueba con otro navegador para continuar.', 'This site needs JavaScript to show gift ideas. Enable it in your browser or try another browser to continue.');
}

function normalizeServerPath(pathName) {
  const decoded = String(pathName || '/');
  return decoded.length > 1 ? decoded.replace(/\/+$/, '') : decoded;
}

// Known SPA routes: canonical SEO paths, guide slugs (file names in src/data/guides),
// the unaccented alias and dynamic detail patterns the client validates itself.
// Anything else is a real 404 instead of a soft-404 home page.
let enKnownPathsCache = null;
let esSeoPathsCache = null;
let guideSlugsCache;

function getEsSeoPaths() {
  if (!esSeoPathsCache) {
    esSeoPathsCache = new Set(getAllSeoPaths(loadGiftsCatalog()).map((p) => (p.length > 1 ? p.replace(/\/+$/, '') : p)));
  }
  return esSeoPathsCache;
}

function isKnownRoute(pathName, variant = 'es') {
  let decoded = pathName;
  try { decoded = decodeURIComponent(pathName); } catch { /* keep raw path */ }
  const normalized = decoded.length > 1 ? decoded.replace(/\/+$/, '') : decoded;
  if (normalized === '/') return true;
  if (variant === 'en') {
    if (!enKnownPathsCache) enKnownPathsCache = new Set(ENGLISH_SITE_PATHS.map((p) => normalizeServerPath(p)));
    return enKnownPathsCache.has(normalized);
  }
  if (normalized === '/regalos-sin-estres') return true;
  if (getEsSeoPaths().has(normalized)) return true;
  if (guideSlugsCache === undefined) {
    try {
      guideSlugsCache = new Set(fs.readdirSync(join(__dirname, '..', 'src', 'data', 'guides')).filter((name) => name.endsWith('.json')).map((name) => '/' + name.slice(0, -5)));
    } catch {
      guideSlugsCache = null; // guides folder unavailable: fall through to patterns
    }
  }
  if (guideSlugsCache?.has(normalized)) return true;
  return /^\/(perfil|producto|editorial|ocasion)\/[^/]+$/.test(normalized);
}

let indexHtmlCache = null;
function getIndexHtml() {
  if (indexHtmlCache === null) indexHtmlCache = fs.readFileSync(join(DIST, 'index.html'), 'utf-8');
  return indexHtmlCache;
}

let llmsTxtCache = null;

app.get('*', (req, res) => {
  const pathName = req.path || '/'; const translatedRedirect = (req.siteVariant === 'en' ? ES_TO_EN_TRANSLATED_PATHS : EN_TO_ES_TRANSLATED_PATHS)[pathName.replace(/\/+$/, '') || '/']; if (translatedRedirect) { const queryStart = req.url.indexOf('?'); return res.redirect(301, translatedRedirect + (queryStart >= 0 ? req.url.slice(queryStart) : '')); }
  const variant = req.siteVariant || 'es';

  // Important: never serve index.html for missing assets/API endpoints.
  // Returning HTML for a stale JS bundle breaks the app on clients with cached index files.
  if (pathName.startsWith('/api/') || STATIC_FILE_RE.test(pathName)) {
    res.set('Cache-Control', 'no-store');
    return res.status(404).send('Not Found');
  }

  // Avoid stale HTML shell pointing to outdated hashed bundles.
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');

  res.set('Link', '</llms.txt>; rel="alternate"; type="text/plain"');
  const accept = String(req.headers.accept || '');
  if (pathName === '/' && accept.includes('text/markdown')) {
    try {
      if (llmsTxtCache === null) llmsTxtCache = fs.readFileSync(join(DIST, 'llms.txt'), 'utf8');
      res.set('Vary', 'Accept');
      return res.type('text/markdown; charset=utf-8').send(llmsTxtCache);
    } catch { /* fall through to HTML */ }
  }
  if (!isKnownRoute(pathName, variant)) {
    if (pathName.startsWith('/api/')) return res.status(404).json({ error: 'not_found' });
    const notFound = variant === 'en'
      ? '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Page not found | NoWorries</title></head><body><main><h1>Page not found</h1><p>That address does not exist on en.noworries.gift.</p><nav><a href="/">Home</a></nav></main></body></html>'
      : '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Página no encontrada | noworries.gift</title></head><body><main><h1>Página no encontrada</h1><p>La dirección solicitada no existe en noworries.gift.</p><nav><a href="/">Inicio</a> · <a href="/como-funciona">Cómo funciona</a> · <a href="/about-us">Sobre nosotros</a> · <a href="/legal-notice">Aviso legal</a></nav></main></body></html>';
    return res.status(404).type('html').send(notFound);
  }
  let html = getIndexHtml();
  if (variant === 'es') {
    const campaign = getActiveCampaign(new Date());
    if (campaign) {
      const text = campaign.text.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();
      const content = `${text} [${campaign.path}]`;
      html = html.replace('</head>', `<meta name="noworries:campaign" content="${content.replace(/"/g, '&quot;')}"></head>`);
    }
    html = injectSpanishAlternateHtml(html, pathName);
    html = injectSpanishCanonicalHtml(html, pathName);
  }
  const requestedMarket = String(req.query?.market || '').toLowerCase();
  const englishMarket = requestedMarket === 'ca' ? 'ca' : 'us';
  res.send(variant === 'en'
    ? injectEnglishSeoHtml(html, pathName, englishMarket)
    : injectProfilePilotHtml(html, pathName));
});

// Sentry error reporting — only active if SENTRY_DSN env var is set
// Compatible con Sentry v7 (Handlers) y v8 (setupExpressErrorHandler)
if (process.env.SENTRY_DSN) {
  try {
    if (Sentry.Handlers?.requestHandler) {
      app.use(Sentry.Handlers.requestHandler());
      app.use(Sentry.Handlers.errorHandler());
    } else if (typeof Sentry.setupExpressErrorHandler === 'function') {
      Sentry.setupExpressErrorHandler(app);
    }
  } catch (e) {
    console.warn('[sentry] failed to setup handlers:', e.message);
  }
}

// Express error middleware — catches sync throws AND forwards async rejections
// so the client always gets a response instead of hanging indefinitely.
app.use((err, req, res, _next) => {
  console.error('[express-error]', err?.message || err, err?.stack || '');
  res.status(500).json({ error: 'Internal server error. Please try again shortly.' });
});

// Global safety net: prevent any unhandled error or rejected promise from
// crashing the Node.js process. On Hostinger there is no process manager
// (no PM2, no systemd) so a crash means the site goes down until manually
// restarted from hPanel. These handlers log the problem and keep the server alive.
process.on('uncaughtException', (err) => {
  console.error('[FATAL] Uncaught exception — server kept alive:', err.message, err.stack);
});

process.on('unhandledRejection', (reason) => {
  console.error('[FATAL] Unhandled promise rejection — server kept alive:', reason);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
