// Filtro de ar (2D): soltar as 4 presilhas, tirar a tampa, tirar o filtro sujo (poeira!),
// limpar a caixa, pôr o filtro novo, tampar e prender as presilhas.
import { text } from '../scene/oficina-pixel.js';
import { W, H, TAU, shade, hgrad, vgrad, ink, slab, backdrop, grime, warmLight, hose, label, contact, eIn, eOut } from './paintkit.js';

const BOX = { x: 600, y: 380, w: 520, h: 300 };

// ---------- pixel art nativa (grade 320x180; 1 pixel = 4 pontos) ----------
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dither = (pal, t, x, y) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(t * (pal.length - 1) + BAYER[y & 3][x & 3] / 16)))];
function bg(S, color) { // capô aberto: carroceria, grade, motor à direita com o tubo de admissão, fundo da caixa do filtro
  return S.pixBg((P) => {
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) P.set(x, y, dither(['#8f6a55', '#a5806a', '#b8937a'], 0.4 + y / 300, x, y));
    P.poly([[30, 8], [290, 8], [302, 158], [18, 158]], (x) => (x < 30 ? shade(color, 0.1) : x > 290 ? shade(color, -0.2) : color));
    P.rect(30, 4, 290, 10, shade(color, -0.45)); for (let x = 50; x < 280; x += 40) P.rect(x, 6, x + 24, 8, shade(color, -0.3)); P.line(278, 10, 266, 22, '#c9cfd1');
    for (let y = 20; y < 145; y++) for (let x = 38; x < 283; x++) P.set(x, y, (x + y) % 4 ? '#2b211c' : '#33261f');
    P.box(18, 158, 302, 172, '#2b2826'); for (let x = 26; x < 296; x += 6) P.rect(x, 161, x + 2, 169, '#1d1714');      // grade
    P.box(225, 40, 280, 115, '#7d8285', { dark: 3 }); for (let y = 48; y < 112; y += 7) P.rect(229, y, 276, y, '#6a6f72'); // motor
    P.line(215, 95, 232, 82, '#2b2422', 11); P.line(232, 82, 240, 65, '#2b2422', 11); P.line(216, 92, 233, 79, '#3d3533', 3); // tubo de admissão
    for (let y = 58; y < 133; y++) for (let x = 85; x < 215; x++) P.set(x, y, (x * 3 + y * 7) % 11 === 0 ? '#3a2e24' : y < 62 ? '#3d3a38' : '#2d2a28'); // fundo da caixa
    P.rect(85, 57, 214, 57, '#1d1714'); P.rect(85, 133, 214, 133, '#1d1714'); P.rect(84, 58, 84, 132, '#1d1714'); P.rect(215, 58, 215, 132, '#1d1714');
  });
}
function filterSprite(S, dirty) { // filtro em pixel: moldura de borracha e as dobrinhas (sujo = marrom com poeira)
  return S.pixSprite(115, 65, (P) => {
    P.box(3, 3, 111, 61, dirty ? '#5a4a3a' : '#f1c43c', { dark: 3, bottom: 2 });
    P.rect(9, 9, 105, 55, dirty ? '#3a2e24' : '#fff3d6');
    for (let x = 10; x < 105; x += 4) { P.rect(x, 10, x, 54, dirty ? '#24180e' : '#e0c080'); P.rect(x + 1, 10, x + 1, 54, dirty ? '#4a3a2c' : '#fff9e8'); }
    if (dirty) for (let k = 0; k < 60; k++) { const x = 10 + Math.floor(Math.abs(Math.sin(k * 7.3)) * 94), y = 10 + Math.floor(Math.abs(Math.sin(k * 3.1)) * 44); P.rect(x, y, x + 1 + (k % 2), y + 1, '#2a1c10'); }
  });
}

export default {
  title: 'Filtro de ar',
  par: 50,
  steps: () => ['Soltar presilhas', 'Tirar a tampa', 'Tirar o sujo', 'Limpar a caixa', 'Pôr o novo', 'Testar'],
  async play(S, { car }) {
    S.setBg(bg(S, car.color || '#2ec4d6'));
    const dirty = S.add({ x: BOX.x, y: BOX.y, z: 2, hw: 200, hh: 110, img: filterSprite(S, true) });
    const fresh = S.add({ x: 1080, y: 650, z: 6, sx: 0.45, sy: 0.45, hw: 100, hh: 60, img: filterSprite(S, false) });
    const lid = S.add({ x: BOX.x, y: BOX.y, z: 4, hw: 250, hh: 145, img: S.pixSprite(140, 85, (P) => { // tampa preta da caixa do filtro
      P.box(3, 3, 136, 81, '#2b2422', { dark: 3, bottom: 2 }); P.rect(4, 4, 135, 5, '#4a4240');
      for (let y = 14; y < 72; y += 6) P.rect(12, y, 128, y, '#3a3230');
      P.rect(40, 36, 100, 48, '#1d1714'); text(P, 'FILTRO DE AR', 47, 40, '#f4efe6');
        }) });
    const clipPos = [[-250, -100], [250, -100], [-250, 100], [250, 100]];
    const clips = clipPos.map(([dx, dy]) => S.add({ x: BOX.x + dx, y: BOX.y + dy, z: 5, hr: 34, open: false, img: S.pixSprite(18, 18, (P) => { P.box(5, 2, 12, 15, '#c9cfd1'); P.rect(5, 2, 5, 15, '#eef2f3'); P.rect(6, 7, 11, 8, '#8a9294'); }, -0.6) }));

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
    const caixa = S.add({ x: BOX.x, y: BOX.y, z: 0, hw: 200, hh: 110 }); // segura em cima da caixa pra passar o pano
    await S.hold({ at: caixa, duration: 1.4, label: 'Segura pra limpar', sfx: 'clique', sfxEvery: 0.3, onProgress: (f) => { if (Math.random() < 0.3) S.emit('puff', BOX.x - 200 + Math.random() * 400, BOX.y + Math.random() * 80 - 40, 1, { speed: 60, life: 0.8 }); } });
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
    S.step(5, 'Dá a partida e acelera: o giro tem que subir bonito.');
    await S.finalTest({ kind: 'forca' });
    S.good('Acelerou bonito, motor respirando!');
    await S.wait(800);
  },
};
