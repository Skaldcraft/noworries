import gifts from '../src/data/gifts.json' with { type: 'json' };
import { enrichGiftClassification } from '../src/lib/giftClassification.js';
import { getProfileGiftCollections, getProfileIdFromGiftId } from '../src/lib/profiles.js';

const DEFAULT_PROFILES = ['pareja', 'mama', 'papa'];

const MANUAL_CLASSIFICATION_FIELDS = [
  'primary_profile',
  'secondary_profiles',
  'gift_type',
  'use_contexts',
  'effort_level',
  'risk_level',
  'novelty_level',
  'practicality_level',
  'perceived_value_level',
  'premium_level',
  'editorial_note',
];

function normalizeText(value) {
  return String(value || '').trim().toLowerCase();
}

function hasManualValue(value) {
  if (Array.isArray(value)) return value.length > 0;
  return String(value || '').trim().length > 0;
}

function getManualFieldSummary(rawGift) {
  const classification = rawGift.classification || {};
  const manualFields = MANUAL_CLASSIFICATION_FIELDS.filter((field) => hasManualValue(classification[field]));
  return {
    count: manualFields.length,
    fields: manualFields,
  };
}

function formatList(values) {
  return values.length > 0 ? values.join(', ') : '-';
}

function csvEscape(value) {
  const text = String(value ?? '');
  if (/[",\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function buildGiftRecord(rawGift, enrichedGift, zone, index, profileId) {
  const manual = getManualFieldSummary(rawGift);
  const classification = enrichedGift.classification || {};
  const derived = enrichedGift.derived || {};

  return {
    profile_id: profileId,
    zone,
    rank: index + 1,
    id: rawGift.id,
    product_name: rawGift.product_name,
    price_range: rawGift.price_range,
    editorial_slot: derived.editorial_slot || '',
    visibility_score: derived.visibility_score ?? '',
    fit_score: derived.fit_score ?? '',
    overlap_cluster: derived.overlap_cluster || '',
    confidence_score: derived.confidence_score ?? '',
    gift_type: classification.gift_type || '',
    use_contexts: (classification.use_contexts || []).join('|'),
    secondary_profiles: (classification.secondary_profiles || []).join('|'),
    manual_fields: manual.fields.join('|'),
    manual_field_count: manual.count,
  };
}

function formatGiftLine(record) {
  return [
    `${record.rank}. [${record.zone}] ${record.id}`,
    `   producto: ${record.product_name}`,
    `   precio: ${record.price_range}`,
    `   slot: ${record.editorial_slot || '-'}`,
    `   visibility: ${record.visibility_score || '-'}`,
    `   fit: ${record.fit_score || '-'}`,
    `   cluster: ${record.overlap_cluster || '-'}`,
    `   confianza: ${record.confidence_score || '-'}`,
    `   tipo: ${record.gift_type || '-'}`,
    `   contexts: ${record.use_contexts || '-'}`,
    `   secundarios: ${record.secondary_profiles || '-'}`,
    `   manual_fields: ${record.manual_fields || '-'}`,
  ].join('\n');
}

function buildProfileReport(profileId) {
  const rawProfileGifts = gifts.filter((gift) => getProfileIdFromGiftId(gift.id) === profileId);

  if (rawProfileGifts.length === 0) {
    return {
      profile_id: profileId,
      total: 0,
      primary_count: 0,
      displaced_count: 0,
      manual_coverage: 0,
      slot_distribution: {},
      gifts: [],
    };
  }

  const enrichedById = new Map(rawProfileGifts.map((gift) => [gift.id, enrichGiftClassification(gift)]));
  const enrichedProfileGifts = rawProfileGifts.map((gift) => enrichedById.get(gift.id));
  const { primary, displaced } = getProfileGiftCollections(enrichedProfileGifts, profileId);

  const primaryRecords = primary.map((gift, index) => {
    const rawGift = rawProfileGifts.find((item) => item.id === gift.id);
    return buildGiftRecord(rawGift, gift, 'primary', index, profileId);
  });

  const displacedRecords = displaced.map((gift, index) => {
    const rawGift = rawProfileGifts.find((item) => item.id === gift.id);
    return buildGiftRecord(rawGift, gift, 'displaced', index, profileId);
  });

  const manualCoverage = rawProfileGifts.reduce((acc, gift) => {
    const count = getManualFieldSummary(gift).count;
    return acc + (count > 0 ? 1 : 0);
  }, 0);

  const slotDistribution = [...primary, ...displaced].reduce((acc, gift) => {
    const slot = normalizeText(gift.derived?.editorial_slot) || 'sin-slot';
    acc[slot] = (acc[slot] || 0) + 1;
    return acc;
  }, {});

  return {
    profile_id: profileId,
    total: rawProfileGifts.length,
    primary_count: primary.length,
    displaced_count: displaced.length,
    manual_coverage: manualCoverage,
    slot_distribution: slotDistribution,
    gifts: [...primaryRecords, ...displacedRecords],
  };
}

function printTextReport(report) {
  console.log(`\n# ${report.profile_id}`);
  if (report.total === 0) {
    console.log('sin regalos');
    return;
  }

  console.log(`total: ${report.total}`);
  console.log(`primary: ${report.primary_count}`);
  console.log(`displaced: ${report.displaced_count}`);

  const primary = report.gifts.filter((gift) => gift.zone === 'primary');
  const displaced = report.gifts.filter((gift) => gift.zone === 'displaced');

  if (primary.length > 0) {
    console.log('\n## primary');
    primary.forEach((gift) => console.log(formatGiftLine(gift)));
  }

  if (displaced.length > 0) {
    console.log('\n## displaced');
    displaced.forEach((gift) => console.log(formatGiftLine(gift)));
  }

  console.log('\n## summary');
  console.log(`manual_coverage: ${report.manual_coverage}/${report.total}`);
  console.log(`slot_distribution: ${JSON.stringify(report.slot_distribution)}`);
}

function printJsonReport(reports) {
  console.log(JSON.stringify(reports, null, 2));
}

function printCsvReport(reports) {
  const rows = reports.flatMap((report) => report.gifts);
  const headers = [
    'profile_id',
    'zone',
    'rank',
    'id',
    'product_name',
    'price_range',
    'editorial_slot',
    'visibility_score',
    'fit_score',
    'overlap_cluster',
    'confidence_score',
    'gift_type',
    'use_contexts',
    'secondary_profiles',
    'manual_fields',
    'manual_field_count',
  ];

  console.log(headers.join(','));
  rows.forEach((row) => {
    console.log(headers.map((header) => csvEscape(row[header])).join(','));
  });
}

const rawArgs = process.argv.slice(2);
let format = 'text';
const requestedProfiles = [];

for (const arg of rawArgs) {
  if (arg === '--json' || arg === '--format=json') {
    format = 'json';
    continue;
  }

  if (arg === '--csv' || arg === '--format=csv') {
    format = 'csv';
    continue;
  }

  requestedProfiles.push(normalizeText(arg));
}

const profilesToInspect = requestedProfiles.length > 0 ? requestedProfiles : DEFAULT_PROFILES;
const reports = profilesToInspect.map((profileId) => buildProfileReport(profileId));

if (format === 'json') {
  printJsonReport(reports);
} else if (format === 'csv') {
  printCsvReport(reports);
} else {
  reports.forEach(printTextReport);
}