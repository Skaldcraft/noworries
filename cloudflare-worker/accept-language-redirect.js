/**
 * Cloudflare Worker — Accept-Language redirect
 *
 * Deploy on noworries.gift / www.noworries.gift
 * If the visitor's primary language is English, redirect to en.noworries.gift.
 * Spanish (es) and all other languages pass through to origin.
 *
 * Deployment:
 *   npm install -g wrangler
 *   wrangler login
 *   wrangler deploy cloudflare-worker/accept-language-redirect.js --name noworries-lang-redirect
 *   Then in Cloudflare Dashboard → Workers & Routes → add route:
 *     *noworries.gift/*  (or both noworries.gift/* and www.noworries.gift/*)
 */

// Languages that should be redirected to the English subdomain.
// Accept-Language values are ISO 639-1 codes (case-insensitive).
const ENGLISH_LANGS = new Set(['en', 'en-us', 'en-gb', 'en-au', 'en-ca', 'en-in']);

// Subdomain where the English variant lives.
const EN_DOMAIN = 'https://en.noworries.gift';

// Routes that should never be redirected (e.g., API calls, health checks).
const NO_REDIRECT_PREFIXES = ['/api/', '/ping', '/sitemap.xml', '/robots.txt'];

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const hostname = url.hostname;

    // 1. Never redirect if already on the English subdomain.
    if (hostname === 'en.noworries.gift') {
      return fetch(request);
    }

    // 2. Never redirect static assets or API routes.
    for (const prefix of NO_REDIRECT_PREFIXES) {
      if (url.pathname.startsWith(prefix)) {
        return fetch(request);
      }
    }

    // 3. Check Accept-Language header.
    const acceptLang = request.headers.get('Accept-Language') || '';
    const primaryLang = acceptLang.split(',')[0]?.split(';')[0]?.trim().toLowerCase() || '';

    if (primaryLang && ENGLISH_LANGS.has(primaryLang)) {
      // Redirect to English subdomain, preserving path + query.
      const dest = `${EN_DOMAIN}${url.pathname}${url.search}`;
      return Response.redirect(dest, 302);
    }

    // 4. Default: pass through to origin.
    return fetch(request);
  },
};
