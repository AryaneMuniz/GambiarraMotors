// Oficina em PIXEL ART de verdade (sem filtro): desenhada pixel a pixel numa grade de 427x240.
// 1 pixel da grade = 3 unidades da cena 1280x720 (mesmo tamanho do pixel do personagem).
// Traço igual ao do personagem: contorno escuro colorido, cores chapadas com 2-3 tons, luz da esquerda.
import { makeRng } from '../core/rng.js';

export const GW = 427, GH = 240, U = 3;
export const GH2 = GH + 70; // chão a mais embaixo (a tela pode mostrar abaixo da cena sem esticar/borrar)
// mesmas medidas da cena, na grade
const BACK = { x0: 110, x1: 316, y0: 50, y1: 173 };
const DOOR = { x0: 160, x1: 266, y0: 83, y1: 172 };
const VP = { x: 213, y: 110 };

// ---------- cores ----------
const rgbCache = new Map();
export function rgb(hex) {
  let v = rgbCache.get(hex); if (v) return v;
  let h = hex.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16); v = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; rgbCache.set(hex, v); return v;
}
const toHex = (r, g, b) => '#' + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
export function sh(hex, amt) { const [r, g, b] = rgb(hex); const t = amt < 0 ? 0 : 255, p = Math.abs(amt); return toHex(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p); }
export function mix(a, b, t) { const A = rgb(a), B = rgb(b); return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }

// ---------- "tela" de pixels ----------
export class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  set(x, y, c) { x |= 0; y |= 0; if (!c || x < 0 || y < 0 || x >= this.w || y >= this.h) return; const [r, g, b] = rgb(c), i = (y * this.w + x) * 4; this.d[i] = r; this.d[i + 1] = g; this.d[i + 2] = b; this.d[i + 3] = 255; }
  has(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; }
  get(x, y) { if (!this.has(x, y)) return null; const i = (y * this.w + x) * 4; return toHex(this.d[i], this.d[i + 1], this.d[i + 2]); }
  clear(x, y) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[(y * this.w + x) * 4 + 3] = 0; }
  rect(x0, y0, x1, y1, c) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, c); }
  // retângulo com volume: coluna da esquerda clara, últimas colunas em sombra, base escura
  box(x0, y0, x1, y1, c, { dark = 2, top = 1, bottom = 1 } = {}) {
    const hi = sh(c, 0.16), s1 = sh(c, -0.16), s2 = sh(c, -0.3);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let col = c;
      if (x > x1 - dark) col = x === x1 ? s2 : s1; else if (x === x0) col = hi;
      if (y < y0 + top) col = sh(col, 0.12); if (y > y1 - bottom) col = sh(col, -0.18);
      this.set(x, y, col);
    }
  }
  line(x0, y0, x1, y1, c, w = 1) { // Bresenham
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy;
    for (;;) { for (let k = 0; k < w; k++) this.set(x0 + (dx > -dy ? 0 : k), y0 + (dx > -dy ? k : 0), c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  }
  // polígono preenchido por varredura (sem anti-aliasing). fn(x,y) pode devolver a cor por pixel
  poly(pts, c) {
    let y0 = Infinity, y1 = -Infinity; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = []; const yy = y + 0.01;
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]) - 1; x++) this.set(x, y, typeof c === 'function' ? c(x, y) : c);
    }
  }
  ellipse(cx, cy, rx, ry, c) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry; if (dx * dx + dy * dy <= 1) this.set(x, y, typeof c === 'function' ? c(x, y, dx, dy) : c); } }
  // muda a cor do que já está pintado (luz, sombra, névoa) — continua pixel chapado
  tint(fn, x0 = 0, y0 = 0, x1 = this.w - 1, y1 = this.h - 1) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = (y * this.w + x) * 4; if (!this.d[i + 3]) continue; const r = fn(x, y, this.d[i], this.d[i + 1], this.d[i + 2]); if (r) { this.d[i] = r[0]; this.d[i + 1] = r[1]; this.d[i + 2] = r[2]; } }
  }
  // contorno escuro em volta do que foi desenhado (igual ao personagem)
  outline(amt = -0.6, only = null) {
    const out = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.has(x, y)) continue;
      for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) if (this.has(a, b)) { out.push([x, y, only || sh(this.get(a, b), amt)]); break; }
    }
    for (const [x, y, c] of out) this.set(x, y, c);
  }
  stamp(dst, dx = 0, dy = 0) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const i = (y * this.w + x) * 4; if (this.d[i + 3]) { const di = ((y + dy) * dst.w + (x + dx)) * 4; if (x + dx < 0 || y + dy < 0 || x + dx >= dst.w || y + dy >= dst.h) continue; dst.d[di] = this.d[i]; dst.d[di + 1] = this.d[i + 1]; dst.d[di + 2] = this.d[i + 2]; dst.d[di + 3] = 255; } } }
  toCanvas() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; c.getContext('2d').putImageData(new ImageData(this.d, this.w, this.h), 0, 0); return c; }
}

// objeto com contorno: desenha numa camada, contorna e carimba na cena
function obj(P, fn, amt = -0.6) { const L = new Px(P.w, P.h); fn(L); L.outline(amt); L.stamp(P); return L; }

// ---------- fontinha pixel (só as letras usadas) ----------
export const F3 = { // 3x5 (letras, números e sinais)
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111',
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', '-': '000000111000000', ' ': '000000000000000',
};
const F5 = { // 5x7
  G: '01110100011000010111100011000101110', A: '01110100011000111111100011000110001', M: '10001110111010110101100011000110001',
  B: '11110100011000111110100011000111110', I: '11111001000010000100001000010011111', R: '11110100011000111110101001001010001',
};
export function text(P, str, x, y, c, font = F3) {
  const w = font === F3 ? 3 : 5, h = font === F3 ? 5 : 7;
  for (const ch of str) { const g = font[ch]; if (g) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (g[j * w + i] === '1') P.set(x + i, y + j, c); x += w + 1; }
  return x;
}
export const textW = (str, font = F3) => str.length * ((font === F3 ? 3 : 5) + 1) - 1;

// ---------- paleta ----------
const C = {
  ink: '#3a2418', ceil: '#7d5040', beam: '#4a2e22', wall: '#e3b48a', side: '#c48a62', brick: '#cf7a52', mortar: '#e8bf98',
  floor: '#b0866a', joint: '#97705a', peg: '#4f8fa6', wood: '#8a5a3c', red: '#b8433a', amarelo: '#f1c43c', verde: '#3f9b5a', metal: '#a9b0b2',
};

