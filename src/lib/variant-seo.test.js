import { describe, it, expect } from 'vitest';
import {
  getVariantForHost,
  getVariantDomain,
  getCanonicalPath,
  getCanonicalUrl,
  getAlternateLinks,
  getRobotsContent,
  getHtmlLang,
} from './variant-seo.js';

describe('variant SEO helpers', () => {
  it('detects the variant from the host', () => {
    expect(getVariantForHost('noworries.gift')).toBe('es');
    expect(getVariantForHost('en.noworries.gift')).toBe('en');
    expect(getVariantForHost('www.en.noworries.gift')).toBe('en');
  });

  it('uses self-referencing canonicals on each host', () => {
    expect(getVariantDomain('es')).toBe('https://noworries.gift');
    expect(getVariantDomain('en')).toBe('https://en.noworries.gift');
    expect(getCanonicalUrl('es', '/')).toBe('https://noworries.gift');
    expect(getCanonicalUrl('en', '/')).toBe('https://en.noworries.gift');
    expect(getCanonicalUrl('en', '/profile/mom/')).toBe('https://en.noworries.gift/profile/mom/');
    expect(getCanonicalUrl('en', '/producto/B0GSGKV1HC')).toBe('https://en.noworries.gift/producto/B0GSGKV1HC');
    expect(getCanonicalPath('en', '/profile/mom/')).toBe('/profile/mom/'); expect(getCanonicalPath('en', '/about-us')).toBe('/about-us'); expect(getCanonicalPath('es', '/sobre-nosotros')).toBe('/sobre-nosotros'); expect(getCanonicalPath('en', '/sobre-nosotros')).toBeNull(); expect(getCanonicalPath('es', '/about-us')).toBeNull();
    expect(getCanonicalUrl('en', '/profile/unknown/')).toBeNull();
  });

  it('emits reciprocal hreflang only where an equivalent exists', () => {
    expect(getAlternateLinks('en', '/profile/mom/', '?budget=under15&market=ca')).toEqual([
      { hreflang: 'es', href: 'https://noworries.gift/perfil/mama/' },
    ]);
    expect(getAlternateLinks('es', '/perfil/mama/')).toEqual([
      { hreflang: 'en', href: 'https://en.noworries.gift/profile/mom/' },
    ]);
    expect(getAlternateLinks('es', '/perfil/manitas/')).toEqual([]);
    expect(getAlternateLinks('en', '/profile/unknown/')).toEqual([]);
  });

  it('resolves canonical paths for ninos and adolescentes pilot profiles', () => {
    expect(getCanonicalPath('es', '/perfil/ninos')).toBe('/perfil/ninos/');
    expect(getCanonicalPath('es', '/perfil/ninos/')).toBe('/perfil/ninos/');
    expect(getCanonicalUrl('es', '/perfil/adolescentes/')).toBe('https://noworries.gift/perfil/adolescentes/');
    expect(getAlternateLinks('es', '/perfil/ninos/')).toEqual([]);
    expect(getAlternateLinks('es', '/perfil/adolescentes/')).toEqual([]);
  });

  it('resolves canonical paths for mejor-amigo, deportistas, viajeros and creativos', () => {
    expect(getCanonicalPath('es', '/perfil/mejor-amigo')).toBe('/perfil/mejor-amigo/');
    expect(getCanonicalPath('es', '/perfil/mejor-amigo/')).toBe('/perfil/mejor-amigo/');
    expect(getCanonicalPath('es', '/perfil/deportistas')).toBe('/perfil/deportistas/');
    expect(getCanonicalPath('es', '/perfil/viajeros')).toBe('/perfil/viajeros/');
    expect(getCanonicalPath('es', '/perfil/creativos')).toBe('/perfil/creativos/');
    expect(getCanonicalUrl('es', '/perfil/deportistas/')).toBe('https://noworries.gift/perfil/deportistas/');
    expect(getAlternateLinks('es', '/perfil/mejor-amigo/')).toEqual([]);
    expect(getAlternateLinks('es', '/perfil/deportistas/')).toEqual([]);
    expect(getAlternateLinks('es', '/perfil/viajeros/')).toEqual([]);
  });

  it('does not put filter queries into hreflang URLs', () => {
    const links = getAlternateLinks('en', '/profile/mom/', '?budget=15-35&market=us');
    expect(links[0].href).not.toContain('?');
  });

  it('maps English support pages and keeps them reciprocal', () => {
    expect(getCanonicalPath('en', '/cookie-policy')).toBe('/cookie-policy');
    expect(getAlternateLinks('en', '/cookie-policy')).toEqual([
      { hreflang: 'es', href: 'https://noworries.gift/politica-cookies' },
    ]);
  });

  it('keeps the English variant on hold', () => {
    expect(getRobotsContent('en')).toBe('index, follow');
    expect(getRobotsContent('es')).toBe('index, follow');
    expect(getHtmlLang('en')).toBe('en');
    expect(getHtmlLang('es')).toBe('es');
  });
});
