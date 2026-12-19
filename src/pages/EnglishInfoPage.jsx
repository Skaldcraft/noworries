import { Helmet } from 'react-helmet-async';
import { Link, useLocation } from 'react-router-dom';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getEnglishInfoPage } from '@/data/english-info-content';
import { getEnglishDisclosure } from '@/data/english-site-content';
import { AMAZON_CONFIG } from '@/config';
import { getCanonicalUrl, getRobotsContent } from '@/lib/variant-seo';

function EnglishInfoPage() {
  const location = useLocation();
  const page = getEnglishInfoPage(location.pathname, AMAZON_CONFIG.MARKET);

  if (!page) {
    return (
      <>
        <Helmet>
          <html lang="en" />
          <title>Page not found | NoWorries</title>
          <meta name="robots" content="noindex,nofollow" />
        </Helmet>
        <div className="min-h-screen bg-[#F5F5F4] flex flex-col">
          <Header />
          <main className="flex-grow flex items-center justify-center px-6 text-center">
            <div>
              <h1 className="text-2xl font-bold text-[#1C1917] mb-4">This page is not available</h1>
              <Link to="/" className="text-[#1a7431] font-bold underline">Back to gift ideas</Link>
            </div>
          </main>
          <Footer />
        </div>
      </>
    );
  }

  const canonicalUrl = getCanonicalUrl('en', page.canonicalPath);

  return (
    <>
      <Helmet>
        <html lang="en" />
        <title>{page.metaTitle}</title>
        <meta name="description" content={page.metaDescription} />
        <meta name="robots" content={getRobotsContent('en')} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={page.metaTitle} />
        <meta property="og:description" content={page.metaDescription} />
        <meta property="og:url" content={canonicalUrl} />
      </Helmet>
      <div className="min-h-screen bg-[#F5F5F4] flex flex-col">
        <Header />
        <main className="flex-grow py-12 px-6">
          <article className="max-w-[760px] mx-auto rounded-[32px] border border-[#E7E5E4] bg-white px-8 py-10 shadow-sm">
            <Link to="/" className="text-[13px] font-bold uppercase tracking-widest text-[#78716C] hover:text-[#1C1917]">
              ← All gift ideas
            </Link>
            <h1 className="text-[34px] sm:text-[42px] font-black tracking-tight text-[#1C1917] mt-6">{page.heading}</h1>
            <div className="mt-6 space-y-4">
              {page.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-[15px] leading-relaxed text-[#57534E]">{paragraph}</p>
              ))}
            </div>
            <p className="text-[12px] leading-relaxed text-[#78716C] mt-8 border-l-4 border-[#1a7431] pl-4">
              {getEnglishDisclosure(AMAZON_CONFIG.MARKET)}
            </p>
          </article>
        </main>
        <Footer />
      </div>
    </>
  );
}

export default EnglishInfoPage;