// parede esquerda em perspectiva: t = 0 (frente) .. 1 (fundo), v = 0 (teto) .. 1 (chão)
const wl = (t, v) => { const x = t * BACK.x0, yt = t * BACK.y0, yb = GH - t * (GH - BACK.y1); return [x, yt + (yb - yt) * v]; };
const depth = (t) => 1 - t * (1 - (BACK.x1 - BACK.x0) / GW);

// ================= SALA =================
function room(P, rng, up) {
  // teto de tábuas com vigas de ferro
  P.poly([[0, 0], [GW, 0], [BACK.x1, BACK.y0], [BACK.x0, BACK.y0]], (x, y) => {
    const t = y / BACK.y0, xl = BACK.x0 * t, xr = GW - (GW - BACK.x1) * t, u = (x - xl) / (xr - xl);
    const plank = Math.floor(u * 22) % 2, base = plank ? C.ceil : sh(C.ceil, -0.08);
    return (Math.floor(u * 22 * 4) % 4 === 0) ? sh(base, -0.22) : sh(base, -0.25 * (1 - t));
  });
  for (let i = 0; i <= 6; i++) { const t = i / 6; P.line(-70 + t * (GW + 140), 0, BACK.x0 + t * (BACK.x1 - BACK.x0), BACK.y0, C.beam, 2); }
  for (const t of [0.35, 0.7]) { const y = Math.round(t * BACK.y0); P.rect(Math.round(BACK.x0 * t), y, Math.round(GW - (GW - BACK.x1) * t), y + 1, C.beam); P.line(BACK.x0 * t, y + 2, GW - (GW - BACK.x1) * t, y + 2, sh(C.beam, -0.3)); }

  // parede do fundo: reboco com tijolinho aparecendo
  const wallC = up.pintura ? '#f0d2a8' : C.wall;
  const plaster = (x, y) => { // onde o reboco caiu, aparece tijolo
    if (up.pintura) return !(x > 290 && y > 150 && (x * 7 + y * 3) % 11 < 4);
    const n = Math.sin(x * 0.09) * 6 + Math.sin(y * 0.13 + x * 0.05) * 5 + Math.sin(x * 0.31 + y * 0.21) * 2;
    const patch = (x < 160 && y > 60 && y < 110) || (x > 268 && y < 82) || (y > 140 && x > 266);
    return !(patch && n > -3);
  };
  for (let y = BACK.y0; y <= BACK.y1; y++) for (let x = BACK.x0; x <= BACK.x1; x++) {
    if (plaster(x, y)) { P.set(x, y, (x * 13 + y * 7) % 23 === 0 ? sh(wallC, -0.06) : wallC); continue; }
    const row = Math.floor((y - BACK.y0) / 4), off = row % 2 ? 4 : 0, bx = Math.floor((x - BACK.x0 + off) / 9);
    const inRowY = (y - BACK.y0) % 4, inRowX = (x - BACK.x0 + off) % 9;
    if (inRowY === 3 || inRowX === 8) { P.set(x, y, C.mortar); continue; }
    const v = ((bx * 31 + row * 17) % 5);
    const b = [C.brick, sh(C.brick, -0.08), sh(C.brick, 0.06), '#c56c48', '#d68a5e'][v];
    P.set(x, y, inRowY === 0 ? sh(b, 0.1) : inRowY === 2 ? sh(b, -0.12) : b);
  }
  // borda do reboco quebrado (sombra embaixo/direita do reboco)
  for (let y = BACK.y0 + 1; y <= BACK.y1; y++) for (let x = BACK.x0; x < BACK.x1; x++) if (!plaster(x, y) && (plaster(x, y - 1) || plaster(x - 1, y))) P.set(x, y, sh(C.brick, -0.35));

  // azulejo (melhoria): faixa de azulejo azul e branco embaixo
  if (up.azulejo) for (let y = 146; y <= BACK.y1; y++) for (let x = BACK.x0; x <= BACK.x1; x++) {
    if (x >= DOOR.x0 - 6 && x <= DOOR.x1 + 6) continue;
    const gx = Math.floor((x - BACK.x0) / 6), gy = Math.floor((y - 146) / 6), ix = (x - BACK.x0) % 6, iy = (y - 146) % 6;
    P.set(x, y, ix === 5 || iy === 5 ? '#d8d2c4' : (gx + gy) % 2 ? '#f4efe6' : ((ix === 2 || iy === 2) ? '#2f5f9a' : '#4f8fc6'));
  }

  // paredes laterais (mais escuras perto de quem olha)
  const sideC = up.pintura ? '#d9b08a' : C.side;
  P.poly([[0, 0], [BACK.x0, BACK.y0], [BACK.x0, BACK.y1], [0, GH]], (x, y) => { const t = x / BACK.x0; const c = sh(sideC, -0.2 * (1 - t)); return (y + x * 2) % 37 === 0 ? sh(c, -0.06) : c; });
  P.poly([[GW, 0], [BACK.x1, BACK.y0], [BACK.x1, BACK.y1], [GW, GH]], (x, y) => { const t = (GW - x) / (GW - BACK.x1); return sh(sideC, -0.08 - 0.22 * (1 - t)); });
  if (up.azulejo) {
    P.poly([wl(0.25, 0.8), wl(1, 0.8), wl(1, 0.985), wl(0.25, 0.985)], (x, y) => {
      const t = x / BACK.x0, s = 2 + Math.round(3 * (1 - t)); const [, yt] = wl(t, 0.8); const ix = Math.floor(x / s), iy = Math.floor((y - yt) / s);
      if ((y - yt) % s === s - 1 || x % s === s - 1) return '#d8d2c4'; return (ix + iy) % 2 ? '#f4efe6' : '#4f8fc6'; });
  }
  // rodapé e quinas
  P.line(0, GH - 1, BACK.x0, BACK.y1, sh(sideC, -0.45), 2); P.line(GW, GH - 1, BACK.x1, BACK.y1, sh(sideC, -0.5), 2);
  P.line(BACK.x0, BACK.y0, BACK.x0, BACK.y1, sh(sideC, -0.4)); P.line(BACK.x1, BACK.y0, BACK.x1, BACK.y1, sh(sideC, -0.45));
  P.line(0, 0, BACK.x0, BACK.y0, sh(C.ceil, -0.4)); P.line(GW, 0, BACK.x1, BACK.y0, sh(C.ceil, -0.4));
  P.rect(BACK.x0, BACK.y1 - 2, BACK.x1, BACK.y1, sh(wallC, -0.35));

  // chão de cimento com juntas em perspectiva
  const floorC = up.piso ? '#c7a58c' : C.floor;
  P.poly([[BACK.x0, BACK.y1], [BACK.x1, BACK.y1], [GW, GH], [GW, GH2], [0, GH2], [0, GH]], (x, y) => {
    const near = (y - BACK.y1) / (GH - BACK.y1), light = Math.max(0, 1 - Math.abs(x - 213) / (90 + near * 120));
    let c = sh(floorC, -0.12 + 0.1 * light - 0.1 * near);
    if (((x * 3 + y * 5) % 17 === 0)) c = sh(c, -0.07); if (((x * 7 + y * 11) % 29 === 0)) c = sh(c, 0.07);
    return c;
  });
  for (const xb of [138, 176, 250, 288]) { const k = (GH2 - VP.y) / (BACK.y1 - VP.y); P.line(xb, BACK.y1 + 1, VP.x + (xb - VP.x) * k, GH2, sh(floorC, -0.22)); }
  for (const y of [184, 201, 226, 258, 296]) { const xl = Math.max(0, Math.ceil((GH - y) * BACK.x0 / (GH - BACK.y1)) + 1), xr = Math.min(GW, Math.floor(GW - (GH - y) * (GW - BACK.x1) / (GH - BACK.y1)) - 1); P.line(xl, y, xr, y, sh(floorC, -0.18)); } // juntas só no chão
  // manchas de óleo
  const stains = up.piso ? 2 : 7;
  for (let i = 0; i < stains; i++) { const cx = 90 + rng() * 250, cy = 182 + rng() * 52, rx = 4 + rng() * 9, ry = rx * 0.35;
    P.ellipse(cx, cy, rx, ry, (x, y, dx, dy) => { const c = P.get(x, y) || floorC; const r = dx * dx + dy * dy; return r < 0.45 ? sh(c, -0.28) : (x + y) % 2 ? sh(c, -0.16) : null; }); }
  // vaga pintada verde-amarela tracejada
  const q = [[173, 182], [253, 182], [302, 233], [125, 233]];
  for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
    for (let s = 0; s <= n; s++) { const x = Math.round(a[0] + (b[0] - a[0]) * s / n), y = Math.round(a[1] + (b[1] - a[1]) * s / n); const seg = Math.floor(s / 6) % 3;
      const c = seg === 2 ? null : seg === 0 ? C.amarelo : C.verde; if (!c) continue; const cc = up.piso ? c : sh(c, -0.18); P.set(x, y, cc); P.set(x + 1, y, cc); P.set(x, y + 1, sh(cc, -0.15)); } }
}

