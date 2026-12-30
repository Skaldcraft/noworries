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
import { Pool } from 'pg';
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
import { isLinkUsable } from '../src/lib/linkCheck.js';
import { isGiftVisibleInSeason } from '../src/lib/seasonal-gifts.js';
import { ENGLISH_INFO_PAGES, getEnglishInfoPage } from '../src/data/english-info-content.js';
import { getActiveCampaign } from '../src/data/banner-schedule.js';
import {
  expandQueryTokens,
  inferRelatedProfiles,
  inferRequiredFeatureTerms,
  normalizeSpanishText,
  tokenizeQuery,
} from '../src/lib/searchSynonyms.js';
import { securityHeaders } from './middleware/securityHeaders.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ACT-001 — Startup environment check
// Warns about missing or default DB credentials but does NOT crash — the server
// can still serve static files and the SPA. DB-backed endpoints return 503 gracefully.
const DB_REQUIRED_ENV = ['PGHOST', 'PGDATABASE', 'PGUSER', 'PGPASSWORD'];
const HAS_DB_CONFIG = DB_REQUIRED_ENV.every((v) => Boolean(process.env[v]));
{
  const missing = DB_REQUIRED_ENV.filter((v) => !process.env[v]);
  if (missing.length > 0) {
    console.error(`[startup] WARNING: Missing DB environment variables: ${missing.join(', ')}`);
    console.error('[startup] DB-backed endpoints will return 503 until these are set.');
  }
  if (process.env.PGPASSWORD === 'postgres') {
    const allowDefault = process.env.ALLOW_DEFAULT_PG === 'true' || process.env.NODE_ENV === 'test';
    const msg = '[startup] PGPASSWORD is set to the default value \'postgres\'. Choose a strong password in production.';
    if (allowDefault) {
      console.error(`[startup] WARNING: ${msg} (ALLOW_DEFAULT_PG=true)`);
    } else {
      console.error(`[startup] FATAL: ${msg} Set a non-default password or set ALLOW_DEFAULT_PG=true for local dev.`);
      console.error('[startup] FATAL: Server will not start with default DB password in production.');
      process.exit(1);
    }
  }
}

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

const dbPool = new Pool({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  connectionTimeoutMillis: 5000,
  max: 10,
  idleTimeoutMillis: 30000,
});

// ACT-004 — Graceful database error handling.
// pg.Pool emits 'error' on idle client errors (network hiccup, server-side timeout).
// Without a listener, Node.js treats it as an unhandled 'error' event and
// terminates the process — causing the 429 crash-restart loop on Hostinger.
let dbHealthy = true;
dbPool.on('error', (err) => {
  console.error('[db-pool] Idle client error (pool stays alive):', err.message);
  if (!HAS_DB_CONFIG) return;
  dbHealthy = false;
  // Mark healthy again after a short delay so the next query attempt can proceed.
  // pg.Pool creates a fresh client automatically on the next acquire().
  setTimeout(() => { dbHealthy = true; }, 5000);
});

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

function getAnonymizedIp(req) {
  const rawIp = getClientIp(req);

  if (!rawIp) return null;

  // IPv4: mask last octet (e.g., 192.168.1.0)
  if (/^\d+\.\d+\.\d+\.\d+$/.test(rawIp)) {
    const parts = rawIp.split('.');
    parts[3] = '0';
    return parts.join('.');
  }

  // IPv6: keep first 4 groups only
  if (rawIp.includes(':')) {
    return rawIp.split(':').slice(0, 4).join(':') + '::';
  }

  return rawIp;
}

