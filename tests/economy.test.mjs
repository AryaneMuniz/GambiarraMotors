import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulate } from './sim.mjs';
import { UPGRADES } from '../src/data/upgrades.js';
const CHEAPEST = Math.min(...UPGRADES.filter((u) => !u.gift).map((u) => u.price)); // presente (camisa do Neyrio) não conta

const RESERVE = 100; // caixa mínimo para as contas e peças do dia seguinte

function firstDay(money, target) { const i = money.findIndex((m) => m >= target); return i < 0 ? Infinity : i + 1; }

test('economia: 15 dias de jogador médio (qualidade 0,8, preço justo)', () => {
  const lux = [], elev = [], d15 = [];
  for (let seed = 1; seed <= 40; seed++) {
    const { money, game } = simulate(45, seed);
    lux.push(firstDay(money, CHEAPEST + RESERVE));
    elev.push(firstDay(money, 2500));
    d15.push(money[14]);
    if (seed === 1) {
      console.log('seed 1 — dinheiro por dia:', money.slice(0, 15).join(', '));
      console.log('seed 1 — reputação no dia 30:', game.state.reputation, 'stats:', JSON.stringify(game.state.stats));
    }
    assert.ok(Math.min(...money.slice(0, 15)) > -100, 'não pode afundar em dívida');
  }
  const med = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
  console.log('mediana: 1º upgrade barato (luz) no dia', med(lux), '| elevador no dia', med(elev), '| dinheiro no dia 15:', med(d15));
  assert.ok(med(lux) >= 2 && med(lux) <= 4, 'primeiro upgrade barato em 2–4 dias (mediana ' + med(lux) + ')');
  assert.ok(med(elev) >= 20 && med(elev) <= 45, 'dinheiro pro elevador entre dia 20 e 45, sem gastar (ele só libera no dia 50) (mediana ' + med(elev) + ')');
});

test('economia: jogador ruim (qualidade 0,3) não enriquece', () => {
  const { money } = simulate(15, 7, { quality: 0.3 });
  assert.ok(money[14] < 1500, 'jogador ruim: ' + money[14]);
});
