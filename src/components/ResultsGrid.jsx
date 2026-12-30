import { Search, X } from 'lucide-react';
import { MemoGiftCard } from '@/components/GiftCard';
import { getProfileIdFromGiftId, getLatestPerProfileRange, profileSegmentById, profileGroupMap, PROFILE_DISPLAY_ORDER, normalizePriceRange, getPriceRank, profileDisplayLabels } from '@/lib/profiles';
import { Link } from 'react-router-dom';
import { buildProfilePathFromGiftId } from '@/lib/seo-routes';
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { BUDGET_RANGE_MAP } from '@/config';
import { isGiftVisibleInSeason } from '@/lib/seasonal-gifts';
import {
  SEARCH_STOP_TERMS,
  SEARCH_SYNONYMS_MAP,
  expandQueryTokens,
  inferRequiredFeatureTerms,
  isLikelyTypoMatch,
  normalizeSpanishText,
  tokenizeQuery,
} from '@/lib/searchSynonyms';



function GiftCardSkeleton() {
  return (
    <article className="nw-gift-card nw-gift-card--skeleton">
      <div className="nw-skeleton-box nw-skeleton-box--image" />
      <div className="nw-skeleton-box nw-skeleton-box--line" />
      <div className="nw-skeleton-box nw-skeleton-box--line-short" />
    </article>
  );
}

function productDedupeKey(gift) {
  const asin = String(gift?.asin || '').trim().toLowerCase();
  if (asin) return `asin::${asin}`;

  const normalizedName = normalizeSpanishText(gift?.product_name || '');
  if (normalizedName) return `name::${normalizedName}`;

  return `id::${gift?.id || Math.random().toString(36).slice(2)}`;
}

// Build a searchable string from product-specific fields only (no editorial text)
function buildGiftCorpus(gift) {
  const terms = Array.isArray(gift.searchTerms)
    ? gift.searchTerms
    : typeof gift.searchTerms === 'string'
      ? gift.searchTerms.split(',').map((t) => t.trim())
      : [];
  return normalizeSpanishText([gift.product_name || '', ...terms].join(' '));
}

// Get all acceptable forms of a token: itself + direct synonyms from the map
function getTokenForms(token) {
  const forms = new Set([token]);
  (SEARCH_SYNONYMS_MAP[token] || []).forEach((s) => forms.add(normalizeSpanishText(s)));
  return [...forms];
}

// Check if a query token matches a corpus entry (exact, prefix, or 1-edit typo)
function tokenMatchesEntry(token, entry) {
  if (entry === token) return true;
  if (token.length >= 4 && entry.startsWith(token)) return true; // 'auricular' -> 'auriculares'
  if (entry.length >= 4 && token.startsWith(entry)) {
    const suffix = token.slice(entry.length);
    if (suffix === 's' || suffix === 'es') return true; // 'mantas' -> 'manta', 'relojes' -> 'reloj'
  }
  if (token.length >= 4 && entry.length >= 4) return isLikelyTypoMatch(token, entry);
  return false;
}

