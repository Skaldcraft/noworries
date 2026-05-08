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

// Copy _redirects
const redirectsSource = path.join(root, 'public', '_redirects');
const redirectsTarget = path.join(targetDir, '_redirects');
if (fs.existsSync(redirectsSource)) {
  fs.copyFileSync(redirectsSource, redirectsTarget);
  console.log('[postbuild] Copied redirects to dist:', redirectsTarget);
}

// Copy static page directories from public/ to dist/
const publicDir = path.join(root, 'public');
const staticDirs = ['eclipse-agosto-2026', 'dia-del-padre'];
for (const dir of staticDirs) {
  const srcDir = path.join(publicDir, dir);
  const dstDir = path.join(targetDir, dir);
  if (fs.existsSync(srcDir)) {
    fs.cpSync(srcDir, dstDir, { recursive: true, force: true });
    console.log(`[postbuild] Copied static dir to dist: ${dstDir}`);
  } else {
    console.warn(`[postbuild] Static dir not found: ${srcDir}`);
  }
}
