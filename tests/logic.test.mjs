import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import * as L from '../src/js/logic.js';
const P = [{ id: 'a', nome: 'Ração Boa', cat: 'x', preco: 10000, estoque: 3, desc: '' }, { id: 'b', nome: 'bola', cat: 'y', preco: 2990, estoque: 20, desc: '' }];
const E = { frete: 1990, gratisAcimaDe: 19900 };
test('dinheiro em centavos', () => { assert.equal(L.money(2990), 'R$ 29,90'); assert.equal(L.money(123456), 'R$ 1.234,56'); });
test('carrinho corrompido é limpo e respeita estoque', () => {
  assert.deepEqual(L.cleanCart([{ id: 'a', qty: 9 }, { id: 'zz', qty: 1 }, { id: 'b', qty: -2 }, null, { id: 'a', qty: 1 }], P), [{ id: 'a', qty: 3 }]);
  assert.deepEqual(L.cleanCart('lixo', P), []);
});
test('frete: cobra, libera no limite exato e na retirada', () => {
  assert.equal(L.totals([{ id: 'b', qty: 1 }], P, E).total, 4980);
  assert.equal(L.totals([{ id: 'a', qty: 2 }], P, E).frete, 0);
  assert.equal(L.totals([{ id: 'a', qty: 1 }], [{ ...P[0], preco: 19900 }], E).frete, 0);
  assert.equal(L.totals([{ id: 'b', qty: 1 }], P, E, true).frete, 0);
  assert.equal(L.totals([], P, E).total, 0);
});
test('busca ignora acento e ordena', () => {
  assert.equal(L.filterProducts(P, { q: 'racao' })[0].id, 'a');
  assert.equal(L.filterProducts(P, { sort: 'menor' })[0].id, 'b');
  assert.equal(L.filterProducts(P, { q: 'gato' }).length, 0);
  assert.equal(L.filterProducts([{ id: 'c', nome: 'cesto', cat: 'x', desc: 'decoração' }], { q: 'racao' }).length, 0);
});
test('validação e máscaras', () => {
  assert.equal(L.validators.email('a@b.co'), ''); assert.ok(L.validators.email('a@b'));
  assert.equal(L.maskCep('05435000'), '05435-000'); assert.equal(L.maskPhone('11987654321'), '(11) 98765-4321'); assert.equal(L.maskPhone('1133334444'), '(11) 3333-4444');
});
test('horário usa o fuso da loja', () => {
  const h = { fuso: 'America/Sao_Paulo', dias: [1, 2, 3, 4, 5, 6], abre: 9, fecha: 19 };
  assert.equal(L.isOpen(h, new Date('2026-12-21T12:00:00Z')), true);
  assert.equal(L.isOpen(h, new Date('2026-12-21T11:59:00Z')), false);
  assert.equal(L.isOpen(h, new Date('2026-12-21T22:00:00Z')), false);
  assert.equal(L.isOpen(h, new Date('2026-12-20T15:00:00Z')), false);
});
test('texto é escapado', () => assert.equal(L.esc('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;'));
test('catálogo: ids únicos, fotos e categorias existem', () => {
  const p = JSON.parse(fs.readFileSync('src/data/products.json')), i = JSON.parse(fs.readFileSync('src/data/images.json')), c = JSON.parse(fs.readFileSync('src/data/categories.json'));
  assert.equal(new Set(p.map(x => x.id)).size, 18);
  for (const x of p) { assert.ok(c.some(k => k.id === x.cat), x.id); for (const f of x.fotos) assert.ok(i[f], f); assert.ok(Number.isInteger(x.preco)); }
});
test('prazo de entrega pula o fim de semana', () => {
  assert.equal(L.workdays(new Date(2026, 11, 18), 2).getDate(), 22); // sexta, dia 18 → terça, dia 22
  assert.match(L.deliveryWindow(new Date(2026, 11, 21)), /^qua 23 dez e sex 25 dez$/);
});

test('agendaText monta a mensagem do agendamento', async () => {
  const { agendaText } = await import('../src/js/logic.js');
  const t = agendaText({ servico: 'Banho e tosa', pet: 'Thor', especie: 'Cachorro', porte: 'Médio', dia: '2026-12-26', periodo: 'manhã', busca: true, tutor: 'Maria' }, 'Casa das Rações');
  assert.match(t, /^Olá, Casa das Rações!/);
  assert.match(t, /Serviço: Banho e tosa/);
  assert.match(t, /Bicho: Thor \(cachorro, porte médio\)/);
  assert.match(t, /Dia: sábado, 26\/12, de manhã/);
  assert.match(t, /Quero que busquem em casa/);
  assert.doesNotMatch(agendaText({ servico: 'Consulta', pet: 'Mia', especie: 'Gato', porte: 'Pequeno', dia: '2026-12-28', periodo: 'tarde', busca: false, tutor: 'Ana' }, 'X'), /busquem/);
});
test('banho não é pedido no dia em que a loja fecha', () => {
  const h = { dias: [1, 2, 3, 4, 5, 6] };
  assert.equal(L.avisoDia('Banho e tosa', '2026-12-27', h), 'Aos domingos a loja fecha. Escolha outro dia para o banho.');
  assert.equal(L.avisoDia('Banho e tosa', '2026-12-28', h), ''); assert.equal(L.avisoDia('Consulta', '2026-12-27', h), ''); assert.equal(L.avisoDia('Banho e tosa', '', h), '');
});
