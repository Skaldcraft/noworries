#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { enrichGiftCopy } from '../src/lib/giftCopy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GIFTS_PATH = path.join(__dirname, '..', 'src', 'data', 'gifts.json');

const FORBIDDEN_PHRASES = [
  'ideal para',
  'sin complicaciones',
  'para cualquier persona',
  'soluciones inteligentes',
  'mejor experiencia',
  'encaja bien',
  'encaja porque',
  'se siente bien elegido',
  'relación calidad-precio',
  'uso prolongado',
  'perfecto para',
  'excelente compra',
  'gran opción',
  'compra inteligente',
  'lo que funciona aquí es que',
  'porque encaja con tu estilo de vida',
  'fácil de usar',
  'es una buena elección',
];

const GENERIC_COPY_PATTERNS = [
  /encaja bien/i,
  /porque encaja/i,
  /se siente bien elegido/i,
  /calidad-precio/i,
  /uso prolongado/i,
  /ideal para cualquier persona/i,
  /sin complicaciones/i,
  /perfecto para/i,
  /excelente compra/i,
  /gran opción/i,
];

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;

    const key = token.slice(2);
    const value = argv[i + 1] && !argv[i + 1].startsWith('--')
      ? argv[++i]
      : true;

    args[key] = value;
  }
  return args;
}

function normalizeText(value = '') {
  return String(value)
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();
}

function validateCopy(copy = '') {
  const text = normalizeText(copy);
  const issues = [];

  if (!text || text.length < 40) {
    issues.push('copy demasiado corto');
  }

  for (const phrase of FORBIDDEN_PHRASES) {
    if (text.toLowerCase().includes(phrase)) {
      issues.push(`frase prohibida: "${phrase}"`);
    }
  }

  for (const pattern of GENERIC_COPY_PATTERNS) {
    if (pattern.test(text)) {
      issues.push(`copy genérico: ${pattern}`);
    }
  }

  if (/\d+\s*(cm|mm|kg|g|ml|l|piezas|pcs)/i.test(text)) {
    issues.push('demasiada especificación técnica');
  }

  return issues;
}

function shouldRewrite(copy) {
  if (!copy) return true;
  const text = normalizeText(copy);
  const badPatterns = [
    /ideal para/i,
    /sin complicaciones/i,
    /para cualquier persona/i,
    /encaja bien/i,
    /porque encaja/i,
    /relación calidad-precio/i,
    /uso prolongado/i,
    /mejor experiencia/i,
    /excelente compra/i,
    /perfecto para/i,
  ];

  return badPatterns.some((pattern) => pattern.test(text)) || validateCopy(text).length > 0;
}

function isWeakCopy(gift) {
  const justification = String(gift?.justification || '').trim();
  const whyItWorks = String(gift?.why_it_works || '').trim();

  return (
    !justification ||
    !whyItWorks ||
    justification.length < 100 ||
    whyItWorks.length < 100 ||
    validateCopy(justification).length > 0 ||
    validateCopy(whyItWorks).length > 0
  );
}

const args = parseArgs(process.argv.slice(2));
const force = Boolean(args.force);
const dryRun = Boolean(args['dry-run'] || args.dryRun);
const onlyAsin = args.asin ? String(args.asin).trim() : null;

const gifts = JSON.parse(fs.readFileSync(GIFTS_PATH, 'utf8'));
let changed = 0;

for (const gift of gifts) {
  if (onlyAsin && gift.asin !== onlyAsin) continue;

  const shouldProcess = force || Boolean(onlyAsin) || isWeakCopy(gift);

  if (!shouldProcess) continue;

  const enriched = enrichGiftCopy(gift);

  const candidateJustification = String(enriched.justification || '').trim();
  const candidateWhyItWorks = String(enriched.why_it_works || '').trim();
  const candidateSearchableText = String(enriched.searchable_text || '').trim();

  const copyIssues = [
    ...validateCopy(candidateJustification),
    ...validateCopy(candidateWhyItWorks),
  ];

  if (copyIssues.length > 0) {
    continue;
  }

  const isDifferent =
    candidateJustification !== String(gift.justification || '').trim() ||
    candidateWhyItWorks !== String(gift.why_it_works || '').trim() ||
    candidateSearchableText !== String(gift.searchable_text || '').trim();

  if (isDifferent) {
    Object.assign(gift, enriched);
    changed += 1;
  }
}

if (dryRun) {
  console.log(`[enrich-copy] Dry run: ${changed} regalos se actualizarían.`);
  process.exit(0);
}

if (changed > 0) {
  const tmp = GIFTS_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(gifts, null, 2), 'utf8');
  fs.renameSync(tmp, GIFTS_PATH);
  console.log(`[enrich-copy] ${changed} regalos actualizados.`);
} else {
  console.log('[enrich-copy] No hay cambios necesarios.');
}