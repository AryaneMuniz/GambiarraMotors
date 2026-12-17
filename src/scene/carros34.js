// Carros em PIXEL ART de três-quartos (frente virada pra esquerda, lateral aparecendo), como a referência da Ary.
// Cada modelo é uma forma 3D simples (lataria, cabine, rodas) "fotografada" por raios, pixel a pixel,
// com 3-4 tons por face, contorno escuro e linhas nas quinas. Formas genéricas: nenhuma marca copiada.
import { Px, sh, mix } from './oficina-pixel.js';

export const SW = 147, SH = 106; // mesmo tamanho do sprite de frente (cabe no canvas 500x360 do carro)
const OX = 73, OY = 80;          // onde cai o centro do carro no chão

// formas: x pra frente, y pra esquerda, z pra cima (unidade = pixel no estacionamento)
const M = {
  sedan: { L: 118, W: 50, zg: 3, R: 8.5, wb: 74, belt: 20, beltR: 22, ws: 16, rf: 2, rr: -26, rb: -40, roof: 37, wc: 20, lamp: 'oval', bump: 'body' },
  hatch: { L: 100, W: 48, zg: 3, R: 8.5, wb: 66, belt: 20, beltR: 21, ws: 16, rf: 4, rr: -32, rb: -45, roof: 37, wc: 20, lamp: 'oval', bump: 'body' },
  van: { L: 120, W: 54, zg: 4, R: 9, wb: 78, belt: 26, beltR: 26, ws: 44, rf: 36, rr: -57, rb: -59, roof: 52, wc: 25, lamp: 'rect', bump: 'dark' },
  pickup: { L: 128, W: 54, zg: 5, R: 10, wb: 82, belt: 25, beltR: 25, ws: 24, rf: 12, rr: -10, rb: -12, roof: 44, wc: 23, lamp: 'rect', bump: 'chrome', bed: true },
  suv: { L: 116, W: 54, zg: 5, R: 10, wb: 74, belt: 27, beltR: 28, ws: 20, rf: 8, rr: -50, rb: -54, roof: 47, wc: 23, lamp: 'rect', bump: 'dark' },
  sport: { L: 120, W: 52, zg: 2, R: 7.5, wb: 76, belt: 17, beltR: 19, ws: 8, rf: -10, rr: -28, rb: -50, roof: 29, wc: 19, lamp: 'oval', bump: 'body' },
  besouro: { L: 100, W: 46, zg: 4, R: 8.5, wb: 64, belt: 18, beltR: 20, ws: 16, rf: 4, rr: -14, rb: -42, roof: 38, wc: 18, lamp: 'round', bump: 'chrome', round: true, fenders: true },
  perua: { L: 108, W: 52, zg: 4, R: 8.5, wb: 66, belt: 26, beltR: 26, ws: 52, rf: 50, rr: -52, rb: -54, roof: 56, wc: 25, lamp: 'round', bump: 'chrome', twoTone: true, split: true },
  quadradinho: { L: 104, W: 50, zg: 3, R: 8.5, wb: 68, belt: 22, beltR: 22, ws: 14, rf: 0, rr: -36, rb: -46, roof: 38, wc: 21, lamp: 'rect', bump: 'dark', boxy: true },
};

