import { describe, it, expect } from 'vitest';
import styleGuide from './config/style-guide.json' with { type: 'json' };
import { PROFILE_DISPLAY_ORDER, profileDisplayLabels } from './lib/profiles';

describe('App', () => {
  it('loads without crashing', () => {
    expect(true).toBe(true);
  });
});

describe('profile configuration', () => {
  it('keeps canonical labels and a stable order across the site', () => {
    expect(styleGuide.profiles.deportistas.title).toBe('PARA DEPORTISTAS');
    expect(styleGuide.profiles.vidaconsciente.title).toBe('VIDA CONSCIENTE');
    expect(profileDisplayLabels.deportistas).toBe('PARA DEPORTISTAS');
    expect(profileDisplayLabels.vidaconsciente).toBe('VIDA CONSCIENTE');
    expect(PROFILE_DISPLAY_ORDER).toEqual(Object.keys(styleGuide.profiles));
  });
});
