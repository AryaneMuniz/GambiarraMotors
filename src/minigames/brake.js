// Pastilha de freio (2D): soltar os 2 parafusos da pinça, tirar as pastilhas gastas,
// pôr as novas com a LONA virada pro disco, fechar a pinça no torque e bombear o pedal.
import { text } from '../scene/oficina-pixel.js';
import { W, H, TAU, shade, hgrad, vgrad, ink, slab, hexNut, backdrop, grime, warmLight, hose, label, contact, eIn, eOut } from './paintkit.js';

const D = { x: 520, y: 380, r: 230 }, CAL = { x: 790, y: 380 };

// ---------- pixel art nativa (grade 320x180; 1 pixel = 4 pontos) ----------
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dither = (pal, t, x, y) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(t * (pal.length - 1) + BAYER[y & 3][x & 3] / 16)))];
function bg(S, color) { // roda tirada: para-lama do carro em cima, manga de eixo, disco de freio com riscos, cubo e porcas
  return S.pixBg((P) => {
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) P.set(x, y, dither(['#7d5a47', '#8f6a55', '#a5806a'], 0.3 + y / 260, x, y));
    const dx0 = 130, dy0 = 95;
    for (let y = 0; y < 120; y++) for (let x = 0; x < 320; x++) { const d = Math.hypot(x + 0.5 - dx0, y + 0.5 - (dy0 + 15)); const a = Math.atan2(y + 0.5 - (dy0 + 15), x + 0.5 - dx0); if (d > 86 && d < 104 && a < -0.15 && a > -2.99) P.set(x, y, d < 88 || d > 102 ? '#1d1410' : d < 92 ? shade(color, 0.2) : color); } // para-lama
    P.box(115, 80, 145, 110, '#5f6668'); // manga de eixo
    for (let y = 30; y < 160; y++) for (let x = 65; x < 195; x++) { const d = Math.hypot(x + 0.5 - dx0, y + 0.5 - dy0); if (d > 57.5) continue;
      let c = d > 56 ? '#3a3e40' : d < 26 ? (d > 25 ? '#3a3e40' : (x - dx0) + (y - dy0) < -12 ? '#8a9194' : '#6f7678') : (x - dx0) + (y - dy0) < -40 ? '#c3c9cb' : (x - dx0) + (y - dy0) < 20 ? '#a9b0b2' : '#8a9194';
      if (d > 30 && d < 56 && Math.round(d) % 3 === 0) c = shade(c, -0.12); P.set(x, y, c); }               // disco com riscos de uso
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2, x = dx0 + Math.cos(a) * 15.5, y = dy0 + Math.sin(a) * 15.5; P.poly([[x - 2, y - 3], [x + 2, y - 3], [x + 3.5, y], [x + 2, y + 3], [x - 2, y + 3], [x - 3.5, y]], (px) => (px < x ? '#e4e9ea' : '#a9b0b2')); }
    P.line(207, 65, 232, 40, '#2b2422', 3); P.line(232, 40, 262, 45, '#2b2422', 3); // flexível do freio
  });
}
function padSprite(S, worn) { // pastilha em pixel: chapa de aço + lona marrom do lado esquerdo (gasta = fininha, com o aviso vermelho)
  return S.pixSprite(18, 65, (P) => {
    P.box(8, 3, 14, 61, '#7a8083'); P.rect(8, 3, 8, 61, '#a9b0b2');
    const t = worn ? 1 : 4; P.rect(8 - t, 7, 7, 57, worn ? '#3a2e28' : '#5a4a3a'); for (let y = 10; y < 56; y += 5) P.set(8 - t, y, worn ? '#2a201c' : '#6e5a48');
    if (worn) P.rect(8, 27, 9, 37, '#c7453b');
  });
}

