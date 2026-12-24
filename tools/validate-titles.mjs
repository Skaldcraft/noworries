#!/usr/bin/env node
/**
 * Valida que todos los product_name cumplan style-guide product_title_*.
 * Por defecto: falla solo en violaciones reales (Amazon, clichés, patrones prohibidos).
 * Con --strict: también falla por longitud fuera del ideal 35-65.
 * Uso:
 *   node tools/validate-titles.mjs
 *   node tools/validate-titles.mjs --strict
 */
import { FORBIDDEN_PHRASES } from '../src/lib/spanish-copy-rules.mjs';
import { loadCatalog } from './lib/catalog-config.mjs';

const gifts = loadCatalog('es');
const strict = process.argv.includes('--strict');

const titleInvalidPatterns = [
  /ideal para/i,
  /sin complicaciones/i,
  /para cualquier persona/i,
  /mejor experiencia/i,
  /soluciones inteligentes/i,
  /relación calidad-precio/i,
  /uso prolongado/i,
  /,\s*\d+\s*(cm|mm|kg|g|ml|l|piezas|pcs)/i,
  /\d+\s*x\s*\d+/i,
  /Q-MAX|ARC-Chill|MIDEA|MIDEA.*ventilador/i,
];

const amazonPattern =
  /(velas.*juego de \d+ piezas|,\s*\d+\s*(cm|mm|kg|g|ml|l|piezas|pcs)|cera de soja natural|\d+×\d+|\d+x\d+|Q-MAX|ARC-Chill|MIDEA.*ventilador)/i;

let fails = 0;
let warnings = 0;

for (const g of gifts) {
  const t = String(g.product_name || '');
  const len = t.length;
  const issues = [];
  const softIssues = [];

  if (len < 35 || len > 65) {
    softIssues.push(`longitud ${len} (ideal 35-65)`);
  }

  if (amazonPattern.test(t) || (t.split(',').length > 2 && len > 65)) {
    issues.push('estilo Amazon');
  }

  for (const phrase of FORBIDDEN_PHRASES) {
    if (t.toLowerCase().includes(phrase)) {
      issues.push(`frase prohibida: "${phrase}"`);
    }
  }

  for (const pattern of titleInvalidPatterns) {
    if (pattern.test(t)) {
      issues.push(`patrón no válido: ${pattern}`);
    }
  }

  if (/\d+\s*(cm|mm|piezas|pcs)/i.test(t) && len > 65) {
    issues.push('técnico excesivo');
  }

  if (t && t[0] !== t[0].toUpperCase()) {
    issues.push('no empieza mayúscula');
  }

  if (issues.length) {
    console.error(`FAIL ${g.id}: "${t}" (${len}) → ${issues.join(', ')}`);
    fails++;
    continue;
  }

  if (softIssues.length) {
    if (strict) {
      console.error(`FAIL ${g.id}: "${t}" (${len}) → ${softIssues.join(', ')}`);
      fails++;
    } else {
      console.warn(`WARN ${g.id}: "${t}" (${len}) → ${softIssues.join(', ')}`);
      warnings++;
    }
  }
}

if (fails) {
  console.error(
    `\n${fails} títulos fallan con errores reales. Usa --strict para forzar el ideal 35-65.`
  );
  process.exit(1);
}

if (warnings) {
  console.log(
    `OK (warnings) — ${gifts.length} títulos revisados; ${warnings} avisos de estilo (longitud ideal 35-65).`
  );
} else {
  console.log(
    `OK — ${gifts.length} títulos cumplen los criterios de calidad y no hay avisos.`
  );
}