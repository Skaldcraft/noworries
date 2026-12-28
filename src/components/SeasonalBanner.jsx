/* eslint-disable react-hooks/set-state-in-effect */
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Clock, X } from 'lucide-react';

import { useState, useEffect, useCallback } from 'react';

import { BANNER_SCHEDULE } from '../data/banner-schedule.js';

const DISMISS_COOKIE = 'nw_banner_dismissed';
const DISMISS_TTL_SEC = 86400;
// Legacy snooze cookie is still honored if present, but no longer written.
const SNOOZE_COOKIE = 'nw_banner_snoozed';

function getCookie(name) {
  for (const row of document.cookie.split('; ')) {
    if (row.startsWith(name + '=')) return row.slice(name.length + 1);
  }
  return null;
}

function isDismissedCookie() {
  return getCookie(DISMISS_COOKIE) === '1' || getCookie(SNOOZE_COOKIE) === '1';
}

function setDismissCookie() {
  document.cookie = `${DISMISS_COOKIE}=1; max-age=${DISMISS_TTL_SEC}; path=/; SameSite=Lax`;
}

const URGENT_PATTERNS = /última llamada|última oportunidad|solo si usas|o no llegarán|te la juegas/i;

function daysRemaining(endDate) {
  const now = new Date();
  const diff = endDate.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

function createDate(year, month, day) {
  // 12:00 local avoids DST edge cases around midnight.
  return new Date(year, month, day, 12, 0, 0, 0);
}

function createEndDate(year, month, day) {
  return new Date(year, month, day, 23, 59, 59, 999);
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function isBetween(date, start, end) {
  return date >= start && date <= end;
}

function getEasterSunday(year) {
  // Meeus/Jones/Butcher algorithm for Gregorian calendar.
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;

  return createDate(year, month - 1, day);
}

function getFirstSundayOfMay(year) {
  const mayFirst = createDate(year, 4, 1);
  const dayOfWeek = mayFirst.getDay();
  const offset = (7 - dayOfWeek) % 7;
  return addDays(mayFirst, offset);
}

function getBlackFriday(year) {
  const novemberFirst = createDate(year, 10, 1);
  const dayOfWeek = novemberFirst.getDay();
  const firstThursdayOffset = (4 - dayOfWeek + 7) % 7;
  const fourthThursday = addDays(novemberFirst, firstThursdayOffset + 21);
  return addDays(fourthThursday, 1);
}

function isBridgeFriendlyWeekday(dayOfWeek) {
  return dayOfWeek === 1 || dayOfWeek === 2 || dayOfWeek === 4 || dayOfWeek === 5;
}

function getHolidayLeadWindow(start, holidayDate) {
  if (!isBridgeFriendlyWeekday(holidayDate.getDay())) {
    return null;
  }

  return {
    start,
    end: addDays(holidayDate, -2)
  };
}

function getCampaignBanner(campaign, date) {
  if (typeof campaign.getBanner === 'function') {
    return campaign.getBanner(date);
  }

  return campaign.banner;
}

function selectCampaign(campaigns, date) {
  const campaign = campaigns.find(({ start, end }) => {
    const s = new Date(start);
    s.setHours(0, 0, 0, 0);
    const e = new Date(end);
    e.setHours(23, 59, 59, 999);
    return isBetween(date, s, e);
  });
  if (!campaign) return null;
  const banner = { ...getCampaignBanner(campaign, date) };
  if (campaign.start) {
      const startWithTime = new Date(campaign.start);
      startWithTime.setHours(0, 0, 0, 0);
      banner.startDate = startWithTime;
    }
    if (campaign.end) {
    const endWithTime = new Date(campaign.end);
    endWithTime.setHours(23, 59, 59, 999);
    banner.endDate = endWithTime;
  }
  return banner;
}

function getOctoberBridgeWindow(year) {
  const nationalDay = createDate(year, 9, 12);

  return getHolidayLeadWindow(createDate(year, 9, 1), nationalDay);
}

function getDecemberBridgeWindow(year) {
  const constitutionDay = createDate(year, 11, 6);
  const immaculadaDay = createDate(year, 11, 8);
  const bridgeCandidates = [];

  if (isBridgeFriendlyWeekday(constitutionDay.getDay())) {
    bridgeCandidates.push(constitutionDay);
  }

  if (immaculadaDay.getDay() === 2) {
    bridgeCandidates.push(addDays(immaculadaDay, -1));
  } else if (isBridgeFriendlyWeekday(immaculadaDay.getDay())) {
    bridgeCandidates.push(immaculadaDay);
  }

  if (bridgeCandidates.length === 0) {
    return null;
  }

  const bridgeStart = bridgeCandidates.reduce((earliest, candidate) => (
    candidate < earliest ? candidate : earliest
  ));

  return {
    start: createDate(year, 11, 1),
    end: addDays(bridgeStart, -1)
  };
}

function getAugustBridgeWindow(year) {
  const assumptionDay = createDate(year, 7, 15);

  return getHolidayLeadWindow(createDate(year, 7, 1), assumptionDay);
}

function getNovemberLongWeekendWindow(year) {
  const allSaintsDay = createDate(year, 10, 1);

  return getHolidayLeadWindow(addDays(allSaintsDay, -8), allSaintsDay);
}

function getDynamicCampaigns(year) {
  const easterSunday = getEasterSunday(year);
  const holyThursday = addDays(easterSunday, -3);
  const holyWednesday = addDays(easterSunday, -4);
  const easterCampaignStart = addDays(easterSunday, -28);
  const april14 = createDate(year, 3, 14);
  const mothersDay = getFirstSundayOfMay(year);
  const april15 = createDate(year, 3, 15);
  const april22 = createDate(year, 3, 22);
  const april23 = createDate(year, 3, 23);
  const augustBridgeWindow = getAugustBridgeWindow(year);
  const octoberBridgeWindow = getOctoberBridgeWindow(year);
  const novemberLongWeekendWindow = getNovemberLongWeekendWindow(year);
  const blackFriday = getBlackFriday(year);
  const blackFridayWarmupStart = addDays(blackFriday, -14);
  const cyberMonday = addDays(blackFriday, 3);
  const decemberBridgeWindow = getDecemberBridgeWindow(year);

  return [
    {
      start: easterCampaignStart,
      end: holyWednesday,
      getBanner: () => ({
        text: '🐣 Pascua (' + easterSunday.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) + '): prepara ese detalle que ilusiona antes de que llegue la prisa',
        path: '/perfil/ninos',
        query: 'pascua primavera niños familia',
        filter: { profiles: ['ninos', 'mejor_amigo'], priceRanges: ['under15', '15-35'], useContexts: ['celebracion', 'juego', 'compartir'] }
      })
    },
    {
      start: holyThursday,
      end: april14,
      getBanner: (currentDate) => {
        const transitionBanners = [
          {
            text: '🌿 Abril invita a moverse: prepara una escapada de fin de semana y desconecta de verdad',
            path: '/perfil/deportistas',
            query: 'escapada fin de semana deporte aire libre',
            filter: { profiles: ['deportistas', 'viajeros'], priceRanges: ['15-35', '35-70'], useContexts: ['aire_libre', 'deporte', 'escapada'] }
          },
          {
            text: '🏃‍♀️ Más luz, más energía: regálate aire libre con ideas para deporte y planes activos',
            path: '/perfil/deportistas',
            query: 'deporte aire libre primavera actividad',
            filter: { profiles: ['deportistas', 'viajeros'], priceRanges: ['15-35', '35-70'], useContexts: ['aire_libre', 'deporte', 'escapada'] }
          }
        ];

        return transitionBanners[currentDate.getDate() % transitionBanners.length];
      }
    },
    {
      start: april15,
      end: april22,
      banner: {
        text: '✈️ Puente de mayo a la vista: prepara una escapada y crea recuerdos que sí se quedan',
        path: '/perfil/viajeros',
        query: 'escapada viaje puente mayo',
        filter: { profiles: ['viajeros', 'deportistas'], priceRanges: ['15-35', '35-70'], useContexts: ['escapada', 'viaje', 'equipaje'] }
      }
    },
    {
      start: april23,
      end: mothersDay,
      banner: {
        text: '🌸 Día de la Madre se acerca: adelántate y elige hoy un detalle que le emocione de verdad',
        path: '/perfil/mama',
        query: 'regalo para madre mamá',
        filter: { profiles: ['mama'], priceRanges: ['15-35', '35-70'], useContexts: ['autocuidado', 'recuerdo', 'detalle'] }
      }
    },
    augustBridgeWindow && {
      start: augustBridgeWindow.start,
      end: augustBridgeWindow.end,
      banner: {
        text: '🧳 Agosto se presta a escaparse: ideas útiles para moverte con más comodidad y menos carga',
        path: '/perfil/viajeros',
        query: 'viajes verano escapada viajero',
        filter: { profiles: ['viajeros', 'deportistas'], priceRanges: ['15-35', '35-70'], useContexts: ['viaje', 'escapada', 'equipaje'] }
      }
    },
    octoberBridgeWindow && {
      start: octoberBridgeWindow.start,
      end: octoberBridgeWindow.end,
      banner: {
        text: '🎒 Octubre invita a salir: ideas pensadas para moverte con más comodidad y disfrutar del camino',
        path: '/perfil/viajeros',
        query: 'viajes escapada octubre viajero',
        filter: { profiles: ['viajeros', 'deportistas'], priceRanges: ['15-35', '35-70'], useContexts: ['viaje', 'escapada', 'equipaje'] }
      }
    },
    novemberLongWeekendWindow && {
      start: novemberLongWeekendWindow.start,
      end: novemberLongWeekendWindow.end,
      banner: {
        text: '🍂 A veces un cambio de aire basta: detalles prácticos para viajar más cómodo y disfrutar mejor',
        path: '/perfil/viajeros',
        query: 'viajes viajero escapada otoño',
        filter: { profiles: ['viajeros', 'deportistas'], priceRanges: ['15-35', '35-70'], useContexts: ['viaje', 'escapada', 'equipaje'] }
      }
    },
    {
      start: blackFridayWarmupStart,
      end: addDays(blackFriday, -1),
      getBanner: () => ({
        text: '🖤 Black Friday (' + blackFriday.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }) + '): prepara tu lista con calma y compra con cabeza',
        path: '/perfil/gente_tecnologica',
        query: 'tecnología ofertas gadgets',
        filter: { profiles: ['gente_tecnologica', 'para_videojugadores'], priceRanges: ['35-70', '70-150'], useContexts: ['setup', 'entretenimiento', 'movil'] }
      })
    },
    {
      start: blackFriday,
      end: cyberMonday,
      banner: {
        text: '🛍️ Días de ofertas: aprovecha para adelantar regalos y ahorrar preocupaciones de diciembre',
        path: '/perfil/basicos-utiles/',
        query: 'ofertas regalos prácticos esenciales',
        filter: { profiles: ['basicos_utiles', 'gente_tecnologica'], priceRanges: ['15-35', '35-70'], useContexts: ['uso_diario', 'entretenimiento'] }
      }
    },
    decemberBridgeWindow && {
      start: decemberBridgeWindow.start,
      end: decemberBridgeWindow.end,
      banner: {
        text: '🧳 Diciembre arranca con ganas de salir: elige algo útil para ir más ligero y disfrutar más',
        path: '/perfil/viajeros',
        query: 'viajes viajero escapada diciembre',
        filter: { profiles: ['viajeros', 'deportistas'], priceRanges: ['15-35', '35-70'], useContexts: ['viaje', 'escapada', 'equipaje'] }
      }
    }
  ].filter(Boolean);
}