// ================= LÁ FORA (pela porta) =================
function outside(P, rng) {
  const { x0, x1, y0, y1 } = DOOR;
  const sky = ['#f7d08e', '#f6c27c', '#f3b06a', '#f19e5e', '#ec8f58', '#e7825a'];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const f = (y - y0) / (90) * (sky.length - 1), i = Math.min(sky.length - 1, Math.floor(f)), fr = f - i;
    const c = (fr > 0.7 && (x + y) % 2 === 0) || (fr > 0.85) ? sky[Math.min(sky.length - 1, i + 1)] : sky[i];
    P.set(x, y, c);
  }
  // nuvens compridas
  for (const [cx, cy, w] of [[180, 95, 26], [232, 89, 34], [205, 106, 20]]) for (let i = 0; i < w; i++) { P.set(cx + i, cy, '#fbe0b0'); if (i > 3 && i < w - 4) P.set(cx + i, cy - 1, '#fde9c4'); if (i % 3) P.set(cx + i, cy + 1, '#f6c98e'); }
  // sol com halo em anéis
  P.ellipse(245, 101, 17, 17, (x, y) => ((x + y) % 2 ? '#fbd99c' : null));
  P.ellipse(245, 101, 12, 12, '#fde3ad');
  P.ellipse(245, 101, 8, 8, '#fff1c9');
  // serra ao fundo
  P.poly([[x0, 140], [180, 121], [195, 111], [213, 124], [233, 132], [x1 + 1, 143], [x1 + 1, y1], [x0, y1]], (x, y) => ((x + y) % 2 && y < 128 ? '#eaa66c' : '#e59a62'));
  // morro de casinhas empilhadas
  const hill = (x) => 157 - 50 * Math.exp(-(((x - 217) / 40) ** 2));
  const walls = ['#c8643c', '#d77a4a', '#b9573a', '#e0915c', '#a94e3a', '#d86f86', '#7b9bb4', '#e7b26a', '#f0d7b5'];
  for (let row = 0; row < 24; row++) {
    for (let x = x0 - 3; x < x1; x += 4 + Math.floor(rng() * 4)) {
      const top = Math.round(hill(x) + row * 2.4 + rng() * 2); if (top > 162) continue;
      const w = 4 + Math.floor(rng() * 4), h = 3 + Math.floor(rng() * 3);
      const c = walls[Math.floor(rng() * (rng() < 0.85 ? 5 : 9))];
      for (let yy = top; yy < top + h; yy++) for (let xx = x; xx < x + w; xx++) if (xx >= x0 && xx <= x1) P.set(xx, yy, xx === x + w - 1 ? sh(c, -0.18) : c);
      for (let xx = x; xx < x + w; xx++) if (xx >= x0 && xx <= x1) P.set(xx, top, sh(c, -0.4)); // laje/telhado
      if (rng() < 0.6) { const wx = x + 1 + Math.floor(rng() * (w - 2)); if (wx <= x1) P.set(wx, top + 2, rng() < 0.3 ? '#ffe08a' : sh(c, -0.5)); }
      if (rng() < 0.06) for (let xx = x; xx < x + w; xx++) if (xx <= x1) P.set(xx, top + h - 1, '#f4efe6'); // roupa no varal
    }
  }
  // névoa quente no alto do morro
  P.tint((x, y, r, g, b) => { const a = Math.max(0, 0.32 - (y - 110) / 160); if (a <= 0) return null; return [r + (246 - r) * a, g + (190 - g) * a, b + (120 - b) * a]; }, x0, y0, x1, y1);
  // calçada e rua
  P.rect(x0, 160, x1, 162, '#c9a98a'); P.rect(x0, 160, x1, 160, '#dcbfa2'); P.rect(x0, 163, x1, y1, '#7d6a63');
  for (let x = x0; x <= x1; x += 2) P.set(x, 163, '#5f504a');
  for (let x = x0 + 4; x <= x1; x += 14) P.rect(x, 168, x + 6, 168, '#c9b48a');
  // quitanda na esquina
  obj(P, (L) => {
    L.box(184, 143, 216, 161, '#f0d7b5', { dark: 2 });
    L.rect(186, 145, 214, 151, '#f4efe6'); text(L, 'QUITANDA', 200 - Math.floor(textW('QUITANDA') / 2), 146, '#3a2418');
    for (let x = 185; x <= 215; x++) { L.set(x, 152, Math.floor((x - 185) / 3) % 2 ? '#f4efe6' : '#3f9b5a'); L.set(x, 153, Math.floor((x - 185) / 3) % 2 ? '#e8e2d4' : '#2f7d45'); }
    L.rect(190, 154, 203, 161, '#6b4a3a'); L.rect(190, 154, 203, 154, '#4e3428');
    L.rect(188, 157, 206, 161, '#9fd36b'); for (const [x, y, c] of [[190, 158, '#c7453b'], [193, 158, '#f1c43c'], [196, 159, '#d9622b'], [199, 158, '#c7453b'], [202, 158, '#f1c43c'], [204, 159, '#3f9b5a']]) { L.set(x, y, c); L.set(x + 1, y, c); }
  }, -0.5);
  // postes de luz e fios embolados
  for (const px of [173, 257]) { P.rect(px, 100, px + 1, 161, '#4a2e22'); P.set(px, 100, '#6a4433'); P.rect(px - 5, 104, px + 6, 104, '#4a2e22'); for (const k of [-4, 0, 5]) P.set(px + k, 103, '#d8d0c0'); }
  for (let i = 0; i < 8; i++) {
    const ya = 100 + rng() * 14, yb = 103 + rng() * 3, yc = 103 + rng() * 4, yd = 98 + rng() * 14;
    const seg = (xa, ya_, xb, yb_, sag) => { let prev = null; for (let x = xa; x <= xb; x++) { const t = (x - xa) / (xb - xa); const y = ya_ + (yb_ - ya_) * t + sag * 4 * t * (1 - t); if (prev) P.line(prev[0], prev[1], x, y, '#3a2418'); prev = [x, y]; } };
    seg(x0, ya, 173, yb, 3 + rng() * 4); seg(174, yb, 257, yc, 6 + rng() * 10); seg(258, yc, x1, yd, 2 + rng() * 5);
  }
  for (let i = 0; i < 10; i++) { const a = rng() * 6.28; P.ellipse(173 + Math.cos(a) * 3, 110 + Math.sin(a) * 2, 2 + rng() * 2, 1 + rng() * 2, (x, y, dx, dy) => (dx * dx + dy * dy > 0.5 ? '#3a2418' : null)); }
}

