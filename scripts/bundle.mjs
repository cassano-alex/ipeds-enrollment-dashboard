import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
process.chdir(root);

execFileSync('cmd', ['/c', 'malloyyo.cmd', 'dashboard', 'bundle', '--out', 'docs', '--title', 'U.S. College Enrollment (IPEDS 2023)', '--no-serve'], {
  stdio: 'inherit',
});

// Workaround for @malloydata/malloyyo Windows backslash bug in reachableModelFiles():
// on Windows, entryFile uses "\" while modelFiles keys use "/", leaving __TABLE_FILES__ empty.
const mfPath = path.join(root, 'docs', 'assets', 'model-files.js');
let mf = fs.readFileSync(mfPath, 'utf8');
const tableFilesJson = JSON.stringify({ 'docs/ipeds_2023.parquet': './ipeds_2023.parquet' });
mf = mf.replace(/window\.__TABLE_FILES__\s*=\s*\{\};/, `window.__TABLE_FILES__ = ${tableFilesJson};`);
fs.writeFileSync(mfPath, mf, 'utf8');

// Normalize entryFile backslashes in bundled HTML
for (const name of fs.readdirSync(path.join(root, 'docs'))) {
  if (!name.endsWith('.html')) continue;
  const htmlPath = path.join(root, 'docs', name);
  let html = fs.readFileSync(htmlPath, 'utf8');
  html = html.replace(/"entryFile":"dashboards\\\\/g, '"entryFile":"dashboards/');
  fs.writeFileSync(htmlPath, html, 'utf8');
}

console.log('Bundled and patched docs/ successfully.');
