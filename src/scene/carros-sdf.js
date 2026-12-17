// Carros em PIXEL ART de três-quartos, v2: formas lisas (SDF) em vez de blocos.
// Cada carro é feito de formas suaves (esferas achatadas, caixas arredondadas) que se fundem;
// a luz vira 5 tons com pontilhado e contorno escuro, no traço da oficina. Formas genéricas, sem marca.
import { Px, sh, mix } from './oficina-pixel.js';

export const CAR_K = 1.5;           // escala real pela régua da sala: fusca ~4 m (≈53 px/m no meio da vaga)
export const SW = 294, SH = 210;    // sprite do carro
export const OX = 147, OY = 156;    // onde cai o centro do carro no chão
export const PARK = 0.88;          // escala de estacionado na cena (1 pixel = 3 unidades)

// ---------- matemática ----------
const len2 = (a, b) => Math.sqrt(a * a + b * b), len3 = (a, b, c) => Math.sqrt(a * a + b * b + c * c);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h); }
function rbox(x, y, z, cx, cy, cz, hx, hy, hz, r) { const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r, qz = Math.abs(z - cz) - hz + r; return len3(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; }
function ell(x, y, z, cx, cy, cz, rx, ry, rz) { const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz, k0 = len3(px, py, pz), k1 = len3(px / rx, py / ry, pz / rz); return k1 === 0 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; }
function plane(x, z, px, pz, nx, nz) { const l = len2(nx, nz); return ((x - px) * nx + (z - pz) * nz) / l; }
function wheelD(x, ay, z, xw, yw, R, hw) { const qx = len2(x - xw, z - R) - (R - 1), qy = Math.abs(ay - yw) - (hw - 1); return Math.min(Math.max(qx, qy), 0) + len2(Math.max(qx, 0), Math.max(qy, 0)) - 1; }

// ---------- modelos ----------
// cada modelo devolve { d, mat } num ponto (x frente, y esquerda, z cima), + infos pra pintar
const MODELS = {};

// FUSQUINHA: tudo redondo, para-lamas separados, faróis em cima dos para-lamas, estribo, cromados
MODELS.besouro = {
  glassZ: [21, 41], trimZ: 21.3, lowZ: 8, R: 11.5, wheels: [40, -40], yw: 23.5, hw: 4.6, box: [70, 32, 46],
  sdf(x, y, z) {
    const ay = Math.abs(y);
    let tub = rbox(x, ay, z, 0, 0, 12, 50, 21, 7.5, 5.5);
    const hood = ell(x, ay, z, 26, 0, 13.5, 35, 19.5, 12.5);
    const lid = ell(x, ay, z, -30, 0, 16, 32, 20.5, 13);
    let cab = ell(x, ay, z, -5, 0, 21, 33.5, 21.5, 21.5); cab = Math.max(cab, 19.5 - z);
    let body = smin(smin(tub, hood, 4), lid, 4); body = smin(body, cab, 3);
    let fF = ell(x, ay, z, 39, 21, 13.5, 19.5, 8.8, 12.8), fR = ell(x, ay, z, -40, 21.5, 14.5, 21.5, 9.8, 13.8);
    const pod = ell(x, ay, z, 52.5, 21, 19.5, 5.2, 5.4, 5.4);
    fF = smin(fF, pod, 2.2);
    body = smin(body, Math.min(fF, fR), 2.5);
    const board = rbox(x, ay, z, 0, 22.5, 6.6, 21, 3.2, 1.3, 1);
    body = Math.min(body, board);
    for (const xw of this.wheels) { const well = len2(x - xw, z - this.R) - (this.R + 1.8); if (ay > 13 && (y < 0 || z < this.R)) body = Math.max(body, -well); }
    body = Math.max(body, 3.4 - z);
    // cromados: para-choques com garras
    let chrome = Math.min(rbox(x, ay, z, 59.5, 0, 7.6, 1.5, 24.5, 1.5, 1.2), rbox(x, ay, z, -60, 0, 8, 1.5, 24.5, 1.5, 1.2));
    chrome = Math.min(chrome, rbox(x, ay, z, 59, 9.5, 9.8, 1.4, 1.2, 4, 1), rbox(x, ay, z, -59.5, 9.5, 10, 1.4, 1.2, 4, 1));
    body = smin(body, rbox(x, ay, z, 54, 0, 7.5, 4, 15, 3.4, 2.5), 3); // saia da frente ligando capô e para-choque
    let tire = 1e9; for (const xw of this.wheels) tire = Math.min(tire, wheelD(x, ay, z, xw, this.yw, this.R, this.hw));
    let d = body, mat = z > 19.5 && cab < 0.6 && hood > 0.4 && lid > 0.4 ? 2 : (pod < 0.6 ? 5 : 1);
    if (chrome < d) { d = chrome; mat = 4; }
    if (tire < d) { d = tire; mat = 3; }
    return [d, mat];
  },
  paint(x, y, z, n, base, light) {
    const ay = Math.abs(y);
    // farol redondo na frente do "pod" do para-lama
    if (this._mat === 5) { const r = len2(ay - 21, z - 19.5); if (x > 54.5 && r < 4.6) return r < 1.4 ? '#ffffff' : r < 3.6 ? '#fff0c8' : '#d6dcde'; return null; }
    // pisca âmbar em cima do para-lama
    if (len3(x - 47, ay - 21, z - 25.2) < 2.2) return '#f0a43a';
    // friso central cromado do capô e emblema
    if (ay < 0.9 && x > 14 && x < 58 && n[2] > 0.3) return '#e4e9ea';
    if (len2(ay, z - 16.5) < 2.4 && x > 58) return '#e4e9ea';
    // placa na frente, embaixo do capô
    if (x > 56 && ay < 7.5 && z > 4.2 && z < 8.6) return z > 7.6 ? '#2b5aa6' : (Math.round(y) % 3 === 0 && z < 7) ? '#3a3a3a' : '#f7f3ea';
    // porta: frisos e maçaneta
    if (ay > 19 && z > 6.5 && z < 22.5 && (Math.abs(x - 12.5) < 0.55 || Math.abs(x + 19.5) < 0.55)) return 'seam';
    if (ay > 19 && Math.abs(x + 15.5) < 1.6 && Math.abs(z - 19.5) < 0.7) return '#e4e9ea';
    // cabine: vidros, colunas, teto
    if (this._mat === 2) {
      if (z < 21.8 || z > 38.6) return null;                                  // lataria embaixo do vidro / teto
      if (x > -1 && n[0] > 0.02 && ay < 15 - (z - 22) * 0.2) return 'glass'; // para-brisa na frente da bolha
      if (n[2] > 0.92) return null;                                                   // teto
      if (z > 22.4 && z < 37.6) { const fx = 19 - (z - 22) * 1.15, rx = -31 + (z - 22) * 1.05; return x < fx && x > rx && Math.abs(x + 8) > 1.4 ? 'glass' : null; }
      return null;
    }
    return null;
  },
};


// ESPORTIVO: cunha baixa, capô liso caindo até o bico, para-lamas com volume, cabine em bolha, aerofolinho
const SPORT = {
  glassZ: [17.5, 31], trimZ: 0, lowZ: 6, R: 10, wheels: [39, -40], yw: 21.5, hw: 5.2, box: [70, 32, 36],
  sdf(x, y, z) {
    const ay = Math.abs(y);
    let tub = rbox(x, ay, z, 0, 0, 10.5, 61, 23.5, 7.5, 5);
    tub = Math.max(tub, plane(x, z, 6, 19, 8, 55));          // capô caindo do para-brisa até o bico
    tub = Math.max(tub, plane(x, z, -30, 19.5, -3, 30));     // tampa traseira quase plana
    const fF = ell(x, ay, z, 39, 20.5, 12, 18, 6.5, 10.5), fR = ell(x, ay, z, -40, 21, 13, 20, 7.5, 11.5);
    let body = smin(tub, Math.min(fF, fR), 3);
    const sy = ay * (1 + Math.max(0, z - 17) * 0.025);
    let cab = rbox(x, sy, z, -14, 0, 23, 26, 17.5, 8, 4);
    cab = Math.max(cab, plane(x, z, 9, 17, 13, 17));      // para-brisa deitado
    cab = Math.max(cab, plane(x, z, -30, 31, -12, 22));   // traseira em rampa
    body = smin(body, cab, 2.5);
    body = smin(body, rbox(x, ay, z, -58.5, 0, 20.2, 2.6, 20, 0.9, 0.8), 1.5); // aerofolinho
    for (const xw of this.wheels) { const well = len2(x - xw, z - this.R) - (this.R + 1.4); if (ay > 13 && (y < 0 || z < this.R)) body = Math.max(body, -well); }
    body = Math.max(body, 2.6 - z);
    let tire = 1e9; if (y < 0 || z < 9) for (const xw of this.wheels) tire = Math.min(tire, wheelD(x, ay, z, xw, this.yw, this.R, this.hw));
    let d = body, mat = cab < 0.5 && z > 17.2 ? 2 : 1;
    if (tire < d) { d = tire; mat = 3; }
    return [d, mat];
  },
  paint(x, y, z, n) {
    const ay = Math.abs(y);
    if (n[0] > 0.35 && x > 54) {
      if (ay < 8 && z > 5.2 && z < 9.6) return z > 8.6 ? '#2b5aa6' : (Math.round(y) % 3 === 0 && z < 8) ? '#3a3a3a' : '#f7f3ea';
      if (ay > 12 && ay < 21 && z > 10 && z < 13.6) return z > 12.4 && ay < 15.5 ? '#ffffff' : '#fff0c8';   // farol fino
      if (ay < 10 && z > 3 && z < 5) return '#231a16';                                                     // entrada de ar
      if (ay > 13 && ay < 20 && z > 7 && z < 8.6) return '#f0a43a';
    }
    if (Math.abs(n[1]) > 0.6 && z > 4 && z < 16 && (Math.abs(x - 14) < 0.55 || Math.abs(x + 22) < 0.55)) return 'seam';
    if (Math.abs(n[1]) > 0.6 && Math.abs(x + 18) < 1.6 && Math.abs(z - 14.5) < 0.7) return '#d9dcdc';
    if (Math.abs(n[1]) > 0.6 && z < 4.4) return 'seam';
    if (this._mat === 2) {
      if (z < 18.4 || z > 29.6) return null;                                   // faixa de lataria embaixo e teto
      if (n[2] > 0.84) return null;
      if (n[0] > 0.3) return ay < 14 - (z - 18) * 0.25 ? 'glass' : null;        // para-brisa
      if (Math.abs(n[1]) > 0.45) { const fx = 6.5 - (z - 18) * 1.15, rx = -36 + (z - 18) * 1.3; return x < fx && x > rx && Math.abs(x + 13) > 1.4 ? 'glass' : null; }
      return null;
    }
    return null;
  },
};

// carros modernos: caixas arredondadas + planos de para-brisa/traseira
function modern(p) {
  return {
    glassZ: [p.belt, p.roof], trimZ: p.trim ? p.belt - 1.2 : 0, lowZ: p.zg + 6, R: p.R, wheels: [p.wb / 2, -p.wb / 2], yw: p.W / 2 - p.hw, hw: p.hw, box: [p.L / 2 + 4, p.W / 2 + 5, Math.max(p.roof, (p.cargo || 0) + 4) + 3],
    sdf(x, y, z) {
      const ay = Math.abs(y), hl = p.L / 2, hwid = p.W / 2;
      let tub = rbox(x, ay, z, 0, 0, (p.zg + p.belt) / 2, hl, hwid, (p.belt - p.zg) / 2, p.r);
      tub = Math.max(tub, plane(x, z, hl - p.nose, p.belt, 0.55, 0.83)); // nariz caído
      if (p.hoodDrop) tub = Math.max(tub, plane(x, z, p.ws, p.belt, p.hoodDrop, hl - p.ws)); // capô caindo suave até o bico
      if (p.spoiler) tub = smin(tub, rbox(x, ay, z, -hl + 4, 0, p.belt + 1.2, 3.2, hwid - 3, 1.2, 1), 2.5);
      tub = Math.max(tub, plane(x, z, -hl + p.tail, p.beltR, -0.5, 0.86));
      if (p.beltR > p.belt) tub = smin(tub, rbox(x, ay, z, -hl / 2, 0, (p.zg + p.beltR) / 2, hl / 2, hwid, (p.beltR - p.zg) / 2, p.r), 3);
      const tz = (z - p.belt), sy = ay * (1 + Math.max(0, tz) * p.tumble);
      let cab = rbox(x, sy, z, (p.ws + p.rb) / 2, 0, (p.belt + p.roof) / 2 - 0.5, (p.ws - p.rb) / 2, p.wc, (p.roof - p.belt) / 2 + 0.5, p.cr);
      cab = Math.max(cab, plane(x, z, p.ws, p.belt, p.roof - p.belt, p.ws - p.rf));
      cab = Math.max(cab, plane(x, z, p.rb, p.belt, -(p.roof - p.belt), p.rr - p.rb));
      let body = smin(tub, cab, 2);
      if (p.cargo) body = smin(body, rbox(x, ay, z, (p.rb - 2 + (-hl)) / 2, 0, (p.belt + p.cargo) / 2, (p.rb - 2 + hl) / 2, hwid - 0.6, (p.cargo - p.belt) / 2 + 4, 2.5), 1.2);
      if (p.bed) body = Math.max(body, -rbox(x, ay, z, (p.rb - hl) / 2 - 1, 0, p.belt + 4, (hl + p.rb) / 2 - 4, hwid - 2.5, 7, 1));
      for (const xw of this.wheels) { const well = len2(x - xw, z - p.R) - (p.R + 1.6); if (ay > hwid - p.hw - 3 && (y < 0 || z < p.R)) body = Math.max(body, -well); }
      body = Math.max(body, p.zg - z);
      // retrovisor (lado de cá)
      if (y < 0) body = Math.min(body, rbox(x, ay, z, p.ws - 2.5, hwid + 1.5, p.belt + 3, 2, 2, 1.6, 1));
      let bump = rbox(x, ay, z, hl - 0.6, 0, p.zg + 2.6, 1.6, hwid - 1.5, 2.2, 1.2);
      bump = Math.min(bump, rbox(x, ay, z, -hl + 0.6, 0, p.zg + 2.6, 1.6, hwid - 1.5, 2.2, 1.2));
      let tire = 1e9; if (y < 0 || z < p.belt - 4) for (const xw of this.wheels) tire = Math.min(tire, wheelD(x, ay, z, xw, this.yw, p.R, p.hw));
      let d = body, mat = cab < 0.6 && z > p.belt - 0.5 ? 2 : 1;
      if (bump < d) { d = bump; mat = p.bump === 'chrome' ? 4 : p.bump === 'dark' ? 6 : 1; }
      if (tire < d) { d = tire; mat = 3; }
      return [d, mat];
    },
    paint(x, y, z, n, base) {
      const ay = Math.abs(y), hl = p.L / 2, hwid = p.W / 2;
      if (p.twoTone && this._mat !== 2 && z > p.belt + 6 - ay * 0.3) return '#f1ebe0';
      if (n[0] > 0.5 && x > hl - p.nose - 3) {
        // placa, faróis, piscas, grade
        if (ay < 8.5 && z > p.zg + 5 && z < p.zg + 10) return z > p.zg + 8.8 ? '#2b5aa6' : (Math.round(y) % 3 === 0 && z < p.zg + 8) ? '#3a3a3a' : '#f7f3ea';
        const lz = p.belt - 6.5, lw = p.lamp === 'round' ? 0 : 6;
        if (p.lamp === 'round') { const r = len2(ay - (hwid - 8.5), z - lz); if (r < 4.6) return r < 1.3 ? '#ffffff' : r < 3.4 ? '#fff0c8' : '#d6dcde'; }
        else if (ay > hwid - 17 && ay < hwid - 3.2 && Math.abs(z - lz) < (p.lamp === 'rect' ? 2.8 : 2.4)) return z > lz + 1 && ay < hwid - 13 ? '#ffffff' : '#fff0c8';
        if (ay > hwid - 15 && ay < hwid - 4 && Math.abs(z - (lz - 4)) < 0.9) return '#f0a43a';
        if (!p.twoTone && ay < hwid - (p.lamp === 'round' ? 15 : 18) && Math.abs(z - lz) < 3.2 + lw * 0) return (Math.round(z) % 2) ? '#231a16' : (p.bump === 'chrome' ? '#c9cfd1' : '#4a403c');
        if (p.twoTone && len2(ay, z - (p.belt + 5)) < 3.4) return len2(ay, z - (p.belt + 5)) < 2 ? '#3f9b5a' : '#e8ecec';
      }
      if (Math.abs(n[1]) > 0.6 && this._mat === 1) {
        const doors = p.bed ? [p.ws - 1.5, p.rb + 1] : [p.ws - 1.5, (p.ws + p.rb) / 2 - 1, p.rb + 1];
        for (const dx of doors) if (Math.abs(x - dx) < 0.55 && z > p.zg + 3 && z < p.belt - 0.5) return 'seam';
        if (Math.abs(x - (p.ws - 7)) < 1.7 && Math.abs(z - (p.belt - 3)) < 0.75) return '#d9dcdc';
        if (z < p.zg + 2.2) return 'seam';
      }
      if (this._mat === 2) {
        if (n[2] > 0.8) return p.twoTone ? '#f1ebe0' : null;
        const t = (z - p.belt) / (p.roof - p.belt);
        if (t < 0.1 || t > 0.9) return p.twoTone ? '#f1ebe0' : null;
        if (n[0] > 0.4) { const lim = p.wc * (1 - t * p.tumble * 12) - 2.4; return ay < lim && !(p.split && ay < 1.2) ? 'glass' : (p.twoTone ? '#f1ebe0' : null); }
        const fx = p.ws + (p.rf - p.ws) * t - 2.6, rx = p.rb + (p.rr - p.rb) * t + 2.6, mid = (fx + rx) / 2;
        if (x < fx && x > rx && Math.abs(x - mid) > 1.3) return 'glass';
        return p.twoTone ? '#f1ebe0' : null;
      }
      return null;
    },
  };
}
const S13 = 1.25; // modelos modernos 25% maiores que o v1
const sc = (o) => { const r = {}; for (const k in o) r[k] = typeof o[k] === 'number' && !['tumble', 'nose', 'tail', 'r', 'cr'].includes(k) ? o[k] * S13 : o[k]; return r; };
MODELS.sedan = modern(sc({ L: 118, W: 48, zg: 3, R: 8.6, hw: 4.6, wb: 72, belt: 20, beltR: 22, ws: 16, rf: 2, rr: -26, rb: -40, roof: 36, wc: 19, tumble: 0.012, nose: 6, tail: 4, r: 4, cr: 3, lamp: 'oval', bump: 'body', trim: true }));
MODELS.hatch = modern(sc({ L: 100, W: 46, zg: 3, R: 8.4, hw: 4.4, wb: 64, belt: 20, beltR: 21, ws: 15, rf: 3, rr: -33, rb: -46, roof: 36, wc: 19, tumble: 0.012, nose: 6, tail: 2, r: 4, cr: 3, lamp: 'oval', bump: 'body' }));
MODELS.van = modern(sc({ L: 116, W: 52, zg: 4, R: 9, hw: 4.8, wb: 76, belt: 25, beltR: 25, ws: 46, rf: 39, rr: -56, rb: -57, roof: 50, wc: 24, tumble: 0.005, nose: 4, tail: 1, r: 4, cr: 4, lamp: 'rect', bump: 'dark' }));
MODELS.pickup = modern(sc({ L: 124, W: 52, zg: 5, R: 9.8, hw: 5, wb: 80, belt: 24, beltR: 24, ws: 23, rf: 12, rr: -10, rb: -13, roof: 42, wc: 22, tumble: 0.008, nose: 5, tail: 1, r: 3, cr: 3, lamp: 'rect', bump: 'chrome', bed: true }));
MODELS.suv = modern(sc({ L: 114, W: 52, zg: 5, R: 9.8, hw: 5, wb: 72, belt: 26, beltR: 27, ws: 19, rf: 8, rr: -50, rb: -54, roof: 45, wc: 22, tumble: 0.008, nose: 5, tail: 2, r: 4, cr: 3, lamp: 'rect', bump: 'dark' }));
MODELS.sport = SPORT;
MODELS.perua = modern(sc({ L: 106, W: 50, zg: 4, R: 8.6, hw: 4.6, wb: 64, belt: 25, beltR: 25, ws: 51, rf: 49, rr: -51, rb: -52, roof: 54, wc: 24, tumble: 0.004, nose: 2, tail: 1, r: 6, cr: 6, lamp: 'round', bump: 'chrome', twoTone: true, split: true, trim: true }));
MODELS.quadradinho = modern(sc({ L: 102, W: 48, zg: 3, R: 8.4, hw: 4.4, wb: 66, belt: 21.5, beltR: 21.5, ws: 13, rf: 0, rr: -35, rb: -45, roof: 37, wc: 20.5, tumble: 0.006, nose: 0.5, tail: 0.5, r: 1.2, cr: 1.5, lamp: 'rect', bump: 'dark' }));
MODELS.bolinha = modern(sc({ L: 94, W: 46, zg: 3, R: 8.2, hw: 4.4, wb: 62, belt: 19.5, beltR: 21, ws: 12, rf: -1, rr: -30, rb: -43, roof: 35, wc: 18.5, tumble: 0.016, nose: 8, tail: 3, r: 6, cr: 6, lamp: 'oval', bump: 'body' }));
MODELS.brasa = modern(sc({ L: 102, W: 48, zg: 3.5, R: 8.4, hw: 4.4, wb: 66, belt: 19, beltR: 19, ws: 15, rf: 3, rr: -44, rb: -48, roof: 37.5, wc: 20.5, tumble: 0.006, nose: 1.5, tail: 1, r: 2, cr: 2.2, lamp: 'rect', bump: 'chrome', trim: true }));
MODELS.furgaozinho = modern(sc({ L: 108, W: 48, zg: 3.5, R: 8.4, hw: 4.4, wb: 70, belt: 20, beltR: 20, ws: 15, rf: 3, rr: -6, rb: -8, roof: 36, wc: 19.5, tumble: 0.01, nose: 6, tail: 1, r: 4, cr: 3, lamp: 'rect', bump: 'dark', cargo: 40 }));
// o fusquinha também cresce um pouco
MODELS.besouro.scale = 1.12;

const TIRE = '#1f1a18', RIM = '#c9cfd1', GLASS = ['#f3cf98', '#dcab80', '#ad7a60', '#7f5848', '#5a3d32', '#432c24'];
const BAYER = [[0, 0.5], [0.75, 0.25]];

export function renderCarSDF(color = '#5aa0c8', kind = 'sedan', { yaw = -42, pitch = 16, scale = CAR_K } = {}) {
  const mdl = MODELS[kind] || MODELS.sedan, k = (mdl.scale || 1) * scale;
  const a = yaw * Math.PI / 180, p = pitch * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(p), sp = Math.sin(p);
  const P = new Px(SW, SH), depth = new Float32Array(SW * SH).fill(1e9), matBuf = new Uint8Array(SW * SH), glassBuf = new Uint8Array(SW * SH);
  const Lv = (() => { const v = [0.62, -0.3, 0.72], l = len3(...v); return v.map((c) => c / l); })();
  const toCar = (sx, sy, t) => { const xp = -sx, d = -sp * sy + cp * t, z = -cp * sy - sp * t; return [(xp * ca + d * sa) / k, (-xp * sa + d * ca) / k, z / k]; };
  const f = (x, y, z) => mdl.sdf(x, y, z);
  const bx = mdl.box;
  const ramp = [-0.42, -0.26, -0.1, 0.08, 0.26].map((v) => sh(color, v));
  const V = (() => { const A = toCar(0, 0, 0), B = toCar(0, 0, 1); return [A[0] - B[0], A[1] - B[1], A[2] - B[2]]; })(); // direção pra câmera
  for (let py = 0; py < SH; py++) for (let px = 0; px < SW; px++) {
    const sx = px + 0.5 - OX, sy = py + 0.5 - OY;
    const A = toCar(sx, sy, 0), B = toCar(sx, sy, 1), D = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
    let t0 = -400, t1 = 400;
    const lo = [-bx[0], -bx[1], 0], hi = [bx[0], bx[1], bx[2]];
    for (let q = 0; q < 3; q++) { if (Math.abs(D[q]) < 1e-9) { if (A[q] < lo[q] || A[q] > hi[q]) { t0 = 1; t1 = 0; } continue; } let u1 = (lo[q] - A[q]) / D[q], u2 = (hi[q] - A[q]) / D[q]; if (u1 > u2) [u1, u2] = [u2, u1]; t0 = Math.max(t0, u1); t1 = Math.min(t1, u2); }
    if (t0 > t1) continue;
    const dl = len3(...D);
    let t = t0, hit = false, x = 0, y = 0, z = 0, mat = 0;
    for (let it = 0; it < 140 && t <= t1; it++) { x = A[0] + D[0] * t; y = A[1] + D[1] * t; z = A[2] + D[2] * t; const r = f(x, y, z); if (r[0] < 0.06) { hit = true; mat = r[1]; break; } t += Math.max(r[0] * 0.9, 0.08) / dl; }
    if (!hit) continue;
    const e = 0.3, n = [f(x + e, y, z)[0] - f(x - e, y, z)[0], f(x, y + e, z)[0] - f(x, y - e, z)[0], f(x, y, z + e)[0] - f(x, y, z - e)[0]]; const nl = len3(...n) || 1; n[0] /= nl; n[1] /= nl; n[2] /= nl;
    const i = py * SW + px; depth[i] = t; matBuf[i] = mat;
    mdl._mat = mat;
    const dif = Math.max(0, n[0] * Lv[0] + n[1] * Lv[1] + n[2] * Lv[2]);
    let v = 0.18 + 0.82 * dif; const dth = (BAYER[py & 1][px & 1] - 0.4) * 0.22;
    let col;
    if (mat === 3) { // roda
      const xw = mdl.wheels.reduce((b, w) => (Math.abs(x - w) < Math.abs(x - b) ? w : b)), r = len2(x - xw, z - mdl.R) / mdl.R;
      const face = Math.abs(n[1]) > 0.55 && Math.abs(Math.abs(y) - mdl.yw) > mdl.hw - 1.6;
      if (face) { const ang = Math.atan2(z - mdl.R, x - xw), spoke = ((ang + 6.2832) % 1.2566) < 0.42;
        col = r < 0.14 ? '#4a5052' : r < 0.2 ? '#c9cfd1' : r < 0.5 ? (spoke ? (v + dth > 0.45 ? '#e4e9ea' : '#a9b0b2') : '#3a3f41') : r < 0.58 ? '#dfe4e5' : r < 0.64 ? '#5a6266' : r > 0.93 ? '#141110' : TIRE; }
      else col = (Math.round(x * 0.8 + z * 0.8) % 3 === 0) ? '#141110' : '#2b2523';
    } else if (mat === 4) { // cromado
      col = n[2] > 0.5 ? '#ffffff' : v + dth > 0.6 ? '#dfe4e5' : v + dth > 0.35 ? '#a9b0b2' : '#6f7678';
    } else if (mat === 6) { col = v + dth > 0.5 ? '#4a403c' : '#2e2724'; }
    else {
      const pc = mdl.paint(x, y, z, n, color, v);
      if (pc === 'glass') {
        // vidro: cor vem do reflexo (céu claro em cima, interior escuro embaixo), 3 tons sólidos + 1 risco de brilho
        const ndv = n[0] * V[0] + n[1] * V[1] + n[2] * V[2], rz = 2 * ndv * n[2] - V[2];
        const side = Math.abs(n[1]) > 0.5;
        let g = rz > 0.5 ? 2 : rz > 0.18 ? 1 : 0; if (side && g > 0) g--;
        col = ['#1f1a24', '#3a3140', '#6f5c62'][g];
        const dd = (side ? x : y * 1.3) + z * 1.2, ph = ((dd % 30) + 30) % 30;
        if (ph > 8 && ph < 10.2) col = g === 2 ? '#f3dcb8' : mix(col, '#e8c8a0', 0.55); else if (ph > 12 && ph < 12.9) col = mix(col, '#e8c8a0', 0.3);
        glassBuf[py * SW + px] = 1;      } else if (pc === 'seam') col = sh(ramp[clamp(Math.floor(v * 5 + dth), 0, 4)], -0.35);
      else if (pc) col = pc;
      else {
        const base = (mdl.paint === undefined) ? color : color;
        const rr = base === color ? ramp : [-0.42, -0.26, -0.1, 0.08, 0.26].map((q) => sh(base, q));
        let lv = Math.floor(v * 5 + dth);
        const sideF = Math.abs(n[1]) > 0.55;
        if (sideF && z < (mdl.lowZ || 9)) lv -= 1;                                   // saia mais escura
        for (const xw of mdl.wheels) { const dw = len2(x - xw, z - mdl.R); if (sideF && dw < mdl.R + 3.2) lv -= 2; } // sombra dentro/perto do para-lama
        col = rr[clamp(lv, 0, 4)];
        if (sideF && mdl.trimZ && Math.abs(z - mdl.trimZ) < 0.55) col = v > 0.5 ? '#eef1f2' : '#b9c0c2';   // friso cromado
        // brilho especular (reflexo do céu) nas partes de cima
        const rz = 2 * n[2] * (n[0] * V[0] + n[1] * V[1] + n[2] * V[2]) - V[2];
        if (n[2] > 0.35 && rz > 0.93) col = mix(col, '#fff6e0', 0.55);
      }
    }
    P.set(px, py, col);
  }
  // quinas internas: onde a profundidade pula ou muda de material
  const edge = [];
  for (let yy = 0; yy < SH; yy++) for (let xx = 0; xx < SW; xx++) {
    const i = yy * SW + xx; if (!matBuf[i]) continue;
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const x2 = xx + dx, y2 = yy + dy; if (x2 < 0 || y2 < 0 || x2 >= SW || y2 >= SH) continue; const j = y2 * SW + x2; if (!matBuf[j]) continue;
      if (depth[i] - depth[j] > 7.5 / k || (matBuf[i] !== matBuf[j] && depth[i] > depth[j] && !(matBuf[i] === 2 || matBuf[j] === 2))) { edge.push([xx, yy]); break; } }
  }
  for (const [xx, yy] of edge) P.set(xx, yy, sh(P.get(xx, yy), -0.45));
  // moldura escura de 1 pixel em volta dos vidros
  const frame = [];
  for (let yy = 0; yy < SH; yy++) for (let xx = 0; xx < SW; xx++) { const i = yy * SW + xx; if (!glassBuf[i]) continue;
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const x2 = xx + dx, y2 = yy + dy; if (x2 < 0 || y2 < 0 || x2 >= SW || y2 >= SH) continue; const j = y2 * SW + x2; if (matBuf[j] && !glassBuf[j]) { frame.push([xx, yy]); break; } } }
  for (const [xx, yy] of frame) P.set(xx, yy, '#2a1d18');
  P.outline(-0.62);
  return P.toCanvas();
}

const cache = new Map();
export function carSpriteSDF(color, kind, opts) {
  const key = color + kind + JSON.stringify(opts || {}); if (cache.has(key)) return cache.get(key);
  const cv = renderCarSDF(color, kind, opts); if (cache.size > 30) cache.clear(); cache.set(key, cv); return cv;
}
export function carShadowSDF(kind = 'sedan') {
  const L = new Px(SW, SH), big = kind === 'van' || kind === 'pickup' || kind === 'suv' || kind === 'perua';
  L.ellipse(OX - 5, OY + 10, (big ? 74 : 68) * CAR_K, (big ? 22 : 20) * CAR_K, (x, y, dx, dy) => (dx * dx + dy * dy < 0.6 || (x + y) % 2 ? '#1e0e08' : null));
  return L.toCanvas();
}
export { MODELS };
