#!/usr/bin/env node
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import Fuse from 'fuse.js';
import {
  SEARCH_STOP_TERMS,
  editDistance,
  expandQueryTokens,
  normalizeSpanishText,
  tokenizeQuery,
} from '../src/lib/searchSynonyms.js';

const DEFAULT_QUERY_FILE = 'analysis/search-relevance-queries.json';
const GIFTS_PATH = 'src/data/gifts.json';

function parseArgs(argv) {
  const args = argv.slice(2);
  const parsed = {
    queryFile: DEFAULT_QUERY_FILE,
    outJson: '',
    outMd: '',
    broadWarnThreshold: 30,
  };

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--query-file' && args[i + 1]) {
      parsed.queryFile = args[i + 1];
      i += 1;
      continue;
    }
    if (arg === '--out-json' && args[i + 1]) {
      parsed.outJson = args[i + 1];
      i += 1;
      continue;
    }
    if (arg === '--out-md' && args[i + 1]) {
      parsed.outMd = args[i + 1];
      i += 1;
      continue;
    }
    if (arg === '--broad-warn-threshold' && args[i + 1]) {
      parsed.broadWarnThreshold = Number.parseInt(args[i + 1], 10) || 30;
      i += 1;
    }
  }

  return parsed;
}

function readQueryFile(queryFile) {
  const filePath = resolve(process.cwd(), queryFile);
  const payload = JSON.parse(readFileSync(filePath, 'utf8'));
  if (!Array.isArray(payload.queries)) {
    throw new Error('query-file must contain { "queries": string[] }');
  }
  return payload.queries.map((q) => String(q).trim()).filter(Boolean);
}

