function normalize(value) {
  return String(value || '').trim().toLowerCase();
}

function normalizeArray(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map(v => normalize(v)).filter(Boolean);
}

function shuffle(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const PRICE_EXPANSION = {
  'under15': ['15-35'],
  '15-35': ['under15', '35-70'],
  '35-70': ['15-35', '70-150'],
  '70-150': ['35-70'],
};

const PROFILE_RELAX_MAP = {
  'companeros': ['mejor_amigo', 'amigo_invisible', 'basicos_utiles'],
  'amigo_invisible': ['companeros', 'mejor_amigo'],
  'mejor_amigo': ['companeros', 'amigo_invisible'],
  'basicos_utiles': ['nuevo_hogar', 'companeros'],
  'ninos': ['bebes', 'adolescentes'],
  'bebes': ['ninos'],
  'deportistas': ['viajeros', 'vidaconsciente'],
  'viajeros': ['deportistas'],
  'mama': ['pareja', 'vidaconsciente'],
  'papa': ['deportistas', 'cocinillas'],
  'pareja': ['mejor_amigo'],
  'nuevo_hogar': ['cocinillas', 'basicos_utiles'],
  'cocinillas': ['nuevo_hogar', 'vidaconsciente'],
  'creativos': ['mejor_amigo', 'vidaconsciente'],
  'vidaconsciente': ['creativos', 'deportistas'],
  'gente_tecnologica': ['para_videojugadores'],
  'para_videojugadores': ['gente_tecnologica'],
};

export function filterGiftsForBanner(allGifts, bannerFilter) {
  if (!bannerFilter || !bannerFilter.profiles || bannerFilter.profiles.length === 0) {
    return allGifts.slice(0, bannerFilter?.maxResults || 9);
  }

  const maxResults = bannerFilter.maxResults || 9;
  const minResults = bannerFilter.minResults || 4;
  const filterProfiles = normalizeArray(bannerFilter.profiles);
  const filterPrices = normalizeArray(bannerFilter.priceRanges);
  const filterGiftTypes = normalizeArray(bannerFilter.giftTypes);
  const filterExcludeTypes = normalizeArray(bannerFilter.excludeGiftTypes);
  const filterContexts = normalizeArray(bannerFilter.useContexts);
  const filterExcludeAsins = normalizeArray(bannerFilter.excludeAsins);

  function applyFilters(gifts, profiles, prices, giftTypes, excludeTypes, excludeAsins) {
    return gifts.filter(gift => {
      if (excludeAsins.length > 0 && excludeAsins.includes(normalize(gift.asin))) return false;

      const giftProfile = normalize(gift.classification?.primary_profile);
      if (profiles.length > 0 && !profiles.includes(giftProfile)) return false;

      const giftPrice = normalize(gift.price_range);
      if (prices.length > 0 && !prices.includes(giftPrice)) return false;

      if (giftTypes.length > 0) {
        const giftType = normalize(gift.classification?.gift_type);
        if (!giftTypes.includes(giftType)) return false;
      }

      if (excludeTypes.length > 0) {
        const giftType = normalize(gift.classification?.gift_type);
        if (excludeTypes.includes(giftType)) return false;
      }

      return true;
    });
  }

  function scoreAndSort(gifts, contexts) {
    const scored = gifts.map(gift => {
      const giftContexts = normalizeArray(gift.classification?.use_contexts);
      const contextScore = contexts.length > 0
        ? giftContexts.filter(c => contexts.includes(c)).length
        : 1;
      return { gift, contextScore };
    });

    const groupedByScore = {};
    scored.forEach(({ gift, contextScore }) => {
      if (!groupedByScore[contextScore]) groupedByScore[contextScore] = [];
      groupedByScore[contextScore].push(gift);
    });

    const scores = Object.keys(groupedByScore).map(Number).sort((a, b) => b - a);
    const result = [];
    for (const score of scores) {
      const giftsAtScore = groupedByScore[score];
      if (giftsAtScore.length <= maxResults - result.length) {
        result.push(...shuffle(giftsAtScore));
      } else {
        result.push(...shuffle(giftsAtScore).slice(0, maxResults - result.length));
      }
      if (result.length >= maxResults) break;
    }
    return result;
  }

  function relaxPrices(currentPrices) {
    const expanded = new Set(currentPrices);
    currentPrices.forEach(p => {
      const neighbours = PRICE_EXPANSION[p] || [];
      neighbours.forEach(n => expanded.add(n));
    });
    return [...expanded];
  }

  function relaxProfiles(currentProfiles) {
    const expanded = new Set(currentProfiles);
    currentProfiles.forEach(p => {
      const neighbours = PROFILE_RELAX_MAP[p] || [];
      neighbours.forEach(n => expanded.add(n));
    });
    return [...expanded];
  }

  let candidates = applyFilters(allGifts, filterProfiles, filterPrices, filterGiftTypes, filterExcludeTypes, filterExcludeAsins);
  let results = scoreAndSort(candidates, filterContexts);

  if (results.length < minResults && filterPrices.length > 0) {
    const relaxedPrices = relaxPrices(filterPrices);
    if (relaxedPrices.some(p => !filterPrices.includes(p))) {
      candidates = applyFilters(allGifts, filterProfiles, relaxedPrices, filterGiftTypes, filterExcludeTypes, filterExcludeAsins);
      results = scoreAndSort(candidates, filterContexts);
    }
  }

  if (results.length < minResults) {
    const relaxedProfiles = relaxProfiles(filterProfiles);
    if (relaxedProfiles.some(p => !filterProfiles.includes(p))) {
      const pricesToUse = filterPrices.length > 0 ? relaxPrices(filterPrices) : [];
      candidates = applyFilters(allGifts, relaxedProfiles, pricesToUse, filterGiftTypes, filterExcludeTypes, filterExcludeAsins);
      results = scoreAndSort(candidates, filterContexts);
    }
  }

  if (results.length < minResults) {
    candidates = applyFilters(allGifts, filterProfiles, [], filterGiftTypes, filterExcludeTypes, filterExcludeAsins);
    results = scoreAndSort(candidates, filterContexts);
  }

  if (results.length < minResults) {
    candidates = applyFilters(allGifts, [], [], filterGiftTypes, filterExcludeTypes, filterExcludeAsins);
    results = scoreAndSort(candidates, filterContexts);
  }

  return results.slice(0, maxResults);
}
