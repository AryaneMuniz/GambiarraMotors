// Minigames de conserto em 2D pintado (dono: consertos). Contrato em docs/ARCHITECTURE.md.
// runMinigame(faultId, opts) -> { quality, cancelled, used? }
// runDiagnosis(opts) -> { found, wrong, cancelled }  (inspeção com lanterna)
import { createStage, Cancelled } from './paintkit.js';

const GAMES = {
  oil: () => import('./oil.js'),
  spark: () => import('./spark.js'),
  battery: () => import('./battery.js'),
  tire: () => import('./tire.js'),
  belt: () => import('./belt.js'),
  head: () => import('./head.js'),
  lamp: () => import('./lamp.js'),
  airfilter: () => import('./airfilter.js'),
  brake: () => import('./brake.js'),
  radiator: () => import('./radiator.js'),
  fuse: () => import('./fuse.js'),
  shock: () => import('./shock.js'),
  alternator: () => import('./alternator.js'),
};

export async function runMinigame(faultId, opts = {}) {
  const { container, car = {}, upgrades = {}, gfx = 'high', emitSfx = () => {}, difficulty = 1, settings = {} } = opts;
  const load = GAMES[faultId];
  if (!load) { console.warn('[minigame] desconhecido:', faultId); return { quality: 1, cancelled: false }; }
  const def = (await load()).default;
  const ctx = { car: car || {}, upgrades: upgrades || {}, gfx, difficulty };
  let S;
  try {
    S = createStage({ container, gfx, emitSfx, upgrades: ctx.upgrades, difficulty, settings, title: def.title, steps: def.steps(ctx), par: def.par });
  } catch (e) {
    console.warn('[minigame] sem canvas, qualidade média', e);
    return { quality: 0.6, cancelled: false };
  }
  try {
    // deixa o aviso "Abrindo o capô…" aparecer antes do desenho pesado (PC sem placa de vídeo)
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
    const play = def.play(S, ctx);
    container.querySelector('.cz-load')?.remove();
    play.catch(() => {});
    await Promise.race([play, S.cancelP]);
    const q = await S.finish();
    return { quality: Math.round(q * 100) / 100, cancelled: false, ...S.extra };
  } catch (e) {
    if (e instanceof Cancelled) return { quality: 0, cancelled: true };
    console.error('[minigame]', faultId, e);
    return { quality: Math.round(Math.max(0.3, S.q * 0.7) * 100) / 100, cancelled: false, ...S.extra };
  } finally {
    S.dispose();
  }
}

export async function runDiagnosis(opts = {}) {
  // inspeção com lanterna em pixel art (o raio-X antigo ficou em xray.js, sem uso)
  const { runInspect } = await import('./inspect.js');
  return runInspect(opts);
}
