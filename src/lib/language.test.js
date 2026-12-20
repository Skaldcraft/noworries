import { describe, it, expect } from 'vitest';
import { getEquivalentPath } from './language.js';

describe('ES ↔ EN equivalents', () => {
  it('maps the home page in both directions', () => {
    expect(getEquivalentPath('/', '', 'en')).toBe('/');
    expect(getEquivalentPath('/', '', 'es')).toBe('/'); expect(getEquivalentPath('/sobre-nosotros', '', 'en')).toBe('/about-us'); expect(getEquivalentPath('/aviso-legal', '', 'en')).toBe('/legal-notice'); expect(getEquivalentPath('/politica-privacidad', '', 'en')).toBe('/privacy-policy'); expect(getEquivalentPath('/politica-cookies', '', 'en')).toBe('/cookie-policy'); expect(getEquivalentPath('/about-us', '', 'es')).toBe('/sobre-nosotros'); expect(getEquivalentPath('/privacy-policy', '', 'es')).toBe('/politica-privacidad');
  });

  it('maps the five phase-1 Spanish profiles to English slugs', () => {
    expect(getEquivalentPath('/perfil/mama/', '', 'en')).toBe('/profile/mom/');
    expect(getEquivalentPath('/perfil/amantes-de-los-animales/', '', 'en')).toBe('/profile/pet-lovers/');
    expect(getEquivalentPath('/perfil/creativos/', '', 'en')).toBe('/profile/book-lovers/');
    expect(getEquivalentPath('/perfil/regalos-bienestar-autocuidado/', '', 'en')).toBe('/profile/wellness-self-care/');
    expect(getEquivalentPath('/perfil/bebes/', '', 'en')).toBe('/profile/baby-shower-new-parents/');
  });

  it('maps English slugs back to Spanish slugs', () => {
    expect(getEquivalentPath('/profile/mom/', '', 'es')).toBe('/perfil/mama/');
    expect(getEquivalentPath('/profile/pet-lovers/', '', 'es')).toBe('/perfil/amantes-de-los-animales/');
    expect(getEquivalentPath('/profile/book-lovers/', '', 'es')).toBe('/perfil/creativos/');
    expect(getEquivalentPath('/profile/wellness-self-care/', '', 'es')).toBe('/perfil/regalos-bienestar-autocuidado/');
    expect(getEquivalentPath('/profile/baby-shower-new-parents/', '', 'es')).toBe('/perfil/bebes/');
  });

  it('preserves budget, profile and filter params', () => {
    expect(getEquivalentPath('/perfil/mama/', '?budget=15-35&profile=mama&market=us', 'en'))
      .toBe('/profile/mom/?budget=15-35&profile=mama&market=us');
  });

  it('drops the market when switching to Spanish and invalid markets when switching to English', () => {
    expect(getEquivalentPath('/profile/mom/', '?budget=under15&market=ca', 'es'))
      .toBe('/perfil/mama/?budget=under15');
    expect(getEquivalentPath('/perfil/mama/', '?market=es', 'en'))
      .toBe('/profile/mom/');
  });

  it('removes the legacy lang param', () => {
    expect(getEquivalentPath('/perfil/mama/', '?lang=en&budget=under15', 'en'))
      .toBe('/profile/mom/?budget=under15');
  });

  it('maps support pages in both directions', () => {
    expect(getEquivalentPath('/como-funciona', '', 'en')).toBe('/how-it-works');    expect(getEquivalentPath('/how-it-works', '', 'es')).toBe('/como-funciona');
    expect(getEquivalentPath('/politica-cookies/', '', 'en')).toBe('/cookie-policy');
    expect(getEquivalentPath('/privacy-policy', '', 'es')).toBe('/politica-privacidad');
  });

  it('returns null when no verified equivalent exists', () => {
    expect(getEquivalentPath('/perfil/manitas/', '', 'en')).toBeNull();
    expect(getEquivalentPath('/profile/dad/', '', 'es')).toBeNull();
    expect(getEquivalentPath('/editorial/sea-un-ninja/', '', 'en')).toBeNull();
  });

  it('never creates /en/ routes', () => {
    expect(getEquivalentPath('/perfil/mama/', '', 'en')).not.toContain('/en/');
  });
});
