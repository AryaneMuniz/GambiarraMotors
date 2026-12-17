// Retrato grande das conversas (estilo visual novel): busto em pixel art 3x mais detalhado que o boneco do jogo.
// Cabelo, roupa, chapéu e acessórios vêm do boneco (ampliados com Scale3x, que arredonda as bordas);
// o rosto é desenhado de novo em resolução cheia, com expressões que mudam conforme a conversa. Dono: telas.
import { pixelLayers, sh } from './pixel.js';

const SX = 4, SY = 2, CW = 36, CH = 42, K = 3; // recorte do boneco (cabeça, ombros e peito) e a ampliação
export const BUSTO_W = CW * K, BUSTO_H = CH * K;
export const EXPRESSOES = ['neutro', 'feliz', 'bravo', 'pensando', 'triste', 'surpreso', 'desconfiado', 'envergonhado'];

function hexToRgb(h) { h = h.replace('#', ''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const mix = (a, b, t) => { const A = hexToRgb(a), B = hexToRgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

/** Scale3x (AdvMAME3x): amplia 3x arredondando as escadinhas, sem inventar cor. */
function scale3x(src, w, h) {
  const out = new Array(w * 3 * h * 3).fill(null), at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : src[y * w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const A = at(x - 1, y - 1), B = at(x, y - 1), C = at(x + 1, y - 1), D = at(x - 1, y), E = at(x, y), F = at(x + 1, y), G = at(x - 1, y + 1), H = at(x, y + 1), I = at(x + 1, y + 1);
    const db = D === B && D !== H && B !== F, bf = B === F && B !== D && F !== H, dh = D === H && D !== B && H !== F, hf = H === F && D !== H && B !== F;
    const e = [db ? D : E, (db && E !== C) || (bf && E !== A) ? B : E, bf ? F : E, (db && E !== G) || (dh && E !== A) ? D : E, E, (bf && E !== I) || (hf && E !== C) ? F : E, dh ? D : E, (dh && E !== I) || (hf && E !== G) ? H : E, hf ? F : E];
    const W = w * 3; for (let k = 0; k < 9; k++) out[(y * 3 + Math.floor(k / 3)) * W + x * 3 + (k % 3)] = e[k];
  }
  return out;
}
const crop = (g, PW) => { const o = new Array(CW * CH); for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) o[y * CW + x] = g[(y + SY) * PW + x + SX] || null; return o; };
function outline(g, w, h, amt = -0.55) { // contorno suave em volta de tudo
  const o = g.slice();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (g[y * w + x]) continue;
    const n = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].map(([a, b]) => (a >= 0 && b >= 0 && a < w && b < h ? g[b * w + a] : null)).find(Boolean); if (n) o[y * w + x] = sh(n, amt); }
  return o;
}