// ================= COISAS DA OFICINA =================
function cylinder(L, cx, yTop, w, h, c, { label = null, cap = null } = {}) {
  const x0 = Math.round(cx - w / 2), x1 = Math.round(cx + w / 2) - 1, y0 = Math.round(yTop), y1 = Math.round(yTop + h) - 1;
  L.box(x0, y0, x1, y1, c, { dark: Math.max(1, Math.round(w / 4)) });
  if (label && h > 6) { const ly0 = y0 + Math.round(h * 0.35), ly1 = y0 + Math.round(h * 0.62); L.box(x0, ly0, x1, ly1, label, { dark: Math.max(1, Math.round(w / 4)) }); }
  L.rect(x0, y0, x1, y0, sh(c, 0.25)); if (cap) L.rect(x0 + Math.floor(w / 4), y0 - 2, x1 - Math.floor(w / 4), y0 - 1, cap);
}
function tire(L, cx, cy, rx, ry, th, top = true) {
  // lateral (banda de rodagem com sulcos), clara do lado esquerdo e com a curva de baixo
  for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
    const dx = (x + 0.5 - cx) / rx; if (Math.abs(dx) > 1) continue;
    const yb = Math.round(cy + th + ry * Math.sqrt(1 - dx * dx)), yt = Math.round(cy + ry * Math.sqrt(1 - dx * dx) * 0.2);
    for (let y = Math.round(cy); y <= yb; y++) {
      let c = dx < -0.55 ? '#3a3533' : dx > 0.6 ? '#1c1817' : '#2b2624';
      if ((x + Math.floor(y / 2)) % 4 === 0 && y > yt && y < yb - 1) c = sh(c, -0.35);   // sulcos
      if (y === yb) c = '#0d0a09';                                                         // risco separando do pneu de baixo
      else if (y === yb - 1) c = sh(c, -0.2);
      L.set(x, y, c);
    }
  }
  // face de cima: anel de borracha + furo escuro (com a parede de dentro aparecendo no fundo)
  L.ellipse(cx, cy, rx, ry, (x, y, dx, dy) => {
    const r = dx * dx + dy * dy;
    if (r < 0.3) { if (!top) return '#1c1817'; return dy > 0.15 ? '#2a2523' : '#0d0a09'; }
    if (r < 0.38) return '#55504c';                                                       // aro de dentro
    return dy < -0.45 ? '#4a4542' : dx < -0.5 ? '#423d3a' : dy > 0.5 ? '#2a2523' : '#3a3533';
  });
}