function makeShape(m) {
  const hl = m.L / 2, hw = m.W / 2, tw = 6.5;
  const wheels = [m.wb / 2, -m.wb / 2];
  const belt = (x) => {
    let b = m.belt + (m.beltR - m.belt) * (hl - x) / m.L;
    if (m.round && x > 12) b -= (x - 12) * 0.28;          // capô do besouro caindo
    if (!m.boxy && x > hl - 6) b -= (x - (hl - 6)) * 0.9; // nariz arredondado
    if (m.bed && x < m.rb - 2) b = m.belt - 2;               // caçamba da picape
    return b;
  };
  const front = (z) => hl - (m.boxy ? 0 : Math.max(0, z - (belt(hl) - 3)) * 0.6 + Math.max(0, m.zg + 3 - z) * 0.7);
  const rear = (z) => -hl + (m.boxy ? 0 : Math.max(0, z - (m.beltR - 3)) * 0.5 + Math.max(0, m.zg + 3 - z) * 0.6);
  const halfW = (z, x) => hw - (m.boxy ? 0 : Math.max(0, z - (belt(x) - 3)) * 0.7) - (m.round ? Math.max(0, 6 - (z - m.zg)) * 0.3 : 0);
  function inside(x, y, z) {
    if (z < 0) return 0;
    const ay = Math.abs(y);
    // rodas (cilindros no eixo y)
    for (const xw of wheels) { const dx = x - xw, dz = z - m.R; if (ay > hw - tw && ay < hw - 0.3 && dx * dx + dz * dz < m.R * m.R && (y < 0 || z < belt(x) - 2)) return 3; }
    // retrovisor
    if (y < 0 && x > m.ws - 4 && x < m.ws && ay > hw - 1 && ay < hw + 3 && z > belt(m.ws) + 1 && z < belt(m.ws) + 4.5) return 1;
    // para-lamas redondos do besouro
    if (m.fenders) for (const xw of wheels) { const dx = (x - xw) / 15, dz = (z - m.R - 1) / (m.R + 6), dy = (ay - (hw - 6)) / 7; if (dz > -0.2 && dx * dx + dz * dz + dy * dy < 1 && !(ay > hw - tw - 1 && (x - xw) ** 2 + (z - m.R) ** 2 < (m.R + 1.4) ** 2)) return 1; }
    // lataria
    if (z >= m.zg && x <= front(z) && x >= rear(z)) {
      const b = belt(x);
      if (z <= b && ay <= halfW(z, x)) {
        for (const xw of wheels) { const dx = x - xw, dz = z - m.R; if (ay > hw - tw - 2 && dx * dx + dz * dz < (m.R + 1.4) ** 2) return 0; } // caixa de roda
        if (m.bed && x < m.rb - 2 && z > b - 6 && ay < hw - 2 && x > -hl + 2) return 0; // caçamba aberta
        return 1;
      }
    }
    // cabine
    const b0 = belt(Math.max(m.rb, Math.min(m.ws, x)));
    if (z > b0 - 0.5 && z <= m.roof) {
      const t = (z - b0) / Math.max(1, m.roof - b0);
      let xf = m.ws + (m.rf - m.ws) * t, xr = m.rb + (m.rr - m.rb) * t;
      if (m.round) { const k = Math.sqrt(Math.max(0, 1 - t * t * t)); xf = m.rf + (m.ws - m.rf) * k; xr = m.rr + (m.rb - m.rr) * k; }
      const wc = m.wc - t * (m.boxy ? 1.5 : 3);
      if (x <= xf && x >= xr && ay <= wc) return 2;
    }
    return 0;
  }
  return { inside, belt, front, halfW, wheels, hl, hw, tw };
}

// paleta por material
const TIRE = '#1f1a18', RUBBER = '#2b2523', RIM = '#c9cfd1', RIM_D = '#7e8587', GLASS = ['#f6d6a2', '#e7b88a', '#c99474', '#8e6656', '#5d4038'];

