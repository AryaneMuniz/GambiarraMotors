// Minigames de conserto (dono: consertos). Contrato em docs/ARCHITECTURE.md.
import { createStage, Cancelled, fallbackMinigame } from './shared.js';

const GAMES = {
  oil: () => import('./oil.js'),
  spark: () => import('./spark.js'),
  battery: () => import('./battery.js'),
  tire: () => import('./tire.js'),
  belt: () => import('./belt.js'),
  head: () => import('./head.js'),
};

export async function runMinigame(faultId, opts = {}) {
  const { container, car = {}, upgrades = {}, gfx = 'high', emitSfx = () => {} } = opts;
  const load = GAMES[faultId];
  if (!load) { console.warn('[minigame] desconhecido:', faultId); return { quality: 1, cancelled: false }; }
  const def = (await load()).default;
  const ctx = { car, upgrades: upgrades || {}, gfx };
  let S;
  try {
    S = createStage({ container, gfx, emitSfx, upgrades: ctx.upgrades, title: def.title, steps: def.steps(ctx), par: def.par });
  } catch (e) {
    console.warn('[minigame] sem WebGL, usando fallback', e);
    return fallbackMinigame(container, def.title);
  }
  try {
    const play = def.play(S, ctx);
    play.catch(() => {});
    await Promise.race([play, S.cancelP]);
    const q = await S.finish();
    return { quality: Math.round(q * 100) / 100, cancelled: false, ...S.extra };
  } catch (e) {
    if (e instanceof Cancelled) return { quality: 0, cancelled: true };
    console.error('[minigame]', faultId, e);
    return { quality: Math.round(Math.max(0.3, S.q * 0.7) * 100) / 100, cancelled: false };
  } finally {
    S.dispose();
  }
}