function props(P, rng, up) {
  // correntes penduradas do teto
  for (const [x, len] of [[100, 87], [333, 67], [337, 50]]) for (let y = 0; y < len; y++) { const k = y % 4; if (k === 3) continue; P.set(x, y, k === 0 ? '#5a6266' : '#8a9296'); if (k === 1) { P.set(x - 1, y, '#3a4144'); P.set(x + 1, y, '#3a4144'); } }

  // mural pintado (melhoria) na parede esquerda
  if (up.mural) obj(P, (L) => {
    const A = wl(0.18, 0.3), B = wl(0.8, 0.3), Cc = wl(0.8, 0.58), D = wl(0.18, 0.58);
    L.poly([A, B, Cc, D], (x, y) => { const t = x / BACK.x0; const [, yt] = wl(t, 0.3), [, yb] = wl(t, 0.58); const v = (y - yt) / (yb - yt);
      if (v > 0.75) return (x + y) % 3 ? '#3d6fa8' : '#5a8cc4'; if (v > 0.55 + Math.sin(x * 0.3) * 0.08) return (x + y) % 4 ? '#3f9b5a' : '#2f7d45';
      const sx = 0.62 * BACK.x0, [, sy] = wl(0.62, 0.4); if ((x - sx) ** 2 + ((y - sy) * 1.2) ** 2 < 36) return '#fff1c9'; return v < 0.25 ? '#f6c983' : '#f2a25e'; });
  }, -0.55);

  // prateleiras na parede esquerda, em perspectiva
  for (const v of [0.34, 0.52]) {
    const t0 = 0.12, t1 = 0.7, out = 15;
    const A = wl(t0, v), B = wl(t1, v), A2 = [A[0] + out * depth(t0), A[1]], B2 = [B[0] + out * depth(t1), B[1]];
    const th0 = 3 * depth(t0), th1 = 3 * depth(t1);
    obj(P, (L) => {
      for (const t of [0.2, 0.6]) { const p = wl(t, v), s = depth(t); L.line(p[0] + 1, p[1] + 2, p[0] + 1, p[1] + 11 * s, '#3a2418'); L.line(p[0] + 1, p[1] + 11 * s, p[0] + out * s * 0.8, p[1] + 2, '#4a3226'); }
      L.poly([A, B, B2, A2], (x, y) => ((x + y) % 5 === 0 ? '#5f3a25' : '#4e2f1d'));
      L.poly([A2, B2, [B2[0], B2[1] + th1], [A2[0], A2[1] + th0]], (x, y) => (y - (A2[1] + (B2[1] - A2[1]) * (x - A2[0]) / (B2[0] - A2[0])) < 1 ? '#a06e4c' : '#8a5a3c'));
      // latas e galões em cima
      const items = [['#3f9b5a', 6, 10, '#f1c43c'], ['#d9622b', 7, 11, '#f4efe6'], ['#f1c43c', 5, 9, '#3a2418'], ['#4f8fa6', 8, 12, '#f4efe6'], ['#c7453b', 6, 9, '#f1c43c'], ['#e9d9bd', 7, 11, '#3f9b5a']];
      for (let i = items.length - 1; i >= 0; i--) { const [c, w, h, l] = items[i]; const t = t0 + 0.05 + i * 0.09, p = wl(t, v), s = depth(t);
        cylinder(L, p[0] + out * s * 0.55, p[1] - Math.round(h * s), Math.max(3, Math.round(w * s)), Math.max(4, Math.round(h * s)), c, { label: l }); }
    });
  }

  // porta de enrolar recolhida (rolo de metal) e batentes de madeira
  obj(P, (L) => {
    const rollC = ['#4d5457', '#6c7477', '#9aa2a4', '#c9d0d2', '#b4bbbd', '#8a9294', '#6c7477', '#5a6164', '#4d5457', '#3c4245', '#33383a'];
    for (let y = 72; y <= 82; y++) for (let x = 156; x <= 271; x++) L.set(x, y, (x === 156 || x === 271) && (y === 72 || y === 82) ? null : rollC[y - 72]);
    for (let x = 158; x <= 269; x += 5) L.set(x, 76, '#e4e9ea');
    L.box(155, 82, 159, 172, '#8d6a55', { dark: 2 }); L.box(267, 82, 271, 172, '#8d6a55', { dark: 2 });
  });

  // placa de madeira pintada à mão
  obj(P, (L) => {
    const wc = up.placa ? '#f4efe6' : '#e2cfae';
    L.box(173, 57, 253, 74, wc, { dark: 2, bottom: 2 });
    for (let y = 60; y <= 72; y += 4) for (let x = 175; x <= 251; x++) if ((x * 7 + y) % 9 < 6) L.set(x, y, sh(wc, -0.07));
    const tw = textW('GAMBIARRA', F5), tx = 214 - Math.floor(tw / 2);
    const tc = up.placa ? '#d9622b' : '#b0472f';
    text(L, 'GAMBIARRA', tx - 1, 60, '#5a2a1c', F5); text(L, 'GAMBIARRA', tx, 60, '#5a2a1c', F5); // sombra
    text(L, 'GAMBIARRA', tx - 1, 59, tc, F5); text(L, 'GAMBIARRA', tx - 2, 59, tc, F5);           // letra grossa
    const sw = textW('MOTORS'); text(L, 'MOTORS', 213 - Math.floor(sw / 2), 68, '#3a2418');
    for (const [x, y] of [[175, 59], [251, 59], [175, 72], [251, 72]]) L.set(x, y, '#5d5048');
  });

  // painel perfurado com ferramentas
  obj(P, (L) => {
    L.box(115, 83, 155, 123, C.peg, { dark: 2 });
    for (let y = 86; y < 122; y += 3) for (let x = 117; x < 154; x += 3) L.set(x, y, '#2e5a6a');
    // chaves de boca
    for (const [x, len] of [[120, 20], [125, 17], [130, 14]]) { L.rect(x, 87, x + 1, 87 + len, '#b9c0c2'); L.rect(x, 87, x, 87 + len, '#dfe4e5'); L.rect(x - 1, 86, x + 2, 88, '#9aa2a4'); L.set(x, 86, null); L.set(x + 1, 86, null); L.rect(x - 1, 87 + len, x + 2, 88 + len, '#9aa2a4'); }
    // martelo
    L.rect(139, 90, 140, 108, '#a0683e'); L.rect(139, 90, 139, 108, '#c2865a'); L.rect(135, 88, 144, 91, '#6c7477'); L.rect(135, 88, 144, 88, '#9aa2a4');
    // chaves de fenda
    for (const [x, c, len] of [[147, '#e0b04a', 18], [151, '#c7453b', 15]]) { L.rect(x, 87, x + 1, 94, c); L.set(x, 87, sh(c, 0.3)); L.rect(x, 95, x, 95 + len - 8, '#b9c0c2'); }
    // mangueira enrolada
    for (let i = 0; i < 3; i++) L.ellipse(124, 113, 5 - i, 6 - i, (x, y, dx, dy) => (dx * dx + dy * dy > 0.55 ? (i % 2 ? '#e08a3a' : '#c46a22') : null));
  });

  // bancada com gaveteiro vermelho
  obj(P, (L) => {
    L.box(114, 131, 157, 174, C.red, { dark: 3 }); L.rect(116, 175, 118, 176, '#2b2422'); L.rect(153, 175, 155, 176, '#2b2422'); // pezinhos no chão
    for (let i = 0; i < 5; i++) { const y = 133 + i * 8; L.rect(116, y + 6, 154, y + 6, sh(C.red, -0.35)); L.rect(116, y, 154, y, sh(C.red, 0.12)); L.rect(130, y + 2, 141, y + 3, '#d9dcdc'); L.rect(130, y + 3, 141, y + 3, '#8a9294'); }
    L.box(112, 126, 159, 130, '#7a4a2e', { dark: 2, top: 1, bottom: 1 });
    for (let x = 113; x < 158; x += 7) L.set(x, 128, '#5f3a24');
  });
  // rádio de pilha
  obj(P, (L) => {
    const rc = up.radio ? '#d9622b' : '#8c5a3c';
    L.box(116, 117, 132, 125, rc, { dark: 2 });
    L.ellipse(121, 121.5, 3.2, 3.2, (x, y) => ((x + y) % 2 ? '#2b1f19' : '#5a4a42'));
    L.rect(125, 119, 130, 121, '#f1d9a8'); L.set(127, 120, '#c7453b');
    L.line(117, 117, 119, 114, '#3a2418'); L.line(119, 114, 129, 114, '#3a2418'); L.line(129, 114, 131, 117, '#3a2418');
    L.line(131, 116, 137, 100, '#c3c9cb');
  });
  // garrafa térmica e copinho
  obj(P, (L) => { cylinder(L, 149.5, 117, 6, 10, '#c7453b', { cap: '#f4efe6' }); L.rect(147, 120, 152, 121, '#f4efe6'); cylinder(L, 142, 122, 4, 4, '#f4efe6'); L.set(141, 122, '#6b3c1e'); L.set(142, 122, '#6b3c1e'); });

  // relógio
  obj(P, (L) => {
    L.ellipse(293, 70, 7.5, 7.5, '#3a2e28'); L.ellipse(293, 70, 6, 6, '#f7f0e2');
    for (const [x, y] of [[293, 65], [298, 70], [293, 75], [288, 70]]) L.set(x, y, '#3a2418');
    L.line(293, 70, 293, 66, '#3a2418'); L.line(293, 70, 296, 71, '#3a2418'); L.set(290, 67, '#ffffff');
  });
  // calendário com a ponta dobrada
  obj(P, (L) => {
    L.rect(277, 87, 300, 117, '#f4efe6'); L.rect(298, 87, 300, 117, '#ddd5c4');
    L.rect(277, 87, 300, 93, '#d9622b'); text(L, 'DEZ', 289 - Math.floor(textW('DEZ') / 2), 88, '#f4efe6');
    for (let y = 96; y <= 114; y += 4) for (let x = 279; x <= 297; x += 4) { L.set(x, y, '#b8ad9a'); L.set(x + 1, y, '#b8ad9a'); }
    L.set(287, 104, '#c7453b'); L.set(288, 104, '#c7453b');
    for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) { L.clear(300 - j, 114 + (3 - i)); }
    L.line(297, 117, 300, 114, '#c9bfa8'); L.set(298, 116, '#d8ceb9'); L.set(299, 115, '#d8ceb9');
    L.set(288, 85, '#5d5048'); L.set(289, 86, '#5d5048');
  });

  // extintor na parede direita
  obj(P, (L) => { cylinder(L, 338.5, 132, 7, 20, '#c7453b', { label: '#f4efe6' }); L.rect(337, 128, 340, 131, '#2b1f19'); L.line(340, 128, 343, 127, '#2b1f19'); L.line(336, 131, 334, 140, '#2b1f19'); });

  // compressor (melhoria)
  if (up.compressor) obj(P, (L) => { cylinder(L, 283, 135, 17, 39, '#4f8fa6'); L.ellipse(283, 142, 3, 3, '#f4efe6'); L.set(284, 141, '#3a2418'); for (let i = 0; i < 3; i++) L.ellipse(293, 162, 4 - i, 5 - i, (x, y, dx, dy) => (dx * dx + dy * dy > 0.5 ? '#d4b23a' : null)); });
  // geladeira (melhoria)
  if (up.geladeira) obj(P, (L) => { L.box(295, 128, 316, 175, '#f4efe6', { dark: 4 }); L.rect(296, 145, 313, 145, '#b8b2a4'); L.rect(298, 133, 299, 142, '#9aa1a3'); L.rect(298, 148, 299, 160, '#9aa1a3'); ['#f1c43c', '#3f9b5a', '#d86f86', '#4f8fa6', '#c7453b'].forEach((c, i) => L.rect(303 + (i % 3) * 4, 150 + Math.floor(i / 3) * 5, 304 + (i % 3) * 4, 151 + Math.floor(i / 3) * 5, c)); L.rect(296, 175, 298, 176, '#2b2422'); L.rect(313, 175, 315, 176, '#2b2422'); });

  // janelão com caixilho de ferro
  obj(P, (L) => {
    const win = [[347, 37], [410, 13], [410, 157], [347, 157]];
    L.poly(win, (x, y) => { const g = (x - 347) / 63; const c = mix('#ffe6b8', '#fff6dc', g); return ((x + y) % 7 === 0 && y < 100) ? '#fffaf0' : c; });
    for (let i = 1; i < 5; i++) { const t = i / 5, x = Math.round(347 + t * 63); L.rect(x, Math.round(37 - t * 24), x + 1, 157, '#3d2a20'); L.set(x + 1, 60, '#7a5a48'); }
    for (let i = 1; i < 6; i++) { const t = i / 6; L.line(347, 37 + t * 120, 410, 13 + t * 144, '#3d2a20', 2); }
    L.line(347, 37, 410, 13, '#3d2a20', 2); L.rect(347, 37, 348, 157, '#3d2a20'); L.rect(409, 13, 410, 157, '#3d2a20');
    L.box(344, 157, 413, 161, '#c9b49a', { dark: 2, top: 1 });
    cylinder(L, 363, 151, 3, 6, '#3f9b5a'); cylinder(L, 393, 150, 4, 7, '#c7453b', { label: '#f4efe6' });
  });

  // plantas (melhoria)
  if (up.plantas) obj(P, (L) => { cylinder(L, 101, 168, 11, 11, '#d9622b', { label: '#f1c43c' }); for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.28; L.line(101, 169, 101 + Math.cos(a) * 11, 169 + Math.sin(a) * 13, i % 2 ? '#2f7d45' : '#4fae62'); } }); // vaso no chão, encostado no rodapé

  // ---- melhorias que ainda não tinham desenho ----
  if (up.elevador) obj(P, (L) => { // elevador tipo plataforma no chão da vaga (fica embaixo do carro, não tampa nada)
    L.poly([[182, 189], [244, 189], [282, 221], [144, 221]], (x, y) => ((x + y) % 7 === 0 ? '#5a5f62' : '#6b7073'));
    for (let x = 144; x <= 282; x++) { const yb = 221; if (Math.floor(x / 4) % 2) L.set(x, yb, '#f1c43c'); else L.set(x, yb, '#1d1410'); }
    for (let y = 189; y <= 221; y++) { const t = (y - 189) / 32, xl = Math.round(182 - 38 * t), xr = Math.round(244 + 38 * t); L.set(xl, y, Math.floor(y / 3) % 2 ? '#f1c43c' : '#1d1410'); L.set(xr, y, Math.floor(y / 3) % 2 ? '#f1c43c' : '#1d1410'); }
    L.rect(205, 203, 221, 207, '#3d4245'); L.rect(206, 204, 220, 204, '#8a9294');
  });
  if (up.multimetro || up.torquimetro || up.scanner) obj(P, (L) => { // painelzinho das ferramentas especiais, na perspectiva da parede esquerda
    const v0 = 0.6, v1 = 0.74, Q = [wl(0.72, v0), wl(0.97, v0), wl(0.97, v1), wl(0.72, v1)];
    L.poly(Q, (x, y) => { const t = x / BACK.x0, [, yt] = wl(t, v0), [, yb] = wl(t, v1); const u = (y - yt) / (yb - yt); return (x % 3 === 0 && Math.round(u * 8) % 2 === 0) ? '#2e5a6a' : u < 0.08 ? '#6aa6bc' : '#4f8fa6'; });
    const item = (t, w, h, fn) => { const [x, y] = wl(t, v0 + 0.02), k = depth(t); fn(Math.round(x), Math.round(y + 2), Math.max(3, Math.round(w * k)), Math.max(4, Math.round(h * k))); };
    if (up.scanner) item(0.75, 14, 12, (x, y, w, h) => { L.box(x, y, x + w, y + h, '#2b2422', { dark: 1 }); L.rect(x + 2, y + 2, x + w - 2, y + h - 3, '#3fbf8a'); L.set(x + 3, y + 3, '#e4ffe8'); });
    if (up.multimetro) item(0.84, 8, 13, (x, y, w, h) => { L.box(x, y, x + w, y + h, '#f1c43c', { dark: 1 }); L.rect(x + 1, y + 1, x + w - 1, y + 3, '#8fd3c1'); L.set(x + 1, y + h - 2, '#c7453b'); L.set(x + w - 1, y + h - 2, '#1d1410'); });
    if (up.torquimetro) item(0.92, 3, 18, (x, y, w, h) => { L.rect(x, y, x + 1, y + h, '#c9cfd1'); L.rect(x, y, x, y + h, '#e4e9ea'); L.rect(x - 1, y + h - 5, x + 2, y + h, '#2b2422'); L.rect(x - 1, y - 1, x + 2, y + 1, '#9aa1a3'); });
  });
  if (up.ventilador) obj(P, (L) => { // ventilador de parede
    L.rect(332, 84, 334, 96, '#5a5048'); L.ellipse(333, 76, 9, 9, (x, y, dx, dy) => (dx * dx + dy * dy > 0.75 ? '#c9cfd1' : (Math.atan2(dy, dx) * 3 + 10) % 2 < 1 ? '#e4e9ea' : '#9aa1a3')); L.ellipse(333, 76, 2, 2, '#c7453b');
  });
  if (up.bandeirinhas) { // bandeirinhas de festa atravessando o teto
    const cols = ['#c7453b', '#f1c43c', '#3f9b5a', '#4f8fc6', '#ff7aa8', '#f4efe6', '#d9622b'];
    for (const [y0, amp, ph] of [[30, 6, 0]]) {
      for (let x = 0; x < GW; x++) { const y = Math.round(y0 + amp * Math.sin(Math.PI * x / GW)); P.set(x, y, '#3a2418'); }
      for (let k = 0, x = 4 + ph; x < GW - 6; x += 9, k++) { const y = Math.round(y0 + amp * Math.sin(Math.PI * x / GW)) + 1, c = cols[k % cols.length];
        for (let r = 0; r < 6; r++) for (let dx = -(3 - (r >> 1)); dx <= 3 - (r >> 1); dx++) P.set(x + dx, y + r, r === 0 ? sh(c, 0.15) : dx > 1 ? sh(c, -0.2) : c); }
    }
  }
  // pilha de pneus no canto
  // banquinho (some quando tem sofá no lugar)
  if (!up.sofa) obj(P, (L) => {
    for (const [a, b] of [[367, 363], [393, 397], [375, 373], [386, 388]]) L.line(a, 213, b, 236, '#3b2f2a', 2);
    L.line(365, 228, 395, 228, '#4b3f3a');
    L.ellipse(380, 210, 17, 4, (x, y, dx, dy) => (dy < 0 ? '#6c5a52' : '#5c4a42')); L.rect(363, 210, 397, 213, '#4a3a33'); L.rect(363, 210, 397, 210, '#5c4a42');
  });
  // balde azul e galão vermelho
  obj(P, (L) => { cylinder(L, 96, 200, 14, 15, '#4f8fa6'); L.rect(89, 200, 102, 200, '#2e5a6a'); L.line(89, 199, 92, 194, '#3a2418'); L.line(92, 194, 99, 194, '#3a2418'); L.line(99, 194, 102, 199, '#3a2418'); });
  obj(P, (L) => { L.box(71, 201, 81, 213, '#c7453b', { dark: 2 }); L.rect(73, 203, 79, 204, sh('#c7453b', -0.25)); L.rect(76, 198, 79, 200, '#f1c43c'); L.rect(72, 199, 74, 200, '#3a2418'); });
  // pilha de pneus: base inteira no chão, na frente da linha da parede (desenhada depois do galão, que fica mais pro fundo)
  obj(P, (L) => { const n = up.estoque ? 6 : 3; for (let i = 0; i < n; i++) tire(L, 46, 217 - i * 8, 21, 7, 7, i === n - 1); });

  // sofá (melhoria)
  if (up.sofa) obj(P, (L) => { // sofá de lado, encostado na parede da direita, de frente pra vaga
    const wr = (t, h) => { const x = GW - t * (GW - BACK.x1), yb = GH - t * (GH - BACK.y1); return [x, yb - h * (1 - t * 0.45)]; };
    const sc = '#3f9b5a', t0 = 0.2, t1 = 0.6, D0 = 24, D1 = 18, SEAT = 13, BACKH = 36;
    const base = (t) => wr(t, 0), sx = (t, D) => base(t)[0] - D;
    const [ax, ay] = base(t0), [bx, by] = base(t1);
    // encosto alto, na parede
    L.poly([wr(t0, 0), wr(t1, 0), wr(t1, BACKH), wr(t0, BACKH)], (x, y) => (y < wr(t0 + (t1 - t0) * ((ax - x) / (ax - bx)), BACKH)[1] + 3 ? sh(sc, -0.02) : (x + y) % 9 === 0 ? sh(sc, -0.28) : sh(sc, -0.18)));
    // frente do assento (de pé, virada pra vaga) e o assento por cima
    L.poly([[ax - D0, ay - SEAT], [bx - D1, by - SEAT * 0.8], [bx - D1, by], [ax - D0, ay]], (x) => (x < ax - D0 + 2 ? sh(sc, 0.05) : sh(sc, -0.1)));
    L.poly([[ax - D0, ay - SEAT], [bx - D1, by - SEAT * 0.8], [bx, by - SEAT * 0.8 - 2], [ax, ay - SEAT - 3]], (x, y) => ((x * 3 + y) % 11 === 0 ? sh(sc, 0.22) : sh(sc, 0.12)));
    // divisão das almofadas do assento
    const mt = (t0 + t1) / 2, [mx, my] = base(mt), mD = (D0 + D1) / 2; L.line(mx - mD, my - SEAT * 0.9, mx, my - SEAT * 0.9 - 2, sh(sc, -0.25));
    // braços nas pontas (mais altos que o assento)
    for (const [t, D] of [[t0, D0], [t1, D1]]) { const [x, y] = base(t); const k = 1 - t * 0.45; L.poly([[x, y - 24 * k], [x - D, y - 20 * k], [x - D, y + 1], [x, y]], (xx) => (xx < x - D + 2 ? sh(sc, 0.15) : sh(sc, -0.06))); L.rect(Math.round(x - D), Math.round(y - 21 * k), Math.round(x - 1), Math.round(y - 20 * k), sh(sc, 0.25)); }
    // almofadinha amarela encostada
    L.rect(Math.round(mx - 12), Math.round(my - 26), Math.round(mx - 4), Math.round(my - 16), '#f1c43c'); L.rect(Math.round(mx - 5), Math.round(my - 26), Math.round(mx - 4), Math.round(my - 16), '#c9a22c');
    for (const [x, y] of [[ax - D0, ay], [bx - D1, by], [ax - 2, ay]]) L.rect(Math.round(x), Math.round(y) + 1, Math.round(x) + 1, Math.round(y) + 3, '#3b2f2a');
  });
}

