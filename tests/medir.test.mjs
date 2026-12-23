import test from 'node:test'; import assert from 'node:assert/strict';
import { evento, medir } from '../src/js/medir.js';
const dados = { acao: 'ligar', pagina: 'home', lugar: 'topo' }, livre = { demo: false, medicao: 'https://x.test/c' };
test('medição: desligada na demonstração e sem endereço', () => {
  const env = () => assert.fail('enviou'); assert.equal(medir({ ...livre, demo: true }, dados, env), false); assert.equal(medir({ ...livre, medicao: '' }, dados, env), false);
});
test('medição: envia só ação, página e lugar', () => {
  let r; assert.equal(medir(livre, { ...dados, telefone: '64' }, (u, b) => { r = [u, JSON.parse(b)]; return true; }), true); assert.deepEqual(r, ['https://x.test/c', dados]);
});
test('medição: falha do serviço nunca vira erro', () => {
  assert.equal(medir(livre, dados, () => { throw new Error('fora do ar'); }), false); assert.equal(medir(livre, dados, null), false);
});
test('evento: só ações conhecidas, sem a mensagem', () => {
  assert.deepEqual(evento({ dataset: { m: 'whatsapp', lugar: 'barra', msg: 'segredo' } }, 'loja'), { acao: 'whatsapp', pagina: 'loja', lugar: 'barra' });
  assert.equal(evento({ dataset: { m: 'outra' } }, 'loja'), null); assert.equal(evento(null, 'loja'), null);
});
