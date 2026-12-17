// Junta do cabeçote (2D pintado): parafusos na ORDEM, levantar, trocar junta, raspar carvão, reapertar cruzado no torque.
import { text } from '../scene/oficina-pixel.js';
import { W, H, TAU, shade, rr, hgrad, vgrad, ink, slab, metal, hexNut, backdrop, grime, warmLight, hose, label, brushIn, fillShaded, rect, contact, eIn, eOut, lerp } from './paintkit.js';

const CX = 640, CY = 390, CYL = [400, 560, 720, 880], BX = [340, 490, 640, 790, 940], BY = [320, 460];

// ---------- pixel art nativa (grade 320x180; 1 pixel = 4 pontos) ----------
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dither = (pal, t, x, y) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(t * (pal.length - 1) + BAYER[y & 3][x & 3] / 16)))];
const g4 = (v) => v / 4; // ponto da cena -> pixel da grade
function bg(S, color) { // motor aberto visto de cima: capô aberto, para-lamas, bloco com os 4 cilindros e os furos, bandeja de parafusos
  return S.pixBg((P) => {
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) P.set(x, y, dither(['#1d1512', '#2b1f1a', '#3a2a22'], 0.35 + 0.4 * Math.sin(x / 320 * Math.PI), x, y));
    for (const [x0, x1] of [[0, 29], [290, 319]]) { P.rect(x0, 0, x1, 179, color); P.rect(x0 + 17, 0, x0 + 18, 179, shade(color, 0.25)); P.rect(x0 === 0 ? x1 : x0, 0, x0 === 0 ? x1 : x0, 179, shade(color, -0.35)); }
    P.rect(0, 0, 319, 6, shade(color, -0.45)); for (let x = 50; x < 280; x += 40) P.rect(x, 1, x + 24, 4, shade(color, -0.3)); // capô aberto
    P.line(38, 30, 57, 50, '#2b2422', 6); P.line(57, 50, 45, 105, '#2b2422', 6); P.line(45, 105, 60, 150, '#2b2422', 6);   // mangueira
    // bloco: face de cima (deck) e a frente mais escura
    for (let y = 57; y < 140; y++) for (let x = 55; x < 265; x++) P.set(x, y, dither(['#5f6466', '#6d7275', '#7d8285'], 0.3 + (x - 55) / 210 * 0.5, x, y));
    P.rect(55, 57, 264, 58, '#8d9294'); P.rect(55, 140, 264, 157, '#4a4e50'); P.rect(55, 140, 264, 141, '#3a3e40');
    for (let k = 0; k < 20; k++) P.set(60 + Math.floor(Math.abs(Math.sin(k * 5.3)) * 200), 60 + Math.floor(Math.abs(Math.sin(k * 2.9)) * 78), '#4a4e50');
    // cilindros com pistões (luz de cima-esquerda)
    for (const x of [100, 140, 180, 220]) for (let y = 80; y < 116; y++) for (let xx = x - 17; xx <= x + 17; xx++) {
      const dx = xx + 0.5 - x, dy = y + 0.5 - 97.5, d = Math.hypot(dx, dy); if (d > 16.5) continue;
      P.set(xx, y, d > 14.5 ? '#2b2422' : Math.abs(d - 6.5) < 0.5 ? '#7d8487' : dx + dy < -9 ? '#e8eced' : dx + dy < 6 ? '#b8bec0' : '#8a9194');
    }
    // furos dos parafusos e de água
    for (const x of [85, 122.5, 160, 197.5, 235]) for (const y of [80, 115]) P.ellipse(x, y, 3.5, 3.5, '#1d1410');
    for (let i = 0; i < 9; i++) { P.ellipse(82.5 + i * 19.5, 67, 3, 1.5, '#20303a'); P.ellipse(82.5 + i * 19.5, 128, 3, 1.5, '#20303a'); }
    // bandeja vermelha dos parafusos
    P.box(57, 160, 262, 175, '#c7453b', { dark: 3, bottom: 2 }); P.rect(61, 163, 258, 172, '#5a1f18');
  });
}
function gasketSprite(S, burnt) { // junta em pixel: chapa com furos dos cilindros e dos parafusos, anel em volta de cada cilindro; queimada = mancha preta
  return S.pixSprite(215, 75, (P) => {
    const base = burnt ? '#8e9597' : '#c0c6c8';
    for (let y = 5; y <= 70; y++) for (let x = 5; x <= 210; x++) { const cx = Math.max(10, Math.min(205, x)), cy = Math.max(10, Math.min(65, y)); if (Math.hypot(x - cx, y - cy) > 5.5) continue; P.set(x, y, (x + y) % 7 === 0 ? shade(base, -0.08) : y < 12 ? shade(base, 0.12) : base); }
    if (burnt) for (let y = 15; y < 60; y++) for (let x = 90; x < 125; x++) { const d = Math.hypot((x - 107.5) / 17, (y - 37.5) / 22); if (d < 1) P.set(x, y, d < 0.5 ? '#140a05' : (x + y) % 2 ? '#5a2d0f' : '#3a1d0a'); }
    for (const cx of [47.5, 87.5, 127.5, 167.5]) for (let y = 15; y < 61; y++) for (let x = cx - 20; x <= cx + 20; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - 37.5); if (d < 16.5) P.clear(x, y); else if (d < 18) P.set(x, y, shade(base, 0.35)); }
    for (const x of [32.5, 70, 107.5, 145, 182.5]) for (const y of [20, 55]) for (let yy = y - 4; yy <= y + 4; yy++) for (let xx = x - 4; xx <= x + 4; xx++) if (Math.hypot(xx + 0.5 - x, yy + 0.5 - y) < 3.8) P.clear(xx, yy);
    if (!burnt) text(P, 'NOVA', 180, 62, '#3f9b5a');
  });
}

