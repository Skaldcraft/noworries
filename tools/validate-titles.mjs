#!/usr/bin/env node
/**
 * Valida que todos los product_name cumplan style-guide product_title_*.
 * Falla (exit 1) si hay violaciones reales (largo, Amazon, clichés, técnico).
 * Uso: node tools/validate-titles.mjs
 * Para CI: se ejecuta tras cada cambio en src/data/gifts.json
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const gifts = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/gifts.json'), 'utf8'));

const forbiddenPhrases = [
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
  'detalles pensados para',
  'perfecto para',
  'gran opción',
  'excelente compra',
  'compra inteligente',
  'ideal para regalar',
  'muy útil',
  'muy práctico',
  'se adapta a cualquier estilo',
  'fácil de usar',
  'es una buena elección',
  'no te arrepentirás',
  'sin duda',
  'lo que funciona aquí es que',
  'porque encaja con tu estilo de vida'
];

const titleRules = {
  minLength: 35,
  maxLength: 65,
  preferBenefit: true,
  avoidAmazonStyle: true,
  avoidCliches: true,
  avoidSpecs: true,
  avoidBrandWhenNotNeeded: true
};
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
  /Q-MAX|ARC-Chill|MIDEA|MIDEA.*ventilador/i
];

for (const pattern of titleInvalidPatterns) {
  if (pattern.test(t)) {
    issues.push(`patrón no válido: ${pattern}`);
  }
}
const amazonPattern = /(velas.*juego de \d+ piezas|,\s*\d+\s*(cm|mm|kg|g|ml|l|piezas|pcs)|cera de soja natural|\d+×\d+|\d+x\d+|Q-MAX|ARC-Chill|MIDEA.*ventilador)/i;

let fails = 0;
for (const g of gifts) {
  const t = g.product_name || '';
  const len = t.length;
  const issues = [];
  if (len < 35 || len > 65) issues.push(`longitud ${len} (ideal 35-65)`);
  if (amazonPattern.test(t) || (t.split(',').length > 2 && t.length > 65)) issues.push('estilo Amazon');
  for (const c of clichés) if (t.toLowerCase().includes(c)) issues.push(`cliché "${c}"`);
  if (/\d+\s*(cm|mm|piezas|pcs)/i.test(t) && t.length > 65) issues.push('técnico excesivo');
  // Mayúsculas: solo primera palabra
  if (t && t[0] !== t[0].toUpperCase()) issues.push('no empieza mayúscula');
  if (issues.length) {
    console.error(`FAIL ${g.id}: "${t}" (${len}) → ${issues.join(', ')}`);
    fails++;
  }
for (const phrase of forbiddenPhrases) {
  if (text.toLowerCase().includes(phrase)) {
    issues.push(`frase prohibida: "${phrase}"`);
  }
}
}

if (fails) {
  console.error(`\n${fails} títulos no cumplen style-guide product_title_* (ver src/config/style-guide.json)`);
  process.exit(1);
} else {
  console.log(`OK — ${gifts.length} títulos cumplen product_title_* (35-65, sin Amazon, sin clichés)`);
}

function buildUsefulTitle(productName, profile, benefitHint) {
  const cleaned = productName
    .replace(/^\s*[-–—]\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();

  const base = cleaned.length > 60 ? cleaned.slice(0, 60).trim() : cleaned;

  const title = `${base}${benefitHint ? ` para ${benefitHint}` : ''}`;

  return title
    .replace(/\s+/g, ' ')
    .replace(/\s+,/g, ',')
    .trim();
}
