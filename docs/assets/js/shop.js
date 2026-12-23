// Loja: categoria, busca e ordem ficam na URL, então o link pode ser compartilhado.
import { $, $$, products, add, open, calm } from './core.js?v=160fe704';
import { filterProducts } from './logic.js?v=160fe704';
const grid = $('[data-grid]'), q = $('#q'), sort = $('#sort'), tiles = $$('[data-cat]'), all = [...grid.children], cards = new Map($$('.card').map(c => [c.dataset.id, c]));
// Moldura que desliza até a categoria escolhida
const ring = document.createElement('i'); ring.className = 'tiles__ring'; $('.tiles').prepend(ring);
const frame = () => { const t = tiles.find(x => x.dataset.cat === state.cat); if (t) Object.assign(ring.style, { width: t.offsetWidth + 'px', height: t.offsetHeight + 'px', transform: `translate(${t.offsetLeft}px, ${t.offsetTop}px)` }); };
const p = new URLSearchParams(location.search), valid = tiles.map(t => t.dataset.cat);
const state = { q: p.get('q') ?? '', cat: valid.includes(p.get('categoria')) ? p.get('categoria') : '', sort: [...sort.options].some(o => o.value === p.get('ordem')) ? p.get('ordem') : 'destaques' };
q.value = state.q; sort.value = state.sort;

function render() {
  const list = filterProducts([...products], state), plain = !state.q.trim() && !state.cat && state.sort === 'destaques';
  grid.replaceChildren(...(plain ? all : list.map(x => cards.get(x.id))));
  $('[data-count]').textContent = `${list.length} ${list.length === 1 ? 'produto' : 'produtos'}`; $('[data-empty]').hidden = !!list.length; grid.hidden = !list.length;
  tiles.forEach(t => t.setAttribute('aria-pressed', t.dataset.cat === state.cat)); frame();
}
// Cards deslizam até a nova posição (FLIP), sem biblioteca.
function update() {
  const was = new Map([...grid.children].map(c => [c, c.getBoundingClientRect()])); render();
  const u = new URLSearchParams(); if (state.cat) u.set('categoria', state.cat); if (state.q.trim()) u.set('q', state.q.trim()); if (state.sort !== 'destaques') u.set('ordem', state.sort);
  history.replaceState(null, '', location.pathname + (u.size ? '?' + u : ''));
  if (calm) return;
  for (const c of grid.children) { const a = was.get(c), b = c.getBoundingClientRect(); if (b.top > innerHeight * 1.5) continue; c.animate(a ? { transform: [`translate(${a.left - b.left}px, ${a.top - b.top}px)`, 'none'] } : { opacity: [0, 1], transform: ['scale(.92)', 'none'] }, { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); }
}
tiles.forEach(t => t.addEventListener('click', () => { state.cat = t.dataset.cat; update(); }));
let timer; q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { state.q = q.value; update(); }, 120); });
sort.addEventListener('change', () => { state.sort = sort.value; update(); });
$('[data-clear]').addEventListener('click', () => { Object.assign(state, { q: '', cat: '' }); q.value = ''; update(); q.focus(); });
$('[data-kit]').addEventListener('click', e => { e.currentTarget.dataset.kit.split(',').forEach(id => add(id)); open('cart'); });
render(); new ResizeObserver(frame).observe($('.tiles'));
