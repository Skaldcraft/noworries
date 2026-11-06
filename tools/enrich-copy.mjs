#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { enrichGiftCopy } from '../src/lib/giftCopy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GIFTS_PATH = path.join(__dirname, '..', 'src', 'data', 'gifts.json');

function shouldRewrite(copy) {
  if (!copy) return true;

  const bad = [
    /ideal para/i,
    /sin complicaciones/i,
    /para cualquier persona/i,
    /encaja bien/i,
    /porque encaja/i,
    /relación calidad-precio/i,
    /uso prolongado/i,
    /mejor experiencia/i,
    /excelente compra/i,
    /perfecto para/i
  ];

  return bad.some(r => r.test(copy));
}

if (shouldRewrite(existingCopy)) {
  const rewritten = buildUsefulCopy(product, profile);
  saveCopy(rewritten);
}

function validateCopy(copy) {

const issues = validateCopy(candidateCopy);

if (issues.length) {
  throw new Error(`Copy no válida: ${issues.join(', ')}`);
}

  const issues = [];

  if (!copy || copy.trim().length < 40) issues.push('copy demasiado corto');

  for (const pattern of forbiddenPhrases) {
    if (copy.toLowerCase().includes(pattern)) {
      issues.push(`frase prohibida: ${pattern}`);
    }
  }

  return issues;
}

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

const genericCopyPatterns = [
  /encaja bien/i,
  /porque encaja/i,
  /se siente bien elegido/i,
  /calidad-precio/i,
  /uso prolongado/i,
  /ideal para cualquier persona/i,
  /sin complicaciones/i,
  /perfeto para/i
];

for (const pattern of genericCopyPatterns) {
  if (pattern.test(copy)) {
    issues.push(`copy genérico: ${pattern}`);
  }
}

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
    enriched.searchable_text !== gift.searchable_text;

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