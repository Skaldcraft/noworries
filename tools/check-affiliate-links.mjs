#!/usr/bin/env node
/**
 * Comprueba que todo enlace a Amazon del proyecto lleva la etiqueta de afiliado (y por tanto da comisión).
 *
 *   node tools/check-affiliate-links.mjs              revisa el código y los datos (sin red)
 *   node tools/check-affiliate-links.mjs --resolve    además sigue los enlaces cortos amzn.to y comprueba su etiqueta
 *
 * Etiqueta esperada: skaldcraft-21 (se cambia con la variable de entorno AMAZON_TAG).
 * Sale con código 1 si hay enlaces sin etiqueta, con otra etiqueta o un PARTNER_TAG distinto.
 *
 * Qué revisa, en src/, public/, tools/ y los .js de la raíz:
 *   - Cualquier URL de amazon.* o amzn.to/amzn.eu escrita en código, JSON, HTML o Markdown.
 *   - Cualquier "tag=" con un valor distinto del esperado.
 *   - El campo "tag" de gifts.json y guide-gifts.json, y cualquier PARTNER_TAG escrito como texto.
 * Los enlaces que el código construye en el navegador con ${tag} se comprueban por su plantilla.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const EXPECTED_TAG = process.env.AMAZON_TAG || 'skaldcraft-21';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCAN_DIRS = ['src', 'public', 'tools'];
const SCAN_EXTENSIONS = new Set(['.js', '.jsx', '.mjs', '.cjs', '.json', '.html', '.md']);
// gifts-light.json y gifts-detail.json son copias de gifts.json: se revisa el original.
const SKIP_FILES = new Set(['gifts-light.json', 'gifts-detail.json', 'package-lock.json', 'check-affiliate-links.mjs']);
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git']);
const SKIP_PATTERN = /\.test\.[cm]?[jt]sx?$/; // los tests usan enlaces de ejemplo
// Solo en estos JSON de productos "tag" es la etiqueta de afiliado (en otros, como las tarjetas de guía, es un rótulo).
const PRODUCT_DATA_FILES = new Set(['gifts.json', 'guide-gifts.json', 'secondary-gifts-es.json']);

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

/** Revisa un texto y devuelve los problemas y los enlaces cortos encontrados. */
export function scanText(text, file, tag = EXPECTED_TAG) {
  const issues = [];
  const shortLinks = [];
  let checked = 0;

  for (const match of text.matchAll(AMAZON_URL)) {
    const url = match[0].replace(/[.,;]+$/, '');
    const where = `${file}:${lineOf(text, match.index)}`;
    if (SHORT_LINK.test(url)) {
      shortLinks.push({ url, where });
      continue;
    }
    checked += 1;
    const found = url.match(/[?&]tag=([^&#]*)/);
    if (!found) issues.push(`${where}  sin etiqueta: ${url}`);
    else if (!found[1].includes('${') && found[1] !== tag) issues.push(`${where}  etiqueta "${found[1]}" en vez de "${tag}": ${url}`);
  }

  for (const match of PRODUCT_DATA_FILES.has(path.basename(file)) ? text.matchAll(/["']tag["']\s*:\s*["']([^"']+)["']/g) : []) {
    if (match[1] !== tag) issues.push(`${file}:${lineOf(text, match.index)}  campo "tag" con "${match[1]}" en vez de "${tag}"`);
  }
  for (const match of text.matchAll(/PARTNER_TAG\s*[:=]\s*["']([^"']+)["']/g)) {
    if (match[1] !== tag) issues.push(`${file}:${lineOf(text, match.index)}  PARTNER_TAG "${match[1]}" en vez de "${tag}"`);
  }

  return { issues, shortLinks, checked };
}

/** Sigue un enlace corto y comprueba la etiqueta del destino. `fetchImpl` permite probarlo sin red. */
export async function resolveShortLink(url, { tag = EXPECTED_TAG, fetchImpl = fetch, maxHops = 4 } = {}) {
  let current = url;
  for (let hop = 0; hop < maxHops; hop += 1) {
    const response = await fetchImpl(current, {
      redirect: 'manual',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; noworries-link-check)' },
      signal: AbortSignal.timeout(10_000),
    });
    const location = response.headers.get('location');
    if (!location) return { ok: false, reason: `sin redirección (HTTP ${response.status})` };

    current = new URL(location, current).toString();
    if (!SHORT_LINK.test(current)) {
      const found = current.match(/[?&]tag=([^&#]*)/);
      if (!found) return { ok: false, reason: `el destino no lleva etiqueta: ${current}` };
      if (found[1] !== tag) return { ok: false, reason: `etiqueta "${found[1]}" en vez de "${tag}"` };
      return { ok: true, destination: current };
    }
  }
  return { ok: false, reason: 'demasiadas redirecciones' };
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
  const warnings = [];
  if (process.argv.includes('--resolve')) {
    for (const link of unique) {
      try {
        const result = await resolveShortLink(link.url);
        if (!result.ok) issues.push(`${link.where}  enlace corto ${link.url}: ${result.reason}`);
      } catch (error) {
        warnings.push(`${link.where}  no se pudo comprobar ${link.url} (${error.message})`);
      }
    }
  } else if (unique.length) {
    warnings.push(`${unique.length} enlaces cortos (amzn.to) no verificables sin red; ejecuta con --resolve para comprobarlos`);
  }

  console.log(`[check-affiliate-links] ${files.length} archivos, ${checked} enlaces a Amazon revisados, etiqueta esperada: ${EXPECTED_TAG}.`);
  warnings.forEach((warning) => console.warn(`  aviso: ${warning}`));
  issues.forEach((issue) => console.error(`  ERROR: ${issue}`));

  if (issues.length) {
    console.error(`\n✗ ${issues.length} enlaces sin comisión asegurada.`);
    process.exitCode = 1;
  } else {
    console.log('✔ Todos los enlaces revisados llevan la etiqueta.');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
