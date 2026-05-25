import { readFileSync, readdirSync } from 'node:fs';
import { basename } from 'node:path';

const images = new Set(readdirSync('public/images').filter(f => /\.(jpg|jpeg|png|webp)$/i.test(f)));

function checkFile(file) {
  const content = readFileSync(file, 'utf8');
  const refs = [...new Set([...content.matchAll(/\/images\/([^\s"'`)<>]+)/g)].map(m => m[1]))].sort();
  const missing = refs.filter(r => !images.has(r));
  const ok = refs.filter(r => images.has(r));
  console.log(`\n📄  ${basename(file)}`);
  if (missing.length) {
    console.log(`  ❌  MISSING (${missing.length}): ${missing.join(', ')}`);
  } else {
    console.log(`  ✅  All ${ok.length} images found`);
  }
}

checkFile('public/eclipse-agosto-2026/index.html');
checkFile('public/dia-del-padre/index.html');
checkFile('src/data/gifts.json');
checkFile('src/data/secondary-gifts-es.json');
