import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, migrateState, defaultState } from '../src/logic/game.js';
import { NETOS, jogadorDe } from '../src/data/netos.js';

test('história: escolhas somam nos marcadores e relações e ficam no save', () => {
  const g = createGame(defaultState());
  g.historia({ marcadores: { grana: 1 }, rel: { juca: -1 }, flags: { perguntouRonaldo: true } });
  g.historia({ marcadores: { grana: 1, fama: 1 } });
  const s = migrateState(JSON.parse(JSON.stringify(g.state)));
  assert.equal(s.story.marcadores.grana, 2); assert.equal(s.story.marcadores.fama, 1);
  assert.equal(s.story.rel.juca, -1); assert.equal(s.story.flags.perguntouRonaldo, true);
  assert.deepEqual(migrateState({ ...defaultState(), story: 'lixo' }).story.marcadores, { bairro: 0, grana: 0, fama: 0, jeitinho: 0 });
});

test('netos: 3 netas e 3 netos; o nome digitado vai pro jogador', () => {
  assert.equal(NETOS.filter((n) => n.grupo === 'neta').length, 3);
  assert.equal(NETOS.filter((n) => n.grupo === 'neto').length, 3);
  const p = jogadorDe('neta-2', '  Ary '); assert.equal(p.name, 'Ary'); assert.equal(p.body, 'mina'); assert.equal(p.neto, 'neta-2');
  assert.equal(jogadorDe('neto-1', '').name, 'Neto');
});

test('crachá: cada profissão dá a sua vantagem e o time do cliente pesa no orçamento', () => {
  const novo = (oficio, extra = {}) => { const g = createGame(defaultState(), { seed: 3 }); g.setPlayer(jogadorDe('neta-1', 'Ary', { oficio, time: 'capivara', radio: 'pagode', ...extra })); return g; };
  assert.equal(novo('influencer').state.reputation, 1.4);
  assert.equal(novo('vendas').state.reputation, 1);
  assert.equal(novo('app').clientsForToday(), novo('vendas').clientsForToday() + 1);
  const pid = Object.keys(novo('bico').state.inventory)[0];
  assert.ok(novo('bico').partPrice(pid) < novo('vendas').partPrice(pid));
  const g = novo('vendas'); g.state.day = 1;
  const job = { customer: { archetype: 'surfista', time: 'capivara' } };
  const igual = g.acceptChance(job, 'caro');
  job.customer.time = 'marimbondo'; const rival = g.acceptChance(job, 'caro');
  assert.ok(igual > rival);
  assert.deepEqual(migrateState({ ...g.state, player: { ...g.state.player, ficha: { oficio: 'xx', time: 'siri' } } }).player.ficha, { oficio: null, time: 'siri', radio: null });
});

test('save com sprite .webp volta pro .png na grade de pixel', () => {
  const salvo = defaultState(); salvo.player = { ...salvo.player, neto: 'neto-2', sprite: 'assets/personagens/neto-2_jogo.webp' };
  assert.equal(migrateState(JSON.parse(JSON.stringify(salvo))).player.sprite, 'assets/personagens/neto-2_jogo.png');
});

test('falas combinam com a idade do cliente', async () => {
  const { combinaIdade } = await import('../src/logic/game.js');
  assert.equal(combinaIdade('dona_cida', 'Beleza, confio em você. Bora!'), false);
  assert.equal(combinaIdade('dona_cida', 'Nossa, ficou zero bala!'), false);
  assert.equal(combinaIdade('dona_cida', 'Tá bom, tá justo. Pode fazer.'), true);
  assert.equal(combinaIdade('influencer', '…e foi assim que eu perdi a dentadura no rio.'), false);
  assert.equal(combinaIdade('tiozao', 'Bora!'), true);
});

test('cliente fala de si no gênero dele', async () => {
  const { DIALOGUES } = await import('../src/data/dialogues.js');
  const linhas = JSON.stringify(DIALOGUES.dona_cida);
  assert.ok(linhas.includes('{obrigada}'), 'vovó/vovô usa {obrigada}');
});

test('torcedor sempre tem time, com camisa e retrato do time', async () => {
  const { createGame } = await import('../src/logic/game.js');
  const { TIMES } = await import('../src/data/ficha.js');
  let achou = 0;
  for (let seed = 1; seed < 400 && achou < 5; seed++) {
    const g = createGame(null, { seed }); g.state.day = 3; g.state.reputation = 3;
    for (let i = 0; i < 6; i++) {
      const job = g.nextJob(); if (!job) break; job.stage = 'done';
      if (job.customer.archetype !== 'torcedor') continue;
      achou++;
      const tm = TIMES.find((t) => t.id === job.customer.time);
      assert.ok(tm, 'torcedor sem time');
      assert.equal(job.customer.look.shirt, tm.cores[0]);
      assert.equal(job.customer.look.retrato, `torcedor_${job.customer.look.body}_${tm.id}`);
    }
  }
  assert.ok(achou > 0, 'nenhum torcedor apareceu no teste');
});
