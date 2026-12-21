import sharp from 'sharp';
import {readdirSync, mkdirSync, existsSync, unlinkSync, statSync} from 'fs';

mkdirSync('public/og', {recursive: true});

if (existsSync('public/art/arina-storyteller.jpg')) {
  await sharp('public/art/arina-storyteller.jpg')
    .resize(1200, 630, {fit: 'cover'})
    .jpeg({quality: 80})
    .toFile('public/og/cover.jpg');
  console.log('Generated public/og/cover.jpg');
}

for (const dir of ['public/art', 'public/museum']) {
  if (!existsSync(dir)) continue;
  const jpgs = readdirSync(dir).filter((f) => f.endsWith('.jpg'));
  for (const f of jpgs) {
    const n = f.replace(/\.jpg$/, '');
    const src = `${dir}/${f}`;
    const outs = [];
    for (const w of [640, 1280]) {
      const a = `${dir}/${n}-${w}.avif`;
      const b = `${dir}/${n}-${w}.webp`;
      await sharp(src).resize({width: w, withoutEnlargement: true}).avif({quality: 55}).toFile(a);
      await sharp(src).resize({width: w, withoutEnlargement: true}).webp({quality: 65}).toFile(b);
      outs.push(a, b);
    }
    if (outs.every((p) => existsSync(p) && statSync(p).size > 0)) {
      unlinkSync(src);
      console.log(`Optimized and removed ${src}`);
    }
  }
}