function selectDynamicBanner(date) {
  return selectCampaign(getDynamicCampaigns(date.getFullYear()), date);
}

export function selectBanner(date) {
  const dynamicBanner = selectDynamicBanner(date);
  if (dynamicBanner) return dynamicBanner;

  const month = date.getMonth();
  const day = date.getDate();
  const candidates = BANNER_SCHEDULE.filter(
    e => e.month === month && day >= e.from && day <= e.to
  );
  if (candidates.length === 0) return null;
  const entry = candidates.length === 1
    ? candidates[0]
    : candidates[(day - 1) % candidates.length];
  return {
    ...entry,
    startDate: createDate(date.getFullYear(), entry.month, entry.from),
    endDate: createEndDate(date.getFullYear(), entry.month, entry.to),
  };
}

const EMOJI_RE = /^(\p{Emoji}+)\s*/u;

export function extractIcon(text) {
  const match = text.match(EMOJI_RE);
  return match ? { icon: match[1], rest: text.slice(match[0].length) } : { icon: null, rest: text };
}

export function deriveCampaignSlug(text, path) {
  const cleaned = text.replace(/^[^\w]+\s*/, '').split(/[:]+/)[0].trim().toLowerCase().replace(/\s+/g, '-').slice(0, 40);
  return cleaned || path.replace(/\/perfil\//, '') || 'unknown';
}

function trackBannerClick(campaignSlug, path) {
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'banner_click', {
      campaign: campaignSlug,
      path: path,
      timestamp: new Date().toISOString(),
    });
  }
}