export default {
  title: 'Pastilha de freio',
  par: 70,
  steps: () => ['Soltar a pinça', 'Tirar as gastas', 'Pôr as novas', 'Fechar a pinça', 'Bombear o pedal'],
  async play(S, { car }) {
    S.setBg(bg(S, car.color || '#2ec4d6'));
    const padsOld = [S.add({ x: CAL.x - 40, y: CAL.y, z: 3, hw: 22, hh: 110, img: padSprite(S, true) }), S.add({ x: CAL.x + 20, y: CAL.y, z: 3, rot: Math.PI, hw: 22, hh: 110, img: padSprite(S, true) })];
    const padsNew = [S.add({ x: 1060, y: 610, z: 6, rot: 1.57, sx: 0.7, sy: 0.7, hw: 90, hh: 22, img: padSprite(S, false) }), S.add({ x: 1180, y: 610, z: 6, rot: 1.57, sx: 0.7, sy: 0.7, hw: 90, hh: 22, img: padSprite(S, false) })];
    S.add({ z: 1, draw(g) { contact(g, 1120, 650, 140, 14, 0.4); } });
    const caliper = S.add({ x: CAL.x, y: CAL.y, z: 4, hw: 70, hh: 140, home: { ...CAL }, img: S.pixSprite(45, 80, (P) => { // pinça vermelha com "FREIO" de pé
      P.box(4, 4, 40, 75, '#c7453b', { dark: 3, bottom: 2 }); P.rect(5, 5, 39, 6, '#e0554a');
      'FREIO'.split('').forEach((ch, k) => text(P, ch, 21, 24 + k * 6, '#f4efe6'));
        }) });
    const bolts = [-110, 110].map((dy) => S.add({ x: CAL.x + 60, y: CAL.y + dy, z: 5, hr: 30, rot: 0, img: S.pixSprite(15, 15, (P) => { P.poly([[4, 1], [11, 1], [14, 7.5], [11, 14], [4, 14], [1, 7.5]], (x) => (x < 5 ? '#eef2f3' : x > 10 ? '#8a9294' : '#c9cfd1')); P.ellipse(7.5, 7.5, 2.5, 2.5, '#6c7477'); }) }));

    // 1. soltar a pinça
    S.step(0, 'Solta os 2 parafusos da pinça vermelha.');
    for (let i = 0; i < 2; i++) {
      const b = await S.pick(bolts.filter((x) => !x.done), { hintAfter: 3 });
      await S.turn({ obj: b, dir: -1, turns: 0.9, onProgress: (f, d) => { b.rot -= d * TAU; } });
      S.sfx('parafuso'); b.done = true; await S.tween(b, { x: b.x + 120, y: 660, sx: 0.6, sy: 0.6 }, 300, eOut);
    }
    S.say('Levanta a pinça.');
    await S.pick([caliper], { hintAfter: 2 });
    await S.tween(caliper, { x: CAL.x + 230, y: CAL.y - 160, rot: 0.35 }, 500, eOut);
    // 2. tirar as gastas
    S.step(1, 'Tira as duas pastilhas gastas. Olha a lona, no talo!');
    for (let i = 0; i < 2; i++) {
      const p = await S.pick(padsOld.filter((x) => x.visible !== false), { hintAfter: 2 });
      await S.tween(p, { x: 120 + i * 60, y: 660, rot: 1.57, sx: 0.7, sy: 0.7 }, 400, eOut);
    }
    // 3. novas: lona pro disco
    S.step(2, 'Põe as novas: a LONA (parte marrom) vai virada pro DISCO.');
    // sem cartão: a pastilha chega às vezes virada errado; toca nela pra virar e aperta Encaixar
    let wrongOnce = false;
    for (let i = 0; i < 2; i++) {
      const p = await S.pick(padsNew.filter((x) => !x.placed), { hintAfter: 2 });
      p.placed = true;
      const right = i ? Math.PI : 0, start = Math.random() < 0.5 ? right : right + Math.PI;
      await S.tween(p, { x: CAL.x - 40 + i * 60, y: CAL.y, rot: start, sx: 1, sy: 1 }, 500, eOut);
      Object.assign(p, { hw: 22, hh: 110 });
      S.say('Toca na pastilha pra virar. Lona (marrom) pro DISCO. Depois toca na pinça pra encaixar.');
      await S.task((done) => {
        const offH = S.hints([caliper]);
        const off = S.setInput({ down(pt) { if (S.hitObj(p, pt)) { p.rot += Math.PI; S.squash(p); S.sfx('clique'); } else if (S.hitObj(caliper, pt)) { S.sfx('clique'); S.squash(caliper); done(); } } });
        return () => { offH(); off(); };
      });
      const ok = Math.abs((((p.rot - right) % TAU) + TAU) % TAU) < 0.1 || Math.abs((((p.rot - right) % TAU) + TAU) % TAU - TAU) < 0.1;
      p.z = 3; // pastilha fica dentro da pinça (a pinça fecha por cima)
      if (ok) S.good('Isso! Lona encostando no disco.');
      else { S.oops('Ao contrário é ferro raspando no disco! A lona vai virada pro disco.', wrongOnce ? 0.1 : 0.2, 'Pastilha com a lona virada errado', p); wrongOnce = true; await S.tween(p, { rot: right }, 250, eOut); }
    }
    // 4. fechar a pinça
    S.step(3, 'Volta a pinça e aperta os parafusos no torque.');
    await S.pick([caliper], { hintAfter: 2 });
    await S.tween(caliper, { ...caliper.home, rot: 0 }, 500, eIn);
    S.squash(caliper); S.sfx('clique');
    for (const [i, b] of bolts.entries()) {
      await S.tween(b, { x: CAL.x + 60, y: CAL.y + (i ? 110 : -110), sx: 1, sy: 1 }, 250, eOut);
      await S.pick([b], { hintAfter: 2 });
      await S.torque({ title: 'Torque do parafuso', obj: b, at: b, onValue: (v) => { b.rot = v * TAU; } });
    }
    // 5. bombear o pedal
    S.step(4, 'Bombeia o pedal até ficar firme.');
    const pedal = S.add({ x: 1110, y: 560, z: 6, hw: 60, hh: 80, img: S.pixSprite(22, 30, (P) => { // pedal de freio: braço de metal e sapata de borracha
      P.rect(9, 0, 12, 14, '#8a8f96'); P.rect(12, 0, 12, 14, '#5a5f66'); P.box(2, 14, 19, 27, '#2a2a2e'); for (let y = 16; y <= 25; y += 3) P.rect(4, y, 17, y, '#4a4a50'); }) });
    S.onPedal = (f) => { pedal.y = 560 + Math.abs(Math.sin(f * 15)) * 18; };
    await S.hold({ at: pedal, duration: 1.6, label: 'Segura pra bombear o pedal', sfx: 'catraca', sfxEvery: 0.4, onProgress: (f) => { caliper.y = CAL.y + Math.sin(f * 30) * 3; S.onPedal(f); } });
    caliper.y = CAL.y;
    S.boom('FIRME!', 640, 150, { size: 44, color: '#8fd3c1', fg: '#1d1410', life: 1.2 });
    S.good('Freio novinho. Para na moeda!');
    await S.wait(800);
  },
};
