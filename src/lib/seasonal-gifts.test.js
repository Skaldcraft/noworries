import { describe, expect, it } from 'vitest';
import {
  isGiftVisibleInSeason,
  getGiftSeason,
  SUMMER_SEASON,
  WINTER_SEASON,
} from './seasonal-gifts';

describe('seasonal gift visibility', () => {
  it('uses summer from April through September', () => {
    expect(getGiftSeason(new Date(2026, 3, 1))).toBe(SUMMER_SEASON);
    expect(getGiftSeason(new Date(2026, 8, 30))).toBe(SUMMER_SEASON);
  });

  it('uses winter from October through March', () => {
    expect(getGiftSeason(new Date(2026, 9, 1))).toBe(WINTER_SEASON);
    expect(getGiftSeason(new Date(2026, 2, 31))).toBe(WINTER_SEASON);
  });

  it('hides seasonal gifts outside their month range', () => {
    expect(isGiftVisibleInSeason({ season: SUMMER_SEASON }, new Date(2026, 5, 1))).toBe(true);
    expect(isGiftVisibleInSeason({ season: SUMMER_SEASON }, new Date(2026, 11, 1))).toBe(false);
    expect(isGiftVisibleInSeason({ season: WINTER_SEASON }, new Date(2026, 11, 1))).toBe(true);
    expect(isGiftVisibleInSeason({ season: WINTER_SEASON }, new Date(2026, 5, 1))).toBe(false);
  });

  it('keeps gifts without a season visible year-round', () => {
    expect(isGiftVisibleInSeason({}, new Date(2026, 0, 1))).toBe(true);
  });
});
