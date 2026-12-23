import test from 'node:test'; import assert from 'node:assert/strict';
import * as C from '../src/js/contato.js';
const S = (p, l = null, demo = false) => ({ demo, contato: { plantao: p, loja: l } });
test('contato: sem confirmação não há link', () => {
  const s = S({ numero: '556493248797', confirmado: false });
  assert.equal(C.linkContato(s, 'plantao', 'ligar'), null);
  assert.equal(C.linkContato(s, 'loja', 'whatsapp', 'oi'), null);
  assert.equal(C.contato(s, 'plantao').exibir, '(64) 9324-8797');
});
test('contato: confirmado, tudo sai do mesmo número', () => {
  const s = S({ numero: '+55 (64) 99999-0000', confirmado: true });
  assert.equal(C.contato(s, 'plantao').exibir, '(64) 99999-0000');
  assert.equal(C.linkContato(s, 'plantao', 'ligar'), 'tel:+5564999990000');
  assert.equal(C.linkContato(s, 'plantao', 'whatsapp', 'oi é'), 'https://wa.me/5564999990000?text=oi%20%C3%A9');
});
test('contato: emergência e loja separadas', () => {
  const s = S({ numero: '5564999990000', confirmado: true }, { numero: '5564888880000', confirmado: false });
  assert.match(C.linkContato(s, 'plantao', 'ligar'), /999990000/);
  assert.equal(C.linkContato(s, 'loja', 'whatsapp'), null);
});
test('contato: número inválido falha na hora', () => {
  for (const n of ['', '64999990000', '55649']) assert.throws(() => C.contato(S({ numero: n, confirmado: true }), 'plantao'), /número/i);
});
test('contato: pedido com produtos de exemplo não chega à loja', () => {
  const n = { numero: '5564999990000', confirmado: true };
  assert.equal(C.linkContato(S(n, null, true), 'pedido', 'whatsapp', 'x'), null);
  assert.match(C.linkContato(S(n, null, false), 'pedido', 'whatsapp', 'x'), /5564999990000/);
  assert.match(C.linkContato(S(n, null, true), 'loja', 'whatsapp', 'x'), /5564999990000/);
});
