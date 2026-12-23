import { $, site, db, getUser, renderUser, bindForm, toast } from './core.js?v=160fe704';
import { money, orderText, esc, validators as V } from './logic.js?v=160fe704';
import { linkContato } from './contato.js?v=160fe704';
const falar = o => { const x = orderText(o, site.marca), l = linkContato(site, 'pedido', 'whatsapp', x); return l ? `target="_blank" rel="noopener" href="${esc(l)}"` : `href="../emergencia/" data-demo="whatsapp" data-msg="${esc(x)}"`; };
const form = $('[data-login]'), box = $('[data-logged]'), empty = $('[data-orders]').innerHTML;
function draw() {
  const u = getUser(), orders = [].concat(db.get('orders', [])).filter(o => o && Array.isArray(o.itens));
  form.hidden = !!u; box.hidden = !u; $('[data-ac-h]').textContent = u ? `oi, ${u.nome.split(' ')[0].toLowerCase()}.` : 'boas-vindas';
  if (u) { $('[data-ac-name]').textContent = u.nome; $('[data-ac-mail]').textContent = u.email; }
  $('[data-orders]').innerHTML = orders.length ? orders.map(o => `<details class="ord"><summary>${esc(o.numero)}<span>${new Date(o.data).toLocaleDateString('pt-BR')}</span>${money(o.total)}</summary><ul>${o.itens.map(i => `<li>${i.qty | 0}x ${esc(i.nome)}</li>`).join('')}</ul><a class="btn btn--line btn--sm" ${falar(o)}><span>falar sobre este pedido</span></a></details>`).join('') : empty;
}
const valid = bindForm(form, { nome: V.nome, email: V.email });
form.addEventListener('submit', e => { e.preventDefault(); if (!valid()) return; if (!db.set('user', { nome: form.nome.value.trim(), email: form.email.value.trim() })) return toast('Seu navegador bloqueou o armazenamento.'); renderUser(); draw(); $('[data-ac-name]').focus(); });
$('[data-logout]').addEventListener('click', () => { ['user', 'orders', 'last', 'fresh'].forEach(db.del); form.reset(); renderUser(); draw(); form.nome.focus(); toast('Dados apagados deste navegador.'); });
draw();
