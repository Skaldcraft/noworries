import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';

import { AMAZON_CONFIG } from '@/config';
import { getEnglishBanner } from '../data/english-banner-schedule.js';

// Separate from the Spanish banner cookies so EN dismissals never affect ES.
const DISMISS_COOKIE = 'nw_banner_dismissed_en';
const DISMISS_TTL_SEC = 86400;

function isDismissedCookie() {
  if (typeof document === 'undefined') return false;
  return document.cookie.split('; ').some((row) => row === `${DISMISS_COOKIE}=1`);
}

function setDismissCookie() {
  if (typeof document === 'undefined') return;
  document.cookie = `${DISMISS_COOKIE}=1; max-age=${DISMISS_TTL_SEC}; path=/; SameSite=Lax`;
}

function EnglishSeasonalBanner() {
  const [dismissed, setDismissed] = useState(() => isDismissedCookie());
  const banner = getEnglishBanner(new Date(), AMAZON_CONFIG.MARKET);

  if (!banner || dismissed) return null;

  return (
    <div
      data-banner-component="english-seasonal-banner"
      data-banner-event={banner.id}
      role="status"
      aria-live="polite"
      className="mb-6 py-3 px-4 rounded-xl"
      style={{ background: 'rgba(200, 230, 58, 0.92)' }}
    >
      <div className="max-w-[1100px] mx-auto flex items-center justify-between gap-3">
        <Link
          to={banner.path}
          data-banner-cta="link"
          className="flex-grow flex items-center justify-center gap-2 text-[14px] sm:text-[15px] font-semibold leading-[1.4] text-[#1A2A08] rounded-full py-1 px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A2A08]/40"
        >
          <span className="text-lg sm:text-xl shrink-0" aria-hidden="true">{banner.icon}</span>
          <span className="line-clamp-1 sm:line-clamp-none text-center">{banner.text}</span>
          <ArrowRight size={15} className="shrink-0 text-[#1A2A08]/50" aria-hidden="true" />
        </Link>
        <button
          type="button"
          data-banner-action="dismiss"
          onClick={() => {
            setDismissCookie();
            setDismissed(true);
          }}
          aria-label="Dismiss seasonal banner"
          className="shrink-0 flex items-center justify-center w-7 h-7 rounded-full bg-black/5 hover:bg-black/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A2A08]/30"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default EnglishSeasonalBanner;
