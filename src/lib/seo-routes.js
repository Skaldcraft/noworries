export const PROFILE_ID_BY_GIFT_PREFIX = {
  'for-couple': 'pareja',
  'for-mom': 'mama',
  'for-dad': 'papa',
  'for-babies': 'bebes',
  'for-kids': 'ninos',
  'for-teens': 'adolescentes',
  'for-grandparents': 'abuelos',
  'for-best-friend': 'mejor_amigo',
  'for-coworker': 'companeros',
  'for-selfcare': 'vidaconsciente',
  'for-fitness': 'deportistas',
  'for-traveler': 'viajeros',
  'for-petowner': 'mascotas',
  'for-techies': 'gente_tecnologica',
  'for-gamers': 'para_videojugadores',
  'for-diy': 'papa',
  'for-newparents': 'bebes',
  'new-home': 'nuevo_hogar',
  'new-job': 'nueva_etapa',
  'for-cooks': 'cocinillas',
  'for-creative-persons': 'creativos',
  'for-readers': 'creativos',
  'for-eco-friendly': 'vidaconsciente',
  'for-invisible-friend': 'amigo_invisible',
  'farewell': 'nueva_etapa',
  'small-gift': 'sin_ocasion_especial',
  'just-because': 'sin_ocasion_especial',
  'for-sinocasionespecial': 'sin_ocasion_especial',
  'for-someone-who-has-everything': 'quien_lo_tiene_todo',
  'basicos-utiles': 'basicos_utiles',
};

export const PROFILE_SLUG_OVERRIDES = {
  vidaconsciente: 'regalos-bienestar-autocuidado',
  sin_ocasion_especial: 'sin-ocasion-especial',
  nueva_etapa: 'nueva-etapa',
  mascotas: 'amantes-de-los-animales',
};

export const STATIC_SEO_PATHS = [
  '/',
  '/como-funciona',
  '/regalos-sin-estres',
  '/regalos-sin-estrés',
  '/ocasion/nueva-etapa',
  '/editorial/regalos-despedida',
  '/editorial/regalos-nuevo-trabajo',
  '/editorial/regalos-para-gamers',
  '/mundial-futbol-2026',
  '/eclipse-agosto-2026',
  '/aviso-legal',
  '/politica-privacidad',
  '/politica-cookies',
];

export function isValidAsin(asin) {
  const normalized = String(asin || '').trim();
  if (!normalized || normalized === 'ASIN' || normalized === 'ASIN_PLACEHOLDER') return false;
  return /^[A-Z0-9]{10}$/i.test(normalized);
}

export function getProfileIdFromGiftRouteId(giftId) {
  const id = String(giftId || '');
  const prefix = Object.keys(PROFILE_ID_BY_GIFT_PREFIX).find((candidate) => id.startsWith(candidate));
  return prefix ? PROFILE_ID_BY_GIFT_PREFIX[prefix] : null;
}

export function getProfileSlugForSeo(profileId) {
  return PROFILE_SLUG_OVERRIDES[profileId] || profileId;
}

export function buildProfilePath(profileId) {
  if (!profileId) return null;
  return `/perfil/${getProfileSlugForSeo(profileId)}`;
}

export function buildProfilePathFromGiftId(giftId) {
  return buildProfilePath(getProfileIdFromGiftRouteId(giftId));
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

  for (const gift of gifts) {
    const profilePath = buildProfilePathFromGiftId(gift?.id);
    const productPath = buildProductPath(gift?.asin);

    if (profilePath) paths.add(profilePath);
    if (productPath) paths.add(productPath);
  }

  return [...paths].sort((left, right) => left.localeCompare(right, 'es'));
}