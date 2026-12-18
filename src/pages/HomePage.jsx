/* eslint-disable react-hooks/purity, react-hooks/set-state-in-effect */
import { useEffect, useCallback, useMemo, useState, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getProfilePilotContent } from '@/lib/profilePilotContent';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import { Activity, ChevronUp, ChevronDown, RefreshCw, Trash2 } from 'lucide-react';
import Footer from '@/components/Footer';
import GuidesSection from '@/components/GuidesSection';
import SeasonalBanner from '@/components/SeasonalBanner';
import { GiftSteps } from '@/components/GiftSteps';
import { ProfilesSelector } from '@/components/ProfilesSelector';
import { ResultsGrid } from '@/components/ResultsGrid';
import { useToast } from '@/hooks/use-toast';
import { Toaster } from '@/components/ui/toaster';
import { fetchProductsBatch } from '@/lib/paapi';
import { getCacheStats, getCacheSize, getCacheContents, clearCache } from '@/lib/cacheDebug';
import { useGiftFilters } from '@/hooks/useGiftFilters';
import { AMAZON_CONFIG, BUDGET_RANGE_MAP } from '@/config';
import { getSortedUniqueGifts } from '@/lib/profiles';
import { useGifts } from '@/hooks/useGifts';
import { filterGiftsForBanner } from '@/lib/banner-filter';
import { DEPLOYMENT_CONFIG } from '../../app-config.js';

const HOME_STATE_KEY = 'nw_home_state';

function readStoredHomeState() {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.sessionStorage.getItem(HOME_STATE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    return {
      tier: parsed.tier || 'all',
      budget: parsed.budget || 'all',
      profileId: parsed.profileId || 'all',
      searchQuery: parsed.searchQuery || '',
    };
  } catch {
    return null;
  }
}

function HomePage() {
  const { gifts: giftsData, isLoading: giftsLoading } = useGifts();

  if (giftsLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <div className="container mx-auto max-w-[1100px] px-6 py-8 animate-pulse space-y-8">
          <div className="h-12 bg-muted rounded-lg w-1/2 mx-auto" />
          <div className="h-6 bg-muted rounded w-1/3 mx-auto" />
          <div className="h-14 bg-muted rounded-full w-72 mx-auto" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-[600px] mx-auto">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-10 bg-muted rounded-full" />)}
          </div>
        </div>
      </div>
    );
  }

  return <HomePageContent giftsData={giftsData} />;
}

