/* eslint-disable no-unused-vars */
import Fuse from 'fuse.js';
import { Search, X } from 'lucide-react';
import GiftCard from '@/components/GiftCard';
import { getProfileIdFromGiftId, profileSegmentById } from '@/lib/profiles';
import { useEffect, useMemo, useRef } from 'react';
import {
  SEARCH_STOP_TERMS,
  expandQueryTokens,
  inferRequiredFeatureTerms,
  normalizeSpanishText,
  tokenizeQuery,
} from '@/lib/searchSynonyms';

const budgetRangeMap = {
  low: 'under15',
  mid: '15-35',
  high: '35-70',
  wow: '70-150',
};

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

export function ResultsGrid({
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
}) {
  const loadMoreRef = useRef(null);
  const filterSourceGifts = searchGifts || gifts;

  const filteredByFilters = useMemo(() => {
    const budgetRange = budgetRangeMap[budget] || budget;

    return filterSourceGifts.filter((gift) => {
      // El id real del perfil del regalo
      const realProfileId = gift.profile_id || gift.profileId || getProfileIdFromGiftId(gift.id, true) || gift.recipient_id || gift.recipient;
      // El segmento (person, personality, occasion)
      const pSegment = getProfileIdFromGiftId(gift.id);
      const giftTier = profileSegmentById[pSegment] || gift.tier || 'all';
      const tierMatch = tier === 'all' || giftTier === tier;

      const giftPriceRange = gift.price_range === 'under-15' ? 'under15' : gift.price_range;
      const budgetMatch = budget === 'all' || giftPriceRange === budgetRange;
      // El filtro de perfil debe comparar con el id real del perfil
      const profileMatch = profileId === 'all' || !profileId || realProfileId === profileId;

      return tierMatch && budgetMatch && profileMatch;
    });
  }, [budget, filterSourceGifts, profileId, tier]);

  const searchableGifts = searchGifts || gifts;

  const searchFilteredGifts = useMemo(() => {
    const hasSearchText = searchQuery.trim().length > 0;
    const budgetRange = budgetRangeMap[budget] || budget;

    return searchableGifts.filter((gift) => {
      const realProfileId = gift.profile_id || gift.profileId || getProfileIdFromGiftId(gift.id, true) || gift.recipient_id || gift.recipient;
      const pSegment = getProfileIdFromGiftId(gift.id);
      const giftTier = profileSegmentById[pSegment] || gift.tier || 'all';
      const tierMatch = hasSearchText ? true : (tier === 'all' || giftTier === tier);

      const giftPriceRange = gift.price_range === 'under-15' ? 'under15' : gift.price_range;
      const budgetMatch = budget === 'all' || giftPriceRange === budgetRange;
      const profileMatch = hasSearchText ? true : (profileId === 'all' || !profileId || realProfileId === profileId);

      return tierMatch && budgetMatch && profileMatch;
    });
  }, [budget, profileId, searchableGifts, searchQuery, tier]);

  const visibleGifts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredByFilters;
    const normalizedQuery = normalizeSpanishText(q);

    // Cuando la búsqueda viene del backend, la lista ya llega filtrada por término.
    if (isServerSearchActive) {
      return searchFilteredGifts;
    }

    const queryTokens = tokenizeQuery(searchQuery)
      .filter((token) => token && !SEARCH_STOP_TERMS.has(token));

    const expandedTokens = expandQueryTokens(queryTokens)
      .filter((token) => token && !SEARCH_STOP_TERMS.has(token));
    const requiredFeatureTerms = inferRequiredFeatureTerms(expandedTokens);
    const expandedQuery = expandedTokens.join(' ').trim();
    const fuseQuery = expandedQuery || q;
    const isSingleTermQuery = queryTokens.length <= 1;

    const fuse = new Fuse(searchFilteredGifts, {
      includeScore: true,
      threshold: q.length <= 4 ? 0.28 : 0.34,
      ignoreLocation: true,
      minMatchCharLength: 2,
      keys: [
        { name: 'descriptionShort', weight: 0.42 },
        { name: 'product_name', weight: 0.22 },
        { name: 'recipient', weight: 0.16 },
        { name: 'searchable_text', weight: 0.10 },
        { name: 'searchTerms', weight: 0.10 },
      ],
    });

    const fuzzyScoreById = new Map(
      fuse.search(fuseQuery, { limit: 120 }).map((result) => [result.item.id, result.score ?? 1])
    );

    const maxFuzzyScore = isSingleTermQuery
      ? (normalizedQuery.length <= 4 ? 0.06 : 0.10)
      : 0.18;

    return searchFilteredGifts.filter((gift) => {
      const textFields = [
        gift.descriptionShort,
        gift.titleShort,
        gift.product_name,
        gift.recipient,
        gift.public_description,
        gift.description,
        gift.searchable_text,
      ].filter(Boolean);

      const tagValues = Array.isArray(gift.tags)
        ? gift.tags
        : typeof gift.tags === 'string'
          ? gift.tags.split(',')
          : [];

      const searchTerms = Array.isArray(gift.searchTerms)
        ? gift.searchTerms
        : typeof gift.searchTerms === 'string'
          ? gift.searchTerms.split(',')
          : [];

      const haystack = normalizeSpanishText([
        ...textFields,
        ...tagValues,
        ...searchTerms,
      ].join(' '));
      const haystackTokens = haystack.split(' ').filter(Boolean);

      const featureIntentMatch = requiredFeatureTerms.length === 0
        || requiredFeatureTerms.some((term) => haystack.includes(term));

      const directPhraseMatch = normalizedQuery.length >= 2 && haystack.includes(normalizedQuery);

      const tokenMatch = expandedTokens.some((token) => {
        const normalizedToken = normalizeSpanishText(token);
        if (!normalizedToken) return false;

        return haystackTokens.some((entry) => (
          entry === normalizedToken
          || (normalizedToken.length >= 4 && entry.startsWith(normalizedToken))
        ));
      });

      const fuzzyScore = fuzzyScoreById.get(gift.id);
      const fuzzyStrongMatch = typeof fuzzyScore === 'number' && fuzzyScore <= maxFuzzyScore;

      const semanticMatch = isSingleTermQuery
        ? (directPhraseMatch || tokenMatch || fuzzyStrongMatch)
        : (directPhraseMatch || tokenMatch || fuzzyStrongMatch);

      return (
        featureIntentMatch && semanticMatch
      );
    });
  }, [filteredByFilters, isServerSearchActive, searchFilteredGifts, searchQuery]);

  const dedupedVisibleGifts = useMemo(() => {
    const seen = new Set();
    const deduped = [];

    visibleGifts.forEach((gift) => {
      const key = productDedupeKey(gift);
      if (seen.has(key)) return;
      seen.add(key);
      deduped.push(gift);
    });

    const isLandingView = searchQuery.trim().length === 0
      && (tier === 'all' || !tier)
      && (budget === 'all' || !budget)
      && (profileId === 'all' || !profileId);

    // Safety net only for unfiltered landing view.
    if (!isLandingView) {
      return deduped;
    }

    const seenProfileAndRange = new Set();
    return deduped.filter((gift) => {
      const profile = getProfileIdFromGiftId(gift.id) || gift.recipient || 'unknown';
      const normalizedRange = gift.price_range === 'under-15' ? 'under15' : gift.price_range;
      const key = `${profile}::${normalizedRange}`;

      if (seenProfileAndRange.has(key)) {
        return false;
      }

      seenProfileAndRange.add(key);
      return true;
    });
  }, [budget, profileId, searchQuery, tier, visibleGifts]);

  const hasAnyGifts = (searchQuery.trim() ? searchFilteredGifts : filteredByFilters).length > 0;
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
        <div className="animate-in fade-in duration-700">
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
            {dedupedVisibleGifts.map((gift, index) => (
              <div key={gift.id} className={`gift-card animate-in fade-in slide-in-from-bottom stagger-${(index % 5) + 1}`}>
                <GiftCard gift={gift} productData={productDataMap[gift.id]} loading={isLoading && loadingProducts.includes(gift.asin)} />
              </div>
            ))}
          </div>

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
