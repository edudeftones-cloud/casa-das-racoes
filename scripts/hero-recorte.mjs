// Separa os bichos do hero das caixas verdes do tema original (src/media/hero-original/hero-*.webp).
// Cada ponto perto da caixa é resolvido como "pelo + sombra sobre a cor da caixa": o pelo sai limpo e a sombra vira marrom transparente.
// Rodar só quando trocar os recortes: node scripts/hero-recorte.mjs && npm run images
import sharp from 'sharp';
const caixas = { centro: [0, 60, 8], esq: [168, 231, 176], dir: [168, 231, 176] }, BORDA = 4;
const lim = v => Math.min(1, Math.max(0, v));
for (const [n, K] of Object.entries(caixas)) {
  const { data, info: { width: w, height: h } } = await sharp(`src/media/hero-original/hero-${n}.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const N = w * h, px = i => [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]], claro = K[0] > 0, SOMBRA = claro ? [112, 54, 10] : [24, 3, 3], FORCA = claro ? 1.45 : 1;
  let topo = 0; while (topo < h && !(data[(topo * w + 10) * 4 + 3] > 200 && Math.hypot(...px(topo * w + 10).map((v, j) => v - K[j])) < 20)) topo++;
  const ini = Math.max(0, topo - 1) * w;
  // pelo certo: tem vermelho demais para ser só sombra na caixa
  const pelo = new Uint8Array(N); for (let i = 0; i < N; i++) { const [r, g] = px(i); pelo[i] = i < ini ? data[i * 4 + 3] > 250 : claro ? r > g * .93 : r > 20; }
  // ilhas pequenas de "pelo" são ruído da compressão, não bicho
  const visto = new Uint8Array(N); for (let i = ini; i < N; i++) if (pelo[i] && !visto[i]) { const g = [i]; visto[i] = 1; for (let k = 0; k < g.length; k++) for (const j of [g[k] % w ? g[k] - 1 : -1, g[k] % w < w - 1 ? g[k] + 1 : -1, g[k] - w, g[k] + w]) if (j >= ini && j < N && pelo[j] && !visto[j]) { visto[j] = 1; g.push(j); } if (g.length < 80) for (const j of g) pelo[j] = 0; }
  // fora: tudo que se alcança a partir do pé da caixa sem cruzar pelo
  const fora = new Uint8Array(N), fila = []; for (let x = 0; x < w; x++) { fora[N - 1 - x] = 1; fila.push(N - 1 - x); }
  const viz = i => [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w].filter(j => j >= ini && j < N);
  while (fila.length) for (const j of viz(fila.pop())) if (!fora[j] && !pelo[j]) { fora[j] = 1; fila.push(j); }
  // borda: faixa de pelo vizinha ao lado de fora, contaminada pelo verde
  let faixa = fora.slice(); for (let k = 0; k < BORDA; k++) { const p = faixa.slice(); for (let i = ini; i < N; i++) if (faixa[i]) for (const j of viz(i)) p[j] = 1; faixa = p; }
  // cor limpa do pelo mais próximo
  const cor = new Int32Array(N).fill(-1); let onda = []; for (let i = ini; i < N; i++) if (!faixa[i]) { cor[i] = i; onda.push(i); }
  while (onda.length) { const p = []; for (const i of onda) for (const j of viz(i)) if (cor[j] < 0) { cor[j] = cor[i]; p.push(j); } onda = p; }
  // distância até o pelo: longe dele só existe sombra
  const perto = new Uint8Array(N); { let p = []; for (let i = ini; i < N; i++) if (!fora[i]) { perto[i] = 1; p.push(i); } for (let k = 0; k < 6; k++) { const q = []; for (const i of p) for (const j of viz(i)) if (!perto[j]) { perto[j] = 1; q.push(j); } p = q; } }
  const kk = K[0] ** 2 + K[1] ** 2 + K[2] ** 2; let fim = 0;
  // acima da faixa, a sombra que já era transparente também estava esverdeada
  for (let i = 0; i < ini; i++) { const [r, g, b] = px(i), a = data[i * 4 + 3]; if (a && a < 200 && g > r + 2 && g > b + 2) for (let c = 0; c < 3; c++) data[i * 4 + c] = SOMBRA[c]; }
  for (let i = ini; i < N; i++) if (faixa[i]) {
    // as 4 linhas da quina misturam caixa e fundo: valem o que está logo acima e a sombra logo abaixo
    const quina = i < (topo + 3) * w, cima = (topo - 4) * w + i % w, P = px(i), F = px(quina ? cima : cor[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], ff = dot(F, F), fk = dot(F, K), det = ff * kk - fk * fk || 1;
    let a = lim((dot(P, F) * kk - dot(P, K) * fk) / det); if (quina) a = data[cima * 4 + 3] / 255; else if (a < .06 || !perto[i]) a = 0; if (a > .94) a = 1;
    const x = i % w, y = Math.floor(i / w), S = quina ? px((topo + 5) * w + x) : P;
    const luz = a > .97 ? 1 : lim((dot(S, K) - (quina ? 0 : a) * fk) / kk / (quina ? 1 : 1 - a)), margem = lim(Math.min(x, w - 1 - x) / 24), d = lim((1 - luz - .025) / .975 * FORCA) * margem, A = a + (1 - a) * d;
    for (let c = 0; c < 3; c++) data[i * 4 + c] = A ? Math.round((a * F[c] + (1 - a) * d * SOMBRA[c]) / A) : SOMBRA[c];
    data[i * 4 + 3] = Math.round(A * 255); if (data[i * 4 + 3] > 5) fim = Math.floor(i / w);
  } else fim = Math.floor(i / w);
  // reflexo da caixa no pelo: o verde não passa da média entre vermelho e azul
  for (let i = ini; i < N; i++) { const [r, g, b] = px(i); data[i * 4 + 1] = Math.max(0, Math.min(g, Math.round(r * .62 + b * .38 - (r < 130 ? 3 : 0)))); }
  const H = Math.min(h, fim + 3);
  await sharp(data, { raw: { width: w, height: h, channels: 4 } }).extract({ left: 0, top: 0, width: w, height: H }).webp({ quality: 90, alphaQuality: 100, exact: true }).toFile(`src/media/hero/hero-${n}.webp`);
  console.log(n, { w, H, topo });
}
