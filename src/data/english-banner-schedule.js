// English-only seasonal banner schedule for the US and Canada.
// Pure date functions: no config, no React, so it works in tests and SSR.
// Dates follow the local calendar (Canada and the US do not share Thanksgiving).
// Links point only to phase-1 pages or to the home page with a budget filter.

const at = (year, month, day, hour = 12) => new Date(year, month, day, hour, 0, 0, 0);

const endOfDay = (year, month, day) => new Date(year, month, day, 23, 59, 59, 999);

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function nthWeekday(year, month, weekday, n) {
  const firstDay = at(year, month, 1).getDay();
  const offset = (weekday - firstDay + 7) % 7;
  return 1 + offset + (n - 1) * 7;
}

const secondSundayOfMay = (year) => at(year, 4, nthWeekday(year, 4, 0, 2));
const thirdSundayOfJune = (year) => at(year, 5, nthWeekday(year, 5, 0, 3));
const canadianThanksgiving = (year) => at(year, 9, nthWeekday(year, 9, 1, 2));
const usThanksgiving = (year) => at(year, 10, nthWeekday(year, 10, 4, 4));
const blackFriday = (year) => addDays(usThanksgiving(year), 1);

function fixedWindow(year, month, from, to) {
  return { start: at(year, month, from), end: endOfDay(year, month, to) };
}

function holidayWindow(holiday, leadDays) {
  const end = holiday;
  return {
    start: addDays(holiday, -leadDays),
    end: endOfDay(end.getFullYear(), end.getMonth(), end.getDate()),
  };
}

const oneDayWindow = (date) => holidayWindow(date, 0);

// Earlier entries win if two windows overlap (a named holiday outranks a season).
export const ENGLISH_BANNER_EVENTS = [
  {
    id: 'new-year-simpler-habits',
    icon: '🧭',
    text: 'New year, simpler habits: comfort picks you’ll actually use',
    path: '/profile/wellness-self-care/',
    window: (year) => fixedWindow(year, 0, 1, 14),
  },
  {
    id: 'valentines-day',
    icon: '💘',
    text: 'Valentine’s Day: thoughtful ideas without the last-minute scramble',
    path: '/?budget=15-35',
    window: (year) => ({ start: at(year, 0, 24), end: endOfDay(year, 1, 14) }),
  },
  {
    id: 'spring-reset',
    icon: '🌱',
    text: 'Spring reset: small comforts that fit a real routine',
    path: '/profile/wellness-self-care/',
    window: (year) => ({ start: at(year, 2, 15), end: endOfDay(year, 3, 18) }),
  },
  {
    id: 'mothers-day',
    icon: '🌸',
    text: 'Mother’s Day: useful, personal gifts she’ll keep using',
    path: '/profile/mom/',
    window: (year) => holidayWindow(secondSundayOfMay(year), 21),
  },
  {
    id: 'fathers-day',
    icon: '👔',
    text: 'Father’s Day: skip the clichés, pick something he’ll use',
    path: '/?budget=35-70',
    window: (year) => holidayWindow(thirdSundayOfJune(year), 21),
  },
  {
    id: 'graduation-season',
    icon: '🎓',
    text: 'Graduation season: practical sends-off for the next step',
    path: '/?budget=15-35',
    window: (year) => ({ start: at(year, 4, 15), end: endOfDay(year, 5, 30) }),
  },
  {
    id: 'back-to-school',
    icon: '🎒',
    text: 'Back to school: reading gear and routines that stick',
    path: '/profile/book-lovers/',
    window: (year) => ({ start: at(year, 7, 1), end: endOfDay(year, 8, 15) }),
  },
  {
    id: 'canadian-thanksgiving',
    markets: ['ca'],
    icon: '🍁',
    text: 'Canadian Thanksgiving: host and home ideas that don’t add work',
    path: '/?budget=15-35',
    window: (year) => holidayWindow(canadianThanksgiving(year), 14),
  },
  {
    id: 'halloween',
    icon: '🎃',
    text: 'Halloween: low-cost treats that don’t look thrown together',
    path: '/?budget=under15',
    window: (year) => fixedWindow(year, 9, 1, 31),
  },
  {
    id: 'us-thanksgiving',
    markets: ['us'],
    icon: '🦃',
    text: 'US Thanksgiving: host gifts and small comforts',
    path: '/?budget=15-35',
    window: (year) => holidayWindow(usThanksgiving(year), 14),
  },
  {
    id: 'black-friday',
    icon: '🛒',
    text: 'Black Friday: shortlist first, then buy only what fits',
    path: '/?budget=under15',
    window: (year) => oneDayWindow(blackFriday(year)),
  },
  {
    id: 'christmas-early',
    icon: '🎄',
    text: 'Christmas: choose calmly before the December rush',
    path: '/?budget=35-70',
    window: (year) => fixedWindow(year, 11, 1, 10),
  },
  {
    id: 'christmas-last-minute',
    icon: '🎁',
    text: 'Last-minute Christmas: simple picks that still feel considered',
    path: '/?budget=under15',
    window: (year) => fixedWindow(year, 11, 11, 24),
  },
];

export function getEnglishBanner(date = new Date(), market = 'us') {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
  const year = date.getFullYear();
  const match = ENGLISH_BANNER_EVENTS.find((event) => {
    if (event.markets && !event.markets.includes(market)) return false;
    const { start, end } = event.window(year);
    return date >= start && date <= end;
  });
  if (!match) return null;
  const { start, end } = match.window(year);
  return {
    id: match.id,
    icon: match.icon,
    text: match.text,
    path: match.path,
    start,
    end,
  };
}
