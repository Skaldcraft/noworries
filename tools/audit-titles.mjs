import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const gifts = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/gifts.json'), 'utf8'));
const styleGuide = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/config/style-guide.json'), 'utf8'));

const rules = styleGuide.general_rules.description_copy_rules;

const clichés = ['sin complicaciones', 'para cualquier persona', 'ideal para', 'soluciones inteligentes', 'mejor experiencia', 'sin esfuerzo', 'fácil de usar'];
const amazonPattern = /(,|\d+\s*(cm|mm|kg|g|ml|l|piezas|pcs)|cera de|acero inox|madera de|algod[oó]n|poli[eé]ster| \d+x\d+|midea|uplayteck|q-max|arc-chill)/i;

let violations = [];

for (const g of gifts) {
  const title = g.product_name || '';
  const len = title.length;
  const issues = [];
  let suggested = title;

  if (len < 35) issues.push(`corto (${len}<35)`);
  if (len > 65) issues.push(`largo (${len}>65)`);

  // Mayúsculas: solo primera palabra + nombres propios
  if (/^[A-ZÁÉÍÓÚÑ]{2,}/.test(title) || title !== title.charAt(0).toUpperCase() + title.slice(1).toLowerCase().replace(/\b\w/g, c => c) ) {
    // Check if title is ALL CAPS or Title Case Every Word
    if (title === title.toUpperCase() && title.length > 10) issues.push('mayúsculas todo');
    else if ((title.match(/\b[A-Z][a-z]*\b/g) || []).length > 3 && title.split(' ').length <= 5) {
      // heuristic Title Case
    }
  }
  // Check Title Case vs sentence case
  const words = title.split(' ');
  const capitalizedWords = words.filter(w => /^[A-Z][a-záéíóú]+$/.test(w));
  if (capitalizedWords.length >= 3 && title !== title.charAt(0).toUpperCase() + title.slice(1).toLowerCase()) {
    // could be Title Case
  }

  // Amazon style
  if (amazonPattern.test(title) || (title.split(',').length > 2) || (title.split(' ').length > 9 && title.includes(','))) {
    issues.push('estilo Amazon (lista atributos)');
  }
  // Clichés
  for (const c of clichés) {
    if (title.toLowerCase().includes(c)) issues.push(`cliché "${c}"`);
  }
  // Technical filter: contains measurements and brand
  if (/\d+\s*(cm|mm|piezas|pcs|×|x)/i.test(title) && title.length > 60) issues.push('técnico excesivo');

  // Brand at start
  if (/^(MIDEA|Uplayteck|LEGO|BRAUN|PHILIPS)/i.test(title)) issues.push('marca al inicio');

  // Check capitalization: should be sentence case
  if (title.length > 0 && title[0] !== title[0].toUpperCase()) issues.push('no empieza mayúscula');
  // Check if all words capitalized (Title Case)
  const titleWords = title.split(' ').filter(Boolean);
  const upperTitleWords = titleWords.filter(w => /^[A-Z][a-z]*$/.test(w) && w.length > 3);
  if (upperTitleWords.length >= titleWords.length * 0.6 && titleWords.length > 3) {
    issues.push('Title Case (debe ser frase)');
  }

  if (issues.length > 0) violations.push({ id: g.id, title, len, issues });
}

console.log(`Total gifts: ${gifts.length}`);
console.log(`Violations: ${violations.length}`);
console.log(JSON.stringify(violations.slice(0,50), null, 2));
if (violations.length > 50) console.log(`... y ${violations.length - 50} más`);

// Also check secondary
const secondary = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/data/secondary-gifts-es.json'), 'utf8'));
console.log(`\nSecondary gifts: ${secondary.length}`);
for (const g of secondary) {
  console.log(` - ${g.id}: "${g.product_name}" (${(g.product_name||'').length})`);
}
