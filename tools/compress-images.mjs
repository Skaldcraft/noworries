/**
 * compress-images.mjs
 * Convierte todas las imágenes JPG/PNG de public/images a WebP optimizado.
 * También genera la variante -320.webp para responsive.
 * Requiere: npm install --save-dev sharp
 *
 * Uso:
 *   node tools/compress-images.mjs              → convierte solo los nuevos (sin WebP ya existente)
 *   node tools/compress-images.mjs --force      → reconvierte todos
 *   node tools/compress-images.mjs --report     → solo muestra el ahorro sin escribir
 */

import { readdir, stat, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, basename, extname } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

// Check sharp is installed
let sharp;
try {
  sharp = require('sharp');
} catch {
  console.error('\n❌  sharp no está instalado. Ejecuta primero:\n');
  console.error('    npm install --save-dev sharp\n');
  process.exit(1);
}

const SRC_DIR = new URL('../public/images', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const FORCE   = process.argv.includes('--force');
const REPORT  = process.argv.includes('--report');

const SUPPORTED = new Set(['.jpg', '.jpeg', '.png']);

// Max dimensions for gift card images:
// GiftCard: max-height 160px, max-width ~220px displayed → 2× DPI + hover scale-105 → 480px bounding box
// ThemedGiftCard: max-height 180px, max-width ~220px → same 480px bounding box covers both
const MAX_W = 480;
const MAX_H = 480;

// cabecera.jpg is a video poster used full-width inside Tailwind's `container` (~1280px)
const HERO_W = 1280;
const HERO_H = 720;

// Image names (without extension) that get hero treatment
const HERO_NAMES = new Set(['cabecera']);

async function getFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const full = join(dir, e.name);
    if (e.isDirectory()) {
      files.push(...await getFiles(full));
    } else if (SUPPORTED.has(extname(e.name).toLowerCase())) {
      files.push(full);
    }
  }
  return files;
}

async function formatSize(bytes) {
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} KB`
    : `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

async function main() {
  if (!existsSync(SRC_DIR)) {
    console.error(`❌  Directorio no encontrado: ${SRC_DIR}`);
    process.exit(1);
  }

  const files = await getFiles(SRC_DIR);
  console.log(`\n🔍  ${files.length} imágenes encontradas en ${SRC_DIR}\n`);

  let totalOriginal = 0;
  let totalOutput   = 0;
  let totalThumb    = 0;
  let converted     = 0;
  let skipped       = 0;

  for (const src of files) {
    const ext      = extname(src).toLowerCase();
    const name     = basename(src, ext);
    const webpPath = src.replace(ext, '.webp');
    const isHero   = HERO_NAMES.has(name);

    const srcStat = await stat(src);
    totalOriginal += srcStat.size;

    const thumbPath = isHero ? null : webpPath.replace('.webp', '-320.webp');

    if (!FORCE && existsSync(webpPath) && (isHero || existsSync(thumbPath))) {
      const outStat = await stat(webpPath);
      totalOutput  += outStat.size;
      if (!isHero && existsSync(thumbPath)) {
        const thumbStat = await stat(thumbPath);
        totalThumb += thumbStat.size;
      }
      skipped++;
      continue;
    }

    if (REPORT) {
      // Estimate output size by running the conversion in memory
      try {
        const buf = await sharp(src)
          .resize({ width: isHero ? HERO_W : MAX_W, height: isHero ? HERO_H : MAX_H, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: isHero ? 85 : 80, effort: 4 })
          .toBuffer();
        totalOutput += buf.length;
        let thumbSize = 0;
        if (!isHero) {
          const thumbBuf = await sharp(src)
            .resize(320, 320, { fit: 'inside', withoutEnlargement: true })
            .webp({ quality: 80, effort: 4 })
            .toBuffer();
          thumbSize = thumbBuf.length;
          totalThumb += thumbSize;
        }
        const combined = buf.length + thumbSize;
        const totalPct = Math.round((1 - combined / srcStat.size) * 100);
        console.log(`  ${basename(src).padEnd(35)} ${await formatSize(srcStat.size)} → ${await formatSize(buf.length)} + ${await formatSize(thumbSize)}  (${totalPct}% smaller)`);
      } catch (err) {
        console.warn(`  ⚠️  ${basename(src)}: ${err.message}`);
        totalOutput += srcStat.size;
      }
      converted++;
      continue;
    }

    try {
      await sharp(src)
        .resize({ width: isHero ? HERO_W : MAX_W, height: isHero ? HERO_H : MAX_H, fit: 'inside', withoutEnlargement: true })
        .webp({ quality: isHero ? 85 : 80, effort: 4 })
        .toFile(webpPath);

      const outStat = await stat(webpPath);
      totalOutput  += outStat.size;

      let thumbSize = 0;
      if (!isHero) {
        await sharp(src)
          .resize(320, 320, { fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 80, effort: 4 })
          .toFile(thumbPath);
        const thumbStat = await stat(thumbPath);
        thumbSize = thumbStat.size;
        totalThumb += thumbSize;
      }

      const combined = outStat.size + thumbSize;
      console.log(`  ✅  ${basename(src).padEnd(35)} ${await formatSize(srcStat.size)} → ${await formatSize(outStat.size)} + ${await formatSize(thumbSize)}`);
      converted++;
    } catch (err) {
      console.warn(`  ⚠️  ${basename(src)}: ${err.message}`);
      totalOutput += srcStat.size;
    }
  }

  const saved = totalOriginal - (totalOutput + totalThumb);
  const pct   = totalOriginal > 0 ? Math.round((saved / totalOriginal) * 100) : 0;

  console.log('\n──────────────────────────────────────────────');
  if (REPORT) {
    console.log(`📊  Ahorro estimado: ${await formatSize(saved)} (${pct}% menos)`);
    console.log(`    Original: ${await formatSize(totalOriginal)}  →  WebP: ${await formatSize(totalOutput)} + thumbnails: ${await formatSize(totalThumb)}`);
  } else {
    console.log(`✅  ${converted} convertidas (+ ${converted} thumbnails -320)  |  ${skipped} ya existían`);
    console.log(`    Ahorro real: ${await formatSize(saved)} (${pct}%)`);
    console.log('\n💡  Recuerda actualizar las referencias en gifts.json de .jpg → .webp');
    console.log('    o añadir <picture> + <source type="image/webp"> en GiftCard.jsx');
  }
  console.log('');
}

main();
