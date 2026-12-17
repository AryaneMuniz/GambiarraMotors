// Amortecedor (2D): levantar o carro no macaco, soltar a porca de cima e o parafuso de baixo,
// tirar o velho (vazando óleo), pôr o novo, apertar no torque, baixar e testar o balanço.
import { text } from '../scene/oficina-pixel.js';
import { shade } from './paintkit.js';
import { W, H, TAU, hgrad, vgrad, ink, slab, hexNut, backdrop, grime, warmLight, label, contact, eIn, eOut } from './paintkit.js';

const TOP = { x: 640, y: 150 }, BOT = { x: 640, y: 520 };

// ---------- pixel art nativa (grade 320x180; 1 pixel = 4 pontos) ----------
function bg(S, color) { // lateral do carro com a caixa de roda aberta (sem o pneu): torre, bandeja da suspensão, chão da oficina
  return S.pixBg((P) => {
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) P.set(x, y, y < 160 ? color : (x * 5 + y * 3) % 13 === 0 ? '#97705a' : '#a5806a'); // carroceria + chão
    P.rect(0, 0, 319, 3, '#2b2f38'); P.rect(0, 30, 319, 31, shade(color, 0.25));                            // vidro lá em cima e friso
    P.rect(0, 150, 319, 159, shade(color, -0.45)); P.rect(292, 4, 293, 150, shade(color, -0.3)); P.box(300, 40, 314, 44, '#c9cfd1'); // saia, porta, maçaneta
    const cx = 160, cy = 160;
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (y > cy) continue;
      if (d < 117.5) P.set(x, y, (x + y) % 5 === 0 ? '#2e211b' : '#241a16');                                       // dentro da caixa de roda
      else if (d < 121) P.set(x, y, '#1d1410'); else if (d < 125) P.set(x, y, shade(color, -0.2)); }               // borda do para-lama
    P.box(135, 22, 185, 35, '#5f6668'); for (const x of [140, 180]) P.rect(x - 1, 27, x + 1, 29, '#a9b0b2');     // torre
    P.box(130, 135, 190, 150, '#4a4f52'); P.rect(130, 135, 190, 136, '#6a6f72');                                  // bandeja da suspensão
    for (let k = 0; k < 18; k++) P.set(80 + Math.floor(Math.abs(Math.sin(k * 5.1)) * 160), 50 + Math.floor(Math.abs(Math.sin(k * 3.7)) * 100), '#3a2a22');
  });
}
function shockSprite(S, old) { // amortecedor em pixel: haste cromada, corpo, mola por cima, óleo vazando no velho, "VAZOU"/"NOVO" de pé
  return S.pixSprite(50, 105, (P) => {
    P.rect(22, 7, 27, 47, '#c9cfd1'); P.rect(22, 7, 22, 47, '#eef2f3');
    P.box(16, 45, 33, 97, old ? '#3a3533' : '#f1c43c', { dark: 3, bottom: 2 }); P.rect(16, 45, 16, 97, old ? '#55504e' : '#ffe08a');
    for (let y = 10; y < 48; y += 5.5) for (let x = 10; x <= 39; x++) { const dy = Math.round(y + Math.sqrt(Math.max(0, 1 - ((x - 24.5) / 14.5) ** 2)) * 2.5); P.set(x, dy, old ? '#8a4a3a' : '#c7453b'); P.set(x, dy + 1, old ? '#6a3a2e' : '#9a2f28'); } // mola
    if (old) { for (let k = 0; k < 6; k++) P.rect(30, 50 + k * 8, 31, 54 + k * 8, '#140a05'); P.rect(29, 98, 32, 100, '#140a05'); } // óleo escorrendo pela lateral
    (old ? 'VAZOU' : 'NOVO').split('').forEach((ch, k) => text(P, ch, 23, 58 + k * 7, old ? '#f4efe6' : '#1d1410'));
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
    const nut = (p) => S.add({ x: p.x, y: p.y, z: 5, hr: 34, rot: 0, img: S.pixSprite(18, 18, (P) => { P.poly([[5, 1], [13, 1], [17, 9], [13, 17], [5, 17], [1, 9]], (x) => (x < 6 ? '#eef2f3' : x > 12 ? '#8a9294' : '#c9cfd1')); P.ellipse(9, 9, 3, 3, '#6c7477'); }) });
    const nTop = nut(TOP), nBot = nut(BOT);
    let lift = 0;
    S.add({ z: 0.5, draw(g) { g.fillStyle = '#c7453b'; g.fillRect(180, 640 - lift * 80, 120, 20); g.fillStyle = '#3a3533'; g.fillRect(230, 660 - lift * 80, 20, lift * 80 + 40); label(g, 'MACACO', 240, 690, { size: 14, color: '#f4efe6' }); } });
    // 1
    S.step(0, 'Levanta o carro no macaco. Bombeia!');
    const macaco = S.add({ x: 240, y: 630, z: 0, hw: 75, hh: 55 }); // a alavanca do macaco, no canto
    await S.hold({ at: macaco, duration: 1.4, label: 'Segura pra bombear o macaco', sfx: 'catraca', sfxEvery: 0.3, onProgress: (f) => { lift = f; } });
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
    neu.z = 3; // no lugar do velho: as porcas ficam por cima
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
    macaco.y = 630 - 70; // o macaco subiu junto com o carro
    await S.hold({ at: macaco, duration: 1, label: 'Segura pra baixar o macaco', onProgress: (f) => { lift = 1 - f; } });
    S.say('Empurra o para-lama pra ver se ainda balança.');
    const paralama = S.add({ x: 640, y: 95, z: 0, hw: 300, hh: 55 });
    await S.pick([paralama], { hint: 'now', slip: false }); S.remove(paralama);
    await S.tween(neu, { y: 360 }, 150, eOut); await S.tween(neu, { y: 340 }, 250, eIn);
    S.boom('TUM. FIRME!', 640, 150, { size: 42, color: '#8fd3c1', fg: '#1d1410', life: 1.2 });
    S.good('Nada de cama elástica!');
    await S.wait(800);
  },
};
