import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, migrateState, defaultState } from '../src/logic/game.js';
import { BRECHO } from '../src/data/brecho.js';
import { ROUPAS, CALCAS, TENIS, ACESSORIOS, ESTAMPAS } from '../src/ui/pixel.js';

test('brechó: toda peça existe no catálogo do boneco', () => {
  const cat = { roupa: ROUPAS, calca: CALCAS, tenis: TENIS, acess: ACESSORIOS, estampa: ESTAMPAS, hat: ['bone', 'bone_tras', 'bone_aba_reta', 'touca', 'bandana', 'lenco', 'chapeu_palha', 'tiara', 'veu'] };
  for (const c of BRECHO) assert.ok(cat[c.key]?.includes(c.id), `${c.key}:${c.id}`);
});

test('brechó: básico é de graça, compra desconta, fase e grana travam', () => {
  const g = createGame({ ...defaultState(), day: 1, money: 100 });
  assert.equal(g.ownsClothing('roupa', 'camiseta'), true);
  assert.equal(g.ownsClothing('roupa', 'time'), false);
  assert.equal(g.buyClothing('roupa', 'agasalho').ok, false); // fase 2
  assert.equal(g.buyClothing('roupa', 'time').ok, true);
  assert.equal(g.state.money, 20);
  assert.equal(g.ownsClothing('roupa', 'time'), true);
  assert.equal(g.buyClothing('roupa', 'time').ok, false); // já tem
  assert.equal(g.buyClothing('roupa', 'moletom').ok, false); // falta grana
});

test('brechó: save antigo não perde a roupa que já veste', () => {
  const s = migrateState({ ...defaultState(), player: { name: 'Ary', body: 'mina', roupa: 'agasalho', tenis: 'slide', acess: ['oculos', 'relogio'] } });
  assert.equal(s.wardrobe['roupa:agasalho'], true);
  assert.equal(s.wardrobe['tenis:slide'], true);
  assert.equal(s.wardrobe['acess:oculos'], true);
  assert.equal(s.wardrobe['acess:relogio'], undefined);
});

test('trajes: guarda só a roupa, 3 lugares, e sobrevive ao save', () => {
  const g = createGame({ ...defaultState(), day: 1 });
  assert.deepEqual(g.state.trajes, [null, null, null]);
  g.saveTraje(1, { name: 'Ary', body: 'mina', hair: 'longo', roupa: 'regata', shirt: '#c7453b', calca: 'saia', tenis: 'chinelo', acess: ['brinco'] });
  assert.equal(g.state.trajes[1].roupa, 'regata');
  assert.equal(g.state.trajes[1].hair, undefined);
  assert.equal(g.saveTraje(5, {}).ok, false);
  const s = migrateState(JSON.parse(JSON.stringify(g.state)));
  assert.deepEqual(s.trajes[1].acess, ['brinco']);
  assert.equal(migrateState({ ...defaultState(), trajes: 'lixo' }).trajes.length, 3);
});
