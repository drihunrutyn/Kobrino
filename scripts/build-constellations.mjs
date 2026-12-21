import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const ART_DIR = path.join(ROOT, 'public', 'art');
const OUT_DIR = path.join(ROOT, 'public', 'art', 'constellation');

const HERO_IDS = ['kot', 'swan', 'rusalka', 'goldfish', 'bogatyr', 'squirrel'];
const GRID_W = 64;
const GRID_H = 80;
const SVG_W = 320;
const SVG_H = 400;
const MAX_NODES = 115;

// Детерминированный PRNG, чтобы созвездия были стабильны между запусками
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

async function buildConstellation(heroId) {
  const inputPath = path.join(ART_DIR, `hero-${heroId}-1280.webp`);
  const {data, info} = await sharp(inputPath)
    .resize(GRID_W, GRID_H, {fit: 'cover', position: 'attention'})
    .grayscale()
    .raw()
    .toBuffer({resolveWithObject: true});

  const w = info.width;
  const h = info.height;
  const rng = mulberry32(hashString(heroId));

  // Считаем градиент (Sobel-like) + яркость для акцента на контурах и светлых деталях
  const scores = [];
  for (let y = 2; y < h - 2; y += 1) {
    for (let x = 2; x < w - 2; x += 1) {
      const idx = y * w + x;
      const lum = data[idx];
      const gx = Math.abs(data[idx + 1] - data[idx - 1]);
      const gy = Math.abs(data[idx + w] - data[idx - w]);
      const edge = gx + gy;

      // Лёгкое предпочтение центру (силуэту героя)
      const dx = (x - w / 2) / (w / 2);
      const dy = (y - h / 2) / (h / 2);
      const radial = Math.max(0.15, 1 - 0.55 * (dx * dx + dy * dy));

      const score = (lum * 0.42 + edge * 1.15) * radial;
      if (lum > 72 || edge > 42) {
        scores.push({x, y, lum, edge, score});
      }
    }
  }

  scores.sort((a, b) => b.score - a.score);

  // Отбираем хорошо разнесённые узлы с лёгким джиттером
  const nodes = [];
  const minDistSq = 2.65 * 2.65;
  for (const pt of scores) {
    if (nodes.length >= MAX_NODES) break;
    const jx = pt.x + (rng() - 0.5) * 0.55;
    const jy = pt.y + (rng() - 0.5) * 0.55;
    let tooClose = false;
    for (const n of nodes) {
      const d2 = (n.gx - jx) ** 2 + (n.gy - jy) ** 2;
      if (d2 < minDistSq) {
        tooClose = true;
        break;
      }
    }
    if (!tooClose) {
      nodes.push({
        gx: jx,
        gy: jy,
        x: Number(((jx / w) * SVG_W).toFixed(1)),
        y: Number(((jy / h) * SVG_H).toFixed(1)),
        r: Number((1.3 + (pt.lum / 255) * 1.65).toFixed(2)),
        bright: pt.lum > 165,
      });
    }
  }

  // Соединяем k ближайших соседей в радиусе
  const maxRadius = 46;
  const maxRadiusSq = maxRadius * maxRadius;
  const edgeSet = new Set();
  const edges = [];

  for (let i = 0; i < nodes.length; i += 1) {
    const a = nodes[i];
    const neighbors = [];
    for (let j = 0; j < nodes.length; j += 1) {
      if (i === j) continue;
      const b = nodes[j];
      const d2 = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
      if (d2 <= maxRadiusSq) {
        neighbors.push({j, d2});
      }
    }
    neighbors.sort((p, q) => p.d2 - q.d2);
    for (const nb of neighbors.slice(0, 3)) {
      const key = i < nb.j ? `${i}-${nb.j}` : `${nb.j}-${i}`;
      if (!edgeSet.has(key)) {
        edgeSet.add(key);
        const b = nodes[nb.j];
        const dist = Math.sqrt(nb.d2);
        edges.push({
          x1: a.x,
          y1: a.y,
          x2: b.x,
          y2: b.y,
          len: Number(dist.toFixed(1)),
          op: Number(Math.max(0.22, 0.72 - dist / (maxRadius * 1.45)).toFixed(2)),
        });
      }
    }
  }

  // SVG-код созвездия (stroke gold / currentColor)
  const linesSvg = edges
    .map(
      (e, idx) =>
        `<line x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}" stroke="currentColor" stroke-width="0.9" stroke-opacity="${e.op}" style="--len:${e.len};--d:${((idx % 18) * 0.05).toFixed(2)}s" />`
    )
    .join('\n');

  const nodesSvg = nodes
    .map(
      (n, idx) =>
        `<circle cx="${n.x}" cy="${n.y}" r="${n.r}" fill="${n.bright ? '#ffd98a' : 'currentColor'}" fill-opacity="${n.bright ? '0.95' : '0.78'}" style="--nd:${((idx % 20) * 0.06).toFixed(2)}s" />`
    )
    .join('\n');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_W} ${SVG_H}" fill="none" data-hero="${heroId}">
  <g class="constellation-lines">
${linesSvg}
  </g>
  <g class="constellation-nodes">
${nodesSvg}
  </g>
</svg>
`;

  await fs.writeFile(path.join(OUT_DIR, `${heroId}.svg`), svg, 'utf8');
  return {heroId, nodes: nodes.length, edges: edges.length, bytes: Buffer.byteLength(svg, 'utf8')};
}

async function main() {
  await fs.mkdir(OUT_DIR, {recursive: true});
  const results = [];
  for (const id of HERO_IDS) {
    results.push(await buildConstellation(id));
  }
  console.table(results);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
