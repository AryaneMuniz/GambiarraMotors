// Carros vistos de frente em PIXEL ART (mesmo traço da oficina e do personagem).
// Grade 147x106: estacionado (escala 0.88 da cena) cada pixel vira 3 unidades = pixel do mundo.
// O canvas do carro na cena tem 500x360; esta grade é ampliada pra ele sem suavizar.
import { Px, sh, mix, text, textW } from './oficina-pixel.js';

export const CW = 147, CH = 106;
const CX = 73, BASE = 98;
const INK = '#2a1a12';
const GLASS = ['#f8d39a', '#e9b585', '#d39a78', '#a87462', '#7a5448', '#5d4038'];

const BODY = {
  sedan: { w: 1, roof: 0.62, h: 1, rw: 0.8 }, hatch: { w: 0.92, roof: 0.68, h: 1, rw: 0.82 },
  van: { w: 1.02, roof: 0.95, h: 1.3, rw: 0.93 }, pickup: { w: 1.05, roof: 0.62, h: 1.08, rw: 0.78 },
  suv: { w: 1.05, roof: 0.75, h: 1.15, rw: 0.88 }, sport: { w: 1.06, roof: 0.45, h: 0.82, rw: 0.7 },
};

// ---------- peças ----------
function paintBody(L, pts, color, y0, y1) { // lataria com faixas de luz (alto claro, baixo escuro) e lateral em sombra
  let xmin = Infinity, xmax = -Infinity; for (const p of pts) { xmin = Math.min(xmin, p[0]); xmax = Math.max(xmax, p[0]); }
  L.poly(pts, (x, y) => {
    const v = (y - y0) / Math.max(1, y1 - y0);
    let c = v < 0.08 ? sh(color, 0.3) : v < 0.25 ? sh(color, 0.1) : v < 0.75 ? color : v < 0.9 ? sh(color, -0.16) : sh(color, -0.32);
    if (x <= xmin + 1) c = sh(c, 0.12); else if (x >= xmax - 3) c = sh(c, x >= xmax - 1 ? -0.28 : -0.15);
    return c;
  });
}
function glass(L, pts, y0, y1, { seats = true, cx = CX } = {}) {
  L.poly(pts, (x, y) => {
    const f = (y - y0) / Math.max(1, y1 - y0) * (GLASS.length - 1), i = Math.max(0, Math.min(GLASS.length - 1, Math.floor(f)));
    let c = (f - i > 0.6 && (x + y) % 2 === 0) ? GLASS[Math.min(GLASS.length - 1, i + 1)] : GLASS[i];
    const d = x - cx + (y - y0) * 0.9; // reflexo diagonal
    if ((d > -26 && d < -21) || (d > -14 && d < -12)) c = mix(c, '#fff3d6', 0.55);
    return c;
  });
  if (seats) for (const s of [-1, 1]) L.ellipse(cx + s * 13, y1 + 1, 8, 7, (x, y) => (y <= y1 && L.has(x, y) ? ((x + y) % 2 ? '#2b1f1a' : '#3a2a22') : null));
}
function tire(L, x, base, w = 16, h = 15) {
  for (let y = base - h + 1; y <= base; y++) for (let xx = x - w / 2; xx < x + w / 2; xx++) {
    const xi = Math.round(xx), edge = (y === base - h + 1 || y === base) && (xi === Math.round(x - w / 2) || xi === Math.round(x + w / 2) - 1);
    if (edge) continue; L.set(xi, y, (y + Math.floor(xi / 3)) % 3 === 0 ? '#100b09' : xi < x - w / 4 ? '#1c1512' : xi > x + w / 4 ? '#140f0d' : '#302824');
  }
}
function lamp(L, x, y, r) { // farol redondo: aro cromado, lente e brilho
  L.ellipse(x, y, r, r, (xx, yy, dx, dy) => (dx + dy < -0.3 ? '#f4f6f6' : dx + dy > 0.5 ? '#7e8587' : '#b9c0c2'));
  L.ellipse(x, y, r * 0.72, r * 0.72, (xx, yy, dx, dy) => (dx * dx + dy * dy < 0.25 ? '#ffffff' : dy > 0.3 ? '#d9c39a' : '#fff0c8'));
  L.set(Math.round(x - r * 0.35), Math.round(y - r * 0.35), '#ffffff');
}
function chrome(L, x0, y0, x1, y1) { const band = ['#ffffff', '#dfe4e5', '#b4bbbd', '#8a9294', '#6f7678', '#c9cfd1']; for (let y = y0; y <= y1; y++) L.rect(x0, y, x1, y, band[Math.min(band.length - 1, Math.floor((y - y0) / Math.max(1, (y1 - y0 + 1)) * band.length))]); }
function plate(L, cx, y, txt) {
  const x0 = cx - 15, x1 = cx + 15; L.rect(x0, y, x1, y + 8, '#f7f3ea'); L.rect(x0, y, x1, y + 1, '#2b5aa6'); L.set(x0 + 1, y, '#3f9b5a');
  const t = String(txt || 'GMB1A23').toUpperCase().slice(0, 7); text(L, t, cx - Math.floor(textW(t) / 2), y + 3, '#1d1410');
}
function blinker(L, x, y, w = 6) { L.rect(x - w / 2, y, x + w / 2 - 1, y + 1, '#f0a43a'); L.set(Math.round(x - w / 2), y, '#ffd08a'); }

