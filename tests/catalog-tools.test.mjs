import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import {
  conceptKeyOf,
  emojiFor,
  imageExists,
  inferBannerThemes,
  inferSearchTerms,
  priceRangeFrom,
  inferClassification,
  inferConceptKey,
  loadCatalog,
  localeConfig,
  makeGiftId,
  normalizeImage,
  optimizeTitle,
  parseArgs,
  validProfile,
} from '../tools/lib/catalog-config.mjs';
import { checkEnglishCatalog, checkEnglishGift } from '../src/lib/english-copy-rules.mjs';
import { ENGLISH_GIFTS, ENGLISH_PENDING_GIFTS } from '../src/data/english-market-gifts.js';
import { FORBIDDEN_PHRASES, checkSpanishGiftCopy, validateSpanishCopy } from '../src/lib/spanish-copy-rules.mjs';
import { getAllSeoPaths } from '../src/lib/seo-routes.js';

const validEnGift = {
  id: 'en-mom-under15-crochet-heart-planter',
  asin: 'B0GSGKV1HC',
  product_name: 'Crochet heart planter for Mom',
  copy_source: 'manual',
  justification:
    'A desk or windowsill is where small gifts either earn their place or get pushed aside. This crocheted heart planter brings a handmade touch to that spot, holding a small succulent or a few pens without taking over the surface. The soft yarn texture reads as warm and deliberate next to everyday office clutter. Mom can keep it close through the workday, and it asks for nothing beyond a quick dusting now and then.',
  why_it_works:
    'Handmade details land differently when they are useful rather than purely decorative. This one gives her a reason to look at something cheerful during an ordinary afternoon, while fitting easily on a crowded desk or shelf. It is the sort of small gesture that shows you paid attention to the space she actually uses, without turning the gift into a big production.',
};

describe('catalog-config (tooling unificado ES/EN)', () => {
  it('deduce rango, temas y términos en el alta', () => {
    expect([14.99, '15', '35', '35,50', 150, 151].map(priceRangeFrom))
      .toEqual(['under15', '15-35', '15-35', '35-70', '70-150', '']);
    expect(inferBannerThemes({ profile: 'viajeros', classification: { gift_type: 'practico', use_contexts: ['movilidad'] } }))
      .toEqual(['viaje', 'practico']);
    expect(inferSearchTerms({ profile: 'mama', title: 'Lámpara para mamá' })).toEqual(['mama', 'lampara']);
  });

  it('resuelve rutas y mercados por locale y rechaza locales desconocidos', () => {
    expect(localeConfig('es').marketplace).toBe('www.amazon.es');
    expect(localeConfig('es').tag).toBe('skaldcraft-21');
    expect(localeConfig('en').marketplace).toBe('www.amazon.com');
    expect(localeConfig('en').tag).toBeNull();
    expect(localeConfig('en').catalogPath).toContain('english-gifts.json');
    expect(() => localeConfig('fr')).toThrow(/Locale no válido/);
  });

  it('parsea flags con valores inline, separados y booleanos', () => {
    expect(parseArgs(['--locale=en', '--asin', 'B0GSGKV1HC', '--dry-run'])).toEqual({
      flags: { locale: 'en', asin: 'B0GSGKV1HC', 'dry-run': true },
      positional: [],
    });
  });

  it('normaliza títulos e imágenes según locale', () => {
    expect(optimizeTitle('Cepillo de vapor para mascotas | Regalos para mamá', 'es'))
      .toBe('Cepillo de vapor para mascotas');
    expect(optimizeTitle('Gentle steam brush for dogs and cats - Gift Ideas', 'en'))
      .toBe('Gentle steam brush for dogs and cats');
    expect(normalizeImage('images/corazon-ganchillo.webp')).toBe('/images/corazon-ganchillo.webp');
    expect(imageExists('/images/corazon-ganchillo.webp')).toBe(true);
    expect(imageExists('/images/no-existe.webp')).toBe(false);
  });

  it('genera ids y claves de concepto estables y específicas por locale', () => {
    expect(makeGiftId('es', 'mama', 'under15', 'Maceta de ganchillo'))
      .toBe('for-mom-0-15-maceta-de-ganchillo');
    expect(makeGiftId('en', 'mom', 'under15', 'Crochet heart planter'))
      .toBe('en-mom-under15-crochet-heart-planter');
    expect(conceptKeyOf('for-mom-under15-corazon-ganchillo')).toBe('corazon-ganchillo');
    expect(conceptKeyOf('en-mom-under15-crochet-heart-planter')).toBe('crochet-heart-planter');
    expect(inferConceptKey({ concept: '3D Photo Frame' })).toBe('3d-photo-frame');
    expect(inferConceptKey({ id: 'en-mom-under15-crochet-heart-planter' })).toBe('crochet-heart-planter');
    expect(inferConceptKey({ title: 'Crochet heart planter', profile: 'mom', range: 'under15' }))
      .toContain('mom');
  });

  it('valida perfiles y asigna un emoji consistente por perfil', () => {
    expect(validProfile('mama', 'es')).toBe(true);
    expect(validProfile('mom', 'es')).toBe(false);
    expect(validProfile('mom', 'en')).toBe(true);
    expect(validProfile('mama', 'en')).toBe(false);
    expect(emojiFor('mom', 'en')).toBe('👩');
    expect(emojiFor('pet-lovers', 'en')).toBe('🐾');
  });

  it('autoinfiere la clasificación desde descripción, título, perfil y rango', () => {
    const es = inferClassification({
      locale: 'es',
      profile: 'viajeros',
      priceRange: 'under15',
      title: 'Botella plegable de viaje',
      amazonDesc: 'Botella reutilizable plegable para viajar, ligera y fácil de llevar en la mochila',
    });
    expect(es.gift_type).toBe('practico');
    expect(es.use_contexts).toContain('movilidad');
    expect(es.effort_level).toBe('facil');

    const en = inferClassification({
      locale: 'en',
      profile: 'book-lovers',
      priceRange: '15-35',
      title: 'Foldable bamboo book stand',
      amazonDesc: 'Adjustable bamboo stand for reading books at the desk or in bed',
    });
    expect(en.gift_type).toBe('practico');
    expect(en.use_contexts).toContain('lectura');

    const overridden = inferClassification({
      locale: 'en',
      profile: 'mom',
      priceRange: '15-35',
      title: 'A candle set',
      amazonDesc: 'Scented candles in glass jars',
      overrides: { gift_type: 'experiencia', risk_level: 'alto' },
    });
    expect(overridden.gift_type).toBe('experiencia');
    expect(overridden.risk_level).toBe('alto');
  });
});

