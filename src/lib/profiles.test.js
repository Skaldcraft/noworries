import { describe, it, expect } from 'vitest';
import { getProfileIdFromGiftId, getProfileSlug, PROFILE_DISPLAY_ORDER, profileDisplayLabels } from './profiles.js';

describe('profiles', () => {
  it('maps gift id prefix to profile id', () => {
    expect(getProfileIdFromGiftId('for-mom-001')).toBe('mama');
    expect(getProfileIdFromGiftId('for-dad-abc')).toBe('papa');
    expect(getProfileIdFromGiftId('unknown-xxx')).toBe(null);
  });

  it('returns slug for profile', () => {
    expect(getProfileSlug('mama')).toBe('mama');
    expect(getProfileSlug('vidaconsciente')).toBe('regalos-bienestar-autocuidado');
    expect(PROFILE_DISPLAY_ORDER.length).toBeGreaterThan(10);
    expect(profileDisplayLabels.papa).toBeTruthy();
  });
});
