// Bateria (2D pintado): medir no multímetro, soltar NEGATIVO primeiro, trocar, ligar POSITIVO primeiro.
import { text } from '../scene/oficina-pixel.js';
import { W, H, TAU, shade, rr, hgrad, vgrad, ink, slab, metal, hexNut, backdrop, grime, warmLight, hose, label, brushIn, fillShaded, rect, contact, eIn, eOut, lerp } from './paintkit.js';

const BAT = { x: 600, y: 390 }, TP = { x: 505, y: 286 }, TN = { x: 697, y: 286 }, MM = { x: 1085, y: 585 };

// ---------- pixel art nativa (grade 320x180; 1 pixel = 4 pontos) ----------
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dither = (pal, t, x, y) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(t * (pal.length - 1) + BAYER[y & 3][x & 3] / 16)))];
function bg(S, color) { // frente do carro com o capô aberto, close no cofre: bateria no meio, motor à direita, reservatório à esquerda
  return S.pixBg((P) => {
    const WALL = ['#8f6a55', '#a5806a', '#b8937a'];
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) P.set(x, y, y < 150 ? dither(WALL, 0.4 + y / 300, x, y) : (x * 5 + y * 3) % 13 === 0 ? '#97705a' : '#a5806a');
    const hi = shade(color, 0.08), lo = shade(color, -0.15);
    // carroceria em volta do cofre + capô levantado lá em cima
    P.poly([[30, 4], [290, 4], [314, 150], [6, 150]], (x) => (x < 30 ? hi : x > 290 ? lo : color));
    P.rect(30, 0, 290, 8, shade(color, -0.45)); for (let x = 50; x < 280; x += 40) P.rect(x, 2, x + 24, 6, shade(color, -0.32)); // capô (parte de baixo)
    P.line(276, 8, 258, 30, '#c9cfd1');
    P.rect(52, 15, 297, 132, '#2b211c'); for (let y = 16; y < 132; y += 2) for (let x = 53 + (y % 4); x < 297; x += 4) P.set(x, y, '#33261f'); // cofre escuro
    // faróis nos cantos de baixo e para-choque
    for (const cx of [28, 292]) { P.ellipse(cx, 138, 12, 8, '#f4efe6'); P.ellipse(cx, 138, 7, 5, '#fff6c8'); }
    P.box(6, 150, 314, 158, '#c9cfd1'); P.rect(6, 150, 314, 150, '#eef2f3');
    // motor ao fundo à direita, reservatório à esquerda, mangueiras
    P.box(215, 37, 287, 102, '#7d8285', { dark: 3 }); for (let y = 45; y < 100; y += 7) P.rect(219, y, 282, y, '#6a6f72');
    P.box(62, 35, 79, 62, '#e8e0cf'); P.rect(64, 48, 77, 60, '#7fc3d8');
    P.line(60, 30, 80, 55, '#2b2422', 5); P.line(80, 55, 65, 95, '#2b2422', 5); P.line(65, 95, 85, 125, '#2b2422', 5);
    P.line(215, 75, 200, 90, '#2b2422', 4); P.line(200, 90, 210, 115, '#2b2422', 4);
    // bandeja da bateria
    P.box(100, 125, 200, 131, '#3b3d40');
  });
}
function batterySprite(S, col, txt, sub) { // bateria em pixel: caixa escura, rótulo colorido com faixa amarela, bornes + e −
  return S.pixSprite(100, 75, (P) => {
    P.box(6, 20, 88, 72, '#2d2a28', { dark: 4, bottom: 2 }); P.rect(6, 20, 88, 23, '#3d3a38');
    P.rect(9, 27, 85, 57, col); P.rect(9, 27, 85, 28, shade(col, 0.25)); P.rect(9, 47, 85, 51, '#f1c43c');
    text(P, txt, 47 - Math.floor((txt.length * 4 - 1) / 2), 33, '#f4efe6'); text(P, sub, 47 - Math.floor((sub.length * 4 - 1) / 2), 53, '#f4efe6');
    for (const [x, c] of [[26, '#c7453b'], [74, '#2b2422']]) { P.ellipse(x, 18, 7, 3, c); P.box(x - 3, 9, x + 3, 17, '#c9a86a'); P.rect(x - 3, 9, x + 3, 9, '#e8cf8f'); }
    P.rect(24, 2, 28, 3, '#ff8a7a'); P.rect(25, 1, 27, 4, '#ff8a7a'); P.rect(72, 2, 76, 3, '#f4efe6'); // + e −
  });
}

