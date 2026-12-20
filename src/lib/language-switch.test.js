import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../config.js', () => ({
  storeLanguagePreference: vi.fn(),
}));

import { storeLanguagePreference } from '../config.js';
import { switchLanguage } from './language.js';

describe('manual language switch', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('window', {
      location: {
        pathname: '/perfil/mama/',
        search: '?budget=15-35',
        assign: vi.fn(),
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('stores the preference cookie before navigating to the equivalent page', () => {
    expect(switchLanguage('en')).toBe(true);

    expect(storeLanguagePreference).toHaveBeenCalledWith('en');
    expect(window.location.assign).toHaveBeenCalledWith(
      'https://en.noworries.gift/profile/mom/?budget=15-35'
    );

    // The cookie must be written first: the Worker sees it on the next request
    // and does not auto-redirect the visitor back.
    expect(storeLanguagePreference.mock.invocationCallOrder[0]).toBeLessThan(
      window.location.assign.mock.invocationCallOrder[0]
    );
  });

  it('falls back to the English home when the page has no equivalent', () => {
    window.location.pathname = '/ocasion/nueva-etapa';
    window.location.hostname = 'noworries.gift';
    window.location.search = '';

    expect(switchLanguage('en')).toBe(true);
    expect(storeLanguagePreference).toHaveBeenCalledWith('en');
    expect(window.location.assign).toHaveBeenCalledWith('https://en.noworries.gift/');
  });

  it('falls back to the Spanish home when the page has no equivalent', () => {
    window.location.pathname = '/profile/unknown-profile';
    window.location.hostname = 'en.noworries.gift';
    window.location.search = '';

    expect(switchLanguage('es')).toBe(true);
    expect(storeLanguagePreference).toHaveBeenCalledWith('es');
    expect(window.location.assign).toHaveBeenCalledWith('https://noworries.gift/');
  });
});
