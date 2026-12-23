// Núcleo de todas as páginas: carrinho, favoritos, gavetas, busca, cabeçalho e efeitos comuns.
import { site, products } from './data.js?v=e2bafdf8';
import { linkContato, contato } from './contato.js?v=e2bafdf8';
import { evento, medir } from './medir.js?v=e2bafdf8';
import { money, clampQty, cleanCart, totals, filterProducts, esc } from './logic.js?v=e2bafdf8';

export { site, products };
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const root = document.documentElement.dataset.root;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const product = id => products.find(p => p.id === id);
export const photo = (p, w = 320) => `${root}assets/img/${p.fotos[0]}-${w}.webp`;
export const url = p => `${root}loja/${p.id}/`;
const svg = d => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = { truck: svg('<path d="M2 6h12v10H2ZM14 10h4l4 3v3h-8Z"/><circle cx="7" cy="18" r="1.800"/><circle cx="17" cy="18" r="1.800"/>'), arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'), x: svg('<path d="M6 6l12 12M18 6 6 18"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>'), minus: svg('<path d="M5 12h14"/>'), check: svg('<path d="m5 12 5 5 9-10"/>'), star: svg('<path d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8Z"/>') };
export const pawSvg = () => $('.logo .paw').outerHTML;
/** Adesivo da pata laranja com recorte branco (o mesmo desenho de art.mjs). */
export const pawSticker = () => { const p = $('.logo .paw').innerHTML; return `<svg class="sticker" viewBox="2.8 0.5 95.4 95.4" aria-hidden="true"><g fill="#fff" stroke="#fff" stroke-width="17">${p}</g><g fill="#f26a1b">${p}</g></svg>`; };

/* ---------- Armazenamento (tolera modo privado e dados corrompidos) ---------- */
export const db = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('cp:' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('cp:' + k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem('cp:' + k); } catch { /* sem armazenamento */ } }
};
const cleanWish = l => Array.isArray(l) ? [...new Set(l)].filter(product) : [];
let cart = cleanCart(db.get('cart', []), products), wish = cleanWish(db.get('wish', []));
export const getCart = () => cart;
export const cartTotals = pickup => totals(cart, products, site.entrega, pickup);
const saveCart = () => { db.set('cart', cart); document.dispatchEvent(new Event('cart')); };
const qtyOf = id => cart.find(l => l.id === id)?.qty ?? 0;

export function setQty(id, q, at) {
  const p = product(id); if (!p) return 0;
  const qty = clampQty(q, p.estoque);
  if (q > p.estoque) toast(`Só temos ${p.estoque} de "${p.nome}".`);
  const i = cart.findIndex(l => l.id === id);
  if (!qty) cart = cart.filter(l => l.id !== id);
  else if (i >= 0) cart = cart.map(l => l.id === id ? { id, qty } : l);
  else { cart = [...cart]; cart.splice(at ?? cart.length, 0, { id, qty }); }
  saveCart(); return qty;
}
export function removeItem(id) {
  const i = cart.findIndex(l => l.id === id); if (i < 0) return;
  const old = cart[i]; setQty(id, 0);
  toast(`"${product(id).nome}" saiu do carrinho.`, { label: 'desfazer', run: () => setQty(id, old.qty, i) });
}
export const clearCart = () => { cart = []; saveCart(); };