describe('english-copy-rules', () => {
  it('acepta el copy curado del catálogo EN', () => {
    expect(checkEnglishGift(validEnGift)).toEqual([]);
    expect(checkEnglishCatalog(ENGLISH_GIFTS)).toEqual([]);
    expect(ENGLISH_PENDING_GIFTS).toEqual([]);
  });

  it('rechaza copy_source no permitido, frases genéricas y cifras', () => {
    const bad = {
      ...validEnGift,
      copy_source: 'template',
      justification: 'This ideal for Mom is perfect for any desk and costs $19.99 with 5 stars!',
    };
    const issues = checkEnglishGift(bad).join(' | ');
    expect(issues).toContain('copy_source');
    expect(issues).toContain('frases prohibidas');
    expect(issues).toContain('cifras');
    expect(issues).toContain('precios');
    expect(issues).toContain('exclamaciones');
    expect(issues).toContain('demostrativo');
  });

  it('rechaza secuencias compartidas entre justification y why_it_works', () => {
    const tail = 'a small detail for the desk she uses every single week';
    const bad = {
      ...validEnGift,
      justification: `A quiet corner of the home deserves ${tail} without adding clutter or fuss today.`,
      why_it_works: `It is thoughtful because it offers ${tail} rather than another generic item.`,
    };
    expect(checkEnglishGift(bad).join(' | ')).toContain('secuencia de 5 palabras');
  });
});

describe('catálogos ES + EN', () => {
  it('relaciona conceptos compartidos sin depender del ASIN', () => {
    const es = loadCatalog('es');
    const en = loadCatalog('en');
    const esKeys = new Set(es.map((gift) => gift.concept_key).filter(Boolean));
    const enKeys = new Set(en.map((gift) => gift.concept_key).filter(Boolean));
    const paired = [...esKeys].filter((key) => enKeys.has(key));
    expect(enKeys.size).toBe(en.length);
    expect(paired.length).toBe(21);

    const frameEs = es.find((gift) => gift.asin === 'B0GY9KL5PF');
    expect(frameEs.concept_key).toBeTruthy();
    expect(en.every((gift) => gift.tag == null)).toBe(true);
    expect(en.every((gift) => !/amazon\.es|skaldcraft-21/.test(JSON.stringify(gift)))).toBe(true);
    expect(fs.existsSync(localeConfig('en').catalogPath)).toBe(true);
  });
});

describe('spanish-copy-rules (reglas ES compartidas)', () => {
  it('rechaza frases genéricas de todas las listas unificadas y especificaciones', () => {
    expect(FORBIDDEN_PHRASES).toContain('ideal para');
    expect(FORBIDDEN_PHRASES).toContain('muy práctico');
    expect(FORBIDDEN_PHRASES).toContain('te encantará');
    expect(validateSpanishCopy('Un detalle muy práctico de 20 cm para el escritorio.').join(' | '))
      .toContain('frase prohibida');
  });

  it('valida los dos campos publicables y el título repetido', () => {
    const name = 'Lámpara de lectura recargable con clip flexible';
    const copy = {
      product_name: name,
      justification: 'Una lectura tranquila antes de dormir sin molestar a quien comparte la cama. El clip se sujeta a la tapa y el cuello flexible permite orientar la luz.',
      why_it_works: 'Encaja con quien lee cada noche y no quiere encender la luz general de la habitación.',
    };
    expect(checkSpanishGiftCopy(copy, { minLength: 40 })).toEqual([]);
    expect(checkSpanishGiftCopy(copy, { minLength: 100 }).join(' | ')).toContain('demasiado corto');
    expect(validateSpanishCopy(`Con ${name.toLowerCase()} se lee mejor.`, { productName: name }).join(' | '))
      .toContain('título repetido literalmente');
  });
});

describe('link_check en rutas SEO', () => {
  it('excluye rutas de regalos retirados (gone/changed)', () => {
    const active = getAllSeoPaths([{ id: 'for-mom-15-35-aceite-de-masaje', asin: 'B0ACTIVE1' }]);
    const withRetired = getAllSeoPaths([
      { id: 'for-mom-15-35-aceite-de-masaje', asin: 'B0ACTIVE1' },
      { id: 'for-dad-15-35-llavero', asin: 'B0GONE01', link_check: { status: 'gone' } },
      { id: 'for-dad-15-35-cartera', asin: 'B0CHANGED1', link_check: { status: 'changed' } },
    ]);
    expect(withRetired).toEqual(active);
    expect(withRetired).not.toContain('/producto/B0GONE01');
    expect(withRetired).not.toContain('/producto/B0CHANGED1');
  });
});
