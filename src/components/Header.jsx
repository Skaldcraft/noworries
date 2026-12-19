import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AMAZON_CONFIG, storeMarketPreference } from '@/config';
import { getLanguageSwitchUrl, switchLanguage } from '@/lib/language';

function Header() {
  const { t } = useTranslation();
  const location = useLocation();
  const currentPath = `${location.pathname}${location.search}`;
  const isEnglish = AMAZON_CONFIG.SITE_VARIANT === 'en';
  const esUrl = getLanguageSwitchUrl('es');
  const enUrl = getLanguageSwitchUrl('en');

  const switchMarket = (market) => {
    if (market !== 'us' && market !== 'ca') return;
    storeMarketPreference(market);
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('market', market);
    url.searchParams.delete('lang');
    window.location.assign(url.toString());
  };

  return (
    <header className="sticky top-0 z-50 bg-white px-2 py-2 lg:px-3 lg:py-2.5">
      <div className="relative max-w-[1100px] mx-auto">
        <div className="flex items-center justify-between gap-3 rounded-[1.2rem] bg-white px-3 sm:px-4 py-2.5 sm:py-3 shadow-[0_6px_18px_rgba(0,0,0,0.03)] lg:rounded-[1.5rem]">
          <div className="min-w-0">
            <p
              className="text-[19px] sm:text-[22px] font-extrabold tracking-[-0.03em] text-[#1a7431] leading-none"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {t('site.name')}
            </p>
            <p
              className="hidden sm:block text-[12px] text-[#666] mt-1 truncate max-w-[600px] font-medium"
              style={{ fontFamily: "'Inter', 'Lato', sans-serif" }}
            >
              {t('site.tagline')}
            </p>
          </div>
          <div className="shrink-0 flex flex-wrap items-center justify-end gap-2">
            {isEnglish && (
              <div className="flex items-center gap-1 rounded-full bg-[#f0f0f0] p-0.5" aria-label="Market">
                {['us', 'ca'].map((market) => (
                  <button
                    key={market}
                    type="button"
                    onClick={() => switchMarket(market)}
                    aria-pressed={AMAZON_CONFIG.MARKET === market}
                    title={market === 'us' ? 'United States · USD' : 'Canada · CAD'}
                    className={`px-2 py-1 text-[10px] font-bold rounded-full transition-colors ${AMAZON_CONFIG.MARKET === market ? 'bg-white text-[#1a7431]' : 'text-[#666] hover:text-[#1a7431]'}`}
                  >
                    {market.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
            <div key={currentPath} className="flex items-center rounded-full bg-[#f0f0f0] p-0.5 shadow-[0_2px_6px_rgba(0,0,0,0.05)]" aria-label={isEnglish ? 'Language' : 'Idioma'}>
              <button
                type="button"
                onClick={() => switchLanguage('es')}
                disabled={!esUrl}
                title={esUrl ? undefined : (isEnglish ? 'Spanish page not available yet' : undefined)}
                className={`px-2 py-1 text-[10px] font-semibold rounded-full transition-colors ${!isEnglish ? 'bg-white text-[#1a7431]' : esUrl ? 'text-[#666] hover:text-[#1a7431]' : 'text-[#bbb] cursor-not-allowed'}`}
                aria-pressed={!isEnglish}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => switchLanguage('en')}
                disabled={!enUrl}
                title={enUrl ? undefined : (isEnglish ? undefined : 'English page not available yet')}
                className={`px-2 py-1 text-[10px] font-semibold rounded-full transition-colors ${isEnglish ? 'bg-white text-[#1a7431]' : enUrl ? 'text-[#666] hover:text-[#1a7431]' : 'text-[#bbb] cursor-not-allowed'}`}
                aria-pressed={isEnglish}
              >
                EN
              </button>
            </div>
            <span
              className="hidden sm:inline-flex text-[10px] font-semibold uppercase tracking-[0.12em] text-[#666] bg-[#f0f0f0] rounded-full px-2.5 py-1 shadow-[0_2px_6px_rgba(0,0,0,0.05)]"
              style={{ fontFamily: "'Inter', 'Lato', sans-serif" }}
            >
              {isEnglish ? 'Practical guide' : 'Guía práctica'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
