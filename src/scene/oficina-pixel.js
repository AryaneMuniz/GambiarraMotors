// Oficina em PIXEL ART de verdade (sem filtro): desenhada pixel a pixel numa grade de 427x240.
// 1 pixel da grade = 3 unidades da cena 1280x720 (mesmo tamanho do pixel do personagem).
// Traço igual ao do personagem: contorno escuro colorido, cores chapadas com 2-3 tons, luz da esquerda.
import { makeRng } from '../core/rng.js';
import { placement, SLOT_BY_ID, PIECE_BY_ID, SIGN_COLORS, SIGN_COLOR_BY_ID, colorOf } from '../data/decor.js';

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

// combinações de cor do grafite: [letra, letra embaixo, brilho, contorno, sombra 3D, borda de fora]
export const GRAFITE_SCHEMES = {
  brasil:   ['#f6cf2e', '#e3a81c', '#fff8d6', '#1d4a2a', '#2f7a3a', '#3f6fd8'],
  fogo:     ['#ff6a2a', '#d9481a', '#ffd0a0', '#1d1418', '#5a1414', '#f6cf2e'],
  mar:      ['#4fd8e8', '#2fb0c8', '#e8ffff', '#10264a', '#1d3f7a', '#f4f1ea'],
  verdeagua: ['#5ae0a8', '#36b884', '#e0fff0', '#1d1418', '#2a4a3a', '#ff6a8a'],
};

// ---------- paleta ----------
const C = {
  ink: '#3a2418', ceil: '#7d5040', beam: '#4a2e22', wall: '#e3b48a', side: '#c48a62', brick: '#cf7a52', mortar: '#e8bf98',
  floor: '#b0866a', joint: '#97705a', peg: '#4f8fa6', wood: '#8a5a3c', red: '#b8433a', amarelo: '#f1c43c', verde: '#3f9b5a', metal: '#a9b0b2',
};

// parede esquerda em perspectiva: t = 0 (frente) .. 1 (fundo), v = 0 (teto) .. 1 (chão)
const wl = (t, v) => { const x = t * BACK.x0, yt = t * BACK.y0, yb = GH - t * (GH - BACK.y1); return [x, yt + (yb - yt) * v]; };
const depth = (t) => 1 - t * (1 - (BACK.x1 - BACK.x0) / GW);

