#!/usr/bin/env node
import { enrichGiftCopy } from '../src/lib/giftCopyAI.mjs';
import { checkSpanishGiftCopy, validateSpanishCopy } from '../src/lib/spanish-copy-rules.mjs';
import { loadCatalog, parseArgs, saveCatalog } from './lib/catalog-config.mjs';

const validateCopy = (copy = '', productName = '') => validateSpanishCopy(copy, { productName });
const isWeakCopy = (gift) => checkSpanishGiftCopy(gift, { minLength: 100 }).length > 0;

const { flags: args } = parseArgs(process.argv.slice(2));
const force = Boolean(args.force);
const dryRun = Boolean(args['dry-run'] || args.dryRun);
const rewrite = Boolean(args.rewrite);
const verbose = Boolean(args.verbose || args.v);
const onlyAsin = args.asin ? String(args.asin).trim() : null;

const gifts = loadCatalog('es');
let changed = 0;
const processedItems = [];

(async () => {
for (const gift of gifts) {
  if (onlyAsin && gift.asin !== onlyAsin) continue;

  const wasWeakBefore = isWeakCopy(gift);
  const shouldProcess = force || rewrite || Boolean(onlyAsin) || wasWeakBefore;

  if (!shouldProcess) continue;

let enriched = await enrichGiftCopy(gift);
let candidateJustification = String(enriched.justification || '').trim();
let candidateWhyItWorks = String(enriched.why_it_works || '').trim();

let copyIssues = [
  ...validateCopy(candidateJustification, gift.product_name),
  ...validateCopy(candidateWhyItWorks, gift.product_name),
];

if (copyIssues.length > 0 && !onlyAsin) {
  if (verbose) console.log(`[enrich-copy] ${gift.asin} - Issues detected, forcing rewrite...`);
  enriched = await enrichGiftCopy(gift, true);
  candidateJustification = String(enriched.justification || '').trim();
  candidateWhyItWorks = String(enriched.why_it_works || '').trim();
  copyIssues = [
    ...validateCopy(candidateJustification, gift.product_name),
    ...validateCopy(candidateWhyItWorks, gift.product_name),
  ];
}

if (copyIssues.length > 0) {
  if (verbose) {
    console.log(`[enrich-copy] ${gift.asin} - SKIPPED (generated copy has issues): ${copyIssues.join(', ')}`);
  }
  continue;
}

  const isDifferent =
    candidateJustification !== String(gift.justification || '').trim() ||
    candidateWhyItWorks !== String(gift.why_it_works || '').trim();

  // MEJORA 4: Forzar actualización en estos casos
  // 1. Si fue débil ANTES pero ahora es mejor (isDifferent)
  // 2. Si --rewrite está activado y isDifferent
  // 3. Si --asin específico y fue débil
  const shouldUpdate = isDifferent || (rewrite && onlyAsin && wasWeakBefore);

  if (shouldUpdate) {
    Object.assign(gift, enriched);
    changed += 1;
    processedItems.push({
      asin: gift.asin,
      id: gift.id,
      wasWeak: wasWeakBefore,
      isDifferent,
    });
    if (verbose) {
      console.log(`[enrich-copy] ✓ ${gift.asin} - ${gift.id}`);
      if (wasWeakBefore && isDifferent) {
        console.log(`  └─ Copy débil regenerado exitosamente`);
      }
    }
  } else if (verbose && wasWeakBefore) {
    console.log(`[enrich-copy] ${gift.asin} - No hubo cambio (copy regenerado identico al anterior)`);
  }
}

if (dryRun) {
  console.log(`[enrich-copy] Dry run: ${changed} regalos se actualizarían.`);
  if (verbose && processedItems.length > 0) {
    console.log('[enrich-copy] Items affected:');
    processedItems.forEach((item) => {
      console.log(`  - ${item.asin}: ${item.id}`);
    });
  }
  process.exit(0);
}

if (changed > 0) {
  saveCatalog('es', gifts);
  console.log(`[enrich-copy] ✓ ${changed} regalos actualizados.`);
  if (verbose) {
    console.log('[enrich-copy] Items updated:');
    processedItems.forEach((item) => {
      const weak = item.wasWeak ? ' (was weak)' : '';
      console.log(`  - ${item.asin}${weak}`);
    });
  }
} else {
  if (onlyAsin) {
    console.log('[enrich-copy] El regalo específico no requiere cambios (posible copy óptimo).');
    console.log('[enrich-copy] Usa --rewrite --asin <ASIN> para forzar regeneración.');
  } else {
    console.log('[enrich-copy] No hay cambios necesarios.');
 }
  }
})();