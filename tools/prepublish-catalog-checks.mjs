import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const files = ['src/data/gifts.json', 'src/data/secondary-gifts-es.json'];
const imageDir = 'public/images';

let errors = 0;
let warnings = 0;

function isDraftSecondary(file, item) {
  const isSecondary = file.endsWith('secondary-gifts-es.json');
  const stagingStatus = String(item?.staging?.status || '').trim();
  return isSecondary && stagingStatus && stagingStatus !== 'ready_to_promote';
}

function logSection(title) {
  console.log(`\n== ${title} ==`);
}

function runDescriptionValidator() {
  logSection('Description Style');
  try {
    execSync('node tools/validate-description-style.mjs src/data/gifts.json src/data/secondary-gifts-es.json', {
      stdio: 'inherit',
      cwd: process.cwd()
    });
  } catch {
    errors++;
  }
}

function checkImagePaths() {
  logSection('Image Paths');

  const existing = new Set(fs.readdirSync(imageDir));
  let localErrors = 0;

  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));

    for (const item of data) {
      if (isDraftSecondary(file, item)) {
        continue;
      }

      const id = item.id || '(no-id)';
      const image = String(item.image || '').trim();
      if (!image) {
        console.log(`ERROR ${file} ${id}: image is empty`);
        localErrors++;
        continue;
      }

      if (!image.startsWith('/images/')) {
        console.log(`ERROR ${file} ${id}: image must start with /images/ -> ${image}`);
        localErrors++;
        continue;
      }

      const fileName = image.replace('/images/', '');
      if (!existing.has(fileName)) {
        console.log(`ERROR ${file} ${id}: image file not found -> ${image}`);
        localErrors++;
      }
    }
  }

  if (localErrors === 0) {
    console.log('OK: all image paths exist');
  } else {
    errors += localErrors;
  }
}

function checkDuplicateIds() {
  logSection('ID Uniqueness');

  let localErrors = 0;
  const global = new Map();

  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const perFile = new Map();

    for (const item of data) {
      const id = String(item.id || '').trim();
      if (!id) {
        console.log(`ERROR ${file}: item without id`);
        localErrors++;
        continue;
      }

      perFile.set(id, (perFile.get(id) || 0) + 1);
      if (!global.has(id)) {
        global.set(id, []);
      }
      global.get(id).push(file);
    }

    for (const [id, count] of perFile.entries()) {
      if (count > 1) {
        console.log(`ERROR ${file}: duplicate id '${id}' appears ${count} times`);
        localErrors++;
      }
    }
  }

  for (const [id, seenIn] of global.entries()) {
    const uniqueFiles = [...new Set(seenIn)];
    if (uniqueFiles.length > 1) {
      console.log(`WARNING cross-file duplicate id '${id}' in: ${uniqueFiles.join(', ')}`);
      warnings++;
    }
  }

  if (localErrors === 0) {
    console.log('OK: no duplicate ids inside each catalog');
  } else {
    errors += localErrors;
  }
}

function checkEmojiConsistency() {
  logSection('Emoji Consistency');

  // Only check gifts.json (main catalog)
  const data = JSON.parse(fs.readFileSync('src/data/gifts.json', 'utf8'));
  const canonical = new Map(); // recipient -> first emoji seen
  let localErrors = 0;

  for (const item of data) {
    const { id = '(no-id)', recipient, emoji } = item;
    if (!recipient || !emoji) continue;
    if (!canonical.has(recipient)) {
      canonical.set(recipient, emoji);
    } else if (emoji !== canonical.get(recipient)) {
      console.log(
        `ERROR ${id}: emoji '${emoji}' differs from canonical '${canonical.get(recipient)}' for recipient '${recipient}'`
      );
      localErrors++;
    }
  }

  if (localErrors === 0) {
    console.log('OK: all emojis consistent per recipient');
  } else {
    errors += localErrors;
  }
}

function main() {
  console.log('Running prepublish catalog checks...');

  runDescriptionValidator();
  checkImagePaths();
  checkDuplicateIds();
  checkEmojiConsistency();

  console.log(`\nSummary: errors=${errors} warnings=${warnings}`);
  if (errors > 0) {
    process.exitCode = 1;
  }
}

main();
