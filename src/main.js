// Integração: liga lógica, cena 3D, minigames, telas e som. Dono: integração.
import { bus } from './core/bus.js';
import { createGame } from './logic/game.js';
import { FAULTS } from './data/faults.js';
import { createGarage } from './scene/garage.js';
import { runMinigame } from './minigames/index.js';
import { createUI } from './ui/ui.js';
import { createAudio } from './audio/audio.js';

const SAVE_KEY = 'gambiarra-motors-v1';
const canvas = document.getElementById('view');
const mg = document.getElementById('mg');
const load = () => { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch { return null; } };

function detectGfx() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
    const ex = gl && gl.getExtension('WEBGL_debug_renderer_info');
    const name = ex ? gl.getParameter(ex.UNMASKED_RENDERER_WEBGL) : '';
    if (/swiftshader|basic render|llvmpipe|software/i.test(name)) return 'low';
  } catch {}
  return matchMedia('(pointer:coarse)').matches ? 'low' : 'high';
}

let game = createGame(load());
if (!game.state.settings.gfx) game.state.settings.gfx = detectGfx();
const audio = createAudio(bus);
const ui = createUI(document.getElementById('ui'), { game, bus });
const garage = await createGarage(canvas, { gfx: game.state.settings.gfx });
addEventListener('pointerdown', () => audio.unlock(), { once: true });
addEventListener('keydown', () => audio.unlock(), { once: true });

const resize = () => garage.resize(innerWidth, innerHeight);
addEventListener('resize', resize); resize();
let last = performance.now();
(function frame(t) { const dt = Math.min(0.05, (t - last) / 1000); last = t; garage.update(dt); garage.render(); requestAnimationFrame(frame); })(last);
document.getElementById('boot').remove();

const say = (job, text, choices, mood) => ui.showDialogue({ speaker: 'customer', look: job.customer.look, name: job.customer.name, text, choices, mood });
const me = (text, choices, mood) => ui.showDialogue({ speaker: 'player', look: game.state.player, name: game.state.player.name, text, choices, mood });
const station = (faultId) => (faultId === 'tire' ? 'roda' : 'capo');

async function playJob(job) {
  ui.showJobPanel(job);
  await garage.goTo('porta');
  bus.emit('sfx', { name: 'motor_ruim' });
  await garage.carArrive(job.car);
  garage.setCustomer(job.customer.look);
  garage.setCarState(job.carState || { smoke: null, shaking: false });
  await say(job, job.greeting || 'Bom dia, chefe!');
  await say(job, job.complaint, null, 'pensando');
  await garage.goTo('carro');

  // diagnóstico: um defeito por vez
  for (const real of job.faults) {
    for (;;) {
      const opened = await me('Deixa eu dar uma olhada… O que será?', FAULTS.map(f => ({ id: f.id, label: f.name })), 'pensando');
      const d = game.diagnose(job, opened);
      await say(job, d.line, null, d.correct ? 'feliz' : 'bravo');
      if (d.correct) break;
    }
  }

  // orçamento
  const tier = await me('Vou te passar o orçamento:', [{ id: 'barato', label: 'Preço camarada' }, { id: 'justo', label: 'Preço justo' }, { id: 'caro', label: 'Preço de oficina chique' }]);
  const q = game.quote(job, tier);
  await say(job, q.line, null, q.accepts ? 'feliz' : 'bravo');
  if (!q.accepts) { garage.setCustomer(null); await garage.carLeave(); ui.hideJobPanel(); return; }

  // consertos
  for (const faultId of job.faults) {
    for (;;) {
      const can = game.canRepair(job, faultId);
      if (can.ok) break;
      const c = await me(can.reason || 'Falta coisa aqui…', [{ id: 'loja', label: 'Comprar na autopeças' }, { id: 'desistir', label: 'Desistir do serviço' }], 'pensando');
      if (c === 'desistir') { await say(job, 'Poxa… vou procurar outra oficina então.', null, 'bravo'); garage.setCustomer(null); await garage.carLeave(); ui.hideJobPanel(); return; }
      await ui.showShop('pecas');
    }
    await garage.goTo(station(faultId));
    if (station(faultId) === 'capo') await garage.openHood();
    mg.style.display = 'block';
    const r = await runMinigame(faultId, { container: mg, car: job.car, upgrades: game.state.upgrades, gfx: game.state.settings.gfx, emitSfx: (name) => bus.emit('sfx', { name }) });
    mg.style.display = 'none'; mg.replaceChildren();
    game.completeRepair(job, faultId, r.cancelled ? 0 : r.quality);
    if (station(faultId) === 'capo') await garage.closeHood();
  }
  garage.setCarState({ smoke: null, shaking: false });
  bus.emit('sfx', { name: 'motor_bom' });
  const res = game.finishJob(job);
  bus.emit('sfx', { name: 'caixa' });
  await say(job, res.line, null, res.repDelta >= 0 ? 'feliz' : 'bravo');
  garage.setCustomer(null);
  await garage.carLeave();
  ui.hideJobPanel();
  game.save();
}

async function playDay() {
  game.startDay();
  garage.setUpgrades(game.state.upgrades);
  ui.showHUD(game.state);
  bus.emit('sfx', { name: 'porta' });
  let job;
  while ((job = game.nextJob())) await playJob(job);
  const sum = game.endDay();
  await ui.showDaySummary(sum);
  game.save();
  for (;;) {
    const c = await me('Fim do expediente. E agora?', [{ id: 'pecas', label: 'Comprar peças' }, { id: 'melhorias', label: 'Melhorar a oficina' }, { id: 'dormir', label: 'Fechar a porta e ir pra casa' }]);
    if (c === 'dormir' || c == null) break;
    await ui.showShop(c);
    garage.setUpgrades(game.state.upgrades);
  }
  game.save();
}

async function start() {
  for (;;) {
    const choice = await ui.showMainMenu();
    if (choice === 'config') { await ui.showSettings(); continue; }
    if (choice === 'novo') {
      const settings = game.state.settings;
      game = createGame(null); game.state.settings = settings; ui.setGame?.(game);
      const look = await ui.showCreator();
      game.setPlayer(look); game.save();
    }
    break;
  }
  audio.music.play();
  bus.emit('music', { action: 'play' });
  for (;;) await playDay();
}
start();
