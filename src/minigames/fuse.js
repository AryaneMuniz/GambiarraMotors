// Fusível queimado (2D): abrir a caixa, achar o queimado no meio dos bons, puxar com a pinça,
// escolher um novo da MESMA amperagem (mais forte queima a fiação!), encaixar e testar a buzina.
import { W, H, TAU, hgrad, vgrad, ink, slab, backdrop, grime, warmLight, hose, label, eIn, eOut } from './paintkit.js';

const AMPS = [[10, '#c7453b'], [15, '#4f8fc6'], [20, '#f1c43c'], [25, '#e8e2d4'], [30, '#3f9b5a']];
const BOX = { x: 600, y: 380 };

function bg(S, color) {
  return S.paintBg((g, rng) => {
    backdrop(g, rng, '#8f6a55', '#a5806a', 1);
    g.beginPath(); g.roundRect(80, 30, 1120, 600, 50); g.fillStyle = vgrad(g, 30, 630, color, 0.25, -0.35); g.fill(); ink(g, 3);
    g.beginPath(); g.roundRect(150, 80, 980, 500, 30); g.fillStyle = vgrad(g, 80, 580, '#3a2c26', 0.05, -0.45); g.fill(); ink(g, 3);
    slab(g, rng, 900, 140, 220, 300, 30, '#7d8285');
    hose(g, [[300, 560], [340, 460], [390, 430]], 22, '#1d1410'); hose(g, [[860, 560], [830, 470], [800, 440]], 18, '#1d1410');
    g.beginPath(); g.roundRect(BOX.x - 260, BOX.y - 170, 520, 340, 20); g.fillStyle = '#2b2422'; g.fill(); ink(g, 3);
    grime(g, rng, 200, 120, 880, 420, 10, 0.3);
    warmLight(g);
  });
}
function fuseSprite(S, col, amp, burnt) {
  return S.sprite(70, 110, (g) => {
    g.beginPath(); g.roundRect(-24, -46, 48, 62, 8); g.fillStyle = hgrad(g, -24, 24, col, -0.3, 0.3); g.fill(); ink(g, 2);
    g.globalAlpha = 0.6; g.fillStyle = '#fff'; g.fillRect(-14, -36, 28, 30); g.globalAlpha = 1;
    g.strokeStyle = burnt ? '#2b1f1a' : '#c9cfd1'; g.lineWidth = 3; g.beginPath();
    if (burnt) { g.moveTo(-8, -20); g.lineTo(-2, -26); g.moveTo(3, -16); g.lineTo(8, -22); } else { g.moveTo(-8, -18); g.lineTo(-2, -26); g.lineTo(2, -14); g.lineTo(8, -22); }
    g.stroke();
    if (burnt) { g.fillStyle = 'rgba(30,20,10,.55)'; g.beginPath(); g.ellipse(0, -22, 14, 10, 0, 0, TAU); g.fill(); }
    g.fillStyle = '#c9cfd1'; g.fillRect(-16, 16, 10, 26); g.fillRect(6, 16, 10, 26);
    label(g, String(amp), 0, 2, { size: 16, color: '#1d1410', stroke: null });
  });
}

export default {
  title: 'Fusível queimado',
  par: 40,
  steps: () => ['Abrir a caixa', 'Achar o queimado', 'Puxar', 'Escolher o novo', 'Testar'],
  async play(S, { car }) {
    S.setBg(bg(S, car.color || '#2ec4d6'));
    const N = 10, bad = Math.floor(Math.random() * N);
    const fuses = [];
    for (let i = 0; i < N; i++) {
      const [amp, col] = AMPS[(i * 3 + 1) % AMPS.length];
      const x = BOX.x - 200 + (i % 5) * 100, y = BOX.y - 70 + Math.floor(i / 5) * 140;
      fuses.push(S.add({ x, y, z: 3, hw: 28, hh: 50, amp, col, img: fuseSprite(S, col, amp, i === bad) }));
    }
    const lid = S.add({ x: BOX.x, y: BOX.y, z: 5, hw: 260, hh: 170, img: S.sprite(540, 360, (g) => {
      g.beginPath(); g.roundRect(-260, -170, 520, 340, 20); g.fillStyle = hgrad(g, -260, 260, '#3a3533', -0.2, 0.3); g.fill(); ink(g, 3);
      label(g, 'FUSÍVEIS', 0, -10, { size: 34, color: '#f4efe6' }); label(g, '⚡ abre aqui', 0, 40, { size: 16, color: '#f1c43c', stroke: null });
    }) });
    // 1
    S.step(0, 'Abre a tampa da caixa de fusíveis.');
    await S.pick([lid], { hintAfter: 2 });
    await S.tween(lid, { x: 1120, y: 620, sx: 0.3, sy: 0.3, rot: 0.3 }, 500, eOut);
    // 2
    S.step(1, 'Qual tá queimado? Olha o fiozinho de dentro.');
    for (;;) {
      const f = await S.pick(fuses, { hint: false });
      if (f === fuses[bad]) { S.good(`Achou! Esse de ${f.amp}A tá queimado.`); break; }
      S.oops('Esse tá bom, o fiozinho tá inteiro.', 0.05, 'Mexeu num fusível bom', f);
    }
    // 3
    S.step(2, 'Puxa com a pinça. Segura!');
    const b = fuses[bad];
    await S.hold({ duration: 0.9, label: 'Segura pra puxar', onProgress: (f) => { b.y = BOX.y - 70 + Math.floor(bad / 5) * 140 - f * 50; } });
    await S.tween(b, { x: 1450, y: 120, rot: 1 }, 400, eIn); b.visible = false;
    // 4
    S.step(3, 'Pega um novo na cartela.');
    const ai = AMPS.findIndex((a) => a[0] === b.amp), opts = [AMPS[ai - 1], AMPS[ai], AMPS[ai + 1]].filter(Boolean).map((a) => a[0]);
    const ch = await S.choose(`O queimado era de ${b.amp}A. Qual você põe?`, opts.map((a) => ({ id: a, label: `${a}A${a > b.amp ? ' (mais forte)' : a < b.amp ? ' (mais fraco)' : ''}` })));
    if (ch > b.amp) S.oops('Mais forte não protege nada: a fiação que queima! Tem que ser igual.', 0.2, 'Fusível com amperagem maior');
    else if (ch < b.amp) S.oops('Mais fraco vai queimar de novo rapidinho. Tem que ser igual.', 0.1, 'Fusível com amperagem menor');
    else S.good('Isso, mesma amperagem!');
    const col = (AMPS.find((a) => a[0] === b.amp) || AMPS[1])[1];
    const neu = S.add({ x: 1100, y: 620, z: 6, hw: 30, hh: 50, img: fuseSprite(S, col, b.amp, false) });
    await S.pick([neu], { hintAfter: 2 });
    await S.tween(neu, { x: BOX.x - 200 + (bad % 5) * 100, y: BOX.y - 70 + Math.floor(bad / 5) * 140 }, 500, eOut);
    S.sfx('clique'); S.squash(neu);
    // 5
    S.step(4, 'Testa a buzina.');
    const btn = S.button('Buzinar');
    await new Promise((res) => { btn.onclick = () => { S.sfx('clique'); res(); }; });
    btn.remove();
    S.boom('BÍÍÍ-BÍÍÍ!', 640, 150, { size: 46, color: '#f1c43c', life: 1.2 }); S.shake(0.2);
    S.good('Buzina de volta!');
    await S.wait(800);
  },
};