// ---------- rosto em resolução cheia ----------
const BROWS = { // altura das sobrancelhas, de dentro pra fora (6 pontos), por expressão: [esquerda, direita]
  neutro: [[0, 0, -1, -1, -1, 0], [0, 0, -1, -1, -1, 0]], feliz: [[0, -1, -2, -2, -2, -1], [0, -1, -2, -2, -2, -1]],
  bravo: [[3, 2, 1, 0, -1, -1], [3, 2, 1, 0, -1, -1]], pensando: [[0, 0, -1, -1, -1, 0], [-2, -3, -4, -4, -3, -2]],
  triste: [[-3, -2, -1, 0, 0, 1], [-3, -2, -1, 0, 0, 1]], surpreso: [[-3, -4, -5, -5, -4, -3], [-3, -4, -5, -5, -4, -3]],
  desconfiado: [[2, 1, 1, 1, 1, 1], [-1, -2, -3, -3, -2, -1]], envergonhado: [[-2, -2, -1, -1, 0, 0], [-2, -2, -1, -1, 0, 0]],
};
function drawFace(P, L, look, mood, blink) {
  const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < BUSTO_W && y < BUSTO_H) P[y * BUSTO_W + x] = c; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };
  const skin = L.skin, s1 = sh(skin, -0.14), s2 = sh(skin, -0.28), hi = sh(skin, 0.1), ink = '#1d1410', brow = sh(L.hc, -0.38);
  const cx = Math.round((21.5 - SX) * K), ey = (17 + L.OY - SY) * K - 1, mina = L.mina; // centro do rosto e linha dos olhos
  const m = EXPRESSOES.includes(mood) ? mood : 'neutro';
  const acc = look.acess || [];
  // olhos
  for (const side of [-1, 1]) {
    const ex = cx + side * 10 + (side > 0 ? 1 : 0), lookX = m === 'pensando' ? 1 : m === 'desconfiado' ? side : 0;
    if (acc.includes('maquiagem')) for (let x = -5; x <= 5; x++) { set(ex + x, ey - 2, '#c84aa0'); if (Math.abs(x) < 4) set(ex + x, ey - 3, '#d97ab8'); }
    if (blink || m === 'feliz') { // olho fechado sorrindo
      for (const [dx, dy] of [[-5, 3], [-4, 2], [-3, 1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 1], [4, 2], [5, 3]]) { set(ex + dx, ey + dy + 1, ink); set(ex + dx, ey + dy + 2, blink ? s2 : ink); }
      if (mina) { set(ex + side * 6, ey + 2, ink); set(ex + side * 7, ey + 1, ink); }
      continue;
    }
    const wide = m === 'surpreso', squint = m === 'bravo' || m === 'desconfiado', top = ey + (squint ? 1 : 0), bot = ey + (wide ? 6 : 5);
    for (let y = top + 1; y < bot; y++) { const r = y === bot - 1 ? 3 : 4; for (let x = -r; x <= r; x++) set(ex + x, y, '#f6f1e6'); } // branco do olho
    const ix = ex + lookX, iy = Math.round((top + bot) / 2) + (m === 'triste' || m === 'envergonhado' ? 1 : 0), ir = wide ? 2 : 3;
    for (let y = -ir; y <= ir; y++) for (let x = -ir; x <= ir; x++) if (x * x + y * y <= ir * ir + 1 && iy + y > top && iy + y < bot) set(ix + x, iy + y, x * x + y * y >= ir * ir - 1 ? '#3a2416' : '#6a4426'); // íris
    rect(ix, iy, ix + 1, iy + 1, ink); set(ix - 1, iy - 1, '#ffffff'); set(ix - 2, iy - 1, '#ffffff'); // pupila e brilho
    for (let x = -5; x <= 5; x++) { const tilt = m === 'triste' ? Math.round((x * side) / 4) : 0; set(ex + x, top + tilt, ink); if (Math.abs(x) < 5) set(ex + x, top + 1 + tilt, x * side > 1 ? ink : sh(ink, 0.25)); } // pálpebra e cílios
    set(ex + side * 6, top - 1, ink); if (mina) { set(ex + side * 7, top - 2, ink); set(ex + side * 5, top - 1, ink); }
    for (let x = -3; x <= 3; x++) set(ex + x, bot, s1); // pálpebra de baixo
  }
  // sobrancelhas
  const BR = BROWS[m];
  [-1, 1].forEach((side, k) => { const ys = BR[k]; for (let i = 0; i < 6; i++) { const x = cx + side * (5 + i * 2), y = ey - 6 + ys[i], th = i < 3 ? 3 : 2;
    for (let d = 0; d < th; d++) { set(x, y + d, brow); set(x + side, y + d, brow); } } });
  // nariz: sombra de um lado, pontinha e narinas
  for (let y = ey + 6; y <= ey + 13; y++) set(cx + 2, y, s1);
  set(cx + 3, ey + 12, s2); set(cx - 2, ey + 14, s2); set(cx - 3, ey + 14, s1); set(cx + 3, ey + 14, s2); set(cx + 4, ey + 14, s1); set(cx, ey + 12, hi); set(cx + 1, ey + 15, s1);
  if (acc.includes('nariz')) for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 10) set(cx + 1 + x, ey + 13 + y, x < 0 && y < 0 ? '#ff8a8a' : '#d81e1e');
  // bochechas
  const blush = mina || m === 'feliz' || m === 'envergonhado' || acc.includes('maquiagem');
  if (blush) for (const bx of [cx - 13, cx + 13]) for (let y = -2; y <= 2; y++) for (let x = -4; x <= 4; x++) if (x * x / 16 + y * y / 4 <= 1) set(bx + x, ey + 12 + y, mix(skin, '#e0607a', m === 'envergonhado' ? 0.5 : 0.28));
  // boca
  const my = ey + 19, lip = acc.includes('maquiagem') ? '#b0203a' : mina ? '#a84a44' : sh(skin, -0.42), lip2 = acc.includes('maquiagem') ? '#d8405a' : mina ? '#c86a60' : sh(skin, -0.2);
  if (m === 'feliz') { // sorriso aberto, fileira inteira de dente
    for (let x = -6; x <= 6; x++) { const up = Math.abs(x) > 4 ? 1 : 0; set(cx + x, my - up, lip); }
    for (let x = -5; x <= 5; x++) { set(cx + x, my + 1, '#f6f1e6'); set(cx + x, my + 2, Math.abs(x) < 4 ? '#6e2a26' : lip); }
    for (let x = -4; x <= 4; x++) set(cx + x, my + 3, lip); for (let x = -2; x <= 2; x++) set(cx + x, my + 4, lip2);
  } else if (m === 'surpreso') { for (let y = -2; y <= 3; y++) for (let x = -2; x <= 2; x++) if (x * x / 5 + (y - 0.5) * (y - 0.5) / 7 <= 1) set(cx + x, my + y, Math.abs(x) === 2 || y === -2 || y === 3 ? lip : '#6e2a26'); }
  else {
    const curve = { bravo: 1, triste: 1, neutro: 0, pensando: 0, desconfiado: 0, envergonhado: 0 }[m] || 0;
    for (let x = -5; x <= 5; x++) { let y = my + (Math.abs(x) >= 4 ? curve : 0);
      if (m === 'pensando') y = my - (x > 2 ? 1 : 0); if (m === 'desconfiado') y = my + (x < -2 ? 1 : 0); if (m === 'envergonhado' && Math.abs(x) > 3) continue;
      set(cx + x, y, lip); }
    for (let x = -3; x <= 3; x++) set(cx + x, my + 1 + (m === 'bravo' ? 0 : 0), lip2);
    if (mina) for (let x = -4; x <= 4; x++) set(cx + x, my - 1, mix(lip, skin, 0.35));
  }
  set(cx, my + 4, s1); set(cx + 1, my + 4, s1); // sombrinha do queixo
}

