const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

function walk(dir, exts, out = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, exts, out);
    else if (exts.some((ext) => p.endsWith(ext))) out.push(p);
  }
  return out;
}

function countLines(file) {
  return fs.readFileSync(file, 'utf8').split('\n').length;
}

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  process.exitCode = 1;
}

const indexFile = path.join(root, 'index.html');
const indexLines = countLines(indexFile);
if (indexLines > 320) fail(`index.html has ${indexLines} lines (max 320)`);

const jsFiles = walk(path.join(root, 'scripts'), ['.js']);
for (const f of jsFiles) {
  const lines = countLines(f);
  if (lines > 500) fail(`${path.relative(root, f)} has ${lines} lines (max 500)`);
}

const cssFiles = walk(path.join(root, 'styles'), ['.css']);
for (const f of cssFiles) {
  const lines = countLines(f);
  if (lines > 500) fail(`${path.relative(root, f)} has ${lines} lines (max 500)`);
}

const indexText = fs.readFileSync(indexFile, 'utf8');
if (/\sstyle\s*=\s*"/i.test(indexText)) fail('index.html contains inline style="..." attributes');

const ids = [...indexText.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
const dup = [...new Set(ids.filter((id, idx) => ids.indexOf(id) !== idx))];
if (dup.length) fail(`index.html has duplicate IDs: ${dup.join(', ')}`);

const refs = [
  ...[...indexText.matchAll(/<link[^>]*href="([^"]+)"/g)].map((m) => m[1]),
  ...[...indexText.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]),
]
.filter((ref) => !/^https?:\/\//.test(ref));

for (const ref of refs) {
  const p = path.resolve(root, ref);
  if (!fs.existsSync(p)) fail(`Missing referenced file: ${ref}`);
}

if (process.exitCode) process.exit(process.exitCode);
console.log('PASS: constraints checks passed');
