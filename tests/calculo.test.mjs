// Correr com: node --test tests
import test from 'node:test';
import assert from 'node:assert/strict';
import { criarMotor } from '../js/calculo.js';

globalThis.window = globalThis;
await import('../dados.js');
const m = criarMotor(globalThis.CRAFTS);
const obj = mapa => Object.fromEntries(mapa);
const pedir = o => new Map(Object.entries(o));

test('receita simples com lotes: 1 Chapa de Cobre', () => {
  const r = m.planear(pedir({ 'Chapa de Cobre': 1 }));
  // 3 Cobre -> 1 craft de Cobre (lote de 8) -> 4 Carvão -> 1 craft (lote de 20) -> 2 Madeira
  assert.deepEqual(obj(r.passos), { 'Carvão': 1, 'Cobre': 1, 'Chapa de Cobre': 1 });
  assert.deepEqual(obj(r.base), { 'Madeira': 2, 'Pedra': 4 });
  assert.equal(r.sobras.get('Cobre'), 5);
  assert.equal(r.sobras.get('Carvão'), 16);
});

test('intermédios partilhados somam-se antes de decidir os crafts', () => {
  // Cobre e Ferro pedem 4 Carvão cada: 8 cabem num só lote de 20.
  const r = m.planear(pedir({ 'Cobre': 8, 'Ferro': 8 }));
  assert.equal(r.passos.get('Carvão'), 1);
  assert.deepEqual(obj(r.base), { 'Madeira': 2, 'Pedra': 8 });
});

test('vários níveis: 1 Pistola até às matérias-primas', () => {
  const r = m.planear(pedir({ 'Pistola': 1 }));
  // 4 de cada peça -> 60 chapas de cada -> 180 Cobre/Ferro -> 23 crafts cada -> 184 Carvão -> 10 crafts.
  // Blueprint: 10 Folhas -> 30 Tábuas -> 210 Madeira. Madeira total = 20 + 210.
  assert.deepEqual(obj(r.base), { 'Madeira': 230, 'Pedra': 184, 'Scrap Metal': 32 });
  assert.equal(r.passos.get('Cobre'), 23);
  assert.equal(r.passos.get('Ferro'), 23);
  assert.equal(r.passos.get('Carvão'), 10);
  assert.equal(r.passos.get('Tabua'), 30);
  // Ordem de fazer: ingredientes antes dos produtos.
  const ordem = [...r.passos.keys()];
  assert.ok(ordem.indexOf('Carvão') < ordem.indexOf('Cobre'));
  assert.ok(ordem.indexOf('Chapa de Cobre') < ordem.indexOf('Mola'));
  assert.equal(ordem.at(-1), 'Pistola');
});

test('vários itens no mesmo plano juntam-se', () => {
  const r = m.planear(pedir({ 'Mola': 1, 'Pistola': 1 }));
  assert.equal(r.procura.get('Mola'), 5);
  assert.equal(r.passos.get('Mola'), 5);
});

test('o que tens gasta-se primeiro, incluindo intermédios', () => {
  const pecas = { 'Mola': 40, 'Gatilho': 40, 'Cano': 40, 'Corpo de arma': 40 };
  const r = m.planear(pedir(pecas), { 'Chapa de Cobre': 600, 'Chapa de Ferro': 600 });
  assert.deepEqual(obj(r.base), { 'Scrap Metal': 320 });
  assert.equal(r.passos.has('Chapa de Cobre'), false);
  assert.equal(r.usados.get('Chapa de Cobre'), 600);
});

test('materiais diretos não descem na cadeia', () => {
  const d = m.diretos(pedir({ 'Mola': 10 }));
  assert.deepEqual(obj(d), { 'Chapa de Cobre': 30, 'Scrap Metal': 20, 'Chapa de Ferro': 30 });
  // Lotes: 25 Carvão = 2 crafts de Carvão = 4 Madeira.
  assert.deepEqual(obj(m.diretos(pedir({ 'Carvão': 25 }))), { 'Madeira': 4 });
});

test('MAX com 600 e 500 chapas de cada para as 4 peças', () => {
  const pecas = pedir({ 'Mola': 1, 'Gatilho': 1, 'Cano': 1, 'Corpo de arma': 1 });
  assert.deepEqual(obj(m.maximo(pecas, { 'Chapa de Cobre': 600, 'Chapa de Ferro': 600 })),
    { 'Mola': 40, 'Gatilho': 40, 'Cano': 40, 'Corpo de arma': 40 });
  assert.equal(m.maximo(pecas, { 'Chapa de Cobre': 500, 'Chapa de Ferro': 500 }).get('Mola'), 33);
  // Nada escrito em "tenho" -> sem limite.
  assert.equal(m.maximo(pecas, {}), null);
});

test('MAX mantém a proporção entre itens', () => {
  const r = m.maximo(pedir({ 'Mola': 2, 'Cano': 4 }), { 'Chapa de Ferro': 150 });
  // 1 Mola + 2 Cano gastam 3 + 12 = 15 Chapas de Ferro -> 10 conjuntos.
  assert.deepEqual(obj(r), { 'Mola': 10, 'Cano': 20 });
});

test('valores inválidos não geram NaN nem negativos', () => {
  const r = m.planear(pedir({ 'Mola': -3, 'Cano': 'abc', 'Gatilho': 2.7 }), { 'Scrap Metal': -10 });
  assert.equal(r.passos.get('Gatilho'), 2);
  assert.equal(r.passos.has('Mola'), false);
  for (const v of [...r.base.values(), ...r.passos.values()]) assert.ok(Number.isInteger(v) && v > 0);
  assert.equal(m.tempoTotal(new Map([['Colete', 3]])), 0); // receita sem tempo
});

test('ciclos entre receitas terminam', () => {
  const c = criarMotor([
    { produto: 'A', qtd: 1, ingredientes: { 'B': 2 } },
    { produto: 'B', qtd: 1, ingredientes: { 'A': 1, 'C': 1 } },
  ]);
  const r = c.planear(pedir({ 'A': 1 }));
  assert.ok(r.base.size > 0);
  assert.ok(c.arvore('A', 1).filhos.length === 1);
});

test('árvore de dependências com lotes', () => {
  const t = m.arvore('Chapa de Cobre', 2);
  assert.equal(t.crafts, 2);
  const cobre = t.filhos[0];
  assert.equal(cobre.item, 'Cobre');
  assert.equal(cobre.n, 6);
  assert.equal(cobre.crafts, 1);
});

test('Dinheiro é matéria-prima: comprar Barris não puxa a venda de petróleo', () => {
  const r = m.planear(new Map([['Barril de Petróleo', 2]]));
  assert.deepEqual([...r.base], [['Dinheiro', 700]]);
  assert.equal(m.receitaDe('Lockpick').local, 'craft-geral');
});