const cache = new Map();
/** Busto como array de cores (BUSTO_W x BUSTO_H). */
export function bustoPixels(look, { mood = 'neutro', civil = false, blink = false } = {}) {
  const L = pixelLayers(look, { civil }), PW = 44;
  const base = scale3x(crop(L.base, PW), CW, CH), top = scale3x(crop(L.top, PW), CW, CH);
  drawFace(base, L, look, mood, blink);
  for (let i = 0; i < top.length; i++) if (top[i]) base[i] = top[i];
  return outline(base, BUSTO_W, BUSTO_H);
}
/** Busto num canvas (amplie com image-rendering: pixelated). */
export function busto(look, opts = {}) {
  const key = JSON.stringify([look, opts]); if (cache.has(key)) return cache.get(key);
  const px = bustoPixels(look, opts), cv = document.createElement('canvas'); cv.width = BUSTO_W; cv.height = BUSTO_H;
  const ctx = cv.getContext('2d'), img = ctx.createImageData(BUSTO_W, BUSTO_H);
  px.forEach((c, i) => { if (!c) return; const [r, g, b] = hexToRgb(c); img.data.set([r, g, b, 255], i * 4); });
  ctx.putImageData(img, 0, 0); if (cache.size > 120) cache.clear(); cache.set(key, cv); return cv;
}
