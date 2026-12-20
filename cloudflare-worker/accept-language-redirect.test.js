import { describe, it, expect } from 'vitest';
import {
  getStoredLanguagePreference,
  detectPreferredVariant,
  resolveRequestedVariant,
  getEquivalentPath,
  getRedirectUrl,
} from './accept-language-redirect.js';

function makeRequest(url, { method = 'GET', headers = {} } = {}) {
  return new Request(url, { method, headers });
}

describe('stored language preference', () => {
  it('reads only valid stored values', () => {
    expect(getStoredLanguagePreference('nw_lang_pref=en; other=x')).toBe('en');
    expect(getStoredLanguagePreference('nw_lang_pref=es')).toBe('es');
    expect(getStoredLanguagePreference('nw_lang_pref=fr')).toBeNull();
    expect(getStoredLanguagePreference('')).toBeNull();
  });

  it('lets a stored preference win over Accept-Language', () => {
    expect(resolveRequestedVariant({
      cookieHeader: 'nw_lang_pref=en',
      acceptLanguage: 'es-ES,es;q=0.9',
    })).toBe('en');
  });
});

describe('Accept-Language detection', () => {
  it('routes Spanish and English by quality value', () => {
    expect(detectPreferredVariant('es-ES,es;q=0.9,en;q=0.8')).toBe('es');
    expect(detectPreferredVariant('en-US,en;q=0.9')).toBe('en');
    expect(detectPreferredVariant('en;q=0.7,es;q=0.9')).toBe('es');
  });

  it('uses English when no supported language is present', () => {
    expect(detectPreferredVariant('fr-FR,fr;q=0.9')).toBe('en');
    expect(detectPreferredVariant('')).toBe('en');
  });
});

describe('worker equivalent paths', () => {
  it('maps phase-1 profiles and preserves params', () => {
    expect(getEquivalentPath('/perfil/mama/', '?budget=15-35&profile=mama', 'en'))
      .toBe('/profile/mom/?budget=15-35&profile=mama');
    expect(getEquivalentPath('/profile/mom/', '?market=ca&budget=under15', 'es'))
      .toBe('/perfil/mama/?budget=under15');
  });

  it('does not redirect to unmapped profiles or pages', () => {
    expect(getEquivalentPath('/perfil/manitas/', '', 'en')).toBeNull();
    expect(getEquivalentPath('/profile/dad/', '', 'es')).toBeNull();
    expect(getEquivalentPath('/editorial/sea-un-ninja/', '', 'en')).toBeNull();
  });

  it('keeps support pages on their own path', () => {
    expect(getEquivalentPath('/politica-cookies', '', 'en')).toBe('/cookie-policy'); expect(getEquivalentPath('/cookie-policy', '', 'es')).toBe('/politica-cookies');
  });
});

describe('worker redirect rules', () => {
  const spanishProfile = 'https://noworries.gift/perfil/mama/?budget=15-35';

  it('redirects a first English visit to the equivalent English page', () => {
    expect(getRedirectUrl(makeRequest(spanishProfile, {
      headers: { 'accept-language': 'en-US,en;q=0.9' },
    }))).toBe('https://en.noworries.gift/profile/mom/?budget=15-35');
  });

  it('never redirects crawlers or bots', () => {
    expect(getRedirectUrl(makeRequest(spanishProfile, {
      headers: { 'accept-language': 'en-US', 'user-agent': 'Mozilla/5.0 Googlebot/2.1' },
    }))).toBeNull();
    expect(getRedirectUrl(makeRequest(spanishProfile, {
      headers: { 'accept-language': 'en-US', 'user-agent': 'curl/8.0' },
    }))).toBeNull();
  });

  it('does not redirect when the requested variant matches the host', () => {
    expect(getRedirectUrl(makeRequest('https://en.noworries.gift/profile/mom/', {
      headers: { 'accept-language': 'en-US' },
    }))).toBeNull();
  });

  it('does not redirect when no equivalent exists', () => {
    expect(getRedirectUrl(makeRequest('https://noworries.gift/perfil/manitas/', {
      headers: { 'accept-language': 'en-US' },
    }))).toBeNull();
  });

  it('ignores non-read requests, non-site hosts and static routes', () => {
    expect(getRedirectUrl(makeRequest(spanishProfile, {
      method: 'POST',
      headers: { 'accept-language': 'en-US' },
    }))).toBeNull();
    expect(getRedirectUrl(makeRequest('https://example.com/', {
      headers: { 'accept-language': 'en-US' },
    }))).toBeNull();
    expect(getRedirectUrl(makeRequest('https://noworries.gift/robots.txt', {
      headers: { 'accept-language': 'en-US' },
    }))).toBeNull();
  });

  it('handles the www English host without a loop', () => {
    expect(getRedirectUrl(makeRequest('https://www.en.noworries.gift/', {
      headers: { 'accept-language': 'es-ES' },
    }))).toBe('https://noworries.gift/');
  });
});
