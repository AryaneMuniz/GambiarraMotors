import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, migrateState, defaultState } from '../src/logic/game.js';
import { bus } from '../src/core/bus.js';
import { FAULTS } from '../src/data/faults.js';
import { PARTS } from '../src/data/parts.js';
import { UPGRADES } from '../src/data/upgrades.js';
import { ARCHETYPES } from '../src/data/archetypes.js';
import { DIALOGUES } from '../src/data/dialogues.js';

const mkJob = (g, faults, extra = {}) => { const j = g.nextJob(); j.faults = faults; j.difficulty = 1; Object.assign(j, extra); return j; };

test('ciclo de um dia inteiro emite eventos e fecha as contas', () => {
  const seen = {};
  const offs = ['day:start', 'job:new', 'job:done', 'day:end', 'state:changed'].map((e) => bus.on(e, () => { seen[e] = (seen[e] || 0) + 1; }));
  const g = createGame(null, { seed: 42 });
  g.startDay();
  assert.equal(g.state.day, 1);
  assert.equal(g.state.clientsToday, 3);
  let job, n = 0;
  while ((job = g.nextJob())) {
    n++;
    for (const k of ['id', 'customer', 'car', 'complaint', 'faults', 'difficulty', 'stage', 'greeting', 'carState']) assert.ok(k in job, k);
    assert.match(job.car.plate, /^[A-Z]{3}\d[A-Z]\d{2}$/);
    assert.ok(job.customer.look.skin >= 0 && job.customer.look.skin <= 5);
    assert.ok(!/\{\w+\}/.test(job.greeting + job.complaint), 'marcador sem trocar: ' + job.greeting + job.complaint);
    for (const f of job.faults) assert.equal(g.diagnose(job, f).correct, true);
    g.state.upgrades.multimetro = g.state.upgrades.torquimetro = true; // garante que dá pra consertar
    g.state.money += 1000;
    const q = g.quote(job, 'barato');
    if (!q.accepts) continue;
    for (const f of job.faults) { const c = g.canRepair(job, f); if (!c.ok) for (const p of c.parts) g.buyPart(p, 1); g.completeRepair(job, f, 0.9); }
    const r = g.finishJob(job);
    assert.ok(r.paid > 0 && typeof r.line === 'string');
    assert.equal(job.stage, 'done');
  }
  assert.equal(n, 3);
  const s = g.endDay();
  assert.ok(s.expenses.length >= 2 && s.net === s.income - s.expenses.reduce((a, e) => a + e.value, 0));
  assert.ok(seen['day:start'] && seen['job:new'] === 3 && seen['day:end'] && seen['state:changed']);
  offs.forEach((o) => o());
});

test('diagnóstico errado custa reputação; scanner dá dica', () => {
  const g = createGame(null, { seed: 1 }); g.startDay();
  const j = mkJob(g, ['oil']);
  const r0 = g.state.reputation;
  const d = g.diagnose(j, 'belt');
  assert.equal(d.correct, false);
  assert.ok(g.state.reputation < r0); // diagnóstico errado custa reputação (BALANCE.rep.wrong)
  assert.equal(d.hint, undefined);
  g.state.upgrades.scanner = true;
  const d2 = g.diagnose(j, 'tire');
  assert.ok(d2.hint && d2.line.includes(d2.hint));
  assert.equal(g.diagnose(j, 'oil').correct, true);
  assert.equal(g.diagnose(j, 'oil').correct, false); // repetido
});

test('quote: preço = base × dificuldade × tier + peça; tiers ordenados', () => {
  const g = createGame(null, { seed: 3 }); g.startDay();
  const j = mkJob(g, ['spark']);
  const pb = g.priceFor(j, 'barato'), pj = g.priceFor(j, 'justo'), pc = g.priceFor(j, 'caro');
  assert.equal(pj, Math.round(45 * 1 * 1 + 12 * 1.2));
  assert.ok(pb < pj && pj < pc);
  j.difficulty = 3; assert.ok(g.priceFor(j, 'justo') > pj);
  // muitos clientes: barato aceita mais que caro
  let acc = { barato: 0, caro: 0 };
  for (let i = 0; i < 300; i++) for (const t of ['barato', 'caro']) { const jj = { ...j, customer: { ...j.customer, archetype: 'motorista_app' } }; if (g.quote(jj, t).accepts && !jj.refused && jj.price === g.priceFor(jj, t)) acc[t]++; }
  assert.ok(acc.barato > acc.caro, JSON.stringify(acc));
  const q = g.quote(j, 'justo');
  assert.ok(typeof q.price === 'number' && typeof q.accepts === 'boolean' && q.line.length > 3);
});

