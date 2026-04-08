import fs from 'fs';
import path from 'path';

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ['src/data/gifts.json', 'src/data/secondary-gifts-es.json'];

const rangeRe = /\b(under15|15-35|35-70|70-150)\b/i;

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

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

  for (const item of items) {
    const id = item.id || '(sin-id)';
    const product = item.product_name || '';
    const just = item.justification || '';
    const why = item.why_it_works || '';

    const p = norm(product);
    const j = norm(just);
    const w = norm(why);

    if (!just.trim()) errors.push({ id, rule: 'justification_required' });
    if (!why.trim()) errors.push({ id, rule: 'why_it_works_required' });

    if (p && (j.startsWith(p) || w.startsWith(p))) {
      errors.push({ id, rule: 'no_title_opening' });
    }

    if (rangeRe.test(just) || rangeRe.test(why)) {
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
  }

  totalErrors += errors.length;
  totalWarnings += warnings.length;

  console.log(`\n${file}`);
  console.log(`items: ${items.length}`);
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
