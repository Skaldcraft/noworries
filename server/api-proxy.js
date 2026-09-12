/**
 * Static file server for Hostinger Node.js hosting.
 * Serves the Vite-built `dist/` folder under the base path.
 *
 * Hostinger build flow:
 *   1. npm run build  →  generates dist/
 *   2. node server/api-proxy.js  →  starts this server
 */

import express from 'express';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { DEPLOYMENT_CONFIG } from '../app-config.js';
import { getAllSeoPaths, toAbsoluteUrl } from '../src/lib/seo-routes.js';
import { securityHeaders } from './middleware/securityHeaders.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || DEPLOYMENT_CONFIG.PORT || 3000;

// Must match `base` in vite.config.js — trailing slash removed for Express routes
const BASE = DEPLOYMENT_CONFIG.BASE_PATH;
const DIST = join(__dirname, '..', 'dist');

app.set('trust proxy', 1);
app.use(securityHeaders);
const GIFTS_SOURCE = join(__dirname, '..', 'src', 'data', 'gifts.json');

function loadSitemapGifts() {
  try {
    return JSON.parse(fs.readFileSync(GIFTS_SOURCE, 'utf8'));
  } catch (error) {
    console.error('[sitemap] Failed to read gifts.json:', error.message);
    return [];
  }
}

function buildSitemapXml() {
  const urls = getAllSeoPaths(loadSitemapGifts())
    .map((path) => `  <url>\n    <loc>${toAbsoluteUrl(DEPLOYMENT_CONFIG.CANONICAL_DOMAIN, path)}</loc>\n  </url>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

app.get('/sitemap.xml', (_req, res) => {
  res.type('application/xml');
  res.set('Cache-Control', 'public, max-age=900');
  res.send(buildSitemapXml());
});

// 1. Serve all static assets (JS, CSS, images) from dist/
app.use(BASE, express.static(DIST, { index: false }));

// 2. SPA fallback: any route under BASE → index.html
//    Lets react-router-dom handle client-side routing
app.get(`${BASE}/*any`, (_req, res) => {
  res.sendFile(join(DIST, 'index.html'));
});

// 3. Redirect bare root to the app
app.get('/', (_req, res) => res.redirect(301, `${BASE}/`));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT} — serving ${BASE}/`);
});
