import fs from 'fs';
import path from 'path';
import {
  DIRECT_RANGE_RE,
  normalizeText,
  removeDirectRanges,
  rewriteJustification,
  rewriteWhy,
  startsWithTitleStem,
  shouldRewriteForConversion,
} from './description-style-config.mjs';

const targets = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ['src/data/gifts.json', 'src/data/secondary-gifts-es.json'];

let totalTouched = 0;

for (const file of targets) {
  const abs = path.resolve(file);
  const data = JSON.parse(fs.readFileSync(abs, 'utf8'));
  let touched = 0;

  for (const item of data) {
    const stagingStatus = String(item?.staging?.status || '').trim();
    if (stagingStatus && stagingStatus !== 'ready_to_promote') {
      continue;
    }

    const p = normalizeText(item.product_name);
    const j = normalizeText(item.justification);
    const w = normalizeText(item.why_it_works);

    let changed = false;

    if (p && j.startsWith(p)) {
      item.justification = rewriteJustification(item);
      changed = true;
    }

    if (!changed && startsWithTitleStem(item.justification, item.product_name)) {
      item.justification = rewriteJustification(item);
      changed = true;
    }

    if (p && w.startsWith(p)) {
      item.why_it_works = rewriteWhy(item);
      changed = true;
    }

    if (!changed && startsWithTitleStem(item.why_it_works, item.product_name)) {
      item.why_it_works = rewriteWhy(item);
      changed = true;
    }

    if (!changed && shouldRewriteForConversion(item)) {
      item.justification = rewriteJustification(item);
      item.why_it_works = rewriteWhy(item);
      changed = true;
    }

    const newJust = removeDirectRanges(item.justification);
    const newWhy = removeDirectRanges(item.why_it_works);

    if (newJust !== item.justification) {
      item.justification = newJust;
      changed = true;
    }

    if (newWhy !== item.why_it_works) {
      item.why_it_works = newWhy;
      changed = true;
    }

    if (changed) touched++;
  }

  fs.writeFileSync(abs, JSON.stringify(data, null, 2) + '\n', 'utf8');
  totalTouched += touched;
  console.log(`${file}: touched ${touched}`);
}

console.log(`total_touched: ${totalTouched}`);