// sombras de contato no chão (pixel, sem borrão: só escurece em anéis)
function contactShadow(P, cx, cy, rx, ry, amt = 0.35) {
  P.tint((x, y, r, g, b) => { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy; if (d > 1) return null; const a = d < 0.5 ? amt : (x + y) % 2 ? amt * 0.6 : 0; return [r * (1 - a), g * (1 - a), b * (1 - a)]; },
    Math.max(0, Math.floor(cx - rx)), Math.max(0, Math.floor(cy - ry)), Math.min(GW - 1, Math.ceil(cx + rx)), Math.min(GH - 1, Math.ceil(cy + ry)));
}

// fachos de luz e luz geral do pôr do sol (pixel chapado: só muda a cor de cada pixel)
function lighting(P, up = {}) {
  const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const beamWin = [[347, 37], [410, 13], [205, 310], [69, 310]], beamDoor = [[DOOR.x0, DOOR.y0 + 10], [DOOR.x1, DOOR.y0 + 10], [356, 310], [71, 310]]; // vão até o fim do chão
  P.tint((x, y, r, g, b) => {
    let a = 0;
    if (y > DOOR.y1 && inPoly(beamDoor, x, y)) a += 0.13;
    if (x < 347 && inPoly(beamWin, x, y)) a += (x + y) % 3 === 0 ? 0.06 : 0.11;
    // vinheta quente: cantos mais escuros/avermelhados
    const vx = (x - 213) / 260, vy = (y - 120) / 170, v = Math.min(0.42, (vx * vx + vy * vy) * 0.5);
    if (up.luz) a += 0.07; // lâmpadas novas: oficina mais clarinha
    let R = r + (255 - r) * a, G = g + (214 - g) * a, B = b + (160 - b) * a;
    R *= 1 - v * 0.55; G *= 1 - v * 0.75; B *= 1 - v * 0.85;
    return [R, G, B];
  });
}

