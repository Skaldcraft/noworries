function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

function normalizeArray(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map(v => normalize(v)).filter(Boolean);
}

export function filterGiftsForBanner(allGifts, bannerFilter) {
  const indexedGifts = allGifts.map((gift, index) => ({ ...gift, __sourceIndex: index }));

  if (!bannerFilter || !bannerFilter.themes || bannerFilter.themes.length === 0) {
    return indexedGifts.slice(0, bannerFilter?.maxResults || 9);
  }

  const maxResults = bannerFilter.maxResults || 9;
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
    .slice(0, maxResults);

  if (results.length < minResults) {
    candidates = indexedGifts.filter(gift => {
      if (filterExcludeAsins.length > 0 && filterExcludeAsins.includes(normalize(gift.asin))) return false;
      return true;
    });
    results = [...candidates]
      .sort((a, b) => (b.__sourceIndex ?? 0) - (a.__sourceIndex ?? 0))
      .slice(0, maxResults);
  }

  return results;
}
