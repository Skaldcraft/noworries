#!/usr/bin/env node
/**
 * Valida el copy editorial del catálogo inglés (ENGLISH_GIFTS).
 *
 * Traducción de las reglas que ollama-client.mjs / giftCopy.js aplican al
 * catálogo español, adaptadas al inglés (src/lib/english-copy-rules.mjs).
 * NO toca gifts.json ni amateuriza enlaces: solo comprueba `justification` y
 * `why_it_works`.
 *
 *   node tools/check-english-copy.mjs
 *
 * Sale con código 1 si algún regalo incumple una regla.
 */

import { ENGLISH_GIFTS, ENGLISH_PENDING_GIFTS } from '../src/data/english-market-gifts.js';
import { checkEnglishCatalog } from '../src/lib/english-copy-rules.mjs';

const allIssues = checkEnglishCatalog(ENGLISH_GIFTS);

if (allIssues.length) {
  console.error(`[check-english-copy] ${allIssues.length} problemas en ${ENGLISH_GIFTS.length} regalos EN:`);
  console.error(allIssues.join('\n'));
  process.exit(1);
}

console.log(`[check-english-copy] ✔ ${ENGLISH_GIFTS.length} regalos EN cumplen las reglas de copy NoWorries.`);
if (ENGLISH_PENDING_GIFTS.length) {
  console.log(`  ⏳ ${ENGLISH_PENDING_GIFTS.length} regalos con copy pendiente (no publicados): ${ENGLISH_PENDING_GIFTS.map((g) => g.asin || g.id).join(', ')}`);
}
