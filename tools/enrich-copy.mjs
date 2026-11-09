#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { enrichGiftCopy } from '../src/lib/giftCopyAI.mjs';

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

// MEJORA 1: Agregar más patrones genéricos para detectar variaciones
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
  // Nuevos patrones para detectar copy de DEFAULT_FACTS
  /tiene una propuesta útil/i,
  /propuesta útil y muy clara/i,
  /suma confianza por su reputación/i,
  /experiencia de uso es más cómoda/i,
  /sin caer en el gasto innecesario/i,
  /no hace falta más que/i,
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

// MEJORA 2: Validación mejorada que detecta título repetido y contenido genérico
function validateCopy(copy = '', productName = '') {
  const text = normalizeText(copy);
  const issues = [];

  if (!text || text.length < 40) {
    issues.push('copy demasiado corto');
  }

  // Detectar si el título completo del producto aparece en el copy
  if (productName) {
    const titleNorm = normalizeText(productName).toLowerCase();
    const copyLower = text.toLowerCase();
    if (titleNorm.length > 20 && copyLower.includes(titleNorm)) {
      issues.push('título repetido literalmente en copy');
    }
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

function isWeakCopy(gift) {
  const justification = String(gift?.justification || '').trim();
  const whyItWorks = String(gift?.why_it_works || '').trim();
  const productName = String(gift?.product_name || '').trim();

  return (
    !justification ||
    !whyItWorks ||
    justification.length < 100 ||
    whyItWorks.length < 100 ||
    validateCopy(justification, productName).length > 0 ||
    validateCopy(whyItWorks, productName).length > 0
  );
}

// MEJORA 3: Agregar flags --rewrite y --verbose
const args = parseArgs(process.argv.slice(2));
const force = Boolean(args.force);
const dryRun = Boolean(args['dry-run'] || args.dryRun);
const rewrite = Boolean(args.rewrite);
const verbose = Boolean(args.verbose || args.v);
const onlyAsin = args.asin ? String(args.asin).trim() : null;

const gifts = JSON.parse(fs.readFileSync(GIFTS_PATH, 'utf8'));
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
let candidateSearchableText = String(enriched.searchable_text || '').trim();

let copyIssues = [
  ...validateCopy(candidateJustification, gift.product_name),
  ...validateCopy(candidateWhyItWorks, gift.product_name),
];

if (copyIssues.length > 0 && !onlyAsin) {
  if (verbose) console.log(`[enrich-copy] ${gift.asin} - Issues detected, forcing rewrite...`);
  enriched = await enrichGiftCopy(gift, true);
  candidateJustification = String(enriched.justification || '').trim();
  candidateWhyItWorks = String(enriched.why_it_works || '').trim();
  candidateSearchableText = String(enriched.searchable_text || '').trim();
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
    candidateWhyItWorks !== String(gift.why_it_works || '').trim() ||
    candidateSearchableText !== String(gift.searchable_text || '').trim();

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
  const tmp = GIFTS_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(gifts, null, 2), 'utf8');
  fs.renameSync(tmp, GIFTS_PATH);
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