import {readdirSync, statSync} from 'fs';
import {join, relative} from 'path';

const DIST_DIR = 'dist';
const MAX_TOTAL_BYTES = 9 * 1024 * 1024;
const MAX_FILE_BYTES = 350 * 1024;

function walk(dir) {
  const results = [];
  for (const entry of readdirSync(dir, {withFileTypes: true})) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (entry.isFile()) {
      results.push({path: relative(DIST_DIR, full), size: statSync(full).size});
    }
  }
  return results;
}

const files = walk(DIST_DIR).sort((a, b) => b.size - a.size);
const totalBytes = files.reduce((sum, f) => sum + f.size, 0);
const largest = files[0] || {path: '', size: 0};

const fmt = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
console.log(`dist total: ${(totalBytes / (1024 * 1024)).toFixed(2)} MB (budget: 9.00 MB)`);
console.log(`largest file: ${largest.path} — ${fmt(largest.size)} (budget: 350.0 KB)`);
console.log('\nTop 10 largest files:');
for (const f of files.slice(0, 10)) {
  console.log(`  ${fmt(f.size).padStart(9)}  ${f.path}`);
}

let failed = false;
if (totalBytes > MAX_TOTAL_BYTES) {
  console.error(`\nFAIL: dist exceeds 9 MB budget (${(totalBytes / (1024 * 1024)).toFixed(2)} MB)`);
  failed = true;
}
if (largest.size > MAX_FILE_BYTES) {
  console.error(`\nFAIL: ${largest.path} exceeds 350 KB limit (${fmt(largest.size)})`);
  failed = true;
}

if (failed) process.exit(1);
console.log('\nOK: size budget passed.');
