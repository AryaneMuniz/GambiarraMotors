// Tela de carregamento em PIXEL ART: orla ao pôr do sol, calçadão de ondinhas, coqueiros,
// morro com casinhas acendendo e um fusquinha pixel passando (a pista e os coqueiros andam, o carro fica).
// Desenha numa grade pequena (altura 180) e amplia sem suavizar.
import { Px, sh, mix } from '../scene/oficina-pixel.js';
import { carSpriteSDF, OX as COX, OY as COY } from '../scene/carros-sdf.js';

const GH = 180;
const SKY = ['#5e4f98', '#7a5aa6', '#9c63a6', '#c06ba2', '#e0789a', '#f08f7c', '#f6aa6c', '#f8c27a', '#fad79a'];
const HORIZON = 112, SAND = 142, WALK = 156, ROAD = 163;

let cache = null; // { w, bg, palm, car }

function buildStatic(GW) {
  const P = new Px(GW, GH);
  // céu em faixas com pontilhado na troca
  for (let y = 0; y < HORIZON; y++) for (let x = 0; x < GW; x++) {
    const f = y / HORIZON * (SKY.length - 1), i = Math.floor(f), fr = f - i;
    P.set(x, y, fr > 0.55 && (x + y) % 2 === 0 ? SKY[Math.min(SKY.length - 1, i + 1)] : SKY[i]);
  }
  // sol com halo em anéis
  const sx = Math.round(GW * 0.66), sy = HORIZON - 4;
  P.ellipse(sx, sy, 30, 30, (x, y) => ((x + y) % 2 && y < HORIZON ? '#fbd99c' : null));
  P.ellipse(sx, sy, 22, 22, (x, y) => (y < HORIZON ? '#fde3ad' : null));
  P.ellipse(sx, sy, 16, 16, (x, y) => (y < HORIZON ? '#fff1c9' : null));
  // morros dos lados (um com casinhas)
  const hillL = (x) => HORIZON - 26 * Math.exp(-(((x - GW * 0.12) / (GW * 0.13)) ** 2)) - 10 * Math.exp(-(((x - GW * 0.28) / (GW * 0.07)) ** 2));
  const hillR = (x) => HORIZON - 22 * Math.exp(-(((x - GW * 0.92) / (GW * 0.12)) ** 2));
  for (let x = 0; x < GW; x++) {
    for (let y = Math.round(hillL(x)); y < HORIZON; y++) P.set(x, y, y === Math.round(hillL(x)) ? '#9a6fa6' : (x + y) % 7 === 0 ? '#6e4f86' : '#7a5a92');
    for (let y = Math.round(hillR(x)); y < HORIZON; y++) P.set(x, y, y === Math.round(hillR(x)) ? '#9a6fa6' : '#7a5a92');
  }
  let seed = 3; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < GW * 0.9; i++) { // casinhas no morro da esquerda
    const x = Math.floor(rnd() * GW * 0.34), top = Math.round(hillL(x)) + 2 + Math.floor(rnd() * 10); if (top > HORIZON - 3) continue;
    const c = ['#c8643c', '#d77a4a', '#b9573a', '#e0915c', '#d86f86', '#e7b26a'][Math.floor(rnd() * 6)];
    for (let yy = top; yy < Math.min(HORIZON, top + 3); yy++) for (let xx = x; xx < x + 3; xx++) P.set(xx, yy, mix(c, '#7a5a92', 0.35));
    P.set(x + 1, top + 1, rnd() < 0.45 ? '#ffe08a' : sh(c, -0.5));
  }
  // mar com faixas e reflexo do sol
  const SEA = ['#d77c9c', '#b56f9e', '#8e64a0', '#6e5c9c', '#5a5596'];
  for (let y = HORIZON; y < SAND; y++) for (let x = 0; x < GW; x++) {
    const f = (y - HORIZON) / (SAND - HORIZON) * (SEA.length - 1), i = Math.floor(f);
    let c = (f - i > 0.6 && (x + y) % 2) ? SEA[Math.min(SEA.length - 1, i + 1)] : SEA[i];
    if (Math.abs(x - sx) < 14 - (y - HORIZON) * 0.25 && (y % 3 === 0)) c = mix(c, '#ffe2b0', 0.5);
    P.set(x, y, c);
  }
  for (let x = 0; x < GW; x++) { P.set(x, SAND - 1, '#f4efe6'); if ((x >> 2) % 2) P.set(x, SAND - 2, '#e8d8e0'); } // espuma
  // areia
  for (let y = SAND; y < WALK; y++) for (let x = 0; x < GW; x++) P.set(x, y, (x * 7 + y * 3) % 11 === 0 ? '#e0b27c' : (x + y) % 9 === 0 ? '#f7d6a6' : '#f2c690');
  // calçadão de ondinhas (preto e branco)
  for (let y = WALK; y < ROAD - 1; y++) for (let x = 0; x < GW; x++) { const wv = Math.round(Math.sin(x / 4) * 2) + 159; P.set(x, y, Math.abs(y - wv) < 1 ? '#2b1a2e' : '#f4efe6'); }
  // meio-fio e pista
  for (let x = 0; x < GW; x++) { P.set(x, ROAD - 1, '#c9b8a8'); P.set(x, ROAD, '#8a7a7a'); }
  for (let y = ROAD + 1; y < GH; y++) for (let x = 0; x < GW; x++) P.set(x, y, (x * 13 + y * 5) % 17 === 0 ? '#3e3046' : '#4a3a52');
  return P.toCanvas();
}

