import fs from 'fs';
import path from 'path';
import {
  hasAsciiSpanishWords,
  DIRECT_RANGE_RE,
  normalizeText,
  startsWithTitleStem,
  shouldWarnGiftWordOveruse,
  shouldWarnFieldSimilarity,
  shouldWarnGenericCopy,
  shouldWarnMissingSpecificity,
  shouldWarnWeakJustification,
  shouldWarnWeakWhy,
} from './description-style-config.mjs';

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ['src/data/gifts.json', 'src/data/secondary-gifts-es.json'];

function countExactOccurrences(haystack, needle) {
  if (!needle) return 0;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(escaped, 'gi');
  return (haystack.match(re) || []).length;
}

let totalErrors = 0;
let totalWarnings = 0;

for (const file of files) {
  const abs = path.resolve(file);
  const raw = fs.readFileSync(abs, 'utf8');
  const items = JSON.parse(raw);

  const errors = [];
  const warnings = [];
  let skipped = 0;

  for (const item of items) {
    const stagingStatus = String(item?.staging?.status || '').trim();
    if (stagingStatus && stagingStatus !== 'ready_to_promote') {
      skipped += 1;
      continue;
    }

    const id = item.id || '(sin-id)';
    const product = item.product_name || '';
    const just = item.justification || '';
    const why = item.why_it_works || '';

    const p = normalizeText(product);
    const j = normalizeText(just);
    const w = normalizeText(why);

    if (!just.trim()) errors.push({ id, rule: 'justification_required' });
    if (!why.trim()) errors.push({ id, rule: 'why_it_works_required' });

    if (p && (j.startsWith(p) || w.startsWith(p))) {
      errors.push({ id, rule: 'no_title_opening' });
    }

    if (startsWithTitleStem(just, product) || startsWithTitleStem(why, product)) {
      warnings.push({ id, rule: 'title_stem_opening' });
    }

    if (DIRECT_RANGE_RE.test(just) || DIRECT_RANGE_RE.test(why)) {
      errors.push({ id, rule: 'no_direct_price_range_literal' });
    }

    const full = `${just} ${why}`;
    const titleCount = countExactOccurrences(full, product);
    if (titleCount > 1) {
      warnings.push({ id, rule: 'title_repetition_limit', count: titleCount });
    }

    const len = product.length;
    if (len > 65) {
      warnings.push({ id, rule: 'product_title_too_long', length: len });
    }

    if (shouldWarnGenericCopy(just, why)) {
      warnings.push({ id, rule: 'generic_conversion_copy' });
    }

    if (shouldWarnMissingSpecificity(just, why)) {
      warnings.push({ id, rule: 'missing_specific_anchor' });
    }

    if (shouldWarnFieldSimilarity(just, why)) {
      warnings.push({ id, rule: 'justification_why_too_similar' });
    }

    if (shouldWarnWeakJustification(just)) {
      warnings.push({ id, rule: 'justification_needs_hallazgo' });
    }

    if (shouldWarnWeakWhy(why)) {
      warnings.push({ id, rule: 'why_it_works_needs_practicality' });
    }

    if (hasAsciiSpanishWords(just) || hasAsciiSpanishWords(why)) {
      warnings.push({ id, rule: 'spanish_diacritics_missing' });
    }

    if (shouldWarnGiftWordOveruse(just, why)) {
      warnings.push({ id, rule: 'gift_word_overuse' });
    }
  }

  totalErrors += errors.length;
  totalWarnings += warnings.length;

  console.log(`\n${file}`);
  console.log(`items: ${items.length}`);
  if (skipped > 0) {
    console.log(`skipped_staging_items: ${skipped}`);
  }
  console.log(`errors: ${errors.length}`);
  console.log(`warnings: ${warnings.length}`);

  if (errors.length) {
    const sample = errors.slice(0, 20).map((e) => `${e.id} -> ${e.rule}`);
    console.log('error_sample:');
    sample.forEach((line) => console.log(`- ${line}`));
  }

  if (warnings.length) {
    const sample = warnings.slice(0, 20).map((wItem) => `${wItem.id} -> ${wItem.rule}`);
    console.log('warning_sample:');
    sample.forEach((line) => console.log(`- ${line}`));
  }
}

console.log(`\nTOTAL errors: ${totalErrors}`);
console.log(`TOTAL warnings: ${totalWarnings}`);

if (totalErrors > 0) {
  process.exitCode = 1;
}
