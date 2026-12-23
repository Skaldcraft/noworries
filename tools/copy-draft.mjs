#!/usr/bin/env node
/**
 * Genera un BORRADOR de copy (ES o EN) con Ollama (qwen3:4b) sin tocar el catálogo
 * publicado. El borrador se guarda en copy-drafts-<locale>.json y se revisa a mano
 * antes de aplicarlo con `npm run copy:apply`.
 *
 *   npm run copy:draft -- --locale en --asin B0XXXX
 *   npm run copy:draft -- --locale en --asin B0XXXX --dry-run
 *   npm run copy:draft -- --locale es --asin B0XXXX
 *
 * En EN el borrador se valida contra todas las reglas de tools/check-english-copy.mjs
 * y se escribe en inglés original a partir de la descripción de Amazon del producto EN
 * (nunca traduciendo el copy ES). Si el modelo falla o no valida, se informa del error
 * y no se guarda ningún borrador.
 */
import {
  localeConfig,
  loadCatalog,
  parseArgs,
  readJson,
  writeJsonAtomic,
} from './lib/catalog-config.mjs';
import { checkEnglishGift } from '../src/lib/english-copy-rules.mjs';
import { generateEnglishCopyWithOllama, OLLAMA_MODEL } from '../src/lib/ollama-client-en.mjs';
import { generateGiftContent } from '../src/lib/giftCopyAI.mjs';

const ES_FORBIDDEN = [
  'ideal para', 'perfecto para', 'gran opción', 'excelente compra', 'fácil de usar',
  'encaja bien', 'encaja porque', 'sin complicaciones', 'relación calidad-precio',
  'para cualquier persona',
];

function validateEsDraft(draft) {
  const issues = [];
  for (const field of ['justification', 'why_it_works']) {
    const text = String(draft[field] || '').trim();
    if (text.length < 100) issues.push(`"${field}" demasiado corto`);
    const lower = text.toLowerCase();
    for (const phrase of ES_FORBIDDEN) if (lower.includes(phrase)) issues.push(`"${field}" frase genérica: ${phrase}`);
    if (/\d+\s*(cm|mm|kg|g|ml|l|piezas|pcs)/i.test(text)) issues.push(`"${field}" especificación técnica`);
  }
  return issues;
}

const { flags } = parseArgs(process.argv.slice(2));
const locale = String(flags.locale || flags.l || 'en').toLowerCase();
const cfg = localeConfig(locale);
const onlyAsin = flags.asin ? String(flags.asin).trim() : null;
const onlyId = flags.id ? String(flags.id).trim() : null;
const dryRun = Boolean(flags['dry-run'] || flags.dryRun);
const all = Boolean(flags.all);

if (!onlyAsin && !onlyId && !all) {
  console.error('[copy:draft] Indica --asin B0XXXX, --id <id> o --all (con cuidado: consume Ollama).');
  process.exit(1);
}

const catalog = loadCatalog(locale);
const queue = catalog.filter((gift) => {
  if (onlyAsin && gift.asin !== onlyAsin) return false;
  if (onlyId && gift.id !== onlyId) return false;
  return true;
});

if (!queue.length) {
  console.error(`[copy:draft] No hay regalos que coincidan en ${cfg.catalogPath}.`);
  process.exit(1);
}

const drafts = readJson(cfg.draftPath, {});
let created = 0;
let failed = 0;

for (const [index, gift] of queue.entries()) {
  const key = gift.asin || gift.id;
  console.log(`\n[${index + 1}/${queue.length}] ${locale.toUpperCase()} · ${key} · ${gift.product_name}`);

  let copy = null;
  let issues = [];

  if (locale === 'en') {
    const sentences = String(gift.amazon_description || '')
      .split(/[.;\n]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 18)
      .slice(0, 4);
    copy = await generateEnglishCopyWithOllama(gift, {
      profile: gift.profileTags?.[0] || gift.classification?.primary_profile,
      sourceText: gift.amazon_description,
      features: sentences,
    });
    if (copy) issues = checkEnglishGift({ ...gift, ...copy, copy_source: 'manual' });
  } else {
    const content = await generateGiftContent(gift, { withSeo: false });
    if (content?.justification && content?.whyItWorks) {
      copy = { justification: content.justification, why_it_works: content.whyItWorks };
      issues = validateEsDraft(copy);
    }
  }

  if (!copy) {
    failed += 1;
    console.error(`  ✗ Ollama (${OLLAMA_MODEL}) no devolvió un borrador válido. Revisa que el modelo esté disponible.`);
    continue;
  }
  if (issues.length) {
    failed += 1;
    console.error(`  ✗ Borrador no cumple las reglas: ${issues.join('; ')}`);
    continue;
  }

  console.log(`  → justification (${copy.justification.split(/\s+/).length} palabras): ${copy.justification}`);
  console.log(`  → why_it_works (${copy.why_it_works.split(/\s+/).length} palabras): ${copy.why_it_works}`);

  if (!dryRun) {
    drafts[key] = {
      locale,
      asin: gift.asin || null,
      id: gift.id,
      concept_key: gift.concept_key || null,
      product_name: gift.product_name,
      justification: copy.justification,
      why_it_works: copy.why_it_works,
      status: 'pending',
      model: OLLAMA_MODEL,
      created_at: new Date().toISOString().slice(0, 10),
    };
    writeJsonAtomic(cfg.draftPath, drafts);
    created += 1;
    console.log(`  ✔ Borrador guardado en ${cfg.draftPath} (pendiente de revisión; no se ha publicado).`);
  }
}

console.log(`\n[copy:draft] ${created} borradores guardados, ${failed} fallidos${dryRun ? ' (dry-run)' : ''}.`);
if (!dryRun && created > 0) console.log('  Revisa el texto y aplícalo con: npm run copy:apply -- --locale ' + locale + ' --asin <ASIN>');
if (failed > 0) process.exitCode = 1;
