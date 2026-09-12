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

const clichés = ['sin complicaciones', 'para cualquier persona', 'ideal para', 'soluciones inteligentes', 'mejor experiencia'];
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
}

if (fails) {
  console.error(`\n${fails} títulos no cumplen style-guide product_title_* (ver src/config/style-guide.json)`);
  process.exit(1);
} else {
  console.log(`OK — ${gifts.length} títulos cumplen product_title_* (35-65, sin Amazon, sin clichés)`);
}