// ---------- carros modernos ----------
function modern(L, color, kind, plateTxt) {
  const b = BODY[kind] || BODY.sedan;
  const cw = Math.round(106 * b.w), ch = Math.round(35 * b.h), roofH = Math.round(35 * b.roof);
  const top = BASE - ch, Lx = CX - Math.round(cw / 2), Rx = CX + Math.round(cw / 2);
  // pneus
  for (const s of [-1, 1]) tire(L, CX + s * cw * 0.39, BASE + 1);
  // cabine
  const cl = CX - Math.round(cw * 0.5 * b.rw), cr = CX + Math.round(cw * 0.5 * b.rw), tl = CX - Math.round(cw * 0.35 * b.rw), tr = CX + Math.round(cw * 0.35 * b.rw), ty = top - roofH;
  paintBody(L, [[cl, top + 1], [tl, ty + 2], [tl + 3, ty], [tr - 3, ty], [tr, ty + 2], [cr, top + 1]], color, ty, top + 2);
  glass(L, [[cl + 4, top], [tl + 3, ty + 4], [tr - 3, ty + 4], [cr - 4, top]], ty + 4, top);
  L.line(CX - 21, top - 1, CX - 4, top - 4, '#1f1612'); L.line(CX + 3, top - 1, CX + 20, top - 4, '#1f1612');
  for (const s of [-1, 1]) { const mx = s < 0 ? cl - 7 : cr + 1; L.rect(mx, top - 7, mx + 6, top - 3, s < 0 ? sh(color, -0.3) : sh(color, 0.05)); L.rect(mx, top - 7, mx + 6, top - 7, sh(color, 0.25)); }
  // carroceria
  const bodyPts = [[Lx, BASE - 6], [Lx, top + 7], [Lx + 2, top + 2], [Lx + 8, top], [Rx - 8, top], [Rx - 2, top + 2], [Rx, top + 7], [Rx, BASE - 6]];
  paintBody(L, bodyPts, color, top, BASE - 6);
  // vincos do capô
  for (const s of [-1, 1]) L.line(CX + s * cw * 0.22, top + 1, CX + s * cw * 0.17, top + ch * 0.2, sh(color, -0.3));
  L.line(Lx + 9, top + 2, Rx - 18, top + 2, sh(color, 0.42));
  // faróis
  for (const s of [-1, 1]) { const hx = CX + s * cw * 0.34, hy = top + ch * 0.36; L.ellipse(hx, hy, 8.5, 6.5, (x, y, dx, dy) => (dx + dy < -0.2 ? '#f4f6f6' : dx + dy > 0.6 ? '#7e8587' : '#b9c0c2'));
    L.ellipse(hx, hy, 6.5, 5, (x, y, dx, dy) => (Math.abs((x - hx)) % 2 === 1 && dy > -0.4 ? '#f3dfb4' : dx * dx + dy * dy < 0.3 ? '#ffffff' : '#fff0c8')); L.set(Math.round(hx - 3), Math.round(hy - 2), '#ffffff');
    blinker(L, hx, Math.round(hy + 8), 7); }
  // grade com frisos e emblema
  const gx0 = Math.round(CX - cw * 0.17), gx1 = Math.round(CX + cw * 0.17), gy0 = Math.round(top + ch * 0.2), gy1 = Math.round(top + ch * 0.52);
  L.rect(gx0, gy0, gx1, gy1, '#231a16'); L.rect(gx0, gy0, gx1, gy0, '#c9cfd1'); L.rect(gx0, gy1, gx1, gy1, '#8a9294'); L.rect(gx0, gy0, gx0, gy1, '#c9cfd1'); L.rect(gx1, gy0, gx1, gy1, '#8a9294');
  for (let y = gy0 + 2; y < gy1; y += 2) L.rect(gx0 + 1, y, gx1 - 1, y, '#9aa2a4');
  L.ellipse(CX + 0.5, (gy0 + gy1) / 2 + 0.5, 3, 3, '#e8ecec'); L.set(CX, Math.round((gy0 + gy1) / 2), '#3f9b5a'); L.set(CX + 1, Math.round((gy0 + gy1) / 2), '#3f9b5a');
  // para-choque cromado com borracha + placa
  chrome(L, Lx - 3, BASE - 12, Rx + 3, BASE - 6); L.rect(Lx - 2, BASE - 9, Rx + 2, BASE - 9, '#2a201c');
  plate(L, CX, BASE - 20, plateTxt);
}

