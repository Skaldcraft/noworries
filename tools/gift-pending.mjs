#!/usr/bin/env node
/**
 * Panel de trabajo de los catálogos ES + EN. Relaciona ideas por `concept_key`
 * (no por ASIN, que suele diferir entre amazon.es y amazon.com/.ca) y muestra
 * qué falta en cada mercado, qué copy está pendiente de revisión y qué enlaces
 * toca revisar.
 *
 *   npm run gift:pending
 *   npm run gift:pending -- --concept crochet-heart-planter
 *   npm run gift:pending -- --links --locale en
 */
import { LOCALES, loadCatalog, parseArgs, readJson } from './lib/catalog-config.mjs';
import { dueGifts, summarizeLinkChecks } from '../src/lib/linkCheck.js';

const { flags } = parseArgs(process.argv.slice(2));
const onlyConcept = flags.concept ? String(flags.concept).trim() : null;
const showLinks = Boolean(flags.links);
const onlyLocale = flags.locale ? String(flags.locale).toLowerCase() : null;

const catalogs = Object.fromEntries(Object.keys(LOCALES).map((locale) => [locale, loadCatalog(locale)]));
const byConcept = { es: new Map(), en: new Map() };
const withoutConcept = [];

for (const locale of ['es', 'en']) {
  for (const gift of catalogs[locale]) {
    if (!gift.concept_key) {
      withoutConcept.push(`${locale.toUpperCase()} · ${gift.asin} · ${gift.product_name}`);
      continue;
    }
    if (!byConcept[locale].has(gift.concept_key)) byConcept[locale].set(gift.concept_key, []);
    byConcept[locale].get(gift.concept_key).push(gift);
  }
}

const concepts = [...new Set([...byConcept.es.keys(), ...byConcept.en.keys()])].sort();

if (onlyConcept) {
  const es = byConcept.es.get(onlyConcept) || [];
  const en = byConcept.en.get(onlyConcept) || [];
  if (!es.length && !en.length) {
    console.error(`[gift:pending] No existe el concepto "${onlyConcept}".`);
    process.exit(1);
  }
  console.log(`Concepto: ${onlyConcept}`);
  for (const [locale, list] of [['es', es], ['en', en]]) {
    console.log(`\n  ${locale.toUpperCase()} (${list.length}):`);
    for (const gift of list) {
      const status = gift.link_check?.status || 'sin revisar';
      console.log(`    - ${gift.asin} · ${gift.product_name} · ${gift.profileTags?.[0] || gift.classification?.primary_profile || '?'} · ${gift.price_range} · enlace: ${status}${gift.copy_status ? ` · ${gift.copy_status}` : ''}`);
    }
  }
  process.exit(0);
}

const paired = concepts.filter((key) => byConcept.es.has(key) && byConcept.en.has(key));
const esOnly = concepts.filter((key) => byConcept.es.has(key) && !byConcept.en.has(key));
const enOnly = concepts.filter((key) => !byConcept.es.has(key) && byConcept.en.has(key));

console.log(`[gift:pending] ${concepts.length} conceptos · ${paired.length} en ambos mercados · ${esOnly.length} solo ES · ${enOnly.length} solo EN`);
console.log(`  ES: ${catalogs.es.length} regalos | EN: ${catalogs.en.length} regalos (publicados)\n`);

const printList = (title, keys, locale) => {
  if (!keys.length) return;
  console.log(`${title} (${keys.length}):`);
  for (const key of keys) {
    const gifts = byConcept[locale].get(key) || [];
    console.log(`  - ${key}: ${gifts.map((g) => `${g.asin} ${g.product_name}`).join(' | ')}`);
  }
  console.log('');
};

if (!onlyLocale || onlyLocale === 'en') printList('Solo en ES (falta equivalente EN)', esOnly, 'es');
if (!onlyLocale || onlyLocale === 'es') printList('Solo en EN (no tiene equivalente ES)', enOnly, 'en');

for (const locale of ['es', 'en']) {
  if (onlyLocale && onlyLocale !== locale) continue;
  const pendingCopy = catalogs[locale].filter((gift) => gift.copy_status === 'pending');
  const drafts = Object.values(readJson(LOCALES[locale].draftPath, {})).filter((draft) => draft.status === 'pending');
  console.log(`[${locale.toUpperCase()}] Copy pendiente de publicar: ${pendingCopy.length} | borradores sin revisar: ${drafts.length}`);
  pendingCopy.forEach((gift) => console.log(`  ⏳ ${gift.asin} · ${gift.product_name}`));
  drafts.forEach((draft) => console.log(`  ✎ ${draft.asin || draft.id} · ${draft.product_name} (${draft.created_at})`));
}

if (withoutConcept.length) {
  console.log(`\nSin concept_key (${withoutConcept.length}):`);
  withoutConcept.slice(0, 10).forEach((item) => console.log(`  - ${item}`));
  if (withoutConcept.length > 10) console.log(`  ... y ${withoutConcept.length - 10} más`);
}

if (showLinks) {
  console.log('');
  for (const locale of ['es', 'en']) {
    if (onlyLocale && onlyLocale !== locale) continue;
    const summary = summarizeLinkChecks(catalogs[locale]);
    console.log(`[${locale.toUpperCase()}] enlaces: ${summary.due} pendientes de revisar, ${summary.gone} gone, ${summary.changed} changed`);
    dueGifts(catalogs[locale]).slice(0, 5).forEach((gift) => console.log(`  - ${gift.asin} · ${gift.product_name}`));
  }
}

console.log('\nAñadir con: npm run gift:add -- --locale es|en --concept <clave> ...');
console.log('Generar borrador: npm run copy:draft -- --locale en --asin <ASIN>');
console.log('Revisar enlaces: node tools/review-links.mjs --locale es|en');
