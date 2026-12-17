// Lâmpada do farol (2D): tirar a tampa de trás do farol, girar e tirar a queimada,
// pegar a nova PELA BASE (nunca pelo vidro!), encaixar, tampar e testar.
import { text } from '../scene/oficina-pixel.js';
import { W, H, TAU, shade, hgrad, vgrad, ink, slab, hexNut, backdrop, grime, warmLight, hose, label, brushIn, fillShaded, rect, contact, eIn, eOut } from './paintkit.js';

const C = { x: 620, y: 350 };

// ---------- pixel art nativa (grade 320x180; 1 pixel = 4 pontos) ----------
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dither = (pal, t, x, y) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(t * (pal.length - 1) + BAYER[y & 3][x & 3] / 16)))];
function bg(S, color) { // atrás do farol, com o capô aberto: carroceria em volta, grade embaixo, carcaça do farol com a lente aparecendo de lado
  return S.pixBg((P) => {
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) P.set(x, y, dither(['#8f6a55', '#a5806a', '#b8937a'], 0.4 + y / 300, x, y));
    P.poly([[34, 10], [286, 10], [298, 150], [22, 150]], (x) => (x < 34 ? shade(color, 0.1) : x > 286 ? shade(color, -0.2) : color)); // carroceria
    P.rect(34, 6, 286, 12, shade(color, -0.45)); for (let x = 50; x < 280; x += 40) P.rect(x, 8, x + 24, 10, shade(color, -0.3)); P.line(275, 12, 262, 26, '#c9cfd1'); // capô aberto
    for (let y = 23; y < 138; y++) for (let x = 43; x < 278; x++) P.set(x, y, (x + y) % 4 ? '#2b211c' : '#33261f');              // cofre
    P.box(22, 150, 298, 168, '#2b2826'); for (let x = 30; x < 292; x += 6) P.rect(x, 153, x + 2, 165, '#1d1714');            // grade da frente
    // carcaça do farol (vista de trás) com a lente transparente e o refletor aparecendo do lado esquerdo
    P.poly([[74, 45], [92, 38], [92, 128], [74, 120]], (x, y) => ((x + y) % 3 ? '#c9e4ee' : '#eef8fb'));                 // lente
    P.poly([[80, 50], [92, 46], [92, 120], [80, 114]], (x, y) => (y % 4 < 2 ? '#d6dcde' : '#a9b0b2'));                     // refletor
    P.box(90, 35, 220, 130, '#4a4f52', { dark: 4, bottom: 3 }); P.rect(90, 35, 220, 37, '#5f6466');
    for (const [x, y] of [[96, 41], [214, 41], [96, 124], [214, 124]]) { P.rect(x - 2, y - 2, x + 2, y + 2, '#9aa0a6'); P.set(x + 2, y + 2, '#3a3e40'); }
    P.line(220, 105, 245, 118, '#2b2422', 4); P.line(245, 118, 260, 100, '#2b2422', 4);                                       // chicote do farol
    P.line(80, 75, 62, 90, '#2b2422', 5); P.line(62, 90, 57, 118, '#2b2422', 5);
  });
}
function bulbSprite(S, broken) { // lâmpada em pixel: base de metal com ranhura, vidro (queimado = cinza com mancha e filamento partido)
  return S.pixSprite(30, 55, (P) => {
    P.box(8, 38, 22, 50, '#c9a86a'); P.rect(9, 43, 21, 44, '#7a5a3a');
    P.ellipse(15, 25, 7, 13, broken ? '#5a5046' : '#fffbe8');
    if (broken) { P.ellipse(15, 20, 4, 4, '#2b1f1a'); P.line(12, 22, 14, 26, '#2b1f1a'); P.line(16, 19, 18, 24, '#2b1f1a'); }
    else { P.line(12, 26, 18, 26, '#d9a640'); P.rect(11, 16, 12, 23, '#ffffff'); }
  });
}