// ---------- clássicos (formas genéricas, sem marca) ----------
function besouro(L, color, plateTxt) {
  for (const s of [-1, 1]) tire(L, CX + s * 33, BASE + 1, 14, 16);
  // cabine em cúpula
  paintBody(L, Array.from({ length: 21 }, (_, i) => { const a = Math.PI * i / 20; return [CX - Math.cos(a) * 35, 68 - Math.sin(a) * 32]; }), color, 36, 68);
  glass(L, Array.from({ length: 21 }, (_, i) => { const a = Math.PI * i / 20; return [CX - Math.cos(a) * 28, 67 - Math.sin(a) * 23]; }), 44, 67);
  L.line(CX - 18, 66, CX - 3, 62, '#1f1612'); L.line(CX + 3, 66, CX + 18, 62, '#1f1612');
  // para-lamas redondos com farol em cima
  for (const s of [-1, 1]) { const fx = CX + s * 33;
    paintBody(L, [...Array.from({ length: 13 }, (_, i) => { const a = Math.PI * i / 12; return [fx - Math.cos(a) * 15, 92 - Math.sin(a) * 26]; })], color, 66, 92);
    lamp(L, fx, 76, 6.5); blinker(L, fx, 87, 6); }
  // capô estreito com friso
  paintBody(L, [[CX - 21, 93], [CX - 24, 71], [CX - 16, 66], [CX + 16, 66], [CX + 24, 71], [CX + 21, 93]], color, 66, 93);
  L.rect(CX, 68, CX, 89, '#e4e9ea'); L.rect(CX + 1, 68, CX + 1, 89, '#8a9294'); L.ellipse(CX + 0.5, 73, 2.5, 2.5, '#e8ecec');
  // para-choque fino com garras
  chrome(L, CX - 44, BASE - 9, CX + 44, BASE - 6); for (const s of [-1, 1]) chrome(L, CX + s * 19 - 1, BASE - 13, CX + s * 19 + 1, BASE - 5);
  plate(L, CX, BASE - 19, plateTxt);
}
function perua(L, color, plateTxt) {
  const Lx = CX - 44, Rx = CX + 44, top = 18;
  for (const s of [-1, 1]) tire(L, s < 0 ? Lx + 10 : Rx - 10, BASE + 1, 15, 14);
  paintBody(L, [[Lx, BASE - 6], [Lx, top + 10], [Lx + 3, top + 3], [Lx + 10, top], [Rx - 10, top], [Rx - 3, top + 3], [Rx, top + 10], [Rx, BASE - 6]], color, top, BASE - 6);
  // parte de cima clara em V (duas cores)
  const white = '#f1ebe0';
  L.poly([[Lx + 1, top + 1], [Rx, top + 1], [Rx, 59], [CX, 77], [Lx + 1, 59]], (x, y) => { if (!L.has(x, y)) return null; const v = (y - top) / 60; let c = v < 0.06 ? '#ffffff' : v > 0.85 ? sh(white, -0.12) : white; if (x >= Rx - 2) c = sh(c, -0.14); return c; });
  L.line(Lx + 1, 59, CX, 77, INK); L.line(CX, 77, Rx - 1, 59, INK);
  // para-brisa dividido
  for (const s of [-1, 1]) { const x0 = s < 0 ? Lx + 5 : CX + 2, x1 = s < 0 ? CX - 2 : Rx - 5;
    glass(L, [[x0 + 3, top + 4], [x1 - 3, top + 4], [x1, top + 7], [x1, top + 31], [x0, top + 31], [x0, top + 7]], top + 4, top + 31, { cx: (x0 + x1) / 2 });
    L.rect(x0, top + 31, x1, top + 31, sh(white, -0.3)); }
  L.rect(CX - 1, top + 4, CX + 1, top + 31, sh(white, -0.2));
  L.line(Lx + 12, top + 30, CX - 6, top + 26, '#1f1612'); L.line(CX + 6, top + 30, Rx - 12, top + 26, '#1f1612');
  // emblema redondo genérico
  L.ellipse(CX + 0.5, 63, 6.5, 6.5, (x, y, dx, dy) => (dx * dx + dy * dy > 0.6 ? '#9aa2a4' : '#e8ecec')); L.rect(CX - 1, 61, CX + 2, 65, '#3f9b5a');
  // farolzinhos redondos baixos, piscas e grade de ventilação
  lamp(L, Lx + 13, 79, 5.5); lamp(L, Rx - 13, 79, 5.5);
  for (const s of [-1, 1]) blinker(L, CX + s * 21, 70, 5);
  for (let i = 0; i < 4; i++) L.rect(CX - 11, 82 + i * 2, CX + 12, 82 + i * 2, '#3a2c26');
  chrome(L, Lx - 2, BASE - 10, Rx + 2, BASE - 6);
  plate(L, CX, BASE - 19, plateTxt);
  for (const s of [-1, 1]) L.rect(s < 0 ? Lx - 6 : Rx + 1, top + 33, s < 0 ? Lx - 1 : Rx + 6, top + 36, '#3a2c26');
}
function quadradinho(L, color, plateTxt) {
  const Lx = CX - 48, Rx = CX + 48, top = 65;
  for (const s of [-1, 1]) tire(L, s < 0 ? Lx + 12 : Rx - 12, BASE + 1, 15, 13);
  paintBody(L, [[Lx + 6, top], [Lx + 17, 41], [Rx - 17, 41], [Rx - 6, top]], color, 41, top);
  glass(L, [[Lx + 10, top - 1], [Lx + 19, 44], [Rx - 19, 44], [Rx - 10, top - 1]], 44, top - 1);
  L.line(CX - 24, top - 2, CX - 4, top - 5, '#1f1612'); L.line(CX + 4, top - 2, CX + 24, top - 5, '#1f1612');
  for (const s of [-1, 1]) L.rect(s < 0 ? Lx : Rx - 6, top - 7, s < 0 ? Lx + 6 : Rx, top - 4, '#2a201c');
  paintBody(L, [[Lx, BASE - 7], [Lx, top + 2], [Lx + 3, top], [Rx - 3, top], [Rx, top + 2], [Rx, BASE - 7]], color, top, BASE - 7);
  L.line(Lx + 5, top + 2, Rx - 20, top + 2, sh(color, 0.42));
  // faixa preta de ponta a ponta com faróis retangulares
  L.rect(Lx + 3, top + 7, Rx - 3, top + 19, '#231a16');
  for (const s of [-1, 1]) { const x0 = s < 0 ? Lx + 4 : Rx - 30; for (let y = top + 8; y <= top + 18; y++) for (let x = x0; x <= x0 + 26; x++) L.set(x, y, (x - x0) % 4 === 3 ? '#e4d2a8' : y < top + 11 ? '#fffaf0' : x < x0 + 9 ? '#fff7e0' : '#eadbb4'); L.rect(x0 + 2, top + 9, x0 + 8, top + 10, '#ffffff'); }
  for (let i = 1; i < 5; i++) L.rect(CX - 15, top + 8 + i * 2, CX + 15, top + 8 + i * 2, '#9aa1a3');
  L.ellipse(CX + 0.5, top + 13.5, 2.5, 2.5, '#e8ecec');
  // para-choque de plástico preto com piscas
  L.box(Lx - 2, BASE - 13, Rx + 2, BASE - 6, '#3a302c', { dark: 2 });
  for (const s of [-1, 1]) blinker(L, CX + s * 35, BASE - 11, 8);
  plate(L, CX, BASE - 15, plateTxt);
}

