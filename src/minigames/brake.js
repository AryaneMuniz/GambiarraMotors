// Pastilha de freio (2D): soltar os 2 parafusos da pinça, tirar as pastilhas gastas,
// pôr as novas com a LONA virada pro disco, fechar a pinça no torque e bombear o pedal.
import { W, H, TAU, shade, hgrad, vgrad, ink, slab, hexNut, backdrop, grime, warmLight, hose, label, contact, eIn, eOut } from './paintkit.js';

const D = { x: 520, y: 380, r: 230 }, CAL = { x: 790, y: 380 };

function bg(S, color) {
  return S.paintBg((g, rng) => {
    backdrop(g, rng, '#8f6a55', '#a5806a', 1);
    // para-lama em cima e a manga de eixo
    g.beginPath(); g.arc(D.x, D.y + 60, 380, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = 70; g.strokeStyle = color; g.stroke();
    g.beginPath(); g.arc(D.x, D.y + 60, 380, Math.PI * 1.05, Math.PI * 1.95); g.lineWidth = 4; g.strokeStyle = 'rgba(29,20,16,.8)'; g.stroke();
    slab(g, rng, D.x - 60, D.y - 60, 120, 120, 20, '#5f6668');
    // disco com riscos de uso
    g.beginPath(); g.arc(D.x, D.y, D.r, 0, TAU); g.fillStyle = hgrad(g, D.x - D.r, D.x + D.r, '#9aa1a3', -0.35, 0.3); g.fill(); ink(g, 3);
    for (let r = 120; r < D.r - 8; r += 9) { g.beginPath(); g.arc(D.x, D.y, r, 0, TAU); g.strokeStyle = 'rgba(60,50,45,.25)'; g.lineWidth = 2; g.stroke(); }
    g.beginPath(); g.arc(D.x, D.y, 105, 0, TAU); g.fillStyle = hgrad(g, D.x - 105, D.x + 105, '#6f7678', -0.3, 0.25); g.fill(); ink(g, 2.4);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.save(); g.translate(D.x + Math.cos(a) * 62, D.y + Math.sin(a) * 62); hexNut(g, 13, '#c9cfd1'); g.restore(); }
    hose(g, [[CAL.x + 40, CAL.y - 120], [CAL.x + 140, CAL.y - 220], [CAL.x + 260, CAL.y - 200]], 12, '#2b2422'); // flexível do freio
    grime(g, rng, D.x - 200, D.y - 200, 400, 400, 12, 0.3);
    warmLight(g);
  });
}
function padSprite(S, worn) {
  return S.sprite(70, 260, (g) => {
    g.beginPath(); g.roundRect(-14, -118, 28, 236, 6); g.fillStyle = hgrad(g, -14, 14, '#7a8083', -0.3, 0.3); g.fill(); ink(g, 2); // chapa
    const t = worn ? 6 : 18; g.beginPath(); g.roundRect(-14 - t, -104, t, 208, 4); g.fillStyle = worn ? '#3a2e28' : '#5a4a3a'; g.fill(); ink(g, 1.6); // lona
    if (worn) { g.fillStyle = '#c7453b'; g.fillRect(-14, -20, 4, 40); }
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
    const caliper = S.add({ x: CAL.x, y: CAL.y, z: 4, hw: 70, hh: 140, home: { ...CAL }, img: S.sprite(180, 320, (g) => {
      g.beginPath(); g.roundRect(-70, -145, 140, 290, 30); g.fillStyle = hgrad(g, -70, 70, '#c7453b', -0.35, 0.3); g.fill(); ink(g, 3);
      label(g, 'FREIO', 0, 0, { size: 22, color: '#f4efe6', rot: -Math.PI / 2 });
    }) });
    const bolts = [-110, 110].map((dy) => S.add({ x: CAL.x + 60, y: CAL.y + dy, z: 5, hr: 30, rot: 0, img: S.sprite(60, 60, (g) => hexNut(g, 18, '#c9cfd1')) }));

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
    S.step(2, 'Põe as pastilhas novas.');
    const side = await S.choose('A parte de lona (a marrom) fica virada pra onde?', [{ id: 'pinca', label: 'Pra pinça' }, { id: 'disco', label: 'Pro disco' }]);
    if (side === 'pinca') S.oops('Ao contrário é ferro raspando no disco! A lona vai virada pro disco.', 0.2, 'Pastilha com a lona virada errado', caliper);
    else S.good('Isso! Lona encostando no disco.');
    for (let i = 0; i < 2; i++) {
      const p = await S.pick(padsNew.filter((x) => !x.placed), { hintAfter: 2 });
      p.placed = true;
      await S.tween(p, { x: CAL.x - 40 + i * 60, y: CAL.y, rot: i ? Math.PI : 0, sx: 1, sy: 1 }, 500, eOut);
      S.sfx('clique');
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
    await S.hold({ duration: 1.6, label: 'Segura pra bombear o pedal', sfx: 'catraca', sfxEvery: 0.4, onProgress: (f) => { caliper.y = CAL.y + Math.sin(f * 30) * 3; } });
    caliper.y = CAL.y;
    S.boom('FIRME!', 640, 150, { size: 44, color: '#8fd3c1', fg: '#1d1410', life: 1.2 });
    S.good('Freio novinho. Para na moeda!');
    await S.wait(800);
  },
};
