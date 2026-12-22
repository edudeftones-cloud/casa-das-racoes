// Remove as caixas de cor chapada das fotos do hero (src/media/hero-original/hero-*.webp) e apara a sobra embaixo.
// Rodar uma vez, só quando trocar os recortes: node scripts/hero-recorte.mjs
import sharp from 'sharp';
const key = { centro: [0, 60, 8], esq: [168, 231, 176], dir: [168, 231, 176] };
for (const [n, k] of Object.entries(key)) {
  const { data, info: { width: w, height: h } } = await sharp(`src/media/hero-original/hero-${n}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const dist = i => Math.hypot(data[i] - k[0], data[i + 1] - k[1], data[i + 2] - k[2]);
  let top = 0; while (top < h && !(data[(top * w + 10) * 4 + 3] > 200 && dist((top * w + 10) * 4) < 20)) top++;
  let bottom = 0;
  for (let y = Math.max(0, top - 4); y < h; y++) { let solid = 0; for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, a = Math.min(1, Math.max(0, (dist(i) - 34) / 46)); data[i + 3] = Math.round(data[i + 3] * a); if (data[i + 3] > 128) solid++; } if (solid > 6) bottom = y; }
  const H = Math.min(h, bottom + 3);
  await sharp(data, { raw: { width: w, height: h, channels: 4 } }).extract({ left: 0, top: 0, width: w, height: H }).webp({ quality: 88, alphaQuality: 95 }).toFile(`src/media/hero/hero-${n}.webp`);
  console.log(n, { w, H, topoDaCaixa: +(top / H).toFixed(3) });
}