function ResultsGridInner({
  gifts,
  searchGifts,
  autocompleteSuggestions = [],
  recentSearches = [],
  productDataMap,
  isLoading,
  loadingProducts,
  searchQuery,
  onSearchQueryChange,
  budget,
  tier,
  profileId,
  isServerSearchActive = false,
  canLoadMore = false,
  isLoadingMore = false,
  onLoadMore,
  serverShownCount = 0,
  serverTotalCount = 0,
  onFetchProducts,
  bannerTitle = '',
  bannerPrioritizeProfiles = null,
  disableServerLogs = false,
}) {
  const loadMoreRef = useRef(null);
  const logTimerRef = useRef(null);
  const filterSourceGifts = Array.isArray(searchGifts) && searchGifts.length > 0 ? searchGifts : gifts;

  // Log client-side searches to the server after the user stops typing (1.5 s debounce).
  // Only fires when server search is NOT active (those are already logged server-side).
  const logClientSearch = useCallback((query, resultCount, tier) => {
    if (!query.trim() || isServerSearchActive || disableServerLogs) return;
    fetch('/api/search/log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query_text: query.trim(),
        normalized_query: query.trim().toLowerCase(),
        tier_filter: tier || null,
        price_range_filter: budget !== 'all' ? budget : null,
        recipient_filter: profileId !== 'all' ? profileId : null,
        returned_count: resultCount,
        has_results: resultCount > 0,
        search_tier: tier || 'client',
        client_session: null,
      }),
    }).catch(() => { /* silent — never block the UI */ });
  }, [isServerSearchActive, budget, profileId]);

  const PRICE_RANK = { under15: 0, '15-35': 1, '35-70': 2, '70-150': 3 };

  const filteredByFilters = useMemo(() => {
    const budgetRange = BUDGET_RANGE_MAP[budget] || budget;

    const matched = filterSourceGifts.filter((gift) => {
      if (!isGiftVisibleInSeason(gift)) return false;
      // Always derive normalized profileId for filtering
      const normalizedProfileId = getProfileIdFromGiftId(gift.id);
      const giftTier = profileSegmentById[normalizedProfileId] || gift.tier || 'all';
      const tierMatch = tier === 'all' || giftTier === tier;

      const giftPriceRange = normalizePriceRange(gift.price_range);
      const budgetMatch = budget === 'all' || giftPriceRange === budgetRange;
      // Resolve aggregate profiles (e.g. nueva_etapa = despedida + nuevo_trabajo)
      const resolvedProfiles = profileGroupMap[profileId] || [profileId];
      const profileMatch = profileId === 'all' || !profileId || resolvedProfiles.includes(normalizedProfileId);

      return tierMatch && budgetMatch && profileMatch;
    });

    // Cuando hay perfil filtrado, mantenemos featured+fecha pero dentro del mismo perfil.
    // Para perfil único, el orden de perfil no afecta (todos son del mismo).
    if (profileId !== 'all' && profileId) {
      matched.sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        const dateA = a.date_added ? new Date(a.date_added).getTime() : 0;
        const dateB = b.date_added ? new Date(b.date_added).getTime() : 0;
        return dateB - dateA;
      });

      const groups = new Map();
      for (const gift of matched) {
        const range = normalizePriceRange(gift.price_range);
        if (!groups.has(range)) groups.set(range, []);
        const group = groups.get(range);
        group.push(gift);
      }

      const PRICE_ORDER = ['under15', '15-35', '35-70', '70-150'];
      const result = [];
      for (const range of PRICE_ORDER) {
        const group = groups.get(range);
        if (group) result.push(...group);
      }
      return result;
    }

    // Regla permanente: sin filtro de perfil, ordenar siempre por PROFILE_DISPLAY_ORDER
    // (mismo orden que "Todos los perfiles" en homepage). Esto hace que cualquier
    // filtro (presupuesto, tier, búsqueda) mantenga el orden canónico de perfiles.
    // Si el banner activo declara perfiles prioritarios, estos van primero.
    const priorityProfiles = Array.isArray(bannerPrioritizeProfiles)
      ? bannerPrioritizeProfiles.map((p) => String(p || '').trim().toLowerCase()).filter(Boolean)
      : [];
    const priorityRank = (gift) => {
      const index = priorityProfiles.indexOf(getProfileIdFromGiftId(gift.id));
      return index === -1 ? priorityProfiles.length : index;
    };

    return [...matched].sort((a, b) => {
      const ra = priorityRank(a);
      const rb = priorityRank(b);
      if (ra !== rb) return ra - rb;
      const pa = getProfileIdFromGiftId(a.id) || a.recipient || '';
      const pb = getProfileIdFromGiftId(b.id) || b.recipient || '';
      const oa = PROFILE_DISPLAY_ORDER.indexOf(pa);
      const ob = PROFILE_DISPLAY_ORDER.indexOf(pb);
      const diff = (oa === -1 ? 999 : oa) - (ob === -1 ? 999 : ob);
      if (diff !== 0) return diff;
      const priceA = PRICE_RANK[a.price_range === 'under-15' ? 'under15' : a.price_range] ?? 99;
      const priceB = PRICE_RANK[b.price_range === 'under-15' ? 'under15' : b.price_range] ?? 99;
      if (priceA !== priceB) return priceA - priceB;
      return 0;
    });
  }, [bannerPrioritizeProfiles, budget, filterSourceGifts, profileId, tier]);



  // Tier A: ALL query tokens must match in product_name + searchTerms (strict AND).
  // Used as primary results and as the base for similar suggestions.
  const tierAGifts = useMemo(() => {
    if (!searchQuery.trim() || isServerSearchActive) return [];

    const cleanTokens = tokenizeQuery(searchQuery).filter(
      (t) => t && !SEARCH_STOP_TERMS.has(t)
    );
    if (cleanTokens.length === 0) return [];

    const requiredFeatureTerms = inferRequiredFeatureTerms(cleanTokens);

    return filteredByFilters.filter((gift) => {
      const corpus = buildGiftCorpus(gift);

      if (requiredFeatureTerms.length > 0) {
        if (!requiredFeatureTerms.some((term) => corpus.includes(term))) return false;
      }

      const corpusTokens = corpus.split(' ').filter(Boolean);
      return cleanTokens.every((token) =>
        getTokenForms(token).some((form) =>
          corpusTokens.some((entry) => tokenMatchesEntry(form, entry))
        )
      );
    });
  }, [searchQuery, filteredByFilters, isServerSearchActive]);

  const visibleGifts = useMemo(() => {
    if (!searchQuery.trim()) return filteredByFilters;

    const cleanTokens = tokenizeQuery(searchQuery).filter(
      (t) => t && !SEARCH_STOP_TERMS.has(t)
    );
    if (cleanTokens.length === 0) return filteredByFilters;

    // Apply client-side keyword filter as safety net regardless of server search.
    // This prevents unrelated products from appearing when the server returns a superset.
    const clientTierA = filteredByFilters.filter((gift) => {
      const corpus = buildGiftCorpus(gift);
      const corpusTokens = corpus.split(' ').filter(Boolean);
      return cleanTokens.every((token) =>
        getTokenForms(token).some((form) =>
          corpusTokens.some((entry) => tokenMatchesEntry(form, entry))
        )
      );
    });

    // When server search is active, prefer server results but filter through client keywords.
    if (isServerSearchActive) {
      if (clientTierA.length > 0) return clientTierA;
      return filteredByFilters;
    }

    // Tier A (strict AND): use if any results found
    if (tierAGifts.length > 0) return tierAGifts;

    // Tier B fallback (broad ANY with synonyms): when Tier A finds nothing
    const requiredFeatureTerms = inferRequiredFeatureTerms(cleanTokens);
    const expandedTokens = expandQueryTokens(cleanTokens).filter(
      (t) => t && !SEARCH_STOP_TERMS.has(t)
    );

    return filteredByFilters.filter((gift) => {
      const corpus = buildGiftCorpus(gift);

      if (requiredFeatureTerms.length > 0) {
        if (!requiredFeatureTerms.some((term) => corpus.includes(term))) return false;
      }

      const corpusTokens = corpus.split(' ').filter(Boolean);
      return expandedTokens.some((token) => {
        const normalizedToken = normalizeSpanishText(token);
        if (!normalizedToken) return false;
        return corpusTokens.some((entry) => tokenMatchesEntry(normalizedToken, entry));
      });
    });
  }, [searchQuery, filteredByFilters, isServerSearchActive, tierAGifts]);

  // Similar suggestions: gifts not in Tier A results that share searchTerms keywords.
  // Only shown when Tier A has a small result set (≤ 6) so suggestions add real value.
  const similarGifts = useMemo(() => {
    if (!searchQuery.trim() || isServerSearchActive || tierAGifts.length === 0 || tierAGifts.length > 6) {
      return [];
    }

    const primaryIds = new Set(tierAGifts.map((g) => g.id));

    const resultKeywords = new Set();
    tierAGifts.forEach((gift) => {
      const terms = Array.isArray(gift.searchTerms) ? gift.searchTerms : [];
      terms.forEach((t) => resultKeywords.add(normalizeSpanishText(t)));
    });
    if (resultKeywords.size === 0) return [];

    return filteredByFilters
      .filter((g) => !primaryIds.has(g.id))
      .map((g) => {
        const terms = Array.isArray(g.searchTerms)
          ? g.searchTerms.map((t) => normalizeSpanishText(t))
          : [];
        const shared = terms.filter((t) => resultKeywords.has(t)).length;
        return { gift: g, shared };
      })
      .filter(({ shared }) => shared >= 1)
      .sort((a, b) => b.shared - a.shared)
      .slice(0, 4)
      .map(({ gift }) => gift);
  }, [searchQuery, filteredByFilters, tierAGifts, isServerSearchActive]);

  // Debounced search log: fires 1.5 s after the user stops typing.
  useEffect(() => {
    clearTimeout(logTimerRef.current);
    if (!searchQuery.trim() || isServerSearchActive) return;
    logTimerRef.current = setTimeout(() => {
      const tier = tierAGifts.length > 0 ? 'A' : (visibleGifts.length > 0 ? 'B' : 'none');
      logClientSearch(searchQuery, visibleGifts.length, tier);
    }, 1500);
    return () => clearTimeout(logTimerRef.current);
  }, [searchQuery, visibleGifts.length, tierAGifts.length, isServerSearchActive, logClientSearch]);

  const isLandingView = searchQuery.trim().length === 0
    && (tier === 'all' || !tier)
    && (budget === 'all' || !budget)
    && (profileId === 'all' || !profileId)
    && !bannerTitle;

  const dedupedVisibleGifts = useMemo(() => {
    const seen = new Set();
    const deduped = [];

    visibleGifts.forEach((gift) => {
      const key = productDedupeKey(gift);
      if (seen.has(key)) return;
      seen.add(key);
      deduped.push(gift);
    });

    // Safety net only for unfiltered landing view.
    if (!isLandingView) {
      return deduped;
    }

    // Landing view: keep the **last** (newest) product per profile+price range.
    // Delegated to profiles.js for a single source of truth.
    return getLatestPerProfileRange(deduped);
  }, [budget, isLandingView, profileId, searchQuery, tier, visibleGifts]);

  const flatOrderedGifts = useMemo(() => {
    if (!isLandingView) return dedupedVisibleGifts;
    // Regla permanente: landing view también respeta PROFILE_DISPLAY_ORDER
    // Agrupa por perfil y ordena grupos según "Todos los perfiles"
    const groups = new Map();
    dedupedVisibleGifts.forEach((gift) => {
      const profile = getProfileIdFromGiftId(gift.id) || 'unknown';
      if (!groups.has(profile)) groups.set(profile, []);
      groups.get(profile).push(gift);
    });
    const orderedProfiles = [...groups.keys()].sort((a, b) => {
      const oa = PROFILE_DISPLAY_ORDER.indexOf(a);
      const ob = PROFILE_DISPLAY_ORDER.indexOf(b);
      return (oa === -1 ? 999 : oa) - (ob === -1 ? 999 : ob);
    });
    // Dentro de cada perfil, de menor a mayor precio.
    const rank = (gift) => getPriceRank(normalizePriceRange(gift.price_range));
    return orderedProfiles.flatMap((p) => [...groups.get(p)].sort((a, b) => rank(a) - rank(b)));
  }, [dedupedVisibleGifts, isLandingView]);

  useEffect(() => {
    if (onFetchProducts && dedupedVisibleGifts.length > 0) {
      onFetchProducts([...dedupedVisibleGifts, ...similarGifts]);
    }
  }, [dedupedVisibleGifts, similarGifts, onFetchProducts]);

  // Portada: en la última ficha de cada perfil, enlace a todos sus regalos si hay más.
  const profileLinks = useMemo(() => {
    const links = new Map();
    if (!isLandingView) return links;
    const countByProfile = (list) => list.reduce((acc, gift) => {
      const profile = getProfileIdFromGiftId(gift.id);
      return acc.set(profile, (acc.get(profile) || 0) + 1);
    }, new Map());
    const totals = countByProfile(filteredByFilters);
    const shown = countByProfile(flatOrderedGifts);
    flatOrderedGifts.forEach((gift, index) => {
      const profile = getProfileIdFromGiftId(gift.id);
      const next = flatOrderedGifts[index + 1];
      if (next && getProfileIdFromGiftId(next.id) === profile) return;
      const to = buildProfilePathFromGiftId(gift.id);
      if (to && totals.get(profile) > shown.get(profile)) {
        links.set(gift.id, { to, total: totals.get(profile), label: profileDisplayLabels[profile] || profile });
      }
    });
    return links;
  }, [filteredByFilters, flatOrderedGifts, isLandingView]);

  const hasAnyGifts = filteredByFilters.length > 0;
  const hasVisibleGifts = dedupedVisibleGifts.length > 0;
  const hasQuery = searchQuery.trim().length > 0;
  const isInitialLoading = isLoading && gifts.length === 0;
  const noResultsSuggestions = useMemo(() => {
    return [...new Set([...(autocompleteSuggestions || []), ...(recentSearches || [])])].slice(0, 5);
  }, [autocompleteSuggestions, recentSearches]);

  const serverStatusText = useMemo(() => {
    if (!isServerSearchActive) return '';

    const shown = Math.min(serverShownCount, serverTotalCount);

    if (isLoading && shown === 0) {
      return 'Buscando...';
    }

    if (serverTotalCount === 0) {
      return 'Sin resultados';
    }

    if (isLoadingMore) {
      return `Cargando más... (${shown} de ${serverTotalCount})`;
    }

    if (!canLoadMore) {
      return `Todos los resultados cargados (${shown})`;
    }

    return `Mostrando ${shown} de ${serverTotalCount} resultados`;
  }, [
    canLoadMore,
    isLoading,
    isLoadingMore,
    isServerSearchActive,
    serverShownCount,
    serverTotalCount,
  ]);

  useEffect(() => {
    if (!isServerSearchActive || !canLoadMore || isLoadingMore || typeof onLoadMore !== 'function') {
      return undefined;
    }

    const target = loadMoreRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onLoadMore();
        }
      },
      { rootMargin: '200px 0px 200px 0px' }
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [canLoadMore, isLoadingMore, isServerSearchActive, onLoadMore]);

  return (
    <section className="nw-results" aria-busy={isLoading}>
      {!isInitialLoading && (
        <div className="animate-in duration-700">
          {bannerTitle ? (
            <div className="text-center mb-6">
              <div className="flex items-center justify-center gap-3">
                <h2 className="text-xl sm:text-2xl font-bold text-[#1A2A08] leading-tight">
                  Sugerencias para {bannerTitle.replace(/^[^a-zA-Z0-9áéíóúñü\s]+/, '').split(':')[0].trim()}
                </h2>
                <button
                  onClick={() => onSearchQueryChange('')}
                  className="flex items-center justify-center w-8 h-8 rounded-full border border-[#1A2A08]/30 hover:bg-[#1A2A08]/10 transition-colors"
                  aria-label="Cerrar sugerencias"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="nw-search hero-search w-full max-w-4xl mx-auto bg-white p-4 rounded-xl shadow-lg flex items-center gap-3">
                <Search size={24} className="text-gray-500" />
                <input
                  type="search"
                  list="nw-search-suggestions"
                  autoComplete="off"
                  className="nw-search__input flex-1 bg-white border border-gray-300 rounded-full text-[16px] pl-4 pr-8 focus:outline-none focus:ring-2 focus:ring-[#C8E63A] focus:border-[#C8E63A] transition-all shadow-sm"
                  placeholder="Buscar (manta, juguete, taza…)"
                  value={searchQuery}
                  onChange={(e) => onSearchQueryChange(e.target.value)}
                />
                <datalist id="nw-search-suggestions">
                  {autocompleteSuggestions.map((suggestion) => (
                    <option key={suggestion} value={suggestion} />
                  ))}
                </datalist>
                {searchQuery && (
                  <button
                    onClick={() => onSearchQueryChange('')}
                    className="text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    <X size={20} />
                  </button>
                )}
              </div>
              {searchQuery.trim().length >= 2 && autocompleteSuggestions.length > 0 && (
                <div className="w-full max-w-4xl mx-auto mt-2 px-1">
                  <div className="flex flex-wrap justify-center gap-2">
                    {autocompleteSuggestions.map((suggestion) => (
                      <button
                        key={`chip-${suggestion}`}
                        type="button"
                        className="px-3 py-1 rounded-full border border-[#d9e99b] bg-[#f7fbe8] text-[12px] font-semibold text-[#4f5c27] hover:bg-[#edf5cf] transition-colors"
                        onClick={() => onSearchQueryChange(suggestion)}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {!searchQuery.trim() && recentSearches.length > 0 && (
                <div className="w-full max-w-4xl mx-auto mt-2 px-1">
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <span className="text-[12px] font-semibold text-[#6a6a6a]">Búsquedas recientes:</span>
                    {recentSearches.slice(0, 5).map((term) => (
                      <button
                        key={`recent-${term}`}
                        type="button"
                        className="px-3 py-1 rounded-full border border-[#d8d8d8] bg-white text-[12px] font-semibold text-[#4c4c4c] hover:bg-[#f6f6f6] transition-colors"
                        onClick={() => onSearchQueryChange(term)}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {searchQuery && (
                <>
                  <p className="mt-2 text-center text-sm font-medium text-[#666]">
                    {dedupedVisibleGifts.length} resultado{dedupedVisibleGifts.length !== 1 ? 's' : ''} para &quot;{searchQuery}&quot;
                  </p>
                  {isServerSearchActive && (
                    <p className="mt-1 text-center text-xs font-medium text-[#7a7a7a]">
                      {serverStatusText}
                    </p>
                  )}
                </>
              )}
            </>
          )}
        </div>
      )}

      {isLoading && !isInitialLoading && (
        <p className="nw-results__status">Buscando ideas que encajen contigo…</p>
      )}

      {isInitialLoading ? (
        <div className="nw-results-grid gift-section-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <GiftCardSkeleton key={`skeleton-${i}`} />
          ))}
        </div>
      ) : !hasVisibleGifts ? (
        <div className="nw-empty-state" role="status" aria-live="polite">
          {hasAnyGifts && hasQuery ? (
            <>
              <h3>No encontramos resultados para &ldquo;{searchQuery}&rdquo;. ¿Quizás buscabas...?</h3>
              <p>
                Puedes probar con sugerencias relacionadas o corregir una palabra para ampliar resultados.
              </p>
              {noResultsSuggestions.length > 0 && (
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {noResultsSuggestions.map((term) => (
                    <button
                      key={`empty-suggestion-${term}`}
                      type="button"
                      className="px-3 py-1 rounded-full border border-[#d9e99b] bg-[#f7fbe8] text-[12px] font-semibold text-[#4f5c27] hover:bg-[#edf5cf] transition-colors"
                      onClick={() => onSearchQueryChange(term)}
                    >
                      {term}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <h3>Con estos filtros no tenemos ideas todavía</h3>
              <p>
                Prueba a ampliar el presupuesto, cambiar el perfil o elegir &ldquo;Todos los perfiles&rdquo; para ver opciones más generales.
              </p>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="nw-results-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
            {flatOrderedGifts.map((gift, index) => (
              <div key={gift.id} className={`gift-card animate-in slide-in-from-bottom stagger-${(index % 5) + 1}${profileLinks.has(gift.id) ? ' flex flex-col' : ''}`}>
                <MemoGiftCard gift={gift} productData={productDataMap[gift.id]} loading={isLoading && loadingProducts.includes(gift.asin)} eager={index < 12} position={index + 1} listType={isLandingView ? 'portada' : 'filtro'} />
                {profileLinks.has(gift.id) && (
                  <Link to={profileLinks.get(gift.id).to} className="block py-2 text-center text-sm font-bold text-[#1B4332] underline underline-offset-4">
                    Ver los {profileLinks.get(gift.id).total} regalos: {profileLinks.get(gift.id).label.toLowerCase()} →
                  </Link>
                )}
              </div>
            ))}
          </div>

          {hasQuery && similarGifts.length > 0 && (
            <div className="mt-12">
              <p className="text-center text-sm font-semibold text-[#6a6a6a] mb-6">También podría interesarte</p>
              <div className="nw-results-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10">
                {similarGifts.map((gift, index) => (
                  <div key={gift.id} className={`gift-card animate-in slide-in-from-bottom stagger-${(index % 5) + 1}`}>
                    <MemoGiftCard gift={gift} productData={productDataMap[gift.id]} loading={false} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {isServerSearchActive && isLoadingMore && (
            <p className="mt-8 text-center text-sm font-medium text-[#666]">
              Cargando más resultados...
            </p>
          )}

          {isServerSearchActive && hasQuery && hasVisibleGifts && !canLoadMore && !isLoading && !isLoadingMore && (
            <p className="mt-8 text-center text-sm font-medium text-[#666]">
              Has llegado al final de los resultados.
            </p>
          )}

          {isServerSearchActive && canLoadMore && (
            <div
              ref={loadMoreRef}
              aria-hidden="true"
              className="h-1 w-full"
            />
          )}
        </>
      )}
    </section>
  );
}

export const ResultsGrid = React.memo(ResultsGridInner);