export default {
  title: 'Junta do cabeçote',
  par: 120,
  steps: () => ['Soltar parafusos', 'Levantar', 'Junta velha', 'Limpar', 'Junta nova', 'Reapertar', 'Testar'],
  async play(S, { car }) {
    S.setBg(bg(S, car.color || '#2ec4d6'));
    // carvão nos pistões (fica embaixo da junta/cabeçote)
    const spots = [];
    for (let i = 0; i < 6; i++) {
      const cx = CYL[i % 4] + (Math.random() - 0.5) * 50, cy = CY + (Math.random() - 0.5) * 50, r = 18 + Math.random() * 14;
      spots.push(S.add({ x: cx, y: cy, z: 1, hr: r + 10, hp: 1, seed: Math.random() * 9, draw(g, o) {
        g.globalAlpha = Math.max(0, o.hp); g.fillStyle = '#1d1410';
        for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(Math.cos(o.seed + k * 1.3) * r * 0.45, Math.sin(o.seed + k * 2.1) * r * 0.4, r * (0.45 + (k % 3) * 0.15), 0, TAU); g.fill(); }
      } }));
    }
    const gasket = S.add({ x: CX, y: CY, z: 2, img: gasketSprite(S, true), hw: 410, hh: 130 });
    const headImg = S.pixSprite(220, 80, (P) => { // cabeçote em pixel: bloco claro, tampa de válvulas vermelha "16V", poços das velas, cabeças dos parafusos
      P.box(5, 7, 215, 74, '#b8bec0', { dark: 4, bottom: 3 }); P.rect(5, 7, 215, 8, '#d8dcdd');
      for (let k = 0; k < 24; k++) P.set(8 + Math.floor(Math.abs(Math.sin(k * 4.1)) * 205), 10 + Math.floor(Math.abs(Math.sin(k * 6.7)) * 62), '#8e9597');
      P.box(28, 25, 192, 57, '#c7453b', { dark: 3, bottom: 2 }); P.rect(29, 26, 191, 27, '#e0554a'); text(P, '16V', 168, 47, '#f1c43c');
      for (const x of [35, 75, 115, 155]) P.ellipse(x, 41, 4, 4, '#2b2422');
      for (const x of [35, 72.5, 110, 147.5, 185]) for (const y of [22.5, 57.5]) P.ellipse(x, y, 5, 5, '#4a4440');
    });
    const head = S.add({ x: CX, y: CY, z: 3, img: headImg });
    // fumacinha da junta queimada vazando
    const offSmoke = S.tick(() => { if (Math.random() < (S.low ? 0.04 : 0.1)) S.emit('smoke', CX + (Math.random() - 0.5) * 40, CY + 130, 1, { speed: 40, life: 1.6, size: 10, angle: -Math.PI / 2, spread: 0.6 }); });
    const nutImg = S.pixSprite(15, 15, (P) => { P.poly([[4, 1], [11, 1], [14, 7.5], [11, 14], [4, 14], [1, 7.5]], (x) => (x < 5 ? '#c9cfd1' : x > 10 ? '#6c7477' : '#9aa0a6')); P.ellipse(7.5, 7.5, 2.5, 2.5, '#4a4e52'); });
    const bolts = [];
    BY.forEach((y) => BX.forEach((x) => { const b = S.add({ x, y, z: 5, img: nutImg, hr: 30 }); b.home = { x, y }; bolts.push(b); }));
    // índice = linha*5 + coluna. Soltar: de fora pra dentro cruzando. Apertar: o contrário.
    const loosen = [0, 9, 4, 5, 1, 8, 3, 6, 2, 7];
    const tighten = [...loosen].reverse();
    let nums = new Map();
    S.overlay((g) => { for (const [b, n] of nums) { const x = b.x + 30, y = b.y - 30; g.beginPath(); g.arc(x, y, 14, 0, TAU); g.fillStyle = '#ffdf00'; g.fill(); ink(g, 2); label(g, String(n), x, y + 1, { size: 14, color: '#1d1410', stroke: null }); } });

    const orderRun = async (order, tight) => {
      nums = new Map(order.map((bi, n) => [bolts[bi], n + 1]));
      if (tight) { bolts.forEach((b) => { b.visible = true; }); await Promise.all(bolts.map((b) => S.tween(b, { x: b.home.x, y: b.home.y, rot: 0 }, 400, eOut))); }
      for (let n = 0; n < order.length; n++) {
        const want = bolts[order[n]];
        const cand = order.slice(n).map((i) => bolts[i]);
        let b = await S.pick(cand, { hint: false });
        while (b !== want) {
          S.oops(tight ? 'Fora da ordem! Do meio pra fora, cruzando.' : 'Fora da ordem! De fora pra dentro, cruzando.', 0.04, tight ? 'Reapertou fora da sequência' : 'Soltou fora da ordem', b);
          b = await S.pick(cand, { hint: false });
        }
        if (!tight) {
          await S.turn({ obj: b, dir: -1, turns: 0.6, onProgress: (f, d) => { b.rot -= d * TAU; } });
          S.sfx('parafuso');
          S.tween(b, { x: 280 + n * 80, y: 670, rot: b.rot + 4 }, 350, eIn);
        } else {
          await S.torque({ green: [0.6, 0.78], speed: 0.85, at: b, obj: b, onValue: (v) => { b.rot = -v * 4; } });
        }
        nums.delete(b);
      }
      nums = new Map();
    };
    // 1. soltar
    S.step(0, 'Solta os 10 parafusos na ORDEM: de fora pra dentro, cruzando (siga os números).');
    await orderRun(loosen, false);
    S.good('Todos soltos!');
    // 2. levantar
    S.step(1, 'Levanta o cabeçote. Pesadão! Segura.');
    await S.hold({ at: head, duration: 1.8, label: 'Segura pra levantar', onProgress: (f) => { head.y = CY - f * 40; head.sx = head.sy = 1 + f * 0.04; } });
    S.boom('UUUF!', 1000, 160, { size: 30 });
    await S.tween(head, { y: -260 }, 600, eIn);
    offSmoke();
    // 3. junta velha
    S.step(2, 'Olha a junta: queimada entre os cilindros! Puxa ela fora.');
    S.emit('smoke', CX, CY, 14, { speed: 80, life: 1.4, size: 14 });
    S.boom('ECA!', CX + 120, CY - 120, { size: 26, color: '#f4efe6', fg: '#5a2a12' });
    await S.pick([gasket], { hintAfter: 3 });
    await S.tween(gasket, { x: 1700, y: 300, rot: 0.4 }, 500, eIn);
    gasket.visible = false;
    // 4. limpar carvão
    S.step(3, 'Raspa a carbonização: passa a espátula nas manchas pretas.');
    S.cursor = 'scraper';
    await S.task((done) => {
      let lastS = 0;
      const scrub = (p) => {
        for (const s of spots) {
          if (s.hp <= 0 || Math.hypot(p.x - s.x, p.y - s.y) > s.hr + 8) continue;
          s.hp -= 0.12; if (Math.random() < 0.5) S.emit('flake', p.x, p.y, 2, { color: '#1d1410', speed: 160, size: 3, floor: 560 });
          if (S.time - lastS > 0.18) { lastS = S.time; S.sfx('clique'); if (Math.random() < 0.3) S.boom('SCRITCH!', p.x + 80, p.y - 70, { size: 18, life: 0.5 }); }
          if (s.hp <= 0) { s.visible = false; S.emit('puff', s.x, s.y, 4, { speed: 60, life: 0.5, size: 8 }); }
        }
        if (!spots.some((s) => s.hp > 0)) done();
      };
      const off = S.setInput({ down: scrub, move: scrub });
      const un = S.hints(spots.filter((s) => s.hp > 0));
      return () => { off(); un(); };
    });
    S.cursor = 'hand';
    S.good('Lisinho!', 'clique'); S.boom('BRILHANDO!', CX, 220, { size: 28, color: '#8fd3c1', fg: '#1d1410' });
    // 5. junta nova
    S.step(4, 'Pega a junta nova (na direita).');
    Object.assign(gasket, { img: gasketSprite(S, false), visible: true, x: 1140, y: 560, rot: 0.2, sx: 0.3, sy: 0.3, hw: 100, hh: 60 });
    await S.pick([gasket], { hintAfter: 2 });
    await S.tween(gasket, { x: CX, y: CY, rot: 0, sx: 1, sy: 1 }, 600, eOut);
    S.boom('PLÁ!', CX + 300, CY - 120, { size: 24 });
    S.say('Desce o cabeçote com cuidado.');
    await S.tween(head, { y: CY - 40 }, 600, eOut);
    await S.hold({ at: head, duration: 1.2, label: 'Segura pra descer', onProgress: (f) => { head.y = CY - 40 + f * 40; head.sx = head.sy = 1.04 - f * 0.04; } });
    S.boom('TUM!', CX + 380, CY - 150, { size: 28 }); S.shake(0.25);
    // 6. reapertar
    S.step(5, 'Reaperta do MEIO pra FORA, cruzando, cada um no torque verde.');
    await orderRun(tighten, true);
    S.step(6, 'Dá a partida: a temperatura tem que ficar no meio.');
    await S.finalTest({ kind: 'temp' });
    S.good('Temperatura no meio, sem fumaça branca!');
    S.boom('VRUUM!', CX, 160, { size: 44, life: 1.2 });
    await S.wait(900);
  },
};
