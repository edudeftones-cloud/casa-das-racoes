// As fotos do hero vieram do tema original apoiadas em caixas verdes. Nenhum resto desse verde pode aparecer do topo da faixa para baixo.
import test from 'node:test'; import assert from 'node:assert/strict'; import sharp from 'sharp'; import fs from 'node:fs';
const faixa = { esq: 383 / 870, centro: 686 / 977, dir: 436 / 870 };
for (const [n, f] of Object.entries(faixa)) test(`hero-${n}: sombras e contornos sem verde`, async () => {
  for (const arq of [`src/media/hero/hero-${n}.webp`, ...fs.readdirSync('src/media/gen').filter(x => x.startsWith(`hero-${n}-`)).map(x => 'src/media/gen/' + x)]) {
    const { data, info: { width: w, height: h } } = await sharp(arq).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let verdes = 0, sombra = 0;
    for (let i = Math.round(f * w) * w * 4; i < data.length; i += 4) { const [r, g, b, a] = data.subarray(i, i + 4); if (a > 12 && (g - Math.max(r, b)) * a / 255 > 5) verdes++; if (a > 20 && a < 200) sombra++; }
    assert.ok(verdes <= w * h * .00002, `${arq}: ${verdes} pontos verdes`); assert.ok(sombra > w * 2, `${arq}: ficou sem sombra de contato (${sombra})`);
  }
});
