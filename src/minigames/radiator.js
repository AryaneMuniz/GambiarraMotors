// Mangueira do radiador (2D): esperar esfriar (abrir quente espirra!), soltar as abraçadeiras,
// trocar a mangueira rachada, apertar e completar a água com aditivo no nível certo.
import { W, H, TAU, shade, hgrad, vgrad, ink, slab, backdrop, grime, warmLight, hose, label, contact, eIn, eOut } from './paintkit.js';

const RAD = { x: 300, y: 380 }, ENG = { x: 980, y: 400 }, TANK = { x: 640, y: 170 };
const A = { x: 420, y: 300 }, B = { x: 860, y: 330 }; // pontas da mangueira

function bg(S, color) {
  return S.paintBg((g, rng) => {
    backdrop(g, rng, '#8f6a55', '#a5806a', 1);
    g.beginPath(); g.roundRect(60, 30, 1160, 600, 50); g.fillStyle = vgrad(g, 30, 630, color, 0.25, -0.35); g.fill(); ink(g, 3);
    g.beginPath(); g.roundRect(130, 80, 1020, 500, 30); g.fillStyle = vgrad(g, 80, 580, '#3a2c26', 0.05, -0.45); g.fill(); ink(g, 3);
    // radiador (colmeia) e motor
    g.beginPath(); g.roundRect(RAD.x - 130, RAD.y - 190, 230, 380, 14); g.fillStyle = '#4a4f52'; g.fill(); ink(g, 3);
    for (let y = RAD.y - 175; y < RAD.y + 180; y += 10) { g.fillStyle = 'rgba(20,20,20,.45)'; g.fillRect(RAD.x - 118, y, 206, 4); }
    slab(g, rng, ENG.x - 140, ENG.y - 170, 280, 330, 34, '#7d8285');
    // reservatório de expansão
    g.beginPath(); g.roundRect(TANK.x - 70, TANK.y - 60, 140, 140, 18); g.fillStyle = 'rgba(240,235,220,.9)'; g.fill(); ink(g, 2.4);
    for (const [t, y] of [['MÁX', TANK.y - 30], ['MÍN', TANK.y + 40]]) { g.strokeStyle = '#1d1410'; g.lineWidth = 2; g.beginPath(); g.moveTo(TANK.x + 40, y); g.lineTo(TANK.x + 66, y); g.stroke(); label(g, t, TANK.x + 100, y, { size: 13, color: '#f4efe6' }); }
    grime(g, rng, 200, 100, 900, 460, 14, 0.3);
    warmLight(g);
  });
}
const hosePts = () => [[A.x, A.y], [A.x + 140, A.y - 90], [B.x - 160, B.y + 80], [B.x, B.y]];

