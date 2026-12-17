// Velas (2D pintado): tirar cabos, desrosquear, achar a carbonizada no pano, apertar a nova no torque, cabos de volta.
import { W, H, TAU, shade, rr, hgrad, vgrad, ink, slab, metal, hexNut, backdrop, grime, warmLight, hose, label, brushIn, fillShaded, rect, contact, eIn, eOut, lerp } from './paintkit.js';

const WX = [395, 545, 695, 845], WELL_Y = 345, DIST = { x: 150, y: 175 };

function bg(S, color) {
  return S.paintBg((g, rng) => {
    backdrop(g, rng, '#2b1f1a', '#3a2a22', 1.2);
    // para-lamas na cor do carro
    for (const [x, w] of [[0, 110], [1170, 110]]) { fillShaded(g, rng, rect(x, 0, w, H), color, { brush: 1 }); g.fillStyle = 'rgba(255,240,210,.25)'; g.fillRect(x + w * 0.55, 0, 8, H); }
    // mangueiras e coletor
    hose(g, [[120, 520], [200, 600], [380, 520], [520, 560]], 22, '#2b2422');
    hose(g, [[1150, 120], [1080, 220], [1100, 380], [1000, 470]], 18, '#2b2422');
    metal(g, rng, 180, 470, 900, 70, '#7d8285', 10);
    for (let x = 230; x < 1060; x += 120) { g.save(); g.translate(x, 505); hexNut(g, 9, '#8d9496', { washer: false }); g.restore(); }
    // tampa de válvulas vermelha "AP 1.8"
    slab(g, rng, 260, 260, 760, 210, 40, '#c7453b', { brush: 1 });
    g.strokeStyle = 'rgba(60,15,10,.35)'; g.lineWidth = 6; for (let x = 300; x < 1000; x += 60) { g.beginPath(); g.moveTo(x, 400); g.lineTo(x + 30, 400); g.stroke(); }
    label(g, 'AP 1.8', 920, 430, { size: 30, color: '#f1c43c' });
    for (const x of [280, 1000]) for (const y of [280, 450]) { g.save(); g.translate(x, y); hexNut(g, 9, '#c9cfd1', { washer: false }); g.restore(); }
    // poços das velas
    for (const x of WX) {
      g.beginPath(); g.ellipse(x, WELL_Y, 40, 22, 0, 0, TAU); g.fillStyle = hgrad(g, x - 40, x + 40, '#8e2a22'); g.fill(); ink(g, 2);
      g.beginPath(); g.ellipse(x, WELL_Y + 2, 30, 16, 0, 0, TAU); g.fillStyle = '#140c0a'; g.fill();
    }
    // distribuidor
    contact(g, DIST.x + 10, DIST.y + 90, 70, 20, 0.5);
    g.save(); g.beginPath(); g.moveTo(DIST.x - 44, DIST.y); g.lineTo(DIST.x - 36, DIST.y + 80); g.lineTo(DIST.x + 36, DIST.y + 80); g.lineTo(DIST.x + 44, DIST.y); g.closePath(); g.fillStyle = hgrad(g, DIST.x - 44, DIST.y + 44, '#3b3d40'); g.fill(); ink(g, 2); g.restore();
    g.beginPath(); g.ellipse(DIST.x, DIST.y, 50, 22, 0, 0, TAU); g.fillStyle = hgrad(g, DIST.x - 50, DIST.x + 50, '#2b2422', -0.3, 0.4); g.fill(); ink(g, 2);
    // pano de estopa embaixo
    g.save(); g.translate(640, 615); g.rotate(-0.015);
    g.beginPath(); g.moveTo(-360, -60); g.lineTo(350, -70); g.lineTo(366, 62); g.lineTo(-350, 66); g.closePath(); g.fillStyle = vgrad(g, -70, 66, '#ece2cc', 0.1, -0.2); g.fill();
    g.beginPath(); g.moveTo(-360, -60); g.lineTo(350, -70); g.lineTo(366, 62); g.lineTo(-350, 66); g.closePath(); brushIn(g, rng, -360, -70, 726, 136, '#e2d6bd', 1); g.beginPath(); g.moveTo(-360, -60); g.lineTo(350, -70); g.lineTo(366, 62); g.lineTo(-350, 66); g.closePath(); ink(g, 2.4);
    g.restore();
    grime(g, rng, 300, 560, 680, 110, 7, 0.25);
    warmLight(g);
  });
}
function plugSprite(S, bad, fresh) {
  return S.sprite(50, 140, (g) => {
    // terminal
    g.beginPath(); g.roundRect(-7, -66, 14, 14, 3); g.fillStyle = hgrad(g, -7, 7, '#b8b8b0'); g.fill(); ink(g, 1.5);
    // isolador de porcelana com nervuras
    g.beginPath(); g.moveTo(-9, -52); g.lineTo(9, -52); g.lineTo(13, -8); g.lineTo(-13, -8); g.closePath(); g.fillStyle = hgrad(g, -13, 13, fresh ? '#ffffff' : '#f2ede2', -0.25, 0.1); g.fill(); ink(g, 1.6);
    g.strokeStyle = 'rgba(120,100,80,.5)'; g.lineWidth = 1.5; for (let y = -46; y < -14; y += 7) { g.beginPath(); g.moveTo(-10, y); g.lineTo(10, y); g.stroke(); }
    // sextavado
    g.beginPath(); g.rect(-17, -8, 34, 20); g.fillStyle = hgrad(g, -17, 17, '#a9b0b2', -0.45, 0.4); g.fill(); ink(g, 1.6);
    g.strokeStyle = 'rgba(30,20,10,.45)'; g.beginPath(); g.moveTo(-6, -8); g.lineTo(-6, 12); g.moveTo(6, -8); g.lineTo(6, 12); g.stroke();
    // rosca
    g.beginPath(); g.rect(-10, 12, 20, 34); g.fillStyle = hgrad(g, -10, 10, '#8d9496'); g.fill(); ink(g, 1.4);
    g.strokeStyle = 'rgba(30,20,10,.5)'; for (let y = 15; y < 46; y += 5) { g.beginPath(); g.moveTo(-10, y); g.lineTo(10, y + 3); g.stroke(); }
    // eletrodo
    g.fillStyle = bad ? '#151210' : '#c9a66b'; g.beginPath(); g.roundRect(-5, 46, 10, 12, 3); g.fill(); ink(g, 1.2);
    g.strokeStyle = bad ? '#151210' : '#8d9496'; g.lineWidth = 3; g.beginPath(); g.moveTo(7, 46); g.lineTo(7, 64); g.lineTo(-2, 64); g.stroke();
    if (bad) { const gr = g.createRadialGradient(0, 54, 2, 0, 54, 22); gr.addColorStop(0, 'rgba(10,6,5,.95)'); gr.addColorStop(1, 'rgba(10,6,5,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 52, 22, 0, TAU); g.fill(); }
  });
}

export default {
  title: 'Troca de vela',
  par: 75,
  steps: () => ['Cabos', 'Desrosquear', 'Achar a ruim', 'Vela nova', 'Torque', 'Cabos de volta'],
  async play(S, { car }) {
    const color = car.color || '#2ec4d6';
    const bad = Math.floor(Math.random() * 4);
    S.setBg(bg(S, color));
    const bootImg = S.sprite(70, 110, (g) => {
      g.beginPath(); g.moveTo(-18, -40); g.lineTo(18, -40); g.lineTo(22, 46); g.lineTo(-22, 46); g.closePath(); g.fillStyle = hgrad(g, -22, 22, '#2b2422', -0.4, 0.5); g.fill(); ink(g, 2);
      g.strokeStyle = 'rgba(255,240,220,.18)'; g.lineWidth = 2; for (let y = -30; y < 40; y += 10) { g.beginPath(); g.moveTo(-18, y); g.lineTo(18, y); g.stroke(); }
      g.beginPath(); g.roundRect(-22, -48, 44, 14, 6); g.fillStyle = hgrad(g, -22, 22, '#d9622b'); g.fill(); ink(g, 2);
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
    const boxImg = S.sprite(150, 110, (g) => { slab(g, S.rng, -60, -30, 110, 60, 20, '#f1c43c', { brush: 0.6 }); label(g, 'VELA', -5, -6, { size: 18, color: '#c7453b' }); label(g, 'NOVINHA', -5, 16, { size: 11, color: '#1d1410', stroke: null }); });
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
    S.good('Motor redondinho!', 'motor_bom');
    S.boom('VRUUM!', 640, 200, { size: 44, life: 1.3 }); S.shake(0.2);
    await S.wait(900);
  },
};