export function renderCar34(color = '#5aa0c8', kind = 'sedan', { yaw = -32, pitch = 24 } = {}) {
  const m = M[kind] || M.sedan, S = makeShape(m);
  const a = yaw * Math.PI / 180, p = pitch * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(p), sp = Math.sin(p);
  const P = new Px(SW, SH), depth = new Float32Array(SW * SH).fill(1e9), part = new Uint8Array(SW * SH);
  const box = [[-S.hl - 2, S.hl + 2], [-S.hw - 4, S.hw + 4], [0, m.roof + 2]];
  const light = (() => { const v = [0.6, -0.2, 0.75], n = Math.hypot(...v); return v.map((c) => c / n); })();
  const toCar = (sx, sy, t) => { const xp = -sx, d = -sp * sy + cp * t, z = -cp * sy - sp * t; return [xp * ca + d * sa, -xp * sa + d * ca, z]; };
  for (let py = 0; py < SH; py++) for (let px = 0; px < SW; px++) {
    const sx = px + 0.5 - OX, sy = py + 0.5 - OY;
    let hit = 0, X = 0, Y = 0, Z = 0, tt = 0;
    // só marcha dentro da caixa do carro (raio x caixa)
    const A = toCar(sx, sy, 0), D = [toCar(sx, sy, 1)[0] - A[0], toCar(sx, sy, 1)[1] - A[1], toCar(sx, sy, 1)[2] - A[2]];
    let t0 = -200, t1 = 200;
    for (let k = 0; k < 3; k++) { const lo = box[k][0], hi = box[k][1]; if (Math.abs(D[k]) < 1e-9) { if (A[k] < lo || A[k] > hi) { t0 = 1; t1 = 0; } continue; } let a1 = (lo - A[k]) / D[k], a2 = (hi - A[k]) / D[k]; if (a1 > a2) [a1, a2] = [a2, a1]; t0 = Math.max(t0, a1); t1 = Math.min(t1, a2); }
    for (let t = t0; t <= t1; t += 0.5) { const x = A[0] + D[0] * t, y = A[1] + D[1] * t, z = A[2] + D[2] * t; const k = S.inside(x, y, z); if (k) { hit = k; X = x; Y = y; Z = z; tt = t; break; } }
    if (!hit) continue;
    // normal aproximada pela vizinhança
    const e = 1.2, I = (x, y, z) => (S.inside(x, y, z) ? 1 : 0);
    let nx = I(X - e, Y, Z) - I(X + e, Y, Z), ny = I(X, Y - e, Z) - I(X, Y + e, Z), nz = I(X, Y, Z - e) - I(X, Y, Z + e);
    const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    if (!nx && !ny && !nz) nz = 1;
    const i = py * SW + px; depth[i] = tt; part[i] = hit;
    P.set(px, py, shadeAt(m, S, color, hit, X, Y, Z, nx, ny, nz, light));
  }
  // quinas: onde a profundidade pula, linha escura (pixel mais longe escurece)
  const out = [];
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
    const i = y * SW + x; if (!part[i]) continue;
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const j = (y + dy) * SW + (x + dx); if (x + dx < 0 || y + dy < 0 || x + dx >= SW || y + dy >= SH || !part[j]) continue; if (depth[i] - depth[j] > 3.5 || (part[i] !== part[j] && part[i] !== 2 && depth[i] > depth[j])) { out.push([x, y]); break; } }
  }
  for (const [x, y] of out) P.set(x, y, sh(P.get(x, y), -0.45));
  P.outline(-0.62);
  return P.toCanvas();
}

function tone(c, lv) { return lv > 0.78 ? sh(c, 0.22) : lv > 0.5 ? c : lv > 0.22 ? sh(c, -0.16) : sh(c, -0.32); }

