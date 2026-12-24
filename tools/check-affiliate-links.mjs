import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const EXPECTED_TAG = process.env.AMAZON_TAG || 'skaldcraft-21';
export const EXPECTED_US_TAG = process.env.AMAZON_US_TAG || process.env.VITE_US_AFFILIATE_TAG || '';
export const EXPECTED_CA_TAG = process.env.AMAZON_CA_TAG || process.env.VITE_CA_AFFILIATE_TAG || '';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCAN_DIRS = ['src', 'public', 'tools'];
const SCAN_EXTENSIONS = new Set(['.js', '.jsx', '.mjs', '.cjs', '.json', '.html', '.md']);
const SKIP_FILES = new Set(['package-lock.json', 'check-affiliate-links.mjs']);
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git']);
const SKIP_PATTERN = /\.test\.[cm]?[jt]sx?$/; // los tests usan enlaces de ejemplo
// Solo en estos JSON de productos "tag" es la etiqueta de afiliado (en otros, como las tarjetas de guía, es un rótulo).
const PRODUCT_DATA_FILES = new Set(['gifts.json', 'guide-gifts.json', 'secondary-gifts-es.json', 'english-gifts.json']);

const AMAZON_URL = /https?:\/\/(?:www\.)?(?:amazon\.[a-z.]+|amzn\.(?:to|eu))\/[^\s"'<>`\\)]*/gi;
const SHORT_LINK = /^https?:\/\/(?:www\.)?amzn\.(?:to|eu)\//i;

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (SCAN_EXTENSIONS.has(path.extname(entry.name)) && !SKIP_FILES.has(entry.name) && !SKIP_PATTERN.test(entry.name)) files.push(full);
  }
  return files;
}

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

function expectedTagForUrl(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'amazon.com') return { required: EXPECTED_US_TAG, label: 'US', host };
    if (host === 'amazon.ca') return { required: EXPECTED_CA_TAG, label: 'CA', host };
    if (host === 'amazon.es' || host.endsWith('.amazon.es')) return { required: EXPECTED_TAG, label: 'ES', host };
    // Otros marketplaces de Amazon: exigir la etiqueta ES por defecto solo si parece ES; si no, no asumir.
    return { required: '', label: host, host };
  } catch {
    return { required: EXPECTED_TAG, label: 'ES', host: '' };
  }
}

/** Revisa un texto y devuelve los problemas y los enlaces cortos encontrados. */
export function scanText(text, file, tag = EXPECTED_TAG) {
  const issues = [];
  const shortLinks = [];
  let checked = 0;

  for (const match of text.matchAll(AMAZON_URL)) {
    const url = match[0].replace(/[.,;]+$/, '');
    const where = `${file}:${lineOf(text, match.index)}`;
    if (SHORT_LINK.test(url)) {
      if (PRODUCT_DATA_FILES.has(path.basename(file))) {
        const market = path.basename(file) === 'english-gifts.json' ? 'com\\|ca' : 'es';
        issues.push(`${where}  enlace corto en datos de producto: usa https://www.amazon.${market}/dp/{ASIN}/?tag=...`);
      } else {
        shortLinks.push({ url, where });
      }
      continue;
    }
    checked += 1;
    const { required, label } = expectedTagForUrl(url);
    const found = url.match(/[?&]tag=([^&#]*)/);
    if (!required) {
      // Mercado sin tag configurado (fase pre-afiliado, p. ej. US/CA): aceptar enlace directo sin tag.
      if (found && found[1] && !found[1].includes('${')) {
        issues.push(`${where}  etiqueta inesperada para ${label} (no hay tag configurado): ${url}`);
      }
      continue;
    }
    if (!found) issues.push(`${where}  sin etiqueta ${label}: ${url}`);
    else if (!found[1].includes('${') && found[1] !== required) issues.push(`${where}  etiqueta "${found[1]}" en vez de "${required}" (${label}): ${url}`);
  }

  const isEnglishData = path.basename(file) === 'english-gifts.json';
  const allowedTags = isEnglishData
    ? [EXPECTED_US_TAG, EXPECTED_CA_TAG].filter(Boolean)
    : [tag];
  for (const match of PRODUCT_DATA_FILES.has(path.basename(file)) ? text.matchAll(/["']tag["']\s*:\s*["']([^"']+)["']/g) : []) {
    if (allowedTags.length && !allowedTags.includes(match[1])) {
      const expected = allowedTags.join('" o "');
      issues.push(`${file}:${lineOf(text, match.index)}  campo "tag" con "${match[1]}" en vez de "${expected}"`);
    }
  }
  for (const match of text.matchAll(/PARTNER_TAG\s*[:=]\s*["']([^"']+)["']/g)) {
    if (match[1] !== tag) issues.push(`${file}:${lineOf(text, match.index)}  PARTNER_TAG "${match[1]}" en vez de "${tag}"`);
  }

  return { issues, shortLinks, checked };
}

async function main() {
  const files = [
    ...SCAN_DIRS.flatMap((dir) => walk(path.join(ROOT, dir))),
    ...fs.readdirSync(ROOT).filter((name) => name.endsWith('.js')).map((name) => path.join(ROOT, name)),
  ];

  const issues = [];
  const shortLinks = [];
  let checked = 0;
  for (const file of files) {
    const result = scanText(fs.readFileSync(file, 'utf8'), path.relative(ROOT, file).replace(/\\/g, '/'));
    issues.push(...result.issues);
    shortLinks.push(...result.shortLinks);
    checked += result.checked;
  }

  const unique = [...new Map(shortLinks.map((link) => [link.url, link])).values()];
  const warnings = unique.length
    ? [`${unique.length} enlaces cortos (amzn.to) en código/documentación que no se pueden verificar aquí; compruébalos a mano en el navegador: ${unique.slice(0, 3).map((link) => link.where).join(', ')}${unique.length > 3 ? '.' : ''}`]
    : [];
  if (!EXPECTED_US_TAG) warnings.push('VITE_US_AFFILIATE_TAG no configurado: los enlaces amazon.com sin tag se aceptan (fase pre-afiliado).');
  if (!EXPECTED_CA_TAG) warnings.push('VITE_CA_AFFILIATE_TAG no configurado: los enlaces amazon.ca sin tag se aceptan (fase pre-afiliado).');

  console.log(`[check-affiliate-links] ${files.length} archivos, ${checked} enlaces a Amazon revisados, etiqueta ES: ${EXPECTED_TAG}.`);
  warnings.forEach((warning) => console.warn(`  aviso: ${warning}`));
  issues.forEach((issue) => console.error(`  ERROR: ${issue}`));

  if (issues.length) {
    console.error(`\n✗ ${issues.length} enlaces sin comisión asegurada.`);
    process.exitCode = 1;
  } else {
    console.log('✔ Todos los enlaces revisados cumplen la política de afiliados.');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
