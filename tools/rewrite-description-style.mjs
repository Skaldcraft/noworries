import fs from 'fs';
import path from 'path';

const targets = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ['src/data/gifts.json', 'src/data/secondary-gifts-es.json'];

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function audienceFromRecipient(recipient) {
  const raw = String(recipient || '').toLowerCase();
  return raw
    .replace(/^para\s+/i, '')
    .replace(/^amantes\s+de\s+/i, '')
    .replace(/[()]/g, '')
    .replace(/\s+/g, ' ')
    .trim() || 'la persona destinataria';
}

function pick(seed, arr) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return arr[h % arr.length];
}

function rewriteJustification(item) {
  const who = audienceFromRecipient(item.recipient);
  const options = [
    `Es una opcion bien pensada para ${who} porque aporta utilidad real sin complicaciones y se aprovecha desde el primer uso.`,
    `Encaja muy bien para ${who}: resuelve una necesidad cotidiana de forma simple y con una relacion valor-uso muy clara.`,
    `Funciona como regalo para ${who} porque combina practicidad y buen uso diario, sin quedarse en un capricho puntual.`,
    `Aporta valor para ${who} desde el principio, con una propuesta facil de integrar en la rutina y sin friccion innecesaria.`
  ];
  return pick(item.id || item.product_name || 'just', options);
}

function rewriteWhy(item) {
  const who = audienceFromRecipient(item.recipient);
  const options = [
    `Se integra de forma natural en la rutina de ${who}: no exige aprendizaje largo y mantiene utilidad con el paso de las semanas.`,
    `Su uso es directo y repetible, por eso termina siendo un recurso frecuente para ${who} en contextos reales del dia a dia.`,
    `Aporta resultado visible desde el primer uso y se mantiene relevante en el tiempo, algo clave para ${who}.`,
    `Al ser facil de usar y tener aplicacion cotidiana, no se queda guardado y conserva valor de uso para ${who}.`
  ];
  return pick((item.id || item.product_name || 'why') + '-why', options);
}

function removeDirectRanges(text) {
  return String(text || '')
    .replace(/\bunder15\b/gi, 'presupuesto ajustado')
    .replace(/\b15-35\b/gi, 'opcion equilibrada')
    .replace(/\b35-70\b/gi, 'regalo con presencia')
    .replace(/\b70-150\b/gi, 'detalle de impacto');
}

let totalTouched = 0;

for (const file of targets) {
  const abs = path.resolve(file);
  const data = JSON.parse(fs.readFileSync(abs, 'utf8'));
  let touched = 0;

  for (const item of data) {
    const p = norm(item.product_name);
    const j = norm(item.justification);
    const w = norm(item.why_it_works);

    let changed = false;

    if (p && j.startsWith(p)) {
      item.justification = rewriteJustification(item);
      changed = true;
    }

    if (p && w.startsWith(p)) {
      item.why_it_works = rewriteWhy(item);
      changed = true;
    }

    const newJust = removeDirectRanges(item.justification);
    const newWhy = removeDirectRanges(item.why_it_works);

    if (newJust !== item.justification) {
      item.justification = newJust;
      changed = true;
    }

    if (newWhy !== item.why_it_works) {
      item.why_it_works = newWhy;
      changed = true;
    }

    if (changed) touched++;
  }

  fs.writeFileSync(abs, JSON.stringify(data, null, 2) + '\n', 'utf8');
  totalTouched += touched;
  console.log(`${file}: touched ${touched}`);
}

console.log(`total_touched: ${totalTouched}`);
