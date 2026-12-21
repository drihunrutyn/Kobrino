import fs from 'node:fs/promises';
import path from 'node:path';
import subsetFont from 'subset-font';
import ttf2woff2 from 'ttf2woff2';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC_DIR = path.join(ROOT, 'public', 'fonts', 'src');
const OUT_DIR = path.join(ROOT, 'public', 'fonts');

const CYR_LOWER = 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя';
const CYR_UPPER = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';
const LAT_LOWER = 'abcdefghijklmnopqrstuvwxyz';
const LAT_UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const DIGITS = '0123456789';
const PUNCT = ' «»—–…№.,:;!?()-/·"\'•→←+×%&';

const JOBS = [
  {
    name: 'ZarubkaType',
    candidates: ['zarubkaType-Regular.ttf', 'ZarubkaType.ttf', 'ZarubkaType.otf'],
    outFile: 'zarubkatype.woff2',
    charset: CYR_LOWER + CYR_UPPER + LAT_LOWER + LAT_UPPER + DIGITS + PUNCT,
  },
  {
    name: 'TD Teremok',
    candidates: ['TDTeremok-Regular.otf', 'TDTeremok.otf', 'TDTeremokRegular.ttf', 'TDTeremok.ttf'],
    outFile: 'td-teremok.woff2',
    // Uppercase-only display font
    charset: CYR_UPPER + LAT_UPPER + DIGITS + PUNCT,
  },
];

async function findExisting(candidates) {
  for (const file of candidates) {
    const full = path.join(SRC_DIR, file);
    try {
      await fs.access(full);
      return full;
    } catch {
      // try next
    }
  }
  return null;
}

async function main() {
  await fs.mkdir(OUT_DIR, {recursive: true});
  for (const job of JOBS) {
    const srcPath = await findExisting(job.candidates);
    if (!srcPath) {
      console.log(`SKIP: ${job.name} source not found in public/fonts/src/ (using OFL fallback)`);
      continue;
    }
    const raw = await fs.readFile(srcPath);
    const subsetBuf = await subsetFont(raw, job.charset, {targetFormat: 'truetype'});
    const woff2Buf = Buffer.from(ttf2woff2(subsetBuf));
    const outPath = path.join(OUT_DIR, job.outFile);
    await fs.writeFile(outPath, woff2Buf);
    console.log(`OK: ${job.name} -> public/fonts/${job.outFile} (${(woff2Buf.length / 1024).toFixed(1)} KB)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
