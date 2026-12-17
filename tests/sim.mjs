// Simulação de "jogador médio" para testar o balanço. Dono: lógica.
import { createGame } from '../src/logic/game.js';
import { FAULTS } from '../src/data/faults.js';

// Joga um dia inteiro. opts: quality, tier, wrongChance, buyTools (compra multímetro/torquímetro quando der)
export function playDay(game, { quality = 0.8, tier = 'justo', wrongChance = 0.2, buyTools = false } = {}) {
  const r = game.rng;
  game.startDay();
  let job;
  while ((job = game.nextJob())) {
    for (const real of job.faults) {
      if (r() < wrongChance) {
        const wrong = FAULTS.find((f) => !job.faults.includes(f.id));
        game.diagnose(job, wrong.id);
      }
      game.diagnose(job, real);
    }
    const q = game.quote(job, tier);
    if (!q.accepts) continue;
    let gaveUp = false;
    for (const f of job.faults) {
      let can = game.canRepair(job, f);
      if (!can.ok && can.missing === 'part') {
        for (const p of can.parts) game.buyPart(p, 1);
        can = game.canRepair(job, f);
      }
      if (!can.ok) { gaveUp = true; break; }
      game.completeRepair(job, f, quality);
    }
    if (gaveUp) { game.dropJob(); continue; }
    game.finishJob(job);
  }
  const sum = game.endDay();
  if (buyTools) for (const id of ['multimetro', 'torquimetro']) {
    if (!game.state.upgrades[id] && game.state.money >= 0) { const u = id === 'multimetro' ? 180 : 350; if (game.state.money - u >= 150) game.buyUpgrade(id); }
  }
  return sum;
}

export function simulate(days, seed, opts) {
  const game = createGame(null, { seed });
  const money = [];
  for (let d = 0; d < days; d++) { playDay(game, opts); money.push(game.state.money); }
  return { game, money };
}
