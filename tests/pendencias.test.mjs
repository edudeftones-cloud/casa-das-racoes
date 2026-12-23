import test from 'node:test'; import assert from 'node:assert/strict';
import { marca, checarLancamento } from '../src/templates/pendencias.mjs';
const ok = { numero: '5564999990000', confirmado: true }, S = (demo, confirmado = true) => ({ demo, responsavelTecnico: 'Fulano', contato: { plantao: { ...ok, confirmado }, loja: null } });
const P = [{ id: 'busca', pergunta: 'Busca em casa?', resolvido: false }, { id: 'ano', pergunta: 'Ano?', resolvido: true }];
test('lançamento trava com pendência aberta', () => {
  assert.deepEqual(checarLancamento(S(false), P), ['busca: Busca em casa?']);
  assert.deepEqual(checarLancamento(S(true), P), []);
  assert.deepEqual(checarLancamento(S(false), [P[1]]), []);
});
test('lançamento trava sem contato ou responsável técnico', () => {
  assert.match(checarLancamento(S(false, false), [])[0], /contato/);
  assert.match(checarLancamento({ ...S(false), responsavelTecnico: '' }, [])[0], /responsável técnico/);
});
test('marca: só na demonstração e só enquanto pendente', () => {
  const k = demo => ({ site: { demo }, pendencias: P });
  assert.match(marca(k(true), 'busca'), /a confirmar/); assert.equal(marca(k(true), 'ano'), ''); assert.equal(marca(k(false), 'busca'), '');
  assert.throws(() => marca(k(true), 'nada'), /nada/);
});
