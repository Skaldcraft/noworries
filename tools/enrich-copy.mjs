#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { enrichGiftCopy } from '../src/lib/giftCopy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GIFTS_PATH = path.join(__dirname, '..', 'src', 'data', 'gifts.json');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const key = token.slice(2);
    const value = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
    args[key] = value;
  }
  return args;
}

function isWeakCopy(gift) {
  const j = String(gift.justification || '').trim();
  const w = String(gift.why_it_works || '').trim();
  return !j || !w || j.length < 100 || w.length < 100;
}

const args = parseArgs(process.argv.slice(2));
const force = Boolean(args.force);
const dryRun = Boolean(args['dry-run'] || args.dryRun);
const onlyAsin = args.asin ? String(args.asin).trim() : null;
const onlyMissing = !force && !onlyAsin; // default behavior

const gifts = JSON.parse(fs.readFileSync(GIFTS_PATH, 'utf8'));
let changed = 0;

const next = gifts.map((gift) => {
  if (onlyAsin && gift.asin !== onlyAsin) return gift;

  const shouldProcess = force || Boolean(onlyAsin) || (onlyMissing && isWeakCopy(gift));
  if (!shouldProcess) return gift;

  const enriched = enrichGiftCopy(gift);
  // When --asin is specified, always update the copy to ensure style-guide profiles are applied
  // The generated copy uses profile, useCase, context from style-guide.json, avoiding generic tópicos
  // Even if justification/why_it_works text is similar, the searchable_text and structure are improved
  const isDifferent =
    enriched.justification !== gift.justification ||
    enriched.why_it_works !== gift.why_it_works ||
    enriched.searchable_text !== gift.searchable_text ||
    Boolean(onlyAsin); // Always update when targeting specific ASIN

  if (isDifferent) changed += 1;
  return isDifferent ? enriched : gift;
});

if (dryRun) {
  console.log(`[enrich-copy] Dry run: ${changed} regalos se actualizarían.`);
  process.exit(0);
}

if (changed > 0) {
  const tmp = GIFTS_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(next, null, 2), 'utf8');
  fs.renameSync(tmp, GIFTS_PATH);
  console.log(`[enrich-copy] ${changed} regalos actualizados.`);
} else {
  console.log('[enrich-copy] No hay cambios necesarios.');
}