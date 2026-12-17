// Alternador (2D): medir a carga com o motor ligado (12 V = fraco), soltar o tensor da correia,
// soltar os 2 parafusos, trocar o alternador (pesado!), apertar no torque, passar a correia e medir de novo.
import { W, H, TAU, hgrad, vgrad, ink, slab, hexNut, backdrop, grime, warmLight, hose, label, contact, eIn, eOut } from './paintkit.js';

const ALT = { x: 560, y: 380 }, TEN = { x: 820, y: 250 }, MM = { x: 1090, y: 520 };

function bg(S, color) {
  return S.paintBg((g, rng) => {
    backdrop(g, rng, '#8f6a55', '#a5806a', 1);
    g.beginPath(); g.roundRect(60, 30, 1160, 600, 50); g.fillStyle = vgrad(g, 30, 630, color, 0.25, -0.35); g.fill(); ink(g, 3);
    g.beginPath(); g.roundRect(130, 80, 1020, 500, 30); g.fillStyle = vgrad(g, 80, 580, '#3a2c26', 0.05, -0.45); g.fill(); ink(g, 3);
    slab(g, rng, 700, 300, 330, 260, 30, '#7d8285');                        // bloco do motor
    g.beginPath(); g.arc(860, 470, 70, 0, TAU); g.fillStyle = hgrad(g, 790, 930, '#8d9496', -0.35, 0.3); g.fill(); ink(g, 2.4); // polia do virabrequim
    hose(g, [[220, 140], [300, 220], [260, 320]], 22, '#2b2422');
    grime(g, rng, 200, 120, 880, 420, 10, 0.3);
    warmLight(g);
  });
}
function altSprite(S, old) {
  return S.sprite(260, 260, (g) => {
    g.beginPath(); g.arc(0, 0, 105, 0, TAU); g.fillStyle = hgrad(g, -105, 105, old ? '#7a7570' : '#c9cfd1', -0.35, 0.35); g.fill(); ink(g, 3);
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.strokeStyle = 'rgba(30,20,15,.45)'; g.lineWidth = 6; g.beginPath(); g.moveTo(Math.cos(a) * 50, Math.sin(a) * 50); g.lineTo(Math.cos(a) * 95, Math.sin(a) * 95); g.stroke(); }
    g.beginPath(); g.arc(0, 0, 34, 0, TAU); g.fillStyle = '#3a3533'; g.fill(); ink(g, 2);
    if (old) { g.fillStyle = 'rgba(20,10,5,.6)'; g.beginPath(); g.ellipse(40, -40, 30, 18, 0.5, 0, TAU); g.fill(); }
    label(g, old ? '12V…' : 'REVISADO', 0, 70, { size: 16, color: '#f4efe6' });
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
    const ten = S.add({ x: TEN.x, y: TEN.y, z: 4, hr: 40, rot: 0, img: S.sprite(100, 100, (g) => { g.beginPath(); g.arc(0, 0, 38, 0, TAU); g.fillStyle = '#e8e2d6'; g.fill(); ink(g, 2); hexNut(g, 14, '#9aa0a6'); }) });
    const bolts = [[-90, -60], [90, 60]].map(([dx, dy]) => S.add({ x: ALT.x + dx, y: ALT.y + dy, z: 5, hr: 30, rot: 0, img: S.sprite(60, 60, (g) => hexNut(g, 18, '#c9cfd1')) }));
    const mm = S.add({ x: MM.x, y: MM.y, z: 6, hw: 80, hh: 110, img: S.sprite(180, 230, (g) => { g.beginPath(); g.roundRect(-80, -105, 160, 210, 20); g.fillStyle = hgrad(g, -80, 80, '#f1c43c', -0.35, 0.3); g.fill(); ink(g, 2.4); g.fillStyle = '#2b2422'; g.fillRect(-64, -88, 128, 50); }),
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
    await S.hold({ duration: 1.1, label: 'Segura pra tirar', onProgress: (f) => { alt.y = ALT.y - f * 40; } });
    await S.tween(alt, { x: 1500, y: 200, rot: 0.6 }, 500, eIn); alt.visible = false;
    await S.pick([neu], { hintAfter: 2 });
    await S.tween(neu, { x: ALT.x, y: ALT.y, sx: 1, sy: 1 }, 600, eOut); S.sfx('clique'); S.squash(neu);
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
