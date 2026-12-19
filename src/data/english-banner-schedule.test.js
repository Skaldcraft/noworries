import { describe, it, expect } from 'vitest';
import { ENGLISH_BANNER_EVENTS, getEnglishBanner } from './english-banner-schedule.js';
import { ENGLISH_PROFILE_ORDER } from './english-site-content.js';

const on = (year, month, day, market = 'us') => getEnglishBanner(new Date(year, month, day, 12), market);

describe('English seasonal banner schedule', () => {
  it('covers US and Canada occasions with local dates', () => {
    expect(on(2026, 0, 5)?.id).toBe('new-year-simpler-habits');
    expect(on(2026, 1, 10)?.id).toBe('valentines-day');
    expect(on(2026, 3, 5)?.id).toBe('spring-reset');
    expect(on(2026, 4, 1)?.id).toBe('mothers-day'); // 2nd Sunday is May 10, 2026
    expect(on(2026, 5, 15)?.id).toBe('fathers-day'); // 3rd Sunday is June 21
    expect(on(2026, 5, 25)?.id).toBe('graduation-season');
    expect(on(2026, 7, 20)?.id).toBe('back-to-school');
    expect(on(2026, 9, 5, 'ca')?.id).toBe('canadian-thanksgiving'); // 2nd Monday is Oct 12
    expect(on(2026, 9, 5, 'us')?.id).toBe('halloween');
    expect(on(2026, 10, 20)?.id).toBe('us-thanksgiving'); // 4th Thursday is Nov 26
    expect(on(2026, 10, 27)?.id).toBe('black-friday');
    expect(on(2026, 11, 5)?.id).toBe('christmas-early');
    expect(on(2026, 11, 20)?.id).toBe('christmas-last-minute');
  });

  it('does not show the US Thanksgiving banner in Canada, or vice versa', () => {
    expect(on(2026, 10, 20, 'ca')?.id).not.toBe('us-thanksgiving');
    expect(on(2026, 9, 5, 'us')?.id).not.toBe('canadian-thanksgiving');
  });

  it('returns null outside seasonal windows', () => {
    expect(on(2026, 1, 20)).toBeNull();
    expect(getEnglishBanner(new Date('not-a-date'))).toBeNull();
  });

  it('links only to existing phase-1 pages with budget filters', () => {
    const validPaths = new Set(['/', ...ENGLISH_PROFILE_ORDER.map((slug) => `/profile/${slug}/`)]);
    for (const event of ENGLISH_BANNER_EVENTS) {
      const [path, query = ''] = event.path.split('?');
      expect(validPaths.has(path)).toBe(true);
      const params = new URLSearchParams(query);
      expect([...params.keys()].every((key) => key === 'budget')).toBe(true);
      expect(event.text).toBeTruthy();
      expect(event.icon).toBeTruthy();
    }
  });

  it('contains no merchant or affiliate links', () => {
    const copy = JSON.stringify(ENGLISH_BANNER_EVENTS).toLowerCase();
    expect(copy).not.toContain('amazon');
    expect(copy).not.toContain('tag=');
    expect(copy).not.toContain('http');
  });
});