test('canRepair: peça, multímetro, torquímetro; completeRepair consome peça', () => {
  const g = createGame(null, { seed: 5 }); g.startDay();
  const j = mkJob(g, ['oil']);
  assert.equal(g.canRepair(j, 'oil').ok, true);
  g.completeRepair(j, 'oil', 1);
  assert.equal(g.state.inventory.oleo, 1); assert.equal(g.state.inventory.filtro, 0);
  const c = g.canRepair(j, 'oil');
  assert.equal(c.ok, false); assert.match(c.reason, /faltando filtro de óleo no estoque\. Bora na autopeças\?/);
  const b = g.canRepair(j, 'battery'); assert.equal(b.ok, false); assert.equal(b.missing, 'tool'); assert.equal(b.need, 'multimetro');
  g.state.upgrades.multimetro = true;
  assert.equal(g.canRepair(j, 'battery').missing, 'part');
  assert.equal(g.canRepair(j, 'head').need, 'torquimetro');
  g.state.upgrades.torquimetro = true; g.state.inventory.junta = 1;
  assert.equal(g.canRepair(j, 'head').ok, true); // elevador não é obrigatório
  // pneu: aceita pneu novo no lugar do remendo
  g.state.inventory.remendo = 0; assert.equal(g.canRepair(j, 'tire').ok, false);
  g.state.inventory.pneu = 1; assert.equal(g.canRepair(j, 'tire').ok, true);
  g.completeRepair(j, 'tire', 0.5); assert.equal(g.state.inventory.pneu, 0);
});

test('lojas: dinheiro, limite de estoque, requisito', () => {
  const g = createGame(null, { seed: 9 });
  assert.equal(g.buyPart('vela', 3).ok, false); // 4 + 3 > 6
  assert.equal(g.buyPart('vela', 2).ok, true);
  assert.equal(g.state.money, 150 - 24);
  assert.equal(g.buyUpgrade('elevador').ok, false);
  g.state.money = 5000;
  assert.match(g.buyUpgrade('mural').reason, /Pintura/);
  let ev; const off = bus.on('upgrade:bought', (e) => { ev = e; });
  g.state.day = 25; g.state.reputation = 3; assert.equal(g.buyUpgrade('pintura').ok, true); assert.equal(ev.id, 'pintura'); off();
  assert.equal(g.buyUpgrade('mural').ok, true); // grafite: fase 3 (dia 25, 3 estrelas)
  assert.equal(g.buyUpgrade('estoque').ok, true);
  assert.equal(g.buyPart('vela', 9).ok, true);
});

test('save/migração: Node sem localStorage e save antigo incompleto', () => {
  const g = createGame(null);
  assert.equal(typeof g.save(), 'boolean'); // com ou sem localStorage (Node), não quebra
  const old = { version: 1, day: 4, money: 321, upgrades: { luz: true, naoexiste: true }, inventory: { oleo: 3 }, settings: { gfx: 'low' } };
  const s = migrateState(old);
  assert.equal(s.day, 4); assert.equal(s.money, 321); assert.equal(s.reputation, 1);
  assert.deepEqual(s.upgrades, { luz: true });
  assert.equal(s.inventory.oleo, 3); assert.equal(s.inventory.junta, 0);
  assert.equal(s.settings.gfx, 'low'); assert.equal(s.settings.volMusic, 0.7);
  assert.ok(s.player.name && s.stats.served === 0);
  const g2 = createGame(JSON.parse(JSON.stringify(g.state)));
  assert.deepEqual(g2.state, migrateState(g.state));
  assert.equal(createGame('lixo').state.money, defaultState().money);
});

test('catálogos seguem o contrato', () => {
  assert.deepEqual(FAULTS.map((f) => f.id), ['oil', 'spark', 'battery', 'tire', 'belt', 'head', 'lamp', 'airfilter', 'brake', 'radiator', 'fuse', 'shock', 'alternator']);
  assert.deepEqual(PARTS.map((p) => p.id).sort(), ['aditivo', 'alternador', 'amortecedor', 'bateria', 'correia', 'filtro', 'filtro_ar', 'fusivel', 'junta', 'lampada', 'mangueira', 'oleo', 'pastilha', 'pneu', 'remendo', 'vela']);
  const ids = ['elevador', 'scanner', 'compressor', 'estoque', 'multimetro', 'torquimetro', 'luz', 'pintura', 'piso', 'azulejo', 'placa', 'letreiro', 'mural', 'bandeirinhas', 'comigo', 'espada', 'samambaia', 'geladeira', 'ventilador', 'sofa', 'radio', 'relogio', 'calendario', 'cafezinho', 'camisa', 'filtro_plastico', 'filtro_barro', 'sao_cristovao', 'toldo', 'picole', 'cadeira_bar', 'poltrona'];
  assert.deepEqual(UPGRADES.map((u) => u.id).sort(), [...ids].sort());
  assert.equal(ARCHETYPES.length, 19);
  for (const a of ARCHETYPES) {
    const d = DIALOGUES[a.id];
    assert.ok(d, a.id);
    for (const k of ['greeting', 'wrongDiag', 'tip']) assert.ok(d[k].length >= 2, a.id + k);
    for (const f of FAULTS) assert.ok(d.complaint[f.id].length >= 2, a.id + f.id);
    for (const k of ['aceita', 'chora', 'recusa']) assert.ok(d.price[k].length >= 3);
    for (const k of ['otimo', 'ok', 'ruim']) assert.ok(d.service[k].length >= 3);
  }
});
