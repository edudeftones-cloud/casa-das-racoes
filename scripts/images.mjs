// Gera src/media/gen/*.webp em várias larguras + manifesto com dimensões (evita CLS).
import sharp from 'sharp'; import fs from 'node:fs'; import path from 'node:path';
const out = 'src/media/gen'; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const manifest = {};
const run = async (dir, widths, q) => Promise.all(fs.readdirSync(dir).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).map(async f => {
  const name = path.parse(f).name, src = sharp(path.join(dir, f)).rotate(), { width, height, orientation } = await src.metadata();
  const [w, h] = orientation >= 5 ? [height, width] : [width, height];
  const ws = [...new Set(widths.map(x => Math.min(x, w)))];
  await Promise.all(ws.map(x => src.clone().resize(x).webp({ quality: q, alphaQuality: 85 }).toFile(`${out}/${name}-${x}.webp`)));
  manifest[name] = { w, h, widths: ws };
}));
await Promise.all([run('src/media/fotos', [320, 640, 1080], 74), run('src/media/hero', [320, 480, 900], 76), fs.existsSync('src/media/posters') && run('src/media/posters', [640, 1280], 60)]);
fs.writeFileSync('src/data/images.json', JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 1));
console.log(Object.keys(manifest).length, 'imagens');
