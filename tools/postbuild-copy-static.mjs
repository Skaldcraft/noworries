import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { SITE_VARIANTS } from '../app-config.js';
import { getAllSeoPaths, toAbsoluteUrl } from '../src/lib/seo-routes.js';

const root = process.cwd();
const targetDir = path.join(root, 'dist');
fs.mkdirSync(targetDir, { recursive: true });

// Copy landing page
const source = path.join(root, 'regalos_sin_estres.html');
const target = path.join(targetDir, 'regalos_sin_estres.html');
if (fs.existsSync(source)) {
  fs.copyFileSync(source, target);
  console.log('[postbuild] Copied landing to dist:', target);
} else {
  console.warn('[postbuild] Source file not found:', source);
}

// Copy .htaccess
const htaccessSource = path.join(root, 'public', '.htaccess');
const htaccessTarget = path.join(targetDir, '.htaccess');
if (fs.existsSync(htaccessSource)) {
  fs.copyFileSync(htaccessSource, htaccessTarget);
  console.log('[postbuild] Copied .htaccess to dist:', htaccessTarget);
}

// Generate a fresh ES sitemap as a static fallback. server/static-server.js serves
// variant-aware /sitemap.xml dynamically, so this file is only used if dist is
// deployed on static hosting without the Node server.
const giftsSource = path.join(root, 'src', 'data', 'gifts.json');
const gifts = JSON.parse(fs.readFileSync(giftsSource, 'utf8'));
let lastmod;
try {
  lastmod = fs.statSync(giftsSource).mtime.toISOString().slice(0, 10);
} catch {
  lastmod = new Date().toISOString().slice(0, 10);
}
const domain = SITE_VARIANTS.es.canonicalDomain;
const urls = getAllSeoPaths(gifts)
  .map((urlPath) => `  <url>\n    <loc>${toAbsoluteUrl(domain, urlPath)}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
  .join('\n');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
fs.writeFileSync(path.join(targetDir, 'sitemap.xml'), sitemap, 'utf8');
console.log('[postbuild] Generated dist/sitemap.xml');

// Build metadata so post-deploy smoke checks can verify which commit is live.
let commit = process.env.GITHUB_SHA || null;
try {
  commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || commit;
} catch {
  // git not available in the build directory: keep GITHUB_SHA fallback.
}
fs.writeFileSync(
  path.join(targetDir, 'build-meta.json'),
  JSON.stringify({ commit, builtAt: new Date().toISOString() }) + '\n',
  'utf8',
);
console.log(`[postbuild] Generated dist/build-meta.json (commit ${commit || 'unknown'})`);