// ================= RÉGUA DA SALA (metros -> tela) =================
// Sala de 6 m de largura (X de -3 a 3), 6 m de fundo (Z: 0 = frente da tela, 6 = parede do fundo), pé-direito 3,4 m.
// Câmera na altura do olho (1,83 m). Tudo que fica de pé é posicionado em metros e projetado aqui.
export const ROOM = { EYE: 1.83, PPM: 71.2, F: 5.58, CX: 213.5, W: 3, D: 6 };
export const sOf = (Z) => ROOM.F / (ROOM.F + Z);
export const proj = (X, Y, Z) => [ROOM.CX + X * ROOM.PPM * sOf(Z), VP.y + (ROOM.EYE - Y) * ROOM.PPM * sOf(Z)];
// caixa 3D: frente (sempre), tampa (se abaixo do olho), lado que aparece (o virado pro meio da sala)
function box3d(L, x0, x1, y0, y1, z0, z1, col, { front = null, top = null, side = null } = {}) {
  const q = (pts) => pts.map(([X, Y, Z]) => proj(X, Y, Z));
  if (x1 < 0) L.poly(q([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]]), side || sh(col, -0.22));
  if (x0 > 0) L.poly(q([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]), side || sh(col, -0.22));
  if (y1 < ROOM.EYE) L.poly(q([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]), top || sh(col, 0.14));
  const [ax, ay] = proj(x0, y1, z0), [bx, by] = proj(x1, y0, z0);
  L.poly([[ax, ay], [bx, ay], [bx, by], [ax, by]], front || col);
  return { x0: Math.round(ax), y0: Math.round(ay), x1: Math.round(bx), y1: Math.round(by) }; // retângulo da frente (pra detalhes)
}
// cilindro em pé: corpo + tampa oval
function cyl3d(L, X, Z, r, y0, y1, col, { label = null, topCol = null } = {}) {
  const [cx, ct] = proj(X, y1, Z), cb = proj(X, y0, Z)[1], rx = r * ROOM.PPM * sOf(Z);
  const ry = Math.max(1, (proj(X, y1, Z - r)[1] - proj(X, y1, Z + r)[1]) / 2), ryb = Math.max(1, (proj(X, y0, Z - r)[1] - proj(X, y0, Z + r)[1]) / 2);
  for (let x = Math.round(cx - rx); x <= Math.round(cx + rx); x++) {
    const u = (x - cx) / rx, c = u < -0.6 ? sh(col, 0.14) : u > 0.45 ? sh(col, -0.22) : col;
    const yb = Math.round(cb + ryb * Math.sqrt(Math.max(0, 1 - u * u)));
    for (let y = Math.round(ct); y <= yb; y++) L.set(x, y, label && y > ct + (cb - ct) * 0.35 && y < ct + (cb - ct) * 0.65 ? (u > 0.45 ? sh(label, -0.2) : label) : c);
  }
  if (y1 < ROOM.EYE) L.ellipse(cx, ct, rx, ry, topCol || sh(col, 0.25));
  return { cx, ct, cb, rx };
}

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

  // paredes laterais (mais escuras perto de quem olha)
  const sideC = up.pintura ? '#d9b08a' : C.side;
  P.poly([[0, 0], [BACK.x0, BACK.y0], [BACK.x0, BACK.y1], [0, GH]], (x, y) => { const t = x / BACK.x0; const c = sh(sideC, -0.2 * (1 - t)); return (y + x * 2) % 37 === 0 ? sh(c, -0.06) : c; });
  P.poly([[GW, 0], [BACK.x1, BACK.y0], [BACK.x1, BACK.y1], [GW, GH]], (x, y) => { const t = (GW - x) / (GW - BACK.x1); return sh(sideC, -0.08 - 0.22 * (1 - t)); });
  if (up.azulejo) { // barrado de azulejo português: 80 cm de altura nas três paredes, ladrilho de 15 cm
    const TILE = 0.15, H = 0.8;
    const tile = (u, v) => { // u, v = posição dentro do ladrilho (0..1)
      const du = Math.abs(u - 0.5), dv = Math.abs(v - 0.5);
      if (u < 0.08 || v < 0.08) return '#d8d2c4';                         // rejunte
      if (du + dv < 0.22) return '#2f5f9a';                                  // florzinha do meio
      if (Math.abs(du - dv) < 0.05 && du < 0.4) return '#4f8fc6';            // pétalas em X
      if (u > 0.85 || v > 0.85 || u < 0.15 || v < 0.15) return '#4f8fc6';    // borda azul
      return '#f4efe6';
    };
    const wallTile = (a, b) => tile(((a / TILE) % 1 + 1) % 1, ((b / TILE) % 1 + 1) % 1);
    // parede do fundo (sem a porta)
    const [, bt] = proj(0, H, ROOM.D);
    for (let y = Math.ceil(bt); y <= BACK.y1 - 1; y++) for (let x = BACK.x0; x <= BACK.x1; x++) { if (x >= DOOR.x0 - 5 && x <= DOOR.x1 + 5) continue; const s0 = sOf(ROOM.D), X = (x - ROOM.CX) / (ROOM.PPM * s0), Y = ROOM.EYE - (y - VP.y) / (ROOM.PPM * s0); P.set(x, y, wallTile(X + 3, Y)); }
    // paredes dos lados (inverte a perspectiva pra achar Z e Y de cada pixel)
    for (const side of [-1, 1]) {
      const Q = [proj(side * ROOM.W, H, 0), proj(side * ROOM.W, H, ROOM.D), proj(side * ROOM.W, 0, ROOM.D), proj(side * ROOM.W, 0, 0)];
      P.poly(Q, (x, y) => { const s0 = (x - ROOM.CX) / (side * ROOM.W * ROOM.PPM); if (s0 <= 0) return null; const Z = ROOM.F / s0 - ROOM.F, Y = ROOM.EYE - (y - VP.y) / (ROOM.PPM * s0); if (Y < 0 || Y > H) return null; const c = wallTile(Z, Y); return side > 0 ? sh(c, -0.08) : c; });
    }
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
  const q = [proj(-1.35, 0, 4.4), proj(1.35, 0, 4.4), proj(1.35, 0, 0.5), proj(-1.35, 0, 0.5)]; // vaga de 2,7 x 3,9 m no chão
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

// placa acima do portão, em 3 níveis
function signLamps(L) { for (const x0 of [190, 236]) { L.line(x0, 46, x0, 49, '#2b2f33'); L.line(x0, 49, x0 + 3, 52, '#2b2f33'); L.rect(x0 + 1, 52, x0 + 6, 53, '#3d4a4f'); L.rect(x0 + 2, 54, x0 + 5, 54, '#ffe2a0'); L.rect(x0 - 1, 45, x0 + 1, 46, '#5a5048'); } } // luminárias de braço
function drawSign(L, tier, color, noLamps = false) { // noLamps: a placa vai balançar numa camada própria e as luminárias ficam na parede
  const word = (str, x, y, col, font, slope = 0) => { let cx = x; for (let i = 0; i < str.length; i++) { const ch = str[i]; text(L, ch, cx, y + Math.round(i * slope), col, font); cx += textW(ch, font) + (font ? 1 : 1); } };
  const center = (str, font) => 214 - Math.floor((textW(str, font) + str.length - 1) / 2);
  if (tier === 0) { // papelão torto, preso com fita crepe, escrito de pincel atômico
    const Q = [[182, 56], [246, 59], [245, 76], [181, 73]];
    L.poly(Q, (x, y) => ((x + y * 2) % 6 === 0 ? '#b8915a' : y % 3 === 0 ? '#c49d63' : '#cfa86c'));
    for (const [x, y] of [[181, 55], [243, 58], [242, 74], [180, 71]]) L.rect(x, y, x + 4, y + 2, '#e9dcae');
    L.line(246, 59, 245, 76, '#a07a48'); L.line(181, 73, 245, 76, '#a07a48');
    word('GAMBIARRA', center('GAMBIARRA') + 1, 60, '#2b2422', undefined, 0.3);
    word('MOTORS', center('MOTORS') + 3, 67, '#2b2422', undefined, 0.3);
    L.set(235, 70, '#2b2422'); L.set(236, 71, '#2b2422'); // borrão de caneta
    return;
  }
  if (tier === 1) { // madeira pintada à mão: tábuas, moldura creme, letras amarelas com sombra e chavinhas nos cantos
    L.box(171, 55, 255, 76, '#8f5a38', { dark: 2, bottom: 2 });
    for (let y = 57; y <= 74; y++) for (let x = 173; x <= 253; x++) { if (y === 62 || y === 68) L.set(x, y, '#6f4128'); else if ((x * 5 + y * 3) % 23 === 0) L.set(x, y, '#7a4a2e'); }
    L.rect(173, 57, 253, 57, '#f4efe6'); L.rect(173, 74, 253, 74, '#f4efe6'); L.rect(173, 57, 173, 74, '#f4efe6'); L.rect(253, 57, 253, 74, '#f4efe6');
    const tx = 214 - Math.floor(textW('GAMBIARRA', F5) / 2);
    text(L, 'GAMBIARRA', tx + 1, 60, '#5a1c14', F5); text(L, 'GAMBIARRA', tx, 59, '#f1c43c', F5); // letra fina com sombra de 1 px (sem grudar)
    const sw = textW('MOTORS'); text(L, 'MOTORS', 214 - Math.floor(sw / 2), 68, '#f4efe6');
    if (!noLamps) signLamps(L);
    return;
  }
  // 3ª evolução: placa de lata esmaltada (desgastada) na cor escolhida, contorno, chaves de boca nos lados, mesmas luminárias
  const K = SIGN_COLOR_BY_ID[color] || SIGN_COLORS[0];
  L.box(169, 54, 257, 79, K.bg, { dark: 2, bottom: 2 });
  for (let y = 56; y <= 77; y++) for (let x = 171; x <= 255; x++) { const n = (x * 13 + y * 7) % 29, e = Math.min(x - 171, 255 - x, y - 56, 77 - y);
    if (e < 2 && n < 4) L.set(x, y, K.rust); else if (n === 0) L.set(x, y, K.dark); else if (n === 7 && (x + y) % 3 === 0) L.set(x, y, '#d8c8a8'); } // ferrugem, desgaste e lascado
  for (let x = 174; x <= 252; x++) { L.set(x, 58, K.ink); L.set(x, 75, K.ink); } // contorno creme com cantinho arredondado
  for (let y = 59; y <= 74; y++) { L.set(173, y, K.ink); L.set(253, y, K.ink); }
  const tx = 213 - Math.floor(textW('GAMBIARRA', F5) / 2);
  text(L, 'GAMBIARRA', tx + 1, 61, K.shadow, F5); text(L, 'GAMBIARRA', tx, 60, K.ink, F5);
  const sw = textW('MOTORS'), mx = 213 - Math.floor(sw / 2); text(L, 'MOTORS', mx, 69, K.ink);
  for (const sx of [mx - 7, mx + sw + 5]) { L.set(sx, 71, K.ink); L.set(sx - 1, 71, K.ink); L.set(sx + 1, 71, K.ink); L.set(sx, 70, K.ink); L.set(sx, 72, K.ink); } // estrelinhas
  for (const x0 of [180, 246]) { // chave de boca em pé: boca em U aberta em cima e embaixo, cabo fino no meio
    const c = K.ink, px = (dx, y) => L.set(x0 + dx, y, c);
    for (const y of [61, 62]) { px(-1, y); px(1, y); } px(0, 63);   // boca de cima (menor)
    L.rect(x0, 63, x0, 70, c);                                    // cabo
    px(0, 70); for (const y of [71, 72]) { px(-1, y); px(1, y); } // boca de baixo
  }
  if (!noLamps) signLamps(L);
}

// ---- decoração que muda de lugar: cada peça é desenhada no espaço que o jogador escolheu (régua da sala) ----
// (X, Z) = centro da peça no chão/tampo; s = o espaço (data/decor.js)
const DECOR_DRAW = {
  radio(L, X, Z, s, up) {
    const rc = up.radio ? '#d9622b' : '#8c5a3c';
    const T0 = s.top ?? 0.95, f = box3d(L, X - 0.19, X + 0.19, T0, T0 + 0.22, Z - 0.1, Z + 0.1, rc);
    const cy = (f.y0 + f.y1) / 2; L.ellipse(f.x0 + 4, cy, 2.6, 2.6, (x, y) => ((x + y) % 2 ? '#2b1f19' : '#5a4a42'));
    L.rect(f.x1 - 7, f.y0 + 2, f.x1 - 2, f.y0 + 4, '#f1d9a8'); L.set(f.x1 - 5, f.y0 + 3, '#c7453b');
    L.line(f.x0 + 1, f.y0, f.x0 + 3, f.y0 - 3, '#3a2418'); L.line(f.x0 + 3, f.y0 - 3, f.x1 - 3, f.y0 - 3, '#3a2418'); L.line(f.x1 - 3, f.y0 - 3, f.x1 - 1, f.y0, '#3a2418');
    L.line(f.x1 - 1, f.y0 - 1, f.x1 + 5, f.y0 - 16, '#c3c9cb');
  },
  // na parede: desenha no lugar original e carimba no centro do espaço (mesma profundidade, mesma escala)
  relogio(L, X, Z, s, up, K) {
    const T = new Px(L.w, L.h);
    T.ellipse(293, 70, 7.5, 7.5, K.bg === '#e8b730' ? '#c99a20' : K.bg); T.ellipse(293, 70, 6, 6, '#f7f0e2');
    for (const [x, y] of [[293, 65], [298, 70], [293, 75], [288, 70]]) T.set(x, y, '#3a2418');
    T.line(293, 70, 293, 66, '#3a2418'); T.line(293, 70, 296, 71, '#3a2418'); T.set(290, 67, '#ffffff');
    wallPlace(L, T, s, 293, 70, 0.45, 0.45);
  },
  calendario(L, X, Z, s, up, K) { // calendário de brinde (50 x 64 cm)
    const T = new Px(L.w, L.h), x0 = 280, y0 = 91, x1 = 296, y1 = 112;
    T.rect(x0, y0, x1, y1, '#f4efe6'); T.rect(x1 - 1, y0, x1, y1, '#ddd5c4');
    T.rect(x0, y0, x1, y0 + 6, K.bg); text(T, 'DEZ', 288 - Math.floor(textW('DEZ') / 2), y0 + 1, K.ink);
    for (let y = y0 + 9; y <= y1 - 3; y += 3) for (let x = x0 + 2; x <= x1 - 2; x += 3) T.set(x, y, '#b8ad9a');
    T.set(287, y0 + 12, '#c7453b'); T.set(288, y0 + 12, '#c7453b');
    for (let i = 0; i < 3; i++) for (let j = 0; j <= i; j++) T.clear(x1 - j, y1 - 2 + i - 0 * j - (2 - i) * 0); // ponta dobrada
    T.line(x1 - 2, y1, x1, y1 - 2, '#c9bfa8');
    T.set(288, y0 - 2, '#5d5048'); T.set(288, y0 - 1, '#5d5048'); // preguinho
    wallPlace(L, T, s, 288, 101.5, 0.5, 0.64);
  },
  camisa(L, X, Z, s) { // camisa da seleção autografada, moldura de madeira com vidro (60 x 75 cm)
    const T = new Px(L.w, L.h), x0 = 200, y0 = 100, w = 21, h = 26;
    T.rect(x0, y0, x0 + w - 1, y0 + h - 1, '#7a4a2e'); T.rect(x0, y0, x0 + w - 1, y0, '#a06e4c'); T.rect(x0, y0, x0, y0 + h - 1, '#a06e4c'); // moldura
    T.rect(x0 + 2, y0 + 2, x0 + w - 3, y0 + h - 3, '#1f3a2a');                                                                           // fundo de feltro
    const cx = x0 + 10, Y = '#f1c43c', G = '#2f8a4a';
    T.rect(cx - 5, y0 + 6, cx + 5, y0 + 21, Y);                     // corpo
    T.rect(cx - 8, y0 + 5, cx - 5, y0 + 10, Y); T.rect(cx + 5, y0 + 5, cx + 8, y0 + 10, Y); // mangas abertas
    T.rect(cx - 8, y0 + 10, cx - 6, y0 + 10, G); T.rect(cx + 6, y0 + 10, cx + 8, y0 + 10, G); // punho verde
    T.rect(cx - 3, y0 + 5, cx + 3, y0 + 5, Y); T.set(cx - 2, y0 + 6, G); T.set(cx + 2, y0 + 6, G); T.set(cx - 1, y0 + 7, G); T.set(cx + 1, y0 + 7, G); T.set(cx, y0 + 7, G); // gola em V verde
    text(T, '10', cx - 3, y0 + 9, '#24408a');                                                           // número nas costas
    for (let i = 0; i < 6; i++) { T.set(x0 + 4 + i, y0 + 3 + i, '#e8f0f0'); T.set(x0 + 13 + i, y0 + 15 + i, '#e8f0f0'); } // reflexo do vidro
    wallPlace(L, T, s, x0 + w / 2 - 0.5, y0 + h / 2 - 0.5, 0.6, 0.75);
  },
  filtro(L, X, Z, s, up) { // filtro de água: de plástico azul (começo) -> de barro no suporte pintado
    if (!up.filtro_barro) { // bebedouro de galão: base branca com torneirinha e bandejinha, galão azul de cabeça pra baixo em cima
      const x0 = X - 0.16, x1 = X + 0.16, z0 = Z - 0.16, z1 = Z + 0.16;
      box3d(L, x0, x1, 0, 0.95, z0, z1, '#f1ede4', { side: '#d8d2c4', top: '#f8f6f0' });                                         // corpo
      const [r0, ry0] = proj(x0 + 0.05, 0.86, z0), [r1, ry1] = proj(x1 - 0.05, 0.55, z0); L.rect(Math.round(r0), Math.round(ry0), Math.round(r1), Math.round(ry1), '#c9c2b4'); // nicho
      const [t0, ty] = proj(X - 0.05, 0.8, z0), [t1] = proj(X + 0.05, 0.8, z0); L.rect(Math.round(t0) - 1, Math.round(ty), Math.round(t0), Math.round(ty) + 2, '#4f8fd8'); L.rect(Math.round(t1), Math.round(ty), Math.round(t1) + 1, Math.round(ty) + 2, '#c7453b'); // torneirinhas
      const [g0, gy] = proj(x0 + 0.06, 0.58, z0), [g1] = proj(x1 - 0.06, 0.58, z0); L.rect(Math.round(g0), Math.round(gy), Math.round(g1), Math.round(gy) + 1, '#9aa1a3'); // bandejinha
      cyl3d(L, X, Z, 0.06, 0.95, 1.0, '#3f7fd0', { topCol: '#3f7fd0' });                                                       // gargalo
      const gal = cyl3d(L, X, Z, 0.14, 1.0, 1.38, '#4f8fd8', { topCol: '#6aa6e8' });                                          // galão
      for (const y of [1.1, 1.2, 1.3]) { const [a0, ay] = proj(X - 0.13, y, Z - 0.05), [a1] = proj(X + 0.13, y, Z - 0.05); L.line(a0, ay, a1, ay, '#3a72c0'); } // gomos
      { const x = Math.round(gal.cx - gal.rx * 0.5); L.line(x, gal.ct + 2, x, gal.cb - 2, '#a8d0f6'); }                          // brilho
      return;
    }
    const K = colorOf(s._decor, 'filtro_barro'); // filtro de barro (2 partes, 50 cm) num suporte de ferro de 50 cm, pintado
    for (const [dx, dz] of [[-0.12, -0.12], [0.12, -0.12], [-0.12, 0.12], [0.12, 0.12]]) { const [ax, ay] = proj(X + dx, 0.5, Z + dz), [bx, by] = proj(X + dx * 1.15, 0, Z + dz * 1.15); L.line(ax, ay, bx, by, K.dark, 1); }
    const [rx0, ry] = proj(X - 0.13, 0.2, Z - 0.12), [rx1] = proj(X + 0.13, 0.2, Z - 0.12); L.line(rx0, ry, rx1, ry, K.dark); // travessa
    cyl3d(L, X, Z, 0.15, 0.47, 0.5, K.bg, { topCol: K.bg });                                                  // aro do suporte
    const lo = cyl3d(L, X, Z, 0.13, 0.5, 0.76, '#b0603a');                                                     // parte de baixo (reservatório)
    const hi = cyl3d(L, X, Z, 0.12, 0.79, 0.99, '#cf8250', { topCol: '#a85a32' });                            // parte de cima (velas), mais clara
    cyl3d(L, X, Z, 0.14, 0.76, 0.79, '#7e3c22', { topCol: '#9c4f2e' });                                       // aro da junta, escuro
    for (const c of [lo, hi]) { const x = Math.round(c.cx - c.rx * 0.55); L.line(x, c.ct + 2, x, c.cb - 2, '#e6a676'); } // brilho do barro
    cyl3d(L, X, Z, 0.08, 0.99, 1.02, '#b0603a', { topCol: '#cf8250' });                                       // tampa
    const [kx, ky] = proj(X, 1.05, Z); L.rect(Math.round(kx) - 1, Math.round(ky), Math.round(kx), Math.round(ky) + 1, '#9c4f2e'); // pegador
    const [tx, ty] = proj(X, 0.56, Z - 0.13); L.rect(Math.round(tx), Math.round(ty), Math.round(tx) + 1, Math.round(ty), '#c9cfd1'); L.set(Math.round(tx) + 1, Math.round(ty) + 1, '#9aa1a3'); // torneirinha
  },
  sao_cristovao(L, X, Z, s, up, K) { // quadrinho 30 x 40 cm: o santo atravessando o rio com o menino no ombro
    const T = new Px(L.w, L.h), x0 = 95, y0 = 93, x1 = 104, y1 = 106;
    T.rect(x0, y0, x1, y1, K.bg); T.rect(x0, y0, x1, y0, K.ink === '#2b2422' ? '#f0d070' : sh(K.bg, 0.25));      // moldura
    T.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, '#f2dfae');                                                           // céu dourado
    for (let x = x0 + 1; x <= x1 - 1; x++) { T.set(x, y1 - 2, (x % 2) ? '#4f8fc6' : '#6aa6d8'); T.set(x, y1 - 1, '#3f6fb4'); } // rio
    const c = x0 + 5;
    T.rect(c - 1, y0 + 6, c + 1, y1 - 3, '#7a3a2a'); T.set(c + 2, y0 + 7, '#7a3a2a');                             // manto
    T.set(c, y0 + 4, '#c98a5a'); T.set(c, y0 + 5, '#c98a5a'); T.set(c - 1, y0 + 3, '#f1c43c'); T.set(c, y0 + 3, '#f1c43c'); T.set(c + 1, y0 + 3, '#f1c43c'); // cabeça e auréola
    T.set(c + 2, y0 + 4, '#c98a5a'); T.set(c + 2, y0 + 5, '#4f8fc6');                                            // menino no ombro
    for (let y = y0 + 3; y <= y1 - 2; y++) T.set(c - 3, y, '#5a3a24');                                            // cajado
    wallPlace(L, T, s, (x0 + x1) / 2, (y0 + y1) / 2, 0.3, 0.4);
  },
  toldo(L, X, Z, s, up, K) { // toldo de lona do lado de fora do portão: listras e borda em ondinhas, visto pela abertura
    const x0 = 160, x1 = 266, yTop = 83, yEdge = 93, W = '#f4efe6';
    for (let y = yTop; y <= yEdge; y++) for (let x = x0; x <= x1; x++) { const st = Math.floor((x - x0) / 6) % 2 === 0; const shade = y < yTop + 3 ? -0.18 : 0; L.set(x, y, sh(st ? K.bg : W, shade)); }
    for (let x = x0; x <= x1; x++) { const k = (x - x0) % 6, st = Math.floor((x - x0) / 6) % 2 === 0; const d = k === 0 || k === 5 ? 0 : k === 1 || k === 4 ? 1 : 2; for (let j = 1; j <= d; j++) L.set(x, yEdge + j, st ? K.bg : W); }
    for (let x = x0; x <= x1; x++) L.set(x, yTop, '#3a2418');                                              // costura de cima
  },
  picole(L, X, Z, s, up, K) { // freezer horizontal de picolé (90 x 60 x 85 cm): branco, faixa colorida, tampa de vidro com picolé dentro
    const x0 = X - 0.3, x1 = X + 0.3, z0 = Z - 0.45, z1 = Z + 0.45;
    box3d(L, x0, x1, 0, 0.6, z0, z1, '#f4efe6', { side: '#ddd5c4', top: '#eae4d6' });
    box3d(L, x0, x1, 0.6, 0.8, z0, z1, K.bg, { side: K.dark, top: K.bg });                                    // faixa
    box3d(L, x0 + 0.02, x1 - 0.02, 0.8, 0.85, z0 + 0.02, z1 - 0.02, '#c9cfd1', { side: '#9aa1a3', top: '#bfe4ee' }); // tampa de vidro
    const cols = ['#f1c43c', '#ff7aa8', '#c7453b', '#3f9b5a', '#8f5a38', '#f4efe6'];
    for (let i = 0; i < 10; i++) { const [px, py] = proj(x0 + 0.08 + (i % 5) * 0.11, 0.85, z0 + 0.2 + Math.floor(i / 5) * 0.45); L.set(Math.round(px), Math.round(py), cols[i % cols.length]); L.set(Math.round(px) + 1, Math.round(py), cols[(i + 2) % cols.length]); }
    const [fx, fy] = proj(X + 0.3, 0.45, Z), [, fy2] = proj(X + 0.3, 0.3, Z); L.rect(Math.round(fx) - 1, Math.round(fy), Math.round(fx), Math.round(fy2), '#c9cfd1'); // puxador
  },
  assento(L, X, Z, s, up) { // lugar do cliente: banquinho de plástico branco -> cadeira de bar de plástico -> poltrona de espera (de frente pra câmera)
    const part = (fn) => { const T = new Px(L.w, L.h); fn(T); T.outline(-0.5); T.stamp(L); };
    // cadeira e poltrona ficam de costas pra parede (janela) e de frente pra sala: desenho em coordenadas locais girado
    const W = s.wall === 'esq' ? -1 : 1, map = (x, y, z) => [X + W * (z - Z), y, Z + (x - X)], pj = (x, y, z) => proj(...map(x, y, z));
    const B = (T, xa, xb, ya, yb, za, zb, col, o) => { const [p0, , q0] = map(xa, 0, za), [p1, , q1] = map(xb, 0, zb); box3d(T, Math.min(p0, p1), Math.max(p0, p1), ya, yb, Math.min(q0, q1), Math.max(q0, q1), col, o); };
    const surf = (T, n, fn) => { for (let a = 0; a <= n; a++) for (let b = 0; b <= n; b++) { const r = fn(a / n, b / n); if (!r) continue; const [px, py] = pj(r[0], r[1], r[2]); T.set(Math.round(px), Math.round(py), r[3]); } };
    if (up.poltrona) { // poltrona gordinha 78 x 75 cm: braços enrolados, almofadona com frente redonda, encosto alto de topo redondo, pezinho de madeira
      const K = colorOf(s._decor, 'poltrona'), c = sh(K.bg, 0.12), hi = sh(c, 0.16), lo = sh(c, -0.14), dk = sh(c, -0.26);
      const x0 = X - 0.39, x1 = X + 0.39, z0 = Z - 0.37, z1 = Z + 0.37, armW = 0.15;
      for (const [fx, fz] of [[x0 + 0.06, z0 + 0.06], [x1 - 0.06, z0 + 0.06], [x0 + 0.06, z1 - 0.06], [x1 - 0.06, z1 - 0.06]]) { const [a, ay] = pj(fx, 0.08, fz), [, by] = pj(fx, 0, fz); L.rect(Math.round(a), Math.round(ay), Math.round(a) + 1, Math.round(by), '#5a3a24'); }
      part((T) => {
        // encosto: bloco + rolo em cima
        B(T, x0, x1, 0.08, 0.8, z1 - 0.22, z1, c, { side: lo, top: c }); // encosto na largura toda (os braços emendam na frente dele)
        surf(T, 60, (u, v) => { const a = Math.PI * v; return [x0 + (x1 - x0) * u, 0.8 + 0.11 * Math.sin(a), z1 - 0.11 - 0.11 * Math.cos(a), Math.sin(a) > 0.97 ? hi : Math.cos(a) < -0.6 ? lo : c]; }); // rolo do encosto: um tom só, fiozinho de brilho
        // braços: bloco + rolo em cima (ao longo da profundidade) + a voltinha na frente
        const arm = (ax) => {
          B(T, ax, ax + armW, 0.08, 0.54, z0, z1 - 0.22, sh(c, -0.08), { side: sh(lo, -0.06), top: sh(c, -0.04) });
          surf(T, 60, (u, v) => { const a = Math.PI * v; return [ax + armW / 2 - (armW / 2 + 0.02) * Math.cos(a), 0.54 + 0.09 * Math.sin(a), z0 + (z1 - 0.22 - z0) * u, Math.sin(a) > 0.75 ? c : Math.cos(a) < 0 ? sh(lo, -0.06) : sh(c, -0.06)]; });
          surf(T, 40, (u, v) => { const rr = 0.095 * u, t = 2 * Math.PI * v; return [ax + armW / 2 + rr * Math.cos(t), 0.54 + rr * Math.sin(t), z0 - 0.005, u > 0.85 ? dk : (u > 0.4 && u < 0.6) ? lo : c]; }); // voltinha do braço
        };
        arm(W > 0 ? x1 - armW : x0); // o braço mais longe da câmera vem antes da almofada
        B(T, x0 + armW, x1 - armW, 0.08, 0.3, z0 + 0.02, z1 - 0.22, lo, { side: dk, top: c });                           // base do assento
        // almofadona com frente redonda
        B(T, x0 + armW, x1 - armW, 0.3, 0.52, z0 + 0.08, z1 - 0.22, sh(c, 0.1), { side: lo, top: sh(c, 0.34) });          // almofadona (alta, mais clara)
        surf(T, 60, (u, v) => { const t = Math.PI * (v - 0.5); return [x0 + armW + (x1 - x0 - 2 * armW) * u, 0.41 + 0.11 * Math.sin(t), z0 + 0.08 - 0.08 * Math.cos(t), t > 0.6 ? sh(c, 0.34) : t > -0.5 ? sh(c, 0.14) : lo]; }); // frente redonda
        { const [m0, my0] = pj(x0 + armW + 0.02, 0.52, (z0 + z1) / 2 - 0.08), [m1, my1] = pj(x1 - armW - 0.02, 0.52, (z0 + z1) / 2 - 0.08); T.line(m0, my0, m1, my1, lo); } // costura da almofada
        arm(W > 0 ? x0 : x1 - armW); // o braço da frente por último
      });
      return;
    }
    if (up.cadeira_bar) { // cadeira de plástico de peça única (de frente): encosto curvo e inclinado com ripas vazadas, braço em faixa que vira a perna da frente
      const K = colorOf(s._decor, 'cadeira_bar'), c = K.bg, hi = sh(c, 0.18), lo = sh(c, -0.14), dk = K.dark;
      const z0 = Z - 0.21, z1 = Z + 0.21, w = 0.24;
      part((T) => {
        for (const sx of [-1, 1]) { const [a, ay] = pj(X + sx * (w - 0.02), 0.42, z1 - 0.03), [b, by] = pj(X + sx * (w + 0.03), 0, z1 + 0.04); T.line(a, ay, b, by, dk, 3); } // pernas de trás
        surf(T, 70, (u, v) => { const du = 2 * u - 1, top = 0.36 + 0.07 * Math.sqrt(Math.max(0, 1 - du * du)); if (Math.abs(du) < 0.72 && ((v > 0.3 && v < 0.4) || (v > 0.52 && v < 0.62) || (v > 0.74 && v < 0.82))) return null; // ripas vazadas
          return [X + du * w, 0.44 + v * top, z1 - 0.02 + v * 0.08, v > 0.93 ? hi : Math.abs(du) > 0.85 ? lo : c]; });                                                      // encosto curvo
        surf(T, 60, (u, v) => [X - w + 2 * w * u, 0.42, z0 + (z1 - z0) * v, v < 0.08 ? hi : c]);                                                   // assento
        { const [a0, ay] = pj(X - w, 0.4, z0), [a1] = pj(X + w, 0.4, z0); T.line(a0, ay, a1, ay, lo, 2); }                                      // beirada
        for (const sx of [-1, 1]) {
          surf(T, 50, (u, v) => { const zz = z1 + 0.03 - (z1 - z0 + 0.01) * u, yy = 0.64 - 0.03 * u; return [X + sx * (w - 0.03 + 0.06 * v), yy, zz, v < 0.5 ? hi : c]; }); // braço em faixa, saindo do encosto
          const [a, ay] = pj(X + sx * w, 0.61, z0 + 0.02), [b, by] = pj(X + sx * (w + 0.04), 0, z0 - 0.04); T.line(a, ay, b, by, c, 4); T.line(a + sx, ay + 2, b + sx, by, lo, 1); // perna da frente
        }
      });
      return;
    }
    // banquinho de plástico branco (45 cm): tronco de pirâmide com um arco recortado em cada lado, furinho de pegar no assento
    part((T) => {
      const tr = 0.15, br = 0.2, H = 0.45;
      const face = (sideFn, col) => { for (let u = 0; u <= 1; u += 0.01) for (let v = 0; v <= 1; v += 0.01) { const du = u - 0.5; if (Math.abs(du) < 0.38 && v < 0.62 + 0.2 * Math.sqrt(Math.max(0, 1 - (du / 0.38) ** 2))) continue; const [px, py] = sideFn(u, v); T.set(Math.round(px), Math.round(py), col); } };
      const at = (sx, sz) => (u, v) => { const r = br + (tr - br) * v, a = -r + 2 * r * u; return sx ? proj(X + sx * r, H * v, Z + a) : proj(X + a, H * v, Z + sz * r); };
      face(at(0, 1), '#a9a294'); face(at(X > 0 ? 1 : -1, 0), '#b8b0a0');            // faces de trás (vistas pelos arcos)
      face(at(X > 0 ? -1 : 1, 0), '#e4dfd4'); face(at(0, -1), '#f1ede4');           // faces da frente
      box3d(T, X - tr - 0.01, X + tr + 0.01, H, H + 0.02, Z - tr - 0.01, Z + tr + 0.01, '#f4f1ea', { side: '#e4dfd4', top: '#fbf9f4' }); // tampo
      const [hx, hy] = proj(X, H + 0.02, Z); T.rect(Math.round(hx) - 2, Math.round(hy), Math.round(hx) + 2, Math.round(hy), '#8a847a');   // furinho
    });
  },
  cafezinho(L, X, Z, s, up, K) { // garrafa térmica de apertar (30 cm, gordinha) com tampa escura, biquinho e alça + copinho
    const T0 = s.top ?? 0.95, W = s.X > 2.5 ? 1 : 0;
    const b = cyl3d(L, X, Z + 0.03, 0.075, T0, T0 + 0.22, K.bg, { topCol: sh(K.bg, 0.1) });                 // corpo
    cyl3d(L, X, Z + 0.03, 0.065, T0 + 0.22, T0 + 0.28, '#3a3634', { topCol: '#4e4a47' });                 // tampa de rosca
    cyl3d(L, X, Z + 0.03, 0.03, T0 + 0.28, T0 + 0.3, '#2b2826', { topCol: '#6a6461' });                   // botão de apertar
    const [sx, sy] = proj(X - 0.07, T0 + 0.255, Z + 0.03); L.rect(Math.round(sx) - 2, Math.round(sy), Math.round(sx), Math.round(sy), '#2b2826'); // biquinho
    const hx = Math.round(b.cx + b.rx) + 1, [, hy0] = proj(X, T0 + 0.2, Z + 0.03), [, hy1] = proj(X, T0 + 0.06, Z + 0.03);
    L.rect(hx, Math.round(hy0), hx, Math.round(hy1), '#3a3634'); L.set(hx - 1, Math.round(hy0), '#3a3634'); L.set(hx - 1, Math.round(hy1), '#3a3634'); // alça
    cyl3d(L, X, Z - 0.1, 0.03, T0, T0 + 0.07, '#f4efe6', { topCol: '#6b3c1e' });                            // copinho
  },
  comigo(L, X, Z, s, up, K) {
      const T0 = s.top ?? 0.95, c = cyl3d(L, X, Z, 0.07, T0, T0 + 0.11, K.bg, { label: K.ink, topCol: '#5a3a24' }); // vaso na cor escolhida
      for (const [a, len] of [[-2.4, 1.6], [-1.9, 2.1], [-1.4, 2.0], [-0.9, 1.7], [-2.9, 1.3], [-0.5, 1.2]]) {
        const tx = c.cx + Math.cos(a) * c.rx * len, ty = c.ct + Math.sin(a) * c.rx * len * 1.4; L.line(c.cx, c.ct, tx, ty, '#2f6b3a');
        L.ellipse(tx, ty, 2.2, 1.6, (x, y) => ((x * 7 + y * 3) % 5 === 0 ? '#e8f4d8' : (x + y) % 2 ? '#5fae5a' : '#3f8f45')); }
  },
  espada(L, X, Z, s, up, K) {
      const c = cyl3d(L, X, Z, 0.16, 0, 0.3, K.bg, { topCol: '#4a3426' }); // vaso na cor escolhida
      const k = ROOM.PPM * sOf(Z);
      //            dx    alt(m) incl  larg  fundo
      const leaves = [[-0.5, 0.62, -0.10, 5, 1], [0.45, 0.66, 0.09, 5, 1], [0.1, 0.8, 0.02, 6, 0], [-0.22, 0.72, -0.05, 6, 0], [0.32, 0.58, 0.12, 5, 0], [-0.55, 0.5, -0.17, 5, 0], [0.0, 0.55, -0.01, 6, 0]];
      leaves.forEach(([dx, h, lean, W, back], s) => {
        const bx = c.cx + dx * c.rx, by = c.ct + 1, hp = Math.round(h * k);
        for (let t = 0; t <= hp; t++) { const f = t / hp, prof = f < 0.12 ? 0.65 + 3 * f : f < 0.62 ? 1 : Math.max(0, (1 - f) / 0.38);
          const w = Math.max(1, Math.round(W * prof)), xc = bx + lean * t + Math.sin(f * 2.4 + s) * 0.6, x0 = Math.round(xc - w / 2), y = Math.round(by - t);
          for (let q = 0; q < w; q++) { const edge = w >= 3 && (q === 0 || q === w - 1);
            const band = Math.sin(t * 0.85 + q * 0.9 + s * 1.7) + Math.sin(t * 0.37 + s) * 0.5;
            let col = edge ? '#d6c24a' : band > 0.75 ? '#9dbb82' : band > -0.2 ? '#3f7a42' : '#2c5a33';
            if (back) col = sh(col, -0.18); L.set(x0 + q, y, col); }
          if (f > 0.97) L.set(Math.round(xc), y - 1, '#6b5a2a'); } // pontinha seca
      });
  },
  samambaia(L, X, Z, s, up, K) {
      const [hx, hy] = proj(X, 3.37, Z), c = cyl3d(L, X, Z, 0.17, 2.1, 2.32, K.bg, { label: K.dark, topCol: '#3d2a1c' }); // vaso pendurado na cor escolhida
      L.line(hx, hy, c.cx - c.rx + 1, c.ct, '#3a2418'); L.line(hx, hy, c.cx + c.rx - 1, c.ct, '#3a2418'); L.line(hx, hy, c.cx, c.ct - 1, '#3a2418');
      const rnd = (n) => { const v = Math.sin(n * 12.9898) * 43758.5453; return v - Math.floor(v); };
      const greens = ['#2f6f38', '#3f8a42', '#56a74b', '#6cbf55'];
      const frond = (i, ang, up, len) => { // ráquis curvando pra baixo, com folhinhas dos dois lados que encurtam até a ponta
        let px = c.cx + Math.cos(ang) * c.rx * 0.7, py = c.ct - 1, vx = Math.cos(ang) * 0.9, vy = -up;
        for (let t = 0; t < len; t++) { const f = t / len; vy += 0.09; vx += (s._sway || 0) * 0.018; /* vento balançando as folhas */ const m = Math.hypot(vx, vy); px += vx / m; py += vy / m;
          const nx = -vy / m, ny = vx / m, pl = Math.round((1 - f) * 3.2 + 0.6), g = greens[Math.min(3, (i + (f > 0.5 ? 1 : 0) + (rnd(i * 7 + t) > 0.7 ? 1 : 0)) % 4)];
          L.set(Math.round(px), Math.round(py), '#2a5a2f');
          if (t % 2 === 0) for (let q = 1; q <= pl; q++) { L.set(Math.round(px + nx * q), Math.round(py + ny * q + q * 0.3), g); L.set(Math.round(px - nx * q), Math.round(py - ny * q + q * 0.3), g); } }
      };
      for (let i = 0; i < 8; i++) frond(i, Math.PI * (0.25 + 0.5 * rnd(i + 1)), 0.8 + rnd(i + 9) * 0.4, 8 + Math.round(rnd(i + 3) * 5)); // tufo de cima
      for (let i = 0; i < 22; i++) { const side = i % 2 ? 1 : -1, a = side > 0 ? Math.PI * (0.02 + 0.3 * rnd(i + 20)) : Math.PI * (0.68 + 0.3 * rnd(i + 20));
        frond(i + 8, a, 0.4 + rnd(i + 40) * 0.6, 20 + Math.round(rnd(i + 60) * 16)); } // folhas compridas caindo pros lados
      for (let i = 0; i < 6; i++) frond(i + 30, Math.PI * (0.4 + 0.2 * rnd(i + 80)), 0.2, 16 + Math.round(rnd(i + 90) * 10)); // caindo na frente do vaso
  },
  sofa(L, X, Z, s) {
    const sc = '#3f9b5a', X1 = s.X, X0 = X1 - 0.86, Z0 = s.Z - 1, Z1 = s.Z + 1;
    box3d(L, X1 - 0.2, X1, 0.42, 0.78, Z0, Z1, sh(sc, -0.12), { side: sh(sc, -0.05) });                 // encosto
    box3d(L, X0, X1 - 0.08, 0.4, 0.62, Z1 - 0.17, Z1, sh(sc, -0.06));                                      // braço do fundo
    box3d(L, X0, X1, 0, 0.42, Z0, Z1, sc, { side: sh(sc, -0.08), top: sh(sc, 0.14) });                // assento
    const [mx0, my] = proj(X0 + 0.15, 0.42, (Z0 + Z1) / 2), [mx1] = proj(X1 - 0.2, 0.42, (Z0 + Z1) / 2); L.line(mx0, my, mx1, my, sh(sc, -0.2)); // divisão das almofadas
    box3d(L, X1 - 0.43, X1 - 0.23, 0.42, 0.66, Z0 + 0.75, Z0 + 1.05, '#f1c43c');                                             // almofadinha
    box3d(L, X0, X1 - 0.08, 0.4, 0.62, Z0, Z0 + 0.17, sh(sc, -0.06));                                      // braço da frente
  },
};
// pendura na parede um desenho feito na escala da parede do fundo (34,3 px por metro, centro em ox,oy).
// Parede do fundo: só carimba. Parede da direita: deforma pra perspectiva da parede (a borda da frente fica maior).
function wallPlace(L, T, s, ox, oy, wM, hM) {
  if (s.wall !== 'dir') { const [cx, cy] = proj(s.X, s.Y, 6); T.stamp(L, Math.round(cx - ox), Math.round(cy - oy)); return; }
  const k = ROOM.PPM * sOf(6), X = s.X, za = s.Z - wM / 2, zb = s.Z + wM / 2, ya = s.Y - hM / 2, yb = s.Y + hM / 2;
  const pts = [proj(X, ya, za), proj(X, yb, za), proj(X, ya, zb), proj(X, yb, zb)];
  const x0 = Math.floor(Math.min(...pts.map(p => p[0]))), x1 = Math.ceil(Math.max(...pts.map(p => p[0]))), y0 = Math.floor(Math.min(...pts.map(p => p[1]))), y1 = Math.ceil(Math.max(...pts.map(p => p[1])));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const sc = (x + 0.5 - ROOM.CX) / (X * ROOM.PPM); if (sc <= 0) continue;
    const Z = ROOM.F / sc - ROOM.F, Yw = ROOM.EYE - (y + 0.5 - VP.y) / (ROOM.PPM * sc);
    if (Z < za || Z > zb || Yw < ya || Yw > yb) continue;
    const bx = Math.round(ox - (Z - s.Z) * k), by = Math.round(oy - (Yw - s.Y) * k); // olhando pra parede da direita, o fundo (Z maior) fica à esquerda
    if (bx < 0 || by < 0 || bx >= T.w || by >= T.h) continue; const i = (by * T.w + bx) * 4;
    if (T.d[i + 3]) L.set(x, y, '#' + [T.d[i], T.d[i + 1], T.d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join(''));
  }
}

