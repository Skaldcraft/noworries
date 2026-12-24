import { getProfileIdFromGiftId, getProfileSlug } from './profiles.js';
import { getProfilePilotContent } from './profilePilotContent.js';
import { isLinkUsable } from './linkCheck.js';

export const STATIC_SEO_PATHS = [
  '/',
  '/como-funciona',
  '/sobre-nosotros',
  '/regalos-sin-estres',
  '/regalos-sin-estrés',
  '/ocasion/nueva-etapa',
  '/editorial/regalos-despedida',
  '/editorial/regalos-nuevo-trabajo',
  '/editorial/regalos-para-gamers',
  '/aviso-legal',
  '/politica-privacidad',
  '/politica-cookies',
];

export function isValidAsin(asin) {
  const normalized = String(asin || '').trim();
  if (!normalized || normalized === 'ASIN' || normalized === 'ASIN_PLACEHOLDER') return false;
  return /^[A-Z0-9]{10}$/i.test(normalized);
}

export function getProfileSlugForSeo(profileId) {
  return getProfileSlug(profileId);
}

export function buildProfilePath(profileId) {
  if (!profileId) return null;
  return getProfilePilotContent(getProfileSlugForSeo(profileId))?.canonicalPath || `/perfil/${getProfileSlugForSeo(profileId)}`;
}

export function buildProfilePathFromGiftId(giftId) {
  return buildProfilePath(getProfileIdFromGiftId(String(giftId || '')));
}

export function buildProductPath(asin) {
  if (!isValidAsin(asin)) return null;
  return `/producto/${String(asin).trim()}`;
}

export function toAbsoluteUrl(baseUrl, path) {
  const base = String(baseUrl || '').replace(/\/+$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export function getAllSeoPaths(gifts = []) {
  const paths = new Set(STATIC_SEO_PATHS);

  for (const gift of gifts.filter(isLinkUsable)) {
    const profilePath = buildProfilePathFromGiftId(gift?.id);
    const productPath = buildProductPath(gift?.asin);

    if (profilePath) paths.add(profilePath);
    if (productPath) paths.add(productPath);
  }

  return [...paths].sort((left, right) => left.localeCompare(right, 'es'));
}
