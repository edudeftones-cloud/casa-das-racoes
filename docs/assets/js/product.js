import { $, $$, root, product, add, open, toast, calm, getCart } from './core.js?v=160fe704';
import { money } from './logic.js?v=160fe704';
const p = product($('[data-product]').dataset.product), out = $('[data-qty]'), addBtn = $('[data-pdp-add]'); let n = 1;
const [minus, plus] = $$('[data-q]');
const draw = () => { out.textContent = n; $('[data-sum]', addBtn).textContent = money(p.preco * n); minus.disabled = n <= 1; plus.disabled = n >= p.estoque; };
[minus, plus].forEach(b => b.addEventListener('click', () => { n = Math.min(p.estoque, Math.max(1, n + +b.dataset.q)); draw(); }));
addBtn.addEventListener('click', () => { if (add(p.id, n, addBtn)) setTimeout(() => open('cart'), calm ? 0 : 750); n = 1; draw(); });
$('[data-pdp-now]').addEventListener('click', () => { if (!getCart().some(l => l.id === p.id)) add(p.id, n); location.href = `${root}carrinho/`; });
const main = $('.pdp__main > img');
const bar = $('[data-buybar]');
// A margem enorme embaixo faz "fora da tela" significar só "já passou do botão".
new IntersectionObserver(([e]) => { const on = !e.isIntersecting; bar.classList.toggle('on', on); bar.inert = !on; }, { rootMargin: '0px 0px 99999px' }).observe($('.pdp__buy'));
draw();