// centro da peça dentro do espaço: no chão ela encosta na parede do espaço
function pieceCenter(slot, piece) {
  if (slot.kind === 'chao') return [slot.wall === 'dir' ? slot.X - piece.deep / 2 - 0.02 : slot.X + piece.deep / 2 + 0.02, slot.Z];
  return [slot.X, slot.Z];
}
function drawSlot(P, place, sid, up) {
  const pid = place[sid], slot = SLOT_BY_ID[sid], piece = PIECE_BY_ID[pid];
  if (!pid || !slot || !piece || !DECOR_DRAW[pid]) return;
  if (place.live && pid === 'samambaia') return; // no jogo a samambaia é desenhada à parte, com as folhas balançando
  const [X, Z] = pieceCenter(slot, piece);
  obj(P, (L) => DECOR_DRAW[pid](L, X, Z, { ...slot, _decor: place.decor }, up, colorOf(place.decor, pid)));
}
/** Retângulo (na cena 1280x720) de um espaço de decoração, pra piscar no modo Decorar. */
export function slotRect(sid) {
  const s = SLOT_BY_ID[sid]; if (!s) return null;
  let X0, X1, Y0, Y1;
  if (s.kind === 'chao') { X0 = s.wall === 'dir' ? s.X - s.deep : s.X; X1 = s.wall === 'dir' ? s.X : s.X + s.deep; Y0 = 0; Y1 = Math.min(s.h, 1.0); }
  else if (s.kind === 'bancada') { const t = s.top ?? 0.95; if (s.X > 2.5) { X0 = s.X - s.deep / 2; X1 = s.X + s.deep / 2; } else { X0 = s.X - s.along / 2; X1 = s.X + s.along / 2; } Y0 = t; Y1 = t + 0.3; }
  else if (s.kind === 'portao') { X0 = s.X - s.along / 2; X1 = s.X + s.along / 2; Y0 = s.Y - s.h / 2; Y1 = s.Y + s.h / 2; }
  else if (s.kind === 'parede') { if (s.wall === 'dir') { X0 = X1 = s.X; } else { X0 = s.X - s.along / 2; X1 = s.X + s.along / 2; } Y0 = s.Y - s.h / 2; Y1 = s.Y + s.h / 2; }
  else { X0 = s.X - s.along / 2; X1 = s.X + s.along / 2; Y0 = 2.0; Y1 = 2.5; }
  const Zs = s.kind === 'chao' || (s.kind === 'bancada' && s.X > 2.5) ? [s.Z - s.along / 2, s.Z + s.along / 2] : s.kind === 'portao' ? [s.Z, s.Z] : s.kind === 'parede' ? (s.wall === 'dir' ? [s.Z - s.along / 2, s.Z + s.along / 2] : [s.Z, s.Z]) : [s.Z - s.deep / 2, s.Z + s.deep / 2];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const X of [X0, X1]) for (const Y of [Y0, Y1]) for (const Z of Zs) { const [x, y] = proj(X, Y, Z); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return [x0 * 3, y0 * 3, x1 * 3, y1 * 3];
}