function SeasonalBanner({ onSearchQueryChange, isBannerActive, activeBannerTitle, onBannerDismiss }) {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const [isDismissed, setIsDismissed] = useState(false);
  const [banner, setBanner] = useState({ text: '', path: '', query: '', filter: null, campaign: '', icon: null, endDate: null, isUrgent: false });
  const [remaining, setRemaining] = useState(null);

  const tick = useCallback(() => {
    if (!banner.endDate) return;
    setRemaining(daysRemaining(banner.endDate));
  }, [banner.endDate]);

  useEffect(() => {
    if (isDismissedCookie()) {
      setIsDismissed(true);
      return;
    }
    const now = new Date();
    const selected = selectBanner(now);
    if (selected) {
      const { icon, rest } = extractIcon(selected.text);
      const isUrgent = URGENT_PATTERNS.test(selected.text);
      const end = selected.endDate || null;
      setBanner({
        text: rest || selected.text,
        path: selected.path,
        query: selected.query,
        filter: selected.filter || null,
        links: selected.links || null,
        campaign: deriveCampaignSlug(selected.text, selected.query || selected.path),
        icon,
        endDate: end,
        isUrgent,
      });
      if (end) setRemaining(daysRemaining(end));
    }
  }, []);

  useEffect(() => {
    if (!banner.endDate) return;
    const id = setInterval(tick, 60 * 1000);
    return () => clearInterval(id);
  }, [banner.endDate, tick]);

  const handleDismiss = () => {
    setDismissCookie();
    setIsDismissed(true);
  };

  // Mini indicator when banner filter is active
  if (isBannerActive && activeBannerTitle) {
    const shortName = activeBannerTitle.replace(/^[^a-zA-Z0-9áéíóúñü\s]+/, '').split(':')[0].trim();
    return (
      <div className="py-2 px-4 rounded-xl" style={{ background: "rgba(200, 230, 58, 0.92)" }}>
        <div className="max-w-[1100px] mx-auto flex items-center justify-between">
          <span className="text-[14px] sm:text-[15px] font-semibold text-[#1A2A08]">
            🎯 {shortName}
          </span>
          <button
            onClick={onBannerDismiss}
            className="flex items-center justify-center w-7 h-7 rounded-full bg-black/5 hover:bg-black/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A2A08]/30"
            aria-label="Cerrar sugerencias"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    );
  }

  if (isDismissed || !banner.text) return null;

  return (
    <div
      data-banner-component="seasonal-banner"
      data-banner-campaign={banner.campaign}
      data-banner-path={banner.path}
      data-banner-visible={String(!!banner.text)}
      data-banner-urgent={String(banner.isUrgent)}
      role="status" aria-live="polite"
      className={`py-3 px-4 rounded-xl transition-colors ${banner.isUrgent ? 'animate-urgent-pulse' : ''}`}
      style={{ background: "rgba(200, 230, 58, 0.92)" }}
    >
      <div className="max-w-[1100px] mx-auto flex items-center justify-between relative group">
        {banner.links ? (
          <div className="flex-grow flex flex-wrap items-center justify-center gap-2 text-[14px] sm:text-[15px] font-semibold text-[#1A2A08]">
            <span className="text-center">{banner.icon} {banner.text}</span>
            {banner.links.map((link) => (
              <button
                key={link.label}
                type="button"
                data-banner-cta="choice"
                onClick={() => {
                  onSearchQueryChange?.({ query: link.query, filter: link.filter, text: link.title });
                  trackBannerClick(banner.campaign, link.query);
                }}
                className="rounded-full border border-[#1A2A08]/40 px-3 py-1 hover:bg-[#1A2A08]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A2A08]/30"
              >
                {link.label}
              </button>
            ))}
          </div>
        ) : (
        <Link
          to={banner.query ? `/?q=${encodeURIComponent(banner.query)}` : banner.path}
          data-banner-cta="link"
          onClick={(e) => {
            if (banner.query) {
              if (isHome) {
                e.preventDefault();
                if (onSearchQueryChange) {
                  onSearchQueryChange(banner.filter ? { query: banner.query, filter: banner.filter, text: banner.text } : banner.query);
                }
              }
            }
            trackBannerClick(banner.campaign, banner.query || banner.path);
          }}
          className="flex-grow flex items-center justify-center gap-2 text-[14px] sm:text-[15px] font-semibold leading-[1.4] text-[#1A2A08] transition-all py-1 px-4 -mx-4 rounded-full border border-[#1A2A08]/0 hover:border-[#1A2A08]/30 hover:bg-[#1A2A08]/6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A2A08]/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[#C8E63A]"
        >
          {banner.icon && (
            <span className="text-lg sm:text-xl shrink-0" aria-hidden="true">{banner.icon}</span>
          )}
          <span className="line-clamp-1 sm:line-clamp-none text-center">{banner.text}</span>
          {remaining !== null && remaining <= 3 && (
            <span className="shrink-0 flex items-center gap-1 text-[13px] font-bold text-[#1A2A08] bg-black/10 rounded-full px-2.5 py-0.5">
              <Clock size={13} />
              {remaining === 0 ? '¡Hoy!' : `${remaining}d`}
            </span>
          )}
          <ArrowRight size={15} className="shrink-0 text-[#1A2A08]/40 group-hover:text-[#1A2A08] transition-all -translate-x-1 group-hover:translate-x-0.5" />
        </Link>
        )}
        <button
          onClick={handleDismiss}
          data-banner-action="dismiss"
          className="shrink-0 flex items-center justify-center w-7 h-7 rounded-full bg-black/5 hover:bg-black/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A2A08]/30"
          aria-label="Cerrar banner estacional"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#1A2A08" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="4" y1="4" x2="12" y2="12" />
            <line x1="12" y1="4" x2="4" y2="12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default SeasonalBanner;
