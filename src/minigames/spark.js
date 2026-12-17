// Velas (2D pintado): tirar cabos, desrosquear, achar a carbonizada no pano, apertar a nova no torque, cabos de volta.
import { text } from '../scene/oficina-pixel.js';
import { W, H, TAU, shade, rr, hgrad, vgrad, ink, slab, metal, hexNut, backdrop, grime, warmLight, hose, label, brushIn, fillShaded, rect, contact, eIn, eOut, lerp } from './paintkit.js';

const WX = [395, 545, 695, 845], WELL_Y = 345, DIST = { x: 150, y: 175 };

// ---------- pixel art nativa (grade 320x180; 1 pixel = 4 pontos) ----------
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dither = (pal, t, x, y) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(t * (pal.length - 1) + BAYER[y & 3][x & 3] / 16)))];
function bg(S, color) { // close no motor com o capô aberto: para-lamas dos lados, tampa de válvulas com os 4 poços, coletor, distribuidor, pano
  return S.pixBg((P) => {
    const BAY = ['#1d1512', '#2b1f1a', '#3a2a22'];
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) P.set(x, y, dither(BAY, 0.3 + 0.5 * Math.sin(x / 320 * Math.PI) * (1 - y / 360), x, y)); // cofre escuro
    // para-lamas na cor do carro (moldura que diz "isso é o carro")
    for (const [x0, x1] of [[0, 19], [300, 319]]) { P.rect(x0, 0, x1, 179, color); P.rect(x0 + 9, 0, x0 + 10, 179, shade(color, 0.25)); P.rect(x0 === 0 ? x1 : x0, 0, x0 === 0 ? x1 : x0, 179, shade(color, -0.35)); }
    for (const cx of [10, 310]) { P.ellipse(cx, 184, 26, 16, '#1d1714'); for (let k = -3; k <= 3; k++) P.rect(cx + k * 7, 170, cx + k * 7 + 2, 171, '#2b2422'); } // topo do pneu embaixo do para-lama
    // capô aberto lá em cima (a parte de baixo dele, com as nervuras) e a varetinha segurando
    P.rect(0, 0, 319, 13, shade(color, -0.4)); P.rect(0, 13, 319, 15, shade(color, -0.55));
    for (let x = 30; x < 300; x += 40) P.rect(x, 3, x + 24, 9, shade(color, -0.3));
    P.line(285, 14, 262, 66, '#c9cfd1'); P.line(286, 14, 263, 66, '#8a9294');
    // mangueiras
    P.line(30, 130, 50, 150, '#2b2422', 6); P.line(50, 150, 95, 130, '#2b2422', 6); P.line(95, 130, 130, 140, '#2b2422', 6);
    P.line(287, 30, 270, 55, '#2b2422', 5); P.line(270, 55, 275, 95, '#2b2422', 5); P.line(275, 95, 250, 117, '#2b2422', 5);
    // coletor com parafusos
    P.box(45, 117, 270, 135, '#7d8285', { dark: 3 }); for (let x = 58; x < 265; x += 30) { P.rect(x - 2, 124, x + 2, 128, '#a9b0b2'); P.set(x + 2, 128, '#4a4e52'); }
    // tampa de válvulas vermelha com nervuras, parafusos e o "1.6"
    P.box(65, 65, 255, 117, '#c7453b', { dark: 4, bottom: 3 }); P.rect(66, 66, 254, 67, '#e0554a');
    for (let x = 75; x < 250; x += 15) P.rect(x, 100, x + 7, 101, '#8e2a22');
    for (const x of [70, 249]) for (const y of [70, 112]) { P.rect(x - 1, y - 1, x + 1, y + 1, '#c9cfd1'); P.set(x + 1, y + 1, '#6c7477'); }
    text(P, '16V', 222, 104, '#f1c43c');
    // poços das velas
    for (const wx of [99, 136, 174, 211]) { P.ellipse(wx, 86, 10, 5.5, '#8e2a22'); P.ellipse(wx, 86.5, 7.5, 4, '#140c0a'); }
    // distribuidor
    P.poly([[26, 44], [28, 64], [47, 64], [49, 44]], (x) => (x < 30 ? '#55585c' : x > 45 ? '#2b2d30' : '#3b3d40')); P.ellipse(37.5, 44, 12.5, 5.5, '#2b2422'); P.ellipse(37.5, 43, 9, 3, '#3a3230');
    // pano de estopa embaixo
    P.poly([[70, 139], [248, 137], [252, 170], [72, 171]], (x, y) => ((x * 3 + y * 5) % 7 === 0 ? '#d8cbb0' : (x + y) % 9 === 0 ? '#f4ecd8' : '#e8dcc4'));
    for (let x = 74; x < 248; x += 6) P.set(x, 141, '#c9bc9f');
  });
}
function plugSprite(S, bad, fresh) { // vela em pixel: terminal, porcelana com nervuras, sextavado, rosca, eletrodo (preto se carbonizada)
  return S.pixSprite(13, 35, (P) => {
    P.rect(4, 0, 8, 3, '#b8b8b0'); P.rect(4, 0, 4, 3, '#d8d8d0');
    P.poly([[3, 4], [10, 4], [11, 15], [2, 15]], (x) => (x < 4 ? '#ffffff' : x > 9 ? '#c9c2b4' : fresh ? '#fbf8f0' : '#ece6d8'));
    for (let y = 6; y < 15; y += 2) P.rect(3, y, 10, y, '#c9bfa8');
    P.box(1, 15, 11, 20, '#a9b0b2'); P.rect(4, 15, 4, 20, '#6c7477'); P.rect(8, 15, 8, 20, '#6c7477');
    P.rect(3, 21, 9, 29, '#8d9496'); for (let y = 22; y < 29; y += 2) P.rect(3, y, 9, y, '#6c7477');
    P.rect(5, 30, 7, 32, bad ? '#151210' : '#c9a66b'); P.rect(9, 30, 9, 34, bad ? '#151210' : '#8d9496'); P.rect(6, 34, 9, 34, bad ? '#151210' : '#8d9496');
    if (bad) { P.rect(3, 29, 10, 33, '#2a1f1a'); P.rect(5, 30, 7, 32, '#151210'); }
  });
}

