// Alternador (2D): medir a carga com o motor ligado (12 V = fraco), soltar o tensor da correia,
// soltar os 2 parafusos, trocar o alternador (pesado!), apertar no torque, passar a correia e medir de novo.
import { text } from '../scene/oficina-pixel.js';
import { shade } from './paintkit.js';
import { W, H, TAU, hgrad, vgrad, ink, slab, hexNut, backdrop, grime, warmLight, hose, label, contact, eIn, eOut } from './paintkit.js';

const ALT = { x: 560, y: 380 }, TEN = { x: 820, y: 250 }, MM = { x: 1090, y: 520 };

// ---------- pixel art nativa (grade 320x180; 1 pixel = 4 pontos) ----------
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dither = (pal, t, x, y) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(t * (pal.length - 1) + BAYER[y & 3][x & 3] / 16)))];
function bg(S, color) { // capô aberto: carroceria, grade, bloco do motor, polia do virabrequim, mangueira
  return S.pixBg((P) => {
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) P.set(x, y, dither(['#8f6a55', '#a5806a', '#b8937a'], 0.4 + y / 300, x, y));
    P.poly([[25, 8], [295, 8], [306, 158], [14, 158]], (x) => (x < 25 ? shade(color, 0.1) : x > 295 ? shade(color, -0.2) : color));
    P.rect(25, 4, 295, 10, shade(color, -0.45)); for (let x = 45; x < 285; x += 40) P.rect(x, 6, x + 24, 8, shade(color, -0.3)); P.line(282, 10, 270, 22, '#c9cfd1');
    for (let y = 20; y < 145; y++) for (let x = 33; x < 288; x++) P.set(x, y, (x + y) % 4 ? '#2b211c' : '#33261f');
    P.box(14, 158, 306, 172, '#2b2826'); for (let x = 22; x < 300; x += 6) P.rect(x, 161, x + 2, 169, '#1d1714');
    P.box(175, 75, 257, 140, '#7d8285', { dark: 3 }); for (let y = 83; y < 138; y += 7) P.rect(179, y, 253, y, '#6a6f72');           // bloco
    for (let y = 99; y < 136; y++) for (let x = 197; x < 234; x++) { const d = Math.hypot(x + 0.5 - 215, y + 0.5 - 117.5); if (d < 17.5) P.set(x, y, d > 16.5 ? '#3a3e40' : d < 5 ? '#4a4e52' : (x - 215) + (y - 117.5) < -6 ? '#b8bec0' : '#8d9496'); } // polia do virabrequim
    P.line(55, 35, 75, 55, '#2b2422', 6); P.line(75, 55, 65, 80, '#2b2422', 6);
  });
}
function altSprite(S, old) { // alternador em pixel: carcaça redonda com aletas, miolo, sujeira no velho, etiqueta
  return S.pixSprite(65, 65, (P) => {
    for (let y = 0; y < 65; y++) for (let x = 0; x < 65; x++) { const dx = x + 0.5 - 32.5, dy = y + 0.5 - 32.5, d = Math.hypot(dx, dy); if (d > 26) continue;
      const fin = d > 12.5 && d < 24 && Math.floor((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2) * 20) % 2 === 0;
      const base = old ? '#7a7570' : '#c9cfd1';
      P.set(x, y, d > 25 ? shade(base, -0.4) : d < 8.5 ? '#3a3533' : fin ? shade(base, -0.3) : dx + dy < -10 ? shade(base, 0.2) : base); }
    if (old) for (let k = 0; k < 14; k++) P.set(38 + Math.floor(Math.abs(Math.sin(k * 3.3)) * 12), 18 + Math.floor(Math.abs(Math.sin(k * 7.7)) * 8), '#2a1c10');
    const t = old ? '12V' : 'REVISADO'; P.rect(32 - Math.ceil(t.length * 2) - 1, 48, 32 + Math.ceil(t.length * 2), 54, '#1d1714'); text(P, t, 32 - Math.floor((t.length * 4 - 1) / 2), 49, old ? '#f1c43c' : '#8fe0a5');
  });
}