export default {
  title: 'Mangueira do radiador',
  par: 70,
  steps: () => ['Esfriar', 'Soltar abraçadeiras', 'Trocar a mangueira', 'Apertar', 'Completar a água'],
  async play(S, { car }) {
    S.setBg(bg(S, car.color || '#2ec4d6'));
    let level = 0.12, temp = 1, leaking = true, oldGone = false, newOn = false;
    const water = S.add({ z: 3, draw(g) { const top = TANK.y + 75 - level * 130; g.fillStyle = 'rgba(80,200,140,.75)'; g.fillRect(TANK.x - 62, top, 124, TANK.y + 75 - top); } });
    S.add({ z: 2, draw(g) { // mangueira velha (rachada) ou nova
      if (!oldGone) { hose(g, hosePts(), 34, '#2b2422'); g.strokeStyle = '#c7453b'; g.lineWidth = 3; g.beginPath(); g.moveTo(640, 255); g.lineTo(652, 268); g.lineTo(644, 280); g.stroke(); }
      else if (newOn) hose(g, hosePts(), 34, '#3a3330');
      if (leaking && Math.random() < 0.4) S.emit('drop', 646 + Math.random() * 6, 280, 1, { speed: 30, life: 1.2, color: '#5fd39a' });
    } });
    const therm = S.add({ x: 1110, y: 140, z: 6, draw(g) {
      g.beginPath(); g.roundRect(-60, -44, 120, 88, 12); g.fillStyle = '#1d1410'; g.fill(); ink(g, 2);
      g.fillStyle = temp > 0.5 ? '#e0554a' : '#8fd3c1'; g.font = '800 26px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(Math.round(40 + temp * 70) + '°C', 0, 2);
    } });
    const hot = S.add({ x: A.x + 230, y: A.y - 10, z: 4, hw: 160, hh: 60 });
    const clamps = [A, B].map((p) => S.add({ x: p.x, y: p.y, z: 5, hr: 34, rot: 0, img: S.sprite(80, 80, (g) => {
      g.beginPath(); g.ellipse(0, 0, 26, 30, 0, 0, TAU); g.strokeStyle = '#c9cfd1'; g.lineWidth = 8; g.stroke(); ink(g, 1.4);
      g.beginPath(); g.roundRect(14, -10, 20, 20, 4); g.fillStyle = '#9aa1a3'; g.fill(); ink(g, 1.4);
    }) }));
    const fresh = S.add({ x: 1080, y: 640, z: 6, hw: 110, hh: 30, img: S.sprite(260, 80, (g) => { g.beginPath(); g.moveTo(-110, 10); g.bezierCurveTo(-40, -40, 40, 40, 110, -10); g.strokeStyle = '#3a3330'; g.lineWidth = 30; g.lineCap = 'round'; g.stroke(); }) });
    const jug = S.add({ x: 200, y: 640, z: 6, hw: 50, hh: 60, img: S.sprite(130, 150, (g) => { g.beginPath(); g.roundRect(-45, -55, 90, 115, 14); g.fillStyle = '#5fd39a'; g.fill(); ink(g, 2); label(g, 'ADITIVO', 0, 6, { size: 13, color: '#1d1410', stroke: null }); }) });

    // 1. esfriar
    S.step(0, 'O motor tá fervendo. E agora?');
    const now = await S.choose('Motor a 110°C. Abre a tampa agora?', [{ id: 'abre', label: 'Abre logo, tô com pressa' }, { id: 'espera', label: 'Espera esfriar' }]);
    if (now === 'abre') {
      S.emit('smoke', TANK.x, TANK.y - 60, 14, { speed: 200, life: 1.6 }); S.boom('PSSSSHH!', TANK.x, TANK.y - 120, { size: 38, color: '#f4efe6' }); S.shake(0.4);
      S.oops('Espirrou água fervendo! Radiador quente nunca se abre.', 0.2, 'Abriu o radiador quente');
    }
    await S.hold({ duration: 1.8, label: 'Segura pra esperar esfriar', onProgress: (f) => { temp = 1 - f * 0.8; } });
    S.good('Esfriou. Agora dá pra mexer.');
    // 2. abraçadeiras
    S.step(1, 'Solta as duas abraçadeiras da mangueira.');
    for (let i = 0; i < 2; i++) {
      const c = await S.pick(clamps.filter((x) => !x.loose), { hintAfter: 3 });
      await S.turn({ obj: c, dir: -1, turns: 0.6, onProgress: (f, d) => { c.rot -= d * TAU * 0.3; } });
      c.loose = true; S.sfx('parafuso');
    }
    // 3. trocar
    S.step(2, 'Puxa a mangueira rachada e encaixa a nova.');
    await S.pick([hot], { hintAfter: 2 });
    oldGone = true; leaking = false; S.emit('drop', 640, 300, 10, { speed: 160, life: 1, color: '#5fd39a' });
    S.boom('PLOC!', 640, 200, { size: 30 });
    await S.pick([fresh], { hintAfter: 2 });
    await S.tween(fresh, { x: 640, y: 280, sx: 1.6, sy: 1.6 }, 500, eOut);
    fresh.visible = false; newOn = true; S.sfx('clique');
    // 4. apertar
    S.step(3, 'Aperta as abraçadeiras.');
    for (let i = 0; i < 2; i++) {
      const c = await S.pick(clamps.filter((x) => x.loose), { hintAfter: 2 });
      await S.turn({ obj: c, dir: 1, turns: 0.6, onProgress: (f, d) => { c.rot += d * TAU * 0.3; } });
      c.loose = false; S.sfx('parafuso');
    }
    // 5. completar (no nível entre MÍN e MÁX)
    S.step(4, 'Completa o reservatório com água e aditivo até a marca.');
    await S.pick([jug], { hintAfter: 2 });
    await S.tween(jug, { x: TANK.x - 120, y: TANK.y - 110, rot: 0.9 }, 400, eOut);
    await S.torque({ title: 'Nível da água', green: [0.62, 0.8], speed: 0.4, label: 'Segura pra despejar', onValue: (v) => { level = 0.12 + v * 0.85; if (Math.random() < 0.5) S.emit('drop', TANK.x - 60, TANK.y - 70, 1, { speed: 60, life: 0.6, color: '#5fd39a' }); } });
    await S.tween(jug, { x: 200, y: 640, rot: 0 }, 300, eIn);
    temp = 0.3;
    S.boom('SEM VAZAMENTO!', 640, 150, { size: 38, color: '#8fd3c1', fg: '#1d1410', life: 1.2 });
    S.good('Ponteiro no meio, sem poça embaixo!');
    await S.wait(800);
  },
};
