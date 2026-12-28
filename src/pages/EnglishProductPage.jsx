import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Home } from 'lucide-react';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { AMAZON_CONFIG } from '@/config';
import { useGifts } from '@/hooks/useGifts';
import { getGiftDetailByAsin } from '@/data/market-gifts';
import { ENGLISH_PROFILES, getEnglishDisclosure } from '@/data/english-site-content.js';
import { getCanonicalUrl, getRobotsContent } from '@/lib/variant-seo';
import { buildProductPath } from '@/lib/seo-routes';
import { getBudgetLabels } from '@/lib/price';
import { trackOutboundClick } from '@/lib/consented-analytics';
import { getImageUrl } from '../utils/getImageUrl';

function EnglishProductPage() {
  const { asin } = useParams();
  const canonicalUrl = getCanonicalUrl('en', `/producto/${asin}`) || `https://en.noworries.gift/producto/${asin}`;
  const { gifts, isLoading } = useGifts();
  const [detailState, setDetailState] = useState({ asin: null, gift: null });

  useEffect(() => {
    let active = true;
    getGiftDetailByAsin(asin)
      .then((gift) => {
        if (active) setDetailState({ asin, gift });
      })
      .catch(() => {
        if (active) setDetailState({ asin, gift: null });
      });
    return () => { active = false; };
  }, [asin]);

  const detailGift = detailState.asin === asin ? detailState.gift : null;

  const product = useMemo(() => {
    const baseGift = gifts.find((gift) => gift.asin === asin || gift.id === asin);
    if (!baseGift) return null;
    // The detail lookup carries Amazon source notes; the normalized gift carries
    // the market URL, profile path and forced EN profile icon.
    return { ...detailGift, ...baseGift };
  }, [asin, detailGift, gifts]);

  const profileSlug = product?.profileTags?.find((slug) => ENGLISH_PROFILES[slug]);
  const profile = profileSlug ? ENGLISH_PROFILES[profileSlug] : null;
  const budgetLabel = getBudgetLabels()[product?.price_range] || '';
  const disclosure = getEnglishDisclosure(AMAZON_CONFIG.MARKET);
  const handleAmazonClick = () => {
    if (!product?.affiliate_url_format) return;
    trackOutboundClick({
      destinationUrl: product.affiliate_url_format,
      profileId: profileSlug || '',
      profileName: profile?.title || '',
      productId: product.asin || product.id || '',
      productName: product.product_name || '',
      linkType: 'affiliate',
    });
  };

  const relatedGifts = useMemo(() => {
    if (!product || !profileSlug) return [];
    return gifts
      .filter((gift) => gift.asin !== product.asin && gift.profileTags?.includes(profileSlug))
      .slice(0, 3);
  }, [gifts, product, profileSlug]);

  if (!isLoading && !product) {
    return (
      <>
        <Helmet>
          <html lang="en" />
          <title>Gift idea not found | NoWorries</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <div className="min-h-screen bg-[#F5F5F4] flex flex-col">
          <Header />
          <main className="flex-grow flex items-center justify-center px-6 text-center">
            <div>
              <h1 className="text-2xl font-bold text-[#1C1917] mb-4">We couldn’t find this gift idea</h1>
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

  if (isLoading || !product) {
    return (
      <div className="min-h-screen bg-[#F5F5F4] flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center px-6">
          <p className="text-[#57534E]">Loading this gift idea…</p>
        </main>
        <Footer />
      </div>
    );
  }

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: product.product_name,
    description: product.justification || '',
    url: canonicalUrl,
    inLanguage: 'en',
    image: product.image ? getImageUrl(product.image) : undefined,
  };

  return (
    <>
      <Helmet>
        <html lang="en" />
        <title>{product.product_name} | NoWorries</title>
        <meta name="description" content={product.justification || product.product_name} />
        <meta name="robots" content={getRobotsContent('en')} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={product.product_name} />
        <meta property="og:description" content={product.justification || ''} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:locale" content={AMAZON_CONFIG.MARKET === 'ca' ? 'en_CA' : 'en_US'} />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Helmet>

      <div className="min-h-screen bg-[#F5F5F4] flex flex-col">
        <Header />
        <main className="flex-grow py-10 px-6">
          <EnglishSeasonalBreadcrumb profile={profile} />
          <div className="max-w-[1100px] mx-auto space-y-8">
            <section className="rounded-[32px] border border-[#E7E5E4] bg-white px-6 py-8 sm:px-10 sm:py-10 shadow-sm">
              <div className="flex flex-wrap items-center gap-3 mb-5 text-[12px] font-bold uppercase tracking-widest text-[#78716C]">
                <span className="text-[28px] leading-none" aria-hidden="true">{profile?.emoji || '🎁'}</span>
                <span>{profile?.title || 'Gift idea'}</span>
                {budgetLabel && <span className="rounded-full bg-[#E7F7E7] px-3 py-1 text-[#166534]">{budgetLabel}</span>}
              </div>

              <h1 className="text-[30px] sm:text-[40px] font-black tracking-tight text-[#1C1917] leading-tight">
                {product.product_name}
              </h1>

              <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(260px,0.85fr)_minmax(0,1.15fr)] lg:items-start">
                <div className="rounded-2xl border border-[#E7E5E4] bg-[#FAFAF9] p-6 flex items-center justify-center">
                  <img
                    src={getImageUrl(product.image)}
                    alt={product.product_name}
                    className="max-h-[340px] max-w-full object-contain"
                    width="500"
                    height="500"
                  />
                </div>

                <div className="space-y-6">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#78716C]">Why we picked it</p>
                    <p className="mt-2 text-[15px] leading-[1.8] text-[#1C1917] italic">{product.justification}</p>
                  </div>

                  <div>
                    <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#78716C]">Why it works</p>
                    <p className="mt-2 text-[15px] leading-[1.8] text-[#57534E]">{product.why_it_works}</p>
                  </div>

                  {product.amazon_description && (
                    <div className="rounded-xl border border-[#E7E5E4] bg-[#FAFAF9] p-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-[#78716C]">From the Amazon listing</p>
                      <p className="mt-2 text-[13px] leading-relaxed text-[#57534E]">{product.amazon_description}</p>
                    </div>
                  )}

                  <div className="flex flex-col items-start gap-3 pt-2">
                    {product.affiliate_url_format ? (
                      <button
                        type="button"
                        onClick={() => {
                          handleAmazonClick();
                          window.open(product.affiliate_url_format, '_blank', 'noopener,noreferrer');
                        }}
                        className="gift-button font-bold text-white px-6 py-3 rounded-full bg-[#1B4332] hover:opacity-90 transition-opacity"
                      >
                        View on Amazon
                      </button>
                    ) : (
                      <div className="gift-button font-bold text-white px-6 py-3 rounded-full bg-[#1B4332] text-center">
                        Product details · check retailer for price
                      </div>
                    )}
                    {profile && (
                      <Link to={profile.canonicalPath} className="text-[13px] font-bold text-[#1a7431] underline underline-offset-2">
                        More ideas for {profile.title.replace(/^Gifts for /, '')}
                      </Link>
                    )}
                  </div>

                  <p className="text-[12px] leading-relaxed text-[#78716C] border-l-4 border-[#1a7431] pl-4">
                    {disclosure}
                  </p>
                </div>
              </div>
            </section>

            {relatedGifts.length > 0 && (
              <section aria-label="More gift ideas" className="space-y-5">
                <h2 className="text-2xl font-extrabold text-[#1C1917]">More ideas for {profile?.title.replace(/^Gifts for /, '') || 'this person'}</h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  {relatedGifts.map((gift) => (
                    <Link
                      key={gift.id}
                      to={buildProductPath(gift.asin) || '/'}
                      className="rounded-2xl border border-[#E7E5E4] bg-white p-4 hover:border-[#1a7431] transition-colors"
                    >
                      <img src={getImageUrl(gift.image)} alt="" className="mx-auto h-24 object-contain mb-3" />
                      <p className="text-[14px] font-bold text-[#1C1917] leading-snug">{gift.product_name}</p>
                      <p className="mt-2 text-[12px] text-[#57534E] line-clamp-2 italic">{gift.justification}</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}

function EnglishSeasonalBreadcrumb({ profile }) {
  return (
    <nav aria-label="Breadcrumb" className="max-w-[1100px] mx-auto mb-6 flex flex-wrap items-center gap-3 text-[12px] font-bold text-[#78716C]">
      <Link to="/" className="inline-flex items-center gap-1 hover:text-[#1C1917]">
        <Home size={14} /> All gift ideas
      </Link>
      {profile && (
        <>
          <span aria-hidden="true">/</span>
          <Link to={profile.canonicalPath} className="hover:text-[#1C1917]">{profile.title}</Link>
        </>
      )}
    </nav>
  );
}

export default EnglishProductPage;