// Catalogue, sitemap and route caches: Passenger restarts the app on every deploy,
// so in-memory caching never serves stale data after a release.
let sitemapGiftsCache = null;
function loadSitemapGifts() {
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
    : getAllSeoPaths(loadSitemapGifts());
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
const searchLogRateLimit = createRateLimit(120, 60);  // 2 req/s
const searchInsightsRateLimit = createRateLimit(10, 60);  // 10 req/min for expensive aggregation queries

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

// Liveness check — should stay green while the process is serving requests,
// even if a downstream dependency is temporarily degraded.
app.get('/api/health', (req, res) => {
  res.json({
    status: HAS_DB_CONFIG && !dbHealthy ? 'degraded' : 'healthy',
    database: HAS_DB_CONFIG ? (dbHealthy ? 'up' : 'down') : 'not_configured',
  });
});

// Readiness check — reflects whether database-backed endpoints can serve normally.
app.get('/api/ready', (req, res) => {
  if (HAS_DB_CONFIG && !dbHealthy) {
    return res.status(503).json({ status: 'unready', reason: 'database unavailable' });
  }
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

// 1.1 Full-text search endpoint for gifts table.
app.get('/api/gifts/search', searchRateLimit, async (req, res) => {
  if (!dbHealthy) {
    return res.status(503).json({ error: 'Database temporarily unavailable. Please try again shortly.' });
  }
  const startedAt = Date.now();
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const tier = typeof req.query.tier === 'string' ? req.query.tier.trim() : '';
  const priceRange = typeof req.query.price_range === 'string' ? req.query.price_range.trim() : '';
  const recipient = typeof req.query.recipient === 'string' ? req.query.recipient.trim() : '';

  if (q.length > 200) return res.status(400).json({ error: 'Query too long.' });
  if (recipient.length > 100) return res.status(400).json({ error: 'Recipient too long.' });

  // Search cache lookup (skip for offset > 0 to keep pagination fresh)
  const cacheKey = `search:${q}|${tier}|${priceRange}|${recipient}`;
  const offset = toNonNegativeInt(req.query.offset, 0);
  if (offset === 0) {
    const cached = getCachedSearch(cacheKey);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }
  }

  const limit = Math.min(toPositiveInt(req.query.limit, DEFAULT_SEARCH_LIMIT), MAX_SEARCH_LIMIT);

  let queryTokens, expandedTokens, strictTokens, expandedQuery, relatedProfiles, requiredFeatureTerms;
  try {
    queryTokens = tokenizeQuery(q);
    expandedTokens = expandQueryTokens(queryTokens);
    strictTokens = queryTokens.filter((token) => token && token.length >= 3);
    expandedQuery = expandedTokens.join(' ');
    relatedProfiles = inferRelatedProfiles(expandedTokens);
    requiredFeatureTerms = inferRequiredFeatureTerms(expandedTokens);
  } catch (err) {
    console.error('[gifts-search] Token processing failed:', err);
    return res.status(500).json({ error: 'Search processing error.' });
  }

  const recipientLike = recipient ? `%${recipient}%` : '';

  const sql = `
    WITH normalized AS (
      SELECT
        NULLIF(trim(unaccent(lower($1::text))), '') AS normalized_query,
        NULLIF(trim(unaccent(lower($7::text))), '') AS expanded_query,
        CASE
          WHEN NULLIF(trim(unaccent(lower($7::text))), '') IS NULL THEN 0
          ELSE array_length(regexp_split_to_array(trim(unaccent(lower($7::text))), '\\s+'), 1)
        END AS query_terms,
        NULLIF(trim($2::text), '') AS tier_filter,
        NULLIF(trim($3::text), '') AS price_filter,
        NULLIF(trim($4::text), '') AS recipient_filter
    ),
    base AS (
      SELECT
        g.*,
        concat_ws(' ',
          COALESCE(g.search_text, ''),
          COALESCE(g.product_name, ''),
          COALESCE(g.recipient, ''),
          COALESCE(g.justification, ''),
          COALESCE(g.why_it_works, ''),
          CASE
            WHEN g.price_range = 'under15' THEN 'regalo barato pero resulton detalle economico'
            WHEN g.price_range = '15-35' THEN 'detalle practico de presupuesto medio'
            WHEN g.price_range = '35-70' THEN 'regalo especial sin pasarse de precio'
            WHEN g.price_range = '70-150' THEN 'regalo potente para ocasion importante'
            ELSE 'regalo util'
          END,
          CASE
            WHEN lower(g.recipient) LIKE '%amigo invisible%' THEN 'amigo invisible ultima hora detalle de compromiso'
            WHEN lower(g.recipient) LIKE '%mama%' THEN 'regalo para madre regalo para mama'
            WHEN lower(g.recipient) LIKE '%papa%' THEN 'regalo para padre regalo para papa'
            WHEN lower(g.recipient) LIKE '%abuel%' THEN 'regalo para abuelos personas mayores'
            WHEN lower(g.recipient) LIKE '%pareja%' THEN 'regalo para pareja aniversario romantico'
            ELSE 'regalo para perfil concreto'
          END,
          CASE
            WHEN g.tier = 'occasion' THEN 'cumpleanos navidad celebracion despedida'
            WHEN g.tier = 'personality' THEN 'aficiones estilo de vida gusto personal'
            ELSE 'regalo para persona concreta'
          END,
          'ahorrar tiempo y estres al elegir regalo'
        ) AS indexed_text,
        CASE
          WHEN g.id LIKE 'for-babies-%' THEN 'bebes'
          WHEN g.id LIKE 'for-kids-%' THEN 'ninos'
          WHEN g.id LIKE 'for-teens-%' THEN 'adolescentes'
          WHEN g.id LIKE 'for-grandparents-%' THEN 'abuelos'
          WHEN g.id LIKE 'for-mom-%' THEN 'mama'
          WHEN g.id LIKE 'for-dad-%' THEN 'papa'
          ELSE NULL
        END AS inferred_profile_id
      FROM gifts g
    ),
    scored AS (
      SELECT
        b.*,
        n.query_terms,
        COALESCE(array_length($11::text[], 1), 0)::int AS strict_term_count,
        COALESCE((
          SELECT COUNT(*)::int
          FROM unnest($11::text[]) AS strict_term
          WHERE to_tsvector(
            'spanish',
            concat_ws(' ',
              COALESCE(b.product_name, ''),
              COALESCE(b.recipient, ''),
              COALESCE(b.search_text, ''),
              COALESCE(b.justification, ''),
              COALESCE(b.why_it_works, '')
            )
          ) @@ plainto_tsquery('spanish', strict_term)
          OR word_similarity(
            unaccent(lower(concat_ws(' ',
              COALESCE(b.product_name, ''),
              COALESCE(b.recipient, ''),
              COALESCE(b.search_text, ''),
              COALESCE(b.justification, ''),
              COALESCE(b.why_it_works, '')
            ))),
            strict_term
          ) >= 0.88
        ), 0)::int AS strict_term_hits,
        CASE
          WHEN n.expanded_query IS NULL THEN 0::real
          ELSE ts_rank_cd(
            to_tsvector('spanish', b.indexed_text),
            websearch_to_tsquery('spanish', n.expanded_query)
          )
        END AS ts_rank,
        CASE
          WHEN n.expanded_query IS NULL THEN 0::real
          ELSE GREATEST(
            similarity(unaccent(lower(b.indexed_text)), n.expanded_query),
            word_similarity(unaccent(lower(b.indexed_text)), n.expanded_query),
            COALESCE((
              SELECT MAX(similarity(unaccent(lower(b.indexed_text)), term))
              FROM unnest($8::text[]) AS term
            ), 0::real)
          )
        END AS trigram_rank,
        CASE
          WHEN COALESCE(array_length($9::text[], 1), 0) = 0 THEN 0::real
          WHEN b.inferred_profile_id = ANY($9::text[]) THEN 0.20::real
          ELSE 0::real
        END AS profile_boost
      FROM base b
      CROSS JOIN normalized n
      WHERE (n.tier_filter IS NULL OR b.tier = n.tier_filter)
        AND (n.price_filter IS NULL OR b.price_range = n.price_filter)
        AND (n.recipient_filter IS NULL OR b.recipient ILIKE $4)
        AND (
          COALESCE(array_length($10::text[], 1), 0) = 0
          OR EXISTS (
            SELECT 1
            FROM unnest($10::text[]) AS required_term
            WHERE strpos(
              unaccent(lower(concat_ws(' ',
                COALESCE(b.product_name, ''),
                COALESCE(b.recipient, ''),
                COALESCE(b.search_text, ''),
                COALESCE(b.justification, ''),
                COALESCE(b.why_it_works, '')
              ))),
              required_term
            ) > 0
          )
        )
        AND (
          n.expanded_query IS NULL
          OR to_tsvector('spanish', b.indexed_text) @@ websearch_to_tsquery('spanish', n.expanded_query)
          OR EXISTS (
            SELECT 1
            FROM unnest($8::text[]) AS term
            WHERE length(term) >= 4
              AND to_tsvector(
                'spanish',
                concat_ws(' ', COALESCE(b.product_name, ''), COALESCE(b.recipient, ''), COALESCE(b.search_text, ''))
              ) @@ plainto_tsquery('spanish', term)
          )
          OR similarity(unaccent(lower(b.indexed_text)), n.expanded_query) >= CASE WHEN n.query_terms <= 1 THEN 0.26 ELSE 0.14 END
          OR word_similarity(unaccent(lower(b.indexed_text)), n.expanded_query) >= CASE WHEN n.query_terms <= 1 THEN 0.34 ELSE 0.18 END
          OR EXISTS (
            SELECT 1
            FROM unnest($8::text[]) AS term
            WHERE length(term) >= 4
              AND similarity(unaccent(lower(b.indexed_text)), term) >= CASE WHEN n.query_terms <= 1 THEN 0.30 ELSE 0.20 END
          )
        )
    ),
    ranked AS (
      SELECT
        s.*,
        (s.ts_rank * 0.78 + s.trigram_rank * 0.17 + s.profile_boost * 0.05) AS search_score,
        ROW_NUMBER() OVER (
          PARTITION BY COALESCE(NULLIF(s.asin, ''), md5(unaccent(lower(COALESCE(s.product_name, '')))))
          ORDER BY (s.ts_rank * 0.78 + s.trigram_rank * 0.17 + s.profile_boost * 0.05) DESC, s.id ASC
        ) AS dedupe_rank
      FROM scored s
    ),
    deduped AS (
      SELECT *
      FROM ranked
      WHERE dedupe_rank = 1
        AND (
          strict_term_count = 0
          OR strict_term_hits >= CASE
            WHEN strict_term_count = 1 THEN 1
            ELSE CEIL(strict_term_count::numeric * 0.6)::int
          END
        )
        AND (
          query_terms = 0
          OR ts_rank >= CASE WHEN query_terms <= 1 THEN 0.050 ELSE 0.030 END
          OR search_score >= CASE WHEN query_terms <= 1 THEN 0.110 ELSE 0.080 END
        )
    )
    SELECT
      *,
      COUNT(*) OVER()::int AS total_count
    FROM deduped
    ORDER BY search_score DESC, product_name ASC
    LIMIT $5 OFFSET $6;
  `;

  try {
    const { rows } = await dbPool.query(sql, [
      q,
      tier,
      priceRange,
      recipientLike,
      limit,
      offset,
      expandedQuery,
      expandedTokens,
      relatedProfiles,
      requiredFeatureTerms,
      strictTokens,
    ]);
    const total = rows[0]?.total_count ?? 0;
    const gifts = rows.map(({ total_count: _total_count, ...gift }) => gift);

    try {
      await dbPool.query(
        `
          INSERT INTO search_logs (
            query_text,
            normalized_query,
            tier_filter,
            price_range_filter,
            recipient_filter,
            returned_count,
            total_count,
            has_results,
            response_ms,
            client_session,
            request_path,
            source,
            ip_anonymized,
            user_agent
          ) VALUES (
            $1, $2, $3, $4, $5,
            $6, $7, $8, $9,
            $10, $11, $12, $13, $14
          )
        `,
        [
          q,
          q.toLowerCase(),
          tier || null,
          priceRange || null,
          recipient || null,
          gifts.length,
          total,
          total > 0,
          Date.now() - startedAt,
          String(req.headers['x-search-session'] || '').slice(0, 80) || null,
          req.path,
          'web',
          getAnonymizedIp(req),
          String(req.headers['user-agent'] || '').slice(0, 400) || null,
        ]
      );
    } catch (logError) {
      console.error('[gifts-search] Logging failed:', logError.message);
    }

    if (offset === 0 && q) {
      const payload = {
        query: q,
        expanded_query: expandedQuery || q,
        filters: {
          tier: tier || null,
          price_range: priceRange || null,
          recipient: recipient || null,
        },
        pagination: { limit, offset, total },
        gifts,
      };
      setCachedSearch(cacheKey, payload);
    }

    return res.json({
      query: q,
      expanded_query: expandedQuery || q,
      filters: {
        tier: tier || null,
        price_range: priceRange || null,
        recipient: recipient || null,
      },
      pagination: {
        limit,
        offset,
        total,
      },
      gifts,
    });
  } catch (error) {
    console.error('[gifts-search] Query failed:', error.message);
    return res.status(503).json({
      error: 'Search service unavailable.',
      code: 'SEARCH_UNAVAILABLE',
    });
  }
});

app.post('/api/search/log', searchLogRateLimit, async (req, res) => {
  try {
    const {
      query_text,
      normalized_query,
      tier_filter,
      price_range_filter,
      recipient_filter,
      returned_count,
      has_results,
      search_tier,
      client_session,
    } = req.body || {};

    if (!query_text || typeof query_text !== 'string' || query_text.trim().length < 2) {
      return res.status(400).json({ error: 'query_text required' });
    }

    await dbPool.query(
      `INSERT INTO search_logs (
        query_text, normalized_query,
        tier_filter, price_range_filter, recipient_filter,
        returned_count, total_count, has_results,
        response_ms, client_session, request_path, source,
        ip_anonymized, user_agent
      ) VALUES (
        $1, $2, $3, $4, $5,
        $6, $6, $7,
        0, $8, '/client', $9,
        $10, $11
      )`,
      [
        query_text.trim().slice(0, 200),
        (normalized_query || query_text).trim().toLowerCase().slice(0, 200),
        tier_filter || null,
        price_range_filter || null,
        recipient_filter || null,
        typeof returned_count === 'number' ? returned_count : null,
        has_results === true || has_results === false ? has_results : null,
        client_session || null,
        search_tier || 'client',
        req.ip ? req.ip.replace(/\d+$/, '0') : null,
        (req.headers['user-agent'] || '').slice(0, 300),
      ]
    );

    return res.json({ ok: true });
  } catch (err) {
    console.error('[search/log]', err.message);
    return res.status(500).json({ error: 'log_failed' });
  }
});

app.get('/api/gifts/suggest', suggestRateLimit, async (req, res) => {
  if (!dbHealthy) {
    return res.status(503).json({ error: 'Database temporarily unavailable. Please try again shortly.' });
  }
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const limit = Math.min(toPositiveInt(req.query.limit, DEFAULT_SUGGEST_LIMIT), MAX_SUGGEST_LIMIT);

  if (!q || q.length < 2) {
    return res.json({ query: q, suggestions: [] });
  }
  if (q.length > 200) {
    return res.status(400).json({ error: 'Query too long.' });
  }

  let normalized, expandedTokens;
  try {
    normalized = normalizeSpanishText(q);
    expandedTokens = expandQueryTokens(tokenizeQuery(q));
  } catch (err) {
    console.error('[gifts-suggest] Token processing failed:', err);
    return res.status(500).json({ error: 'Suggest processing error.' });
  }

  const sql = `
    WITH input AS (
      SELECT
        $1::text AS raw_query,
        unaccent(lower($1::text)) AS normalized_query,
        $2::text[] AS expanded_tokens
    ),
    candidates AS (
      SELECT
        trim(gk.keyword) AS suggestion,
        'tag'::text AS source,
        GREATEST(
          similarity(unaccent(lower(gk.keyword)), i.normalized_query),
          CASE WHEN unaccent(lower(gk.keyword)) LIKE i.normalized_query || '%' THEN 0.95 ELSE 0 END
        ) AS score
      FROM gift_keywords gk
      CROSS JOIN input i
      WHERE gk.keyword IS NOT NULL

      UNION ALL

      SELECT
        trim(s.synonym) AS suggestion,
        'synonym'::text AS source,
        GREATEST(
          similarity(unaccent(lower(s.synonym)), i.normalized_query),
          CASE WHEN unaccent(lower(s.synonym)) LIKE i.normalized_query || '%' THEN 0.90 ELSE 0 END
        ) AS score
      FROM synonyms s
      CROSS JOIN input i
      WHERE s.synonym IS NOT NULL

      UNION ALL

      SELECT
        trim(pop.query_text) AS suggestion,
        'popular'::text AS source,
        GREATEST(
          similarity(unaccent(lower(pop.query_text)), i.normalized_query),
          CASE WHEN unaccent(lower(pop.query_text)) LIKE i.normalized_query || '%' THEN 0.92 ELSE 0 END
        ) + LEAST(pop.uses * 0.02, 0.20) AS score
      FROM (
        SELECT normalized_query AS query_text, COUNT(*)::int AS uses
        FROM search_logs
        WHERE normalized_query IS NOT NULL
          AND normalized_query <> ''
          AND has_results = TRUE
        GROUP BY normalized_query
      ) pop
      CROSS JOIN input i
      WHERE pop.query_text IS NOT NULL
        AND pop.query_text <> ''

      UNION ALL

      SELECT
        trim(unnest(i.expanded_tokens)) AS suggestion,
        'intent'::text AS source,
        0.80::real AS score
      FROM input i
    )
    SELECT suggestion, source, score
    FROM (
      SELECT
        suggestion,
        source,
        score,
        ROW_NUMBER() OVER (PARTITION BY unaccent(lower(suggestion)) ORDER BY score DESC, source ASC) AS dedupe_rank
      FROM candidates
      WHERE suggestion <> ''
        AND score >= 0.22
    ) ranked
    WHERE dedupe_rank = 1
    ORDER BY score DESC, suggestion ASC
    LIMIT $3;
  `;

  try {
    const { rows } = await dbPool.query(sql, [normalized, expandedTokens, limit]);
    return res.json({
      query: q,
      suggestions: rows.map((row) => ({
        text: row.suggestion,
        source: row.source,
        score: Number(row.score || 0),
      })),
    });
  } catch (error) {
    console.error('[gifts-suggest] Query failed:', error.message);
    return res.status(503).json({
      error: 'Suggestions service unavailable.',
      code: 'SUGGESTIONS_UNAVAILABLE',
    });
  }
});

// 1.1.1 Insights endpoint for search analytics (frequent terms, combinations, no-results)
app.get('/api/search/insights', apiKeyAuth, searchInsightsRateLimit, async (req, res) => {
  const days = Math.min(toPositiveInt(req.query.days, 30), 365);
  const top = Math.min(toPositiveInt(req.query.top, 20), 100);

  try {
    const [totalsRes, frequentRes, combosRes, noResultsRes] = await Promise.all([
      dbPool.query(
        `
          SELECT
            COUNT(*)::int AS total_searches,
            COUNT(*) FILTER (WHERE has_results = FALSE)::int AS no_results_searches,
            COUNT(DISTINCT normalized_query)::int AS distinct_queries
          FROM search_logs
          WHERE created_at >= NOW() - ($1::text || ' days')::interval
        `,
        [days]
      ),
      dbPool.query(
        `
          SELECT normalized_query AS query, COUNT(*)::int AS uses
          FROM search_logs
          WHERE created_at >= NOW() - ($1::text || ' days')::interval
            AND normalized_query <> ''
          GROUP BY normalized_query
          ORDER BY uses DESC, query ASC
          LIMIT $2
        `,
        [days, top]
      ),
      dbPool.query(
        `
          SELECT
            COALESCE(tier_filter, 'all') AS tier,
            COALESCE(price_range_filter, 'all') AS price_range,
            COALESCE(NULLIF(recipient_filter, ''), 'all') AS recipient,
            COUNT(*)::int AS uses
          FROM search_logs
          WHERE created_at >= NOW() - ($1::text || ' days')::interval
          GROUP BY 1,2,3
          ORDER BY uses DESC, tier ASC, price_range ASC, recipient ASC
          LIMIT $2
        `,
        [days, top]
      ),
      dbPool.query(
        `
          SELECT normalized_query AS query, COUNT(*)::int AS misses
          FROM search_logs
          WHERE created_at >= NOW() - ($1::text || ' days')::interval
            AND has_results = FALSE
            AND normalized_query <> ''
          GROUP BY normalized_query
          ORDER BY misses DESC, query ASC
          LIMIT $2
        `,
        [days, top]
      ),
    ]);

    return res.json({
      window_days: days,
      totals: totalsRes.rows[0] || {
        total_searches: 0,
        no_results_searches: 0,
        distinct_queries: 0,
      },
      frequent_queries: frequentRes.rows,
      frequent_combinations: combosRes.rows,
      no_results_queries: noResultsRes.rows,
    });
  } catch (error) {
    console.error('[search-insights] Query failed:', error.message);
    return res.status(503).json({
      error: 'Search insights unavailable.',
      code: 'SEARCH_INSIGHTS_UNAVAILABLE',
    });
  }
});

// 1.2 New Gift Search Endpoint (search param required) — rate-limited (SEC-003)
app.get('/api/gifts', searchRateLimit, async (req, res) => {
  const searchTerm = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  if (!searchTerm) {
    return res.status(400).json({ error: 'Please provide a search term' });
  }

  const sql = `
    SELECT g.*,
           ts_rank_cd(
             to_tsvector('spanish', concat_ws(' ',
               COALESCE(g.search_text, ''),
               COALESCE(g.product_name, ''),
               COALESCE(g.recipient, ''),
               COALESCE(g.justification, ''),
               COALESCE(g.why_it_works, ''),
               'regalo rapido sin estres detalle practico regalo resulton'
             )),
             websearch_to_tsquery('spanish', unaccent(lower($1::text)))
           ) AS rank
    FROM gifts g
    WHERE to_tsvector('spanish', concat_ws(' ',
            COALESCE(g.search_text, ''),
            COALESCE(g.product_name, ''),
            COALESCE(g.recipient, ''),
            COALESCE(g.justification, ''),
            COALESCE(g.why_it_works, '')
          ))
          @@ websearch_to_tsquery('spanish', unaccent(lower($1::text)))
    ORDER BY rank DESC, g.product_name ASC
    LIMIT 20;
  `;

  try {
    const { rows } = await dbPool.query(sql, [searchTerm]);
    return res.json(rows);
  } catch (err) {
    console.error('Search error:', err.message);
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
  if (!esSeoPathsCache) {
    esSeoPathsCache = new Set(getAllSeoPaths(loadSitemapGifts()).map((p) => (p.length > 1 ? p.replace(/\/+$/, '') : p)));
  }
  if (esSeoPathsCache.has(normalized)) return true;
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
  if (HAS_DB_CONFIG) {
    dbHealthy = false;
    setTimeout(() => { dbHealthy = true; }, 10000);
  }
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
