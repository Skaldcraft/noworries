import gifts from '../src/data/gifts.json' with { type: 'json' };
import { enrichGiftClassification } from '../src/lib/giftClassification.js';
import { getProfileIdFromGiftId } from '../src/lib/profiles.js';

function normalizeText(value) {
  return String(value || '').trim().toLowerCase();
}

function csvEscape(value) {
  const text = String(value ?? '');
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

const rawArgs = process.argv.slice(2);
let format = 'text';
let maxConfidence = 0.5;
let limit = 50;
const profileFilters = [];

for (const arg of rawArgs) {
  if (arg === '--json' || arg === '--format=json') {
    format = 'json';
    continue;
  }

  if (arg === '--csv' || arg === '--format=csv') {
    format = 'csv';
    continue;
  }

  if (arg.startsWith('--max=')) {
    maxConfidence = Number(arg.split('=')[1]);
    continue;
  }

  if (arg.startsWith('--limit=')) {
    limit = Number(arg.split('=')[1]);
    continue;
  }

  profileFilters.push(normalizeText(arg));
}

const rows = gifts
  .map((gift) => {
    const enriched = enrichGiftClassification(gift);
    const confidenceScore = Number(enriched.derived?.confidence_score || 0);
    const visibilityScore = Number(enriched.derived?.visibility_score || 0);
    const fitScore = Number(enriched.derived?.fit_score || 0);
    const reviewPriority = Number((((1 - confidenceScore) * 10) + (visibilityScore * 0.45) + (fitScore * 0.2)).toFixed(2));

    return {
      id: gift.id,
      product_name: gift.product_name,
      profile_id: enriched.classification?.primary_profile || normalizeText(getProfileIdFromGiftId(gift.id)),
      price_range: gift.price_range,
      editorial_slot: enriched.derived?.editorial_slot || '',
      gift_type: enriched.classification?.gift_type || '',
      confidence_score: confidenceScore,
      visibility_score: visibilityScore,
      fit_score: fitScore,
      review_priority: reviewPriority,
      overlap_cluster: enriched.derived?.overlap_cluster || '',
      has_manual_classification: gift.classification ? 'yes' : 'no',
    };
  })
  .filter((row) => row.confidence_score <= maxConfidence)
  .filter((row) => profileFilters.length === 0 || profileFilters.includes(row.profile_id))
  .sort((a, b) => {
    if (a.confidence_score !== b.confidence_score) return a.confidence_score - b.confidence_score;
    if (b.review_priority !== a.review_priority) return b.review_priority - a.review_priority;
    if (b.visibility_score !== a.visibility_score) return b.visibility_score - a.visibility_score;
    return a.id.localeCompare(b.id);
  })
  .slice(0, limit);

if (format === 'json') {
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}

if (format === 'csv') {
  const headers = [
    'profile_id',
    'id',
    'product_name',
    'price_range',
    'editorial_slot',
    'gift_type',
    'confidence_score',
    'review_priority',
    'visibility_score',
    'fit_score',
    'overlap_cluster',
    'has_manual_classification',
  ];

  console.log(headers.join(','));
  rows.forEach((row) => {
    console.log(headers.map((header) => csvEscape(row[header])).join(','));
  });
  process.exit(0);
}

console.log(`max_confidence: ${maxConfidence}`);
console.log(`profiles: ${profileFilters.length > 0 ? profileFilters.join(', ') : 'all'}`);
console.log(`results: ${rows.length}`);

rows.forEach((row, index) => {
  console.log(`\n${index + 1}. ${row.id}`);
  console.log(`   perfil: ${row.profile_id}`);
  console.log(`   producto: ${row.product_name}`);
  console.log(`   precio: ${row.price_range}`);
  console.log(`   slot: ${row.editorial_slot || '-'}`);
  console.log(`   tipo: ${row.gift_type || '-'}`);
  console.log(`   confianza: ${row.confidence_score}`);
  console.log(`   prioridad_revision: ${row.review_priority}`);
  console.log(`   visibility: ${row.visibility_score}`);
  console.log(`   fit: ${row.fit_score}`);
  console.log(`   cluster: ${row.overlap_cluster || '-'}`);
  console.log(`   manual: ${row.has_manual_classification}`);
});