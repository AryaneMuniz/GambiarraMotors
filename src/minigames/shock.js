// Amortecedor (2D): levantar o carro no macaco, soltar a porca de cima e o parafuso de baixo,
// tirar o velho (vazando óleo), pôr o novo, apertar no torque, baixar e testar o balanço.
import { W, H, TAU, hgrad, vgrad, ink, slab, hexNut, backdrop, grime, warmLight, label, contact, eIn, eOut } from './paintkit.js';

const TOP = { x: 640, y: 150 }, BOT = { x: 640, y: 520 };

function bg(S, color) {
  return S.paintBg((g, rng) => {
    backdrop(g, rng, '#8f6a55', '#a5806a', 1);
    // caixa de roda (arco do para-lama) e torre do amortecedor
    g.beginPath(); g.arc(640, 640, 520, Math.PI, TAU); g.lineWidth = 90; g.strokeStyle = color; g.stroke();
    g.beginPath(); g.arc(640, 640, 520, Math.PI, TAU); g.lineWidth = 4; g.strokeStyle = 'rgba(29,20,16,.8)'; g.stroke();
    g.beginPath(); g.arc(640, 640, 470, Math.PI, TAU); g.fillStyle = '#241a16'; g.fill();
    slab(g, rng, 540, 90, 200, 50, 16, '#5f6668');                       // torre
    slab(g, rng, 520, 540, 240, 60, 16, '#4a4f52');                      // bandeja da suspensão
    grime(g, rng, 300, 200, 680, 400, 12, 0.35);
    warmLight(g);
  });
}
function shockSprite(S, old) {
  return S.sprite(200, 420, (g) => {
    g.fillStyle = hgrad(g, -14, 14, '#c9cfd1', -0.3, 0.4); g.fillRect(-12, -190, 24, 170); ink(g, 0);
    g.beginPath(); g.roundRect(-34, -30, 68, 210, 14); g.fillStyle = hgrad(g, -34, 34, old ? '#3a3533' : '#f1c43c', -0.3, 0.3); g.fill(); ink(g, 2.4);
    for (let y = -170; y < 0; y += 22) { g.beginPath(); g.ellipse(0, y, 58, 10, 0, 0, TAU); g.strokeStyle = old ? '#8a4a3a' : '#c7453b'; g.lineWidth = 9; g.stroke(); } // mola
    if (old) { g.fillStyle = 'rgba(20,10,5,.75)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(-20 + i * 10, 40 + i * 24, 8, 14, 0, 0, TAU); g.fill(); } }
    label(g, old ? 'VAZOU' : 'NOVO', 0, 90, { size: 18, color: '#f4efe6', rot: -Math.PI / 2 });
  });
}

export default {
  title: 'Amortecedor',
  par: 75,
  steps: () => ['Levantar o carro', 'Soltar porcas', 'Trocar', 'Apertar', 'Testar'],
  async play(S, { car }) {
    S.setBg(bg(S, car.color || '#2ec4d6'));
    const old = S.add({ x: 640, y: 340, z: 3, hw: 60, hh: 180, img: shockSprite(S, true) });
    const neu = S.add({ x: 1100, y: 560, z: 6, rot: 1.4, sx: 0.6, sy: 0.6, hw: 140, hh: 50, img: shockSprite(S, false) });
    S.add({ z: 1, draw(g) { contact(g, 1100, 640, 140, 14, 0.4); } });
    const nut = (p) => S.add({ x: p.x, y: p.y, z: 5, hr: 34, rot: 0, img: S.sprite(70, 70, (g) => hexNut(g, 22, '#c9cfd1')) });
    const nTop = nut(TOP), nBot = nut(BOT);
    let lift = 0;
    S.add({ z: 0.5, draw(g) { g.fillStyle = '#c7453b'; g.fillRect(180, 640 - lift * 80, 120, 20); g.fillStyle = '#3a3533'; g.fillRect(230, 660 - lift * 80, 20, lift * 80 + 40); label(g, 'MACACO', 240, 690, { size: 14, color: '#f4efe6' }); } });
    // 1
    S.step(0, 'Levanta o carro no macaco. Bombeia!');
    await S.hold({ duration: 1.4, label: 'Segura pra bombear o macaco', sfx: 'catraca', sfxEvery: 0.3, onProgress: (f) => { lift = f; } });
    // 2
    S.step(1, 'Solta a porca de cima e o parafuso de baixo.');
    for (let i = 0; i < 2; i++) {
      const n = await S.pick([nTop, nBot].filter((x) => !x.done), { hintAfter: 3 });
      await S.turn({ obj: n, dir: -1, turns: 1, onProgress: (f, d) => { n.rot -= d * TAU; } });
      n.done = true; S.sfx('parafuso'); await S.tween(n, { x: n.x + 260, y: 660, sx: 0.6, sy: 0.6 }, 300, eOut);
    }
    // 3
    S.step(2, 'Tira o velho (tá vazando óleo) e põe o novo.');
    await S.pick([old], { hintAfter: 2 });
    S.emit('drop', 640, 420, 10, { speed: 140, life: 1, color: '#1a0f08' });
    await S.tween(old, { x: 180, y: 300, rot: -0.8, sx: 0.7, sy: 0.7 }, 600, eOut);
    await S.pick([neu], { hintAfter: 2 });
    await S.tween(neu, { x: 640, y: 340, rot: 0, sx: 1, sy: 1 }, 600, eOut);
    S.sfx('clique'); S.squash(neu);
    // 4
    S.step(3, 'Aperta as duas no torque.');
    for (const [n, p] of [[nTop, TOP], [nBot, BOT]]) {
      await S.tween(n, { x: p.x, y: p.y, sx: 1, sy: 1 }, 250, eIn);
      await S.pick([n], { hintAfter: 2 });
      await S.torque({ title: 'Torque', obj: n, at: n, onValue: (v) => { n.rot = v * TAU; } });
    }
    // 5
    S.step(4, 'Baixa o carro e testa o balanço.');
    await S.hold({ duration: 1, label: 'Segura pra baixar o macaco', onProgress: (f) => { lift = 1 - f; } });
    const btn = S.button('Empurrar o para-lama');
    await new Promise((res) => { btn.onclick = () => { S.sfx('clique'); res(); }; });
    btn.remove();
    await S.tween(neu, { y: 360 }, 150, eOut); await S.tween(neu, { y: 340 }, 250, eIn);
    S.boom('TUM. FIRME!', 640, 150, { size: 42, color: '#8fd3c1', fg: '#1d1410', life: 1.2 });
    S.good('Nada de cama elástica!');
    await S.wait(800);
  },
};
