import { getProfileIdFromGiftId } from './profiles.js';

function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

function normalizeArray(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map(v => normalize(v)).filter(Boolean);
}

export function filterGiftsForBanner(allGifts, bannerFilter) {
  const indexedGifts = allGifts.map((gift, index) => ({ ...gift, __sourceIndex: index }));
  const filterProfiles = normalizeArray(bannerFilter?.profiles);
  const prioritizeProfiles = normalizeArray(bannerFilter?.prioritizeProfiles);
  const filterPriceRanges = normalizeArray(bannerFilter?.priceRanges);
  const maxResults = bannerFilter?.maxResults || null;

  // Perfiles y/o ASIN explícitos: todos sus regalos (sin tope por defecto), menos los excluidos.
  const asins = normalizeArray(bannerFilter?.asins);
  if (filterProfiles.length > 0 || asins.length > 0) {
    const excluded = normalizeArray(bannerFilter?.excludeAsins);
    const matches = indexedGifts.filter((gift) => {
      const asin = normalize(gift.asin);
      const priceRange = normalize(gift.price_range === 'under-15' ? 'under15' : gift.price_range);
      if (excluded.includes(asin)) return false;
      if (filterPriceRanges.length > 0 && !filterPriceRanges.includes(priceRange)) return false;
      return asins.includes(asin) || filterProfiles.includes(getProfileIdFromGiftId(gift.id));
    });
    return maxResults ? matches.slice(0, maxResults) : matches;
  }

  // Perfiles prioritarios: esos regalos van primero y se conserva el resto del catálogo.
  if (prioritizeProfiles.length > 0) {
    const isPriority = (gift) => prioritizeProfiles.includes(getProfileIdFromGiftId(gift.id));
    const ordered = [
      ...indexedGifts.filter(isPriority),
      ...indexedGifts.filter((gift) => !isPriority(gift)),
    ];
    return maxResults ? ordered.slice(0, maxResults) : ordered;
  }

  if (!bannerFilter || !bannerFilter.themes || bannerFilter.themes.length === 0) {
    return indexedGifts.slice(0, maxResults || 9);
  }

  const themeMaxResults = maxResults || 9;
  const minResults = bannerFilter.minResults || 4;
  const filterThemes = normalizeArray(bannerFilter.themes);
  const filterExcludeAsins = normalizeArray(bannerFilter.excludeAsins);

  function matchScore(gift, themes) {
    const giftThemes = normalizeArray(gift.bannerThemes);
    return giftThemes.filter(t => themes.includes(t)).length;
  }

  let candidates = indexedGifts.filter(gift => {
    if (filterExcludeAsins.length > 0 && filterExcludeAsins.includes(normalize(gift.asin))) return false;
    if (!matchScore(gift, filterThemes)) return false;
    return true;
  });

  let results = [...candidates]
    .sort((a, b) => {
      const sa = matchScore(a, filterThemes);
      const sb = matchScore(b, filterThemes);
      if (sb !== sa) return sb - sa;
      return (b.__sourceIndex ?? 0) - (a.__sourceIndex ?? 0);
    })
    .slice(0, themeMaxResults);

  if (results.length < minResults) {
    candidates = indexedGifts.filter(gift => {
      if (filterExcludeAsins.length > 0 && filterExcludeAsins.includes(normalize(gift.asin))) return false;
      return true;
    });
    results = [...candidates]
      .sort((a, b) => (b.__sourceIndex ?? 0) - (a.__sourceIndex ?? 0))
      .slice(0, themeMaxResults);
  }

  return results;
}
