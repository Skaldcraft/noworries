import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { MemoGiftCard } from '@/components/GiftCard';
import EnglishSeasonalBanner from '@/components/EnglishSeasonalBanner';
import { useGifts } from '@/hooks/useGifts';
import { AMAZON_CONFIG } from '@/config';
import {
  ENGLISH_PROFILES,
  ENGLISH_PROFILE_ORDER,
  ENGLISH_SITE_COPY,
  getEnglishDisclosure,
} from '@/data/english-site-content.js';
import { getCanonicalUrl, getRobotsContent } from '@/lib/variant-seo';
import { getBudgetLabels } from '@/lib/price';
import { trackProfileSelected } from '@/lib/consented-analytics';

const BUDGET_KEYS = ['all', 'under15', '15-35', '35-70', '70-150'];

function EnglishHomePage() {
  const { gifts, isLoading } = useGifts();
  const [searchParams, setSearchParams] = useSearchParams();
  const budget = BUDGET_KEYS.includes(searchParams.get('budget')) ? searchParams.get('budget') : 'all';
  const profileSlug = ENGLISH_PROFILES[searchParams.get('profile')] ? searchParams.get('profile') : 'all';
  const [copied, setCopied] = useState(false);
  const canonicalUrl = getCanonicalUrl('en', '/');
  const budgetLabels = getBudgetLabels();
  const disclosure = getEnglishDisclosure(AMAZON_CONFIG.MARKET);

  const results = useMemo(() => {
    const normalizedBudget = budget === 'all' ? null : budget;
    return gifts.filter((gift) => {
      const matchesProfile = profileSlug === 'all' || gift.profileTags?.includes(profileSlug);
      const matchesBudget = !normalizedBudget || gift.price_range === normalizedBudget;
      return matchesProfile && matchesBudget;
    });
  }, [budget, gifts, profileSlug]);

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'NoWorries',
    url: canonicalUrl,
    inLanguage: 'en',
    description: ENGLISH_SITE_COPY.home.metaDescription,
  };

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setSearchParams(next, { replace: false, preventScrollReset: true });
  };

  return (
    <>
      <Helmet>
        <html lang="en" />
        <title>{ENGLISH_SITE_COPY.home.metaTitle}</title>
        <meta name="description" content={ENGLISH_SITE_COPY.home.metaDescription} />
        <meta name="robots" content={getRobotsContent('en')} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={ENGLISH_SITE_COPY.home.metaTitle} />
        <meta property="og:description" content={ENGLISH_SITE_COPY.home.metaDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:locale" content={AMAZON_CONFIG.MARKET === 'ca' ? 'en_CA' : 'en_US'} />
        <script type="application/ld+json">{JSON.stringify(websiteSchema)}</script>
      </Helmet>

      <div className="min-h-screen bg-[#F5F5F4] flex flex-col">
        <Header />
        <main className="flex-grow py-10 px-6">
          <EnglishSeasonalBanner />
          <div className="max-w-[1100px] mx-auto space-y-8">
            <section className="rounded-[32px] border border-[#E7E5E4] bg-white px-8 py-10 shadow-sm">
              <p className="text-[11px] font-black uppercase tracking-[0.18em] text-[#1a7431]">
                {AMAZON_CONFIG.MARKET_LABEL} · Gifts by budget
              </p>
              <h1 className="text-[34px] sm:text-[44px] font-black tracking-tight text-[#1C1917] mt-3">
                {ENGLISH_SITE_COPY.home.h1}
              </h1>
              <p className="text-[16px] leading-relaxed text-[#57534E] max-w-[760px] mt-4">
                {ENGLISH_SITE_COPY.home.intro}
              </p>
              <p className="text-[13px] leading-relaxed text-[#78716C] max-w-[760px] mt-5 border-l-4 border-[#1a7431] pl-4">
                {disclosure}
              </p>

              <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {ENGLISH_PROFILE_ORDER.map((slug) => {
                  const profile = ENGLISH_PROFILES[slug];
                  const href = `/profile/${slug}/${budget === 'all' ? '' : `?budget=${budget}`}`;
                  return (
                    <Link
                      key={slug}
                      to={href}
                      onClick={() => trackProfileSelected({ profileId: slug, profileName: profile.title, source: 'english_home_cards' })}
                      className="rounded-2xl border border-[#E7E5E4] bg-[#FAFAF9] px-4 py-5 text-center hover:border-[#1a7431] transition-colors"
                    >
                      <span className="block text-[30px] leading-none mb-2" aria-hidden="true">{profile.emoji}</span>
                      <span className="block text-[13px] font-bold text-[#1C1917] leading-snug">{profile.title}</span>
                    </Link>
                  );
                })}
              </div>
            </section>

            <section aria-label="Gift ideas" className="space-y-5">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Budget">
                <span className="text-sm font-bold text-[#57534E] mr-1">Budget:</span>
                {BUDGET_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setParam('budget', key)}
                    aria-pressed={budget === key}
                    className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${budget === key ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-white text-[#57534E] border-[#E7E5E4] hover:border-[#1C1917]'}`}
                  >
                    {budgetLabels[key]}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Who it is for">
                <span className="text-sm font-bold text-[#57534E] mr-1">Who:</span>
                <button
                  type="button"
                  onClick={() => setParam('profile', 'all')}
                  aria-pressed={profileSlug === 'all'}
                  className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${profileSlug === 'all' ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-white text-[#57534E] border-[#E7E5E4]'}`}
                >
                  Everyone
                </button>
                {ENGLISH_PROFILE_ORDER.map((slug) => (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => {
                      if (profileSlug !== slug) {
                        trackProfileSelected({
                          profileId: slug,
                          profileName: ENGLISH_PROFILES[slug].title,
                          source: 'english_home_filters',
                        });
                      }
                      setParam('profile', slug);
                    }}
                    aria-pressed={profileSlug === slug}
                    className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${profileSlug === slug ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-white text-[#57534E] border-[#E7E5E4]'}`}
                  >
                    {ENGLISH_PROFILES[slug].title}
                  </button>
                ))}
              </div>

              {isLoading ? (
                <p className="text-[#57534E]">Loading ideas…</p>
              ) : results.length ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {results.map((gift) => (
                    <MemoGiftCard key={gift.id} gift={gift} useAffiliateLink />
                  ))}
                </div>
              ) : (
                <p className="text-[#57534E]">No ideas in that combination. Try another budget or profile.</p>
              )}

              <p className="text-[12px] text-[#78716C]">
                Prices and availability can change. The Amazon listing is the final source for price and delivery.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (typeof navigator !== 'undefined' && navigator.clipboard) {
                    navigator.clipboard.writeText(window.location.href).then(() => {
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }).catch(() => {});
                  }
                }}
                className="text-[12px] font-bold text-[#1a7431] underline underline-offset-2"
              >
                {copied ? 'Link copied' : 'Copy this filtered link'}
              </button>
            </section>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}

export default EnglishHomePage;
