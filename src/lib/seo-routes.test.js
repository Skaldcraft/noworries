import { describe, it, expect } from 'vitest';
import { buildProfilePath, buildProfilePathFromGiftId, buildProductPath, getAllSeoPaths, isValidAsin } from './seo-routes.js';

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
    expect(buildProfilePath('ninos')).toBe('/perfil/ninos/');
    expect(buildProfilePath('adolescentes')).toBe('/perfil/adolescentes/');
    expect(buildProfilePath('abuelos')).toBe('/perfil/abuelos/');
    expect(buildProfilePath('mascotas')).toBe('/perfil/amantes-de-los-animales/');
    expect(buildProfilePath('vidaconsciente')).toBe('/perfil/regalos-bienestar-autocuidado/');
    expect(buildProfilePath('basicos_utiles')).toBe('/perfil/basicos-utiles/');
    expect(buildProfilePath('quien_lo_tiene_todo')).toBe('/perfil/quien-lo-tiene-todo/');
    expect(buildProfilePath('amigo_invisible')).toBe('/perfil/amigo-invisible/');
    expect(buildProfilePath('cocinillas')).toBe('/perfil/cocinillas/');
    expect(buildProductPath('B0FG7JDCJG')).toBe('/producto/B0FG7JDCJG');
    expect(buildProductPath('bad')).toBe(null);
  });

  it('builds profile paths from gift ids for the "Ver más" links', () => {
    expect(buildProfilePathFromGiftId('for-kids-15-35-lego-classic')).toBe('/perfil/ninos/');
    expect(buildProfilePathFromGiftId('for-teens-15-35-cascos-bluetooth')).toBe('/perfil/adolescentes/');
  });

  it('includes pilot profile paths in sitemap paths without non-canonical variants', () => {
    const paths = getAllSeoPaths([
      { id: 'for-kids-15-35-lego-classic', asin: 'B00NVDP3ZU' },
      { id: 'for-teens-15-35-cascos-bluetooth', asin: 'B0C3HCD34R' },
    ]);
    expect(paths).toContain('/perfil/ninos/');
    expect(paths).toContain('/perfil/adolescentes/');
    expect(paths).not.toContain('/perfil/ninos');
    expect(paths).not.toContain('/perfil/adolescentes');
  });
});
