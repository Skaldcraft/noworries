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
    expect(buildProfilePath('mejor_amigo')).toBe('/perfil/mejor-amigo/');
    expect(buildProfilePath('deportistas')).toBe('/perfil/deportistas/');
    expect(buildProfilePath('viajeros')).toBe('/perfil/viajeros/');
    expect(buildProfilePath('creativos')).toBe('/perfil/creativos/');
    expect(buildProductPath('B0FG7JDCJG')).toBe('/producto/B0FG7JDCJG');
    expect(buildProductPath('bad')).toBe(null);
  });

  it('builds profile paths from gift ids for the "Ver más" links', () => {
    expect(buildProfilePathFromGiftId('for-kids-15-35-lego-classic')).toBe('/perfil/ninos/');
    expect(buildProfilePathFromGiftId('for-teens-15-35-cascos-bluetooth')).toBe('/perfil/adolescentes/');
    expect(buildProfilePathFromGiftId('for-best-friend-15-35-encendedor-zippo')).toBe('/perfil/mejor-amigo/');
    expect(buildProfilePathFromGiftId('for-fitness-under15-toalla-microfibra')).toBe('/perfil/deportistas/');
    expect(buildProfilePathFromGiftId('for-traveler-15-35-almohada-viaje')).toBe('/perfil/viajeros/');
    expect(buildProfilePathFromGiftId('for-creative-persons-15-35-kit-caligrafia')).toBe('/perfil/creativos/');
    expect(buildProfilePathFromGiftId('for-readers-15-35-atril-rotacion')).toBe('/perfil/creativos/');
  });

  it('includes pilot profile paths in sitemap paths without non-canonical variants', () => {
    const paths = getAllSeoPaths([
      { id: 'for-kids-15-35-lego-classic', asin: 'B00NVDP3ZU' },
      { id: 'for-teens-15-35-cascos-bluetooth', asin: 'B0C3HCD34R' },
      { id: 'for-best-friend-15-35-encendedor-zippo', asin: 'B0764N3B64' },
      { id: 'for-fitness-under15-toalla-microfibra', asin: 'B082XJN1CY' },
      { id: 'for-traveler-15-35-almohada-viaje', asin: 'B0CYPZBKV7' },
      { id: 'for-creative-persons-15-35-kit-caligrafia', asin: 'B00OAOOUC6' },
    ]);
    expect(paths).toContain('/perfil/ninos/');
    expect(paths).toContain('/perfil/adolescentes/');
    expect(paths).toContain('/perfil/mejor-amigo/');
    expect(paths).toContain('/perfil/deportistas/');
    expect(paths).toContain('/perfil/viajeros/');
    expect(paths).toContain('/perfil/creativos/');
    expect(paths).not.toContain('/perfil/ninos');
    expect(paths).not.toContain('/perfil/adolescentes');
    expect(paths).not.toContain('/perfil/mejor-amigo');
    expect(paths).not.toContain('/perfil/deportistas');
    expect(paths).not.toContain('/perfil/viajeros');
    expect(paths).not.toContain('/perfil/creativos');
  });
});
