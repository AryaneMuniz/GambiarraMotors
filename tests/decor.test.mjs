import test from 'node:test';
import assert from 'node:assert/strict';
import { DECOR_SLOTS, DECOR_PIECES, SLOT_BY_ID, PIECE_BY_ID, fits, placement, freeSlotsFor, GUARDADO } from '../src/data/decor.js';
import { createGame } from '../src/logic/game.js';

test('decoração: todo lugar padrão existe e a peça cabe nele', () => {
  for (const p of DECOR_PIECES) assert.ok(fits(p, SLOT_BY_ID[p.def]), p.id);
});

test('decoração: sofá de 2 m só cabe embaixo da janela', () => {
  assert.deepEqual(DECOR_SLOTS.filter(s => fits(PIECE_BY_ID.sofa, s)).map(s => s.id), ['chao_janela']);
});

test('decoração: sem a melhoria, a peça não aparece; com ela, vai pro lugar padrão', () => {
  assert.equal(Object.values(placement({}, {})).includes('espada'), false);
  assert.equal(placement({ espada: true }, {}).chao_canto_dir, 'espada');
});

test('decoração: mudar de lugar, não deixar duas peças no mesmo espaço e guardar', () => {
  const g = createGame(null);
  g.state.upgrades.espada = g.state.upgrades.samambaia = g.state.upgrades.comigo = true; g.state.upgrades.sofa = true; g.state.upgrades.radio = true;
  assert.equal(g.placeDecor('espada', 'chao_esq').ok, true);
  assert.equal(placement(g.state.upgrades, g.state.decor).chao_esq, 'espada');
  assert.equal(g.placeDecor('espada', 'teto_esq').ok, false); // planta de chão não vai no gancho
  assert.equal(g.placeDecor('radio', 'bancada_2').ok, true);   // rádio vai pra ponta, vasinho acha outro lugar
  const pl = placement(g.state.upgrades, g.state.decor);
  assert.equal(pl.bancada_2, 'radio'); assert.equal(pl.bancada_1, 'comigo');
  assert.equal(g.placeDecor('sofa', GUARDADO).ok, true);
  assert.equal(Object.values(placement(g.state.upgrades, g.state.decor)).includes('sofa'), false);
  assert.ok(freeSlotsFor('espada', g.state.upgrades, g.state.decor).some(s => s.id === 'chao_janela'));
});

test('placa de lata: cor escolhida uma vez só, depois da compra', () => {
  const g = createGame(null);
  assert.equal(g.setSignColor('verde').ok, false); // sem a placa
  g.state.upgrades.placa = true; g.state.upgrades.letreiro = true;
  assert.equal(g.setSignColor('roxo').ok, false);
  assert.equal(g.setSignColor('verde').ok, true);
  assert.equal(g.setSignColor('azul').ok, false); // já pintada
  assert.equal(g.state.decor.cores.letreiro, 'verde');
});

test('plantas: cada uma é comprada sozinha; save antigo com "plantas" ganha as três', () => {
  const g = createGame({ upgrades: { plantas: true }, decor: { placaCor: 'azul' } });
  for (const k of ['comigo', 'espada', 'samambaia']) assert.equal(g.state.upgrades[k], true, k);
  assert.equal(g.state.upgrades.plantas, undefined);
  const g2 = createGame(null); g2.state.upgrades.espada = true;
  assert.equal(Object.values(placement(g2.state.upgrades, {})).includes('samambaia'), false);
  assert.equal(g2.setItemColor('espada', 'preto').ok, true);
  assert.equal(g2.setItemColor('espada', 'verde').ok, false);
});

test('Neyrio: chega no dia 50 com a Vizinha; a camisa só vem se ele gostar', () => {
  for (const [q, ganha] of [[1, true], [0.6, false]]) {
    const g = createGame(null); g.state.day = 49; g.state.dayOpen = false; g.state.reputation = 4;
    g.startDay();
    const job = g.nextJob();
    assert.equal(job.special, 'neyrio'); assert.equal(job.car.nickname, 'Vizinha');
    job.price = 300; for (const f of job.faults) job.repairs[f] = q;
    const r = g.finishJob(job);
    assert.equal(!!g.state.upgrades.camisa, ganha); assert.equal(!!r.gift, ganha);
    assert.equal(g.state.specials.neyrio, true);
    assert.notEqual(g.nextJob()?.special, 'neyrio'); // não volta
  }
});

test('fases da loja: grafite só a partir do dia 25 com 3 estrelas', () => {
  const g = createGame(null); g.state.money = 99999; g.state.upgrades.pintura = true;
  g.state.reputation = 3; g.state.day = 24; assert.equal(g.buyUpgrade('mural').ok, false);
  g.state.day = 25; g.state.reputation = 2.5; assert.equal(g.buyUpgrade('mural').ok, false); // falta estrela
  g.state.reputation = 3; assert.equal(g.buyUpgrade('mural').ok, true);
});

test('Neyrio: com fama baixa ele vai em outra oficina (e não volta)', () => {
  const g = createGame(null); g.state.day = 49; g.state.reputation = 2; g.startDay();
  assert.notEqual(g.nextJob()?.special, 'neyrio');
  assert.equal(g.state.specials.neyrio, 'perdeu');
  g.state.reputation = 5; assert.notEqual(g.nextJob()?.special, 'neyrio');
});
