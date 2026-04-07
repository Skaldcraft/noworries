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
import { Pool } from 'pg';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { DEPLOYMENT_CONFIG } from '../app-config.js';
import { handleProductsRequest, amazonRateLimit } from './amazon-api.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || DEPLOYMENT_CONFIG.PORT || 3000;
const DIST = join(__dirname, '..', 'dist');
const SUBPATH = DEPLOYMENT_CONFIG.BASE_PATH;
const STATIC_FILE_RE = /\.(?:js|mjs|css|map|png|jpg|jpeg|gif|webp|svg|ico|json|txt|xml|woff2?|ttf|eot)$/i;

const MAX_SEARCH_LIMIT = 100;
const DEFAULT_SEARCH_LIMIT = 24;

const dbPool = new Pool({
  host: process.env.PGHOST || '127.0.0.1',
  port: Number(process.env.PGPORT || 5433),
  database: process.env.PGDATABASE || 'appdb',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
});

function toPositiveInt(value, fallback) {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function toNonNegativeInt(value, fallback) {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

app.set('trust proxy', 1);
app.use(express.json({ limit: '16kb' }));

// HTTPS and www normalization (without apex domain redirect)
app.use((req, res, next) => {
  const rawHost = (req.headers.host || '').split(':')[0].toLowerCase();
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  const isHttps = forwardedProto === 'https' || req.secure;
  const isLocal = rawHost === 'localhost' || rawHost === '127.0.0.1';
  const hostNoWww = rawHost.startsWith('www.') ? rawHost.slice(4) : rawHost;
  const originalUrl = req.originalUrl || '/';

  if (!isLocal && (!isHttps || hostNoWww !== rawHost)) {
    return res.redirect(301, `https://${hostNoWww}${originalUrl}`);
  }

  return next();
});

// 0. Health check
app.get('/ping', (req, res) => res.send('pong'));

// 1. Amazon PA API proxy — activado cuando AMAZON_ACCESS_KEY y AMAZON_SECRET_KEY
//    están en las variables de entorno; devuelve 503 si no están configuradas.
app.post('/api/products', amazonRateLimit, handleProductsRequest);

// 1.1 Full-text search endpoint for gifts table.
app.get('/api/gifts/search', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const tier = typeof req.query.tier === 'string' ? req.query.tier.trim() : '';
  const priceRange = typeof req.query.price_range === 'string' ? req.query.price_range.trim() : '';
  const recipient = typeof req.query.recipient === 'string' ? req.query.recipient.trim() : '';

  const limit = Math.min(toPositiveInt(req.query.limit, DEFAULT_SEARCH_LIMIT), MAX_SEARCH_LIMIT);
  const offset = toNonNegativeInt(req.query.offset, 0);

  const recipientLike = recipient ? `%${recipient}%` : '';

  const sql = `
    WITH normalized AS (
      SELECT
        NULLIF(trim(unaccent(lower($1::text))), '') AS normalized_query,
        NULLIF(trim($2::text), '') AS tier_filter,
        NULLIF(trim($3::text), '') AS price_filter,
        NULLIF(trim($4::text), '') AS recipient_filter
    ),
    scored AS (
      SELECT
        g.*,
        CASE
          WHEN n.normalized_query IS NULL THEN 0::real
          ELSE ts_rank_cd(
            to_tsvector('spanish', COALESCE(g.search_text, '')),
            websearch_to_tsquery('spanish', n.normalized_query)
          )
        END AS ts_rank,
        CASE
          WHEN n.normalized_query IS NULL THEN 0::real
          ELSE similarity(COALESCE(g.search_text, ''), n.normalized_query)
        END AS trigram_rank
      FROM gifts g
      CROSS JOIN normalized n
      WHERE (n.tier_filter IS NULL OR g.tier = n.tier_filter)
        AND (n.price_filter IS NULL OR g.price_range = n.price_filter)
        AND (n.recipient_filter IS NULL OR g.recipient ILIKE $4)
        AND (
          n.normalized_query IS NULL
          OR to_tsvector('spanish', COALESCE(g.search_text, '')) @@ websearch_to_tsquery('spanish', n.normalized_query)
          OR COALESCE(g.search_text, '') % n.normalized_query
        )
    )
    SELECT
      *,
      (ts_rank * 0.85 + trigram_rank * 0.15) AS search_score,
      COUNT(*) OVER()::int AS total_count
    FROM scored
    ORDER BY search_score DESC, product_name ASC
    LIMIT $5 OFFSET $6;
  `;

  try {
    const { rows } = await dbPool.query(sql, [q, tier, priceRange, recipientLike, limit, offset]);
    const total = rows[0]?.total_count ?? 0;
    const gifts = rows.map(({ total_count: _total_count, ...gift }) => gift);

    return res.json({
      query: q,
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

// 1.2 New Gift Search Endpoint (search param required)
app.get('/api/gifts', async (req, res) => {
  const searchTerm = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  if (!searchTerm) {
    return res.status(400).json({ error: 'Please provide a search term' });
  }

  const sql = `
    SELECT g.*,
           ts_rank_cd(
             to_tsvector('spanish', COALESCE(g.search_text, '')),
             websearch_to_tsquery('spanish', unaccent(lower($1::text)))
           ) AS rank
    FROM gifts g
    WHERE to_tsvector('spanish', COALESCE(g.search_text, ''))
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

// 2. Serve static assets for the app
app.use(SUBPATH, express.static(DIST, { index: false }));

// 3. SPA Fallback for the app (root and all routes)
app.get('*', (req, res) => {
  const pathName = req.path || '/';

  // Important: never serve index.html for missing assets/API endpoints.
  // Returning HTML for a stale JS bundle breaks the app on clients with cached index files.
  if (pathName.startsWith('/api/') || STATIC_FILE_RE.test(pathName)) {
    return res.status(404).send('Not Found');
  }

  // Avoid stale HTML shell pointing to outdated hashed bundles.
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  res.sendFile(join(DIST, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
