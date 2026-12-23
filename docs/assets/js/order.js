import { $, site, root, db, product, photo, ICON } from './core.js?v=0ca1f1ba';
import { money, orderText, esc } from './logic.js?v=0ca1f1ba';
import { linkContato } from './contato.js?v=0ca1f1ba';
const o = db.get('last', null), box = $('[data-order]');
if (o && Array.isArray(o.itens)) {
  const who = esc(String(o.nome).trim().split(/\s+/)[0]), texto = orderText(o, site.marca), l = linkContato(site, 'pedido', 'whatsapp', texto), zap = l ? `target="_blank" rel="noopener" href="${esc(l)}"` : `href="${root}emergencia/" data-demo="whatsapp" data-msg="${esc(texto)}"`;
  const next = [['a loja confirma', 'a gente responde no WhatsApp com estoque, valor final e forma de pagamento.'], o.retirada ? ['a gente avisa', 'mandamos uma mensagem assim que estiver pronto para retirar.'] : ['saiu para entrega', 'você recebe uma mensagem quando o pedido sair daqui.'], ['bicho feliz', o.retirada ? 'é só passar na Av. do Comércio, 613.' : 'a entrega é combinada com você pelo WhatsApp.']];
  const row = (a, b, c = '') => `<div${c}><dt>${a}</dt><dd>${b}</dd></div>`;
  const item = i => { const p = product(i.id); return `<li>${p ? `<img src="${photo(p)}" alt="" width="56" height="56">` : ''}<div><b>${esc(i.nome)}</b><small>${i.qty | 0} × ${money(i.preco)}</small></div><strong>${money(i.preco * i.qty)}</strong></li>`; };
  box.innerHTML = `<div class="receipt">${box.dataset.steps}
<header class="receipt__h"><span class="receipt__ok" aria-hidden="true">${ICON.check}</span><h1 tabindex="-1">Valeu, ${who}!</h1><p>${l ? `Seu pedido foi aberto no WhatsApp da loja. Se a conversa não abriu, use o botão abaixo. Vamos falar com você no ${esc(o.telefone)}.` : 'Demonstração: nada foi enviado à loja. Veja abaixo a mensagem que chegaria no WhatsApp.'}</p><div class="receipt__id"><span>pedido</span><code>${esc(o.numero)}</code><button type="button" data-copy>copiar</button><span class="sr" role="status" data-copied></span></div></header>
<div class="receipt__g"><section class="ocard"><h2>o que você pediu</h2><ul class="olines">${o.itens.map(item).join('')}</ul><dl>${row('Subtotal', money(o.subtotal ?? o.total - (o.frete || 0)))}${row('Frete', o.frete ? money(o.frete) : 'Grátis')}${row('Total', money(o.total), ' class="tot"')}</dl><p class="ocard__pay">pagamento: ${esc(o.pagamento)}${site.demo ? ' (demonstração: nada foi cobrado)' : ''}</p></section>
<div><section class="ocard"><h2>${ICON.truck}${o.retirada ? 'Retirada na loja' : 'entrega combinada pelo WhatsApp'}</h2><address>${esc(o.nome)}<br>${o.retirada ? `${esc(site.endereco.rua)}, ${esc(site.endereco.bairro)}<br>${esc(site.horario.texto)}` : `${esc(o.endereco)}<br>${esc(o.cidade)}, CEP ${esc(o.cep)}`}</address></section>
<section class="ocard"><h2>o que acontece agora</h2><ol>${next.map(([t, d]) => `<li><b>${t}</b><p>${d}</p></li>`).join('')}</ol></section></div></div>
<div class="receipt__a"><a class="btn btn--zap" ${zap}><span>${l ? 'abrir o pedido no WhatsApp' : 'ver a mensagem do pedido'}</span></a><a class="ulink" href="${root}loja/">continuar comprando</a>${site.demo ? '<small class="demo">Loja de demonstração: nenhum pagamento foi cobrado e nada será enviado.</small>' : ''}</div></div>`;
  const copy = $('[data-copy]'); copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(o.numero); copy.textContent = 'copiado ✓'; $('[data-copied]').textContent = 'Número do pedido copiado'; } catch { getSelection().selectAllChildren($('.receipt__id code')); return; }
    setTimeout(() => { copy.textContent = 'copiar'; }, 2000);
  });
  if (db.get('fresh', '') === o.numero) { db.del('fresh'); $('.receipt h1').focus({ preventScroll: true }); }
}
