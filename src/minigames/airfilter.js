// Filtro de ar (2D): soltar as 4 presilhas, tirar a tampa, tirar o filtro sujo (poeira!),
// limpar a caixa, pôr o filtro novo, tampar e prender as presilhas.
import { W, H, TAU, shade, hgrad, vgrad, ink, slab, backdrop, grime, warmLight, hose, label, contact, eIn, eOut } from './paintkit.js';

const BOX = { x: 600, y: 380, w: 520, h: 300 };

function bg(S, color) {
  return S.paintBg((g, rng) => {
    backdrop(g, rng, '#8f6a55', '#a5806a', 1);
    g.beginPath(); g.roundRect(80, 30, 1120, 600, 50); g.fillStyle = vgrad(g, 30, 630, color, 0.25, -0.35); g.fill(); ink(g, 3);
    g.beginPath(); g.roundRect(150, 80, 980, 500, 30); g.fillStyle = vgrad(g, 80, 580, '#3a2c26', 0.05, -0.45); g.fill(); ink(g, 3);
    slab(g, rng, 900, 160, 220, 300, 30, '#7d8285');
    hose(g, [[860, 380], [930, 330], [960, 260]], 46, '#2b2422');   // tubo de admissão
    // fundo da caixa (aparece quando abre)
    g.beginPath(); g.roundRect(BOX.x - BOX.w / 2, BOX.y - BOX.h / 2, BOX.w, BOX.h, 24); g.fillStyle = vgrad(g, BOX.y - 150, BOX.y + 150, '#2d2a28', 0.1, -0.3); g.fill(); ink(g, 3);
    grime(g, rng, BOX.x - 230, BOX.y - 120, 460, 240, 16, 0.5);
    warmLight(g);
  });
}
function filterSprite(S, dirty) {
  return S.sprite(460, 260, (g) => {
    g.beginPath(); g.roundRect(-215, -115, 430, 230, 18); g.fillStyle = dirty ? '#5a4a3a' : '#f1c43c'; g.fill(); ink(g, 3);
    g.beginPath(); g.roundRect(-190, -92, 380, 184, 10); g.fillStyle = dirty ? '#3a2e24' : '#fff3d6'; g.fill(); ink(g, 2);
    for (let x = -180; x <= 180; x += 14) { g.strokeStyle = dirty ? 'rgba(20,12,6,.6)' : 'rgba(200,160,80,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, -88); g.lineTo(x, 88); g.stroke(); }
    if (dirty) for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(30,20,12,.5)'; g.beginPath(); g.arc(-180 + Math.random() * 360, -80 + Math.random() * 160, 3 + Math.random() * 7, 0, TAU); g.fill(); }
  });
}

export default {
  title: 'Filtro de ar',
  par: 50,
  steps: () => ['Soltar presilhas', 'Tirar a tampa', 'Tirar o sujo', 'Limpar a caixa', 'Pôr o novo'],
  async play(S, { car }) {
    S.setBg(bg(S, car.color || '#2ec4d6'));
    const dirty = S.add({ x: BOX.x, y: BOX.y, z: 2, hw: 200, hh: 110, img: filterSprite(S, true) });
    const fresh = S.add({ x: 1080, y: 650, z: 6, sx: 0.45, sy: 0.45, hw: 100, hh: 60, img: filterSprite(S, false) });
    const lid = S.add({ x: BOX.x, y: BOX.y, z: 4, hw: 250, hh: 145, img: S.sprite(560, 340, (g) => {
      g.beginPath(); g.roundRect(-262, -152, 524, 304, 26); g.fillStyle = hgrad(g, -262, 262, '#2b2422', -0.2, 0.35); g.fill(); ink(g, 3);
      label(g, 'FILTRO DE AR', 0, 6, { size: 28, color: '#f4efe6' });
    }) });
    const clipPos = [[-250, -100], [250, -100], [-250, 100], [250, 100]];
    const clips = clipPos.map(([dx, dy]) => S.add({ x: BOX.x + dx, y: BOX.y + dy, z: 5, hr: 34, open: false, img: S.sprite(70, 70, (g) => {
      g.beginPath(); g.roundRect(-14, -26, 28, 52, 8); g.fillStyle = hgrad(g, -14, 14, '#c9cfd1', -0.3, 0.4); g.fill(); ink(g, 2);
    }) }));

    // 1. presilhas (qualquer ordem)
    S.step(0, 'Solta as 4 presilhas da tampa.');
    let left = [...clips];
    while (left.length) {
      const c = await S.pick(left, { hintAfter: 3 });
      left = left.filter((x) => x !== c);
      S.sfx('clique'); c.open = true; await S.tween(c, { rot: c.x < BOX.x ? -0.9 : 0.9, y: c.y + (c.y < BOX.y ? -14 : 14) }, 150, eOut);
    }
    // 2. tampa
    S.step(1, 'Tira a tampa da caixa.');
    await S.pick([lid], { hintAfter: 2 });
    await S.tween(lid, { x: 260, y: 650, sx: 0.4, sy: 0.4, rot: -0.2 }, 500, eOut);
    for (const c of clips) c.visible = false;
    // 3. filtro sujo
    S.step(2, 'Tira o filtro sujo. Cuidado com a poeira!');
    await S.pick([dirty], { hintAfter: 2 });
    for (let i = 0; i < 3; i++) S.emit('puff', BOX.x - 150 + i * 150, BOX.y - 60, 6, { speed: 120, life: 1.2 });
    S.boom('COF COF!', BOX.x + 220, BOX.y - 180, { size: 28 });
    await S.tween(dirty, { x: 1450, y: 180, rot: 0.6 }, 600, eIn); dirty.visible = false;
    // 4. limpar
    S.step(3, 'Limpa a caixa com o pano. Segura!');
    await S.hold({ duration: 1.4, label: 'Segura pra limpar', sfx: 'clique', sfxEvery: 0.3, onProgress: (f) => { if (Math.random() < 0.3) S.emit('puff', BOX.x - 200 + Math.random() * 400, BOX.y + Math.random() * 80 - 40, 1, { speed: 60, life: 0.8 }); } });
    S.good('Caixa limpinha!');
    // 5. novo + tampa + presilhas
    S.step(4, 'Põe o filtro novo, tampa e prende as presilhas.');
    await S.pick([fresh], { hintAfter: 2 });
    await S.tween(fresh, { x: BOX.x, y: BOX.y, sx: 1, sy: 1 }, 600, eOut);
    fresh.z = 3; // filtro fica dentro da caixa, a tampa vem por cima
    S.sfx('clique');
    await S.pick([lid], { hintAfter: 2 });
    await S.tween(lid, { x: BOX.x, y: BOX.y, sx: 1, sy: 1, rot: 0 }, 500, eOut);
    for (const c of clips) c.visible = true;
    left = [...clips];
    while (left.length) {
      const c = await S.pick(left, { hintAfter: 3 });
      left = left.filter((x) => x !== c);
      S.sfx('clique'); await S.tween(c, { rot: 0, y: c.y + (c.y < BOX.y ? 14 : -14) }, 150, eIn);
    }
    S.boom('VRUUM!', 640, 150, { size: 44, life: 1.2 });
    S.good('Motor respirando de novo!');
    await S.wait(800);
  },
};