/** Desenha a oficina inteira na grade 427x240 e devolve o canvas pequeno (amplie 3x sem suavizar). */
export function drawOficinaPixel(up = {}) {
  const rng = makeRng(7);
  const P = new Px(GW, GH2);
  room(P, rng, up);
  outside(P, makeRng(21));
  // sombras no chão antes dos objetos
  contactShadow(P, 136, 177, 28, 3); if (!up.sofa) contactShadow(P, 380, 237, 22, 3); contactShadow(P, 96, 216, 11, 3, 0.5); contactShadow(P, 76, 214, 8, 2.5, 0.5);
  props(P, rng, up);
  lighting(P, up);
  return P.toCanvas();
}

// ---------- sprites animados (também pixel) ----------
export function lampSprite() {
  const L = new Px(21, 10);
  L.poly([[2, 9], [7, 2], [13, 2], [18, 9]], (x, y) => (x > 13 ? '#2d383c' : y < 4 ? '#5a676c' : '#3d4a4f'));
  L.rect(9, 0, 11, 2, '#2d383c'); L.rect(8, 8, 12, 9, '#fff4d0'); L.set(9, 8, '#ffffff');
  L.outline(-0.6);
  return L.toCanvas();
}
export function glowSprite(r = 26) { // brilho em anéis pontilhados
  const s = r * 2 + 1, L = new Px(s, s);
  L.ellipse(r, r, r, r, (x, y, dx, dy) => { const d = Math.sqrt(dx * dx + dy * dy); return d < 0.45 ? '#ffe2a0' : d < 0.75 ? ((x + y) % 2 ? '#ffe2a0' : null) : ((x % 2 === 0 && y % 2 === 0) ? '#ffe2a0' : null); });
  return L.toCanvas();
}
