import { describe, it, expect } from 'vitest';
import { buildProfilePath, buildProductPath, isValidAsin } from './seo-routes.js';

describe('seo-routes', () => {
  it('validates ASIN', () => {
    expect(isValidAsin('B0FG7JDCJG')).toBe(true);
    expect(isValidAsin('ASIN')).toBe(false);
    expect(isValidAsin('')).toBe(false);
  });

  it('builds paths', () => {
    expect(buildProfilePath('mama')).toBe('/perfil/mama/');
    expect(buildProfilePath('papa')).toBe('/perfil/papa/');
    expect(buildProfilePath('pareja')).toBe('/perfil/pareja/');
    expect(buildProfilePath('bebes')).toBe('/perfil/bebes/');
    expect(buildProfilePath('abuelos')).toBe('/perfil/abuelos/');
    expect(buildProfilePath('mascotas')).toBe('/perfil/amantes-de-los-animales/');
    expect(buildProfilePath('vidaconsciente')).toBe('/perfil/regalos-bienestar-autocuidado/');
    expect(buildProductPath('B0FG7JDCJG')).toBe('/producto/B0FG7JDCJG');
    expect(buildProductPath('bad')).toBe(null);
  });
});