export default {
  title: 'Troca de vela',
  par: 75,
  steps: () => ['Cabos', 'Desrosquear', 'Achar a ruim', 'Vela nova', 'Torque', 'Cabos de volta', 'Testar'],
  async play(S, { car }) {
    const color = car.color || '#2ec4d6';
    const bad = Math.floor(Math.random() * 4);
    S.setBg(bg(S, color));
    const bootImg = S.pixSprite(18, 28, (P) => { // capinha de borracha do cabo
      P.poly([[4, 3], [13, 3], [15, 27], [2, 27]], (x, y) => (x < 5 ? '#4a4240' : x > 12 ? '#1d1816' : '#2b2422'));
      for (let y = 7; y < 26; y += 3) P.rect(4, y, 13, y, '#3d3533');
      P.box(2, 0, 15, 3, '#d9622b');
    });
    const plugs = [], boots = [];
    WX.forEach((x, i) => {
      const p = S.add({ x, y: WELL_Y + 22, z: 2, img: null, sprite: plugSprite(S, i === bad, false), inWell: true, hr: 36, hy: -40, i,
        draw(g, o) { const im = o.sprite; g.save(); if (o.inWell) { g.beginPath(); g.rect(-60, -200, 120, WELL_Y - o.y + 200); g.clip(); } g.drawImage(im, -im.lw / 2, -im.lh / 2, im.lw, im.lh); g.restore(); } });
      plugs.push(p);
      const b = S.add({ x, y: WELL_Y - 40, z: 4, img: bootImg, hr: 54, hy: 16, i }); b.home = { x, y: WELL_Y - 40 }; boots.push(b);
    });
    // cabos do distribuidor até as capinhas
    S.add({ z: 3, draw(g) { boots.forEach((b, i) => { if (!b.visible) return; hose(g, [[DIST.x - 30 + i * 20, DIST.y - 10], [DIST.x + 40 + i * 30, DIST.y - 120 + i * 10], [b.x - 20, b.y - 150], [b.x, b.y - 46]], 9, '#1f1a18'); }); } });

    // 1. cabos
    S.step(0, 'Puxa os 4 cabos das velas (toca em cada um).');
    let left = [...boots];
    while (left.length) {
      const b = await S.pick(left, { hintAfter: 4 });
      left = left.filter((o) => o !== b);
      S.boom('PLOC!', b.x + 50, b.y - 70, { size: 22 });
      await S.tween(b, { y: WELL_Y - 150, rot: -0.15 }, 260, eOut);
    }
    // 2. desrosquear
    S.step(1, 'Escolhe uma vela e gira pra ESQUERDA até sair.');
    let todo = [...plugs];
    const RAG = (k) => ({ x: 400 + k * 160, y: 615 });
    while (todo.length) {
      const p = await S.pick(todo, { hintAfter: 4 });
      todo = todo.filter((o) => o !== p);
      S.say('Pra ESQUERDA… roda em volta ou segura.');
      const y0 = p.y;
      await S.turn({ obj: p, dir: -1, turns: 1.2, onProgress: (f) => { p.y = y0 - f * 64; } });
      S.sfx('parafuso');
      p.inWell = false;
      const r = RAG(p.i);
      await S.tween(p, { x: r.x, y: r.y, rot: Math.PI / 2, sx: 1.15, sy: 1.15 }, 420, eOut);
      Object.assign(p, { hr: 0, hw: 75, hh: 28, hy: 0 });
      S.say(todo.length ? 'Boa! Próxima vela.' : 'Todas fora!');
    }
    // 3. achar a ruim
    S.step(2, 'Olha as pontas no pano: qual vela tá carbonizada (preta)?');
    let picked = await S.pick(plugs, { hint: false });
    while (picked.i !== bad) {
      S.oops('Essa tá boa! Procura a ponta preta.', 0.12, 'Apontou a vela errada', picked);
      picked = await S.pick(plugs, { hint: false });
    }
    S.good('Achou a culpada!');
    S.boom('ARRÁ!', picked.x, picked.y - 70, { size: 30 });
    S.emit('flake', picked.x - 70, picked.y, 10, { color: '#151210', speed: 120, size: 3, floor: 690 });
    await S.tween(picked, { y: 800, rot: 3 }, 450, eIn);
    picked.visible = false;
    // boas voltam pro lugar
    for (const p of plugs) {
      if (p.i === bad) continue;
      await S.tween(p, { x: WX[p.i], y: WELL_Y + 22 - 64, rot: 0, sx: 1, sy: 1 }, 220, eOut);
      p.inWell = true; Object.assign(p, { hw: 0, hh: 0, hr: 36, hy: -40 });
      await S.tween(p, { y: WELL_Y + 22 }, 160);
      S.sfx('parafuso');
    }
    // 4. vela nova
    S.step(3, 'Pega a vela nova na caixinha amarela.');
    const boxImg = S.pixSprite(38, 28, (P) => { P.box(2, 6, 35, 26, '#f1c43c', { dark: 3, bottom: 2 }); P.poly([[2, 6], [8, 1], [37, 1], [35, 6]], '#ffd65a'); text(P, 'VELA', 10, 10, '#c7453b'); text(P, 'NOVA', 10, 17, '#1d1410'); });
    const box = S.add({ x: 1080, y: 600, z: 2, img: boxImg, hw: 75, hh: 50 });
    await S.pick([box], { hintAfter: 3 });
    S.boom('NOVINHA!', 1060, 520, { size: 22, color: '#8fd3c1', fg: '#1d1410' });
    const np = plugs[bad];
    np.sprite = plugSprite(S, false, true);
    Object.assign(np, { visible: true, x: box.x, y: box.y - 40, rot: 0, sx: 1, sy: 1, inWell: false, hr: 36, hy: -40, hw: 0, hh: 0 });
    await S.tween(np, { x: WX[bad], y: WELL_Y + 22 - 64 }, 500, eOut);
    np.inWell = true;
    S.say('Rosqueia na mão, pra DIREITA.');
    await S.turn({ obj: np, dir: 1, turns: 1, gun: false, onProgress: (f) => { np.y = WELL_Y + 22 - 64 + f * 64; } });
    // 5. torque
    S.step(4, 'Torquímetro: segura e solta na faixa VERDE.');
    let tv = 0;
    const offW = S.overlay((g) => { const im = S.tool('wrench'); g.translate(np.x, np.y - 58); g.rotate(-0.4 - tv * 0.9); g.drawImage(im, -im.lw / 2 + 100, -im.lh / 2, im.lw, im.lh); });
    await S.torque({ green: [0.6, 0.76], at: { x: np.x, y: np.y - 60 }, obj: np, onValue: (v) => { tv = v; } });
    offW();
    // 6. cabos
    S.step(5, 'Coloca os cabos de volta.');
    left = [...boots];
    while (left.length) {
      const b = await S.pick(left, { hintAfter: 4 });
      left = left.filter((o) => o !== b);
      await S.tween(b, { y: b.home.y, rot: 0 }, 220, eIn);
      S.sfx('clique'); S.boom('CLEC!', b.x + 50, b.y - 60, { size: 20, life: 0.6 });
    }
    S.step(6, 'Dá a partida: o giro tem que ficar firme, sem tremer.');
    await S.finalTest({ kind: 'vela' });
    S.good('Giro firme, motor redondinho!');
    S.boom('VRUUM!', 640, 200, { size: 44, life: 1.3 }); S.shake(0.2);
    await S.wait(900);
  },
};
