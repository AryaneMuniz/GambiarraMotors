// Bateria (2D pintado): medir no multímetro, soltar NEGATIVO primeiro, trocar, ligar POSITIVO primeiro.
import { W, H, TAU, shade, rr, hgrad, vgrad, ink, slab, metal, hexNut, backdrop, grime, warmLight, hose, label, brushIn, fillShaded, rect, contact, eIn, eOut, lerp } from './paintkit.js';

const BAT = { x: 600, y: 390 }, TP = { x: 505, y: 286 }, TN = { x: 697, y: 286 }, MM = { x: 1085, y: 585 };

function bg(S, color) {
  return S.paintBg((g, rng) => {
    backdrop(g, rng, '#8f6a55', '#a5806a', 1);
    grime(g, rng, 40, 600, 1200, 110, 10, 0.3);
    // carroceria em volta do cofre
    g.beginPath(); g.roundRect(150, 20, 1100, 560, 40); g.fillStyle = vgrad(g, 20, 580, color, 0.25, -0.35); g.fill();
    g.beginPath(); g.roundRect(150, 20, 1100, 560, 40); brushIn(g, rng, 150, 20, 1100, 560, color, 0.8); g.beginPath(); g.roundRect(150, 20, 1100, 560, 40); ink(g, 3);
    // cofre escuro
    g.beginPath(); g.roundRect(210, 60, 980, 470, 26); g.fillStyle = vgrad(g, 60, 530, '#3a2c26', 0.05, -0.45); g.fill(); g.beginPath(); g.roundRect(210, 60, 980, 470, 26); brushIn(g, rng, 210, 60, 980, 470, '#33261f', 1); g.beginPath(); g.roundRect(210, 60, 980, 470, 26); ink(g, 2.6);
    // motor ao fundo, mangueiras, reservatório
    slab(g, rng, 860, 150, 290, 260, 30, '#7d8285');
    hose(g, [[240, 120], [320, 220], [260, 380], [340, 500]], 24, '#2b2422');
    hose(g, [[860, 300], [800, 360], [840, 460], [780, 520]], 16, '#2b2422');
    g.beginPath(); g.roundRect(250, 140, 70, 110, 12); g.fillStyle = 'rgba(240,235,220,.9)'; g.fill(); ink(g, 2); g.fillStyle = '#7fc3d8'; g.fillRect(256, 190, 58, 54);
    // bandeja da bateria
    slab(g, rng, 400, 500, 400, 26, 18, '#3b3d40');
    contact(g, BAT.x + 20, 505, 230, 28, 0.55);
    warmLight(g);
  });
}
function batterySprite(S, col, txt, sub) {
  return S.sprite(400, 300, (g) => {
    const rng = S.rng;
    slab(g, rng, -175, -80, 330, 190, 42, '#2d2a28', { brush: 0.8 });
    g.fillStyle = hgrad(g, -165, 145, col, -0.35, 0.25); g.fillRect(-160, -60, 300, 120); g.fillStyle = '#f1c43c'; g.fillRect(-160, 20, 300, 18);
    g.strokeStyle = 'rgba(29,20,16,.7)'; g.lineWidth = 2; g.strokeRect(-160, -60, 300, 120);
    label(g, txt, -10, -24, { size: 28, color: '#f4efe6' }); label(g, sub, -10, 50, { size: 13, color: '#f4efe6', stroke: null });
    // bornes no tampo
    for (const [x, c] of [[-95, '#c7453b'], [97, '#2b2422']]) {
      g.beginPath(); g.ellipse(x, -100, 24, 9, 0, 0, TAU); g.fillStyle = c; g.fill(); ink(g, 1.6);
      g.beginPath(); g.moveTo(x - 13, -100); g.lineTo(x - 11, -118); g.lineTo(x + 11, -118); g.lineTo(x + 13, -100); g.closePath(); g.fillStyle = hgrad(g, x - 13, x + 13, '#c9a86a'); g.fill(); ink(g, 1.4);
      g.beginPath(); g.ellipse(x, -118, 11, 4, 0, 0, TAU); g.fillStyle = '#e8cf8f'; g.fill(); ink(g, 1.2);
    }
    label(g, '+', -95, -142, { size: 20, color: '#ff8a7a' }); label(g, '−', 97, -142, { size: 20, color: '#f4efe6' });
  });
}

