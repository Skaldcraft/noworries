#!/usr/bin/env node
import { Client } from 'pg';
import { mkdirSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';

if (!process.env.PGPASSWORD && !process.env.ALLOW_DEFAULT_PG) {
  console.warn('[search-stress-test] WARNING: PGPASSWORD not set, using default \'postgres\' for local dev. Set PGPASSWORD env var for production.');
}
const DB_CONFIG = {
  host: process.env.PGHOST || '127.0.0.1',
  port: Number(process.env.PGPORT || 5433),
  database: process.env.PGDATABASE || 'appdb',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
};

const DEFAULT_QUERIES = [
  'regalo para padre que viaja mucho por trabajo',
  'detalle para companera que se cuida',
  'regalo original para abuelos que no quieren cosas',
  'detalles para gente que trabaja desde casa',
  'regalo para madre friolera',
  'manta sofa invierno',
  'regalo barato pero resulton para amigo invisible',
  'detalle practico de ultima hora',
  'regalo para gamers y jugones',
  'regalo para teletrabajo y despacho en casa',
];

function parseArgs(argv) {
  const args = argv.slice(2);
  const parsed = {
    top: 5,
    queries: [],
    jsonPath: '',
    csvPath: '',
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--top' && args[i + 1]) {
      parsed.top = Number.parseInt(args[i + 1], 10) || 5;
      i += 1;
      continue;
    }

    if (arg === '--json' && args[i + 1]) {
      parsed.jsonPath = args[i + 1];
      i += 1;
      continue;
    }

    if (arg === '--csv' && args[i + 1]) {
      parsed.csvPath = args[i + 1];
      i += 1;
      continue;
    }

    parsed.queries.push(arg);
  }

  return parsed;
}

function incrementCounter(map, key) {
  const safeKey = key || 'unknown';
  map.set(safeKey, (map.get(safeKey) || 0) + 1);
}

