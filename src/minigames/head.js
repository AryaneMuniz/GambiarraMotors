// Junta do cabeçote (2D pintado): parafusos na ORDEM, levantar, trocar junta, raspar carvão, reapertar cruzado no torque.
import { W, H, TAU, shade, rr, hgrad, vgrad, ink, slab, metal, hexNut, backdrop, grime, warmLight, hose, label, brushIn, fillShaded, rect, contact, eIn, eOut, lerp } from './paintkit.js';

const CX = 640, CY = 390, CYL = [400, 560, 720, 880], BX = [340, 490, 640, 790, 940], BY = [320, 460];

function bg(S, color) {
  return S.paintBg((g, rng) => {
    backdrop(g, rng, '#2b1f1a', '#3a2a22', 1.2);
    for (const [x, w] of [[0, 120], [1160, 120]]) { fillShaded(g, rng, rect(x, 0, w, H), color, { brush: 1 }); g.fillStyle = 'rgba(255,240,210,.25)'; g.fillRect(x + w * 0.6, 0, 8, H); }
    hose(g, [[150, 120], [230, 200], [180, 420], [240, 600]], 24, '#2b2422');
    // bloco: face de cima (deck) + frente
    slab(g, rng, 220, 230, 840, 330, 0.01, '#6d7275', { brush: 1.2 });
    fillShaded(g, rng, rect(220, 560, 840, 70), shade('#6d7275', -0.3), { brush: 0.8 });
    grime(g, rng, 230, 240, 820, 380, 12, 0.3);
    // cilindros com pistões
    for (const x of CYL) {
      g.beginPath(); g.arc(x, CY, 66, 0, TAU); g.fillStyle = '#2b2422'; g.fill(); ink(g, 2);
      const gr = g.createRadialGradient(x + 18, CY - 18, 6, x, CY, 60); gr.addColorStop(0, '#e8eced'); gr.addColorStop(0.7, '#9aa1a3'); gr.addColorStop(1, '#5f6668');
      g.beginPath(); g.arc(x, CY, 58, 0, TAU); g.fillStyle = gr; g.fill(); ink(g, 1.6);
      g.beginPath(); g.arc(x, CY, 26, 0, TAU); g.strokeStyle = 'rgba(40,30,25,.3)'; g.lineWidth = 2; g.stroke();
    }
    // furos de água e de parafuso no deck
    for (const x of BX) for (const y of BY) { g.beginPath(); g.arc(x, y, 14, 0, TAU); g.fillStyle = '#1d1410'; g.fill(); }
    for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(330 + i * 78, 268, 12, 6, 0, 0, TAU); g.fillStyle = '#20303a'; g.fill(); g.beginPath(); g.ellipse(330 + i * 78, 512, 12, 6, 0, 0, TAU); g.fill(); }
    // bandeja dos parafusos
    g.beginPath(); g.roundRect(230, 640, 820, 60, 14); g.fillStyle = hgrad(g, 230, 1050, '#c7453b', -0.4, 0.25); g.fill(); ink(g, 2.4);
    g.beginPath(); g.roundRect(244, 650, 792, 40, 10); g.fillStyle = '#5a1f18'; g.fill();
    warmLight(g);
  });
}
function gasketSprite(S, burnt) {
  return S.sprite(860, 300, (g) => {
    g.beginPath(); g.roundRect(-410, -130, 820, 260, 22); g.fillStyle = vgrad(g, -130, 130, burnt ? '#8e9597' : '#b8bec0', 0.35, -0.3); g.fill();
    g.beginPath(); g.roundRect(-410, -130, 820, 260, 22); brushIn(g, S.rng, -410, -130, 820, 260, burnt ? '#8e9597' : '#c9cfd1', 0.5);
    g.beginPath(); g.roundRect(-410, -130, 820, 260, 22); ink(g, 2.2);
    if (burnt) { const gr = g.createRadialGradient(0, 0, 4, 0, 0, 70); gr.addColorStop(0, 'rgba(20,10,5,.95)'); gr.addColorStop(0.6, 'rgba(90,45,15,.6)'); gr.addColorStop(1, 'rgba(90,45,15,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 70, 90, 0, 0, TAU); g.fill(); }
    for (const x of CYL) { g.beginPath(); g.arc(x - CX, 0, 72, 0, TAU); g.strokeStyle = shade('#c9cfd1', 0.4); g.lineWidth = 7; g.stroke(); ink(g, 1.6); }
    g.globalCompositeOperation = 'destination-out';
    for (const x of CYL) { g.beginPath(); g.arc(x - CX, 0, 66, 0, TAU); g.fill(); }
    for (const x of BX) for (const y of BY) { g.beginPath(); g.arc(x - CX, y - CY, 15, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'source-over';
    if (!burnt) label(g, 'NOVA', 330, 100, { size: 16, color: '#3f9b5a', rot: -0.2 });
  });
}

export default {
  title: 'Junta do cabeçote',
  par: 120,
  steps: () => ['Soltar parafusos', 'Levantar', 'Junta velha', 'Limpar', 'Junta nova', 'Reapertar'],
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
    const headImg = S.sprite(880, 320, (g) => {
      slab(g, S.rng, -420, -130, 840, 270, 26, '#b8bec0', { brush: 1 });
      g.beginPath(); g.roundRect(-330, -60, 660, 130, 30); g.fillStyle = hgrad(g, -330, 330, '#c7453b', -0.35, 0.3); g.fill(); ink(g, 2.2);
      label(g, 'AP 1.8', 230, 8, { size: 24, color: '#f1c43c' });
      for (const x of CYL) { g.beginPath(); g.arc(x - CX - 60, 5, 16, 0, TAU); g.fillStyle = '#2b2422'; g.fill(); ink(g, 1.6); }
      for (const x of BX) for (const y of BY) { g.beginPath(); g.arc(x - CX, y - CY, 20, 0, TAU); g.fillStyle = '#4a4440'; g.fill(); }
      grime(g, S.rng, -400, -120, 800, 250, 8, 0.3);
    });
    const head = S.add({ x: CX, y: CY, z: 3, img: headImg });
    // fumacinha da junta queimada vazando
    const offSmoke = S.tick(() => { if (Math.random() < (S.low ? 0.04 : 0.1)) S.emit('smoke', CX + (Math.random() - 0.5) * 40, CY + 130, 1, { speed: 40, life: 1.6, size: 10, angle: -Math.PI / 2, spread: 0.6 }); });
    const nutImg = S.sprite(60, 60, (g) => hexNut(g, 18, '#9aa0a6'));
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
    await S.hold({ duration: 1.8, label: 'Segura pra levantar', onProgress: (f) => { head.y = CY - f * 40; head.sx = head.sy = 1 + f * 0.04; } });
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
    await S.hold({ duration: 1.2, label: 'Segura pra descer', onProgress: (f) => { head.y = CY - 40 + f * 40; head.sx = head.sy = 1.04 - f * 0.04; } });
    S.boom('TUM!', CX + 380, CY - 150, { size: 28 }); S.shake(0.25);
    // 6. reapertar
    S.step(5, 'Reaperta do MEIO pra FORA, cruzando, cada um no torque verde.');
    await orderRun(tighten, true);
    S.good('Cabeçote selado! Sem fumaça branca.', 'motor_bom');
    S.boom('VRUUM!', CX, 160, { size: 44, life: 1.2 });
    await S.wait(900);
  },
};
