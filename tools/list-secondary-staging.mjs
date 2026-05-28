import fs from 'fs';
import path from 'path';

const filePath = path.resolve('src/data/secondary-gifts-es.json');
const items = JSON.parse(fs.readFileSync(filePath, 'utf8'));

function normalize(value) {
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
const statusFilters = [];
const priorityFilters = [];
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

  if (arg.startsWith('--status=')) {
    statusFilters.push(...arg.split('=')[1].split(',').map(normalize).filter(Boolean));
    continue;
  }

  if (arg.startsWith('--priority=')) {
    priorityFilters.push(...arg.split('=')[1].split(',').map(normalize).filter(Boolean));
    continue;
  }

  if (arg.startsWith('--profile=')) {
    profileFilters.push(...arg.split('=')[1].split(',').map(normalize).filter(Boolean));
    continue;
  }
}

const rows = items
  .map((item) => {
    const staging = item.staging || {};
    return {
      id: item.id,
      recipient: item.recipient,
      product_name: item.product_name,
      price_range: item.price_range,
      status: normalize(staging.status),
      priority: normalize(staging.promotion_priority),
      editorial_slot_candidate: normalize(staging.editorial_slot_candidate),
      target_profiles: Array.isArray(staging.target_profiles) ? staging.target_profiles : [],
      blockers: Array.isArray(staging.blockers) ? staging.blockers : [],
      why_here: staging.why_here || '',
    };
  })
  .filter((row) => statusFilters.length === 0 || statusFilters.includes(row.status))
  .filter((row) => priorityFilters.length === 0 || priorityFilters.includes(row.priority))
  .filter((row) => profileFilters.length === 0 || row.target_profiles.some((profile) => profileFilters.includes(normalize(profile))))
  .sort((a, b) => {
    const priorityRank = { alta: 0, media: 1, baja: 2 };
    const statusRank = { ready_to_promote: 0, ready_to_source: 1, candidate: 2 };
    const priorityDelta = (priorityRank[a.priority] ?? 9) - (priorityRank[b.priority] ?? 9);
    if (priorityDelta !== 0) return priorityDelta;
    const statusDelta = (statusRank[a.status] ?? 9) - (statusRank[b.status] ?? 9);
    if (statusDelta !== 0) return statusDelta;
    return a.id.localeCompare(b.id);
  });

if (format === 'json') {
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}

if (format === 'csv') {
  const headers = [
    'status',
    'priority',
    'id',
    'recipient',
    'product_name',
    'price_range',
    'editorial_slot_candidate',
    'target_profiles',
    'blockers',
    'why_here',
  ];

  console.log(headers.join(','));
  rows.forEach((row) => {
    console.log(headers.map((header) => {
      const value = Array.isArray(row[header]) ? row[header].join('|') : row[header];
      return csvEscape(value);
    }).join(','));
  });
  process.exit(0);
}

const summary = rows.reduce((acc, row) => {
  acc.statuses[row.status] = (acc.statuses[row.status] || 0) + 1;
  acc.priorities[row.priority] = (acc.priorities[row.priority] || 0) + 1;
  return acc;
}, { statuses: {}, priorities: {} });

console.log(`items: ${rows.length}`);
console.log(`status_filters: ${statusFilters.length ? statusFilters.join(', ') : 'all'}`);
console.log(`priority_filters: ${priorityFilters.length ? priorityFilters.join(', ') : 'all'}`);
console.log(`profile_filters: ${profileFilters.length ? profileFilters.join(', ') : 'all'}`);
console.log(`status_summary: ${JSON.stringify(summary.statuses)}`);
console.log(`priority_summary: ${JSON.stringify(summary.priorities)}`);

rows.forEach((row, index) => {
  console.log(`\n${index + 1}. ${row.id}`);
  console.log(`   estado: ${row.status || '-'}`);
  console.log(`   prioridad: ${row.priority || '-'}`);
  console.log(`   destinatario: ${row.recipient}`);
  console.log(`   producto: ${row.product_name}`);
  console.log(`   precio: ${row.price_range}`);
  console.log(`   slot_candidato: ${row.editorial_slot_candidate || '-'}`);
  console.log(`   perfiles: ${row.target_profiles.join('|') || '-'}`);
  console.log(`   blockers: ${row.blockers.join('|') || '-'}`);
  console.log(`   por_que_esta_aqui: ${row.why_here || '-'}`);
});