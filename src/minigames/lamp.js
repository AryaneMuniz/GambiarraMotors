// Lâmpada do farol (2D): tirar a tampa de trás do farol, girar e tirar a queimada,
// pegar a nova PELA BASE (nunca pelo vidro!), encaixar, tampar e testar.
import { W, H, TAU, shade, hgrad, vgrad, ink, slab, hexNut, backdrop, grime, warmLight, hose, label, brushIn, fillShaded, rect, contact, eIn, eOut } from './paintkit.js';

const C = { x: 620, y: 350 };

function bg(S, color) {
  return S.paintBg((g, rng) => {
    backdrop(g, rng, '#8f6a55', '#a5806a', 1);
    // lataria do bico em volta
    g.beginPath(); g.roundRect(90, 40, 1100, 560, 50); g.fillStyle = vgrad(g, 40, 600, color, 0.25, -0.35); g.fill(); ink(g, 3);
    g.beginPath(); g.roundRect(170, 90, 940, 460, 30); g.fillStyle = vgrad(g, 90, 550, '#3a2c26', 0.05, -0.45); g.fill(); ink(g, 3);
    // carcaça do farol (vista de trás)
    slab(g, rng, 360, 140, 520, 380, 40, '#4a4f52', { brush: 0.6 });
    hose(g, [[880, 420], [980, 470], [1040, 400]], 16, '#2b2422');
    hose(g, [[320, 300], [250, 360], [230, 470]], 20, '#2b2422');
    grime(g, rng, 380, 160, 480, 340, 10, 0.3);
    warmLight(g);
  });
}
function bulbSprite(S, broken) {
  return S.sprite(120, 220, (g) => {
    g.beginPath(); g.roundRect(-30, 40, 60, 46, 8); g.fillStyle = hgrad(g, -30, 30, '#c9a86a'); g.fill(); ink(g, 2);   // base
    g.fillStyle = '#7a5a3a'; g.fillRect(-26, 60, 52, 6);
    g.beginPath(); g.ellipse(0, -10, 26, 50, 0, 0, TAU); g.fillStyle = broken ? 'rgba(90,80,70,.85)' : 'rgba(255,252,235,.92)'; g.fill(); ink(g, 2); // vidro
    g.strokeStyle = broken ? '#2b1f1a' : '#d9a640'; g.lineWidth = 3;
    if (broken) { g.beginPath(); g.moveTo(-8, -18); g.lineTo(-2, -6); g.moveTo(3, -22); g.lineTo(9, -10); g.stroke(); g.fillStyle = 'rgba(30,20,15,.5)'; g.beginPath(); g.ellipse(0, -30, 16, 14, 0, 0, TAU); g.fill(); }
    else { g.beginPath(); g.moveTo(-8, -12); g.lineTo(8, -12); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-10, -26, 5, 14, -0.2, 0, TAU); g.fill(); }
  });
}

export default {
  title: 'Lâmpada do farol',
  par: 45,
  steps: () => ['Tirar a tampa', 'Tirar a queimada', 'Pegar a nova', 'Encaixar', 'Testar'],
  async play(S, { car }) {
    S.setBg(bg(S, car.color || '#2ec4d6'));
    const cover = S.add({ x: C.x, y: C.y, z: 5, rot: 0, hr: 120, img: S.sprite(280, 280, (g) => {
      g.beginPath(); g.arc(0, 0, 118, 0, TAU); g.fillStyle = hgrad(g, -118, 118, '#2b2422', -0.2, 0.3); g.fill(); ink(g, 3);
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 70, Math.sin(a) * 70); g.lineTo(Math.cos(a) * 112, Math.sin(a) * 112); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 10; g.stroke(); }
      label(g, 'ABRE ↺', 0, 6, { size: 22, color: '#f4efe6' });
    }) });
    const old = S.add({ x: C.x, y: C.y, z: 3, rot: 0, hr: 70, img: bulbSprite(S, true), visible: true });
    const neu = S.add({ x: 1060, y: 640, z: 6, rot: 1.3, hr: 70, sx: 0.8, sy: 0.8, img: bulbSprite(S, false) });
    S.add({ z: 1, draw(g) { contact(g, 1060, 690, 70, 12, 0.4); } });

    // 1. tampa
    S.step(0, 'Gira a tampa de borracha do farol pra soltar.');
    await S.pick([cover], { hintAfter: 3 });
    await S.turn({ obj: cover, dir: -1, turns: 0.6, onProgress: (f, d) => { cover.rot -= d * TAU; } });
    S.sfx('parafuso');
    await S.tween(cover, { x: 200, y: 640, rot: -1.2, sx: 0.6, sy: 0.6 }, 500, eOut);
    // 2. queimada
    S.step(1, 'Olha ela lá, queimada. Gira pra soltar e tira.');
    await S.pick([old], { hintAfter: 2 });
    await S.turn({ obj: old, dir: -1, turns: 0.35, onProgress: (f, d) => { old.rot -= d * TAU * 0.4; } });
    await S.tween(old, { x: 1400, y: 200, rot: 1.5 }, 500, eIn); old.visible = false;
    S.pop('Filamento partido. Morreu mesmo.', 'info', 1400);
    // 3. pegar a nova
    S.step(2, 'Pega a lâmpada nova.');
    const how = await S.choose('Como você pega a lâmpada nova?', [{ id: 'vidro', label: 'Pelo vidro, com o dedão' }, { id: 'base', label: 'Pela base de metal' }]);
    if (how === 'vidro') S.oops('Dedo no vidro deixa gordura e a lâmpada queima rapidinho!', 0.15, 'Pegou a lâmpada pelo vidro', neu);
    else S.good('Isso! Pela base, sem encostar no vidro.');
    await S.pick([neu], { hintAfter: 2 });
    await S.tween(neu, { x: C.x, y: C.y, rot: 0.4, sx: 1, sy: 1 }, 600, eOut);
    // 4. encaixar
    S.step(3, 'Encaixa e gira pra travar.');
    await S.turn({ obj: neu, dir: 1, turns: 0.35, onProgress: (f, d) => { neu.rot = Math.max(0, neu.rot - d * TAU * 0.4); } });
    neu.rot = 0; S.sfx('clique');
    S.say('Agora a tampa de volta.');
    await S.pick([cover], { hintAfter: 2 });
    await S.tween(cover, { x: C.x, y: C.y, rot: 0, sx: 1, sy: 1 }, 500, eOut);
    await S.turn({ obj: cover, dir: 1, turns: 0.6, onProgress: (f, d) => { cover.rot += d * TAU; } });
    // 5. testar
    S.step(4, 'Liga o farol pra testar.');
    const b = S.button('Ligar o farol');
    await new Promise((res) => { b.onclick = () => { S.sfx('clique'); res(); }; });
    b.remove();
    S.add({ z: 9, draw(g) { const gr = g.createRadialGradient(C.x, C.y, 20, C.x, C.y, 520); gr.addColorStop(0, 'rgba(255,248,210,.75)'); gr.addColorStop(1, 'rgba(255,248,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); } });
    S.flash(0.5, '255,250,220');
    S.boom('ACENDEU!', 640, 150, { size: 44, color: '#f1c43c', life: 1.2 });
    S.good('Farol aceso, sem multa!');
    await S.wait(900);
  },
};
