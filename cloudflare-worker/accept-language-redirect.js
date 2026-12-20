/**
 * Cloudflare Worker — language routing for noworries.gift / en.noworries.gift
 *
 * Rules:
 * - A stored manual preference (cookie nw_lang_pref) always wins.
 * - With no stored preference, Accept-Language decides: es -> main domain,
 *   en -> en.noworries.gift, anything else -> English.
 * - Crawlers/bots are never auto-redirected.
 * - Redirect only to an equivalent page that exists; preserve budget and
 *   filter params. If no equivalent exists, stay on the requested page.
 * - No IP inference and no redirect loops.
 *
 * Deploy with:
 *   wrangler deploy cloudflare-worker/accept-language-redirect.js --name noworries-lang-routing
 * Then add routes for *noworries.gift/* and *en.noworries.gift/*.
 */

const ES_DOMAIN = 'https://noworries.gift';
const EN_DOMAIN = 'https://en.noworries.gift';
const LANGUAGE_COOKIE = 'nw_lang_pref';

const ES_HOSTS = new Set(['noworries.gift', 'www.noworries.gift', 'es.noworries.gift']);
const EN_HOSTS = new Set(['en.noworries.gift', 'www.en.noworries.gift']);

const ES_TO_EN_PROFILE = {
  mama: 'mom',
  'amantes-de-los-animales': 'pet-lovers',
  creativos: 'book-lovers',
  'regalos-bienestar-autocuidado': 'wellness-self-care',
  bebes: 'baby-shower-new-parents',
};
const EN_TO_ES_PROFILE = Object.fromEntries(
  Object.entries(ES_TO_EN_PROFILE).map(([es, en]) => [en, es])
);

const INFO_PATHS = new Set([
  '/como-funciona', '/sobre-nosotros', '/aviso-legal', '/politica-privacidad', '/politica-cookies',
]);

const NO_REDIRECT_PREFIXES = [
  '/api/', '/ping', '/sitemap.xml', '/robots.txt', '/llms.txt', '/favicon', '/images/', '/assets/',
];

const BOT_PATTERN = /bot|crawler|spider|slurp|curl|wget|python-requests|facebookexternalhit|twitterbot|linkedinbot|bingpreview|google-extended|gptbot|claudebot|perplexitybot/i;

function normalizePath(pathname = '/') {
  const raw = String(pathname || '/');
  if (!raw || raw === '/') return '/';
  return raw.replace(/\/+$/, '') || '/';
}

function getHostVariant(hostname = '') {
  const host = String(hostname || '').toLowerCase();
  if (EN_HOSTS.has(host)) return 'en';
  if (ES_HOSTS.has(host)) return 'es';
  return null;
}

function parseCookie(cookieHeader = '', name = LANGUAGE_COOKIE) {
  const pairs = String(cookieHeader || '').split(';');
  for (const pair of pairs) {
    const [rawKey, ...rest] = pair.trim().split('=');
    if (rawKey === name) {
      try {
        return decodeURIComponent(rest.join('='));
      } catch {
        return rest.join('=');
      }
    }
  }
  return null;
}

export function getStoredLanguagePreference(cookieHeader = '') {
  const value = parseCookie(cookieHeader);
  return value === 'en' || value === 'es' ? value : null;
}

export function detectPreferredVariant(acceptLanguage = '') {
  const entries = String(acceptLanguage || '')
    .split(',')
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(';');
      const qParam = params.find((param) => param.trim().startsWith('q='));
      const q = qParam ? Number.parseFloat(qParam.trim().slice(2)) : 1;
      return { tag: tag.trim().toLowerCase(), q: Number.isFinite(q) ? q : 0, index };
    })
    .filter((entry) => entry.tag && entry.q > 0);

  const supported = entries.filter((entry) => entry.tag === 'es' || entry.tag.startsWith('es-') || entry.tag === 'en' || entry.tag.startsWith('en-'));
  if (supported.length === 0) return 'en';
  supported.sort((a, b) => (b.q - a.q) || (a.index - b.index));
  return supported[0].tag.startsWith('es') ? 'es' : 'en';
}

export function resolveRequestedVariant({ cookieHeader = '', acceptLanguage = '' } = {}) {
  return getStoredLanguagePreference(cookieHeader) || detectPreferredVariant(acceptLanguage);
}

export function getEquivalentPath(pathname = '/', search = '', targetVariant = 'en') {
  const path = normalizePath(pathname);
  const params = new URLSearchParams(search || '');
  params.delete('lang');
  if (targetVariant === 'es') {
    params.delete('market');
  } else {
    const market = params.get('market');
    if (market !== 'us' && market !== 'ca') params.delete('market');
  }
  const query = params.toString() ? `?${params.toString()}` : '';

  if (path === '/') return `/${query}`;
  const legalPath = targetVariant === 'en' ? ES_TO_EN_LEGAL[path] : EN_TO_ES_LEGAL[path]; if (legalPath) return `${legalPath}${query}`; if (path === '/como-funciona') return `${path}${query}`; if (targetVariant === 'en' && ENGLISH_INFO_PATHS.has(path)) return `${path}${query}`; if (targetVariant === 'es' && INFO_PATHS.has(path)) return `${path}${query}`;

  const match = path.match(/^\/(perfil|profile)\/([^/]+)$/i);
  if (!match) return null;

  const slug = decodeURIComponent(match[2]);
  if (targetVariant === 'en') {
    const enSlug = ES_TO_EN_PROFILE[slug] || ES_TO_EN_PROFILE[slug.replace(/_/g, '-')];
    return enSlug ? `/profile/${enSlug}/${query}` : null;
  }
  const esSlug = EN_TO_ES_PROFILE[slug] || EN_TO_ES_PROFILE[slug.replace(/_/g, '-')];
  return esSlug ? `/perfil/${esSlug}/${query}` : null;
}

export function getRedirectUrl(request) {
  const url = new URL(request.url);
  const hostVariant = getHostVariant(url.hostname);
  if (!hostVariant) return null;
  if (request.method && !['GET', 'HEAD'].includes(request.method.toUpperCase())) return null;
  if (BOT_PATTERN.test(String(request.headers.get('user-agent') || ''))) return null;
  if (NO_REDIRECT_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) return null;

  const requestVariant = resolveRequestedVariant({
    cookieHeader: request.headers.get('cookie') || '',
    acceptLanguage: request.headers.get('accept-language') || '',
  });
  if (!requestVariant || requestVariant === hostVariant) return null;

  const equivalent = getEquivalentPath(url.pathname, url.search, requestVariant);
  if (!equivalent) return null;

  const domain = requestVariant === 'en' ? EN_DOMAIN : ES_DOMAIN;
  return new URL(equivalent, domain).toString();
}

export default {
  async fetch(request) {
    const redirectUrl = getRedirectUrl(request);
    if (redirectUrl) return Response.redirect(redirectUrl, 302);
    return fetch(request);
  },
};

const ES_TO_EN_LEGAL = {
  '/sobre-nosotros': '/about-us',
  '/aviso-legal': '/legal-notice',
  '/politica-privacidad': '/privacy-policy',
  '/politica-cookies': '/cookie-policy',
};
const EN_TO_ES_LEGAL = Object.fromEntries(Object.entries(ES_TO_EN_LEGAL).map(([es, en]) => [en, es]));
const ENGLISH_INFO_PATHS = new Set(['/como-funciona', ...Object.values(ES_TO_EN_LEGAL)]);
