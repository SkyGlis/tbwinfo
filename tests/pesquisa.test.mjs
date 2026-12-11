import test from 'node:test';
import assert from 'node:assert/strict';
import { norm, pontuar, realce, procurar, distancia } from '../js/pesquisa.js';

test('sem acentos nem maiúsculas', () => {
  assert.equal(norm('Carvão'), 'carvao');
  assert.ok(pontuar('Carvão', 'CARVAO') === 100);
  assert.ok(pontuar('Serração', 'serra') >= 90);
});

test('partes de palavras', () => {
  assert.ok(pontuar('Chapa de Cobre', 'cobre') >= 80);
  assert.ok(pontuar('Blueprint AK-47', 'ak') >= 80);
  assert.ok(pontuar('Embalagem de Cocaína', 'emb coca') > 0);
  assert.equal(pontuar('Mola', 'xyz'), 0);
});

test('pequenos erros de escrita', () => {
  assert.equal(distancia('scarp', 'scrap'), 1);
  assert.ok(pontuar('Scrap Metal', 'scarp') > 0);
  assert.ok(pontuar('Gatilho', 'gatilio') > 0);
  assert.ok(pontuar('Silenciador', 'silenciadro') > 0);
  assert.equal(pontuar('Cano', 'cao'), 0); // palavras curtas não aceitam erros
});

test('realce dos termos encontrados, com acentos', () => {
  assert.equal(realce('Carvão', 'carva'), '<mark>Carvã</mark>o');
  assert.equal(realce('Chapa de Cobre', 'cobre'), 'Chapa de <mark>Cobre</mark>');
  assert.equal(realce('<b>', 'b'), '&lt;<mark>b</mark>&gt;');
});

test('resultados por relevância', () => {
  const indice = [
    { tipo: 'item', nome: 'Chapa de Cobre' },
    { tipo: 'item', nome: 'Cobre' },
    { tipo: 'estacao', nome: 'Processo de Minérios', textos: ['cobre ferro'] },
  ];
  const r = procurar(indice, 'cobre').map(e => e.nome);
  assert.deepEqual(r, ['Cobre', 'Chapa de Cobre', 'Processo de Minérios']);
  assert.deepEqual(procurar(indice, ''), []);
});
