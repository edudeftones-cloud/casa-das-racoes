// Testes no navegador. Uso: npm run build && npm run dev (outro terminal) && npm run test:e2e
import * as pw from 'playwright'; import fs from 'node:fs'; import assert from 'node:assert/strict'; import { filterProducts } from '../src/js/logic.js';
const B = process.env.URL_BASE || `http://localhost:4173${JSON.parse(fs.readFileSync('src/data/site.json', 'utf8')).basePath}`, axe = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const N = process.env.NAVEGADOR || 'chrome'; // chrome, msedge, firefox ou webkit (Safari)
const b = await (['firefox', 'webkit'].includes(N) ? pw[N].launch() : pw.chromium.launch({ channel: N })), PAGES = ['', 'loja/', 'loja/cama-nuvem/', 'sobre/', 'contato/', 'emergencia/', 'carrinho/', 'pedido/', 'conta/', 'nao-existe']; const T = [];
const produtos = JSON.parse(fs.readFileSync('src/data/products.json', 'utf8')), cats = JSON.parse(fs.readFileSync('src/data/categories.json', 'utf8')), catalogo = produtos.map(x => ({ ...x, catNome: cats.find(c => c.id === x.cat).nome }));
const t = (n, f, o = {}) => T.push([n, f, o]);
const buy = async p => { await p.goto(B + 'loja/cama-nuvem/'); await p.click('[data-pdp-add]'); await p.waitForSelector('#cart[open]'); };
// Próximo dia da semana a partir de amanhã (0 = domingo): datas fixas venceriam.
const prox = s => { const d = new Date(); do d.setDate(d.getDate() + 1); while (d.getDay() !== s); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const fill = (p, o) => Promise.all(Object.entries(o).map(() => 0)).then(async () => { for (const k in o) await p.fill('#' + k, o[k]); });
const DADOS = { nome: 'Ana <b>Lima</b>', telefone: '11987654321', endereco: 'Rua A, 10', cidade: 'São Paulo', cep: '05435000' };

t('compra completa com recibo, conta e texto escapado', async p => {
  await buy(p); assert.equal(await p.textContent('[data-cart-count]'), '1');
  await p.click('#cart a.btn--full'); await p.waitForURL('**/carrinho/');
  await p.click('[data-place]'); assert.match(await p.textContent('#nome-e'), /nome/i); assert.equal(await p.evaluate(() => document.activeElement.id), 'nome');
  await fill(p, DADOS); assert.equal(await p.inputValue('#cep'), '05435-000'); assert.equal(await p.inputValue('#telefone'), '(11) 98765-4321');
  await p.click('[data-place]'); await p.waitForURL('**/pedido/'); const r = await p.innerText('.receipt'); assert.match(r, /CR-\d{8}/); assert.match(r, /349,90/); assert.equal(await p.locator('.receipt h1 b').count(), 0);
  assert.ok((await p.getAttribute('.receipt [data-demo]', 'data-msg')).includes('1x cama nuvem'));
  await p.reload(); assert.match(await p.innerText('.receipt'), /CR-/); assert.ok(await p.locator('[data-cart-count]').isHidden());
  await p.goto(B + 'conta/'); assert.equal(await p.locator('.ord').count(), 1);
});
t('frete e retirada mudam o total', async p => {
  await p.goto(B + 'loja/trio-de-bolinhas/'); await p.click('[data-pdp-now]'); await p.waitForURL('**/carrinho/'); assert.match(await p.innerText('[data-total]'), /37,90/);
  await p.check('[value=retirada]'); assert.match(await p.innerText('[data-total]'), /29,90/); assert.ok(await p.locator('#endereco').isHidden());
  await fill(p, { nome: 'Ana', telefone: '1133334444' }); await p.click('[data-place]'); await p.waitForURL('**/pedido/'); assert.match(await p.innerText('.receipt'), /Retirada/);
});
t('remover, desfazer e limite de estoque', async p => {
  await p.goto(B + 'loja/tabuleiro-de-petiscos/'); for (let i = 0; i < 2; i++) await p.click('[data-q="1"]'); assert.ok(await p.isDisabled('[data-q="1"]')); await p.click('[data-pdp-add]'); await p.waitForSelector('#cart[open]');
  await p.click('#cart [data-step="1"]'); assert.match(await p.innerText('.toast'), /Só temos 3/); assert.equal(await p.innerText('#cart output'), '3');
  await p.click('#cart [data-rm]'); await p.waitForSelector('#cart .void'); await p.click('.toast button'); assert.equal(await p.innerText('#cart output'), '3');
  await p.keyboard.press('Escape'); await p.waitForSelector('#cart', { state: 'hidden' });
});
t('loja: categoria, busca, ordem, URL e vazio', async p => {
  await p.goto(B + 'loja/?categoria=camas'); assert.equal(await p.locator('.card').count(), 3); await p.click('[data-cat=""]'); await p.keyboard.press('/'); await p.keyboard.type('racao'); const achados = filterProducts(catalogo, { q: 'racao' }).length; assert.ok(achados > 0 && achados < 18); await p.waitForFunction(n => document.querySelectorAll('.card').length === n, achados); assert.ok(p.url().includes('q=racao'));
  await p.fill('#q', 'zzzz'); await p.waitForSelector('[data-empty]:not([hidden])'); await p.click('[data-clear]'); await p.waitForFunction(() => document.querySelectorAll('.card').length === 18);
  await p.selectOption('#sort', 'menor'); assert.equal(await p.locator('.card').first().getAttribute('data-id'), 'trio-de-bolinhas');
  await p.locator('.card [data-add]').first().click(); await p.waitForSelector('.card .stepper'); await p.waitForTimeout(900); assert.ok(await p.locator('#cart').isHidden(), 'gaveta abriu sozinha na grade'); await p.locator('.card .stepper [data-step="-1"]').click(); await p.waitForSelector('.card .stepper', { state: 'detached' });
});
t('fidelidade: tamanhos e efeitos do mouse na home', async p => {
  await p.setViewportSize({ width: 1440, height: 900 }); await p.goto(B); await p.waitForTimeout(3500);
  const y = s => p.locator(s).evaluate(e => e.getBoundingClientRect().top), w = s => p.locator(s).evaluate(e => Math.round(e.getBoundingClientRect().width));
  for (const [s, n] of [['.pet--l img', 441], ['.pet--c .pet__in img', 558], ['.pet--r img', 441], ['.hcard--l', 202], ['.hcard--r', 144]]) assert.ok(Math.abs(await w(s) - n) <= 2, s + ' mede ' + await w(s));
  const c = await y('.pet--c'), l = await y('.pet--l'); await p.mouse.move(720, 480, { steps: 5 }); await p.waitForTimeout(900);
  assert.ok(Math.abs(await y('.pet--c') - c + 14) < 1, 'o cachorro do meio não subiu 14px'); assert.ok(Math.abs(await y('.pet--l') - l - 8) < 1, 'o vizinho não desceu 8px');
  assert.equal(await p.locator('.pet--c').evaluate(e => getComputedStyle(e, '::before').opacity), '1', 'balão não apareceu'); assert.equal(await p.locator('.hero__stage').getAttribute('data-spot'), 'on');
  await p.mouse.move(80, 160, { steps: 5 }); await p.waitForTimeout(400); assert.ok(await p.locator('.hcard--l').evaluate(e => parseFloat(e.style.getPropertyValue('--ry')) < 0), 'cartão não inclinou');
  await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(700); await p.mouse.wheel(0, -120); await p.waitForTimeout(700); await p.mouse.move(100, 48, { steps: 4 }); await p.waitForTimeout(1200);
  assert.ok(await p.locator('.nb__all').isVisible(), 'vitrine da loja não abriu'); await p.mouse.move(1378, 46, { steps: 4 }); await p.waitForTimeout(1200); assert.ok(await p.locator('.nb__walink').isVisible(), 'QR não abriu');
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(2500); const f = await p.locator('.fs--2').boundingBox();
  await p.evaluate(() => { const s = document.querySelector('.fs--2'), r = s.getBoundingClientRect(), v = () => { const n = s.getBoundingClientRect(); window.maxFuga = Math.max(window.maxFuga || 0, Math.hypot(n.x - r.x, n.y - r.y)); requestAnimationFrame(v); }; v(); });
  await p.mouse.move(f.x - 60, f.y + 50); await p.mouse.move(f.x + 40, f.y + 50, { steps: 3 }); await p.waitForTimeout(600); assert.ok(await p.evaluate(() => window.maxFuga) > 8, 'adesivo não fugiu do cursor');
});
for (const [width, height] of [[1024, 768], [1366, 768], [1440, 900], [1920, 900], [1920, 1080]]) t(`hero: texto entre as patas e rosto livre em ${width}x${height}`, async p => {
    await p.goto(B); await p.waitForTimeout(2600);
    const m = await p.evaluate(() => { const c = document.querySelector('.pet--c .pet__in').getBoundingClientRect(), k = document.querySelector('.hero__ctas').getBoundingClientRect(), h = document.querySelector('.hero__over h2'), r = document.createRange(); r.selectNodeContents(h); const t = r.getBoundingClientRect(), f = document.querySelector('.pet--c .pet__led').getBoundingClientRect(); return { e: (t.left - c.left) / c.width, d: (t.right - c.left) / c.width, folga: t.top - f.top, rosto: c.top + c.height * .15 - k.bottom, fundo: getComputedStyle(document.querySelector('.hero__ctas .btn--line')).backgroundColor }; });
    assert.ok(m.e > .24 && m.d < .745, `${width}: texto sobre as patas (${m.e.toFixed(2)} a ${m.d.toFixed(2)})`); assert.ok(m.folga >= 4, `${width}: texto sobe para o peito (${m.folga.toFixed(0)}px)`); assert.match(m.fundo, /^rgb\(/, 'botão transparente sobre a foto'); assert.ok(m.rosto >= 0, `botões cobrem o rosto do golden (${m.rosto.toFixed(0)}px)`);
}, { viewport: { width, height } });
for (const [width, height] of [[1100, 1000], [1280, 600], [1440, 900], [1885, 775], [1920, 1080], [2560, 1200]]) t(`frase: botão livre da linha e pata no fim em ${width}x${height}`, async p => {
    await p.goto(B); await p.waitForTimeout(1500);
    const [y, d] = await p.evaluate(() => { const s = document.querySelector('.hw'), q = s.closest('.pin-spacer'); return [q.getBoundingClientRect().top + scrollY, q.offsetHeight - innerHeight]; });
    for (const f of [.7, .8, .9, 1]) {
      await p.evaluate(v => scrollTo({ top: v, behavior: 'instant' }), y + d * f - 2); await p.waitForTimeout(1300);
      const m = await p.evaluate(() => { const r = e => e.getBoundingClientRect(), c = r(document.querySelector('.hw__copy')), b = r(document.querySelector('.hw__copy .btn')), l = r(document.querySelector('.hw__bar')), i = r(document.querySelector('.hw__bar i')), w = r(document.querySelector('.hw__bar .paw')), n = r(document.querySelector('.hw'));
        return { linha: l.top - b.bottom, corte: n.bottom - b.bottom, pata: w.left - i.right, meio: Math.abs((w.top + w.bottom) / 2 - (l.top + l.bottom) / 2), direita: n.right - w.right, sos: r(document.querySelector(".sos")).left - w.right, cobre: [...document.querySelectorAll('.hw__s, .hw__p')].map(r).filter(x => x.right > c.left && x.left < c.right && x.bottom > c.top + 1).length }; });
      assert.ok(m.linha >= 8, `${f}: linha a ${m.linha.toFixed(0)}px do botão`); assert.ok(m.corte > 8, 'botão cortado'); assert.ok(m.pata >= 2, `${f}: linha entra ${(-m.pata).toFixed(0)}px na pata`); assert.ok(m.meio < 2, 'pata fora da altura da linha'); assert.ok(m.direita > 20, 'pata na borda'); assert.ok(m.sos >= 8, `${f}: botão de emergência cobre a pata (${m.sos.toFixed(0)}px)`); assert.equal(m.cobre, 0, f + ': figura ou frase por cima do texto');
    }
}, { viewport: { width, height } });
t('kit, favoritos e busca do topo', async p => {
  await p.goto(B + 'loja/'); await p.click('[data-kit]'); await p.waitForSelector('#cart[open]'); assert.equal(await p.textContent('[data-cart-count]'), '3'); await p.click('#cart [data-close]'); await p.waitForSelector('#cart', { state: 'hidden' });
  await p.locator('.card .wishbtn').first().click(); await p.click('.header [data-act=wish]'); assert.equal(await p.locator('#wish .line').count(), 1); await p.click('#wish [data-close]'); await p.waitForSelector('#wish', { state: 'hidden' });
  await p.goto(B); await p.click('.header [data-act=search]'); await p.keyboard.type('cama'); assert.ok(await p.locator('.searchbox__res a').count() >= 2);
});
t('conta: entrar, preencher checkout e apagar', async p => {
  await p.goto(B + 'conta/'); await fill(p, { nome: 'Rui Sá', email: 'rui@x.com' }); await p.click('[data-login] [type=submit]'); assert.match(await p.innerText('h1'), /rui/); await buy(p); await p.goto(B + 'carrinho/'); assert.equal(await p.inputValue('#nome'), 'Rui Sá');
  await p.goto(B + 'conta/'); await p.click('[data-logout]'); assert.equal(await p.evaluate(() => localStorage.getItem('cp:user')), null);
});
t('contato: campo por assunto, erro e envio', async p => {
  await p.goto(B + 'contato/'); await p.click('.topics label:nth-of-type(4)'); assert.ok(await p.isVisible('#pedido')); await fill(p, { nome: 'Ana', pedido: 'x' }); await p.click('[data-form=contact] [type=submit]'); assert.match(await p.textContent('#pedido-e'), /CR-12345/);
  await fill(p, { pedido: 'CR-12345', mensagem: 'Meu cachorro mandou um oi.' }); await p.click('[data-form=contact] [type=submit]'); await p.waitForSelector('[data-sent]:not([hidden])');
});
t('home: vídeo toca, pausa e arrasto não navega', async p => {
  await p.goto(B); await p.waitForSelector('html.motion'); await p.evaluate(() => scrollTo({ top: innerHeight + 10, behavior: 'instant' })); await p.waitForFunction(() => { const v = document.querySelector('video.on'); return v && v.currentTime > .2; }, null, { timeout: 9000 });
  await p.click('[data-reel=toggle]'); assert.ok(await p.evaluate(() => [...document.querySelectorAll('video')].every(v => v.paused)));
  await p.evaluate(() => { const f = document.querySelector('.fan__stage'); scrollTo({ top: f.getBoundingClientRect().top + scrollY - 150, behavior: 'instant' }); }); await p.waitForTimeout(1500);
  const c = p.locator('.pola').first(), a = await c.boundingBox(); await p.mouse.move(a.x + 60, a.y + 90); await p.mouse.down(); await p.mouse.move(a.x + 200, a.y + 30, { steps: 8 }); const d = await c.boundingBox(); await p.mouse.up(); assert.ok(d.x - a.x > 60, 'foto não acompanhou o arrasto'); await p.waitForTimeout(300); assert.ok(!p.url().includes('loja'));
});
t('celular: menu, próxima foto e barra de compra', async p => {
  await p.goto(B); await p.click('[data-act=menu]'); assert.ok(await p.isVisible('#menu nav a')); await p.click('#menu [data-close]'); await p.waitForSelector('#menu', { state: 'hidden' }); const z = () => p.evaluate(() => [...document.querySelectorAll('.pola')].findIndex(c => c.style.zIndex === '9')); const one = await z(); await p.locator('[data-next]').scrollIntoViewIfNeeded(); await p.click('[data-next]'); await p.waitForTimeout(500); assert.notEqual(await z(), one);
  await p.goto(B + 'loja/cama-nuvem/'); await p.evaluate(() => scrollTo({ top: document.querySelector('.rel').offsetTop, behavior: 'instant' })); await p.waitForSelector('.buybar.on');
}, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
t('dados corrompidos no navegador não quebram', async p => { await p.addInitScript(() => { localStorage.setItem('cp:cart', '{x'); localStorage.setItem('cp:wish', '5'); localStorage.setItem('cp:last', '7'); localStorage.setItem('cp:orders', '{"a":1}'); localStorage.setItem('cp:user', '3'); }); for (const u of ['carrinho/', 'pedido/', 'conta/']) await p.goto(B + u); assert.ok(await p.isVisible('.ac')); });
t('sem JavaScript o conteúdo aparece', async p => { await p.goto(B); assert.equal(await p.evaluate(() => 1).catch(() => 1), 1); assert.ok(await p.isVisible('#pack-h')); await p.goto(B + 'loja/'); assert.equal(await p.locator('.card').count(), 18); }, { javaScriptEnabled: false });
t('movimento reduzido: tudo visível e vídeo parado', async p => { await p.goto(B); await p.waitForTimeout(500); assert.equal(await p.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter(e => getComputedStyle(e).opacity !== '1').length), 0); assert.ok(await p.evaluate(() => !document.documentElement.classList.contains('motion') && [...document.querySelectorAll('video')].every(v => v.paused))); }, { reducedMotion: 'reduce' });
t('troca de página: só a foto clicada tem nome e a página não cai', async p => {
  await p.goto(B + 'loja/'); const names = () => p.evaluate(() => [...document.querySelectorAll('*')].map(e => getComputedStyle(e).viewTransitionName).filter(n => n && n !== 'none' && n !== 'root'));
  assert.deepEqual(await names(), []); await p.evaluate(() => addEventListener('click', e => e.preventDefault(), { once: true })); await p.locator('.card h3 a, .card a').first().dispatchEvent('click'); assert.deepEqual(await names(), ['product-image']);
  await p.goto(B + 'loja/trio-de-bolinhas/'); assert.deepEqual(await names(), ['product-image']); await p.click('[data-pdp-now]'); await p.waitForURL('**/carrinho/'); await p.waitForTimeout(1500); assert.ok(await p.isVisible('[data-total]'));
});
for (const [h, on] of [['12', false], ['22', true]]) t(`cenário da home às ${h}h: ${on ? 'noite' : 'dia'}`, async p => {
  await p.clock.setFixedTime(new Date(`2026-12-21T${h}:00:00`)); await p.goto(B); await p.waitForSelector('.reel__scene', { state: 'attached' }); assert.equal(await p.evaluate(() => document.querySelector('.reel__scene').classList.contains('is-night')), on);
});
t('celular: barra fixa finaliza a compra e o número é copiado', async p => {
  await p.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async s => { window.copied = s; } } }); });
  await p.goto(B + 'loja/trio-de-bolinhas/'); await p.click('[data-pdp-now]'); await p.waitForURL('**/carrinho/'); await p.check('[value=retirada]'); await fill(p, { nome: 'Ana', telefone: '1133334444' });
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForSelector('[data-cobar]:not([inert])'); assert.match(await p.innerText('[data-bar-total]'), /29,90/); await p.click('[data-cobar] button'); await p.waitForURL('**/pedido/');
  const n = await p.innerText('.receipt__id code'); await p.click('[data-copy]'); assert.equal(await p.evaluate(() => window.copied), n); assert.match(await p.innerText('[data-copy]'), /copiado/);
}, { viewport: { width: 390, height: 844 }, hasTouch: true });
// A mesma montagem com o número ainda sem confirmação, servida em outra porta.
const D = B.replace(':4173', ':4174'), CEL = { viewport: { width: 375, height: 667 }, hasTouch: true };
t('aviso: emergência explica, fecha com Esc e devolve o foco', async p => {
  await p.goto(D); await p.waitForTimeout(400); const l = p.locator('.hero__ctas .btn--sos'); await l.click(); await p.waitForSelector('#demo[open]'); assert.match(await p.innerText('#demo'), /demonstração/i);
  await p.keyboard.press('Escape'); await p.waitForSelector('#demo', { state: 'hidden' }); assert.ok(await l.evaluate(e => e === document.activeElement));
});
t('aviso: agendamento mostra a mensagem como texto', async p => {
  await p.goto(D + '#agendar'); await fill(p, { pet: 'Thor', tutor: '<img src=x onerror=alert(1)>', dia: prox(2) }); await p.click('[data-form=agenda] [type=submit]'); await p.waitForSelector('#demo[open]');
  const m = await p.innerText('#demo blockquote'); assert.match(m, /Thor/); assert.match(m, /<img src=x/); assert.equal(await p.locator('#demo blockquote img').count(), 0);
});
t('aviso: sem JavaScript leva à explicação', async p => {
  await p.goto(D); await p.click('.hero__ctas .btn--sos'); await p.waitForURL('**/emergencia/#demonstracao'); assert.ok(await p.isVisible('#demonstracao')); assert.equal(await p.locator('main h2:visible').count(), 4);
}, { javaScriptEnabled: false });
t('pedido de exemplo não abre o WhatsApp da loja', async p => {
  await buy(p); await p.goto(B + 'carrinho/'); await p.check('[value=retirada]'); await fill(p, { nome: 'Ana', telefone: '1133334444' }); await p.click('[data-place]'); await p.waitForURL('**/pedido/');
  assert.equal(p.context().pages().length, 1); assert.match(await p.innerText('.receipt'), /nada foi enviado à loja/i); await p.click('.receipt [data-demo]'); assert.match(await p.innerText('#demo blockquote'), /cama nuvem/);
});
t('agendamento abre o WhatsApp certo', async p => {
  await p.goto(B + '#agendar'); await fill(p, { pet: 'Thor', tutor: 'Ana', dia: prox(2) }); const [j] = await Promise.all([p.context().waitForEvent('page'), p.click('[data-form=agenda] [type=submit]')]); await j.waitForURL(/wa\.me\/5564993248797\?text=/);
});
t('emergência: ligar aparece sem rolar no celular', async p => {
  await p.goto(B + 'emergencia/'); const b = await p.locator('main a[href^="tel:"]').first().boundingBox(); assert.ok(b.y > 0 && b.y + b.height <= 667, JSON.stringify(b));
}, CEL);
for (const w of [320, 375, 390]) t(`barra de contato em ${w}px`, async p => {
  for (const u of PAGES) {
    await p.goto(B + u, { waitUntil: 'domcontentloaded' }); if (u === 'carrinho/') { assert.equal(await p.locator('.barra').count(), 0); continue; }
    await p.waitForSelector('.barra'); if (await p.locator('.sos').count()) assert.ok(await p.locator('.sos').isHidden(), 'sos em ' + u);
    const i = await p.locator('.barra a').evaluateAll(l => l.map(e => [e.innerText.trim(), e.getBoundingClientRect().height, e.scrollWidth <= e.clientWidth])); assert.deepEqual(i.map(x => x[0]), ['Ligar', 'WhatsApp', 'Agendar']); assert.ok(i.every(x => x[1] >= 48 && x[2]), u + JSON.stringify(i));
    const r = await p.evaluate(async () => { scrollTo({ top: 1e6, behavior: 'instant' }); await new Promise(f => setTimeout(f, 250)); scrollTo({ top: 1e6, behavior: 'instant' }); return [Math.max(...[...document.querySelectorAll('footer a')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect().bottom)), document.querySelector('.barra').getBoundingClientRect().top]; }); assert.ok(r[0] <= r[1], u + ' coberto: ' + r);
  }
}, { viewport: { width: w, height: 740 }, isMobile: true, hasTouch: true });
t('toque em enviar com o campo em foco envia, mesmo no pé da tela', async p => {
  await p.goto(B + '#agendar'); await fill(p, { pet: 'Thor', dia: prox(2), tutor: 'Ana' }); await p.waitForTimeout(800); await p.focus('#tutor');
  const alvo = p.locator('[data-form=agenda] [type=submit]'), pe = () => alvo.evaluate(e => { scrollBy({ top: e.getBoundingClientRect().bottom - innerHeight + 6, behavior: 'instant' }); return new Promise(f => setTimeout(() => f(innerHeight - e.getBoundingClientRect().bottom), 300)); });
  await pe(); const d = await pe(); assert.ok(d >= 0 && d < 20, 'botão a ' + d + 'px do pé'); const c = await alvo.boundingBox();
  const [j] = await Promise.all([p.context().waitForEvent('page'), p.touchscreen.tap(c.x + c.width / 2, c.y + c.height / 2)]); await j.waitForURL(/wa\.me/); assert.match(decodeURIComponent(j.url()), /Thor/); assert.doesNotMatch(j.url(), /EMERG/);
  await p.waitForSelector('.barra');
}, { viewport: { width: 390, height: 700 }, hasTouch: true });
t('barra some ao digitar e sobe a barra de compra', async p => {
  await p.goto(B); await p.focus('#pet'); await p.waitForSelector('.barra', { state: 'hidden' }); await p.evaluate(() => document.activeElement.blur()); await p.waitForSelector('.barra');
  await p.goto(B + 'loja/cama-nuvem/'); await p.evaluate(() => scrollTo({ top: document.querySelector('.rel').offsetTop, behavior: 'instant' })); await p.waitForSelector('.buybar.on'); await p.waitForTimeout(600);
  const y = await p.evaluate(() => [document.querySelector('.buybar').getBoundingClientRect().bottom, document.querySelector('.barra').getBoundingClientRect().top]); assert.ok(y[0] <= y[1], String(y));
}, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
t('agendamento: banho no domingo avisa e não envia', async p => {
  await p.goto(D + '#agendar'); await fill(p, { pet: 'Thor', tutor: 'Ana', dia: prox(0) }); await p.locator('#dia').dispatchEvent('change'); assert.match(await p.innerText('#dia-e'), /domingos/);
  await p.click('[data-form=agenda] [type=submit]'); await p.waitForTimeout(300); assert.equal(await p.locator('#demo[open]').count(), 0);
  await p.click('.agenda__form .chips label:nth-of-type(2)'); assert.equal(await p.textContent('#dia-e'), ''); await p.click('[data-form=agenda] [type=submit]'); await p.waitForSelector('#demo[open]');
});
t('agendamento: o dia sugerido nunca é de loja fechada', async p => {
  await p.clock.setFixedTime(new Date('2026-12-26T12:00:00')); await p.goto(B); assert.equal(await p.inputValue('#dia'), '2026-12-28');
});
t('medição: conta o toque e, com o serviço fora do ar, o link segue funcionando', async p => {
  const env = []; await p.route('**/assets/js/data.js*', async r => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()).replace('"demo":true', '"demo":false').replace('"medicao":""', '"medicao":"https://contagem.test/c"') }); });
  await p.route('https://contagem.test/**', r => { env.push(r.request().postData()); return r.abort(); });
  await p.goto(B + 'emergencia/'); await p.waitForTimeout(300); const [j] = await Promise.all([p.context().waitForEvent('page'), p.click('main [data-m=whatsapp]')]); await j.waitForURL(/wa\.me/); await p.waitForTimeout(300);
  assert.deepEqual(env.map(e => JSON.parse(e)), [{ acao: 'whatsapp', pagina: 'emergencia', lugar: 'emergencia' }]);
});
t('etiqueta "a confirmar" tem o mesmo tamanho em toda parte', async p => {
  await p.goto(B); const h = await p.locator('main .aconfirmar').evaluateAll(l => l.map(e => Math.round(e.getBoundingClientRect().height))); assert.ok(h.length > 3 && Math.max(...h) <= 22, String(h));
});
for (const [w, h] of [[1920, 1080], [1440, 900], [1024, 768], [768, 1024], [390, 844], [320, 640]]) t(`rodapé: nome inteiro, centralizado e descoberto em ${w}px`, async p => {
  await p.goto(B); await p.evaluate(() => document.fonts.ready); for (let i = 0; i < 3; i++) { await p.evaluate(() => scrollTo({ top: 1e7, behavior: 'instant' })); await p.waitForTimeout(900); }
  const m = await p.evaluate(() => {
    const cx = document.querySelector('.bigfoot__in').getBoundingClientRect(), n = document.querySelector('.bigfoot__logo p'), s = n.querySelector('span'), t = s.getBoundingClientRect(), pata = n.querySelector('.paw').getBoundingClientRect(), g = document.createElement('canvas').getContext('2d'), e = getComputedStyle(n);
    g.font = `${e.fontWeight} ${e.fontSize} ${e.fontFamily}`; const q = g.measureText(s.textContent), r = document.createRange(); r.selectNodeContents(s); const base = r.getBoundingClientRect().top + q.fontBoundingBoxAscent;
    const nome = { l: pata.left, r: t.right, t: Math.min(pata.top, base - q.actualBoundingBoxAscent), b: Math.max(pata.bottom, base + q.actualBoundingBoxDescent) };
    const sobre = [...document.querySelectorAll('.fs, .sos, .barra')].filter(x => x.getClientRects().length).filter(x => { const k = x.getBoundingClientRect(); return k.left < nome.r && k.right > nome.l && k.top < nome.b - 4 && k.bottom > nome.t + 4; }).map(x => x.getAttribute('class'));
    return { esq: nome.l - cx.left, dir: cx.right - nome.r, largura: (nome.r - nome.l) / cx.width, folga: cx.bottom - nome.b, sobre };
  });
  assert.deepEqual(m.sobre, [], 'por cima do nome'); assert.ok(Math.abs(m.esq - m.dir) <= 10 && m.largura > .82 && m.dir >= 10 && m.folga >= 10, JSON.stringify(m));
}, { viewport: { width: w, height: h } });
t('computador: botão flutuante leva à emergência', async p => {
  await p.goto(B); assert.ok(await p.locator('.barra').isHidden()); await p.click('.sos'); await p.waitForURL('**/emergencia/'); assert.equal(await p.locator('.sos').count(), 0);
  await p.evaluate(() => document.querySelector('main a[href^="tel:"]').addEventListener('click', e => e.preventDefault())); await p.click('main a[href^="tel:"]'); assert.match(await p.innerText('.toast'), /99324-8797/);
});
for (const m of [0, 1]) for (const u of PAGES) t(`axe ${m ? 'celular' : 'desktop'} /${u}`, async p => {
  await p.goto(B + u); await p.waitForTimeout(400); await p.evaluate(axe); const r = await p.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] })); assert.deepEqual(r.violations.map(v => `${v.id} x${v.nodes.length}: ${v.nodes[0].target} ${v.nodes[0].any[0]?.message ?? ''}`), []);
}, { reducedMotion: 'reduce', ...(m ? { viewport: { width: 390, height: 844 } } : {}) });
for (const w of [320, 375, 768, 1024, 1280, 1920]) t(`sem rolagem lateral em ${w}px`, async p => { for (const u of PAGES) { await p.goto(B + u, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(150); assert.ok(await p.evaluate(() => { scrollTo(200, 0); return scrollX === 0 && document.documentElement.scrollWidth <= innerWidth; }), u); } }, { viewport: { width: w, height: 800 } });
for (const w of [320, 375, 390]) t(`carrinho cheio cabe em ${w}px`, async p => {
  await p.addInitScript(() => localStorage.setItem('cp:cart', '[{"id":"casinha-aconchegante","qty":9},{"id":"corda-cabo-de-guerra","qty":1}]')); await p.goto(B + 'carrinho/'); await p.waitForSelector('.co .line');
  assert.deepEqual(await p.evaluate(() => { const lim = document.querySelector('.co__g').getBoundingClientRect().right + 1; return [...document.querySelectorAll('.co__g *')].filter(e => e.getClientRects().length && e.getBoundingClientRect().right > lim).map(e => e.className || e.tagName); }), []);
}, { viewport: { width: w, height: 800 } });
t('links internos, imagens, h1 único e metadados', async p => {
  const seen = new Set(), q = [B]; while (q.length) { const u = q.pop(); if (seen.has(u)) continue; seen.add(u); const r = await p.request.get(u); assert.equal(r.status(), 200, u); if (!(r.headers()['content-type'] || '').includes('html')) continue; const h = await r.text(); assert.equal((h.match(/<h1/g) || []).length, u.endsWith('/carrinho/') ? 2 : 1, 'h1 em ' + u); /* carrinho: vazio ou cheio, nunca os dois à vista */ assert.ok(/<meta name="description" content="[^"]{20,}/.test(h), u); for (const m of h.matchAll(/(?:href|src)="([^"#]+?)(?:#[^"]*)?"/g)) { const x = new URL(m[1].replace(/&amp;/g, '&'), u); if (x.href.startsWith(B)) { x.search = ''; q.push(x.href); } } } console.log('   ', seen.size, 'URLs conferidas');
});

const only = process.argv[2]; const list = T.filter(x => !only || x[0].includes(only)); let fail = 0, i = 0;
await Promise.all(Array.from({ length: +process.env.ABAS || 6 }, async () => { while (i < list.length) { const [n, f, o] = list[i++], c = await b.newContext({ viewport: { width: 1440, height: 900 }, ...o }), er = []; await c.route(/wa\.me|whatsapp\.com/, x => x.fulfill({ status: 200, contentType: 'text/html', body: '' })); /* nenhum teste abre conversa de verdade */ const p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => !/(Skipped ViewTransition due to document being hidden|Transition was aborted because of invalid state)/.test(e.message) && er.push(e.message)); /* aviso do Firefox: o teste roda em aba de fundo */ p.on('console', m => m.type() === 'error' && !(m.location().url + m.text()).includes('https://contagem.test') && !/404|(Skipped ViewTransition due to document being hidden|Transition was aborted because of invalid state)/.test(m.text()) && er.push(m.text())); try { await f(p); assert.deepEqual(er, []); console.log('ok  ', n); } catch (e) { fail++; console.log('FALHOU', n, '\n      ', e.message.split('\n').slice(0, 14).join('\n       ')); } await c.close(); } }));
await b.close(); console.log(`\n${list.length - fail}/${list.length} passaram`); process.exit(fail ? 1 : 0);