function toSortedObject(map) {
  return Object.fromEntries([...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
}

function toCsvValue(value) {
  const raw = String(value ?? '');
  if (/[",\n]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

function writeOutputFile(relativeOrAbsolutePath, content) {
  const outPath = resolve(process.cwd(), relativeOrAbsolutePath);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, content, 'utf8');
  return outPath;
}

async function run() {
  const { top, queries, jsonPath, csvPath } = parseArgs(process.argv);
  const intentQueries = queries.length > 0 ? queries : DEFAULT_QUERIES;
  const client = new Client(DB_CONFIG);

  await client.connect();

  const sql = `
    WITH source AS (
      SELECT
        g.id,
        g.product_name,
        g.recipient,
        g.tier,
        g.price_range,
        concat_ws(' ',
          COALESCE(g.search_text, ''),
          COALESCE(g.product_name, ''),
          COALESCE(g.recipient, ''),
          COALESCE(g.justification, ''),
          COALESCE(g.why_it_works, ''),
          'regalo rapido sin estres detalle practico regalo resulton'
        ) AS indexed_text
      FROM gifts g
    )
    SELECT
      s.id,
      s.product_name,
      s.recipient,
      s.tier,
      s.price_range,
      ts_rank_cd(
        to_tsvector('spanish', s.indexed_text),
        websearch_to_tsquery('spanish', unaccent(lower($1::text)))
      ) AS rank
    FROM source s
    WHERE to_tsvector('spanish', s.indexed_text)
      @@ websearch_to_tsquery('spanish', unaccent(lower($1::text)))
    ORDER BY rank DESC, s.product_name ASC
    LIMIT $2;
  `;

  const coverage = new Map();
  const coverageByTier = new Map();
  const coverageByPriceRange = new Map();
  const queryReports = [];
  const csvRows = [['query', 'position', 'rank', 'id', 'product_name', 'recipient', 'tier', 'price_range']];
  let queriesWithResults = 0;

  console.log('\n=== SEARCH STRESS TEST (NoWorries) ===\n');
  console.log(`DB: ${DB_CONFIG.host}:${DB_CONFIG.port}/${DB_CONFIG.database}`);
  console.log(`Queries: ${intentQueries.length} | Top por query: ${top}\n`);

  for (const queryText of intentQueries) {
    const { rows } = await client.query(sql, [queryText, top]);
    if (rows.length > 0) queriesWithResults += 1;

    queryReports.push({
      query: queryText,
      resultCount: rows.length,
      results: rows.map((row, idx) => ({
        position: idx + 1,
        rank: Number(row.rank || 0),
        id: row.id,
        product_name: row.product_name,
        recipient: row.recipient,
        tier: row.tier,
        price_range: row.price_range,
      })),
    });

    console.log(`Q: "${queryText}"`);
    if (rows.length === 0) {
      console.log('  - Sin resultados');
      console.log('');
      csvRows.push([queryText, '', '', '', '', '', '', '']);
      continue;
    }

    rows.forEach((row, idx) => {
      const rank = Number(row.rank || 0).toFixed(4);
      console.log(`  ${idx + 1}. [${rank}] ${row.product_name} (${row.recipient} | ${row.tier} | ${row.price_range})`);

      csvRows.push([queryText, idx + 1, rank, row.id, row.product_name, row.recipient, row.tier, row.price_range]);

      const prev = coverage.get(row.id) || {
        id: row.id,
        product_name: row.product_name,
        tier: row.tier,
        price_range: row.price_range,
        hits: 0,
      };
      prev.hits += 1;
      coverage.set(row.id, prev);
      incrementCounter(coverageByTier, row.tier);
      incrementCounter(coverageByPriceRange, row.price_range);
    });
    console.log('');
  }

  const coverageRanking = [...coverage.values()]
    .sort((a, b) => b.hits - a.hits || a.product_name.localeCompare(b.product_name))
    .slice(0, 20);

  const successRate = ((queriesWithResults / intentQueries.length) * 100).toFixed(1);
  const missingQueries = queryReports.filter((q) => q.resultCount === 0).map((q) => q.query);

  console.log('=== RESUMEN ===');
  console.log(`Queries con resultados: ${queriesWithResults}/${intentQueries.length} (${successRate}%)`);
  console.log(`Productos unicos alcanzados: ${coverage.size}`);
  console.log(`Queries sin resultados: ${missingQueries.length}`);

  console.log('\nCobertura por tier (total hits):');
  Object.entries(toSortedObject(coverageByTier)).forEach(([key, val]) => {
    console.log(`  - ${key}: ${val}`);
  });

  console.log('\nCobertura por price_range (total hits):');
  Object.entries(toSortedObject(coverageByPriceRange)).forEach(([key, val]) => {
    console.log(`  - ${key}: ${val}`);
  });

  if (coverageRanking.length > 0) {
    console.log('\nTop productos por cobertura (cuantas queries los encuentran):');
    coverageRanking.forEach((item, idx) => {
      console.log(`  ${idx + 1}. ${item.product_name} -> ${item.hits}`);
    });
  }

  if (jsonPath) {
    const report = {
      generatedAt: new Date().toISOString(),
      db: DB_CONFIG,
      top,
      totals: {
        queries: intentQueries.length,
        queriesWithResults,
        successRate: Number(successRate),
        uniqueProductsReached: coverage.size,
        queriesWithoutResults: missingQueries.length,
      },
      missingQueries,
      coverageByTier: toSortedObject(coverageByTier),
      coverageByPriceRange: toSortedObject(coverageByPriceRange),
      topCoverageProducts: coverageRanking,
      queryReports,
    };
    const outPath = writeOutputFile(jsonPath, `${JSON.stringify(report, null, 2)}\n`);
    console.log(`\n[export] JSON guardado en: ${outPath}`);
  }

  if (csvPath) {
    const csv = `${csvRows.map((row) => row.map(toCsvValue).join(',')).join('\n')}\n`;
    const outPath = writeOutputFile(csvPath, csv);
    console.log(`[export] CSV guardado en: ${outPath}`);
  }

  await client.end();
}

run().catch(async (error) => {
  console.error('\n[search-stress-test] Error:', error.message);
  process.exit(1);
});
