/* eslint-disable no-unused-vars */
import { Search, X } from 'lucide-react';
import GiftCard from '@/components/GiftCard';
import { getProfileIdFromGiftId, profileSegmentById } from '@/lib/profiles';
import { useEffect, useMemo, useRef } from 'react';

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

export function ResultsGrid({
  gifts,
  searchGifts,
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

  const filteredByFilters = useMemo(() => {
    const budgetRange = budgetRangeMap[budget] || budget;

    return gifts.filter((gift) => {
      const pId = getProfileIdFromGiftId(gift.id);
      
      const giftTier = profileSegmentById[pId] || gift.tier || 'all';
      const tierMatch = tier === 'all' || giftTier === tier;
      
      const giftPriceRange = gift.price_range === 'under-15' ? 'under15' : gift.price_range;
      const budgetMatch = budget === 'all' || giftPriceRange === budgetRange;
      const profileMatch = profileId === 'all' || !profileId || pId === profileId;
      
      return tierMatch && budgetMatch && profileMatch;
    });
  }, [budget, gifts, profileId, tier]);

  const searchableGifts = searchGifts || gifts;

  const searchFilteredGifts = useMemo(() => {
    const budgetRange = budgetRangeMap[budget] || budget;

    return searchableGifts.filter((gift) => {
      const pId = getProfileIdFromGiftId(gift.id);
      
      const giftTier = profileSegmentById[pId] || gift.tier || 'all';
      const tierMatch = tier === 'all' || giftTier === tier;

      const giftPriceRange = gift.price_range === 'under-15' ? 'under15' : gift.price_range;
      const budgetMatch = budget === 'all' || giftPriceRange === budgetRange;
      const profileMatch = profileId === 'all' || !profileId || pId === profileId;
      
      return tierMatch && budgetMatch && profileMatch;
    });
  }, [budget, profileId, searchableGifts, tier]);

  const visibleGifts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return filteredByFilters;

    // Cuando la búsqueda viene del backend, la lista ya llega filtrada por término.
    if (isServerSearchActive) {
      return searchFilteredGifts;
    }

    return searchFilteredGifts.filter((gift) => {
      const textFields = [
        gift.titleShort,
        gift.product_name,
        gift.recipient,
        gift.descriptionShort,
        gift.public_description,
        gift.description,
      ].filter(Boolean);

      const tagValues = Array.isArray(gift.tags)
        ? gift.tags
        : typeof gift.tags === 'string'
          ? gift.tags.split(',')
          : [];

      return (
        textFields.some((value) => String(value).toLowerCase().includes(q)) ||
        tagValues.some((tag) => String(tag).toLowerCase().includes(q))
      );
    });
  }, [filteredByFilters, isServerSearchActive, searchFilteredGifts, searchQuery]);

  const hasAnyGifts = (searchQuery.trim() ? searchFilteredGifts : filteredByFilters).length > 0;
  const hasVisibleGifts = visibleGifts.length > 0;
  const hasQuery = searchQuery.trim().length > 0;
  const isInitialLoading = isLoading && gifts.length === 0;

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
              className="nw-search__input flex-1 bg-white border border-gray-300 rounded-full text-[16px] pl-4 pr-8 focus:outline-none focus:ring-2 focus:ring-[#C8E63A] focus:border-[#C8E63A] transition-all shadow-sm"
              placeholder="Buscar (manta, juguete, taza…)"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
            />
            {searchQuery && (
              <button
                onClick={() => onSearchQueryChange('')}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X size={20} />
              </button>
            )}
          </div>
          {searchQuery && (
            <>
              <p className="mt-2 text-center text-sm font-medium text-[#666]">
                {visibleGifts.length} resultado{visibleGifts.length !== 1 ? 's' : ''} para &quot;{searchQuery}&quot;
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
              <h3>Con &ldquo;{searchQuery}&rdquo; no hemos encontrado nada 🤔</h3>
              <p>
                Prueba con otra palabra (por ejemplo, &ldquo;taza&rdquo;, &ldquo;libro&rdquo;, &ldquo;manta&rdquo;) o borra el buscador para ver todas las ideas del sitio.
              </p>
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
            {visibleGifts.map((gift, index) => (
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
