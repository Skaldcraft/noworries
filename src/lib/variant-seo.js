import { SITE_VARIANTS, resolveSiteVariant } from '../../app-config.js';
import { getEquivalentPath, SPANISH_INFO_PATHS } from './language.js';
import { getEnglishProfile } from '../data/english-site-content.js';
import { ENGLISH_INFO_PATHS } from '../data/english-info-content.js';
import { getProfilePilotContent } from './profilePilotContent.js';

function normalizePath(pathname) {
  const raw = String(pathname || '/');
  if (!raw || raw === '/') return '/';
  return raw.replace(/\/+$/, '');
}

export function getVariantForHost(hostname = '') {
  return resolveSiteVariant(hostname);
}

export function getVariantDomain(variant) {
  return (SITE_VARIANTS[variant] || SITE_VARIANTS.es).canonicalDomain;
}

export function getCanonicalPath(variant, pathname = '/') {
  const normalized = normalizePath(pathname);
  const infoPath = normalized.replace(/\/+$/, '');
  if (variant === 'en' && ENGLISH_INFO_PATHS.includes(infoPath)) return infoPath; if (variant !== 'en' && SPANISH_INFO_PATHS.includes(infoPath)) return infoPath;
  // Product detail pages are shared by both variants; keep their canonical URL
  // on the host the visitor is actually using.
  const productMatch = normalized.match(/^\/producto\/([^/]+)$/i);
  if (productMatch) return `/producto/${productMatch[1]}`;
  if (variant === 'en') {
    const profileMatch = normalized.match(/^\/profile\/([^/]+)$/i);
    if (profileMatch) return getEnglishProfile(profileMatch[1])?.canonicalPath || null;
    return normalized === '/' ? '/' : null;
  }

  const profileMatch = normalized.match(/^\/perfil\/([^/]+)$/i);
  if (profileMatch) {
    const slug = profileMatch[1];
    return getProfilePilotContent(slug)?.canonicalPath || `/perfil/${slug}`;
  }
  return normalized === '/' ? '/' : null;
}

export function getCanonicalUrl(variant, pathname = '/') {
  const path = getCanonicalPath(variant, pathname);
  if (!path) return null;
  const domain = getVariantDomain(variant);
  return `${domain}${path === '/' ? '' : path}`;
}

export function getAlternateLinks(variant, pathname = '/', _search = '') {
  const targetVariant = variant === 'en' ? 'es' : 'en';
  // Hreflang points at canonical equivalents, never at filtered query states.
  // The language switcher keeps filters; search engines get one clean pair.
  const equivalent = getEquivalentPath(pathname, '', targetVariant);
  if (!equivalent) return [];
  return [{
    hreflang: SITE_VARIANTS[targetVariant].language,
    href: `${getVariantDomain(targetVariant)}${equivalent}`,
  }];
}

export function getRobotsContent(variant) {
  const config = SITE_VARIANTS[variant] || SITE_VARIANTS.es;
  return config.indexable ? 'index, follow' : 'noindex, nofollow';
}

export function getHtmlLang(variant) {
  return (SITE_VARIANTS[variant] || SITE_VARIANTS.es).language;
}
