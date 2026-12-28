export const SUMMER_SEASON = 'verano';
export const WINTER_SEASON = 'invierno';

export function getGiftSeason(date = new Date()) {
  const month = date.getMonth();
  if (month >= 3 && month <= 8) return SUMMER_SEASON;
  return WINTER_SEASON;
}

export function isGiftVisibleInSeason(gift, date = new Date()) {
  const season = String(gift?.season || '').trim().toLowerCase();
  if (season !== SUMMER_SEASON && season !== WINTER_SEASON) return true;
  return season === getGiftSeason(date);
}

export function filterGiftsBySeason(gifts, date = new Date()) {
  if (!Array.isArray(gifts)) return [];
  return gifts.filter((gift) => isGiftVisibleInSeason(gift, date));
}
