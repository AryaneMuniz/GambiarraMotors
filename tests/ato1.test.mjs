import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, migrateState, defaultState } from '../src/logic/game.js';
import { EVENTOS_ATO1, PERSONAGENS } from '../src/data/ato1.js';

const jogo = (day, money = 150) => createGame({ ...defaultState(), day, money }, { seed: 7 });

test('ato 1: eventos chegam no dia certo e não repetem', () => {
  const g = jogo(3);
  assert.equal(g.eventoPendente('fim').id, 'cida-cafe'); // ficou pra trás, ainda vem
  assert.equal(g.eventoPendente('manha').id, 'ronaldo-cartao');
  g.marcarEvento('ronaldo-cartao');
  assert.equal(g.eventoPendente('manha'), null);
  for (const e of EVENTOS_ATO1) if (e.quem) assert.ok(PERSONAGENS[e.quem], e.id);
});

test('ato 1: dívida passa pro Ronaldo, rifa entra no caixa, pagar e parcelar', () => {
  const g = jogo(15, 1200);
  g.atoAcao('dividaRonaldo'); assert.equal(g.state.story.divida.credor, 'ronaldo');
  g.historia({ flags: { rifa: true } });
  assert.match(g.atoAcao('receberAjuda'), /rifa/); assert.equal(g.state.money, 1650);
  assert.equal(g.atoAcao('receberAjuda'), null); // não paga duas vezes
  g.atoAcao('pagar'); assert.equal(g.state.money, 150); assert.equal(g.state.story.divida.status, 'paga');
  const h = jogo(15); h.historia({ flags: { devolveuCartao: true } }); h.atoAcao('parcelar');
  assert.deepEqual([h.state.story.divida.valor, h.state.story.divida.prazo, h.state.story.divida.status], [2000, 40, 'parcelada']);
});

test('ato 1: trabalhar dobrado traz 2 clientes a mais só até o dia 15', () => {
  const g = jogo(13), antes = g.clientsForToday();
  g.historia({ flags: { dobrado: true } }); assert.equal(g.clientsForToday(), antes + 2);
  g.state.day = 16; assert.equal(g.clientsForToday(), antes);
});

test('ato 1: save antigo no meio do jogo não ganha dívida; save novo guarda o andamento', () => {
  const velho = migrateState({ ...defaultState(), day: 30, story: undefined });
  assert.equal(velho.story.divida.status, 'antiga');
  assert.equal(createGame(velho).eventoPendente('manha'), null);
  const g = jogo(10); g.marcarEvento('carta-divida'); g.atoAcao('dividaRonaldo');
  const s = migrateState(JSON.parse(JSON.stringify(g.state)));
  assert.equal(s.story.eventos['carta-divida'], true); assert.equal(s.story.divida.credor, 'ronaldo');
});

test('ato 1: Luana chega no dia 4 e o dia 14 depende do convite do pagode', () => {
  const g = jogo(4); g.marcarEvento('ronaldo-cartao');
  assert.equal(g.eventoPendente('manha').id, 'luana-chega');
  const seen = ['cida-cafe', 'ronaldo-cartao', 'kaua-aprender', 'luana-chega', 'postal-juca', 'luana-convite', 'carta-divida', 'ze-ajuda', 'dobrado'];
  const vai = jogo(14); seen.forEach((id) => vai.marcarEvento(id)); vai.historia({ flags: { pagodeLuana: true } });
  assert.equal(vai.eventoPendente('fim').id, 'luana-pagode');
  const corta = jogo(14); seen.forEach((id) => corta.marcarEvento(id)); corta.historia({ flags: { cortouLuana: true } });
  assert.equal(corta.eventoPendente('fim').id, 'luana-aceno');
  const m = corta.state.money; corta.atoAcao('luana20'); assert.equal(corta.state.money, m + 20);
});
