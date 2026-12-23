import { $, $$, root, site, bindForm, send, getUser, calm, pawSvg, abrirZap } from './core.js?v=4ccb6198';
import { isOpen, validators as V } from './logic.js?v=4ccb6198';
const st = $('[data-status]'), h = site.horario, tick = () => { const on = isOpen(h); st.classList.toggle('on', on); $('span', st).textContent = on ? `aberto agora · fechamos às ${h.fecha}h` : `fechado agora · ${h.texto.toLowerCase()}`; }; tick(); setInterval(tick, 60000);

const form = $('[data-form=contact]'), body = $('[data-form-body]'), sent = $('[data-sent]'), msg = form.mensagem, ph = { geral: 'Conta pra gente…', banho: 'Nome e porte do bicho, e o melhor dia.', consulta: 'O que o bicho está sentindo? Desde quando?', pedido: 'O que aconteceu com o pedido?', produto: 'Qual produto procura? Para qual bicho?' };
const valid = bindForm(form, { nome: V.nome, pedido: V.pedido, mensagem: V.mensagem });
const topic = () => { const v = form.assunto.value; $$('[data-topic]').forEach(t => { t.hidden = t.dataset.topic !== v; }); msg.placeholder = ph[v]; }; form.addEventListener('change', e => e.target.name === 'assunto' && topic()); topic();
const count = () => { $('[data-chars]').textContent = msg.value.length; $('.count').hidden = msg.value.length < 450; }; msg.addEventListener('input', count);
const u = getUser(); if (u) form.nome.value = u.nome;
form.addEventListener('submit', async e => {
  e.preventDefault(); const err = $('[data-form-err]'); err.textContent = ''; if (!valid()) return; const b = $('[type=submit]', form); b.setAttribute('aria-disabled', 'true');
  try { const t = $('[name=assunto]:checked', form).nextElementSibling.textContent, p = form.assunto.value === 'pedido' && form.pedido.value.trim() ? `\nPedido: ${form.pedido.value.trim()}` : ''; const feito = abrirZap('loja', `Olá, ${site.marca}! Sou ${form.nome.value.trim()}.\nAssunto: ${t}${p}\n\n${msg.value.trim()}`); body.hidden = true; $('p', sent).textContent = `Valeu, ${form.nome.value.split(' ')[0]}! ${feito === 'aberto' ? 'A mensagem abriu no WhatsApp: é só tocar em enviar.' : 'Demonstração: nada foi enviado à loja.'}`; sent.hidden = false; sent.focus(); }
  catch { err.textContent = 'Não conseguimos enviar agora. Sua mensagem continua aqui, tente de novo.'; } finally { b.removeAttribute('aria-disabled'); }
});
$('[data-again]').addEventListener('click', () => { form.reset(); topic(); count(); sent.hidden = true; body.hidden = false; form.nome.focus(); });

/* Mapa: a biblioteca só é baixada quando a seção se aproxima */
const box = $('[data-map]'), note = $('[data-map-msg]'), spots = $$('[data-spot]'), at = b => [+b.dataset.lng, +b.dataset.lat]; let map, pops = [];
const lib = () => new Promise((ok, no) => { document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `${root}assets/lib/maplibre-gl.css` })); document.head.append(Object.assign(document.createElement('script'), { src: `${root}assets/lib/maplibre-gl.js`, onload: ok, onerror: no })); });
const fail = () => { note.textContent = 'O mapa não abriu, mas o botão "como chegar" funciona.'; note.hidden = false; };
function paint(m) { // Recolore o estilo pronto com as cores da marca
  for (const l of m.getStyle().layers) { const id = l.id, set = (k, v) => { try { m.setPaintProperty(id, k, v); } catch { /* camada sem essa propriedade */ } };
    if (l.type === 'background') set('background-color', '#f6efdf'); else if (/water/.test(id)) set(l.type === 'line' ? 'line-color' : 'fill-color', '#b9cdfb'); else if (/park|wood|grass|landcover/.test(id) && l.type === 'fill') { set('fill-color', '#cdeabb'); } else if (l.type === 'fill' && /building/.test(id)) set('fill-color', '#e1ead8'); else if (l.type === 'line' && /highway|road|bridge|tunnel|street/.test(id)) set('line-color', '#fff'); }
}
async function start() {
  try {
    await lib(); const g = window.maplibregl, el = document.createElement('div'); box.append(el);
    map = new g.Map({ container: el, style: 'https://tiles.openfreemap.org/styles/positron', center: at(spots[0]), zoom: 13.4, cooperativeGestures: true, attributionControl: { compact: true }, locale: { 'CooperativeGesturesHandler.WindowsHelpText': 'Use Ctrl + rolagem para dar zoom', 'CooperativeGesturesHandler.MacHelpText': 'Use ⌘ + rolagem para dar zoom', 'CooperativeGesturesHandler.MobileHelpText': 'Use dois dedos para mover o mapa', 'NavigationControl.ZoomIn': 'Aproximar', 'NavigationControl.ZoomOut': 'Afastar' } });
    map.addControl(new g.NavigationControl({ showCompass: false }), 'top-right');
    map.on('load', () => { paint(map); note.hidden = true; }); map.on('error', () => { if (!map.isStyleLoaded()) fail(); });
    spots.forEach((s, i) => { const p = document.createElement('span'); p.className = 'pin' + (i ? '' : ' is-shop'); p.innerHTML = pawSvg(); const pop = new g.Popup({ offset: 24, closeButton: false }).setText($('b', s).textContent); pops.push(pop); new g.Marker({ element: p }).setLngLat(at(s)).setPopup(pop).addTo(map); });
  } catch { fail(); }
}
spots.forEach((s, i) => s.addEventListener('click', () => { spots.forEach(x => x.setAttribute('aria-pressed', x === s)); if (!map) return; map[calm ? 'jumpTo' : 'flyTo']({ center: at(s), zoom: i ? 15 : 14.5 }); pops.forEach(p => p.remove()); pops[i].setLngLat(at(s)).addTo(map); }));
new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '300px' }).observe(box);
