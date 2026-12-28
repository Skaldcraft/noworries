import { useEffect, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Home } from 'lucide-react';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { MemoGiftCard } from '@/components/GiftCard';
import EnglishSeasonalBanner from '@/components/EnglishSeasonalBanner';
import { useGifts } from '@/hooks/useGifts';
import { AMAZON_CONFIG } from '@/config';
import { getEnglishProfile, getEnglishDisclosure } from '@/data/english-site-content.js';
import { getCanonicalUrl, getRobotsContent } from '@/lib/variant-seo';
import { getBudgetLabels } from '@/lib/price';
import { trackProfileViewed } from '@/lib/consented-analytics';

const BUDGET_KEYS = ['all', 'under15', '15-35', '35-70', '70-150'];

function EnglishProfilePage() {
  const { profileId: slug } = useParams();
  const profile = getEnglishProfile(slug);
  const [searchParams, setSearchParams] = useSearchParams();
  const { gifts, isLoading } = useGifts();
  const budget = BUDGET_KEYS.includes(searchParams.get('budget')) ? searchParams.get('budget') : 'all';
  const budgetLabels = getBudgetLabels();

  const profileGifts = useMemo(
    () => (profile ? gifts.filter((gift) => profile.productIds.includes(gift.id)) : []),
    [gifts, profile]
  );

  const visibleGifts = useMemo(
    () => (budget === 'all' ? profileGifts : profileGifts.filter((gift) => gift.price_range === budget)),
    [budget, profileGifts]
  );

  useEffect(() => {
    if (!profile || !slug) return;
    trackProfileViewed({
      profileId: slug,
      profileName: profile.title,
      source: 'english_profile_page',
    });
  }, [profile, slug]);

  if (!profile) {
    return (
      <>
        <Helmet>
          <html lang="en" />
          <title>Page not found | NoWorries</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <div className="min-h-screen bg-[#F5F5F4] flex flex-col">
          <Header />
          <main className="flex-grow flex items-center justify-center px-6 text-center">
            <div>
              <h1 className="text-2xl font-bold text-[#1C1917] mb-4">This gift page is not available yet</h1>
              <Link to="/" className="inline-flex items-center gap-2 text-[#1a7431] font-bold underline">
                <ArrowLeft size={18} /> Back to gift ideas
              </Link>
            </div>
          </main>
          <Footer />
        </div>
      </>
    );
  }

  const canonicalUrl = getCanonicalUrl('en', profile.canonicalPath);
  const title = profile.metaTitle;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${profile.title} | NoWorries`,
    url: canonicalUrl,
    inLanguage: 'en',
    description: profile.metaDescription,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: profileGifts.map((gift, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: gift.product_name,
      })),
    },
  };

  const setBudget = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value === 'all') next.delete('budget');
    else next.set('budget', value);
    setSearchParams(next, { replace: false, preventScrollReset: true });
  };

  return (
    <>
      <Helmet>
        <html lang="en" />
        <title>{title}</title>
        <meta name="description" content={profile.metaDescription} />
        <meta name="robots" content={getRobotsContent('en')} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={profile.metaDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>

      <div className="min-h-screen bg-[#F5F5F4] flex flex-col">
        <Header />
        <main className="flex-grow py-10 px-6">
          <EnglishSeasonalBanner />
          <div className="max-w-[1100px] mx-auto space-y-8">
            <section className="rounded-[32px] border border-[#E7E5E4] bg-white px-8 py-10 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <Link to="/" className="inline-flex items-center gap-2 text-[13px] text-[#78716C] hover:text-[#1C1917] font-bold uppercase tracking-widest">
                  <ArrowLeft size={14} /> All gift ideas
                </Link>
                <Link to="/" aria-label="Home" className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#E7E5E4] bg-white text-[#78716C] hover:text-[#1C1917]">
                  <Home size={16} />
                </Link>
              </div>
              <div className="flex items-start gap-5">
                <span className="text-[50px] leading-none" aria-hidden="true">{profile.emoji}</span>
                <div>
                  <h1 className="text-[34px] sm:text-[44px] font-black tracking-tight text-[#1C1917]">{profile.title}</h1>
                  <div className="mt-4 space-y-3">
                    {profile.introParagraphs.map((paragraph) => (
                      <p key={paragraph} className="text-[15px] leading-relaxed text-[#57534E] max-w-[780px]">{paragraph}</p>
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-[13px] leading-relaxed text-[#78716C] max-w-[780px] mt-6 border-l-4 border-[#1a7431] pl-4">
                {getEnglishDisclosure(AMAZON_CONFIG.MARKET)}
              </p>
            </section>

            <section aria-label="Budget" className="space-y-5">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Budget filter">
                <span className="text-sm font-bold text-[#57534E] mr-1">Budget:</span>
                {BUDGET_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setBudget(key)}
                    aria-pressed={budget === key}
                    className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${budget === key ? 'bg-[#1C1917] text-white border-[#1C1917]' : 'bg-white text-[#57534E] border-[#E7E5E4] hover:border-[#1C1917]'}`}
                  >
                    {budgetLabels[key]}
                  </button>
                ))}
              </div>

              {isLoading ? (
                <p className="text-[#57534E]">Loading ideas…</p>
              ) : visibleGifts.length ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visibleGifts.map((gift) => (
                    <MemoGiftCard key={gift.id} gift={gift} useAffiliateLink />
                  ))}
                </div>
              ) : (
                <p className="text-[#57534E]">No ideas in this budget range yet. Try another range.</p>
              )}

              <p className="text-[12px] text-[#78716C]">
                Prices and availability can change. Check the final price on Amazon before buying.
              </p>
            </section>

            <nav aria-label="Related gift pages" className="pt-6 border-t border-[#E7E5E4]">
              <h2 className="text-xl font-extrabold text-[#1C1917]">More practical ideas</h2>
              <ul className="flex flex-wrap gap-3 mt-4">
                {profile.relatedLinks.map((link) => (
                  <li key={link.href}>
                    <Link to={link.href} className="inline-flex px-5 py-2.5 rounded-full bg-white border border-[#E7E5E4] font-bold text-[#1C1917] hover:border-[#1a7431]">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}

export default EnglishProfilePage;
