// Troca de óleo (2D pintado): por baixo do carro — bacia, bujão, drenar, filtro; depois por cima — óleo novo até a marca.
import { W, H, TAU, shade, rr, hgrad, vgrad, ink, slab, metal, hexNut, backdrop, grime, warmLight, hose, label, brushIn, fillShaded, rect, contact, eIn, eOut, clamp, lerp } from './paintkit.js';
import { drawEngineBay, chromeBar, roundLamp } from '../scene/ambiente.js';

const OIL = '#2a1806', NEW_OIL = '#d29a2a';
const PLUG = { x: 760, y: 336 }, MOUNT = { x: 380, y: 262 }, CAP = { x: 734, y: 355 };

function underside(S, color) {
  return S.paintBg((g, rng) => {
    backdrop(g, rng, '#3b281e', '#8f6a55');
    // fundo da oficina visto por baixo do carro (luz da janela à direita)
    let gr = g.createLinearGradient(0, 300, W, 300); gr.addColorStop(0, '#4a3226'); gr.addColorStop(1, '#d9a06a');
    g.fillStyle = gr; g.fillRect(0, 300, W, 240); g.beginPath(); g.rect(0, 300, W, 240); brushIn(g, rng, 0, 300, W, 240, '#a7754f', 0.8);
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,225,160,.18)'; g.beginPath(); g.moveTo(900 + i * 70, 300); g.lineTo(960 + i * 70, 300); g.lineTo(820 + i * 90, 540); g.lineTo(760 + i * 90, 540); g.fill(); }
    // chão de cimento com manchas
    fillShaded(g, rng, rect(0, 520, W, 200), '#a5806a', { dir: 'v', ink: false, brush: 1.2, light: 0.1, dark: -0.25 });
    grime(g, rng, 80, 560, 1100, 140, 12, 0.35);
    g.strokeStyle = 'rgba(60,35,22,.4)'; g.lineWidth = 2; for (let x = -200; x < W; x += 260) { g.beginPath(); g.moveTo(x, 720); g.lineTo(x + 180, 520); g.stroke(); }
    // assoalho do carro (lata, longarinas) e saia na cor do carro
    fillShaded(g, rng, rect(0, 0, W, 60), color, { dir: 'v', brush: 1 });
    fillShaded(g, rng, rect(0, 60, W, 130), '#3d3633', { dir: 'v', brush: 1.2, light: 0.15, dark: -0.35 });
    for (const x of [60, 1080]) slab(g, rng, x, 150, 140, 60, 14, '#4a4440');
    grime(g, rng, 0, 60, W, 140, 10, 0.4);
    // escapamento com abafador
    hose(g, [[0, 236], [300, 246], [900, 240], [W, 230]], 22, '#6e6660');
    metal(g, rng, 60, 210, 210, 58, '#7d746c', 26);
    g.fillStyle = 'rgba(120,60,20,.35)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(80 + rng() * 170, 220 + rng() * 40, 3 + rng() * 6, 0, TAU); g.fill(); }
    // bloco do motor + cárter
    slab(g, rng, 420, 70, 440, 180, 20, '#7d8285');
    grime(g, rng, 430, 80, 420, 160, 8, 0.35);
    slab(g, rng, 480, 250, 340, 100, 16, '#5c6064');
    g.strokeStyle = 'rgba(30,18,12,.5)'; g.lineWidth = 2; for (let x = 500; x < 820; x += 34) { g.beginPath(); g.moveTo(x, 256); g.lineTo(x, 344); g.stroke(); }
    for (let x = 494; x < 820; x += 52) { g.save(); g.translate(x, 258); hexNut(g, 6, '#8d9496', { washer: false }); g.restore(); }
    grime(g, rng, 700, 300, 120, 50, 5, 0.5);
    // suporte do filtro
    metal(g, rng, MOUNT.x - 44, MOUNT.y - 24, 88, 24, '#5f6668', 6);
    contact(g, 640, 700, 520, 26, 0.3);
    warmLight(g);
  });
}
function engineTop(S, color) {
  return S.paintBg((g, rng) => {
    backdrop(g, rng, '#c98f66', '#8f6a55');
    let gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(60,30,15,.35)'); gr.addColorStop(1, 'rgba(255,215,150,.25)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // frente do carro (para-lamas e grade) em volta do cofre
    g.beginPath(); g.roundRect(250, 260, 780, 380, 40); g.fillStyle = vgrad(g, 260, 640, color, 0.25, -0.4); g.fill();
    g.beginPath(); g.roundRect(250, 260, 780, 380, 40); brushIn(g, rng, 250, 260, 780, 380, color, 0.8); g.beginPath(); g.roundRect(250, 260, 780, 380, 40); ink(g, 3);
    roundLamp(g, 330, 590, 34); roundLamp(g, 950, 590, 34);
    chromeBar(g, 280, 640, 720, 26, 10);
    g.save(); g.translate(640 - 250 * 2.6, 420 - 250 * 2.6); g.scale(2.6, 2.6); drawEngineBay(g, color, 1); g.restore();
    // fita de vareta e pano
    g.save(); g.translate(1110, 600); g.rotate(-0.1); fillShaded(g, rng, rect(-70, -26, 140, 52), '#e8dcc4', { brush: 1 }); g.restore();
    grime(g, rng, 1060, 580, 120, 40, 4, 0.4);
    warmLight(g, 0.9);
  });
}