/** Adiciona com a foto voando até o carrinho. Retorna quantos itens entraram. */
export function add(id, n = 1, btn) {
  // A foto é localizada antes: ao atualizar o carrinho, o botão da grade é trocado pelo contador.
  const img = btn?.closest('.card, .pick, .pdp, .line, .buybar')?.querySelector('img'), before = qtyOf(id);
  if (!before) lastAdded = id;
  const added = setQty(id, before + n) - before;
  if (!added) return 0;
  fly(img, product(id));
  if (btn?.matches('.btn, .pick__add') && btn.isConnected) flash(btn);
  return added;
}
let lastAdded = null;
function flash(btn) {
  // O rótulo original só é escondido: outros módulos podem atualizá-lo enquanto isso.
  if ($('.btn__ok', btn)) return;
  const ok = Object.assign(document.createElement('span'), { className: 'btn__ok', textContent: 'no carrinho ✓' });
  btn.append(ok); btn.classList.add('is-done'); setTimeout(() => { btn.classList.remove('is-done'); ok.remove(); }, 1300);
}
function fly(img, p) {
  // Na home o cabeçalho rola embora: a foto voa para o canto de cima.
  const b = $('.header [data-act=cart]').getBoundingClientRect(), to = b.bottom > 0 ? b : { left: innerWidth - 90, top: 20, width: 40, height: 40 };
  if (calm || !img) return bump();
  const a = img.getBoundingClientRect(), g = new Image(); g.src = photo(p); g.className = 'fly'; g.alt = '';
  const s = Math.min(a.width, 220); Object.assign(g.style, { left: a.left + 'px', top: a.top + 'px', width: s + 'px', height: s + 'px' }); document.body.append(g);
  const dx = to.left + to.width / 2 - a.left - s / 2, dy = to.top + to.height / 2 - a.top - s / 2;
  g.animate([{ transform: 'none' }, { transform: `translate(${dx * .5}px, ${dy * .5 - 90}px) scale(.55) rotate(-10deg)`, offset: .5 }, { transform: `translate(${dx}px, ${dy}px) scale(.08) rotate(14deg)`, opacity: .5 }], { duration: 700, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.finally(() => { g.remove(); bump(); });
}
function bump() { const b = $('[data-cart-count]'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }

/* ---------- Avisos ---------- */
export function toast(msg, action) {
  const host = $('.toasts'), t = document.createElement('div'); t.className = 'toast'; t.append(Object.assign(document.createElement('span'), { textContent: msg }));
  // Dentro de um diálogo aberto, o aviso precisa morar nele para ficar visível e clicável.
  const dlg = $('dialog[open]'); (dlg || document.body).append(host);
  if (action) { const b = document.createElement('button'); b.type = 'button'; b.textContent = action.label; b.onclick = () => { action.run(); t.remove(); }; t.append(b); }
  while (host.children.length > 1) host.firstChild.remove();
  host.append(t); setTimeout(() => t.remove(), action ? 7000 : 3500);
}

/* ---------- Linhas e gavetas ---------- */
export const stepper = (p, qty) => `<div class="stepper" data-id="${p.id}"><button type="button" data-step="-1" aria-label="Tirar um: ${esc(p.nome)}">${ICON.minus}</button><output>${qty}</output><button type="button" data-step="1" aria-label="Mais um: ${esc(p.nome)}">${ICON.plus}</button></div>`;
export const lineHtml = ({ id, qty }, full) => { const p = product(id); return `<li class="line" data-line="${id}"><img src="${photo(p)}" alt="" width="96" height="96"><div><a href="${url(p)}">${esc(p.nome)}</a><p>${full ? esc(p.catNome) : money(p.preco)}</p>${stepper(p, qty)}</div><div class="line__end"><button type="button" class="line__rm" data-rm="${id}" aria-label="Remover ${esc(p.nome)}">${ICON.x}</button><b data-sum>${money(p.preco * qty)}</b></div></li>`; };

/** Atualiza só o que mudou, para o foco do teclado não se perder. */
export function syncLines(ul, full) {
  const have = new Map($$('[data-line]', ul).map(e => [e.dataset.line, e]));
  for (const [id, e] of have) if (!qtyOf(id)) e.remove();
  cart.forEach((l, i) => {
    let e = have.get(l.id);
    if (!e) { ul.insertAdjacentHTML('beforeend', lineHtml(l, full)); e = ul.lastElementChild; if (l.id === lastAdded) e.classList.add('is-new'); }
    $('output', e).textContent = l.qty; $('[data-sum]', e).textContent = money(product(l.id).preco * l.qty);
    if (ul.children[i] !== e) ul.insertBefore(e, ul.children[i] ?? null);
  });
  lastAdded = null;
}
export const shipHtml = pickup => { const t = cartTotals(pickup); return `<div class="shipbar">${pickup ? 'Retirada na loja: grátis' : t.falta ? `Faltam <b>${money(t.falta)}</b> para o frete grátis` : 'Você ganhou frete grátis 🎉'}<i style="--p:${pickup ? 1 : t.progresso}"></i></div>`; };

function renderCart() {
  const n = cart.reduce((s, l) => s + l.qty, 0), badge = $('[data-cart-count]'); badge.textContent = n; badge.hidden = !n;
  $('[data-act=cart]').setAttribute('aria-label', n ? `Abrir carrinho, ${n} ${n > 1 ? 'itens' : 'item'}` : 'Abrir carrinho');
  const body = $('[data-cart-body]'), foot = $('[data-cart-foot]');
  if (!n) { body.innerHTML = `<div class="void">${pawSticker()}<p>Seu carrinho está meio solitário.</p><a class="btn" href="${root}loja/"><span>começar as compras</span></a></div>`; foot.innerHTML = ''; }
  else {
    if (!$('.lines-d', body)) body.innerHTML = '<div data-shipd></div><ul class="lines-d"></ul><div class="pair" data-pair></div>';
    $('[data-shipd]', body).innerHTML = shipHtml(); syncLines($('.lines-d', body));
    const cats = cart.map(l => product(l.id).cat), sug = products.filter(p => !qtyOf(p.id) && cats.includes(p.cat))[0] ?? products.find(p => !qtyOf(p.id));
    $('[data-pair]', body).innerHTML = sug ? `<h3>combina com</h3><div class="line"><img src="${photo(sug)}" alt="" width="52" height="52"><div><a href="${url(sug)}">${esc(sug.nome)}</a><p>${money(sug.preco)}</p></div><button type="button" class="ibtn" data-add="${sug.id}" aria-label="Adicionar ${esc(sug.nome)}">${ICON.plus}</button></div>` : '';
    if (!$('[data-dsub]', foot)) foot.innerHTML = `<p class="row"><span>subtotal</span><span data-dsub></span></p><a class="btn btn--full" href="${root}carrinho/"><span>finalizar pedido</span></a><button type="button" class="ulink" data-close>continuar comprando</button>${site.demo ? '<small>Loja de demonstração: nada é cobrado.</small>' : ''}`;
    $('[data-dsub]', foot).textContent = money(cartTotals().subtotal);
  }
  $$('[data-buy]').forEach(b => {
    const id = b.dataset.buy, q = qtyOf(id), st = $('.stepper', b), had = b.contains(document.activeElement);
    if (q && st) $('output', st).textContent = q;
    else if (q) { b._btn ??= b.firstElementChild; b.innerHTML = stepper(product(id), q); if (had) $('[data-step="1"]', b).focus({ preventScroll: true }); }
    else if (st) { b.replaceChildren(b._btn); if (had) b._btn.focus({ preventScroll: true }); }
  });
}
function renderWish() {
  const badge = $('[data-wish-count]'); badge.textContent = wish.length; badge.hidden = !wish.length;
  $$('[data-wish]').forEach(b => b.setAttribute('aria-pressed', wish.includes(b.dataset.wish)));
  $('[data-wish-body]').innerHTML = wish.length ? `<ul>${wish.map(id => { const p = product(id); return `<li class="line"><img src="${photo(p)}" alt="" width="76" height="76"><div><a href="${url(p)}">${esc(p.nome)}</a><p>${money(p.preco)}</p><button type="button" class="btn btn--line btn--sm" data-add="${id}"><span>pôr no carrinho</span></button></div><button type="button" class="line__rm" data-wish="${id}" aria-pressed="true" aria-label="Tirar ${esc(p.nome)} dos favoritos">${ICON.x}</button></li>`; }).join('')}</ul>` : `<div class="void">${ICON.star}<p>Nenhum favorito ainda. Toque na estrela de um produto para guardar.</p><a class="btn" href="${root}loja/"><span>ver produtos</span></a></div>`;
}

export function open(id) {
  const d = document.getElementById(id); if (!d || d.open) return;
  $$('dialog[open]').forEach(x => x.close());
  d.classList.remove('is-closing'); d.showModal(); lenis?.stop();
}
function shut(d) {
  if (!d.classList.contains('drawer') || calm) return d.close();
  d.classList.add('is-closing'); setTimeout(() => { d.close(); d.classList.remove('is-closing'); }, 240);
}
$$('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) shut(d); });
  d.addEventListener('cancel', e => { e.preventDefault(); shut(d); });
  d.addEventListener('close', () => { if (!$('dialog[open]')) lenis?.start(); document.body.append($('.toasts')); });
});

/* ---------- Contato: abre o WhatsApp ou, sem número confirmado, explica a demonstração ---------- */
function aviso(canal, texto) {
  $('[data-demo-txt]').textContent = canal === 'ligar' ? 'Aqui a pessoa ligaria para o plantão. O número ainda precisa ser confirmado.' : 'Aqui a pessoa abriria o WhatsApp com esta mensagem:';
  const m = $('[data-demo-msg]'); m.textContent = texto; m.hidden = !texto || canal === 'ligar'; open('demo');
}
export function abrirZap(tipo, texto) {
  const l = linkContato(site, tipo, 'whatsapp', texto); if (!l) { aviso('whatsapp', texto); return 'aviso'; }
  window.open(l, '_blank', 'noopener'); return 'aberto';
}
export const contar = d => medir(site, { pagina: document.documentElement.dataset.page, ...d });
document.addEventListener('click', e => { const d = evento(e.target.closest('[data-m]'), document.documentElement.dataset.page); if (d) contar(d); });
document.addEventListener('click', e => {
  const a = e.target.closest('[data-demo], a[href^="tel:"]'); if (!a) return;
  // O Safari não foca links no clique: sem isto, o foco se perde ao fechar o aviso.
  if (a.dataset.demo) { e.preventDefault(); a.focus({ preventScroll: true }); return aviso(a.dataset.demo, a.dataset.msg); }
  // No computador o link de ligação pode não abrir nada: mostra o número também.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) toast(`Plantão 24h: ${contato(site, 'plantao').exibir}`);
});

/* ---------- Conta ---------- */
export const getUser = () => { const u = db.get('user', null); return u && typeof u.nome === 'string' ? u : null; };
const acctBtn = $('[data-act=account]'), acctMenu = $('#acct-menu');
const toggleAcct = on => { acctMenu.hidden = !on; acctBtn.setAttribute('aria-expanded', on); };
export function renderUser() {
  const u = getUser(); $('[data-acct-name]').textContent = u ? `Oi, ${u.nome.split(' ')[0]}` : 'Oi, tudo bem?';
  $('[data-acct-sub]').textContent = u ? 'Que bom te ver de novo' : 'Você está como visitante'; $('[data-acct-cta]').textContent = u ? 'Ver sua conta' : 'Entrar ou criar conta';
}

/* ---------- Cliques ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act], [data-add], [data-wish], [data-step], [data-rm]');
  if (!e.target.closest('.acct')) toggleAcct(false);
  if (!t) return;
  const d = t.dataset;
  if (d.act === 'account') return toggleAcct(acctMenu.hidden);
  if (d.act) { toggleAcct(false); open(d.act); if (d.act === 'search') $('#search input').focus(); return; }
  if (d.add) { const stay = t.closest('.card, #cart, #wish'); if (add(d.add, 1, t) && !stay) setTimeout(() => open('cart'), calm ? 0 : 750); return; }
  if (d.wish) { const id = d.wish, had = wish.includes(id); wish = had ? wish.filter(x => x !== id) : [...wish, id]; db.set('wish', wish); renderWish(); if (!t.closest('#wish')) { toast(had ? 'Saiu dos favoritos.' : 'Guardado nos favoritos ★'); if (!had && !calm) { t.dataset.pop = ''; setTimeout(() => delete t.dataset.pop, 500); } } return; }
  if (d.step) { const id = t.closest('[data-id]').dataset.id, q = qtyOf(id) + +d.step; return q ? setQty(id, q) : t.closest('[data-line]') ? dropLine(t) : setQty(id, 0); }
  if (d.rm) dropLine(t);
});
function dropLine(t) {
  const li = t.closest('[data-line]'), id = li.dataset.line, next = li.nextElementSibling ?? li.previousElementSibling, box = li.closest('dialog, main');
  li.classList.add('is-out'); setTimeout(() => { removeItem(id); ($('button', next ?? box) ?? box)?.focus({ preventScroll: true }); }, calm ? 0 : 220);
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !acctMenu.hidden) { toggleAcct(false); acctBtn.focus(); }
  if (e.key === '/' && !e.target.closest('input, textarea, select') && !$('dialog[open]')) { e.preventDefault(); const q = $('#q'); q ? q.focus() : (open('search'), $('#search input').focus()); }
});
$('#search input').addEventListener('input', e => {
  const q = e.target.value.trim(), r = q ? filterProducts(products, { q }).slice(0, 5) : [];
  $('[data-search-res]').innerHTML = !q ? '' : r.length ? r.map(p => `<a href="${url(p)}"><img src="${photo(p)}" alt="" width="52" height="52"><span>${esc(p.nome)}</span><b>${money(p.preco)}</b></a>`).join('') : '<p>Nada por aqui. Tente "corda" ou "cama".</p>';
});
document.addEventListener('cart', renderCart);
addEventListener('storage', e => { if (e.key === 'cp:cart') { cart = cleanCart(db.get('cart', []), products); document.dispatchEvent(new Event('cart')); } if (e.key === 'cp:wish') { wish = cleanWish(db.get('wish', [])); renderWish(); } if (e.key === 'cp:user') renderUser(); });
// Voltar pelo navegador pode trazer uma página congelada: relê tudo.
addEventListener('pageshow', e => { if (e.persisted) { cart = cleanCart(db.get('cart', []), products); wish = cleanWish(db.get('wish', [])); document.dispatchEvent(new Event('cart')); renderWish(); renderUser(); } });

/* ---------- Rolagem suave, cabeçalho e entradas ---------- */
export let lenis = null;
if (!calm && window.Lenis && matchMedia('(pointer: fine)').matches) {
  lenis = new window.Lenis({ anchors: { offset: -90 }, lerp: .12 });
  if (window.gsap && window.ScrollTrigger) { lenis.on('scroll', window.ScrollTrigger.update); window.gsap.ticker.add(t => lenis.raf(t * 1000)); window.gsap.ticker.lagSmoothing(0); }
  else { const f = t => { lenis.raf(t); requestAnimationFrame(f); }; requestAnimationFrame(f); }
}
if (!CSS.supports('animation-timeline: scroll()')) addEventListener('scroll', () => { $('.progress').style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight || 1)})`; }, { passive: true });

const io = new IntersectionObserver(es => { let i = 0; es.forEach(e => { if (e.isIntersecting) { e.target.style.setProperty('--d', `${Math.min(i++, 5) * .07}s`); e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8%' });
$$('[data-reveal], .ul').forEach(e => io.observe(e));


/** Validação acessível: erro ao sair do campo e correção ao vivo. */
export function bindForm(form, rules) {
  const check = n => { const i = form.elements[n]; if (!i || i.closest('[hidden]')) return ''; const m = rules[n](i.value); i.setAttribute('aria-invalid', !!m); i.closest('.f')?.classList.toggle('is-ok', !m && !!i.value.trim()); document.getElementById(i.id + '-e').textContent = m; return m; };
  for (const n in rules) { const i = form.elements[n]; i.required = true; i.addEventListener('blur', () => i.value && check(n)); i.addEventListener('input', () => i.getAttribute('aria-invalid') === 'true' && check(n)); }
  return () => { const bad = Object.keys(rules).filter(n => check(n)); if (bad[0]) form.elements[bad[0]].focus(); return !bad.length; };
}
/** Envia ao endpoint do cliente, se houver. Em demonstração, apenas simula. */
export async function send(kind, data) {
  if (!site.formEndpoint) { if (!site.demo) throw new Error('Sem formEndpoint configurado'); return new Promise(r => setTimeout(r, 500)); }
  const r = await fetch(site.formEndpoint, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ tipo: kind, ...data }) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
}
renderCart(); renderWish(); renderUser();

// A foto clicada na loja se transforma na foto da página do produto.
document.addEventListener('click', e => {
  const c = e.target.closest('.card'); if (!c || !e.target.closest('a[href*="loja/"]')) return;
  document.querySelectorAll('.card img').forEach(i => { i.style.viewTransitionName = ''; });
  const i = c.querySelector('img'); if (i) i.style.viewTransitionName = 'product-image';
});

// Com o teclado aberto, a barra de contato sai da frente do campo.
const digita = e => e.target.matches?.('input:not([type=radio], [type=checkbox]), textarea, select');
// Ela só volta depois que o dedo sai da tela: se voltasse no meio do toque, cobriria o botão "enviar".
let dedo = false, volta;
const barraVolta = () => { clearTimeout(volta); volta = setTimeout(() => { if (!dedo && !digita({ target: document.activeElement })) document.body.classList.remove('digitando'); }, 400); };
document.addEventListener('focusin', e => digita(e) ? document.body.classList.add('digitando') : barraVolta());
document.addEventListener('focusout', barraVolta);
document.addEventListener('pointerdown', () => { dedo = true; }, true);
for (const f of ['pointerup', 'pointercancel']) document.addEventListener(f, () => { dedo = false; barraVolta(); }, true);
