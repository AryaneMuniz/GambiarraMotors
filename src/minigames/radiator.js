// Mangueira do radiador (2D): esperar esfriar (abrir quente espirra!), soltar as abraçadeiras,
// trocar a mangueira rachada, apertar e completar a água com aditivo no nível certo.
import { text } from '../scene/oficina-pixel.js';
import { W, H, TAU, shade, hgrad, vgrad, ink, slab, backdrop, grime, warmLight, hose, label, contact, eIn, eOut } from './paintkit.js';

const RAD = { x: 300, y: 380 }, ENG = { x: 980, y: 400 }, TANK = { x: 640, y: 170 };
const A = { x: 420, y: 300 }, B = { x: 860, y: 330 }; // pontas da mangueira

// ---------- pixel art nativa (grade 320x180; 1 pixel = 4 pontos) ----------
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dither = (pal, t, x, y) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(t * (pal.length - 1) + BAYER[y & 3][x & 3] / 16)))];
function bg(S, color) { // capô aberto: radiador (colmeia) à esquerda, motor à direita, reservatório de expansão com MAX/MIN
  return S.pixBg((P) => {
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) P.set(x, y, dither(['#8f6a55', '#a5806a', '#b8937a'], 0.4 + y / 300, x, y));
    P.poly([[25, 8], [295, 8], [306, 158], [14, 158]], (x) => (x < 25 ? shade(color, 0.1) : x > 295 ? shade(color, -0.2) : color));
    P.rect(25, 4, 295, 10, shade(color, -0.45)); for (let x = 45; x < 285; x += 40) P.rect(x, 6, x + 24, 8, shade(color, -0.3)); P.line(282, 10, 270, 22, '#c9cfd1');
    for (let y = 20; y < 145; y++) for (let x = 33; x < 288; x++) P.set(x, y, (x + y) % 4 ? '#2b211c' : '#33261f');
    P.box(14, 158, 306, 172, '#2b2826'); for (let x = 22; x < 300; x += 6) P.rect(x, 161, x + 2, 169, '#1d1714');
    P.box(42, 47, 100, 142, '#4a4f52', { dark: 3 }); for (let y = 51; y < 140; y += 3) P.rect(45, y, 96, y, '#2a2e30'); for (let x = 48; x < 98; x += 5) P.rect(x, 50, x, 139, '#3a3e40'); // radiador
    P.box(210, 57, 280, 140, '#7d8285', { dark: 3 }); for (let y = 65; y < 138; y += 7) P.rect(214, y, 276, y, '#6a6f72');                // motor
    P.box(142, 27, 177, 62, '#e8e0cf'); P.rect(143, 28, 176, 29, '#f8f4ea');                                                               // reservatório
    for (const [t, y] of [['MAX', 35], ['MIN', 53]]) { P.rect(167, y, 176, y, '#1d1410'); text(P, t, 180, y - 2, '#f4efe6'); }
  });
}
const hosePts = () => [[A.x, A.y], [A.x + 140, A.y - 90], [B.x - 160, B.y + 80], [B.x, B.y]];

export default {
  title: 'Mangueira do radiador',
  par: 70,
  steps: () => ['Esfriar', 'Soltar abraçadeiras', 'Trocar a mangueira', 'Apertar', 'Completar a água', 'Testar'],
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
    const clamps = [A, B].map((p) => S.add({ x: p.x, y: p.y, z: 5, hr: 34, rot: 0, img: S.pixSprite(20, 20, (P) => { for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) { const d = Math.hypot((x + 0.5 - 9) / 6.5, (y + 0.5 - 10) / 7.5); if (d > 0.72 && d < 1) P.set(x, y, x < 8 ? '#eef2f3' : '#c9cfd1'); } P.box(13, 7, 18, 12, '#9aa1a3');
        }) }));
    const fresh = S.add({ x: 1080, y: 640, z: 6, hw: 110, hh: 30, img: S.pixSprite(65, 20, (P) => { for (let t = 0; t <= 1; t += 0.01) { const x = 5 + t * 55, y = 10 + Math.sin(t * Math.PI * 2) * 4; P.ellipse(x, y, 4, 4, '#3a3330'); P.set(Math.round(x), Math.round(y - 3), '#55504c'); } }) });
    const jug = S.add({ x: 200, y: 640, z: 6, hw: 50, hh: 60, img: S.pixSprite(33, 38, (P) => { P.box(2, 6, 30, 35, '#5fd39a', { dark: 3, bottom: 2 }); P.box(10, 1, 18, 6, '#2b8a5a'); P.rect(4, 6, 4, 35, '#8fe8b8'); P.rect(2, 16, 30, 24, '#f4efe6'); text(P, 'ADITIVO', 3, 18, '#1d1410'); }) });

    // 1. esfriar
    S.step(0, 'O motor tá fervendo (110°C)! Espera esfriar antes de mexer.');
    // sem cartão: a tampinha do reservatório solta vapor; tocar nela quente = espirra água fervendo. O certo é segurar pra esperar esfriar.
    const cap = S.add({ x: TANK.x, y: TANK.y - 70, z: 6, hr: 26, img: S.pixSprite(14, 9, (P) => { P.box(1, 2, 12, 8, '#2b2422'); P.rect(1, 2, 12, 3, '#c7453b'); P.rect(5, 0, 8, 2, '#2b2422'); }) });
    const steam = S.tick(() => { if (temp > 0.5 && Math.random() < 0.15) S.emit('smoke', TANK.x + (Math.random() - 0.5) * 20, TANK.y - 80, 1, { speed: 50, life: 1.2, size: 8, angle: -Math.PI / 2, spread: 0.5 }); });
    await S.task((done) => {
      let t = 0, burned = false; const dur = 1.8;
      S.showHold('Segura pra esperar esfriar');
      const off = S.setInput({ down(pt) { if (S.hitObj(cap, pt) && temp > 0.5) {
        S.emit('smoke', TANK.x, TANK.y - 60, 14, { speed: 200, life: 1.6 }); S.boom('PSSSSHH!', TANK.x, TANK.y - 120, { size: 38, color: '#f4efe6' }); S.shake(0.4);
        S.oops(burned ? 'Ainda tá fervendo!' : 'Espirrou água fervendo! Radiador quente nunca se abre.', burned ? 0.05 : 0.2, 'Abriu o radiador quente', cap); burned = true; } } });
      const offT = S.tick((dt) => { if (S.btnPressed && !S.latch) { t += dt; temp = 1 - Math.min(1, t / dur) * 0.8; S.holdProgress(Math.min(1, t / dur)); if (t >= dur) done(); } });
      return () => { off(); offT(); S.hideHold(); };
    });
    steam();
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
    S.step(5, 'Dá a partida: a temperatura tem que ficar no meio.');
    await S.finalTest({ kind: 'temp' });
    S.good('Ponteiro no meio, sem poça embaixo!');
    await S.wait(800);
  },
};