export default {
  title: 'Alternador',
  par: 80,
  steps: () => ['Medir', 'Soltar a correia', 'Soltar parafusos', 'Trocar', 'Apertar e medir'],
  async play(S, { car }) {
    S.setBg(bg(S, car.color || '#2ec4d6'));
    let volts = '-- V', beltOn = true;
    S.add({ z: 2, draw(g) { if (!beltOn) return; g.strokeStyle = '#1d1410'; g.lineWidth = 14; g.beginPath(); g.moveTo(ALT.x, ALT.y - 60); g.lineTo(TEN.x, TEN.y - 30); g.lineTo(890, 410); g.lineTo(ALT.x + 30, ALT.y + 58); g.closePath(); g.stroke(); } });
    const alt = S.add({ x: ALT.x, y: ALT.y, z: 3, hr: 105, img: altSprite(S, true) });
    const neu = S.add({ x: 230, y: 600, z: 6, sx: 0.5, sy: 0.5, hr: 60, img: altSprite(S, false) });
    S.add({ z: 1, draw(g) { contact(g, 230, 650, 80, 12, 0.4); } });
    const ten = S.add({ x: TEN.x, y: TEN.y, z: 4, hr: 40, rot: 0, img: S.pixSprite(25, 25, (P) => { P.ellipse(12.5, 12.5, 9.5, 9.5, '#e8e2d6'); P.ellipse(12.5, 12.5, 7.5, 7.5, '#d4cdbf'); P.poly([[10, 9], [15, 9], [17, 12.5], [15, 16], [10, 16], [8, 12.5]], (x) => (x < 11 ? '#c9cfd1' : '#8a9294')); }) });
    const bolts = [[-90, -60], [90, 60]].map(([dx, dy]) => S.add({ x: ALT.x + dx, y: ALT.y + dy, z: 5, hr: 30, rot: 0, img: S.pixSprite(15, 15, (P) => { P.poly([[4, 1], [11, 1], [14, 7.5], [11, 14], [4, 14], [1, 7.5]], (x) => (x < 5 ? '#eef2f3' : x > 10 ? '#8a9294' : '#c9cfd1')); P.ellipse(7.5, 7.5, 2.5, 2.5, '#6c7477'); }) }));
    const mm = S.add({ x: MM.x, y: MM.y, z: 6, hw: 80, hh: 110, img: S.pixSprite(45, 58, (P) => { P.box(2, 2, 42, 55, '#f1c43c', { dark: 3, bottom: 2 }); P.rect(2, 2, 42, 3, '#ffe08a'); P.rect(6, 6, 38, 18, '#2b2422'); P.ellipse(22.5, 34, 8, 8, '#3b3d40'); P.line(22, 34, 18, 29, '#f4efe6'); for (const [x, c] of [[13, '#c7453b'], [32, '#1d1410']]) P.ellipse(x, 48, 2.5, 2.5, c); }),
      draw(g) { g.fillStyle = '#8fd3c1'; g.fillRect(-58, -82, 116, 38); g.fillStyle = '#1d1410'; g.font = '800 26px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(volts, 0, -62); } });
    // 1
    S.step(0, 'Motor ligado. Mede a carga com o multímetro.');
    await S.pick([mm], { hintAfter: 2 });
    volts = '12,1 V'; S.squash(mm); S.sfx('clique');
    S.pop('12,1 V com motor ligado: o alternador não tá carregando (era pra dar uns 14 V).', 'info', 2400);
    await S.wait(1400);
    // 2
    S.step(1, 'Solta o tensor pra tirar a correia.');
    await S.pick([ten], { hintAfter: 2 });
    await S.turn({ obj: ten, dir: -1, turns: 0.6, onProgress: (f, d) => { ten.rot -= d * TAU; } });
    beltOn = false; S.sfx('parafuso'); S.boom('SOLTOU!', TEN.x, TEN.y - 90, { size: 24 });
    // 3
    S.step(2, 'Solta os 2 parafusos do alternador.');
    for (let i = 0; i < 2; i++) {
      const b = await S.pick(bolts.filter((x) => !x.done), { hintAfter: 3 });
      await S.turn({ obj: b, dir: -1, turns: 0.9, onProgress: (f, d) => { b.rot -= d * TAU; } });
      b.done = true; S.sfx('parafuso'); await S.tween(b, { x: 300 + i * 60, y: 680, sx: 0.6, sy: 0.6 }, 300, eOut);
    }
    // 4
    S.step(3, 'Tira o velho (pesado!) e põe o novo.');
    await S.pick([alt], { hintAfter: 2 });
    await S.hold({ at: alt, duration: 1.1, label: 'Segura pra tirar', onProgress: (f) => { alt.y = ALT.y - f * 40; } });
    await S.tween(alt, { x: 1500, y: 200, rot: 0.6 }, 500, eIn); alt.visible = false;
    await S.pick([neu], { hintAfter: 2 });
    await S.tween(neu, { x: ALT.x, y: ALT.y, sx: 1, sy: 1 }, 600, eOut); S.sfx('clique'); S.squash(neu);
    neu.z = 3; // no lugar do velho: parafusos, tensor e correia por cima
    // 5
    S.step(4, 'Aperta os parafusos, passa a correia e mede de novo.');
    for (const [i, b] of bolts.entries()) {
      await S.tween(b, { x: ALT.x + (i ? 90 : -90), y: ALT.y + (i ? 60 : -60), sx: 1, sy: 1 }, 250, eIn);
      await S.pick([b], { hintAfter: 2 });
      await S.torque({ title: 'Torque', obj: b, at: b, onValue: (v) => { b.rot = v * TAU; } });
    }
    await S.pick([ten], { hintAfter: 2 });
    await S.turn({ obj: ten, dir: 1, turns: 0.6, onProgress: (f, d) => { ten.rot += d * TAU; } });
    beltOn = true; S.sfx('clique');
    await S.pick([mm], { hintAfter: 2 });
    volts = '14,2 V'; S.squash(mm);
    S.boom('14,2 V!', 640, 150, { size: 44, color: '#8fd3c1', fg: '#1d1410', life: 1.2 });
    S.good('Carregando bonito!');
    await S.wait(800);
  },
};