export default {
  title: 'Troca de bateria',
  par: 60,
  steps: () => ['Medir', 'Soltar polos', 'Tirar a velha', 'Pôr a nova', 'Ligar polos'],
  async play(S, { car }) {
    S.setBg(bg(S, car.color || '#2ec4d6'));
    const old = S.add({ x: BAT.x, y: BAT.y, z: 2, img: batterySprite(S, '#2f5fae', 'PILHA FORTE', '45Ah · 12V'), hw: 170, hh: 110 });
    const nb = S.add({ x: 190, y: 640, z: 2, sx: 0.55, sy: 0.55, img: batterySprite(S, '#3f9b5a', 'NOVA 60Ah', 'zerada · 12V'), hw: 100, hh: 75 });
    const posT = S.add({ x: TP.x, y: TP.y, hr: 38, z: 0 }), negT = S.add({ x: TN.x, y: TN.y, hr: 38, z: 0 });
    const nut = S.sprite(40, 40, (g) => hexNut(g, 11, '#c9cfd1', { washer: false }));
    const clampImg = (col) => S.sprite(110, 70, (g) => {
      g.beginPath(); g.roundRect(-40, -18, 80, 34, 12); g.fillStyle = hgrad(g, -40, 40, '#c9a86a'); g.fill(); ink(g, 2);
      g.beginPath(); g.roundRect(-30, -26, 60, 22, 9); g.fillStyle = hgrad(g, -30, 30, col, -0.4, 0.35); g.fill(); ink(g, 2);
    });
    const mkClamp = (t, col, cable) => S.add({ x: t.x, y: t.y - 8, z: 4, img: clampImg(col), hr: 44, nutRot: 0, home: { x: t.x, y: t.y - 8 }, cable,
      draw(g, o) { g.save(); g.translate(0, 2); g.rotate(o.nutRot); g.drawImage(nut, -nut.lw / 2, -nut.lh / 2, nut.lw, nut.lh); g.restore(); } });
    const cPos = mkClamp(TP, '#c7453b', [[-40, -140], [-250, -60], [-330, -200]]), cNeg = mkClamp(TN, '#2b2422', [[60, -160], [200, -40], [220, -260]]);
    S.add({ z: 3, draw(g) { for (const [c, col] of [[cPos, '#b8362c'], [cNeg, '#1f1a18']]) { const [a, b, e] = c.cable; hose(g, [[c.x, c.y - 10], [c.x + a[0], c.y + a[1]], [c.x + b[0], c.y + b[1]], [c.x + e[0], c.y + e[1]]], 16, col); } } });
    // multímetro
    const mm = S.add({ x: MM.x, y: MM.y, z: 5, text: '-- V', img: S.sprite(200, 250, (g) => {
      g.beginPath(); g.roundRect(-85, -112, 170, 224, 22); g.fillStyle = hgrad(g, -85, 85, '#f1c43c', -0.35, 0.3); g.fill(); ink(g, 2.6);
      g.beginPath(); g.roundRect(-70, -96, 140, 54, 8); g.fillStyle = '#2b2422'; g.fill();
      g.beginPath(); g.arc(0, 12, 34, 0, TAU); g.fillStyle = hgrad(g, -34, 34, '#3b3d40', -0.3, 0.4); g.fill(); ink(g, 2);
      g.strokeStyle = '#f4efe6'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 12); g.lineTo(-18, -12); g.stroke();
      label(g, 'V⎓', -54, -22, { size: 11, color: '#1d1410', stroke: null }); label(g, 'Ω', 54, -22, { size: 11, color: '#1d1410', stroke: null });
      for (const [x, c] of [[-40, '#c7453b'], [40, '#1d1410']]) { g.beginPath(); g.arc(x, 82, 11, 0, TAU); g.fillStyle = c; g.fill(); ink(g, 1.6); }
    }), draw(g, o) {
      g.fillStyle = '#8fd3c1'; g.fillRect(-64, -90, 128, 42); g.fillStyle = 'rgba(29,20,16,.9)'; g.font = "800 28px monospace"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.text, 0, -68);
    } });
    const probeImg = (col) => S.sprite(40, 170, (g) => {
      g.strokeStyle = '#d6dcde'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 50); g.lineTo(0, 78); g.stroke();
      g.beginPath(); g.moveTo(-9, -70); g.lineTo(9, -70); g.lineTo(7, 50); g.lineTo(-7, 50); g.closePath(); g.fillStyle = hgrad(g, -9, 9, col, -0.4, 0.4); g.fill(); ink(g, 1.8);
      g.beginPath(); g.ellipse(0, 20, 12, 5, 0, 0, TAU); g.fillStyle = shade(col, -0.2); g.fill(); ink(g, 1.4);
    });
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
    await S.hold({ duration: 1.3, label: 'Segura pra levantar', onProgress: (f) => { old.y = BAT.y - f * 60; old.rot = Math.sin(S.anim * 30) * 0.01 * f; } });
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
    S.boom('VRUUM!', 640, 150, { size: 44, life: 1.2 });
    await S.wait(900);
  },
};