export default {
  title: 'Lâmpada do farol',
  par: 45,
  steps: () => ['Tirar a tampa', 'Tirar a queimada', 'Pegar a nova', 'Encaixar', 'Testar'],
  async play(S, { car }) {
    S.setBg(bg(S, car.color || '#2ec4d6'));
    const cover = S.add({ x: C.x, y: C.y, z: 5, rot: 0, hr: 120, img: S.pixSprite(70, 70, (P) => { // tampa de borracha redonda com nervuras e "ABRE" com setinha
      for (let y = 0; y < 70; y++) for (let x = 0; x < 70; x++) { const dx = x + 0.5 - 35, dy = y + 0.5 - 35, d = Math.hypot(dx, dy); if (d > 29.5) continue;
        const rib = d > 17 && Math.floor((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2) * 12) % 2 === 0;
        P.set(x, y, d > 28 ? '#1d1714' : rib ? '#3d3533' : dx + dy < -15 ? '#4a4240' : '#2b2422'); }
      text(P, 'ABRE', 28, 32, '#f4efe6'); P.line(46, 30, 46, 26, '#f1c43c'); P.line(46, 26, 42, 26, '#f1c43c'); P.set(43, 25, '#f1c43c'); P.set(43, 27, '#f1c43c');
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
    S.step(2, 'Pega a lâmpada nova (do jeito certo!).');
    // sem cartão: você toca na lâmpada. Pelo vidro = gordura do dedo (perde capricho); pela base de metal = certo
    const ax = Math.cos(neu.rot + Math.PI / 2), ay = Math.sin(neu.rot + Math.PI / 2); // eixo da lâmpada (do vidro pra base)
    const atBase = S.add({ x: neu.x + ax * 53, y: neu.y + ay * 53, z: 8, hr: 22 }), atGlass = S.add({ x: neu.x - ax * 10, y: neu.y - ay * 10, z: 7, hr: 34 });
    let touchedGlass = false;
    for (;;) {
      const h = await S.pick([atBase, atGlass], { hint: false });
      if (h === atBase) { S.good(touchedGlass ? 'Agora sim, pela base.' : 'Isso! Pela base, sem encostar no vidro.'); break; }
      if (!touchedGlass) S.oops('Dedo no vidro! A gordura da pele queima a lâmpada rapidinho. Pega pela BASE de metal', 0.15, 'Pegou a lâmpada pelo vidro', neu);
      else S.pop('Pela BASE de metal!', 'bad', 1200);
      touchedGlass = true;
    }
    S.remove(atBase); S.remove(atGlass);
    await S.tween(neu, { x: C.x, y: C.y, rot: 0.4, sx: 1, sy: 1 }, 600, eOut);
    // 4. encaixar
    S.step(3, 'Encaixa e gira pra travar.');
    await S.turn({ obj: neu, dir: 1, turns: 0.35, onProgress: (f, d) => { neu.rot = Math.max(0, neu.rot - d * TAU * 0.4); } });
    neu.rot = 0; S.sfx('clique');
    S.say('Agora a tampa de volta.');
    await S.pick([cover], { hintAfter: 2 });
    cover.z = 7; // a tampa fecha POR CIMA da lâmpada nova
    await S.tween(cover, { x: C.x, y: C.y, rot: 0, sx: 1, sy: 1 }, 500, eOut);
    await S.turn({ obj: cover, dir: 1, turns: 0.6, onProgress: (f, d) => { cover.rot += d * TAU; } });
    // 5. testar
    S.step(4, 'Liga o farol pra testar.');
    const chave = S.add({ x: 1110, y: 600, z: 7, hr: 60, img: S.pixSprite(26, 26, (P) => { // botão giratório do farol, com o desenhinho do farol
      P.ellipse(13, 13, 12, 12, '#1d1410'); P.ellipse(13, 13, 10, 10, '#3a3a40'); P.rect(12, 3, 14, 9, '#f1c43c');
      P.ellipse(10, 17, 4, 3, '#e8e2d4'); for (const y of [15, 17, 19]) P.rect(15, y, 19, y, '#e8e2d4'); }) });
    S.say('Gira o botão do farol no painel.');
    await S.pick([chave], { hint: 'now', slip: false }); await S.tween(chave, { rot: 0.9 }, 200);
    S.add({ z: 9, draw(g) { const gr = g.createRadialGradient(C.x, C.y, 20, C.x, C.y, 520); gr.addColorStop(0, 'rgba(255,248,210,.75)'); gr.addColorStop(1, 'rgba(255,248,210,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); } });
    S.flash(0.5, '255,250,220');
    S.boom('ACENDEU!', 640, 150, { size: 44, color: '#f1c43c', life: 1.2 });
    S.good('Farol aceso, sem multa!');
    await S.wait(900);
  },
};
