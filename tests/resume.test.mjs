import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, migrateState, defaultState } from '../src/logic/game.js';

test('cliente da vez: fica no save e volta depois de recarregar', () => {
  const g = createGame({ ...defaultState(), day: 2 }, { seed: 3 });
  g.startDay();
  const j = g.nextJob();
  assert.equal(g.state.currentJob, j);
  const visitas = g.state.jobsToday;
  // "recarrega a página": salva, lê de novo e pede o próximo cliente
  const g2 = createGame(migrateState(JSON.parse(JSON.stringify(g.state))), { seed: 4 });
  const j2 = g2.nextJob();
  assert.equal(j2.customer.name, j.customer.name);
  assert.deepEqual(j2.faults, j.faults);
  assert.equal(j2.resumed, true);
  assert.equal(g2.state.jobsToday, visitas, 'não conta o mesmo cliente duas vezes');
  j2.price = 100; j2.stage = 'quoted'; for (const f of j2.faults) j2.repairs[f] = 1;
  g2.finishJob(j2);
  assert.equal(g2.state.currentJob, null);
});

test('cliente que foi embora não volta', () => {
  const g = createGame({ ...defaultState(), day: 2 }, { seed: 5 });
  g.startDay(); g.nextJob(); g.dropJob();
  assert.equal(migrateState(JSON.parse(JSON.stringify(g.state))).currentJob, null);
});