export default {
  title: 'Troca de bateria',
  par: 60,
  steps: () => ['Medir', 'Soltar polos', 'Tirar a velha', 'Pôr a nova', 'Ligar polos', 'Testar'],
  async play(S, { car }) {
    S.setBg(bg(S, car.color || '#2ec4d6'));
    const old = S.add({ x: BAT.x, y: BAT.y, z: 2, img: batterySprite(S, '#2f5fae', 'PILHA FORTE', '45AH 12V'), hw: 170, hh: 110 });
    const nb = S.add({ x: 190, y: 640, z: 2, sx: 0.55, sy: 0.55, img: batterySprite(S, '#3f9b5a', 'NOVA 60AH', 'ZERADA 12V'), hw: 100, hh: 75 });
    const posT = S.add({ x: TP.x, y: TP.y, hr: 38, z: 0 }), negT = S.add({ x: TN.x, y: TN.y, hr: 38, z: 0 });
    const nut = S.pixSprite(10, 10, (P) => { P.poly([[3, 1], [7, 1], [9, 5], [7, 9], [3, 9], [1, 5]], (x) => (x < 4 ? '#e4e9ea' : x > 6 ? '#8a9294' : '#c9cfd1')); P.rect(4, 4, 5, 5, '#6c7477'); });
    const clampImg = (col) => S.pixSprite(28, 18, (P) => { P.box(4, 8, 23, 16, '#c9a86a'); P.rect(4, 8, 23, 8, '#e8cf8f'); P.box(6, 2, 21, 8, col); P.rect(6, 2, 21, 2, shade(col, 0.3)); });
    const mkClamp = (t, col, cable) => S.add({ x: t.x, y: t.y - 8, z: 4, img: clampImg(col), hr: 44, nutRot: 0, home: { x: t.x, y: t.y - 8 }, cable,
      draw(g, o) { g.save(); g.translate(0, 2); g.rotate(o.nutRot); g.drawImage(nut, -nut.lw / 2, -nut.lh / 2, nut.lw, nut.lh); g.restore(); } });
    const cPos = mkClamp(TP, '#c7453b', [[-40, -140], [-250, -60], [-330, -200]]), cNeg = mkClamp(TN, '#2b2422', [[60, -160], [200, -40], [220, -260]]);
    S.add({ z: 3, draw(g) { for (const [c, col] of [[cPos, '#b8362c'], [cNeg, '#1f1a18']]) { const [a, b, e] = c.cable; hose(g, [[c.x, c.y - 10], [c.x + a[0], c.y + a[1]], [c.x + b[0], c.y + b[1]], [c.x + e[0], c.y + e[1]]], 16, col); } } });
    // multímetro
    const mm = S.add({ x: MM.x, y: MM.y, z: 5, text: '-- V', img: S.pixSprite(50, 62, (P) => { // multímetro amarelo: visor, seletor redondo, bornes
      P.box(4, 3, 45, 59, '#f1c43c', { dark: 3, bottom: 2 }); P.rect(4, 3, 45, 4, '#ffe08a');
      P.rect(8, 8, 41, 20, '#2b2422');
      P.ellipse(25, 34, 9, 9, '#3b3d40'); P.ellipse(25, 34, 7, 7, '#4e5154'); P.line(25, 34, 20, 28, '#f4efe6');
      text(P, 'V', 10, 25, '#1d1410'); P.rect(38, 25, 40, 29, '#1d1410');
      for (const [x, c] of [[15, '#c7453b'], [35, '#1d1410']]) P.ellipse(x, 52, 3, 3, c);
        }), draw(g, o) {
      g.fillStyle = '#8fd3c1'; g.fillRect(-64, -90, 128, 42); g.fillStyle = 'rgba(29,20,16,.9)'; g.font = "800 28px monospace"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.text, 0, -68);
    } });
    const probeImg = (col) => S.pixSprite(10, 42, (P) => { P.rect(4, 32, 5, 41, '#d6dcde'); P.poly([[2, 2], [8, 2], [7, 32], [3, 32]], (x) => (x < 4 ? shade(col, 0.3) : x > 6 ? shade(col, -0.3) : col)); P.rect(2, 22, 8, 24, shade(col, -0.25)); });
    const mkProbe = (col, x, jack) => S.add({ x, y: 620, rot: 0.25, z: 6, img: probeImg(col), hr: 44, home: { x, y: 620, rot: 0.25 }, jack, col });
    const pR = mkProbe('#c7453b', 880, -40), pB = mkProbe('#2b2422', 950, 40);
    S.add({ z: 5.5, draw(g) { for (const p of [pR, pB]) { const c = Math.cos(p.rot), s = Math.sin(p.rot); const tx = p.x + s * 70, ty = p.y - c * 70; hose(g, [[MM.x + p.jack, MM.y + 82], [MM.x + p.jack, MM.y + 160], [tx, ty - 80], [tx, ty]], 6, p.col === '#c7453b' ? '#b8362c' : '#2b2422'); } } });
    const zap = (x, y) => { S.emit('spark', x, y, 18, { speed: 420, life: 0.45 }); S.boom('TZZZT!', x, y - 80, { size: 34, color: '#f1c43c', fg: '#2f5fae' }); S.flash(0.3, '255,240,160'); S.shake(0.4); };
    const touch = (p, t) => S.tween(p, { x: t.x, y: t.y - 78, rot: 0 }, 300, eOut);

    // 1. medir
    S.step(0, 'Pega a ponta VERMELHA do multímetro.');
    await S.pick([pR], { hintAfter: 3 });
    S.say('Encosta no polo POSITIVO (+), o da esquerda.');
    const t1 = await S.pick([posT, negT], { hint: false });
    await touch(pR, t1);
    S.say('Agora a ponta PRETA no outro polo.');
    await S.pick([pB], { hintAfter: 3 });
    const t2 = t1 === posT ? negT : posT;
    await S.pick([t2], { hintAfter: 3 });
    await touch(pB, t2);
    S.sfx('clique'); S.boom('BIP!', MM.x, MM.y - 160, { size: 24, color: '#8fd3c1', fg: '#1d1410' });
    if (t1 === posT) { mm.text = '11,2 V'; S.pop('11,2 V: tá arriada!', 'info', 1800); }
    else { mm.text = '-11,2 V'; S.oops('Pontas invertidas! Mas deu: 11,2 V, arriada.', 0.03, 'Inverteu as pontas do multímetro', mm); }
    S.squash(mm);
    await S.wait(1600);
    await Promise.all([S.tween(pR, { ...pR.home }, 300), S.tween(pB, { ...pB.home }, 300)]);
    mm.text = '-- V';
    // 2. soltar
    S.step(1, 'Solta os polos. Qual primeiro? Toca no cabo.');
    let c = await S.pick([cPos, cNeg], { hint: false });
    if (c === cPos) {
      zap(TP.x, TP.y);
      S.oops('FAÍSCA! Sempre o NEGATIVO primeiro!', 0.2, 'Soltou o positivo antes do negativo', cPos);
      c = await S.pick([cNeg], { hintAfter: 1 });
    }
    const unscrew = async (cl) => {
      S.say('Gira a porca pra ESQUERDA.');
      await S.turn({ obj: cl, dir: -1, turns: 0.8, onProgress: (f, d) => { cl.nutRot -= d * TAU; } });
      S.sfx('parafuso');
      await S.tween(cl, { y: cl.home.y - 110, rot: cl === cPos ? -0.3 : 0.3 }, 300, eOut);
    };
    await unscrew(cNeg);
    S.say('Agora o positivo (vermelho).');
    await S.pick([cPos], { hintAfter: 2 });
    await unscrew(cPos);
    // 3. tirar
    S.step(2, 'Tira a bateria velha. Pesada! Segura pra levantar.');
    await S.hold({ at: old, duration: 1.3, label: 'Segura pra levantar', onProgress: (f) => { old.y = BAT.y - f * 60; old.rot = Math.sin(S.anim * 30) * 0.01 * f; } });
    S.boom('UUUF!', BAT.x + 200, BAT.y - 200, { size: 28 });
    await S.tween(old, { x: 1500, y: BAT.y - 90, rot: 0.2 }, 500, eIn);
    old.visible = false;
    // 4. pôr
    S.step(3, 'Pega a bateria nova (a verde, no chão).');
    await S.pick([nb], { hintAfter: 3 });
    await S.tween(nb, { x: BAT.x, y: BAT.y - 60, sx: 1, sy: 1 }, 600, eOut);
    await S.tween(nb, { y: BAT.y }, 200, eIn);
    S.sfx('clique'); S.boom('TUM!', BAT.x + 220, BAT.y + 60, { size: 26 }); S.shake(0.2); S.squash(nb);
    // 5. ligar
    S.step(4, 'Liga os polos. Qual vai primeiro?');
    c = await S.pick([cPos, cNeg], { hint: false });
    if (c === cNeg) {
      zap(TN.x, TN.y);
      S.oops('FAÍSCA! Liga o POSITIVO (vermelho) primeiro!', 0.15, 'Ligou o negativo antes do positivo', cNeg);
      c = await S.pick([cPos], { hintAfter: 1 });
    }
    const screw = async (cl) => {
      await S.tween(cl, { y: cl.home.y, rot: 0 }, 300, eIn);
      S.say('Aperta a porca pra DIREITA.');
      await S.turn({ obj: cl, dir: 1, turns: 0.8, onProgress: (f, d) => { cl.nutRot += d * TAU; } });
      S.sfx('parafuso');
    };
    await screw(cPos);
    S.say('Agora o negativo (preto).');
    await S.pick([cNeg], { hintAfter: 2 });
    await screw(cNeg);
    mm.text = '12,6 V'; S.squash(mm);
    S.good('12,6 V! Zerada!');
    await S.wait(700);
    S.step(5, 'Dá a partida: tem que pegar de primeira.');
    await S.finalTest({ kind: 'bateria' });
    S.good('Pegou de primeira!');
    S.boom('VRUUM!', 640, 150, { size: 44, life: 1.2 });
    await S.wait(900);
  },
};
