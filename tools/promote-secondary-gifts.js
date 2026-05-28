#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { enrichGiftCopy } from '../src/lib/giftCopy.js';
import { getProfileIdFromGiftId } from '../src/lib/profiles.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');

function parseArgs(argv) {
  const out = {
    apply: false,
    keepInSecondary: false,
    strictComplete: true,
    ids: [],
    excludeIds: [],
    includeFile: '',
    excludeFile: '',
    rangePolicyPath: path.join(rootDir, 'tools', 'rangos-regalos-exclusions.json'),
    sourcePath: path.join(rootDir, 'src', 'data', 'secondary-gifts-es.json'),
    targetPath: path.join(rootDir, 'src', 'data', 'gifts.json'),
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === '--apply') {
      out.apply = true;
      continue;
    }
    if (arg === '--keep-in-secondary') {
      out.keepInSecondary = true;
      continue;
    }
    if (arg === '--allow-incomplete') {
      out.strictComplete = false;
      continue;
    }
    if (arg === '--ids') {
      out.ids = (argv[i + 1] || '')
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);
      i += 1;
      continue;
    }
    if (arg === '--exclude-ids') {
      out.excludeIds = (argv[i + 1] || '')
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);
      i += 1;
      continue;
    }
    if (arg === '--include-file') {
      out.includeFile = argv[i + 1] || '';
      i += 1;
      continue;
    }
    if (arg === '--exclude-file') {
      out.excludeFile = argv[i + 1] || '';
      i += 1;
      continue;
    }
    if (arg === '--range-policy') {
      out.rangePolicyPath = path.resolve(rootDir, argv[i + 1] || '');
      i += 1;
      continue;
    }
    if (arg === '--source') {
      out.sourcePath = path.resolve(rootDir, argv[i + 1] || '');
      i += 1;
      continue;
    }
    if (arg === '--target') {
      out.targetPath = path.resolve(rootDir, argv[i + 1] || '');
      i += 1;
      continue;
    }
    if (arg === '--help' || arg === '-h') {
      out.help = true;
      continue;
    }

    throw new Error(`Argumento no reconocido: ${arg}`);
  }

  return out;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function readIdFile(filePath) {
  if (!filePath) return [];
  const fullPath = path.resolve(rootDir, filePath);
  const raw = fs.readFileSync(fullPath, 'utf8');
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function readRangePolicy(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return {};
  const raw = readJson(filePath);
  return raw?.excluded_profile_ranges || {};
}

function printHelp() {
  console.log(`
Promociona regalos del catálogo secundario al principal con control explícito.

Uso:
  node tools/promote-secondary-gifts.js --ids id1,id2
  node tools/promote-secondary-gifts.js --include-file tools/include-ids.txt --exclude-file tools/exclude-ids.txt

Opciones:
  --ids <csv>                 IDs a incluir (separados por coma)
  --include-file <ruta>       Archivo con IDs (1 por línea, # para comentarios)
  --exclude-ids <csv>         IDs a excluir (separados por coma)
  --exclude-file <ruta>       Archivo con IDs excluidos
  --range-policy <ruta>       JSON con exclusiones por perfil+rango
  --keep-in-secondary         No elimina del secundario tras promocionar
  --allow-incomplete          Permite promocionar regalos incompletos
  --apply                     Aplica cambios en archivos (sin esto, solo simulación)
  --source <ruta>             JSON secundario (por defecto src/data/secondary-gifts-es.json)
  --target <ruta>             JSON principal (por defecto src/data/gifts.json)
  --help                      Mostrar ayuda

Flujo recomendado:
  1) Simular primero (sin --apply)
  2) Revisar resumen de incluidos/excluidos/faltantes/duplicados
  3) Ejecutar con --apply cuando estés conforme
`);
}

function uniq(values) {
  return [...new Set(values)];
}

function getCompletenessIssues(gift) {
  const issues = [];
  const stagingStatus = String(gift?.staging?.status || '').trim();
  const asin = String(gift?.asin || '').trim();
  const image = String(gift?.image || '').trim();
  const justification = String(gift?.justification || '').trim();
  const why = String(gift?.why_it_works || '').trim();
  const affiliateUrl = String(gift?.affiliate_url_format || '').trim();

  if (stagingStatus && stagingStatus !== 'ready_to_promote') {
    issues.push(`staging_status_${stagingStatus}`);
  }

  if (!asin || asin.toUpperCase() === 'ASIN') {
    issues.push('asin_vacio_o_placeholder');
  }

  if (!image) {
    issues.push('image_vacia');
  }

  if (!justification) {
    issues.push('justification_vacia');
  }

  if (!why) {
    issues.push('why_it_works_vacio');
  }

  if (!affiliateUrl || affiliateUrl.includes('/dp/ASIN/')) {
    issues.push('affiliate_placeholder');
  }

  return issues;
}

function isBlockedByRangePolicy(gift, rangePolicy) {
  const profileId = getProfileIdFromGiftId(gift.id);
  if (!profileId) return false;
  const range = gift.price_range === 'under-15' ? 'under15' : gift.price_range;
  const blockedRanges = rangePolicy[profileId] || [];
  return blockedRanges.includes(range);
}

try {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    process.exit(0);
  }

  const includeFromFile = readIdFile(args.includeFile);
  const excludeFromFile = readIdFile(args.excludeFile);
  const rangePolicy = readRangePolicy(args.rangePolicyPath);

  const includeIds = uniq([...args.ids, ...includeFromFile]);
  const excludeIds = new Set(uniq([...args.excludeIds, ...excludeFromFile]));

  if (includeIds.length === 0) {
    throw new Error('Debes indicar qué incluir con --ids o --include-file.');
  }

  const secondary = readJson(args.sourcePath);
  const main = readJson(args.targetPath);

  const secondaryById = new Map(secondary.map((gift) => [gift.id, gift]));
  const mainById = new Map(main.map((gift) => [gift.id, gift]));

  const requested = includeIds;
  const missingInSecondary = requested.filter((id) => !secondaryById.has(id));
  const excluded = requested.filter((id) => excludeIds.has(id));
  const candidates = requested.filter((id) => secondaryById.has(id) && !excludeIds.has(id));

  const alreadyInMain = candidates.filter((id) => mainById.has(id));
  const toPromoteIds = candidates.filter((id) => !mainById.has(id));

  const enrichedCandidates = toPromoteIds.map((id) => enrichGiftCopy(secondaryById.get(id)));
  const blockedByRangePolicy = [];
  const blockedByCompleteness = [];

  const rangeFilteredCandidates = enrichedCandidates.filter((gift) => {
    const blocked = isBlockedByRangePolicy(gift, rangePolicy);
    if (!blocked) return true;
    blockedByRangePolicy.push(gift.id);
    return false;
  });

  const promotedGifts = rangeFilteredCandidates.filter((gift) => {
    if (!args.strictComplete) return true;
    const issues = getCompletenessIssues(gift);
    if (issues.length === 0) return true;
    blockedByCompleteness.push({ id: gift.id, issues });
    return false;
  });

  console.log('\n--- Simulacion de promocion ---');
  console.log(`Solicitados: ${requested.length}`);
  console.log(`Excluidos: ${excluded.length}`);
  console.log(`No encontrados en secundario: ${missingInSecondary.length}`);
  console.log(`Ya existentes en principal (omitidos): ${alreadyInMain.length}`);
  console.log(`Bloqueados por politica de rangos: ${blockedByRangePolicy.length}`);
  if (args.strictComplete) {
    console.log(`Bloqueados por incompletos: ${blockedByCompleteness.length}`);
  }
  console.log(`Listos para promocionar: ${promotedGifts.length}`);

  if (excluded.length) {
    console.log('\nIDs excluidos:');
    excluded.forEach((id) => console.log(`- ${id}`));
  }

  if (missingInSecondary.length) {
    console.log('\nIDs no encontrados en secundario:');
    missingInSecondary.forEach((id) => console.log(`- ${id}`));
  }

  if (alreadyInMain.length) {
    console.log('\nIDs ya presentes en principal:');
    alreadyInMain.forEach((id) => console.log(`- ${id}`));
  }

  if (blockedByRangePolicy.length) {
    console.log('\nIDs bloqueados por politica de rangos:');
    blockedByRangePolicy.forEach((id) => console.log(`- ${id}`));
  }

  if (blockedByCompleteness.length) {
    console.log('\nIDs bloqueados por incompletos:');
    blockedByCompleteness.forEach((entry) => {
      console.log(`- ${entry.id} -> ${entry.issues.join(',')}`);
    });
  }

  if (promotedGifts.length) {
    console.log('\nIDs a promocionar:');
    promotedGifts.forEach((gift) => console.log(`- ${gift.id}`));
  }

  if (!args.apply) {
    console.log('\nModo simulacion: no se escribieron cambios. Usa --apply para confirmar.');
    process.exit(0);
  }

  const nextMain = [...main, ...promotedGifts];
  const promotedSet = new Set(promotedGifts.map((gift) => gift.id));
  const nextSecondary = args.keepInSecondary
    ? secondary
    : secondary.filter((gift) => !promotedSet.has(gift.id));

  writeJson(args.targetPath, nextMain);
  if (!args.keepInSecondary) {
    writeJson(args.sourcePath, nextSecondary);
  }

  console.log('\nCambios aplicados.');
  console.log(`Principal actualizado: ${args.targetPath}`);
  if (args.keepInSecondary) {
    console.log('Secundario sin cambios (--keep-in-secondary).');
  } else {
    console.log(`Secundario actualizado: ${args.sourcePath}`);
  }
} catch (error) {
  console.error(`\nError: ${error.message}`);
  console.error('Usa --help para ver ejemplos de uso.');
  process.exit(1);
}
