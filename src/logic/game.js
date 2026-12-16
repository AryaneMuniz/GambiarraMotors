// STUB (dono: lógica) — substituir pela lógica completa conforme docs/ARCHITECTURE.md.
import { bus } from '../core/bus.js';
import { makeRng, pick } from '../core/rng.js';
import { FAULTS } from '../data/faults.js';
export function createGame(saved) {
  const state = saved && saved.version === 1 ? saved : { version: 1, day: 0, money: 200, reputation: 1, player: { name: 'Mecânico', body: 'cara', skin: 2, hair: 'curto', hairColor: '#2a1810', outfit: '#009c3b', hat: null }, upgrades: {}, inventory: {}, jobsToday: 0, stats: {}, settings: { music: true, volMusic: .7, volSfx: .8, gfx: null } };
  const rng = makeRng();
  const changed = () => bus.emit('state:changed', { state });
  return {
    state,
    save() { localStorage.setItem('gambiarra-motors-v1', JSON.stringify(state)); },
    startDay() { state.day++; state.jobsToday = 0; bus.emit('day:start', { day: state.day }); changed(); },
    nextJob() { if (state.jobsToday >= 2) return null; state.jobsToday++; const f = pick(rng, FAULTS);
      const job = { id: Date.now(), customer: { name: 'Seu Zé', archetype: 'tiozao', look: { name: 'Seu Zé', body: 'cara', skin: 3, hair: 'careca', hairColor: '#555', outfit: '#ffdf00', hat: null } }, car: { model: pick(rng, ['sedan', 'taxi', 'van', 'suv']), color: '#d9622b', plate: 'BRA2E19', nickname: 'a possante' }, complaint: 'Tá estranho: ' + f.symptoms + '.', greeting: 'Bom dia, chefia!', faults: [f.id], difficulty: 1, stage: 'arrived', carState: { smoke: f.id === 'head' ? 'white' : null, shaking: f.id === 'spark' } };
      bus.emit('job:new', { job }); return job; },
    quote(job, tier) { job.price = { barato: .8, justo: 1, caro: 1.4 }[tier] * FAULTS.find(f => f.id === job.faults[0]).basePrice; return { price: job.price, accepts: tier !== 'caro' || rng() < .5, line: 'Fechado!' }; },
    diagnose(job, id) { const ok = job.faults.includes(id); return { correct: ok, line: ok ? 'Isso mesmo!' : 'Hmm, acho que não é isso não…' }; },
    canRepair() { return { ok: true }; },
    completeRepair(job, id, q) { job.quality = q; },
    finishJob(job) { state.money += Math.round(job.price || 0); changed(); bus.emit('job:done', { job }); return { paid: job.price, tip: 0, repDelta: 0, line: 'Valeu, mestre!' }; },
    endDay() { const s = { income: 0, expenses: [{ label: 'Aluguel', value: 50 }], net: -50, rep: state.reputation }; state.money -= 50; changed(); bus.emit('day:end', { day: state.day, summary: s }); return s; },
    buyPart() { return { ok: true }; }, buyUpgrade() { return { ok: false, reason: 'Em breve' }; },
    setPlayer(look) { state.player = look; changed(); },
  };
}
