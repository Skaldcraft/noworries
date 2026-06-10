import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const targetDir = path.join(root, 'dist');

// Copy landing page
const source = path.join(root, 'regalos_sin_estres.html');
const target = path.join(targetDir, 'regalos_sin_estres.html');
if (fs.existsSync(source)) {
  fs.mkdirSync(targetDir, { recursive: true });
  fs.copyFileSync(source, target);
  console.log('[postbuild] Copied landing to dist:', target);
} else {
  console.warn('[postbuild] Source file not found:', source);
}

// Copy .htaccess
const htaccessSource = path.join(root, 'public', '.htaccess');
const htaccessTarget = path.join(targetDir, '.htaccess');
if (fs.existsSync(htaccessSource)) {
  fs.copyFileSync(htaccessSource, htaccessTarget);
  console.log('[postbuild] Copied .htaccess to dist:', htaccessTarget);
}

// Copy static HTML files from public/ to dist/ (flat files, no directories)
const publicDir = path.join(root, 'public');
const staticFiles = ['eclipse-agosto-2026.html'];
for (const file of staticFiles) {
  const srcFile = path.join(publicDir, file);
  const dstFile = path.join(targetDir, file);
  if (fs.existsSync(srcFile)) {
    fs.mkdirSync(targetDir, { recursive: true });
    fs.copyFileSync(srcFile, dstFile);
    console.log(`[postbuild] Copied static file to dist: ${dstFile}`);
  } else {
    console.warn(`[postbuild] Static file not found: ${srcFile}`);
  }
}