function shadeAt(m, S, color, hit, X, Y, Z, nx, ny, nz, Ld) {
  const lv = Math.max(0, nx * Ld[0] + ny * Ld[1] + nz * Ld[2]);
  const ay = Math.abs(Y), hw = S.hw;
  if (hit === 3) { // roda
    const xw = S.wheels.reduce((b, w) => (Math.abs(X - w) < Math.abs(X - b) ? w : b)), r = Math.hypot(X - xw, Z - m.R) / m.R;
    if (Math.abs(ny) > 0.6 && ay > hw - 1.5) return r < 0.18 ? '#4a4f51' : r < 0.55 ? ((Math.round((Math.atan2(Z - m.R, X - xw) + 3.2) * 2.5) % 2) ? RIM : sh(RIM, -0.12)) : r < 0.66 ? RIM_D : TIRE;
    return (Math.round(X + Z) % 3 === 0) ? '#141110' : RUBBER;
  }
  if (hit === 2) { // cabine: teto pintado, vidros com reflexo, colunas
    const b0 = S.belt(Math.max(m.rb, Math.min(m.ws, X)));
    if (nz > 0.7 && Z > m.roof - 1.6) return tone(m.twoTone ? '#f1ebe0' : color, lv + 0.12);
    const t = (Z - b0) / Math.max(1, m.roof - b0);
    let xf = m.ws + (m.rf - m.ws) * t, xr = m.rb + (m.rr - m.rb) * t;
    if (m.round) { const k = Math.sqrt(Math.max(0, 1 - t * t * t)); xf = m.rf + (m.ws - m.rf) * k; xr = m.rr + (m.rb - m.rr) * k; }
    const side = Math.abs(ny) > 0.55, pillarW = m.boxy ? 2 : 2.6;
    let pillar = Z > m.roof - 2.2 || Z < b0 + 1.4;
    if (side) pillar = pillar || X > xf - pillarW || X < xr + pillarW || Math.abs(X - (xf + xr) / 2) < 1.4;
    else pillar = pillar || ay > m.wc - t * 3 - 2.2 || (m.split && ay < 1.2);
    if (pillar) return tone(m.twoTone ? '#f1ebe0' : color, lv);
    const gi = Math.max(0, Math.min(GLASS.length - 1, Math.floor((1 - t) * GLASS.length)));
    let g = GLASS[gi]; const d = (side ? X - (xf + xr) / 2 : Y * 1.3) + Z * 1.1; if (Math.abs(d - 4) < 1.6 || Math.abs(d - 9) < 0.7) g = mix(g, '#fff3d6', 0.6);
    if (side && t < 0.45 && Math.abs(X - (xf + xr) / 2 + 6) < 5) g = mix(g, '#2b1f1a', 0.5); // banco
    return side ? sh(g, -0.08) : g;
  }
  // lataria
  let c = color;
  if (m.twoTone && Z > m.belt + 10 - ay * 0.35) c = '#f1ebe0';
  const frontF = nx > 0.55, sideF = Math.abs(ny) > 0.55, top = nz > 0.6;
  // para-choque
  if (Z < m.zg + 4.2 && (frontF || (sideF && (X > S.hl - 12 || X < -S.hl + 10)))) {
    if (m.bump === 'chrome') return Z > m.zg + 2.8 ? '#ffffff' : Z > m.zg + 1.5 ? '#b9c0c2' : '#7e8587';
    if (m.bump === 'dark') return Z > m.zg + 3.2 ? '#4a403c' : '#2e2724';
    c = sh(color, -0.12);
  }
  if (frontF) {
    const bz = S.belt(S.hl - 4);
    // placa
    if (ay < 8 && Z > m.zg + 4.5 && Z < m.zg + 9) return Z > m.zg + 7.6 ? '#2b5aa6' : (Math.round(Y) % 3 === 0 && Z < m.zg + 7) ? '#3a3a3a' : '#f7f3ea';
    // faróis
    const lz0 = m.lamp === 'round' && m.fenders ? m.R + 4 : bz - 8.5, lz1 = lz0 + (m.lamp === 'rect' ? 5 : 6);
    const lx0 = hw - (m.lamp === 'rect' ? 15 : 12), lx1 = hw - 3;
    if (m.lamp === 'round') { const cy = (lx0 + lx1) / 2, cz = (lz0 + lz1) / 2 + 1, r = Math.hypot(ay - cy, Z - cz); if (r < 4.4) return r < 1.3 ? '#ffffff' : r < 3.3 ? '#fff0c8' : '#b9c0c2'; }
    else if (ay > lx0 && ay < lx1 && Z > lz0 && Z < lz1) { const ov = m.lamp === 'oval' ? ((ay - (lx0 + lx1) / 2) / ((lx1 - lx0) / 2)) ** 2 + ((Z - (lz0 + lz1) / 2) / ((lz1 - lz0) / 2)) ** 2 < 1 : true; if (ov) return Z > lz1 - 1.6 && ay < lx0 + 4 ? '#ffffff' : '#fff0c8'; }
    if (ay > lx0 && ay < lx1 && Z > lz0 - 2.4 && Z < lz0 - 1) return '#f0a43a'; // pisca
    // grade
    const gw = m.lamp === 'rect' ? hw - 15 : hw - 13;
    if (!m.twoTone && ay < gw && Z > bz - 9 && Z < bz - 3) return (Math.round(Z) % 2) ? '#231a16' : (m.bump === 'chrome' ? '#c9cfd1' : '#4a403c');
    if (m.twoTone && ay < 4 && Math.abs(Z - (m.belt + 4)) < 3.5) return Math.hypot(ay, Z - m.belt - 4) < 2 ? '#3f9b5a' : '#e8ecec'; // emblema genérico
  }
  if (sideF) {
    // frisos de porta, maçaneta, soleira e pisca lateral
    const doors = m.bed ? [m.ws - 2, m.rb + 1] : [m.ws - 2, (m.ws + m.rb) / 2 - 1, m.rb + 1];
    for (const dxs of doors) if (Math.abs(X - dxs) < 0.55 && Z > m.zg + 3 && Z < S.belt(X)) return sh(c, -0.42);
    if (Z < m.zg + 1.6) return sh(c, -0.4);
    if (Math.abs(X - (m.ws - 6)) < 1.6 && Math.abs(Z - (S.belt(X) - 3)) < 0.8) return '#d9dcdc';
    if (Math.abs(X - (S.hl - 9)) < 1.2 && Math.abs(Z - (m.zg + 7)) < 0.9) return '#f0a43a';
  }
  let col = tone(c, lv);
  if (top && Math.abs((X * 0.8 + Y) % 18) < 1.3) col = sh(col, 0.12); // reflexo no capô/teto
  return col;
}