const cache = new Map();
/** Sprite pixel do carro (147x106). kind: sedan, hatch, van, pickup, suv, sport, besouro, perua, quadradinho */
export function carSprite(color = '#5aa0c8', kind = 'sedan', plateTxt = 'GMB1A23') {
  const key = color + kind + plateTxt; if (cache.has(key)) return cache.get(key);
  const L = new Px(CW, CH);
  if (kind === 'besouro') besouro(L, color, plateTxt); else if (kind === 'perua') perua(L, color, plateTxt); else if (kind === 'quadradinho') quadradinho(L, color, plateTxt); else modern(L, color, kind, plateTxt);
  L.outline(-0.62);
  const cv = L.toCanvas(); if (cache.size > 40) cache.clear(); cache.set(key, cv); return cv;
}
/** Sombra no chão embaixo do carro (pixel, pra desenhar com transparência). */
export function carShadow(kind = 'sedan') {
  const L = new Px(CW, CH), w = (BODY[kind]?.w || 1) * 58;
  L.ellipse(CX + 0.5, BASE + 1, w, 6, (x, y, dx, dy) => (dx * dx + dy * dy < 0.55 || (x + y) % 2 ? '#1e0e08' : null));
  return L.toCanvas();
}

// ---------- capô aberto com o motor (quadros de 0 a 1) ----------
const bayCache = new Map();
export function engineBaySprite(color, h) {
  const q = Math.round(h * 10) / 10, key = color + q; if (bayCache.has(key)) return bayCache.get(key);
  const L = new Px(CW, CH);
  L.rect(42, 61, 105, 87, '#2a1f1a'); for (const [x, y] of [[42, 61], [105, 61], [42, 87], [105, 87]]) L.clear(x, y);
  for (let x = 43; x < 105; x++) L.set(x, 62, '#1a1310');
  L.box(54, 66, 92, 83, '#8e9597', { dark: 3 }); for (let y = 70; y <= 81; y += 3) L.rect(55, y, 89, y, '#6f7678');
  L.box(57, 63, 89, 69, '#c7453b', { dark: 3, top: 1 }); L.rect(58, 64, 88, 64, '#e0554a'); for (let x = 60; x <= 86; x += 6) L.set(x, 66, '#8e2a22');
  L.ellipse(84, 65.5, 2.2, 2.2, '#f1c43c'); L.set(84, 65, '#ffe08a');
  for (let i = 0; i < 4; i++) { L.line(61 + i * 6, 70, 59 + i * 5, 74, '#1b1411'); L.line(59 + i * 5, 74, 57 + i * 2, 78, '#1b1411'); }
  L.box(95, 67, 104, 76, '#2d2a28', { dark: 2 }); L.rect(96, 65, 98, 66, '#c7453b'); L.rect(101, 65, 103, 66, '#1b1411'); L.rect(96, 72, 103, 73, '#f1c43c');
  L.line(47, 70, 50, 82, '#1b1411'); L.line(52, 69, 54, 82, '#1b1411');
  L.ellipse(49.5, 69.5, 3, 3, (x, y, dx, dy) => (dx * dx + dy * dy < 0.2 ? '#5a6266' : '#9aa1a3')); L.ellipse(52.5, 82.5, 3.6, 3.6, (x, y, dx, dy) => (dx * dx + dy * dy < 0.2 ? '#5a6266' : '#9aa1a3'));
  L.box(44, 74, 50, 84, '#ece6d8', { dark: 1 }); L.rect(45, 79, 49, 83, '#7fc3d8'); L.rect(45, 79, 49, 79, '#a8dcea');
  // capô levantado (parte de baixo, cobre o para-brisa)
  const lift = Math.round(35 * q);
  if (lift > 0) {
    L.poly([[37, 62], [110, 62], [105, 62 - lift], [42, 62 - lift]], (x, y) => { const v = (62 - y) / lift; let c = v > 0.85 ? sh(color, -0.05) : v > 0.4 ? sh(color, -0.2) : sh(color, -0.42); if ((x + y) % 7 === 0) c = sh(c, -0.06); return c; });
    if (lift > 10) { const y0 = 62 - Math.round(lift * 0.85), y1 = 62 - Math.round(lift * 0.2); for (let x = 50; x <= 97; x++) { L.set(x, y0, sh(color, -0.55)); L.set(x, y1, sh(color, -0.55)); } for (let y = y0; y <= y1; y++) { L.set(50, y, sh(color, -0.55)); L.set(97, y, sh(color, -0.55)); }
      L.line(97, 62, 94, 62 - Math.round(lift * 0.9), '#d6dcde'); }
  }
  L.outline(-0.62);
  const cv = L.toCanvas(); if (bayCache.size > 60) bayCache.clear(); bayCache.set(key, cv); return cv;
}