function buildPalm() { // coqueiro pixel (32x60)
  const L = new Px(36, 62);
  for (let y = 18; y < 61; y++) { const x = 17 + Math.round(Math.sin(y / 14) * 3); L.set(x, y, '#5a3a4a'); L.set(x + 1, y, '#4a2e3e'); if (y % 4 === 0) L.set(x, y, '#6e4a5a'); }
  const leaf = (dx, dy, len) => { // folha arqueada: sobe, cai, com franjinha embaixo
    for (let i = 0; i < len; i++) { const x = 18 + Math.round(dx * i), y = 17 + Math.round(dy * i + i * i * 0.045);
      L.set(x, y, '#4e3660'); L.set(x, y - 1, '#6a4a7a');
      if (i > 2 && i % 2 === 0) { const fr = Math.min(4, 1 + Math.floor(i / 4)); for (let k = 1; k <= fr; k++) L.set(x + (dx > 0 ? -1 : 1) * (k >> 1), y + k, '#3d2a4a'); } } };
  leaf(1, -0.7, 17); leaf(-1, -0.7, 17); leaf(0.95, -0.15, 15); leaf(-0.95, -0.15, 15); leaf(0.45, -1, 11); leaf(-0.45, -1, 11);
  L.ellipse(18, 18, 2.5, 2, '#6b4a3a');
  L.outline(-0.5);
  return L.toCanvas();
}

/** Desenha a cena (no lugar do drawBeach antigo). */
export function drawBeachPixel(ctx, w, h, t) {
  const GW = Math.max(200, Math.ceil(GH * w / h));
  if (!cache || cache.w !== GW) cache = { w: GW, bg: buildStatic(GW), palm: buildPalm(), car: carSpriteSDF('#6fa8d6', 'besouro', { yaw: 0, scale: 0.42 }) };
  const g = cache.small || (cache.small = document.createElement('canvas'));
  if (g.width !== GW) { g.width = GW; g.height = GH; }
  const c = g.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.drawImage(cache.bg, 0, 0);
  // nuvens andando devagar
  c.fillStyle = '#f2c0c8';
  for (let i = 0; i < 4; i++) { const cx = Math.round(((i * 97 + t * 3) % (GW + 60)) - 30), cy = 18 + i * 13;
    c.fillRect(cx, cy, 22, 3); c.fillRect(cx + 4, cy - 2, 12, 2); c.fillStyle = '#e8a8b8'; c.fillRect(cx + 2, cy + 3, 18, 1); c.fillStyle = '#f2c0c8'; }
  // brilho do mar piscando
  c.fillStyle = '#ffe9c4';
  for (let i = 0; i < 14; i++) { const x = Math.round(GW * 0.66 + Math.sin(i * 7.3) * 26), y = HORIZON + 3 + (i * 5) % 26; if (Math.floor(t * 3 + i) % 3) c.fillRect(x, y, 3 + (i % 3), 1); }
  // passarinhos
  c.fillStyle = '#3a2a4a';
  for (let i = 0; i < 3; i++) { const bx = Math.round((GW - (t * 12 + i * 70) % (GW + 40))), by = 30 + i * 9, up = Math.floor(t * 5 + i) % 2;
    c.fillRect(bx - 2, by - up, 1, 1); c.fillRect(bx - 1, by, 1, 1); c.fillRect(bx, by + 1 - up, 1, 1); c.fillRect(bx + 1, by, 1, 1); c.fillRect(bx + 2, by - up, 1, 1); }
  // coqueiros e guarda-sóis passando (o carro anda pra esquerda, então a orla corre pra direita)
  const speed = 36, span = GW + 80;
  for (let i = 0; i < 4; i++) { const x = Math.round(((i * span / 4 + t * speed * 0.8) % span) - 40); c.drawImage(cache.palm, x, SAND - 50); }
  for (let i = 0; i < 3; i++) { const x = Math.round(((i * span / 3 + 30 + t * speed * 0.8) % span) - 40), y = SAND + 3;
    c.fillStyle = '#5a3a4a'; c.fillRect(x, y - 4, 1, 13);
    for (let k = -8; k <= 8; k++) { const top = Math.round(Math.sqrt(64 - k * k) * 0.55); c.fillStyle = Math.floor((k + 8) / 3) % 2 ? '#f4efe6' : '#d94a3a'; c.fillRect(x + k, y - 4 - top, 1, top + 1); }
    c.fillStyle = '#2b1a2e'; c.fillRect(x - 8, y - 3, 17, 1); }
  // faixas da pista correndo
  c.fillStyle = '#f1c43c';
  for (let x = -40; x < GW + 40; x += 28) c.fillRect(Math.round(x + (t * speed * 1.6) % 28), 172, 12, 2);
  // fusquinha pixel (de lado) balançando 1 pixel
  const car = cache.car, bob = Math.floor(t * 6) % 2;
  const cx = Math.round(GW * 0.5 - COX), cy = 175 - COY - bob;
  c.globalAlpha = 0.35; c.fillStyle = '#1e0e08'; c.fillRect(Math.round(GW * 0.5 - 30), 175, 60, 3); c.globalAlpha = 1;
  c.drawImage(car, cx, cy);
  // amplia pra tela sem suavizar (corta o excesso de cima se a tela for mais larga)
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(g, 0, 0, GW, GH, 0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
}