const cache = new Map();
/** Sprite 147x106 do carro de três-quartos (o mesmo tamanho do de frente). */
export function carSprite34(color, kind, opts) {
  const key = color + kind + JSON.stringify(opts || {}); if (cache.has(key)) return cache.get(key);
  const cv = renderCar34(color, kind, opts); if (cache.size > 30) cache.clear(); cache.set(key, cv); return cv;
}
/** Sombra no chão (pixel), alongada no ângulo do carro. */
export function carShadow34(kind = 'sedan') {
  const m = M[kind] || M.sedan, L = new Px(SW, SH);
  L.ellipse(OX - 2, OY + 6, m.L * 0.55, m.W * 0.33, (x, y, dx, dy) => (dx * dx + dy * dy < 0.6 || (x + y) % 2 ? '#1e0e08' : null));
  return L.toCanvas();
}

// ---------- vista de CIMA do cofre do motor (quando abre o capô) ----------
export const EW = 170, EH = 104;
const ecache = new Map();
export function engineTop(color = '#5aa0c8') {
  if (ecache.has(color)) return ecache.get(color);
  const P = new Px(EW, EH);
  // chão da oficina em volta
  for (let y = 0; y < EH; y++) for (let x = 0; x < EW; x++) P.set(x, y, (x * 7 + y * 13) % 19 === 0 ? '#9a7860' : (x + y) % 11 === 0 ? '#b8937a' : '#ab8a70');
  const car = new Px(EW, EH);
  // lataria vista de cima: para-lamas dos lados, frente embaixo, base do para-brisa em cima
  car.poly([[16, 8], [154, 8], [158, 86], [150, 96], [20, 96], [12, 86]], (x, y) => (x < 22 || x > 148 ? sh(color, x < 22 ? 0.12 : -0.2) : color));
  for (let x = 18; x <= 152; x++) { car.set(x, 9, sh(color, 0.3)); }
  // faróis (de cima) e para-choque
  for (const x0 of [22, 128]) { car.rect(x0, 88, x0 + 20, 93, '#b9c0c2'); car.rect(x0 + 1, 89, x0 + 19, 92, '#fff0c8'); car.rect(x0 + 2, 89, x0 + 7, 89, '#ffffff'); }
  for (let y = 96; y <= 100; y++) car.rect(14, y, 156, y, ['#ffffff', '#dfe4e5', '#b4bbbd', '#8a9294', '#6f7678'][y - 96]);
  // cofre do motor (buraco escuro)
  const part = (fn) => { const L = new Px(EW, EH); fn(L); L.outline(-0.6); L.stamp(car); };
  car.rect(26, 22, 144, 86, '#1e1714');
  for (let x = 26; x <= 144; x++) car.set(x, 22, '#120d0b');
  // radiador na frente (grade horizontal)
  part((car) => {
  car.rect(40, 79, 130, 85, '#3a3533'); for (let x = 41; x < 130; x += 2) car.rect(x, 80, x, 84, '#6f7678');
  });
  // motor: bloco, tampa de válvulas vermelha, velas com cabos, tampa do óleo
  part((car) => {
  car.box(56, 34, 110, 70, '#8e9597', { dark: 3 }); for (let y = 38; y <= 68; y += 4) car.rect(57, y, 106, y, '#7a8183');
  car.box(60, 38, 106, 56, '#c7453b', { dark: 3, top: 1 }); car.rect(61, 39, 105, 39, '#e0554a');
  for (let i = 0; i < 4; i++) { const x = 66 + i * 11; car.rect(x, 44, x + 2, 46, '#e8e2d4'); car.line(x + 1, 47, x - 4 + i * 2, 62, '#1b1411'); car.line(x + 2, 47, x - 3 + i * 2, 62, '#2b2523'); }
  car.ellipse(99.5, 50.5, 3, 3, '#f1c43c'); car.set(99, 49, '#ffe08a');
  });
  // filtro de ar redondo
  part((car) => {
  car.ellipse(45, 40, 11, 11, (x, y, dx, dy) => (dx * dx + dy * dy > 0.7 ? '#2b2523' : dx * dx + dy * dy > 0.15 ? '#3d3533' : '#c9cfd1')); car.set(42, 37, '#e8ecec');
  });
  // correia e polias (lado esquerdo)
  part((car) => {
  car.ellipse(36.5, 64.5, 5, 5, (x, y, dx, dy) => (dx * dx + dy * dy < 0.2 ? '#5a6266' : '#9aa1a3')); car.ellipse(45.5, 74.5, 4, 4, (x, y, dx, dy) => (dx * dx + dy * dy < 0.2 ? '#5a6266' : '#9aa1a3'));
  car.line(31, 64, 41, 75, '#120d0b'); car.line(41, 62, 49, 74, '#120d0b');
  });
  // bateria (direita)
  part((car) => {
  car.box(120, 30, 140, 50, '#2d2a28', { dark: 2 }); car.rect(123, 31, 126, 33, '#c7453b'); car.rect(134, 31, 137, 33, '#1b1411'); car.rect(121, 42, 139, 43, '#f1c43c');
  });
  // reservatório de água e fluido de freio
  part((car) => {
  car.box(118, 56, 132, 72, '#e8e2d4', { dark: 1 }); car.rect(119, 64, 131, 71, '#7fc3d8'); car.rect(119, 64, 131, 64, '#a8dcea'); car.ellipse(125, 57.5, 2.5, 2, '#2b5aa6');
  car.ellipse(110, 28, 3, 3, '#f1c43c');
  });
  // vareta do óleo (argola amarela) e mangueiras
  part((car) => {
  car.ellipse(54, 76, 2.5, 2.5, (x, y, dx, dy) => (dx * dx + dy * dy > 0.35 ? '#f1c43c' : null));
  car.line(110, 62, 116, 74, '#120d0b'); car.line(111, 62, 117, 74, '#2b2523'); car.line(56, 30, 70, 26, '#2b2523');
  });
  // capô levantado lá em cima (parte de baixo da tampa, com reforços) e a vareta segurando
  car.poly([[18, 0], [152, 0], [146, 20], [24, 20]], (x, y) => ((x + y) % 9 === 0 ? sh(color, -0.5) : sh(color, -0.38)));
  for (let x = 30; x <= 140; x += 22) car.line(x, 2, x + 2, 18, sh(color, -0.55));
  car.line(140, 22, 132, 4, '#d6dcde');
  car.outline(-0.62);
  car.stamp(P);
  const cv = P.toCanvas(); ecache.set(color, cv); return cv;
}
