import { SITE_VARIANTS } from '../../app-config.js';
import { storeLanguagePreference } from '../config.js';
import { ENGLISH_PROFILES } from '../data/english-site-content.js';
import { ENGLISH_INFO_PATHS } from '../data/english-info-content.js';

export const LANGUAGE_PREFERENCE_KEY = 'nw_lang_pref';
export const LANGUAGE_PREFERENCE_COOKIE = 'nw_lang_pref';

export const ES_TO_EN_PROFILE_SLUGS = Object.fromEntries(
  Object.values(ENGLISH_PROFILES).map((profile) => [profile.spanishSlug, profile.slug])
);

export const EN_TO_ES_PROFILE_SLUGS = Object.fromEntries(
  Object.entries(ES_TO_EN_PROFILE_SLUGS).map(([es, en]) => [en, es])
);

function normalizePath(pathname) {
  const raw = String(pathname || '/');
  if (!raw || raw === '/') return '/';
  return raw.replace(/\/+$/, '') || '/';
}

function preserveParams(search = '', targetVariant = 'es') {
  const params = new URLSearchParams(search || '');
  params.delete('lang');
  if (targetVariant === 'es') {
    // Spanish has no US/CA market selector.
    params.delete('market');
  } else {
    const market = params.get('market');
    if (market !== 'us' && market !== 'ca') params.delete('market');
  }
  return params.toString();
}

function withQuery(path, query) {
  return query ? `${path}?${query}` : path;
}

export function getEquivalentPath(pathname = '/', search = '', targetVariant = 'es') {
  const normalized = normalizePath(pathname);
  const query = preserveParams(search, targetVariant);

  if (normalized === '/') return withQuery('/', query);

  const infoPath = normalized.replace(/\/+$/, '');
  const legalPath = targetVariant === 'en' ? ES_TO_EN_LEGAL_PATHS[infoPath] : EN_TO_ES_LEGAL_PATHS[infoPath];   if (legalPath) return withQuery(legalPath, query);   if (infoPath === '/como-funciona') return withQuery(infoPath, query);   if (targetVariant === 'en' && ENGLISH_INFO_PATHS.includes(infoPath)) return withQuery(infoPath, query);   if (targetVariant === 'es' && SPANISH_INFO_PATHS.includes(infoPath)) return withQuery(infoPath, query);

  const profileMatch = normalized.match(/^\/(perfil|profile)\/([^/]+)$/i);
  if (profileMatch) {
    const slug = decodeURIComponent(profileMatch[2]);
    if (targetVariant === 'en') {
      const enSlug = ES_TO_EN_PROFILE_SLUGS[slug] || ES_TO_EN_PROFILE_SLUGS[slug.replace(/_/g, '-')];
      if (!enSlug) return null;
      return withQuery(`/profile/${enSlug}/`, query);
    }
    const esSlug = EN_TO_ES_PROFILE_SLUGS[slug] || EN_TO_ES_PROFILE_SLUGS[slug.replace(/_/g, '-')];
    if (!esSlug) return null;
    return withQuery(`/perfil/${esSlug}/`, query);
  }

  // Only the home page, the five profile pages and the info pages above are mapped. Other pages
  // have no verified counterpart yet, so they must not be linked or redirected.
  return null;
}

export function getLanguageSwitchUrl(targetVariant = 'es', { fallbackToHome = false } = {}) {
  if (typeof window === 'undefined') return null;
  if (targetVariant !== 'es' && targetVariant !== 'en') return null;
  const equivalent = getEquivalentPath(window.location.pathname, window.location.search, targetVariant);
  const targetPath = equivalent || (fallbackToHome ? '/' : null);
  if (!targetPath) return null;
  return new URL(targetPath, SITE_VARIANTS[targetVariant].canonicalDomain).toString();
}

export function switchLanguage(targetVariant = 'es') {
  if (targetVariant !== 'es' && targetVariant !== 'en') return false;
  storeLanguagePreference(targetVariant);
  const url = getLanguageSwitchUrl(targetVariant, { fallbackToHome: true });
  if (!url || typeof window === 'undefined') return false;
  window.location.assign(url);
  return true;
}

export function getAlternateForCurrentPage() {
  if (typeof window === 'undefined') return { es: null, en: null };
  return {
    es: getLanguageSwitchUrl('es'),
    en: getLanguageSwitchUrl('en'),
  };
}

export const ES_TO_EN_LEGAL_PATHS = {
  '/sobre-nosotros': '/about-us',
  '/aviso-legal': '/legal-notice',
  '/politica-privacidad': '/privacy-policy',
  '/politica-cookies': '/cookie-policy',
};

export const EN_TO_ES_LEGAL_PATHS = Object.fromEntries(
  Object.entries(ES_TO_EN_LEGAL_PATHS).map(([es, en]) => [en, es])
);

export const SPANISH_INFO_PATHS = ['/como-funciona', ...Object.keys(ES_TO_EN_LEGAL_PATHS)];