function readGifts() {
  const filePath = resolve(process.cwd(), GIFTS_PATH);
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

function dedupeKey(gift) {
  const asin = String(gift?.asin || '').trim().toLowerCase();
  if (asin) return `asin::${asin}`;

  const normalizedName = normalizeSpanishText(gift?.product_name || '');
  if (normalizedName) return `name::${normalizedName}`;

  return `id::${gift?.id || ''}`;
}

function localSearch(query, dataset) {
  const q = query.trim().toLowerCase();
  const normalizedQuery = normalizeSpanishText(q);
  const queryTokens = tokenizeQuery(query).filter((token) => token && !SEARCH_STOP_TERMS.has(token));
  const expandedTokens = expandQueryTokens(queryTokens).filter((token) => token && !SEARCH_STOP_TERMS.has(token));
  const expandedQuery = expandedTokens.join(' ').trim();
  const fuseQuery = expandedQuery || q;
  const isSingleTermQuery = queryTokens.length <= 1;

  const fuse = new Fuse(dataset, {
    includeScore: true,
    threshold: q.length <= 4 ? 0.28 : 0.34,
    ignoreLocation: true,
    minMatchCharLength: 2,
    keys: [
      { name: 'descriptionShort', weight: 0.42 },
      { name: 'product_name', weight: 0.22 },
      { name: 'recipient', weight: 0.16 },
      { name: 'justification', weight: 0.06 },
      { name: 'why_it_works', weight: 0.04 },
      { name: 'searchTerms', weight: 0.10 },
    ],
  });

  const fuzzyScoreById = new Map(
    fuse.search(fuseQuery, { limit: 120 }).map((result) => [result.item.id, result.score ?? 1])
  );

  const maxFuzzyScore = isSingleTermQuery
    ? (normalizedQuery.length <= 4 ? 0.06 : 0.10)
    : 0.18;

  const strictTokens = queryTokens.filter((token) => token && token.length >= 3);
  const requiredStrictHits = strictTokens.length <= 1
    ? strictTokens.length
    : Math.ceil(strictTokens.length * 0.6);

  const matched = dataset.filter((gift) => {
    const textFields = [
      gift.descriptionShort,
      gift.titleShort,
      gift.product_name,
      gift.recipient,
      gift.public_description,
      gift.description,
      gift.justification,
      gift.why_it_works,
    ].filter(Boolean);

    const searchTerms = Array.isArray(gift.searchTerms)
      ? gift.searchTerms
      : typeof gift.searchTerms === 'string'
        ? gift.searchTerms.split(',')
        : [];

    const haystack = normalizeSpanishText([...textFields, ...searchTerms].join(' '));
    const haystackTokens = haystack.split(' ').filter(Boolean);
    const directPhraseMatch = normalizedQuery.length >= 2 && haystack.includes(normalizedQuery);
    const tokenMatch = expandedTokens.some((token) => {
      const normalizedToken = normalizeSpanishText(token);
      if (!normalizedToken) return false;

      return haystackTokens.some((entry) => (
        entry === normalizedToken
        || (normalizedToken.length >= 4 && entry.startsWith(normalizedToken))
      ));
    });

    const fuzzyScore = fuzzyScoreById.get(gift.id);
    const fuzzyStrongMatch = typeof fuzzyScore === 'number' && fuzzyScore <= maxFuzzyScore;

    const strictTermHits = strictTokens.reduce((count, token) => {
      const hasStrictHit = haystackTokens.some((entry) => (
        entry === token
        || (token.length >= 4 && entry.startsWith(token))
        || (token.length >= 5 && entry.length >= 5 && editDistance(entry, token) <= 1)
      ));

      return count + (hasStrictHit ? 1 : 0);
    }, 0);

    const strictCoveragePass = strictTokens.length === 0
      || strictTermHits >= requiredStrictHits
      || (strictTokens.length === 1 && fuzzyStrongMatch);

    return (
      strictCoveragePass && (
        directPhraseMatch ||
        tokenMatch ||
        fuzzyStrongMatch
      )
    );
  });

  const seen = new Set();
  const deduped = [];
  matched.forEach((gift) => {
    const key = dedupeKey(gift);
    if (seen.has(key)) return;
    seen.add(key);
    deduped.push(gift);
  });

  const byRecipient = {};
  deduped.forEach((gift) => {
    byRecipient[gift.recipient] = (byRecipient[gift.recipient] || 0) + 1;
  });

  return {
    query,
    count: deduped.length,
    byRecipient,
    results: deduped.map((gift) => ({
      id: gift.id,
      recipient: gift.recipient,
      product_name: gift.product_name,
      asin: gift.asin || null,
      key: dedupeKey(gift),
    })),
  };
}

function runHeuristics(reports, options = {}) {
  const broadWarnThreshold = Number.isFinite(options.broadWarnThreshold)
    ? options.broadWarnThreshold
    : 30;
  const findings = [];

  const get = (query) => reports.find((report) => normalizeSpanishText(report.query) === normalizeSpanishText(query));

  const nina = get('niña');
  if (nina) {
    const allowed = new Set(['PARA NIÑOS (5–12 AÑOS)', 'PARA ADOLESCENTES', 'PARA NUEVOS PAPÁS Y MAMÁS']);
    const invalidRecipients = Object.keys(nina.byRecipient).filter((recipient) => !allowed.has(recipient));
    if (invalidRecipients.length > 0) {
      findings.push({ severity: 'warn', msg: `"niña" devuelve perfiles fuera del alcance esperado: ${invalidRecipients.join(', ')}` });
    }
  }

  const jardin = get('jardinería');
  if (jardin) {
    const hasGerminador = jardin.results.some((row) => normalizeSpanishText(row.product_name).includes('germinador'));
    if (!hasGerminador) {
      findings.push({ severity: 'error', msg: '"jardinería" no está devolviendo ningún germinador.' });
    }
  }

  ['lámpara', 'manta'].forEach((query) => {
    const report = get(query);
    if (report && report.count > 12) {
      findings.push({ severity: 'warn', msg: `"${query}" sigue demasiado amplia: ${report.count} resultados.` });
    }
  });

  reports.forEach((report) => {
    if (report.count > broadWarnThreshold) {
      findings.push({
        severity: 'warn',
        msg: `"${report.query}" supera el umbral de amplitud (${report.count} > ${broadWarnThreshold}).`,
      });
    }
  });

  reports.forEach((report) => {
    const keys = report.results.map((row) => row.key);
    const uniq = new Set(keys);
    if (uniq.size !== keys.length) {
      findings.push({ severity: 'error', msg: `La query "${report.query}" aún tiene duplicados.` });
    }
  });

  return findings;
}

function renderMarkdown(reports, findings) {
  const lines = [];
  lines.push('# Search Relevance Snapshot');
  lines.push('');
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push('');
  lines.push('## Summary');
  lines.push(`- Queries tested: ${reports.length}`);
  lines.push(`- Findings: ${findings.length}`);
  lines.push('');

  if (findings.length > 0) {
    lines.push('## Findings');
    findings.forEach((finding) => {
      lines.push(`- [${finding.severity.toUpperCase()}] ${finding.msg}`);
    });
    lines.push('');
  }

  lines.push('## Per Query');
  reports.forEach((report) => {
    lines.push(`### ${report.query}`);
    lines.push(`- Count: ${report.count}`);

    const recipientRows = Object.entries(report.byRecipient)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 6)
      .map(([recipient, count]) => `${recipient} (${count})`)
      .join(', ');
    lines.push(`- Recipients: ${recipientRows || 'none'}`);

    const top = report.results.slice(0, 5).map((row) => `${row.recipient} :: ${row.product_name}`);
    top.forEach((item) => lines.push(`- ${item}`));
    lines.push('');
  });

  return `${lines.join('\n')}\n`;
}

function writeFileSafe(target, content) {
  const full = resolve(process.cwd(), target);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content, 'utf8');
  return full;
}

function main() {
  const { queryFile, outJson, outMd, broadWarnThreshold } = parseArgs(process.argv);
  const queries = readQueryFile(queryFile);
  const gifts = readGifts();

  const reports = queries.map((query) => localSearch(query, gifts));
  const findings = runHeuristics(reports, { broadWarnThreshold });

  console.log('\n=== SEARCH RELEVANCE PANEL ===');
  console.log(`Queries: ${reports.length}`);
  reports.forEach((report) => {
    console.log(`- ${report.query}: ${report.count}`);
  });

  if (findings.length === 0) {
    console.log('Findings: none');
  } else {
    console.log('Findings:');
    findings.forEach((finding) => console.log(`  [${finding.severity.toUpperCase()}] ${finding.msg}`));
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    queryFile,
    broadWarnThreshold,
    reports,
    findings,
  };

  if (outJson) {
    const outPath = writeFileSafe(outJson, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`JSON: ${outPath}`);
  }

  if (outMd) {
    const outPath = writeFileSafe(outMd, renderMarkdown(reports, findings));
    console.log(`Markdown: ${outPath}`);
  }

  if (findings.some((finding) => finding.severity === 'error')) {
    process.exitCode = 2;
  }
}

main();
