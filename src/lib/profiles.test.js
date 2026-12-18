import { describe, it, expect } from 'vitest';
import { getProfileIdFromGiftId, getProfileSlug, getProfileIdFromSlug, PROFILE_DISPLAY_ORDER, profileDisplayLabels } from './profiles';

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

  it('resolves canonical profile slugs back to profile ids', () => {
    expect(getProfileIdFromSlug('mama')).toBe('mama');
    expect(getProfileIdFromSlug('mejor-amigo')).toBe('mejor_amigo');
    expect(getProfileIdFromSlug('amigo-invisible')).toBe('amigo_invisible');
    expect(getProfileIdFromSlug('quien-lo-tiene-todo')).toBe('quien_lo_tiene_todo');
    expect(getProfileIdFromSlug('regalos-bienestar-autocuidado')).toBe('vidaconsciente');
    expect(getProfileIdFromSlug('sin-ocasion-especial')).toBe('detalle');
  });
});
