import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, defaultState } from '../src/logic/game.js';
import { TRAMBIQUE_TELL, CALOTE } from '../src/data/bolso.js';

const PECA = /\b(pneu|farol|lâmpada|buzina|freio|pastilha|bateria|óleo|vela|correia|radiador|mangueira|filtro|amortecedor|alternador|fusível|junta|cabeçote)\b/i;
const fresh = (rep = 2) => createGame({ ...defaultState(), day: 5, reputation: rep }, { seed: 11 });
const jobs = (g, n) => { const out = []; for (let i = 0; i < n; i++) { const j = g.nextJob(); g.dropJob(); g.state.jobsToday = 0; g.state.clientsToday = 0; if (j && !j.special) out.push(j); } return out; };

test('bolso: todo cliente tem bolso; uns são trambiqueiros', () => {
  const js = jobs(fresh(), 300);
  const b = new Set(js.map((j) => j.customer.bolso)); assert.deepEqual([...b].sort(), ['cheio', 'duro', 'normal']);
  const t = js.filter((j) => j.customer.trambique).length; assert.ok(t > 5 && t < 90, 'trambiqueiros: ' + t);
});

test('faro: cresce com a fama', () => {
  const [j0] = jobs(fresh(0.5), 1); assert.equal(fresh(0.5).faro(j0).nivel, 0);
  const g = fresh(3.6), [j] = jobs(g, 1); const f = g.faro(j);
  assert.equal(f.nivel, 3); assert.ok(f.bolso && f.teto); assert.equal(f.trambique, !!j.customer.trambique);
});

test('trambiqueiro sem adiantado dá calote; com adiantado paga certo', () => {
  const g = fresh(); const t = jobs(g, 300).filter((j) => j.customer.trambique).slice(0, 2);
  const [a, b] = t; for (const j of [a, b]) { j.price = 200; j.stage = 'quoted'; for (const f of j.faults) j.repairs[f] = 1; }
  const before = g.state.money; const r = g.finishJob(a); assert.ok(r.calote > 0); assert.equal(g.state.money - before, r.paid + r.tip);
  let up; for (let k = 0; k < 20 && !(up && up.ok); k++) { b.stage = 'quoted'; b.price = 200; b.refused = false; up = g.chargeUpfront(b); }
  if (up.ok) { const r2 = g.finishJob(b); assert.equal(r2.calote, 0); assert.equal(r2.paid, 200); }
});

test('falas do bolso não entregam a peça', () => { for (const t of [...TRAMBIQUE_TELL, ...CALOTE]) assert.ok(!PECA.test(t), t); });
