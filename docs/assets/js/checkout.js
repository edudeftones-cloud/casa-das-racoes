import { $, root, site, getCart, cartTotals, clearCart, syncLines, ICON, bindForm, product, getUser, db, send, abrirZap } from './core.js?v=0ca1f1ba';
import { money, validators as V, maskCep, maskPhone, orderText } from './logic.js?v=0ca1f1ba';
import { contato } from './contato.js?v=0ca1f1ba';
const form = $('[data-co-form]'), place = $('[data-place]'), err = $('[data-co-err]'); let sending = false; const bar = $('[data-cobar]');
const pickup = () => form.modo.value === 'retirada';
function draw() {
  if (sending) return;
  const c = getCart(), t = cartTotals(pickup()), n = c.reduce((s, l) => s + l.qty, 0);
  $('[data-co-empty]').hidden = !!n; $('[data-co-full]').hidden = !n; if (!n) return;
  syncLines($('[data-co-lines]'), true); $('[data-co-count]').textContent = `${n} ${n > 1 ? 'itens' : 'item'}`;
  const free = pickup() || !t.falta, ship = $('[data-ship]'); ship.classList.toggle('is-free', free); ship.innerHTML = `${ICON.truck}<span>${pickup() ? 'Retirada na loja: grátis' : free ? 'Você ganhou frete grátis!' : `Faltam ${money(t.falta)} para o frete grátis`}</span>`; $('[data-sub]').textContent = money(t.subtotal); $('[data-frete]').textContent = t.frete ? money(t.frete) : 'Grátis'; $('[data-total]').textContent = money(t.total);
  $('span', place).textContent = `enviar pelo WhatsApp · ${money(t.total)}`; $('[data-bar-total]').textContent = money(t.total);
}
document.addEventListener('cart', draw);
form.addEventListener('change', e => { if (e.target.name === 'modo') { $('[data-addr]').hidden = pickup(); draw(); } });
form.cep.addEventListener('input', () => { form.cep.value = maskCep(form.cep.value); }); form.telefone.addEventListener('input', () => { form.telefone.value = maskPhone(form.telefone.value); });
const valid = bindForm(form, { nome: V.nome, telefone: V.telefone, endereco: V.endereco, cidade: V.cidade, cep: V.cep });
const u = getUser(); if (u) for (const k of ['nome', 'telefone', 'endereco', 'cidade', 'cep']) if (u[k]) form[k].value = u[k];

form.addEventListener('submit', async e => {
  e.preventDefault(); err.textContent = ''; if (sending || !getCart().length) return; if (!valid()) { err.textContent = 'Confira os campos marcados.'; return; }
  const t = cartTotals(pickup()), v = k => form[k].value.trim();
  const order = { numero: 'CR-' + Date.now().toString().slice(-8), data: new Date().toISOString(), itens: getCart().map(l => ({ id: l.id, qty: l.qty, nome: product(l.id).nome, preco: product(l.id).preco })), subtotal: t.subtotal, frete: t.frete, total: t.total, retirada: pickup(), pagamento: $('[name=pagamento]:checked', form).dataset.label, nome: v('nome'), telefone: v('telefone'), ...(pickup() ? {} : { endereco: v('endereco'), cidade: v('cidade'), cep: v('cep') }) };
  // Abre o WhatsApp já no clique (fora do await), para o navegador não bloquear a nova aba. Pedido de exemplo não sai daqui.
  const ativo = contato(site, 'pedido').ativo; if (ativo) abrirZap('pedido', orderText(order, site.marca));
  sending = true; place.setAttribute('aria-disabled', 'true'); bar.classList.remove('on'); $('span', place).textContent = 'enviando…';
  try {
    if (site.formEndpoint || site.demo) await send('pedido', order);
    else if (!ativo) throw new Error('Confirme o contato ou configure formEndpoint');
    if (!db.set('last', order)) throw new Error('armazenamento');
    db.set('orders', [order, ...[].concat(db.get('orders', []))].slice(0, 30));
    if (getUser()) db.set('user', { ...getUser(), telefone: order.telefone, ...(order.retirada ? {} : { endereco: order.endereco, cidade: order.cidade, cep: order.cep }) });
    $('span', place).textContent = 'pedido enviado ✓'; place.classList.add('is-done'); clearCart(); db.set('fresh', order.numero); setTimeout(() => location.replace(`${root}pedido/`), 500);
  } catch { sending = false; place.removeAttribute('aria-disabled'); draw(); err.textContent = 'Não conseguimos registrar o pedido. Nada foi cobrado. Tente de novo.'; }
});
draw();
// No celular, o total acompanha a rolagem até o botão de verdade aparecer.
new IntersectionObserver(([e]) => { const on = !e.isIntersecting && !sending && !$('[data-co-full]').hidden; bar.classList.toggle('on', on); bar.inert = !on; }).observe(place);