function props(P, rng, up, place) {
  // correntes penduradas do teto
  for (const [x, len] of [[100, 87], [333, 67], [337, 50]]) if (x === 100 ? up.elevador && !place.teto_canto : up.ventilador) for (let y = 0; y < len; y++) { const k = y % 4; if (k === 3) continue; P.set(x, y, k === 0 ? '#5a6266' : '#8a9296'); if (k === 1) { P.set(x - 1, y, '#3a4144'); P.set(x + 1, y, '#3a4144'); } }

  // grafite (melhoria "mural") pintado direto na parede esquerda, no estilo letra-balão (sem fundo),
  // nome do lugar (escolhido) em letra gorda amarela, contorno e sombra 3D roxos, borda rosa por fora, brilho branco e bolinhas
  if (up.mural) obj(P, (L) => {
    const t0 = 0.05, t1 = 0.97, v0 = 0.07, v1 = 0.7, A = wl(t0, v0), B = wl(t1, v0), Cc = wl(t1, v1), D = wl(t0, v1);
    const hsh = (n) => { const q = Math.sin(n * 127.1) * 43758.5453; return q - Math.floor(q); };
    const word = place.decor?.grafite || 'ROCINHA'; // nome do lugar escolhido pelo jogador
    const GC = GRAFITE_SCHEMES[place.decor?.grafiteCor] || GRAFITE_SCHEMES.brasil; // fill, fillLo, brilho, contorno, sombra, borda
    const lines = word.length > 9 && word.includes(' ') ? word.split(' ') : [word], NL = lines.length; // nome comprido: duas linhas
    const GWD = Math.max(...lines.map((l) => l.length * 4 - 1)), GH5 = NL * 6 - 1;
    const ink = (gx, gy) => { if (gy < 0 || gy >= GH5) return false; const li = Math.floor(gy / 6), row = gy % 6; if (row === 5) return false;
      const ln = lines[li], off = Math.floor((GWD - (ln.length * 4 - 1)) / 2), x = gx - off; if (x < 0 || x >= ln.length * 4 - 1) return false;
      const ci = Math.floor(x / 4), cx = x % 4; if (cx === 3) return false; const g = F3[ln[ci]]; return !!g && g[row * 3 + cx] === '1'; };
    // distância até o "traço" da letra: cápsulas ligando os quadradinhos vizinhos da fonte (vira letra-balão lisinha)
    const seg = (px, py, ax, ay, bx, by) => { const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1, k = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l2)); return Math.hypot(px - ax - vx * k, py - ay - vy * k); };
    const dist = (tx, ty) => { let d = 9; const gx = Math.floor(tx), gy = Math.floor(ty);
      for (let yy = gy - 2; yy <= gy + 2; yy++) for (let xx = gx - 2; xx <= gx + 2; xx++) if (ink(xx, yy)) {
        d = Math.min(d, Math.hypot(tx - xx - 0.5, ty - yy - 0.5));
        for (const [nx, ny] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) if (ink(xx + nx, yy + ny) && (nx === 0 || ny === 0 || (!ink(xx + nx, yy) && !ink(xx, yy + ny)))) d = Math.min(d, seg(tx, ty, xx + 0.5, yy + 0.5, xx + nx + 0.5, yy + ny + 0.5)); }
      return d; };
    L.poly([A, B, Cc, D], (x, y) => {
      const t = x / BACK.x0, [, yt] = wl(t, v0), [, yb] = wl(t, v1), u = (t - t0) / (t1 - t0), w = 1 - (y - yt) / (yb - yt);
      const n = hsh(Math.floor(x * 7.3) + Math.floor(y * 13.7) * 1000);
      const span = NL > 1 ? 0.74 : 0.52, tx = (u - 0.07) / 0.86 * GWD, ty = (0.88 - w) / span * GH5;
      const d = dist(tx, ty), ds = dist(tx - 0.5, ty - 0.45), dUp = dist(tx, ty - 0.3), RR = 0.6;
      if (d < RR) { if (dUp > RR && d < 0.45 && d > 0.15) return GC[2]; return dist(tx, ty + 0.35) > RR ? GC[1] : GC[0]; } // amarelo: brilho só na borda de cima, sombrinha embaixo
      if (d < 0.8) return GC[3];                                                                                  // contorno roxo
      if (ds < 0.78) return GC[4];                                                                                // sombra 3D roxa
      if (d < 0.98 || ds < 0.95) return GC[5];                                                                     // borda rosa
      if ((d < 1.9 && hsh(Math.floor(tx * 3) * 31 + Math.floor(ty * 3)) > 0.93)) return GC[3];                   // bolinhas em volta
      return null; // sem fundo: as letras ficam direto na parede
    });
  }, -0.55);

  // prateleiras na parede esquerda, em perspectiva
  for (const v of up.estoque ? [0.34, 0.52] : [0.52]) { // começo: uma prateleira só, com pouca coisa
    const t0 = 0.12, t1 = 0.7, out = 15;
    const A = wl(t0, v), B = wl(t1, v), A2 = [A[0] + out * depth(t0), A[1]], B2 = [B[0] + out * depth(t1), B[1]];
    const th0 = 3 * depth(t0), th1 = 3 * depth(t1);
    obj(P, (L) => {
      for (const t of [0.2, 0.6]) { const p = wl(t, v), s = depth(t); L.line(p[0] + 1, p[1] + 2, p[0] + 1, p[1] + 11 * s, '#3a2418'); L.line(p[0] + 1, p[1] + 11 * s, p[0] + out * s * 0.8, p[1] + 2, '#4a3226'); }
      L.poly([A, B, B2, A2], (x, y) => ((x + y) % 5 === 0 ? '#5f3a25' : '#4e2f1d'));
      L.poly([A2, B2, [B2[0], B2[1] + th1], [A2[0], A2[1] + th0]], (x, y) => (y - (A2[1] + (B2[1] - A2[1]) * (x - A2[0]) / (B2[0] - A2[0])) < 1 ? '#a06e4c' : '#8a5a3c'));
      // latas e galões em cima
      const items = [['#3f9b5a', 6, 10, '#f1c43c'], ['#d9622b', 7, 11, '#f4efe6'], ['#f1c43c', 5, 9, '#3a2418'], ['#4f8fa6', 8, 12, '#f4efe6'], ['#c7453b', 6, 9, '#f1c43c'], ['#e9d9bd', 7, 11, '#3f9b5a']];
      for (let i = items.length - 1; i >= 0; i--) { if (!up.estoque && i % 2) continue; const [c, w, h, l] = items[i]; const t = t0 + 0.05 + i * 0.09, p = wl(t, v), s = depth(t);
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

  drawSlot(P, place, 'portao', up); // toldo listrado do lado de fora do portão
  // placa da oficina: papelão escrito à mão (começo) -> madeira pintada com luminárias (placa) -> placa de lata vermelha esmaltada com luminárias (letreiro)
  { const tier = up.letreiro ? 2 : up.placa ? 1 : 0; // placa pendurada (madeira/lata) balança numa camada à parte no jogo
    if (place.live && tier) obj(P, signLamps); else obj(P, (L) => drawSign(L, tier, place.placaCor)); }

  // painel perfurado com ferramentas
  obj(P, (L) => {
    L.box(115, 83, 155, 123, C.peg, { dark: 2 });
    for (let y = 86; y < 122; y += 3) for (let x = 117; x < 154; x += 3) L.set(x, y, '#2e5a6a');
    // chaves de boca
    for (const [x, len] of up.estoque ? [[120, 20], [125, 17], [130, 14]] : [[120, 20], [125, 17]]) { L.rect(x, 87, x + 1, 87 + len, '#b9c0c2'); L.rect(x, 87, x, 87 + len, '#dfe4e5'); L.rect(x - 1, 86, x + 2, 88, '#9aa2a4'); L.set(x, 86, null); L.set(x + 1, 86, null); L.rect(x - 1, 87 + len, x + 2, 88 + len, '#9aa2a4'); }
    // martelo
    L.rect(139, 90, 140, 108, '#a0683e'); L.rect(139, 90, 139, 108, '#c2865a'); L.rect(135, 88, 144, 91, '#6c7477'); L.rect(135, 88, 144, 88, '#9aa2a4');
    // chaves de fenda
    for (const [x, c, len] of up.estoque ? [[147, '#e0b04a', 18], [151, '#c7453b', 15]] : [[147, '#e0b04a', 18]]) { L.rect(x, 87, x + 1, 94, c); L.set(x, 87, sh(c, 0.3)); L.rect(x, 95, x, 95 + len - 8, '#b9c0c2'); }
    // mangueira enrolada
    if (up.compressor) for (let i = 0; i < 3; i++) L.ellipse(124, 113, 5 - i, 6 - i, (x, y, dx, dy) => (dx * dx + dy * dy > 0.55 ? (i % 2 ? '#e08a3a' : '#c46a22') : null));
  });

  // bancada com gaveteiro vermelho (1,25 m x 0,9 m, 60 cm de fundo, encostada na parede do fundo)
  obj(P, (L) => {
    const f = box3d(L, -2.95, -1.7, 0, 0.88, 5.4, 6, C.red, { side: sh(C.red, -0.3), top: sh(C.red, 0.05) });
    const n = 4, h = (f.y1 - f.y0 - 2) / n;
    for (let k = 0; k < n; k++) { const y = Math.round(f.y0 + 2 + k * h); L.rect(f.x0 + 1, y, f.x1 - 1, y, sh(C.red, 0.14)); L.rect(f.x0 + 1, Math.round(y + h - 1), f.x1 - 1, Math.round(y + h - 1), sh(C.red, -0.35)); const mx = (f.x0 + f.x1) >> 1; L.rect(mx - 5, Math.round(y + h / 2) - 1, mx + 5, Math.round(y + h / 2), '#d9dcdc'); }
    box3d(L, -3.0, -1.65, 0.88, 0.95, 5.35, 6, '#7a4a2e', { side: '#5f3a24', top: '#8f5a38' }); // tampo de madeira
  });
  // em cima da bancada: rádio e vasinho, cada um no espaço escolhido
  drawSlot(P, place, 'bancada_1', up); drawSlot(P, place, 'bancada_2', up);
  // caixa de ferramentas velha (azul descascada, 30 cm) entre os dois lugares da bancada
  obj(P, (L) => { const f = box3d(L, -2.38, -2.08, 0.95, 1.1, 5.56, 5.74, '#3f6fb4', { side: '#2e5288', top: '#5a86c6' });
    L.rect(f.x0 + 1, f.y0 + 3, f.x1 - 1, f.y0 + 3, '#2e5288'); L.set(f.x0 + 2, f.y0 + 5, '#c9b49a'); L.set(f.x1 - 3, f.y1 - 2, '#c9b49a'); // tinta descascada
    const mx = (f.x0 + f.x1) >> 1; L.line(mx - 3, f.y0 - 1, mx - 3, f.y0 - 3, '#2b2422'); L.line(mx - 3, f.y0 - 3, mx + 3, f.y0 - 3, '#2b2422'); L.line(mx + 3, f.y0 - 3, mx + 3, f.y0 - 1, '#2b2422'); });

  // parede do fundo: relógio, calendário (cada um no espaço escolhido)
  drawSlot(P, place, 'parede_dir_alto', up); drawSlot(P, place, 'parede_dir', up); drawSlot(P, place, 'parede_dir_2', up); drawSlot(P, place, 'parede_esq_alto', up);

  // extintor na parede direita
  obj(P, (L) => { const c = cyl3d(L, 2.9, 3.85, 0.08, 0.9, 1.42, '#c7453b', { label: '#f4efe6' }); L.rect(Math.round(c.cx) - 1, Math.round(c.ct) - 3, Math.round(c.cx) + 1, Math.round(c.ct) - 1, '#2b1f19'); L.line(c.cx + 1, c.ct - 3, c.cx + 5, c.ct - 4, '#2b1f19'); L.line(c.cx - 2, c.ct, c.cx - 4, c.ct + 9, '#2b1f19'); }); // extintor pela régua, antes da janela

  // compressor (melhoria)
  // geladeira (melhoria)
  if (up.geladeira) obj(P, (L) => { // geladeira de bebidas (0,65 x 1,55 m) no canto do fundo, porta de vidro com as garrafas
    const f = box3d(L, 2.3, 2.95, 0, 1.55, 5.35, 6, '#f4efe6', { side: '#cfc8b8', top: '#ffffff' });
    L.rect(f.x0 + 2, f.y0 + 3, f.x1 - 2, f.y1 - 8, '#2a3a44'); const cols = ['#c7453b', '#3f9b5a', '#f1c43c', '#d86f86', '#4f8fc6', '#e8e2d4'];
    for (let r = 0; r < 4; r++) { const y = Math.round(f.y0 + 5 + r * (f.y1 - f.y0 - 14) / 4); L.rect(f.x0 + 3, y + 5, f.x1 - 3, y + 5, '#9aa1a3'); for (let x = f.x0 + 4; x <= f.x1 - 4; x += 3) { const c = cols[(x + r * 2) % cols.length]; L.rect(x, y + 1, x + 1, y + 4, c); L.set(x, y, sh(c, 0.3)); } }
    L.rect(f.x0 + 2, f.y1 - 6, f.x1 - 2, f.y1 - 2, '#c7453b'); L.rect(f.x1 - 3, f.y0 + 10, f.x1 - 3, f.y0 + 22, '#9aa1a3');
  });
  if (up.compressor) obj(P, (L) => { const c = cyl3d(L, 1.92, 5.62, 0.19, 0, 0.82, '#4f8fa6'); L.ellipse(c.cx - 2, c.ct + 8, 3, 3, '#f4efe6'); L.set(Math.round(c.cx - 1), Math.round(c.ct + 7), '#3a2418'); for (let i = 0; i < 3; i++) L.ellipse(c.cx + c.rx + 3, c.cb - 5, 3 - i, 4 - i, (x, y, dx, dy) => (dx * dx + dy * dy > 0.5 ? '#d4b23a' : null)); }); // compressor 85 cm // (desenhado depois da geladeira: fica mais na frente)

  // janelão na parede da direita, pela régua: de 0,85 m a 2,95 m de altura, de Z 0,7 a 3,4 m (bordas seguem a perspectiva)
  obj(P, (L) => {
    const Z0 = 0.7, Z1 = 3.4, Y0 = 0.85, Y1 = 2.95, rw = (Z, Y) => proj(ROOM.W, Y, Z);
    L.poly([rw(Z1, Y1), rw(Z0, Y1), rw(Z0, Y0), rw(Z1, Y0)], (x, y) => { const g = (x - 346) / 60; const c = mix('#ffe6b8', '#fff6dc', Math.max(0, Math.min(1, g))); return ((x + y) % 7 === 0 && y < 100) ? '#fffaf0' : c; });
    for (let k = 1; k < 5; k++) { const Z = Z0 + (Z1 - Z0) * k / 5, [x0, y0] = rw(Z, Y1), [, y1] = rw(Z, Y0); L.rect(Math.round(x0), Math.round(y0), Math.round(x0) + 1, Math.round(y1), '#3d2a20'); } // verticais em pé
    for (let k = 1; k < 6; k++) { const Y = Y0 + (Y1 - Y0) * k / 6; L.line(...rw(Z1, Y), ...rw(Z0, Y), '#3d2a20', 2); }                                                  // horizontais na perspectiva
    L.line(...rw(Z1, Y1), ...rw(Z0, Y1), '#3d2a20', 2); L.line(...rw(Z1, Y0), ...rw(Z0, Y0), '#3d2a20', 2);
    for (const Z of [Z0, Z1]) { const [x0, y0] = rw(Z, Y1), [, y1] = rw(Z, Y0); L.rect(Math.round(x0) - 1, Math.round(y0), Math.round(x0), Math.round(y1), '#3d2a20'); }
    box3d(L, 2.82, 3, 0.79, 0.85, Z0 - 0.05, Z1 + 0.05, '#c9b49a', { side: '#b09c82', top: '#ddc9ae' });                                                                  // peitoril
    if (false) cyl3d(L, 2.92, 1.6, 0.04, 0.85, 1.0, '#3f9b5a'); if (false) cyl3d(L, 2.92, 2.6, 0.05, 0.85, 1.05, '#c7453b', { label: '#f4efe6' });
  });
  drawSlot(P, place, 'peitoril_2', up); drawSlot(P, place, 'peitoril_1', up); // coisas finas no peitoril (fundo primeiro)

  // ---- melhorias que ainda não tinham desenho ----
  if (up.elevador) obj(P, (L) => { // elevador de plataforma no chão da vaga (2 x 3 m)
    const Q = [proj(-1.0, 0, 4.0), proj(1.0, 0, 4.0), proj(1.0, 0, 1.0), proj(-1.0, 0, 1.0)];
    L.poly(Q, (x, y) => ((x + y) % 7 === 0 ? '#5a5f62' : '#6b7073'));
    for (let i = 0; i < 4; i++) { const a = Q[i], b = Q[(i + 1) % 4], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let k = 0; k <= n; k++) { const x = Math.round(a[0] + (b[0] - a[0]) * k / n), y = Math.round(a[1] + (b[1] - a[1]) * k / n); L.set(x, y, Math.floor(k / 3) % 2 ? '#f1c43c' : '#1d1410'); } }
    const [cx, cy] = proj(0, 0, 2.5); L.rect(Math.round(cx) - 8, Math.round(cy) - 2, Math.round(cx) + 8, Math.round(cy) + 1, '#3d4245');
  });;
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
  if (false) obj(P, (L) => { // banquinho (volta depois como cadeira de plástico) de bar (65 cm), canto da frente à direita
    const X = 2.25, Z = 1.5, r = 0.2, h = 0.65;
    for (const [dx, dz] of [[-0.15, -0.12], [0.15, -0.12], [-0.12, 0.13], [0.12, 0.13]]) { const [ax, ay] = proj(X + dx * 0.7, h, Z + dz * 0.7), [bx, by] = proj(X + dx, 0, Z + dz); L.line(ax, ay, bx, by, '#3b2f2a', 2); }
    const [rx0, ry] = proj(X - 0.16, 0.3, Z), [rx1] = proj(X + 0.16, 0.3, Z); L.line(rx0, ry, rx1, ry, '#4b3f3a');
    cyl3d(L, X, Z, r, h - 0.06, h, '#4a3a33', { topCol: '#6c5a52' });
  });
  // balde azul e galão vermelho
  // (balde saiu do começo)
  drawSlot(P, place, 'chao_esq', up); // parede da esquerda, entre o balde (fundo) e o galão (frente)
  obj(P, (L) => { const f = box3d(L, -2.95, -2.65, 0, 0.4, 3.0, 3.17, '#c7453b'); L.rect(f.x0 + 2, f.y0 + 3, f.x1 - 2, f.y0 + 4, sh('#c7453b', -0.25)); L.rect(f.x1 - 5, f.y0 - 3, f.x1 - 2, f.y0 - 1, '#f1c43c'); L.rect(f.x0 + 1, f.y0 - 2, f.x0 + 3, f.y0 - 1, '#3a2418'); }); // galão 40 cm
  // pilha de pneus: base inteira no chão, na frente da linha da parede (desenhada depois do galão, que fica mais pro fundo)
  obj(P, (L) => { // pilha de pneus (65 cm de diâmetro, 22 cm cada) no canto da frente à esquerda
    const X = -2.62, Z = 0.9, r = 0.33, t = 0.22, n = up.estoque ? 6 : 2;
    for (let i = 0; i < n; i++) { const yb = i * t, yt = yb + t; const [cx, cy] = proj(X, yt, Z), rx = r * ROOM.PPM * sOf(Z), ry = Math.max(2, (proj(X, yt, Z - r)[1] - proj(X, yt, Z + r)[1]) / 2), th = proj(X, yb, Z)[1] - cy; tire(L, cx, cy, rx, ry, th, i === n - 1); }
  });

  // chão embaixo da janela (sofá por padrão), depois o canto da frente (fica na frente do sofá) e o que pende do teto por último
  drawSlot(P, place, 'chao_janela', up);
  drawSlot(P, place, 'chao_canto_dir', up);
  drawSlot(P, place, 'teto_esq', up); drawSlot(P, place, 'teto_canto', up);
}

// sombras de contato no chão (pixel, sem borrão: só escurece em anéis)
function contactShadow(P, cx, cy, rx, ry, amt = 0.35) {
  P.tint((x, y, r, g, b) => { const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = dx * dx + dy * dy; if (d > 1) return null; const a = d < 0.5 ? amt : (x + y) % 2 ? amt * 0.6 : 0; return [r * (1 - a), g * (1 - a), b * (1 - a)]; },
    Math.max(0, Math.floor(cx - rx)), Math.max(0, Math.floor(cy - ry)), Math.min(GW - 1, Math.ceil(cx + rx)), Math.min(GH - 1, Math.ceil(cy + ry)));
}

// fachos de luz e luz geral do pôr do sol (pixel chapado: só muda a cor de cada pixel)
function lighting(P, up = {}) {
  const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const beamWin = [proj(3, 2.95, 3.4), proj(3, 2.95, 0.7), [205, 310], [69, 310]], beamDoor = [[DOOR.x0, DOOR.y0 + 10], [DOOR.x1, DOOR.y0 + 10], [356, 310], [71, 310]]; // vão até o fim do chão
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
/** Camadas que se mexem no jogo: a placa pendurada (1 quadro) e cada samambaia (7 quadros de vento, de -1 a 1). */
export function swingLayers(up = {}, decor = {}) {
  const place = { ...placement(up, decor), placaCor: colorOf(decor, 'letreiro').id, decor };
  const tier = up.letreiro ? 2 : up.placa ? 1 : 0;
  let sign = null;
  if (tier) { const L = new Px(GW, GH2); drawSign(L, tier, place.placaCor, true); L.outline(-0.6); sign = L.toCanvas(); }
  const ferns = [];
  for (const sid of ['teto_esq', 'teto_canto']) {
    if (place[sid] !== 'samambaia') continue;
    const slot = SLOT_BY_ID[sid], [X, Z] = pieceCenter(slot, PIECE_BY_ID.samambaia), frames = [];
    for (let k = 0; k < 7; k++) { const L = new Px(GW, GH2); DECOR_DRAW.samambaia(L, X, Z, { ...slot, _decor: decor, _sway: -1 + k / 3 }, up, colorOf(decor, 'samambaia')); L.outline(-0.6); frames.push(L.toCanvas()); }
    ferns.push(frames);
  }
  return { sign, ferns };
}

export function drawOficinaPixel(up = {}, decor = {}, opts = {}) {
  const place = { ...placement(up, decor), placaCor: colorOf(decor, 'letreiro').id, decor, live: !!opts.live };
  const rng = makeRng(7);
  const P = new Px(GW, GH2);
  room(P, rng, up);
  outside(P, makeRng(21));
  // sombras no chão antes dos objetos
  { const [x, y] = proj(-2.32, 0, 5.4); contactShadow(P, x, y + 1, 24, 2.5); }  { const [x, y] = proj(-2.8, 0, 3.0); contactShadow(P, x, y + 1, 7, 2, 0.5); }
  props(P, rng, up, place);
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
