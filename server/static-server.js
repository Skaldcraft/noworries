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

function getAnonymizedIp(req) {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const rawIp = forwarded || req.ip || '';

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
  const startedAt = Date.now();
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
          WHEN n.normalized_query IS NULL THEN 0::real
          ELSE ts_rank_cd(
            to_tsvector('spanish', concat_ws(' ',
              COALESCE(g.search_text, ''),
              COALESCE(g.product_name, ''),
              COALESCE(g.recipient, ''),
              COALESCE(g.justification, ''),
              COALESCE(g.why_it_works, '')
            )),
            websearch_to_tsquery('spanish', n.normalized_query)
          )
        END AS ts_rank,
        CASE
          WHEN n.normalized_query IS NULL THEN 0::real
          ELSE similarity(concat_ws(' ',
            COALESCE(g.search_text, ''),
            COALESCE(g.product_name, ''),
            COALESCE(g.recipient, ''),
            COALESCE(g.justification, ''),
            COALESCE(g.why_it_works, '')
          ), n.normalized_query)
        END AS trigram_rank
      FROM gifts g
      CROSS JOIN normalized n
      WHERE (n.tier_filter IS NULL OR g.tier = n.tier_filter)
        AND (n.price_filter IS NULL OR g.price_range = n.price_filter)
        AND (n.recipient_filter IS NULL OR g.recipient ILIKE $4)
        AND (
          n.normalized_query IS NULL
          OR to_tsvector('spanish', concat_ws(' ',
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
          )) @@ websearch_to_tsquery('spanish', n.normalized_query)
          OR concat_ws(' ',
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
          ) % n.normalized_query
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

// 1.1.1 Insights endpoint for search analytics (frequent terms, combinations, no-results)
app.get('/api/search/insights', async (req, res) => {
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

// 1.2 New Gift Search Endpoint (search param required)
app.get('/api/gifts', async (req, res) => {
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
