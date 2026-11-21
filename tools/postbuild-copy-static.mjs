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