export default {
  title: 'Troca de óleo',
  par: 80,
  steps: () => ['Bacia', 'Bujão', 'Drenar', 'Filtro velho', 'Filtro novo', 'Óleo novo'],
  async play(S, { car }) {
    const color = car.color || '#2ec4d6';
    S.setBg(underside(S, color));
    const nut = S.sprite(64, 64, (g) => hexNut(g, 18, '#9aa0a6'));
    const filterImg = (col, name) => S.sprite(100, 130, (g, w, h) => {
      g.beginPath(); g.roundRect(-34, -52, 68, 104, 10); g.fillStyle = hgrad(g, -34, 34, col, -0.5, 0.3); g.fill();
      g.fillStyle = hgrad(g, -34, 34, '#f4efe6', -0.3, 0.1); g.fillRect(-34, -14, 68, 30); label(g, name, 0, 1, { size: 12, color: col, stroke: null });
      g.fillStyle = hgrad(g, -34, 34, '#3b3d40'); g.fillRect(-34, -52, 68, 10);
      g.beginPath(); g.roundRect(-34, -52, 68, 104, 10); ink(g, 2.2);
      g.globalAlpha = 0.5; g.fillStyle = '#fff4dc'; g.fillRect(14, -40, 6, 84); g.globalAlpha = 1;
    });
    const fImg = filterImg('#2f5fae', 'FILTRO'), nfImg = filterImg('#3f9b5a', 'NOVO!');
    const spinDraw = (g, o) => { g.save(); g.beginPath(); g.rect(-34, -42, 68, 94); g.clip(); g.strokeStyle = 'rgba(20,10,5,.35)'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { const x = ((o.spin * 90 + k * 34) % 136) - 68; g.beginPath(); g.moveTo(x, -42); g.lineTo(x, 52); g.stroke(); } g.restore(); };
    const basinImg = S.sprite(260, 120, (g) => {
      g.beginPath(); g.ellipse(0, -18, 112, 24, 0, Math.PI, 0); g.lineTo(90, 36); g.ellipse(0, 36, 90, 16, 0, 0, Math.PI); g.closePath();
      g.fillStyle = hgrad(g, -112, 112, '#e0702e', -0.45, 0.25); g.fill(); ink(g, 2.4);
      g.beginPath(); g.ellipse(0, -18, 112, 24, 0, 0, TAU); g.fillStyle = shade('#e0702e', 0.15); g.fill(); ink(g, 2.4);
      g.beginPath(); g.ellipse(0, -16, 98, 18, 0, 0, TAU); g.fillStyle = '#5a2a12'; g.fill();
    });
    const basin = S.add({ x: 980, y: 610, z: 2, img: basinImg, hw: 115, hh: 45, level: 0,
      draw(g, o) { if (o.level > 0) { g.beginPath(); g.ellipse(0, -16, 96 * Math.min(1, 0.4 + o.level), 17 * Math.min(1, 0.4 + o.level), 0, 0, TAU); g.fillStyle = OIL; g.fill(); g.fillStyle = 'rgba(255,220,160,.35)'; g.beginPath(); g.ellipse(30, -22, 22, 4, 0, 0, TAU); g.fill(); } } });
    contactShadow(S, basin, 110);
    const plug = S.add({ x: PLUG.x, y: PLUG.y, z: 3, img: nut, hr: 30 });
    const filt = S.add({ x: MOUNT.x, y: MOUNT.y + 52, z: 3, img: fImg, hw: 40, hh: 56, spin: 0, draw: spinDraw });
    const nf = S.add({ x: 1200, y: 640, z: 2, img: nfImg, rot: Math.PI / 2, hw: 60, hh: 44, spin: 0, draw: spinDraw });
    const stream = { on: false, w: 10, col: OIL, from: PLUG, to: { x: 760, y: 590 } };
    S.overlay((g, t) => {
      if (!stream.on) return;
      const a = stream.from, b = stream.to, wob = Math.sin(t * 13) * 5;
      hoseStream(g, a, b, wob, stream.w, stream.col);
    });
    const drip = S.tick(() => { if (stream.on && Math.random() < 0.5) S.emit('drop', stream.to.x + (Math.random() - 0.5) * 8, stream.to.y - 30, 1, { color: stream.col, speed: 80, angle: -Math.PI / 2, spread: 2, floor: stream.to.y, life: 0.8, size: 4 }); });

    // 1. bacia
    S.step(0, 'Toca na bacia pra pôr embaixo do bujão.');
    await S.pick([basin], { hintAfter: 3 });
    await S.tween(basin, { x: PLUG.x }, 600, eOut);
    S.boom('TUM!', PLUG.x + 120, 560, { size: 24 });
    // 2. bujão
    S.step(1, 'Gira o bujão pra ESQUERDA, devagar! (roda em volta ou segura)');
    await S.turn({ obj: plug, dir: -1, turns: 2, onProgress: (f, d) => { plug.rot -= d * TAU; plug.y = PLUG.y + f * 8; } });
    S.sfx('parafuso');
    stream.on = true; S.emit('drop', PLUG.x, PLUG.y + 10, 10, { color: OIL, speed: 260, floor: 590, size: 5 });
    S.boom('PSSSH!', PLUG.x - 150, PLUG.y + 60, { size: 30, color: '#f1c43c' });
    await S.tween(plug, { y: 585, x: PLUG.x - 40 }, 500, eIn);
    plug.visible = false; S.boom('PLOFT!', PLUG.x - 60, 540, { size: 22 });
    // 3. drenar
    S.step(2, 'Óleo preto saindo… espera escorrer tudo.'); S.sfx('agua');
    S.boom('GLUB GLUB', PLUG.x + 170, 470, { size: 24, color: '#f4efe6', fg: OIL, life: 1.4 });
    await S.tween(basin, { level: 1 }, 3200, (k) => k);
    stream.w = 4; await S.wait(400); stream.on = false; stream.w = 10;
    S.good('Drenou!', 'clique');
    plug.visible = true; plug.x = PLUG.x; plug.y = PLUG.y + 8; plug.rot = 0;
    S.say('Recoloca o bujão: gira pra DIREITA.');
    await S.turn({ obj: plug, dir: 1, turns: 1.2, onProgress: (f, d) => { plug.rot += d * TAU; plug.y = PLUG.y + 8 - f * 8; } });
    S.good('Bujão no lugar!');
    // 4. filtro velho
    S.step(3, 'Desrosqueia o filtro velho (azul): pra ESQUERDA.');
    await S.turn({ obj: filt, dir: -1, turns: 1.5, onProgress: (f, d) => { filt.spin += d; filt.y = MOUNT.y + 52 + f * 16; } });
    S.sfx('parafuso');
    S.emit('drop', MOUNT.x, MOUNT.y + 4, 8, { color: OIL, speed: 120, floor: 640, size: 4 });
    await S.tween(filt, { y: 620, x: 300, rot: 1.45 }, 520, eIn);
    S.boom('TOING!', 300, 560, { size: 26 }); S.shake(0.15);
    // 5. filtro novo
    S.step(4, 'Pega o filtro novo (o verde).');
    await S.pick([nf], { hintAfter: 3 });
    await S.tween(nf, { x: MOUNT.x, y: MOUNT.y + 68, rot: 0 }, 600, eOut);
    S.say('Rosqueia o filtro novo pra DIREITA, na mão.');
    await S.turn({ obj: nf, dir: 1, turns: 1.5, gun: false, onProgress: (f, d) => { nf.spin += d; nf.y = MOUNT.y + 68 - f * 16; } });
    S.good('Filtro novo!');
    drip();
    // 6. óleo novo (por cima)
    S.step(5, 'Sobe lá pro motor. Abre a tampa do óleo (amarela).');
    S.setBg(engineTop(S, color), 600);
    for (const o of [basin, plug, filt, nf]) o.visible = false;
    const capImg = S.sprite(60, 60, (g) => { g.beginPath(); g.arc(0, 0, 22, 0, TAU); g.fillStyle = hgrad(g, -22, 22, '#f1c43c', -0.4, 0.35); g.fill(); ink(g, 2.2); g.strokeStyle = 'rgba(60,30,10,.5)'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; g.beginPath(); g.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); g.lineTo(Math.cos(a) * 20, Math.sin(a) * 20); g.stroke(); } label(g, 'ÓLEO', 0, 0, { size: 8, color: '#1d1410', stroke: null }); });
    const cap = S.add({ x: CAP.x, y: CAP.y, z: 4, img: capImg, hr: 30 });
    await S.wait(400);
    await S.pick([cap], { hintAfter: 2 });
    S.boom('PLOC!', CAP.x, CAP.y - 60, { size: 26 });
    await S.tween(cap, { x: 830, y: 470, rot: 2 }, 380, eOut);
    const jugImg = S.sprite(190, 230, (g) => {
      g.beginPath(); g.moveTo(-58, -50); g.lineTo(-36, -76); g.lineTo(58, -76); g.lineTo(66, 80); g.lineTo(-62, 80); g.closePath();
      g.fillStyle = hgrad(g, -62, 66, '#f1c43c', -0.4, 0.3); g.fill(); ink(g, 2.6);
      g.beginPath(); g.roundRect(10, -66, 40, 30, 12); g.fillStyle = '#5a3a14'; g.fill(); ink(g, 2);
      g.fillStyle = hgrad(g, -60, 64, '#2f5fae', -0.3, 0.25); g.fillRect(-60, -6, 124, 56); g.strokeStyle = 'rgba(29,20,16,.6)'; g.strokeRect(-60, -6, 124, 56);
      label(g, 'ÓLEO', 2, 10, { size: 18, color: '#f1c43c' }); label(g, '15W40', 2, 34, { size: 13, color: '#f4efe6' });
      g.beginPath(); g.roundRect(-62, -100, 26, 30, 4); g.fillStyle = hgrad(g, -62, -36, '#f1c43c'); g.fill(); ink(g, 2);
      g.globalAlpha = 0.45; g.fillStyle = '#fff4dc'; g.fillRect(40, -60, 8, 130); g.globalAlpha = 1;
    });
    const jug = S.add({ x: 1150, y: 200, z: 6, img: jugImg, rot: -0.3, hw: 70, hh: 90 });
    await S.tween(jug, { x: 880 }, 500, eOut);
    const spout = () => { const lx = -49, ly = -100, c = Math.cos(jug.rot), s = Math.sin(jug.rot); return { x: jug.x + c * lx - s * ly, y: jug.y + s * lx + c * ly }; };

    const MIN = 0.55, MAX = 0.75;
    let level = 0.06, transit = 0;
    const offStick = S.overlay((g) => { // vareta pintada no canto esquerdo da cena
      const x = 120, y0 = 150, h = 400;
      label(g, 'VARETA', x, y0 - 26, { size: 18, color: '#ffdf00' });
      g.beginPath(); g.roundRect(x - 18, y0, 36, h, 10); g.fillStyle = hgrad(g, x - 18, x + 18, '#d8d0c2'); g.fill(); ink(g, 3);
      g.save(); g.beginPath(); g.roundRect(x - 18, y0, 36, h, 10); g.clip();
      const lv = Math.min(1.05, level); g.fillStyle = vgrad(g, y0 + h * (1 - lv), y0 + h, NEW_OIL, 0.25, -0.3); g.fillRect(x - 18, y0 + h * (1 - lv), 36, h * lv);
      g.fillStyle = 'rgba(63,155,90,.3)'; g.fillRect(x - 18, y0 + h * (1 - MAX), 36, h * (MAX - MIN)); g.restore();
      for (const [v, c, t] of [[MAX, '#3f9b5a', 'MÁX'], [MIN, '#d9622b', 'MÍN']]) { g.fillStyle = c; g.fillRect(x - 22, y0 + h * (1 - v) - 3, 44, 6); label(g, t, x + 54, y0 + h * (1 - v), { size: 14, color: c === '#3f9b5a' ? '#8fe0a5' : '#ffb27a' }); }
    });
    const pour = { on: false };
    S.overlay((g, t) => { if (!pour.on) return; const sp = spout(); hoseStream(g, sp, { x: CAP.x, y: CAP.y }, Math.sin(t * 15) * 3, 6, NEW_OIL); });
    S.say('Segura pra despejar e solta perto da marca MÁX. O óleo demora pra descer!');
    await S.task((done) => {
      S.showHold('Segura pra despejar');
      const btn = S.button('Fechar a tampa');
      let wantDone = false, lastS = 0, glug = 0;
      btn.onclick = () => { S.sfx('clique'); wantDone = true; S.squash(cap); };
      const offIn = S.setInput({});
      const off = S.tick((dt) => {
        const h = S.btnPressed || S.pressed;
        jug.rot = lerp(jug.rot, h ? -1.05 : -0.3, Math.min(1, dt * 8));
        pour.on = h && jug.rot < -0.8;
        if (pour.on) {
          transit += 0.13 * dt;
          if (S.anim - lastS > 0.6) { lastS = S.anim; S.sfx('agua'); }
          if ((glug += dt) > 1.1) { glug = 0; S.boom('GLUB!', CAP.x - 120, CAP.y - 80, { size: 20, color: '#f4efe6', fg: '#8a5a14', life: 0.7 }); }
        }
        const flow = Math.min(transit, transit * 1.4 * dt + 0.0001);
        transit -= flow; level += flow;
        if (wantDone && !h && transit < 0.005) done();
      });
      return () => { off(); offIn(); btn.remove(); S.hideHold(); pour.on = false; };
    });
    level += transit;
    if (level > MAX) { S.oops('Passou do máximo! Vai sair fumaça…', Math.min(0.35, 0.1 + (level - MAX) * 1.2), 'Óleo acima do MÁX', cap); S.emit('smoke', CAP.x, CAP.y - 20, 12, { speed: 60, life: 1.4, size: 12 }); }
    else if (level < MIN) S.oops('Ficou abaixo do mínimo!', Math.min(0.35, 0.1 + (MIN - level) * 1.2), 'Óleo abaixo do MÍN', cap);
    else { S.penal(0.05 * Math.abs(level - 0.7) / 0.15); S.good('Nível certinho!'); }
    await S.tween(jug, { x: 1250, rot: 0 }, 400);
    await S.tween(cap, { x: CAP.x, y: CAP.y, rot: 0 }, 300);
    S.sfx('parafuso'); S.boom('TÁ!', CAP.x, CAP.y - 60, { size: 24 });
    offStick();
    await S.wait(700);
  },
};

function contactShadow(S, o, w) {
  const sh = S.add({ z: 1, draw(g) { g.translate(o.x, o.y + 36); const gr = g.createRadialGradient(0, 0, 4, 0, 0, w); gr.addColorStop(0, 'rgba(30,14,8,.45)'); gr.addColorStop(1, 'rgba(30,14,8,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, w, 18, 0, 0, TAU); g.fill(); } });
  return sh;
}
// filete de líquido pintado (com brilho)
function hoseStream(g, a, b, wob, w, col) {
  const mx = (a.x + b.x) / 2 + wob, my = (a.y + b.y) / 2;
  g.lineCap = 'round';
  g.strokeStyle = shade(col, -0.35); g.lineWidth = w + 3; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mx, my, b.x, b.y); g.stroke();
  g.strokeStyle = col; g.lineWidth = w; g.stroke();
  g.strokeStyle = 'rgba(255,235,190,.55)'; g.lineWidth = Math.max(1, w * 0.25); g.beginPath(); g.moveTo(a.x + w * 0.2, a.y); g.quadraticCurveTo(mx + w * 0.2, my, b.x + w * 0.2, b.y); g.stroke();
}
