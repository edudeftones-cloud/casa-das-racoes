// Monta o site estático em docs/. Uso: npm run build
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import QR from 'qrcode';
import sharp from 'sharp';
import { home } from '../src/templates/home.mjs';
import { shop, product, cart, order, account } from '../src/templates/store.mjs';
import { about, contact, notFound } from '../src/templates/story.mjs';
import { kit } from '../src/templates/layout.mjs';
import { checarLancamento } from '../src/templates/pendencias.mjs';
import { emergencia } from '../src/templates/emergencia.mjs';
import { oi } from '../src/templates/layout.mjs';
import { linkContato } from '../src/js/contato.js';

// TESTE=1 monta em .teste/ com o número ainda sem confirmação. A pasta de saída é apagada: só estas duas valem.
const TESTE = !!process.env.TESTE, OUT = TESTE ? '.teste' : 'docs', J = f => JSON.parse(fs.readFileSync(`src/data/${f}.json`, 'utf8'));
const site = { ...J('site'), ...(TESTE ? JSON.parse(fs.readFileSync('tests/site-nao-confirmado.json', 'utf8')) : {}) }, cats = J('categories'), images = J('images'), pendencias = J('pendencias');
const falta = checarLancamento(site, pendencias);
if (falta.length) { console.error(`O site não pode sair da demonstração. Falta:\n- ${falta.join('\n- ')}`); process.exit(1); }
const products = J('products').map(p => { const c = cats.find(c => c.id === p.cat); return { ...p, cor: c.cor, catNome: c.nome }; });
const put = (f, d) => { fs.mkdirSync(path.dirname(`${OUT}/${f}`), { recursive: true }); fs.writeFileSync(`${OUT}/${f}`, d); };
const cp = (a, b) => fs.cpSync(a, `${OUT}/${b}`, { recursive: true });

fs.rmSync(OUT, { recursive: true, force: true });
cp('src/media/gen', 'assets/img'); cp('src/media/videos', 'assets/video'); cp('src/css', 'assets/css'); cp('src/js', 'assets/js');
for (const [a, b] of [['@fontsource-variable/nunito/files/nunito-latin-wght-normal', 'nunito'], ['@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal', 'source-sans-3'], ['@fontsource/tinos/files/tinos-latin-400-italic', 'tinos-italic']]) cp(`node_modules/${a}.woff2`, `assets/fonts/${b}.woff2`);
for (const l of ['gsap', 'ScrollTrigger', 'Draggable', 'InertiaPlugin']) cp(`node_modules/gsap/dist/${l}.min.js`, `assets/lib/${l}.js`);
cp('node_modules/lenis/dist/lenis.min.js', 'assets/lib/lenis.js');
for (const e of ['js', 'css']) cp(`node_modules/maplibre-gl/dist/maplibre-gl.${e}`, `assets/lib/maplibre-gl.${e}`);
for (const l of ['gsap', 'ScrollTrigger', 'Draggable', 'InertiaPlugin', 'lenis', 'maplibre-gl']) { const f = `${OUT}/assets/lib/${l}.js`; fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\n?\/\/# sourceMappingURL=.*$/m, '')); }

// Marca: logo sem fundo e foto da fachada, em webp.
fs.mkdirSync(`${OUT}/assets/marca`, { recursive: true });
const LOGO = 'src/marca/logo.png';
await Promise.all([240, 480, 960].map(w => sharp(LOGO).resize(w).webp({ quality: 88, alphaQuality: 100 }).toFile(`${OUT}/assets/marca/logo-${w}.webp`)));
await sharp(LOGO).resize(512, 512, { fit: 'contain', background: '#f8f2e2' }).png().toFile(`${OUT}/assets/marca/icone-512.png`);
await sharp('src/marca/fachada.jpg').resize(900, 900, { fit: 'cover', position: 'north' }).webp({ quality: 80 }).toFile(`${OUT}/assets/marca/fachada-900.webp`);
put('assets/js/data.js', `// Gerado por scripts/build.mjs\nexport const site = ${JSON.stringify(site)};\nexport const products = ${JSON.stringify(products.map(({ itens, ...p }) => p))};\n`);
put('assets/icon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="#e05a12" transform="translate(0 5)"><ellipse cx="50" cy="66" rx="21" ry="17"/><ellipse cx="21" cy="46" rx="9" ry="12.5" transform="rotate(-24 21 46)"/><ellipse cx="39" cy="27" rx="9.5" ry="13.5"/><ellipse cx="62" cy="27" rx="9.5" ry="13.5"/><ellipse cx="80" cy="46" rx="9" ry="12.5" transform="rotate(24 80 46)"/></g></svg>');

// Cursores próprios, no tamanho dos originais: contorno preto com borda branca.
const cur = (n, w, hh, d, fill = '#fff', sw = 2.6) => put(`assets/cursor/${n}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" fill="#fff" stroke="#fff" stroke-width="${sw + 4}"/><path d="${d}" fill="${fill}" stroke="#111" stroke-width="${sw}"/></svg>`);
cur('seta', 30, 43, 'M4 4v28l6.500-5.500 5 12 5.500-2.300-5-11.700h9Z');
cur('mao', 37, 44, 'M12 25V7c0-4.500 6-4.500 6 0v10c0-3 5.500-3 5.500.500v1c0-3 5-2.500 5 .500v1.500c0-2.500 4.500-2 4.500 1V29c0 7-4 11-11 11-6 0-9-3-11.500-7L4.500 25c-1.500-3 2.500-5.500 4.500-3Z');
cur('texto', 30, 39, 'M5 5h20v5h-1.500l-1.500-3h-5.500v25l3 1v1.500h-9V33l3-1V7H8l-1.500 3H5Z', '#111', .8);

const h = crypto.createHash('sha1');
for (const d of ['src/css', 'src/js', 'src/data']) for (const f of fs.readdirSync(d).sort()) h.update(fs.readFileSync(`${d}/${f}`));
const v = h.digest('hex').slice(0, 8);
// Mesma versão em todos os import entre módulos, para o cache nunca misturar arquivos.
for (const f of fs.readdirSync(`${OUT}/assets/js`)) { const p = `${OUT}/assets/js/${f}`; fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/from '(\.\/[\w-]+\.js)'/g, `from '$1?v=${v}'`)); }

const zap = linkContato(site, 'loja', 'whatsapp', oi(site));
const qr = zap ? (await QR.toString(zap, { type: 'svg', margin: 1, color: { dark: '#2e1c10', light: '#0000' } })).replace('<svg', '<svg data-qr="ok" aria-hidden="true"') : '<p data-qr="aviso">Código disponível quando o número for confirmado.</p>';
const ctx = { site, cats, products, images, pendencias, qr, v, year: new Date().getFullYear() };
const R1 = kit(ctx, '../'), R2 = kit(ctx, '../../');
put('index.html', home(kit(ctx, './')));
for (const [f, t] of [['loja', shop], ['sobre', about], ['contato', contact], ['emergencia', emergencia], ['carrinho', cart], ['pedido', order], ['conta', account]]) put(`${f}/index.html`, t(R1));
for (const p of products) put(`loja/${p.id}/index.html`, product(R2, p));
put('404.html', notFound(kit(ctx, site.basePath)));

const urls = ['', 'loja/', 'sobre/', 'contato/', 'emergencia/', ...products.map(p => `loja/${p.id}/`)];
put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${site.url}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
// Demonstração fica fora dos buscadores: produtos e preços ainda são de exemplo.
put('robots.txt', site.demo ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${site.url}sitemap.xml\n`);
put('.nojekyll', '');
console.log('ok:', urls.length + 4, 'páginas, versão', v);