function HomePageContent({ giftsData }) {
  const canonicalUrl = DEPLOYMENT_CONFIG.CANONICAL_DOMAIN;
  // --- Scroll persistence: guarda scroll al salir y lo restaura al volver ---
  useEffect(() => {
    const saveScroll = () => {
      try {
        window.sessionStorage.setItem('homeScrollY', String(window.scrollY || window.pageYOffset || 0));
      } catch {}
    };
    window.addEventListener('beforeunload', saveScroll);
    return () => {
      saveScroll();
      window.removeEventListener('beforeunload', saveScroll);
    };
  }, []);

  useEffect(() => {
    window.sessionStorage.setItem('homeShouldRestoreScroll', '1');
    return () => {
      window.sessionStorage.removeItem('homeShouldRestoreScroll');
    };
  }, []);
  const [searchParams, setSearchParams] = useSearchParams();
  const restoredHomeState = useMemo(() => readStoredHomeState(), []);
  const displayGifts = useMemo(() => getSortedUniqueGifts(giftsData), [giftsData]);
  const searchSessionId = useMemo(() => {
    if (typeof window === 'undefined') return 'server-render';

    const key = 'nw_search_session_id';
    const existing = window.localStorage.getItem(key);
    if (existing) return existing;

    const next = `nw_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(key, next);
    return next;
  }, []);
  
  const [gifts, setGifts] = useState(displayGifts);
  const [serverSearchGifts, setServerSearchGifts] = useState([]);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [recentSearches, setRecentSearches] = useState(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.sessionStorage.getItem('nw_recent_searches');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter(Boolean).slice(0, 6) : [];
    } catch {
      return [];
    }
  });
  const [isServerSearching, setIsServerSearching] = useState(false);
  const [isLoadingMoreServerSearch, setIsLoadingMoreServerSearch] = useState(false);
  const [serverSearchFailed, setServerSearchFailed] = useState(false);
  const [serverSearchMeta, setServerSearchMeta] = useState({ total: 0, limit: 24, offset: 0 });
  const [productDataMap, setProductDataMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState([]);
  const [showDemoBanner, setShowDemoBanner] = useState(false);
  const [isFilterTransitioning, setIsFilterTransitioning] = useState(false);
  const [bannerFilter, setBannerFilter] = useState(null);
  const [bannerTitle, setBannerTitle] = useState('');
  const didMountRef = useRef(false);
  const rateLimitRetryRef = useRef({ count: 0, timer: null });
  const { toast } = useToast();
  const { t } = useTranslation();
  const homeTitle = t('seo.home_title');
  const homeDescription = t('seo.home_description');
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'NoWorries',
    alternateName: 'noworries.gift',
    url: canonicalUrl,
    inLanguage: 'es',
    description: homeDescription,
  };
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'NoWorries',
    url: canonicalUrl,
    description: homeDescription,
  };

  const {
    tier,
    budget,
    profileId,
    searchQuery,
    setTier,
    setBudget,
    setProfileId,
    setSearchQuery,
  } = useGiftFilters({
    tier: searchParams.get('tier') || restoredHomeState?.tier || 'all',
    budget: searchParams.get('budget') || restoredHomeState?.budget || 'all',
    profileId: searchParams.get('profile') || restoredHomeState?.profileId || 'all',
    searchQuery: searchParams.get('q') || '',
  });

  const IS_DEV = import.meta.env.DEV;
  const [debugStats, setDebugStats] = useState(IS_DEV ? {
    totalCalls: 0,
    successes: 0,
    failures: 0,
    totalTimeMs: 0,
    lastAttempt: null,
    lastError: null,
    failedProducts: []
  } : null);
  const [isDebugOpen, setIsDebugOpen] = useState(false);
  const [cacheInfo, setCacheInfo] = useState(IS_DEV ? { stats: null, size: 0, contents: [] } : null);

  // Sync gifts state if displayGifts changes (e.g., data update)
  useEffect(() => {
    setGifts(displayGifts);
  }, [displayGifts]);

  const isManualProductMode = AMAZON_CONFIG.MANUAL_PRODUCT_MODE === true;

  const updateCacheInfo = useCallback(() => {
    try {
      setCacheInfo({
        stats: getCacheStats(),
        size: getCacheSize(),
        contents: getCacheContents()
      });
    } catch (e) {
      // ignore
    }
  }, []);

  const fetchAllProducts = useCallback(async (giftsToFetch) => {
    if (!giftsToFetch?.length || isManualProductMode) {
      setLoadingProducts([]);
      setProductDataMap({});
      setShowDemoBanner(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    let usingMockData = false;
    let calls = 0;
    let success = 0;
    let fail = 0;
    let timeAcc = 0;
    let failedArr = [];
    let lastErr = null;

    const asinList = giftsToFetch
      .filter((g) => g.asin && g.asin !== 'ASIN_PLACEHOLDER')
      .map((g) => ({ id: g.id, asin: g.asin, tag: g.tag }));
    const allAsins = asinList.map((g) => g.asin);
    setLoadingProducts(allAsins);

    const results = [];
    for (let i = 0; i < asinList.length; i += 10) {
      const chunk = asinList.slice(i, i + 10);
      const asins = chunk.map((g) => g.asin);
      const tag = chunk[0].tag;

      try {
        if (i > 0) {
          await new Promise((resolve) => setTimeout(resolve, 150));
        }
        const batchData = await fetchProductsBatch(asins, tag);
        calls++;
        for (const { id, asin } of chunk) {
          const data = batchData[asin];
          if (!data || data.hasApiError) {
            fail++;
            failedArr.push(asin);
            if (data?.hasApiError) lastErr = data;
            results.push({ id, data: data || { hasApiError: true, error: 'Product data unavailable.', available: false, image: null, title: null, price: null } });
          } else {
            success++;
            if (data.isMock) usingMockData = true;
            results.push({ id, data });
          }
        }
      } catch (error) {
        calls++;
        fail += chunk.length;
        failedArr.push(...asins);
        lastErr = error;
        for (const { id, asin } of chunk) {
          results.push({ id, data: { hasApiError: true, error: error.message, available: false, image: null, title: null, price: null, isMock: false } });
        }
      }
      setLoadingProducts((prev) => prev.filter((a) => !asins.includes(a)));
    }

    if (IS_DEV) {
      setDebugStats((prev) => ({
        totalCalls: prev.totalCalls + calls,
        successes: prev.successes + success,
        failures: prev.failures + fail,
        totalTimeMs: prev.totalTimeMs + timeAcc,
        lastAttempt: new Date().toISOString(),
        lastError: lastErr || prev.lastError,
        failedProducts: failedArr,
      }));
    }
    if (IS_DEV) updateCacheInfo();

    const dataMap = {};
    for (const { id, data } of results) {
      if (id && data) dataMap[id] = data;
    }

    setShowDemoBanner(usingMockData);
    setProductDataMap((prev) => ({ ...prev, ...dataMap }));
    setLoading(false);
  }, [isManualProductMode, updateCacheInfo]);


  useEffect(() => {
    if (bannerFilter) return undefined;

    const term = searchQuery.trim();

    if (!term) {
      setServerSearchGifts([]);
      setServerSearchFailed(false);
      setIsServerSearching(false);
      setIsLoadingMoreServerSearch(false);
      setServerSearchMeta({ total: 0, limit: 24, offset: 0 });
      return undefined;
    }

    if (AMAZON_CONFIG.MANUAL_PRODUCT_MODE) {
      setServerSearchFailed(true);
      return undefined;
    }

    const priceRange = BUDGET_RANGE_MAP[budget] || budget;
    const priceRangeFilter = budget === 'all' ? '' : priceRange;
    const controller = new AbortController();

    const timeoutId = window.setTimeout(async () => {
      setIsServerSearching(true);

      const doFetch = async (attempt) => {
        if (controller.signal.aborted) return;

        try {
          const params = new URLSearchParams({ q: term, limit: '24', offset: '0' });
          if (priceRangeFilter) params.set('price_range', priceRangeFilter);

          const response = await fetch(`/api/gifts/search?${params.toString()}`, {
            method: 'GET',
            signal: controller.signal,
            headers: {
              Accept: 'application/json',
              'X-Search-Session': searchSessionId,
            },
          });

          if (response.status === 429) {
            throw new Error('RATE_LIMITED');
          }
          if (!response.ok) {
            throw new Error(`Search request failed with status ${response.status}`);
          }

          rateLimitRetryRef.current.count = 0;
          const payload = await response.json();
          setServerSearchGifts(Array.isArray(payload?.gifts) ? payload.gifts : []);
          setServerSearchMeta({
            total: Number(payload?.pagination?.total || 0),
            limit: Number(payload?.pagination?.limit || 24),
            offset: Number(payload?.pagination?.offset || 0),
          });
          setRecentSearches((prev) => {
            const next = [term, ...prev.filter((item) => item.toLowerCase() !== term.toLowerCase())].slice(0, 6);
            try {
              window.sessionStorage.setItem('nw_recent_searches', JSON.stringify(next));
            } catch {
              // no-op if sessionStorage is unavailable
            }
            return next;
          });
          setServerSearchFailed(false);
        } catch (error) {
          if (error.name === 'AbortError') return;
          if (error.message === 'RATE_LIMITED') {
            rateLimitRetryRef.current.count++;
            if (rateLimitRetryRef.current.count <= 3) {
              const delay = Math.min(1000 * Math.pow(2, rateLimitRetryRef.current.count), 16000);
              console.warn(`[rate-limit] 429 on search, retry ${rateLimitRetryRef.current.count}/3 in ${delay}ms`);
              setServerSearchFailed(true);
              rateLimitRetryRef.current.timer = window.setTimeout(() => doFetch(rateLimitRetryRef.current.count), delay);
              return;
            }
            setServerSearchFailed(true);
            return;
          }
          setServerSearchFailed(true);
        } finally {
          if (!controller.signal.aborted && !rateLimitRetryRef.current.timer) {
            setIsServerSearching(false);
          }
        }
      };

      await doFetch(0);
    }, 400);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
      if (rateLimitRetryRef.current.timer) {
        window.clearTimeout(rateLimitRetryRef.current.timer);
        rateLimitRetryRef.current.timer = null;
      }
    };
  }, [budget, searchQuery, tier]);

  useEffect(() => {
    if (bannerFilter) return undefined;

    const term = searchQuery.trim();

    if (!term || term.length < 2) {
      setSearchSuggestions([]);
      return undefined;
    }

    if (AMAZON_CONFIG.MANUAL_PRODUCT_MODE) {
      setSearchSuggestions([]);
      return undefined;
    }

    const controller = new AbortController();

    const timeoutId = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: term, limit: '5' });
        const response = await fetch(`/api/gifts/suggest?${params.toString()}`, {
          method: 'GET',
          signal: controller.signal,
          headers: {
            Accept: 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`Suggestions request failed with status ${response.status}`);
        }

        const payload = await response.json();
        const suggestions = Array.isArray(payload?.suggestions)
          ? payload.suggestions
              .map((item) => String(item?.text || '').trim())
              .filter(Boolean)
          : [];

        setSearchSuggestions([...new Set(suggestions)]);
      } catch (error) {
        if (error.name === 'AbortError') return;
        setSearchSuggestions([]);
      }
    }, 300);

    return () => {
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [searchQuery]);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }

    if (loading && gifts.length === 0) return;

    setIsFilterTransitioning(true);
    const timeoutId = window.setTimeout(() => setIsFilterTransitioning(false), 220);
    return () => window.clearTimeout(timeoutId);
  }, [budget, profileId, tier]);

  const handleSelectTier = (value) => {
    setBannerFilter(null);
    setBannerTitle('');
    setSearchQuery('');
    setTier((current) => (current === value ? 'all' : value));
    setProfileId('all');
  };

  const handleSelectProfile = (value) => {
    setBannerFilter(null);
    setBannerTitle('');
    setSearchQuery('');
    setProfileId((current) => (current === value ? 'all' : value));
  };

  const handleSelectBudget = (value) => {
    setBannerFilter(null);
    setBannerTitle('');
    setSearchQuery('');
    setBudget((current) => (current === value ? 'all' : value));
  };

  const prevQueryRef = useRef(searchQuery);

  useEffect(() => {
    const prev = prevQueryRef.current.trim();
    const curr = searchQuery.trim();
    prevQueryRef.current = searchQuery;

    if (curr && curr !== prev) {
      // Ensure query starts in cross-profile mode.
      if (tier !== 'all') setTier('all');
      if (profileId !== 'all') setProfileId('all');
    }
  }, [profileId, searchQuery, setProfileId, setTier, tier]);

  useEffect(() => {
    const newParams = {};
    if (tier !== 'all') newParams.tier = tier;
    if (budget !== 'all') newParams.budget = budget;
    if (profileId !== 'all') newParams.profile = profileId;
    if (searchQuery.trim()) newParams.q = searchQuery.trim();
    setSearchParams(newParams);
  }, [budget, profileId, searchQuery, setSearchParams, tier]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      window.sessionStorage.setItem(HOME_STATE_KEY, JSON.stringify({
        tier,
        budget,
        profileId,
        searchQuery,
      }));
    } catch {
      // Ignore storage write errors (private mode/quota issues).
    }
  }, [budget, profileId, searchQuery, tier]);

  const handleRetryFailed = () => {
    if (isManualProductMode) {
      return;
    }

    const failedGifts = gifts.filter(g => debugStats.failedProducts.includes(g.asin));
    if (failedGifts.length > 0) {
      fetchAllProducts(failedGifts);
    }
  };

  const handleClearCache = () => {
    clearCache();
    updateCacheInfo();
    toast({ title: 'Caché borrada' });
  };

  const handleLoadMoreServerSearch = useCallback(async () => {
    if (AMAZON_CONFIG.MANUAL_PRODUCT_MODE) return;
    const term = searchQuery.trim();
    if (!term || isLoadingMoreServerSearch || isServerSearching) return;

    const priceRange = BUDGET_RANGE_MAP[budget] || budget;
    const priceRangeFilter = budget === 'all' ? '' : priceRange;
    const nextOffset = serverSearchGifts.length;

    setIsLoadingMoreServerSearch(true);

    try {
      const params = new URLSearchParams({
        q: term,
        limit: String(serverSearchMeta.limit || 24),
        offset: String(nextOffset),
      });
      if (priceRangeFilter) params.set('price_range', priceRangeFilter);

      const response = await fetch(`/api/gifts/search?${params.toString()}`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'X-Search-Session': searchSessionId,
        },
      });

      if (!response.ok) {
        throw new Error(`Search request failed with status ${response.status}`);
      }

      const payload = await response.json();
      const incoming = Array.isArray(payload?.gifts) ? payload.gifts : [];

      setServerSearchGifts((prev) => {
        const seen = new Set(prev.map((gift) => gift.id));
        const merged = [...prev];

        incoming.forEach((gift) => {
          if (!seen.has(gift.id)) {
            merged.push(gift);
            seen.add(gift.id);
          }
        });

        return merged;
      });

      setServerSearchMeta({
        total: Number(payload?.pagination?.total || 0),
        limit: Number(payload?.pagination?.limit || serverSearchMeta.limit || 24),
        offset: Number(payload?.pagination?.offset || nextOffset),
      });
      setServerSearchFailed(false);
    } catch (error) {
      setServerSearchFailed(true);
    } finally {
      setIsLoadingMoreServerSearch(false);
    }
  }, [
    budget,
    isLoadingMoreServerSearch,
    isServerSearching,
    searchQuery,
    searchSessionId,
    serverSearchGifts,
    serverSearchMeta.limit,
    tier,
  ]);

  const isBannerFilterActive = bannerFilter !== null;

  const bannerFilteredGifts = useMemo(() => {
    if (!bannerFilter) return [];
    return filterGiftsForBanner(giftsData, bannerFilter);
  }, [bannerFilter, giftsData]);

  const hasSearchTerm = searchQuery.trim().length > 0 && !isBannerFilterActive;
  const isServerSearchActive = hasSearchTerm && !serverSearchFailed;
  const searchSourceGifts = isBannerFilterActive ? bannerFilteredGifts : (isServerSearchActive ? serverSearchGifts : giftsData);
  const hasMoreServerSearch = isServerSearchActive && serverSearchGifts.length < serverSearchMeta.total;
  const isGridLoading = loading || isFilterTransitioning || (hasSearchTerm && isServerSearching);
  const serverShownCount = isServerSearchActive ? serverSearchGifts.length : 0;
  const serverTotalCount = isServerSearchActive ? serverSearchMeta.total : 0;

  return (
    <>
      <Helmet>
        <title>{homeTitle}</title>
        <meta name="description" content={homeDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={homeTitle} />
        <meta property="og:description" content={homeDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify(websiteSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(organizationSchema)}</script>
      </Helmet>

      <div className="min-h-screen flex flex-col relative" style={{ backgroundColor: 'var(--nw-bg)' }}>
        <main className="flex-grow pt-2 sm:pt-3 pb-8 sm:pb-12 px-4 sm:px-6" aria-busy={loading && gifts.length === 0}>
          <div className="max-w-[1100px] mx-auto">
            <div className="mx-auto max-w-[720px] mb-8 text-center mt-0 sm:mt-0">
              <h1 className="hero-title is-visible text-[2.2rem] lg:text-[2.5rem] font-bold text-[#111111] leading-[1.13] tracking-[-0.01em] mt-0 mb-1" style={{ fontFamily: "Georgia, 'Times New Roman', Times, serif", marginTop: 0 }}>
                {t('site.name')}
              </h1>
              <p className="hero-subtitle is-visible mt-2 mx-auto max-w-[17rem] px-2 whitespace-normal break-words [text-wrap:balance] min-[360px]:max-w-[20rem] sm:max-w-fit sm:px-0 sm:whitespace-nowrap text-[clamp(0.9rem,3.5vw,1.28rem)] font-semibold text-[#c8e63a] leading-[1.25] mb-2" style={{ fontFamily: "'Palatino Linotype', Palatino, 'Book Antiqua', serif", marginBottom: '-4px' }}>
                {t('site.tagline')}
              </p>
            </div>

            <div className="mb-4">
              <SeasonalBanner
                onSearchQueryChange={(value) => {
                  if (typeof value === 'object' && value !== null && value.filter) {
                    setBannerFilter(value.filter);
                    setBannerTitle(value.text || '');
                    setSearchQuery(value.query || '');
                  } else {
                    setBannerFilter(null);
                    setBannerTitle('');
                    setSearchQuery(value);
                  }
                }}
                isBannerActive={isBannerFilterActive}
                activeBannerTitle={bannerTitle}
                onBannerDismiss={() => {
                  setBannerFilter(null);
                  setBannerTitle('');
                  setSearchQuery('');
                }}
              />
            </div>

            {showDemoBanner && (
              <div className="mb-6 rounded-2xl border border-[#e8e1c7] bg-[#fbf8ef] px-4 py-3 text-sm text-[#5e5a45]">
                Modo demostración activo mientras se validan algunos datos de producto.
              </div>
            )}

            <GiftSteps
              selectedBudget={budget}
              onSelectBudget={handleSelectBudget}
              selectedTier={tier}
              onSelectTier={handleSelectTier}
              profileContent={(
                    <>
                <ProfilesSelector
                  selectedTier={tier}
                  onSelectTier={handleSelectTier}
                  selectedProfileId={profileId}
                  onSelectProfile={handleSelectProfile}
                  hideTabs
                        />
                        <div className="mt-3 flex flex-wrap justify-end gap-x-5 gap-y-2">
                          <Link to={getProfilePilotContent('mama').canonicalPath} className="text-sm font-bold text-[#1C1917] underline underline-offset-4 hover:text-[#57534E]">{getProfilePilotContent('mama').homeLinkLabel} →</Link>
                          <Link to={getProfilePilotContent('papa').canonicalPath} className="text-sm font-bold text-[#1C1917] underline underline-offset-4 hover:text-[#57534E]">{getProfilePilotContent('papa').homeLinkLabel} →</Link>
                        </div>
                    </>
                    )}
              results={(
                <ResultsGrid
                  gifts={gifts}
                  searchGifts={searchSourceGifts}
                  autocompleteSuggestions={searchSuggestions}
                  recentSearches={recentSearches}
                  productDataMap={productDataMap}
                  isLoading={isGridLoading}
                  loadingProducts={loadingProducts}
                  searchQuery={isBannerFilterActive ? '' : searchQuery}
                  onSearchQueryChange={(value) => {
                    setBannerFilter(null);
                    setBannerTitle('');
                    setSearchQuery(value);
                  }}
                  budget={budget}
                  tier={tier}
                  profileId={profileId}
                  isServerSearchActive={isServerSearchActive}
                  canLoadMore={hasMoreServerSearch}
                  isLoadingMore={isLoadingMoreServerSearch}
                  onLoadMore={handleLoadMoreServerSearch}
                  serverShownCount={serverShownCount}
                  serverTotalCount={serverTotalCount}
                  onFetchProducts={fetchAllProducts}
                  bannerTitle={isBannerFilterActive ? bannerTitle : ''}
                  disableServerLogs={AMAZON_CONFIG.MANUAL_PRODUCT_MODE}
                />
              )}
            />
          </div>
        </main>

        <GuidesSection />
        <Footer />
        <Toaster />

        {IS_DEV && (
          <div className={`fixed bottom-0 left-0 right-0 bg-gray-900 text-green-400 font-mono text-xs z-50 border-t border-gray-700 transition-all duration-300 ${isDebugOpen ? 'h-72 overflow-y-auto' : 'h-10'}`}>
            <div className="flex items-center justify-between px-4 py-2 cursor-pointer bg-gray-800 sticky top-0" onClick={() => setIsDebugOpen(!isDebugOpen)}>
              <div className="flex items-center gap-3">
                <Activity size={16} className={debugStats.failures > 0 ? 'text-red-400' : 'text-green-400'} />
                <span className="font-bold text-white">Panel Depuración PAAPI</span>
                <span className="text-gray-400">|</span>
                <span>Llamadas: {debugStats.totalCalls}</span>
                <span className="text-green-400">Éxito: {debugStats.successes}</span>
                <span className="text-red-400">Fallos: {debugStats.failures}</span>
                {loading && <span className="animate-pulse text-yellow-400 ml-2">Cargando...</span>}
              </div>
              <button className="text-gray-400 hover:text-white">
                {isDebugOpen ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
              </button>
            </div>

            {isDebugOpen && (
              <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-white border-b border-gray-700 pb-1 mb-2">Estadísticas de API</h3>
                    <p>Tiempo Respuesta Medio: {debugStats.totalCalls > 0 ? (debugStats.totalTimeMs / debugStats.totalCalls).toFixed(1) : 0}ms</p>
                    <p>Último Intento: {debugStats.lastAttempt || 'N/A'}</p>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleRetryFailed(); }}
                      disabled={debugStats.failedProducts.length === 0 || loading}
                      className="mt-2 flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded disabled:opacity-50"
                    >
                      <RefreshCw size={14} /> Reintentar {debugStats.failedProducts.length} Fallidos
                    </button>
                  </div>

                  {debugStats.lastError && (
                    <div className="bg-red-900/30 p-2 rounded border border-red-800 text-red-300 overflow-x-auto">
                      <p className="font-bold text-red-400 mb-1">Detalles del Último Error:</p>
                      <p>Tipo: {debugStats.lastError.errorType}</p>
                      <p>Código: {debugStats.lastError.statusCode || 'N/A'}</p>
                      <p>Mensaje: {debugStats.lastError.error}</p>
                      {debugStats.lastError.details && (
                        <pre className="mt-1 text-[10px] whitespace-pre-wrap">{JSON.stringify(debugStats.lastError.details, null, 2)}</pre>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-white border-b border-gray-700 pb-1 mb-2 flex justify-between items-center">
                      Información de Caché
                      <button onClick={handleClearCache} className="text-red-400 hover:text-red-300 flex items-center gap-1">
                        <Trash2 size={12} /> Borrar Caché
                      </button>
                    </h3>
                    <p>Aciertos: {cacheInfo.stats?.hits || 0} | Fallos: {cacheInfo.stats?.misses || 0}</p>
                    <p>Items en Caché: {cacheInfo.stats?.totalItems || 0} (~{(cacheInfo.size / 1024).toFixed(2)} KB)</p>
                  </div>

                  {cacheInfo.contents.length > 0 && (
                    <div className="bg-gray-800 p-2 rounded h-32 overflow-y-auto">
                      <p className="text-gray-400 text-[10px] mb-1 uppercase tracking-wider">ASINs en Caché</p>
                      <ul className="space-y-1">
                        {cacheInfo.contents.map(c => (
                          <li key={c.key} className="text-[11px] truncate">
                            <span className="text-yellow-400">{c.asin}</span> - {c.data.title}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export default HomePage;
