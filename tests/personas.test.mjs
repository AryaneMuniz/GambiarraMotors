import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, defaultState } from '../src/logic/game.js';
import { PERSONAS, PERSONA_BY_ID, EASTER_EGGS } from '../src/data/personas.js';

const PECA = /\b(pneu|farol|lâmpada|buzina|freio|pastilha|bateria|óleo|vareta|vela|correia|radiador|mangueira|filtro|amortecedor|alternador|fusível|junta|cabeçote|escapamento)\b/i;

test('jeito: todo cliente tem um, com falas de chegada, espera e papo', () => {
  const g = createGame({ ...defaultState(), day: 3, reputation: 2 }, { seed: 7 });
  const seen = new Set(); let eggs = 0;
  for (let i = 0; i < 300; i++) {
    const j = g.nextJob(); if (!j) break;
    if (!j.customer.persona) continue; // cliente especial
    assert.ok(PERSONA_BY_ID[j.customer.persona]); seen.add(j.customer.persona);
    for (const k of ['chegada', 'espera', 'papo']) assert.ok(j.talk[k] && !j.talk[k].includes('{'), k);
    if (j.egg) eggs++;
    g.dropJob(); g.state.jobsToday = 0; g.state.clientsToday = 0;
  }
  assert.equal(seen.size, PERSONAS.length);
  assert.ok(eggs > 3 && eggs < 60, 'fala suspeita de vez em quando: ' + eggs);
});

test('jeito e falas suspeitas não entregam a peça', () => {
  for (const p of PERSONAS) for (const k of ['chegada', 'espera', 'papo']) for (const t of p[k]) assert.ok(!PECA.test(t), t);
  for (const t of EASTER_EGGS) assert.ok(!PECA.test(t), t);
});
