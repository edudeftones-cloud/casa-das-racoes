// Confere o HTML montado: docs/ (número confirmado) e .teste/ (mesmo site, número ainda sem confirmação).
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
const ler = f => fs.readFileSync(f, 'utf8');
const paginas = d => fs.readdirSync(d, { recursive: true }).filter(f => f.endsWith('.html')).map(f => [f, ler(path.join(d, f))]);
// Mensagens curtas: o HTML inteiro num erro esconde a causa.
const sem = (h, re, f = '') => assert.ok(!re.test(h), `${f} contém ${h.match(re)?.[0]}`), tem = (h, re, f = '') => assert.ok(re.test(h), `${f} não tem ${re}`);
const NUMERO = '5564993248797';
test('sem confirmação: nenhum link de contato real', () => {
  const l = paginas('.teste'); assert.ok(l.length > 25);
  for (const [f, h] of l) sem(h, /wa\.me|href="tel:|whatsapp\.com/, f);
});
test('sem confirmação: sem telefone nos dados do Google e sem QR', () => {
  const h = ler('.teste/index.html'); sem(h, /"telephone"/); tem(h, /data-qr="aviso"/);
  tem(ler('.teste/emergencia/index.html'), /id="demonstracao"/);
});
test('confirmado: um número só em todas as páginas', () => {
  let n = 0;
  for (const [f, h] of paginas('docs')) for (const m of h.matchAll(/wa\.me\/(\d+)|tel:\+(\d+)|"telephone":"\+(\d+)"/g)) { n++; assert.equal(m[1] ?? m[2] ?? m[3], NUMERO, f); }
  assert.ok(n > 60, n + ' links');
  const h = ler('docs/index.html'); tem(h, /\(64\) 99324-8797/); tem(h, /data-qr="ok"/); tem(h, /"telephone"/);
  sem(ler('docs/emergencia/index.html'), /id="demonstracao"/);
});
test('emergência: leve, no mapa do site e no menu do celular', () => {
  const h = ler('docs/emergencia/index.html'); sem(h, /\.mp4|lib\/(gsap|lenis)|data-reveal/i);
  tem(ler('docs/sitemap.xml'), /\/emergencia\//);
  for (const [f, x] of paginas('docs')) { tem(x.match(/id="menu"[\s\S]*?<\/dialog>/)[0], /emergencia\//, f); tem(x.match(/<footer[\s\S]*?<\/footer>/)[0], /emergencia\//, f); }
});
test('como chegar usa o endereço escrito', () => tem(ler('docs/contato/index.html'), /maps\/search\/\?api=1&(amp;)?query=Av\.%20do%20Com%C3%A9rcio%2C%20613/));
test('como chegar abre a ficha da loja no Google, e o mapa do site aponta o mesmo lugar', () => {
  const h = ler('docs/contato/index.html'); tem(h, /query_place_id=ChIJw4Z2tlyPY5MRMrrEWjuBOVg/);
  const { lat, lng } = JSON.parse(ler('src/data/site.json')).endereco; assert.ok(Math.hypot(lat + 16.9485803, lng + 51.8122243) < .0005, 'ponto a mais de 50 m da ficha');
});
test('números separados: o cartão de emergência e o QR usam o plantão', async () => {
  const { home } = await import('../src/templates/home.mjs'), { kit, linkQR } = await import('../src/templates/layout.mjs'), J = f => JSON.parse(ler(`src/data/${f}.json`));
  const cats = J('categories'), site = { ...J('site'), contato: { plantao: { numero: '5564999990001', confirmado: true }, loja: { numero: '5564999990002', confirmado: true } } };
  const products = J('products').map(p => { const c = cats.find(c => c.id === p.cat); return { ...p, cor: c.cor, catNome: c.nome }; });
  const h = home(kit({ site, cats, products, images: J('images'), pendencias: J('pendencias'), qr: '', v: 'x', year: 2026 }, './'));
  tem(h.match(/<a [^>]*nb__walink[^>]*>/)[0], /5564999990001/); tem(linkQR(site), /5564999990001/);
});
test('toda pendência aberta está marcada no site ou é exceção conhecida', () => {
  const t = fs.readdirSync('src/templates').map(f => ler('src/templates/' + f)).join(''), fora = ['registro', 'fotos-turma']; // sem afirmação no site; as fotos já dizem "fotos de exemplo"
  assert.deepEqual(JSON.parse(ler('src/data/pendencias.json')).filter(p => !p.resolvido && !fora.includes(p.id) && !t.includes(`marca(k, '${p.id}')`)).map(p => p.id), []);
  tem(ler('docs/index.html').match(/name="busca"[\s\S]*?<\/label>/)[0], /aconfirmar/, 'busca em casa');
});
test('emergência: não provocar vômito', () => tem(visivel(ler('docs/emergencia/index.html')), /Não provoque vômito/));
test('documentação usa o termo clínica veterinária', () => sem(ler('src/data/pendencias.json') + ler('PRODUCT.md'), /hospital/i));
const visivel = h => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
test('sem afirmação não confirmada', () => { for (const [f, h] of paginas('docs')) sem(visivel(h), /mais vendido|aprovado|restantes|no estoque|30 dias|Escolhido por quem|escolha da equipe|sem fila|veterinário\s+de verdade|hospital/i, f); });
test('textos aprovados', () => {
  const h = visivel(ler('docs/index.html')); for (const s of ['Veterinário 24 horas em Caiapônia', 'ligar para o plantão', 'peça seu horário', 'quem cuida do seu bicho', 'fotos de exemplo']) assert.ok(h.includes(s), s);
});
test('responsável técnico e CRMV em todas as páginas', () => { for (const [f, h] of paginas('docs')) { const r = visivel(h.match(/<footer[\s\S]*?<\/footer>/)[0]); tem(r, /Dr\. João Vicente · CRMV-GO 08270/, f); tem(r, /Responsável técnico/, f); } });
test('o que falta aparece marcado', () => { for (const f of ['index', 'sobre/index', 'contato/index', 'emergencia/index', 'loja/index', 'loja/cama-nuvem/index']) tem(ler(`docs/${f}.html`), /class="aconfirmar"/, f); });
