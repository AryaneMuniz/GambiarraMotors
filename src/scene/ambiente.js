// Ambiente da oficina em pintura digital 2D (protótipo para aprovação da Ary).
// Enquadramento: câmera parada na frente (ref "garagem com o carro de frente"),
// traço pintado quente de fim de tarde (ref "morro ilustrado"). Original.
import { makeRng } from '../core/rng.js';
import { pixelSprite } from '../ui/pixel.js';
import { carSprite, carShadow, engineBaySprite } from './carros-pixel.js';
import { engineTop } from './carros34.js';
import { carSpriteSDF, carShadowSDF, SW as CSW, SH as CSH, PARK } from './carros-sdf.js';
import { drawOficinaPixel, swingLayers, lampSprite, glowSprite, slotRect, GW, GH, GH2 } from './oficina-pixel.js';

const W = 1280, H = 720;
const VP = { x: 640, y: 330 };
const BACK = { x0: 330, x1: 950, y0: 150, y1: 520 };
const DOOR = { x0: 480, x1: 800, y0: 250, y1: 520 };

const C = {
  ink: '#3a2418', sky0: '#f6c983', sky1: '#f2a25e', sky2: '#e9875a', sun: '#fff1c9',
  wall: '#e7b98c', wallDark: '#c98f66', brick: '#d9845a', ceil: '#8a5a43', floor: '#b48a6e',
  floorDark: '#8f6a55', peg: '#4f8fa6', shelf: '#7a4b33', verde: '#3f9b5a', amarelo: '#f1c43c',
};

// ---------- pincel ----------
function jitter(hex, rng, amt = 14) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, v + (rng() - 0.5) * amt * 2)) | 0;
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
function poly(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]); ctx.closePath(); }
// preenche com cor base + pinceladas curtas na diagonal (textura de pintura) + contorno solto
function paint(ctx, pts, color, rng, { strokes = 1, line = true, amt = 14, len = 18 } = {}) {
  ctx.save(); poly(ctx, pts); ctx.fillStyle = color; ctx.fill(); ctx.clip();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const n = Math.min(1400, ((x1 - x0) * (y1 - y0)) / 90 * strokes);
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = x0 + rng() * (x1 - x0), y = y0 + rng() * (y1 - y0), l = len * (0.5 + rng());
    ctx.strokeStyle = jitter(color, rng, amt); ctx.globalAlpha = 0.25 + rng() * 0.35; ctx.lineWidth = 2 + rng() * 4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y - l * 0.35); ctx.stroke();
  }
  ctx.restore();
  if (line) outline(ctx, pts, rng);
}
function outline(ctx, pts, rng, w = 2.2, color = C.ink) {
  ctx.save(); ctx.strokeStyle = color; ctx.globalAlpha = 0.85; ctx.lineWidth = w; ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.concat([pts[0]]).forEach(([x, y], i) => { const jx = x + (rng() - 0.5) * 1.6, jy = y + (rng() - 0.5) * 1.6; i ? ctx.lineTo(jx, jy) : ctx.moveTo(jx, jy); });
  ctx.stroke(); ctx.restore();
}
function rect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
function line(ctx, x0, y0, x1, y1, w = 2, color = C.ink, a = 0.85) { ctx.save(); ctx.strokeStyle = color; ctx.globalAlpha = a; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); }

// ---------- camada de fundo (lá fora, pela porta) ----------
function drawOutside(ctx, rng) {
  const { x0, x1, y0, y1 } = DOOR;
  ctx.save(); poly(ctx, rect(x0, y0, x1 - x0, y1 - y0)); ctx.clip();
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, C.sky0); g.addColorStop(0.55, C.sky1); g.addColorStop(1, C.sky2);
  ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  // sol
  const sg = ctx.createRadialGradient(735, 300, 4, 735, 300, 90);
  sg.addColorStop(0, 'rgba(255,245,210,1)'); sg.addColorStop(0.25, 'rgba(255,236,190,.9)'); sg.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.fillStyle = sg; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  // montanha ao fundo
  paint(ctx, [[x0, 420], [540, 360], [585, 330], [640, 372], [700, 400], [x1, 430], [x1, y1], [x0, y1]], '#e8a066', rng, { line: false, amt: 10 });
  // morro de casinhas empilhadas
  const hill = (x) => 470 - 150 * Math.exp(-(((x - 650) / 120) ** 2));
  for (let row = 0; row < 26; row++) {
    for (let x = x0 - 10; x < x1 + 10; x += 9 + rng() * 10) {
      const top = hill(x) + row * 7 + rng() * 6;
      if (top > y1) continue;
      const w = 10 + rng() * 14, h = 9 + rng() * 9;
      const base = ['#c8643c', '#d77a4a', '#b9573a', '#e0915c', '#a94e3a', '#d86f86', '#7b9bb4', '#e7b26a'][Math.floor(rng() * (rng() < 0.85 ? 5 : 8))];
      ctx.fillStyle = jitter(base, rng, 18); ctx.fillRect(x, top, w, h);
      ctx.fillStyle = 'rgba(70,40,30,.55)'; ctx.fillRect(x, top, w, 2); // telhado
      if (rng() < 0.6) { ctx.fillStyle = 'rgba(60,30,25,.7)'; ctx.fillRect(x + 2 + rng() * (w - 5), top + 4, 2.5, 3); }
      if (rng() < 0.08) { ctx.fillStyle = '#f4efe6'; ctx.fillRect(x + 1, top + h - 3, w - 2, 1.5); }
    }
  }
  // névoa quente sobre o morro
  const fog = ctx.createLinearGradient(0, 330, 0, y1);
  fog.addColorStop(0, 'rgba(246,190,120,.35)'); fog.addColorStop(1, 'rgba(246,190,120,0)');
  ctx.fillStyle = fog; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  // rua e calçada
  paint(ctx, [[x0, 488], [x1, 488], [x1, y1], [x0, y1]], '#7d6a63', rng, { line: false, amt: 8 });
  paint(ctx, [[x0, 480], [x1, 480], [x1, 490], [x0, 490]], '#c9a98a', rng, { line: false });
  // postes e fios embolados
  for (const px of [520, 770]) {
    line(ctx, px, 300, px, 482, 4, '#4a2e22', 1);
    line(ctx, px - 14, 312, px + 14, 312, 3, '#4a2e22', 1);
  }
  ctx.save(); ctx.strokeStyle = '#3a2418'; ctx.globalAlpha = 0.8; ctx.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.moveTo(x0, 300 + rng() * 40);
    ctx.bezierCurveTo(520, 330 + rng() * 30, 640, 360 + rng() * 40, 770, 315 + rng() * 15);
    ctx.bezierCurveTo(790, 330 + rng() * 20, 800, 320, x1, 310 + rng() * 40); ctx.stroke();
  }
  // bolo de fio no poste
  for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.ellipse(520 + (rng() - .5) * 10, 330 + (rng() - .5) * 10, 4 + rng() * 9, 3 + rng() * 6, rng() * 3, 0, 7); ctx.stroke(); }
  ctx.restore();
  // mercadinho na esquina (placa sem texto copiado)
  paint(ctx, rect(x0 + 38, 430, 70, 52), '#f0d7b5', rng);
  paint(ctx, rect(x0 + 44, 436, 58, 12), '#f4efe6', rng);
  ctx.fillStyle = C.ink; ctx.font = '700 8px system-ui'; ctx.textAlign = 'center'; ctx.fillText('QUITANDA', x0 + 73, 445);
  paint(ctx, rect(x0 + 52, 455, 40, 27), '#6b4a3a', rng);
  paint(ctx, rect(x0 + 48, 468, 50, 12), '#9fd36b', rng);
  ctx.restore();
}

// ponto na parede esquerda: t = 0 (frente) .. 1 (fundo), v = 0 (teto) .. 1 (chão)
const wallL = (t, v) => { const x = t * BACK.x0, yt = t * BACK.y0, yb = H - t * (H - BACK.y1); return [x, yt + (yb - yt) * v]; };
const wallQuad = (t0, t1, v0, v1) => [wallL(t0, v0), wallL(t1, v0), wallL(t1, v1), wallL(t0, v1)];

// ---------- sala ----------
function drawRoom(ctx, rng, up) {
  // teto
  paint(ctx, [[0, 0], [W, 0], [BACK.x1, BACK.y0], [BACK.x0, BACK.y0]], C.ceil, rng, { amt: 10 });
  // vigas de ferro do teto
  for (let i = 0; i <= 6; i++) {
    const t = i / 6, xb = BACK.x0 + t * (BACK.x1 - BACK.x0), xf = -200 + t * (W + 400);
    line(ctx, xf, 0, xb, BACK.y0, 5, '#4a2e22', 0.9);
  }
  for (const t of [0.35, 0.7]) {
    const y = t * BACK.y0, xl = (BACK.x0 * t), xr = W - (W - BACK.x1) * t;
    line(ctx, xl, y, xr, y, 6, '#4a2e22', 0.9);
  }
  // parede de trás com tijolinho
  paint(ctx, rect(BACK.x0, BACK.y0, BACK.x1 - BACK.x0, BACK.y1 - BACK.y0), up.pintura ? '#f0d2a8' : C.wall, rng);
  bricks(ctx, rng, BACK.x0, BACK.y0, BACK.x1 - BACK.x0, BACK.y1 - BACK.y0, up.pintura ? 0.05 : 0.18);
  // laterais
  paint(ctx, [[0, 0], [BACK.x0, BACK.y0], [BACK.x0, BACK.y1], [0, H]], C.wallDark, rng);
  paint(ctx, [[W, 0], [BACK.x1, BACK.y0], [BACK.x1, BACK.y1], [W, H]], C.wallDark, rng);
  if (up.azulejo) tiles(ctx, rng);
  // chão de cimento
  paint(ctx, [[BACK.x0, BACK.y1], [BACK.x1, BACK.y1], [W, H], [0, H]], up.piso ? '#c3a189' : C.floor, rng, { strokes: 1.3, amt: 10, len: 26 });
  stains(ctx, rng, up.piso);
  // vaga pintada verde-amarelo em perspectiva
  const q = [[520, 545], [760, 545], [905, 700], [375, 700]];
  ctx.save(); ctx.setLineDash([22, 14]); ctx.lineWidth = 7; ctx.strokeStyle = C.amarelo; ctx.globalAlpha = up.piso ? 0.95 : 0.6; poly(ctx, q); ctx.stroke();
  ctx.lineDashOffset = 18; ctx.strokeStyle = C.verde; ctx.stroke(); ctx.restore();
}
function bricks(ctx, rng, x, y, w, h, show) {
  ctx.save(); poly(ctx, rect(x, y, w, h)); ctx.clip();
  for (let r = 0; r * 13 < h; r++) for (let c = -1; c * 30 < w; c++) {
    if (rng() > show + 0.08) continue;
    const bx = x + c * 30 + (r % 2) * 15, by = y + r * 13;
    ctx.fillStyle = jitter(C.brick, rng, 16); ctx.globalAlpha = 0.85; ctx.fillRect(bx + 1, by + 1, 27, 10);
  }
  ctx.restore();
}
function tiles(ctx, rng) {
  const n = 14, m = 6;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const q = wallQuad(i / n, (i + 1) / n, 0.62 + j * 0.38 / m, 0.62 + (j + 1) * 0.38 / m);
    ctx.save(); poly(ctx, q); ctx.fillStyle = (i + j) % 2 ? '#3d6fa8' : '#f1ebe0'; ctx.globalAlpha = 0.92; ctx.fill();
    ctx.globalAlpha = 0.5; ctx.strokeStyle = '#6a5a52'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  }
}
function stains(ctx, rng, clean) {
  ctx.save();
  for (let i = 0; i < (clean ? 6 : 22); i++) {
    const x = 120 + rng() * 1040, y = 540 + rng() * 170;
    ctx.globalAlpha = 0.15 + rng() * 0.2; ctx.fillStyle = '#5a3d2e';
    ctx.beginPath(); ctx.ellipse(x, y, 10 + rng() * 40, 4 + rng() * 12, 0, 0, 7); ctx.fill();
  }
  if (!clean) { ctx.strokeStyle = '#5a3d2e'; ctx.globalAlpha = .5; ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) { let x = 200 + rng() * 880, y = 560 + rng() * 140; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rng() - .5) * 60; y += (rng() - .3) * 20; ctx.lineTo(x, y); } ctx.stroke(); } }
  ctx.restore();
}

// ---------- volume: helpers de forma e luz ----------
// Luz principal vem do janelão (direita) e da porta (fundo): lado esquerdo dos objetos mais escuro.
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))));
  return `#${((1 << 24) | (c(n >> 16) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).slice(1)}`;
}
const toVP = (x, y, d) => [x + (VP.x - x) * d, y + (VP.y - y) * d];
// textura de pincel dentro do caminho atual (chamar com o path já definido)
function brushIn(ctx, rng, x0, y0, w, h, color, n = 1) {
  ctx.save(); ctx.clip(); ctx.lineCap = 'round';
  const k = Math.min(500, (w * h) / 110 * n);
  for (let i = 0; i < k; i++) {
    const x = x0 + rng() * w, y = y0 + rng() * h, l = 6 + rng() * 14;
    ctx.strokeStyle = jitter(color, rng, 12); ctx.globalAlpha = 0.18 + rng() * 0.25; ctx.lineWidth = 1.5 + rng() * 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + l, y - l * 0.3); ctx.stroke();
  }
  ctx.restore();
}
function fillShaded(ctx, rng, pts, color, { dark = -0.28, light = 0.12, dir = 'h', ink = true, brush = 1 } = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const g = dir === 'h' ? ctx.createLinearGradient(x0, 0, x1, 0) : ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, shade(color, dir === 'h' ? dark : light)); g.addColorStop(0.6, color); g.addColorStop(1, shade(color, dir === 'h' ? light : dark));
  ctx.save(); poly(ctx, pts); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  if (brush) { ctx.save(); poly(ctx, pts); brushIn(ctx, rng, x0, y0, x1 - x0, y1 - y0, color, brush); ctx.restore(); }
  if (ink) outline(ctx, pts, rng, 1.8);
}
// caixa com profundidade fugindo pro ponto de fuga (tampo e lateral aparecem conforme a posição)
function box3(ctx, rng, x, y, w, h, d, color, { ink = true } = {}) {
  const b = y + h;
  if (y > VP.y) fillShaded(ctx, rng, [[x, y], [x + w, y], toVP(x + w, y, d), toVP(x, y, d)], shade(color, 0.18), { dir: 'v', ink, brush: 0.6 });
  if (x + w < VP.x) fillShaded(ctx, rng, [[x + w, y], toVP(x + w, y, d), toVP(x + w, b, d), [x + w, b]], shade(color, -0.3), { ink, brush: 0.6 });
  if (x > VP.x) fillShaded(ctx, rng, [[x, y], toVP(x, y, d), toVP(x, b, d), [x, b]], shade(color, -0.3), { ink, brush: 0.6 });
  fillShaded(ctx, rng, rect(x, y, w, h), color, { ink });
}
function contact(ctx, cx, cy, rx, ry, a = 0.45) {
  ctx.save(); const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, rx); g.addColorStop(0, `rgba(45,22,12,${a})`); g.addColorStop(1, 'rgba(45,22,12,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fill(); ctx.restore();
}
// cilindro em pé (lata, balde, tanque, garrafa)
function cyl(ctx, rng, cx, y, w, h, color, { label = null, cap = null } = {}) {
  const rx = w / 2, ry = Math.max(2, w * 0.16 * Math.min(1, Math.abs(y - VP.y) / 200 + 0.3));
  contact(ctx, cx + 4, y + h + 2, rx * 1.3, ry * 1.6);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(cx - rx, y); ctx.lineTo(cx - rx, y + h); ctx.ellipse(cx, y + h, rx, ry, 0, Math.PI, 0, true); ctx.lineTo(cx + rx, y); ctx.closePath();
  const g = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
  g.addColorStop(0, shade(color, -0.45)); g.addColorStop(0.35, shade(color, -0.1)); g.addColorStop(0.7, shade(color, 0.25)); g.addColorStop(0.85, shade(color, 0.05)); g.addColorStop(1, shade(color, -0.25));
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.globalAlpha = .85; ctx.stroke(); ctx.globalAlpha = 1;
  if (label) { ctx.beginPath(); ctx.rect(cx - rx, y + h * 0.32, w, h * 0.36); ctx.clip();
    const lg = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0); lg.addColorStop(0, shade(label, -0.4)); lg.addColorStop(0.7, shade(label, 0.2)); lg.addColorStop(1, shade(label, -0.2));
    ctx.fillStyle = lg; ctx.fillRect(cx - rx, y + h * 0.32, w, h * 0.36); }
  ctx.restore();
  if (y > VP.y - 40) { ctx.save(); ctx.beginPath(); ctx.ellipse(cx, y, rx, ry, 0, 0, 7); ctx.fillStyle = shade(cap || color, 0.2); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore(); }
}
// pneu deitado (pilha) com banda de rodagem
function tireFlat(ctx, rng, cx, y, rx, ry, t) {
  ctx.save();
  ctx.beginPath(); ctx.moveTo(cx - rx, y); ctx.lineTo(cx - rx, y + t); ctx.ellipse(cx, y + t, rx, ry, 0, Math.PI, 0, true); ctx.lineTo(cx + rx, y); ctx.closePath();
  const g = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0); g.addColorStop(0, '#1a1412'); g.addColorStop(0.65, '#4a3d37'); g.addColorStop(1, '#221a17');
  ctx.fillStyle = g; ctx.fill(); ctx.clip();
  ctx.strokeStyle = 'rgba(10,6,5,.7)'; ctx.lineWidth = 2.5;
  for (let a = Math.PI; a <= Math.PI * 2; a += 0.11) { const x = cx + Math.cos(a) * rx * -1; ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x + 4, y + t + ry * Math.abs(Math.sin(a)) - 2); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.ellipse(cx, y, rx, ry, 0, 0, 7);
  const tg = ctx.createRadialGradient(cx, y, rx * 0.3, cx, y, rx); tg.addColorStop(0, '#5a4b44'); tg.addColorStop(0.55, '#3a2f2b'); tg.addColorStop(1, '#2a211e');
  ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = '#120c0a'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, y + 1, rx * 0.45, ry * 0.45, 0, 0, 7); ctx.fillStyle = '#140e0c'; ctx.fill();
  ctx.globalAlpha = .25; ctx.strokeStyle = '#fff1d6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, y, rx * 0.75, ry * 0.75, 0, -0.9, 0.2); ctx.stroke();
  ctx.restore();
}
// ferramentas penduradas
function wrench(ctx, x, y, len, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  const g = ctx.createLinearGradient(-4, 0, 4, 0); g.addColorStop(0, '#8d9496'); g.addColorStop(0.5, '#e8eced'); g.addColorStop(1, '#9aa1a3');
  ctx.fillStyle = g; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.roundRect(-3, 6, 6, len - 12, 3); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 4, 7, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.peg; ctx.fillRect(-3, -4, 6, 7);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, len - 4, 6, 0, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function screwdriver(ctx, x, y, len, handle) {
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createLinearGradient(-5, 0, 5, 0); g.addColorStop(0, shade(handle, -0.4)); g.addColorStop(0.6, shade(handle, 0.25)); g.addColorStop(1, shade(handle, -0.2));
  ctx.fillStyle = g; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.roundRect(-5, 0, 10, len * 0.42, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d6dcde'; ctx.fillRect(-1.5, len * 0.42, 3, len * 0.58); ctx.strokeRect(-1.5, len * 0.42, 3, len * 0.58);
  ctx.restore();
}
function hammer(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createLinearGradient(-3, 0, 3, 0); g.addColorStop(0, '#7a4b2c'); g.addColorStop(.6, '#c48a55'); g.addColorStop(1, '#8a5a36');
  ctx.fillStyle = g; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.roundRect(-3, 0, 6, 48, 2); ctx.fill(); ctx.stroke();
  const m = ctx.createLinearGradient(0, -8, 0, 8); m.addColorStop(0, '#c9cfd1'); m.addColorStop(1, '#5f6668');
  ctx.fillStyle = m; ctx.beginPath(); ctx.roundRect(-14, -6, 28, 11, 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function chain(ctx, x, y0, y1) {
  ctx.save(); ctx.strokeStyle = '#3b2f2a'; ctx.lineWidth = 2.2;
  for (let y = y0, i = 0; y < y1; y += 9, i++) { ctx.beginPath(); if (i % 2) ctx.ellipse(x, y, 2, 5, 0, 0, 7); else ctx.ellipse(x, y, 4.5, 5, 0, 0, 7); ctx.stroke(); }
  ctx.restore();
}

// ---------- coisas na parede e no chão ----------
function drawProps(ctx, rng, up) {
  // correntes penduradas do teto (como na referência)
  chain(ctx, 300, 0, 260); chain(ctx, 1000, 0, 200); chain(ctx, 1012, 0, 150);
  // mural pintado na parede (atrás das prateleiras)
  if (up.mural) {
    const fr = wallQuad(0.18, 0.8, 0.3, 0.58);
    fillShaded(ctx, rng, fr, '#f6c983', { brush: 1.2 });
    ctx.save(); poly(ctx, fr); ctx.clip();
    const [sx, sy] = wallL(0.62, 0.4); ctx.fillStyle = '#fff1c9'; ctx.beginPath(); ctx.ellipse(sx, sy, 22, 26, 0, 0, 7); ctx.fill();
    fillShaded(ctx, rng, [wallL(0.18, 0.5), wallL(0.4, 0.38), wallL(0.6, 0.47), wallL(0.8, 0.42), wallL(0.8, 0.58), wallL(0.18, 0.58)], '#3f9b5a', { ink: false });
    fillShaded(ctx, rng, [wallL(0.18, 0.53), wallL(0.8, 0.5), wallL(0.8, 0.58), wallL(0.18, 0.58)], '#3d6fa8', { ink: false });
    for (let k = 0; k < 5; k++) { const [x, y] = wallL(0.25 + k * 0.1, 0.44 - (k % 2) * 0.03); ctx.fillStyle = ['#d9622b', '#f1c43c', '#d86f86', '#f4efe6', '#c7453b'][k]; ctx.fillRect(x - 6, y - 8, 12, 10); }
    ctx.restore(); outline(ctx, fr, rng, 2.5);
  }
  // porta de enrolar recolhida: rolo metálico + batentes com volume
  ctx.save(); const rg = ctx.createLinearGradient(0, DOOR.y0 - 36, 0, DOOR.y0 - 2); rg.addColorStop(0, '#6c7477'); rg.addColorStop(0.45, '#c9d0d2'); rg.addColorStop(1, '#4d5457');
  ctx.fillStyle = rg; ctx.beginPath(); ctx.roundRect(DOOR.x0 - 16, DOOR.y0 - 36, DOOR.x1 - DOOR.x0 + 32, 32, 14); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
  for (let y = DOOR.y0 - 31; y < DOOR.y0 - 6; y += 5) line(ctx, DOOR.x0 - 10, y, DOOR.x1 + 10, y, 1, '#3c4245', 0.5);
  ctx.restore();
  box3(ctx, rng, DOOR.x0 - 16, DOOR.y0 - 4, 16, DOOR.y1 - DOOR.y0 + 4, 0.03, '#8d6a55');
  box3(ctx, rng, DOOR.x1, DOOR.y0 - 4, 16, DOOR.y1 - DOOR.y0 + 4, 0.03, '#8d6a55');
  // placa pintada à mão, de madeira com parafusos
  const sx = 520, sy = 172;
  box3(ctx, rng, sx, sy, 240, 50, 0.02, up.placa ? '#f4efe6' : '#e2cfae');
  ctx.save(); ctx.translate(640, sy + 34); ctx.rotate(-0.015);
  ctx.font = '900 30px "Trebuchet MS", system-ui'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(58,36,24,.35)'; ctx.fillText('GAMBIARRA', 2, 0);
  ctx.fillStyle = up.placa ? '#d9622b' : '#a35a3a'; ctx.fillText('GAMBIARRA', 0, -2);
  ctx.font = '700 11px system-ui'; ctx.fillStyle = C.ink; ctx.fillText('MOTORS · CONSERTA-SE DE TUDO', 0, 12); ctx.restore();
  for (const [x, y] of [[sx + 8, sy + 8], [sx + 232, sy + 8], [sx + 8, sy + 42], [sx + 232, sy + 42]]) { ctx.fillStyle = '#5d5048'; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill(); }
  // painel perfurado com ferramentas de verdade
  box3(ctx, rng, 345, 248, 122, 120, 0.015, C.peg);
  ctx.save(); ctx.fillStyle = 'rgba(25,45,55,.55)'; for (let y = 256; y < 364; y += 9) for (let x = 352; x < 462; x += 9) { ctx.beginPath(); ctx.arc(x, y, 1.3, 0, 7); ctx.fill(); } ctx.restore();
  wrench(ctx, 360, 262, 58, 0.05); wrench(ctx, 375, 262, 50, -0.04); wrench(ctx, 389, 262, 42, 0.03);
  hammer(ctx, 418, 268); screwdriver(ctx, 440, 262, 56, '#e0b04a'); screwdriver(ctx, 454, 262, 48, '#c7453b');
  ctx.save(); ctx.strokeStyle = '#d27a2a'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(372, 340, 14 - i * 1.5, 16 - i * 1.5, 0, 0, 7); ctx.stroke(); } ctx.restore();
  // bancada: tampo de madeira com volume + gaveteiro vermelho
  box3(ctx, rng, 336, 378, 142, 14, 0.06, '#7a4a2e');
  box3(ctx, rng, 342, 392, 130, 120, 0.05, '#b8433a');
  for (let i = 0; i < 5; i++) { const y = 398 + i * 23; outline(ctx, rect(348, y, 118, 20), rng, 1.4); ctx.save(); ctx.fillStyle = '#d9dcdc'; ctx.beginPath(); ctx.roundRect(390, y + 8, 34, 5, 2); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); }
  contact(ctx, 410, 516, 90, 10, 0.5);
  // rádio de pilha com alça, grade de alto-falante e antena
  box3(ctx, rng, 348, 350, 50, 28, 0.04, up.radio ? '#d9622b' : '#8c5a3c');
  ctx.save(); ctx.fillStyle = '#2b1f19'; ctx.beginPath(); ctx.arc(362, 364, 8, 0, 7); ctx.fill(); ctx.fillStyle = '#6a5a52'; for (let a = 0; a < 6.28; a += 0.8) { ctx.beginPath(); ctx.arc(362 + Math.cos(a) * 4, 364 + Math.sin(a) * 4, 1, 0, 7); ctx.fill(); } ctx.restore();
  ctx.save(); ctx.fillStyle = '#f1d9a8'; ctx.fillRect(376, 356, 17, 7); ctx.strokeStyle = C.ink; ctx.strokeRect(376, 356, 17, 7); ctx.restore();
  line(ctx, 352, 350, 360, 342, 2, '#3a2418'); line(ctx, 360, 342, 386, 342, 2, '#3a2418'); line(ctx, 386, 342, 394, 350, 2, '#3a2418');
  line(ctx, 394, 350, 412, 300, 1.4, '#9aa1a3', 1);
  cyl(ctx, rng, 447, 348, 16, 30, '#c7453b', { cap: '#f4efe6' }); // garrafa térmica
  cyl(ctx, rng, 425, 366, 12, 12, '#f4efe6'); // copinho de café
  // relógio com aro
  ctx.save(); ctx.translate(880, 210);
  ctx.fillStyle = 'rgba(45,22,12,.35)'; ctx.beginPath(); ctx.arc(3, 4, 22, 0, 7); ctx.fill();
  const cg = ctx.createLinearGradient(-22, -22, 22, 22); cg.addColorStop(0, '#5a4a42'); cg.addColorStop(1, '#2a1f1a');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.fill();
  ctx.fillStyle = '#f7f0e2'; ctx.beginPath(); ctx.arc(0, 0, 18, 0, 7); ctx.fill();
  ctx.strokeStyle = C.ink; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; ctx.lineWidth = i % 3 ? 1 : 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); ctx.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); ctx.stroke(); }
  ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -11); ctx.moveTo(0, 0); ctx.lineTo(9, 4); ctx.stroke();
  ctx.restore();
  // calendário de borracharia pendurado num prego, com ponta dobrada
  ctx.save(); ctx.fillStyle = 'rgba(45,22,12,.3)'; ctx.fillRect(835, 266, 70, 90); ctx.restore();
  fillShaded(ctx, rng, [[830, 260], [900, 260], [900, 342], [888, 352], [830, 352]], '#f4efe6', { dark: -0.1, light: 0.05 });
  fillShaded(ctx, rng, [[888, 352], [900, 342], [890, 340]], '#d8ceb9', { brush: 0 });
  fillShaded(ctx, rng, rect(830, 260, 70, 22), '#d9622b', { brush: 0.5 });
  ctx.fillStyle = '#f4efe6'; ctx.font = '800 9px system-ui'; ctx.textAlign = 'center'; ctx.fillText('DEZEMBRO', 865, 275);
  ctx.save(); ctx.strokeStyle = 'rgba(58,36,24,.4)'; ctx.lineWidth = 1; for (let x = 840; x < 896; x += 10) { ctx.beginPath(); ctx.moveTo(x, 288); ctx.lineTo(x, 344); ctx.stroke(); } for (let y = 290; y < 346; y += 10) { ctx.beginPath(); ctx.moveTo(834, y); ctx.lineTo(896, y); ctx.stroke(); } ctx.restore();
  ctx.fillStyle = '#5d5048'; ctx.beginPath(); ctx.arc(865, 256, 2.5, 0, 7); ctx.fill();
  // extintor na parede direita
  cyl(ctx, rng, 985, 395, 22, 62, '#c7453b', { label: '#f4efe6' });
  line(ctx, 985, 392, 985, 382, 4, '#2b1f19'); line(ctx, 985, 384, 998, 380, 3, '#2b1f19');
  // compressor (melhoria): tanque com manômetro e mangueira
  if (up.compressor) {
    cyl(ctx, rng, 850, 390, 52, 118, '#4f8fa6');
    ctx.save(); ctx.fillStyle = '#f4efe6'; ctx.beginPath(); ctx.arc(850, 412, 9, 0, 7); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke(); line(ctx, 850, 412, 855, 406, 1.5); ctx.restore();
    ctx.save(); ctx.strokeStyle = '#d4b23a'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(880, 470, 12 - i * 2, 15 - i * 2, 0, 0, 7); ctx.stroke(); } ctx.restore();
  }
  // janelão com caixilho de ferro com espessura e peitoril
  const win = [[1040, 110], [1230, 40], [1230, 470], [1040, 470]];
  ctx.save(); poly(ctx, win); const wg = ctx.createLinearGradient(1040, 0, 1230, 0); wg.addColorStop(0, '#ffe6b8'); wg.addColorStop(1, '#fff6dc'); ctx.fillStyle = wg; ctx.fill(); ctx.restore();
  for (let i = 1; i < 5; i++) { const t = i / 5; line(ctx, 1040 + t * 190, 110 - t * 70, 1040 + t * 190, 470, 6, '#3d2a20', 1); line(ctx, 1043 + t * 190, 110 - t * 70, 1043 + t * 190, 470, 1.5, '#7a5a48', 1); }
  for (let i = 1; i < 6; i++) { const t = i / 6; line(ctx, 1040, 110 + t * 360, 1230, 40 + t * 430, 5, '#3d2a20', 1); }
  outline(ctx, win, rng, 7, '#3d2a20');
  fillShaded(ctx, rng, [[1032, 470], [1240, 470], [1250, 486], [1024, 486]], '#c9b49a', { dir: 'v' });
  cyl(ctx, rng, 1090, 452, 10, 18, '#3f9b5a'); cyl(ctx, rng, 1180, 450, 12, 20, '#c7453b', { label: '#f4efe6' });
  // prateleiras presas na parede esquerda, em perspectiva (acima do olho: aparece a parte de baixo da tábua)
  const depthScale = (t) => 1 - t * (1 - (BACK.x1 - BACK.x0) / W);
  for (const v of [0.34, 0.52]) {
    const t0 = 0.12, t1 = 0.7, out = 46;
    const A = wallL(t0, v), B = wallL(t1, v);
    const A2 = [A[0] + out * depthScale(t0), A[1]], B2 = [B[0] + out * depthScale(t1), B[1]];
    const th0 = 9 * depthScale(t0), th1 = 9 * depthScale(t1);
    // mãos-francesas (triângulos de ferro sob a tábua, presos na parede)
    for (const t of [0.2, 0.6]) { const P = wallL(t, v), sc = depthScale(t); line(ctx, P[0] + 2, P[1] + th0, P[0] + 2, P[1] + 34 * sc, 3, '#3a2418', 1); line(ctx, P[0] + 2, P[1] + 34 * sc, P[0] + out * sc * 0.8, P[1] + th0, 3, '#3a2418', 1); }
    // parte de baixo da tábua (escura) + frente da tábua
    fillShaded(ctx, rng, [A, B, [B[0], B[1] + th1], [A[0], A[1] + th0]], '#5a3622', { brush: 0.3 });
    fillShaded(ctx, rng, [A, B, B2, A2], '#4e2f1d', { dir: 'v', brush: 0.3 });
    fillShaded(ctx, rng, [A2, B2, [B2[0], B2[1] + th1], [A2[0], A2[1] + th0]], '#8a5a3c', { dir: 'v', brush: 0.4 });
    // latas e galões em cima (de trás pra frente, a base encostada na borda da tábua)
    const items = [['#3f9b5a', 18, 30, '#f1c43c'], ['#d9622b', 22, 34, '#f4efe6'], ['#f1c43c', 16, 26, '#3a2418'], ['#4f8fa6', 24, 36, '#f4efe6'], ['#c7453b', 18, 28, '#f1c43c'], ['#e9d9bd', 20, 32, '#3f9b5a']];
    for (let i = items.length - 1; i >= 0; i--) {
      const [c, w, h, l] = items[i]; const t = t0 + 0.05 + i * 0.09, P = wallL(t, v), sc = depthScale(t);
      cyl(ctx, rng, P[0] + out * sc * 0.55, P[1] - h * sc - 1, w * sc, h * sc, c, { label: l });
    }
  }
  // pilha de pneus no canto da frente
  const nT = up.estoque ? 6 : 3;
  contact(ctx, 130, 668, 95, 22, 0.55);
  for (let i = 0; i < nT; i++) tireFlat(ctx, rng, 120, 630 - i * 24, 64, 20, 22);
  // banquinho de bar (frente, canto direito) como na referência
  contact(ctx, 1140, 708, 70, 12, 0.5);
  for (const [x0, x1] of [[1100, 1088], [1180, 1192], [1125, 1120], [1158, 1164]]) line(ctx, x0, 640, x1, 710, 5, '#3b2f2a', 1);
  line(ctx, 1095, 685, 1186, 685, 3, '#3b2f2a', 1);
  cyl(ctx, rng, 1140, 628, 104, 16, '#5c4a42');
  // balde azul com alça e galão de óleo
  cyl(ctx, rng, 1050, 600, 44, 46, '#4f8fa6');
  ctx.save(); ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(1050, 600, 20, 16, 0, Math.PI, 0); ctx.stroke(); ctx.restore();
  box3(ctx, rng, 960, 548, 30, 38, 0.05, '#c7453b');
  cyl(ctx, rng, 982, 542, 8, 8, '#f1c43c');
  // melhorias
  if (up.plantas) {
    cyl(ctx, rng, 270, 472, 32, 34, '#d9622b', { label: '#f1c43c' });
    ctx.save(); for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.28; ctx.strokeStyle = i % 2 ? '#2f7d45' : '#4fae62'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(270, 474); ctx.quadraticCurveTo(270 + Math.cos(a) * 20, 450, 270 + Math.cos(a) * 34, 474 + Math.sin(a) * 50); ctx.stroke(); } ctx.restore();
  }
  if (up.geladeira) {
    box3(ctx, rng, 905, 358, 42, 152, 0.05, '#f4efe6');
    line(ctx, 908, 410, 944, 410, 1.5); line(ctx, 912, 375, 912, 400, 3, '#9aa1a3', 1);
    ['#f1c43c', '#3f9b5a', '#d86f86', '#4f8fa6'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(922 + (i % 2) * 14, 425 + i * 14, 4, 0, 7); ctx.fill(); });
    contact(ctx, 928, 512, 40, 7, 0.5);
  }
  if (up.sofa) {
    const sc = '#3f9b5a';
    contact(ctx, 1115, 712, 130, 16, 0.55);
    const r = (x, y, w, h, c, rad = 14) => { ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, rad); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, shade(c, 0.18)); g.addColorStop(1, shade(c, -0.3)); ctx.fillStyle = g; ctx.fill(); ctx.save(); ctx.clip(); brushIn(ctx, rng, x, y, w, h, c, 0.6); ctx.restore(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); };
    r(1010, 585, 230, 70, shade(sc, -0.12), 18);          // encosto
    r(1015, 640, 220, 45, sc, 12);                         // assento
    r(1030, 636, 100, 22, shade(sc, 0.1), 10); r(1128, 636, 100, 22, shade(sc, 0.1), 10); // almofadas
    r(995, 615, 34, 90, shade(sc, -0.05), 14); r(1222, 615, 34, 90, shade(sc, -0.05), 14); // braços
    r(1150, 600, 44, 34, '#f1c43c', 10);                   // almofadinha amarela
    line(ctx, 1015, 705, 1012, 716, 5, '#3b2f2a', 1); line(ctx, 1240, 705, 1243, 716, 5, '#3b2f2a', 1);
  }
}

// ---------- carro de frente (com volume) ----------
const BODY = {
  sedan: { w: 1, roof: 0.62, h: 1, rw: 0.8 }, hatch: { w: 0.92, roof: 0.68, h: 1, rw: 0.82 },
  van: { w: 1.02, roof: 0.95, h: 1.3, rw: 0.93 }, pickup: { w: 1.05, roof: 0.62, h: 1.08, rw: 0.78 },
  suv: { w: 1.05, roof: 0.75, h: 1.15, rw: 0.88 }, sport: { w: 1.06, roof: 0.45, h: 0.82, rw: 0.7 },
};
function drawCarFront(ctx, rng, color, kind = 'sedan', plate = 'GMB1A23') {
  if (CLASSIC[kind]) return drawClassic(ctx, rng, color, kind, plate);
  const b = BODY[kind] || BODY.sedan;
  const cw = 360 * b.w, ch = 120 * b.h, cx = 250, base = 332;
  const top = base - ch, roofH = 118 * b.roof, L = cx - cw / 2, R = cx + cw / 2;
  // sombra no chão + oclusão
  ctx.save(); const sg = ctx.createRadialGradient(cx, base, 10, cx, base, cw * 0.7); sg.addColorStop(0, 'rgba(30,14,8,.65)'); sg.addColorStop(1, 'rgba(30,14,8,0)');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(cx, base + 4, cw * 0.68, 30, 0, 0, 7); ctx.fill(); ctx.restore();
  // pneus com banda de rodagem
  for (const s of [-1, 1]) {
    const tx = cx + s * cw * 0.39;
    ctx.save(); ctx.beginPath(); ctx.roundRect(tx - 27, base - 46, 54, 50, 10);
    const tg = ctx.createLinearGradient(tx - 27, 0, tx + 27, 0); tg.addColorStop(0, '#16100e'); tg.addColorStop(0.6, '#3d322d'); tg.addColorStop(1, '#1b1411');
    ctx.fillStyle = tg; ctx.fill(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 2; for (let y = base - 40; y < base + 4; y += 6) { ctx.beginPath(); ctx.moveTo(tx - 27, y); ctx.lineTo(tx + 27, y + 2); ctx.stroke(); } ctx.restore();
  }
  // cabine: colunas, teto curvo e para-brisa refletindo o céu
  const cl = cx - cw * 0.5 * b.rw, cr = cx + cw * 0.5 * b.rw, tl = cx - cw * 0.35 * b.rw, tr = cx + cw * 0.35 * b.rw, ty = top - roofH;
  ctx.save(); ctx.beginPath(); ctx.moveTo(cl, top + 4); ctx.lineTo(tl, ty + 8); ctx.quadraticCurveTo(cx, ty - 8, tr, ty + 8); ctx.lineTo(cr, top + 4); ctx.closePath();
  const cg = ctx.createLinearGradient(0, ty, 0, top); cg.addColorStop(0, shade(color, 0.15)); cg.addColorStop(1, shade(color, -0.2)); ctx.fillStyle = cg; ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2; ctx.stroke(); ctx.restore();
  const gl = [[cl + 14, top], [tl + 9, ty + 14], [tr - 9, ty + 14], [cr - 14, top]];
  ctx.save(); ctx.beginPath(); ctx.moveTo(gl[0][0], gl[0][1]); ctx.lineTo(gl[1][0], gl[1][1]); ctx.quadraticCurveTo(cx, ty + 2, gl[2][0], gl[2][1]); ctx.lineTo(gl[3][0], gl[3][1]); ctx.closePath();
  const gg = ctx.createLinearGradient(0, ty, 0, top); gg.addColorStop(0, '#f8d39a'); gg.addColorStop(0.5, '#d39a78'); gg.addColorStop(1, '#5d4038'); ctx.fillStyle = gg; ctx.fill(); ctx.clip();
  ctx.globalAlpha = .45; ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.moveTo(cx - 70, ty); ctx.lineTo(cx - 40, ty); ctx.lineTo(cx - 100, top); ctx.lineTo(cx - 135, top); ctx.fill();
  ctx.globalAlpha = .25; ctx.beginPath(); ctx.moveTo(cx - 20, ty); ctx.lineTo(cx - 8, ty); ctx.lineTo(cx - 60, top); ctx.lineTo(cx - 72, top); ctx.fill();
  ctx.globalAlpha = .55; ctx.fillStyle = '#2b1f1a'; ctx.beginPath(); ctx.ellipse(cx - 45, top - 6, 26, 22, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx + 45, top - 6, 26, 22, 0, Math.PI, 0); ctx.fill(); // bancos/silhueta
  ctx.restore();
  ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  // palhetas
  line(ctx, cx - 70, top - 2, cx - 12, top - 14, 3, '#1f1612', 1); line(ctx, cx + 10, top - 2, cx + 68, top - 14, 3, '#1f1612', 1);
  // retrovisores
  for (const s of [-1, 1]) { const mx = s < 0 ? cl - 22 : cr; ctx.save(); ctx.beginPath(); ctx.roundRect(mx, top - 22, 24, 15, 5); const mg = ctx.createLinearGradient(mx, 0, mx + 24, 0); mg.addColorStop(0, shade(color, -0.35)); mg.addColorStop(1, shade(color, 0.1)); ctx.fillStyle = mg; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore(); }
  // carroceria: para-lamas arredondados e capô com vinco
  ctx.save(); ctx.beginPath();
  ctx.moveTo(L, base - 22); ctx.lineTo(L, top + 26); ctx.quadraticCurveTo(L + 2, top + 4, L + 28, top + 2);
  ctx.quadraticCurveTo(cx, top - 6, R - 28, top + 2); ctx.quadraticCurveTo(R - 2, top + 4, R, top + 26); ctx.lineTo(R, base - 22); ctx.closePath();
  const bg = ctx.createLinearGradient(0, top, 0, base); bg.addColorStop(0, shade(color, 0.28)); bg.addColorStop(0.25, shade(color, 0.05)); bg.addColorStop(0.75, color); bg.addColorStop(1, shade(color, -0.4));
  ctx.fillStyle = bg; ctx.fill();
  const hg = ctx.createLinearGradient(L, 0, R, 0); hg.addColorStop(0, 'rgba(40,20,10,.35)'); hg.addColorStop(0.2, 'rgba(40,20,10,0)'); hg.addColorStop(0.8, 'rgba(255,240,210,0)'); hg.addColorStop(1, 'rgba(255,240,210,.18)');
  ctx.fillStyle = hg; ctx.fill();
  ctx.save(); ctx.clip(); brushIn(ctx, rng, L, top, cw, ch, color, 0.8); ctx.restore();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 2.4; ctx.stroke(); ctx.restore();
  // vincos do capô e reflexo
  ctx.save(); ctx.strokeStyle = shade(color, -0.35); ctx.lineWidth = 1.6; ctx.globalAlpha = .8;
  ctx.beginPath(); ctx.moveTo(cx - cw * 0.22, top + 4); ctx.quadraticCurveTo(cx - cw * 0.2, top + 20, cx - cw * 0.17, top + ch * 0.2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + cw * 0.22, top + 4); ctx.quadraticCurveTo(cx + cw * 0.2, top + 20, cx + cw * 0.17, top + ch * 0.2); ctx.stroke();
  ctx.globalAlpha = .4; ctx.strokeStyle = '#fff5df'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(L + 30, top + 9); ctx.quadraticCurveTo(cx, top + 1, R - 60, top + 8); ctx.stroke();
  ctx.restore();
  // faróis com aro cromado e refletor
  for (const s of [-1, 1]) {
    const hx = cx + s * cw * 0.34, hy = top + ch * 0.36;
    ctx.save(); ctx.fillStyle = 'rgba(30,14,8,.35)'; ctx.beginPath(); ctx.ellipse(hx + 2, hy + 3, 29, 23, 0, 0, 7); ctx.fill();
    const rimg = ctx.createLinearGradient(hx - 28, hy - 22, hx + 28, hy + 22); rimg.addColorStop(0, '#f4f6f6'); rimg.addColorStop(0.5, '#8e9597'); rimg.addColorStop(1, '#e3e7e8');
    ctx.fillStyle = rimg; ctx.beginPath(); ctx.ellipse(hx, hy, 28, 22, 0, 0, 7); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
    const lg = ctx.createRadialGradient(hx - 5, hy - 5, 2, hx, hy, 22); lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.5, '#fff0c8'); lg.addColorStop(1, '#c9b08a');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(hx, hy, 22, 17, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,60,.4)'; ctx.lineWidth = 1; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(hx + k * 7, hy - 15); ctx.lineTo(hx + k * 7, hy + 15); ctx.stroke(); }
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(hx - 8, hy - 7, 5, 0, 7); ctx.fill();
    // pisca âmbar
    ctx.fillStyle = '#f0a43a'; ctx.beginPath(); ctx.roundRect(hx - 12, hy + 26, 24, 8, 3); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
  }
  // grade com frisos cromados e emblema
  ctx.save(); const gx = cx - cw * 0.17, gy = top + ch * 0.2, gw = cw * 0.34, gh = ch * 0.32;
  ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 8); ctx.fillStyle = '#231a16'; ctx.fill(); ctx.strokeStyle = '#c9cfd1'; ctx.lineWidth = 3; ctx.stroke(); ctx.clip();
  for (let i = 1; i < 5; i++) { const y = gy + i * gh / 5; const fg = ctx.createLinearGradient(0, y - 2, 0, y + 2); fg.addColorStop(0, '#f2f4f4'); fg.addColorStop(1, '#6f7678'); ctx.fillStyle = fg; ctx.fillRect(gx, y - 1.5, gw, 3); }
  ctx.restore();
  ctx.save(); ctx.fillStyle = '#e8ecec'; ctx.beginPath(); ctx.arc(cx, gy + gh / 2, 9, 0, 7); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#3f9b5a'; ctx.font = '900 10px system-ui'; ctx.textAlign = 'center'; ctx.fillText('G', cx, gy + gh / 2 + 4); ctx.restore();
  // para-choque cromado com borracha
  ctx.save(); ctx.beginPath(); ctx.roundRect(L - 10, base - 42, cw + 20, 22, 8);
  const pg = ctx.createLinearGradient(0, base - 42, 0, base - 20); pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.35, '#c4cacc'); pg.addColorStop(0.7, '#7c8385'); pg.addColorStop(1, '#d9dddd');
  ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#2a201c'; ctx.fillRect(L - 6, base - 33, cw + 12, 4);
  ctx.restore();
  // placa Mercosul com sombra
  ctx.save(); ctx.fillStyle = 'rgba(30,14,8,.4)'; ctx.fillRect(cx - 48, base - 64, 100, 26);
  ctx.fillStyle = '#f7f3ea'; ctx.fillRect(cx - 50, base - 67, 100, 26); ctx.fillStyle = '#2b5aa6'; ctx.fillRect(cx - 50, base - 67, 100, 7);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.strokeRect(cx - 50, base - 67, 100, 26);
  ctx.fillStyle = '#f7f3ea'; ctx.font = '700 5px system-ui'; ctx.textAlign = 'center'; ctx.fillText('BRASIL', cx, base - 62);
  ctx.fillStyle = C.ink; ctx.font = '800 15px monospace'; ctx.fillText(plate, cx, base - 46);
  ctx.restore();
}

// ---------- clássicos brasileiros de frente (formas genéricas, sem marca) ----------
const CLASSIC = { besouro: 1, perua: 1, quadradinho: 1 };
function roundPath(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function vgrad(ctx, y0, y1, c, a = 0.25, b = -0.35) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, shade(c, a)); g.addColorStop(0.55, c); g.addColorStop(1, shade(c, b)); return g; }
function inkStroke(ctx, w = 2.2) { ctx.strokeStyle = C.ink; ctx.lineWidth = w; ctx.stroke(); }
function glassFill(ctx, y0, y1) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#f8d39a'); g.addColorStop(0.5, '#d39a78'); g.addColorStop(1, '#5d4038'); return g; }
function roundLamp(ctx, x, y, r) {
  ctx.save(); const rim = ctx.createLinearGradient(x - r, y - r, x + r, y + r); rim.addColorStop(0, '#f4f6f6'); rim.addColorStop(.5, '#8e9597'); rim.addColorStop(1, '#e3e7e8');
  ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); inkStroke(ctx, 2);
  const lg = ctx.createRadialGradient(x - r * .25, y - r * .25, 1, x, y, r * .8); lg.addColorStop(0, '#fff'); lg.addColorStop(.5, '#fff0c8'); lg.addColorStop(1, '#c9b08a');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x, y, r * .78, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - r * .3, y - r * .3, r * .2, 0, 7); ctx.fill(); ctx.restore();
}
function chromeBar(ctx, x, y, w, h, r = 6) { ctx.save(); roundPath(ctx, x, y, w, h, r); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#c4cacc'); g.addColorStop(.7, '#7c8385'); g.addColorStop(1, '#d9dddd'); ctx.fillStyle = g; ctx.fill(); inkStroke(ctx, 1.8); ctx.restore(); }
function tireFront(ctx, x, base, w = 50, h = 48) { ctx.save(); roundPath(ctx, x - w / 2, base - h + 4, w, h, 10); const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#16100e'); g.addColorStop(.6, '#3d322d'); g.addColorStop(1, '#1b1411'); ctx.fillStyle = g; ctx.fill(); ctx.clip(); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 2; for (let y = base - h; y < base + 4; y += 6) { ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y + 2); ctx.stroke(); } ctx.restore(); }
function plateAt(ctx, cx, y, plate) { ctx.save(); ctx.fillStyle = 'rgba(30,14,8,.4)'; ctx.fillRect(cx - 48, y + 3, 100, 26); ctx.fillStyle = '#f7f3ea'; ctx.fillRect(cx - 50, y, 100, 26); ctx.fillStyle = '#2b5aa6'; ctx.fillRect(cx - 50, y, 100, 7); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.strokeRect(cx - 50, y, 100, 26); ctx.fillStyle = '#f7f3ea'; ctx.font = '700 5px system-ui'; ctx.textAlign = 'center'; ctx.fillText('BRASIL', cx, y + 5.5); ctx.fillStyle = C.ink; ctx.font = '800 15px monospace'; ctx.fillText(plate, cx, y + 21); ctx.restore(); }
function floorShadow(ctx, cx, base, w) { ctx.save(); const g = ctx.createRadialGradient(cx, base, 10, cx, base, w * .7); g.addColorStop(0, 'rgba(30,14,8,.65)'); g.addColorStop(1, 'rgba(30,14,8,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, base + 4, w * .68, 30, 0, 0, 7); ctx.fill(); ctx.restore(); }

function drawClassic(ctx, rng, color, kind, plate) {
  const cx = 250, base = 334;
  if (kind === 'besouro') {
    floorShadow(ctx, cx, base, 300);
    tireFront(ctx, cx - 112, base, 46, 52); tireFront(ctx, cx + 112, base, 46, 52);
    // cabine em cúpula
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 118, 230); ctx.bezierCurveTo(cx - 112, 120, cx + 112, 120, cx + 118, 230); ctx.closePath(); ctx.fillStyle = vgrad(ctx, 130, 230, color, .3, -.2); ctx.fill(); inkStroke(ctx); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 96, 226); ctx.bezierCurveTo(cx - 90, 146, cx + 90, 146, cx + 96, 226); ctx.closePath(); ctx.fillStyle = glassFill(ctx, 150, 226); ctx.fill(); ctx.clip();
    ctx.globalAlpha = .45; ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.moveTo(cx - 50, 150); ctx.lineTo(cx - 28, 150); ctx.lineTo(cx - 70, 226); ctx.lineTo(cx - 92, 226); ctx.fill();
    ctx.globalAlpha = .5; ctx.fillStyle = '#2b1f1a'; ctx.beginPath(); ctx.ellipse(cx - 40, 222, 24, 22, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx + 40, 222, 24, 22, 0, Math.PI, 0); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 96, 226); ctx.bezierCurveTo(cx - 90, 146, cx + 90, 146, cx + 96, 226); inkStroke(ctx, 2); ctx.restore();
    line(ctx, cx - 60, 224, cx - 8, 212, 3, '#1f1612', 1); line(ctx, cx + 8, 224, cx + 60, 212, 3, '#1f1612', 1);
    // para-lamas redondos (com faróis em cima)
    for (const s of [-1, 1]) {
      const fx = cx + s * 112;
      ctx.save(); ctx.beginPath(); ctx.moveTo(fx - 50, 312); ctx.bezierCurveTo(fx - 54, 220, fx + 54, 220, fx + 50, 312); ctx.closePath(); ctx.fillStyle = vgrad(ctx, 230, 312, color, .3, -.4); ctx.fill(); inkStroke(ctx); ctx.restore();
      roundLamp(ctx, fx, 258, 22);
    }
    // capô estreito arredondado com friso cromado
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx - 72, 316); ctx.lineTo(cx - 80, 240); ctx.bezierCurveTo(cx - 60, 222, cx + 60, 222, cx + 80, 240); ctx.lineTo(cx + 72, 316); ctx.closePath();
    ctx.fillStyle = vgrad(ctx, 222, 316, color, .35, -.3); ctx.fill(); ctx.save(); ctx.clip(); brushIn(ctx, rng, cx - 80, 222, 160, 94, color, .7); ctx.restore(); inkStroke(ctx); ctx.restore();
    chromeBar(ctx, cx - 3, 232, 6, 70, 3);
    ctx.save(); ctx.fillStyle = '#e8ecec'; ctx.beginPath(); ctx.arc(cx, 248, 8, 0, 7); ctx.fill(); inkStroke(ctx, 1.4); ctx.restore();
    // para-choque fino com garras
    chromeBar(ctx, cx - 150, base - 30, 300, 12, 6); chromeBar(ctx, cx - 70, base - 44, 10, 26, 4); chromeBar(ctx, cx + 60, base - 44, 10, 26, 4);
    for (const s of [-1, 1]) { ctx.save(); ctx.fillStyle = '#f0a43a'; ctx.beginPath(); ctx.ellipse(cx + s * 112, 296, 9, 6, 0, 0, 7); ctx.fill(); inkStroke(ctx, 1.2); ctx.restore(); }
    plateAt(ctx, cx, base - 62, plate);
    return;
  }
  if (kind === 'perua') {
    const L = cx - 150, R = cx + 150, top = 60;
    floorShadow(ctx, cx, base, 330);
    tireFront(ctx, L + 34, base, 48, 46); tireFront(ctx, R - 34, base, 48, 46);
    // frente alta e reta (cor de baixo)
    ctx.save(); ctx.beginPath(); ctx.moveTo(L, base - 22); ctx.lineTo(L, top + 40); ctx.quadraticCurveTo(L, top, L + 40, top); ctx.lineTo(R - 40, top); ctx.quadraticCurveTo(R, top, R, top + 40); ctx.lineTo(R, base - 22); ctx.closePath();
    ctx.fillStyle = vgrad(ctx, top, base, color, .2, -.4); ctx.fill(); ctx.save(); ctx.clip();
    // parte de cima clara em V (duas cores)
    ctx.beginPath(); ctx.moveTo(L, top); ctx.lineTo(R, top); ctx.lineTo(R, 200); ctx.lineTo(cx, 262); ctx.lineTo(L, 200); ctx.closePath(); ctx.fillStyle = vgrad(ctx, top, 262, '#f1ebe0', .1, -.18); ctx.fill();
    brushIn(ctx, rng, L, top, 300, base - top, '#f1ebe0', .5);
    ctx.restore(); inkStroke(ctx); ctx.restore();
    line(ctx, L + 2, 200, cx, 262, 2, C.ink); line(ctx, cx, 262, R - 2, 200, 2, C.ink);
    // para-brisa dividido
    for (const s of [-1, 1]) { ctx.save(); const x0 = s < 0 ? L + 18 : cx + 5, x1 = s < 0 ? cx - 5 : R - 18; roundPath(ctx, x0, top + 14, x1 - x0, 92, 14); ctx.fillStyle = glassFill(ctx, top + 14, top + 106); ctx.fill(); ctx.clip();
      ctx.globalAlpha = .45; ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.moveTo(x0 + 30, top + 14); ctx.lineTo(x0 + 48, top + 14); ctx.lineTo(x0 + 18, top + 106); ctx.lineTo(x0, top + 106); ctx.fill();
      ctx.globalAlpha = .5; ctx.fillStyle = '#2b1f1a'; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, top + 108, 30, 28, 0, Math.PI, 0); ctx.fill(); ctx.restore();
      ctx.save(); roundPath(ctx, x0, top + 14, x1 - x0, 92, 14); inkStroke(ctx, 2.2); ctx.restore(); }
    line(ctx, L + 40, top + 104, cx - 20, top + 92, 3, '#1f1612', 1); line(ctx, cx + 20, top + 104, R - 40, top + 92, 3, '#1f1612', 1);
    // emblema redondo genérico no meio do V
    ctx.save(); ctx.fillStyle = '#e8ecec'; ctx.beginPath(); ctx.arc(cx, 214, 22, 0, 7); ctx.fill(); inkStroke(ctx, 2); ctx.fillStyle = '#3f9b5a'; ctx.font = '900 18px system-ui'; ctx.textAlign = 'center'; ctx.fillText('G', cx, 221); ctx.restore();
    // farolzinhos redondos baixos + piscas
    roundLamp(ctx, L + 46, 268, 19); roundLamp(ctx, R - 46, 268, 19);
    for (const s of [-1, 1]) { ctx.save(); ctx.fillStyle = '#f0a43a'; ctx.beginPath(); ctx.ellipse(cx + s * 70, 240, 8, 5, 0, 0, 7); ctx.fill(); inkStroke(ctx, 1.2); ctx.restore(); }
    // grade de ventilação
    for (let i = 0; i < 4; i++) line(ctx, cx - 40, 280 + i * 6, cx + 40, 280 + i * 6, 2.5, '#3a2c26', .9);
    chromeBar(ctx, L - 8, base - 34, 316, 16, 6);
    plateAt(ctx, cx, base - 62, plate);
    ctx.save(); roundPath(ctx, L - 22, top + 112, 20, 14, 4); ctx.fillStyle = '#3a2c26'; ctx.fill(); roundPath(ctx, R + 2, top + 112, 20, 14, 4); ctx.fill(); ctx.restore();
    return;
  }
  // quadradinho: hatch anos 80, tudo reto
  const L = cx - 165, R = cx + 165, top = 222;
  floorShadow(ctx, cx, base, 330);
  tireFront(ctx, L + 40, base, 50, 44); tireFront(ctx, R - 40, base, 50, 44);
  // cabine reta
  ctx.save(); ctx.beginPath(); ctx.moveTo(L + 22, top); ctx.lineTo(L + 58, 140); ctx.lineTo(R - 58, 140); ctx.lineTo(R - 22, top); ctx.closePath(); ctx.fillStyle = vgrad(ctx, 140, top, color, .2, -.2); ctx.fill(); inkStroke(ctx); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.moveTo(L + 36, top - 2); ctx.lineTo(L + 66, 150); ctx.lineTo(R - 66, 150); ctx.lineTo(R - 36, top - 2); ctx.closePath(); ctx.fillStyle = glassFill(ctx, 150, top); ctx.fill(); ctx.clip();
  ctx.globalAlpha = .45; ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.moveTo(cx - 60, 150); ctx.lineTo(cx - 36, 150); ctx.lineTo(cx - 90, top); ctx.lineTo(cx - 114, top); ctx.fill();
  ctx.globalAlpha = .5; ctx.fillStyle = '#2b1f1a'; ctx.fillRect(cx - 80, top - 40, 50, 40); ctx.fillRect(cx + 30, top - 40, 50, 40); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.moveTo(L + 36, top - 2); ctx.lineTo(L + 66, 150); ctx.lineTo(R - 66, 150); ctx.lineTo(R - 36, top - 2); inkStroke(ctx, 2); ctx.restore();
  line(ctx, cx - 80, top - 4, cx - 14, top - 14, 3, '#1f1612', 1); line(ctx, cx + 14, top - 4, cx + 80, top - 14, 3, '#1f1612', 1);
  for (const s of [-1, 1]) { ctx.save(); roundPath(ctx, s < 0 ? L + 2 : R - 26, top - 24, 24, 14, 2); ctx.fillStyle = '#2a201c'; ctx.fill(); ctx.restore(); }
  // corpo reto com capô chato
  ctx.save(); ctx.beginPath(); ctx.moveTo(L, base - 24); ctx.lineTo(L, top + 8); ctx.lineTo(L + 10, top); ctx.lineTo(R - 10, top); ctx.lineTo(R, top + 8); ctx.lineTo(R, base - 24); ctx.closePath();
  ctx.fillStyle = vgrad(ctx, top, base, color, .3, -.4); ctx.fill(); ctx.save(); ctx.clip(); brushIn(ctx, rng, L, top, 330, base - top, color, .8); ctx.restore(); inkStroke(ctx); ctx.restore();
  ctx.save(); ctx.globalAlpha = .4; ctx.strokeStyle = '#fff5df'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(L + 20, top + 7); ctx.lineTo(R - 70, top + 7); ctx.stroke(); ctx.restore();
  // faróis retangulares + grade de ponta a ponta
  ctx.save(); roundPath(ctx, L + 12, top + 26, R - L - 24, 40, 4); ctx.fillStyle = '#231a16'; ctx.fill(); inkStroke(ctx, 2); ctx.restore();
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? L + 16 : R - 104;
    ctx.save(); roundPath(ctx, x0, top + 30, 88, 32, 3); const g = ctx.createLinearGradient(x0, 0, x0 + 88, 0); g.addColorStop(0, '#d8c7a0'); g.addColorStop(.4, '#fff7e0'); g.addColorStop(1, '#cdb88f'); ctx.fillStyle = g; ctx.fill(); inkStroke(ctx, 1.8);
    ctx.strokeStyle = 'rgba(120,90,60,.35)'; ctx.lineWidth = 1; for (let k = 1; k < 8; k++) { ctx.beginPath(); ctx.moveTo(x0 + k * 11, top + 31); ctx.lineTo(x0 + k * 11, top + 61); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.globalAlpha = .8; ctx.fillRect(x0 + 8, top + 34, 22, 6); ctx.restore();
  }
  for (let i = 1; i < 5; i++) line(ctx, cx - 54, top + 30 + i * 6.5, cx + 54, top + 30 + i * 6.5, 2, '#9aa1a3', .9);
  ctx.save(); ctx.fillStyle = '#e8ecec'; ctx.beginPath(); ctx.arc(cx, top + 46, 8, 0, 7); ctx.fill(); inkStroke(ctx, 1.4); ctx.restore();
  // para-choque de plástico preto com piscas
  ctx.save(); roundPath(ctx, L - 6, base - 46, R - L + 12, 26, 5); ctx.fillStyle = vgrad(ctx, base - 46, base - 20, '#3a302c', .15, -.3); ctx.fill(); inkStroke(ctx, 2); ctx.restore();
  for (const s of [-1, 1]) { ctx.save(); roundPath(ctx, cx + s * 120 - 14, base - 40, 28, 10, 2); ctx.fillStyle = '#f0a43a'; ctx.fill(); inkStroke(ctx, 1.2); ctx.restore(); }
  plateAt(ctx, cx, base - 47, plate);
}

// modelo do jogo (src/data/cars.js) -> formato desenhado
const KIND_BY_MODEL = { bolinha: 'bolinha', brasa: 'brasa', furgaozinho: 'furgaozinho', besouro: 'besouro', perua: 'perua', quadradinho: 'quadradinho', sedan: 'sedan', 'hatchback-sports': 'hatch', taxi: 'sedan', van: 'van', delivery: 'van', suv: 'suv', 'suv-luxury': 'suv', truck: 'pickup', police: 'sedan', ambulance: 'van', 'garbage-truck': 'van', firetruck: 'van' };
// câmera: centro (cena) e zoom por estação
const CUST_X = 935; // cliente do lado do carro (carro maior agora)
const CUST_Y = 651; // pés do cliente: ~1,2 m da frente da sala (régua em oficina-pixel)
const STATIONS = { porta: [640, 360, 1, [200, 0, 1280, 720]], carro: [700, 470, 1.3, [350, 360, 1075, 712]], capo: [640, 545, 2, [470, 470, 810, 640]], roda: [535, 630, 2.4, [470, 580, 600, 700]], bancada: [410, 330, 1.9], balcao: [870, 300, 1.7], radio: [375, 360, 2.6] };
const HOTSPOTS = [ ['radio', 346, 340, 402, 380], ['bancada', 336, 240, 478, 520], ['balcao', 820, 250, 950, 520], ['porta', 480, 250, 800, 470] ];

// cofre do motor (coordenadas do desenho do carro), h = 0..1 abertura do capô
function drawEngineBay(ctx, color, h) {
  ctx.save();
  // vão do motor
  ctx.beginPath(); ctx.roundRect(140, 206, 220, 92, 14); ctx.fillStyle = '#2a1f1a'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.stroke();
  // bloco + tampa de válvulas vermelha
  ctx.beginPath(); ctx.roundRect(185, 222, 130, 60, 8); let g = ctx.createLinearGradient(185, 0, 315, 0); g.addColorStop(0, '#5f6668'); g.addColorStop(0.6, '#a9b0b2'); g.addColorStop(1, '#6a7173'); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(195, 214, 110, 22, 8); g = ctx.createLinearGradient(0, 214, 0, 236); g.addColorStop(0, '#e0554a'); g.addColorStop(1, '#8e2a22'); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
  // tampa do óleo amarela, velas com cabos
  ctx.fillStyle = '#f1c43c'; ctx.beginPath(); ctx.arc(286, 225, 6, 0, 7); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.strokeStyle = '#1b1411'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(208 + i * 20, 236); ctx.quadraticCurveTo(205 + i * 20, 250, 196 + i * 6, 262); ctx.stroke(); }
  // bateria
  ctx.lineWidth = 2; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.roundRect(322, 228, 32, 30, 4); ctx.fillStyle = '#2d2a28'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#c7453b'; ctx.fillRect(326, 223, 8, 6); ctx.fillStyle = '#1b1411'; ctx.fillRect(342, 223, 8, 6);
  // polias e correia
  ctx.strokeStyle = '#1b1411'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(160, 238); ctx.lineTo(172, 278); ctx.moveTo(176, 234); ctx.lineTo(184, 280); ctx.stroke();
  for (const [x, y, r] of [[168, 236, 9], [178, 280, 12]]) { ctx.fillStyle = '#9aa1a3'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke(); }
  // reservatório de água
  ctx.beginPath(); ctx.roundRect(150, 252, 22, 34, 5); ctx.fillStyle = 'rgba(240,235,220,.85)'; ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7fc3d8'; ctx.fillRect(152, 268, 18, 16);
  // capô levantado (vista de baixo, cobrindo o para-brisa)
  const lift = 120 * h;
  ctx.beginPath(); ctx.moveTo(128, 210); ctx.lineTo(372, 210); ctx.lineTo(356, 210 - lift); ctx.lineTo(144, 210 - lift); ctx.closePath();
  g = ctx.createLinearGradient(0, 210 - lift, 0, 210); g.addColorStop(0, shade(color, -0.1)); g.addColorStop(1, shade(color, -0.45)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.2; ctx.stroke();
  if (h > 0.3) { ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.strokeRect(170, 210 - lift * 0.85, 160, lift * 0.65); line(ctx, 330, 210, 318, 210 - lift * 0.9, 3, '#d6dcde', 1); }
  ctx.restore();
}

// ---------- API ----------
export function createAmbiente(canvas, { gfx = 'high' } = {}) {
  const ctx = canvas.getContext('2d');
  const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
  const carCv = document.createElement('canvas'); carCv.width = Math.round(CSW * 3 / PARK); carCv.height = Math.round(CSH * 3 / PARK);
  let upgrades = {};
  let car = null; // { t, from, to, dur, state:'in'|'parked'|'out', resolve }
  let time = 0, dtLast = 1 / 60, currentStation = 'porta';
    let hood = 0, hoodTarget = 0, hoodResolve = null;
  let customer = null; // { cv, blink, look, x }
  let carRightFrac = 0.8, carFrames = [], carFramesToken = null, carBox = [0.25, 0.3, 0.8, 0.85]; // limites do carro dentro do desenho (frações)
  let decor = {}, slotMarks = null, slotCb = null, swing = { sign: null, ferns: [] }; // swing: placa e samambaia que balançam // modo Decorar: espaços piscando e clique neles
  let pickCb = null; let view = { k: 1, ox: 0, oy: 0 }; let safeFn = null;
  const motes = Array.from({ length: gfx === 'low' ? 25 : 70 }, (_, i) => ({ x: Math.random(), y: Math.random(), s: Math.random() }));

  function buildBg() {
    const rng = makeRng(7);
    const b = bg.getContext('2d');
    b.clearRect(0, 0, W, H);
    if (pixelOn) { const pc = drawOficinaPixel(upgrades, decor, { live: true }); swing = swingLayers(upgrades, decor); if (bg.height !== GH2 * 3) bg.height = GH2 * 3; b.imageSmoothingEnabled = false; b.drawImage(pc, 0, 0, GW * 3, GH2 * 3); b.imageSmoothingEnabled = true; return; }
    drawRoom(b, rng, upgrades);
    drawOutside(b, rng);
    drawProps(b, rng, upgrades);
    // luz quente geral (multiply) + vinheta
    b.save(); b.globalCompositeOperation = 'multiply';
    const g = b.createRadialGradient(700, 420, 100, 640, 360, 820); g.addColorStop(0, 'rgba(255,230,200,1)'); g.addColorStop(1, 'rgba(150,90,70,1)');
    b.fillStyle = g; b.fillRect(0, 0, W, H); b.restore();
    // grão de papel
    b.save(); for (let i = 0; i < 9000; i++) { b.fillStyle = rng() < .5 ? 'rgba(255,255,255,.05)' : 'rgba(60,30,20,.05)'; b.fillRect(rng() * W, rng() * H, 2, 2); } b.restore();
  }
  function buildCar(c) {
    const k = carCv.getContext('2d'); k.clearRect(0, 0, carCv.width, carCv.height);
    const kind = c.kind || KIND_BY_MODEL[c.model] || 'sedan';
    if (pixelOn) { // carro em pixel art: entra DE FRENTE e vira de ladinho ao estacionar (4 ângulos)
      const color = c.color || '#5aa0c8', token = {}; carFrames = []; carFramesToken = token;
      const YAWS = [-90, -74, -58, -42];
      const mk = (i) => {
        if (carFramesToken !== token) return;
        const cv = document.createElement('canvas'); cv.width = carCv.width; cv.height = carCv.height;
        const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.globalAlpha = 0.45; g.drawImage(carShadowSDF(kind), 0, 0, cv.width, cv.height); g.globalAlpha = 1;
        const spr = carSpriteSDF(color, kind, { yaw: YAWS[i] }); g.drawImage(spr, 0, 0, cv.width, cv.height);
        carFrames[i] = cv;
        if (i === YAWS.length - 1) { // onde termina a traseira de verdade (pra pôr o cliente do lado sem encostar)
          try { const d = spr.getContext('2d').getImageData(0, 0, spr.width, spr.height).data; let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; for (let y = 0; y < spr.height; y++) for (let x = 0; x < spr.width; x++) if (d[(y * spr.width + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } carRightFrac = (x1 + 1) / spr.width; carBox = [x0 / spr.width, y0 / spr.height, (x1 + 1) / spr.width, (y1 + 1) / spr.height]; } catch (e) { carRightFrac = 0.8; }
        }
        if (i < YAWS.length - 1) setTimeout(() => mk(i + 1), 40); // os outros ângulos vão sendo desenhados durante a chegada
      };
      mk(0);
      k.drawImage(carFrames[0], 0, 0);
      return;
    }
    drawCarFront(k, makeRng(11), c.color || '#5aa0c8', kind, c.plate);
  }

  function lampSwing(x, y, len, phase) {
    const a = Math.sin(time * 1.3 + phase) * 0.06;
    const lx = x + Math.sin(a) * len, ly = y + Math.cos(a) * len;
    line(ctx, x, y, lx, ly, 2, '#2b1a12', 1);
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(-a);
    ctx.fillStyle = '#3d4a4f'; ctx.beginPath(); ctx.moveTo(-26, 18); ctx.lineTo(-10, 0); ctx.lineTo(10, 0); ctx.lineTo(26, 18); ctx.closePath(); ctx.fill();
    const flick = upgrades.luz ? 1 : (Math.sin(time * 23 + phase * 7) > 0.92 ? 0.3 : 1);
    const g = ctx.createRadialGradient(0, 22, 2, 0, 22, 90); g.addColorStop(0, `rgba(255,226,160,${0.55 * flick})`); g.addColorStop(1, 'rgba(255,226,160,0)');
    ctx.fillStyle = g; ctx.fillRect(-90, -60, 180, 180);
    ctx.fillStyle = `rgba(255,240,200,${flick})`; ctx.beginPath(); ctx.arc(0, 20, 6, 0, 7); ctx.fill();
    ctx.restore();
  }

  function render() {
    const k = Math.max(canvas.width / W, canvas.height / H);
    // câmera: enquadra a estação dentro da área livre (sem diálogo/painel por cima) e suaviza
    const cw = canvas.width, chh = canvas.height, px = cw / (canvas.clientWidth || cw);
    const sa = safeFn ? safeFn() : null;
    const sl = (sa?.left || 0) * px, sb = (sa?.bottom || 0) * px, st = (sa?.top || 0) * px;
    const aw = Math.max(50, cw - sl), ah = Math.max(50, chh - sb - st);
    const tg = STATIONS[currentStation] || STATIONS.porta;
    let z = tg[2];
    const box = tg[3];
    const zMin = Math.min(cw / W, chh / H) / k; // nunca menor que a cena inteira cabendo
    if (box) z = Math.max(zMin, Math.min(z, aw / ((box[2] - box[0]) * k), ah / ((box[3] - box[1]) * k)));
    let tx = box ? (box[0] + box[2]) / 2 : tg[0], ty = box ? (box[1] + box[3]) / 2 : tg[1];
    // vista geral em tela larga e baixa: não afasta (nada de borda esticada/borrada); prende no teto pra lamparinas, bandeirinhas e placa
    // com carro na vaga e diálogo/painel na tela: afasta até o carro (e a oficina do teto pra baixo) caber inteiro no espaço livre
    const carFit = currentStation === 'porta' && !!car;
    if (carFit) { z = Math.min(1, aw / (1080 * k), ah / (650 * k)); tx = 740; ty = 368; }
    else if (currentStation === 'porta') { const visH = ah / (k * z); if (visH < 640) ty = 30 + visH / 2; } // tela baixa sem carro: prende no teto
    const kz = k * z;
    let ox = sl + aw / 2 - tx * kz, oy = st + ah / 2 - ty * kz;
    // cena maior que a tela: não mostrar fora dela; cena menor: mantém inteira visível
    ox = W * kz >= cw ? Math.min(0, Math.max(cw - W * kz, ox)) : Math.max(0, Math.min(cw - W * kz, ox));
    if (!carFit) oy = H * kz >= chh - sb ? Math.min(0, Math.max(chh - sb - H * kz, oy)) : Math.max(0, Math.min(chh - H * kz, oy));
    if (!view.init) view = { k: kz, ox, oy, init: true };
    const f = Math.min(1, dtLast * 5);
    view.k += (kz - view.k) * f; view.ox += (ox - view.ox) * f; view.oy += (oy - view.oy) * f;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#6e5040'; ctx.fillRect(0, 0, cw, chh);
    ctx.setTransform(view.k, 0, 0, view.k, view.ox, view.oy);
    ctx.imageSmoothingEnabled = !pixelOn;
    // sobras da tela: estica a borda do desenho (parede, teto, chão continuam)
    const BH = bg.height; // em pixel art a cena tem chão a mais embaixo (não precisa esticar)
    const gx0 = view.ox / view.k, gy0 = view.oy / view.k, gx1 = (cw - view.ox) / view.k - W, gy1 = (chh - view.oy) / view.k - BH;
    // sobras da tela (tela mais larga/alta que a cena): repete uma faixa de parede/chão com textura, espelhada, e escurece de leve.
    // nada de esticar a beirada (ficava borrado)
    // sobras dos lados: continuação da oficina — a beirada espelhada UMA vez e esticada até a borda (pixel nítido, sem borrar)
    const SL = 36, SR = 24; // faixa fininha da beirada: só parede, teto e chão (sem pegar pneu, janela ou banquinho)
    if (gx0 > 0) { ctx.save(); ctx.scale(-1, 1); ctx.drawImage(bg, 0, 0, SL, BH, 0, 0, gx0 + 2, BH); ctx.restore(); }
    if (gx1 > 0) { ctx.save(); ctx.translate(2 * W, 0); ctx.scale(-1, 1); ctx.drawImage(bg, W - SR, 0, SR, BH, W - gx1 - 2, 0, gx1 + 2, BH); ctx.restore(); }
    if (gx0 > 0 || gx1 > 0) { ctx.fillStyle = 'rgba(30,18,12,.25)'; if (gx0 > 0) ctx.fillRect(-gx0 - 2, -gy0 - 2, gx0 + 2, BH + gy0 + gy1 + 4); if (gx1 > 0) ctx.fillRect(W, -gy0 - 2, gx1 + 2, BH + gy0 + gy1 + 4); }
    if (gy0 > 0) { ctx.fillStyle = '#3b261c'; ctx.fillRect(-gx0 - 2, -gy0 - 2, W + gx0 + gx1 + 4, gy0 + 3); } // acima do teto: cor de teto lisa (sem esticar)
    if (gy1 > 0) ctx.drawImage(bg, 0, BH - 3, W, 3, -gx0 - 2, BH - 1, W + gx0 + gx1 + 4, gy1 + 2);
    ctx.drawImage(bg, 0, 0);
    ctx.imageSmoothingEnabled = true;
    if (pixelOn) livePixelBack(); else {
    // pipa lá fora balançando
    const kx = 700 + Math.sin(time * 0.7) * 14, ky = 275 + Math.sin(time * 1.1) * 6;
    ctx.save(); ctx.beginPath(); ctx.rect(DOOR.x0, DOOR.y0, DOOR.x1 - DOOR.x0, DOOR.y1 - DOOR.y0); ctx.clip();
    ctx.strokeStyle = 'rgba(58,36,24,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(kx, ky + 8); ctx.quadraticCurveTo(kx - 40, ky + 60, 600, 470); ctx.stroke();
    ctx.fillStyle = '#c7453b'; ctx.beginPath(); ctx.moveTo(kx, ky - 9); ctx.lineTo(kx + 7, ky); ctx.lineTo(kx, ky + 9); ctx.lineTo(kx - 7, ky); ctx.fill();
    for (let i = 0; i < 2; i++) { const bx = (time * 22 + i * 140) % 360 + DOOR.x0 - 20, by = 290 + i * 25 + Math.sin(time * 3 + i) * 3; ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx - 5, by); ctx.quadraticCurveTo(bx - 2, by - 4 * Math.abs(Math.sin(time * 8 + i)), bx, by); ctx.quadraticCurveTo(bx + 2, by - 4 * Math.abs(Math.sin(time * 8 + i)), bx + 5, by); ctx.stroke(); }
    ctx.restore();
    // feixes de luz do janelão
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const shimmer = 0.16 + Math.sin(time * 0.8) * 0.03;
    ctx.fillStyle = `rgba(255,205,140,${shimmer})`;
    ctx.beginPath(); ctx.moveTo(1040, 110); ctx.lineTo(1230, 40); ctx.lineTo(760, 720); ctx.lineTo(420, 720); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(255,190,120,${shimmer * 0.7})`;
    ctx.beginPath(); ctx.moveTo(DOOR.x0, DOOR.y0); ctx.lineTo(DOOR.x1, DOOR.y0); ctx.lineTo(980, 720); ctx.lineTo(300, 720); ctx.closePath(); ctx.fill();
    ctx.restore();
    }
    // carro
    if (car) {
      let p = 1;
      if (car.state !== 'parked') { car.t += dtLast; p = Math.min(1, car.t / car.dur); }
      const e = car.state === 'out' ? p * p : 1 - (1 - p) ** 3;
      const k = car.state === 'out' ? 1 - e : e;
      const s = 0.26 + 0.62 * k, y = 560 + (602 + 630 * (1 - 156 / 210) - 560) * k; // estaciona com o centro no meio da vaga
      const bounce = car.state === 'parked' ? Math.sin(time * 9) * (car.shaking ? 2.5 : 0) : Math.sin(car.t * 22) * 3 * (1 - p);
      const squash = car.state === 'in' && p > 0.9 ? 1 + Math.sin((p - 0.9) * 31) * 0.04 : 1;
      const dw = carCv.width * s, dh = carCv.height * s / squash;
      // qual ângulo: chegando de frente e virando no fim; saindo, vira de frente primeiro
      let fi = 3; if (car.state === 'in') fi = p < 0.62 ? 0 : Math.min(3, Math.floor((p - 0.62) / 0.38 * 4)); else if (car.state === 'out') fi = Math.max(0, 3 - Math.floor(p / 0.3 * 4));
      let img = carCv; if (pixelOn && carFrames.length) { while (fi > 0 && !carFrames[fi]) fi--; img = carFrames[fi] || carCv; }
      ctx.imageSmoothingEnabled = !pixelOn; ctx.drawImage(img, 640 - dw / 2, y - dh + bounce, dw, dh); ctx.imageSmoothingEnabled = true;
      if (hood > 0.001) { ctx.save(); ctx.translate(640 - dw / 2, y - dh + bounce); ctx.scale(s, s / squash); if (!pixelOn) drawEngineBay(ctx, car.color, hood); ctx.restore(); }
      car.box = [640 - dw / 2, y - dh, 640 + dw / 2, y];
      car.rightX = 640 - dw / 2 + carRightFrac * dw;
      if (car.smoke) { // fumaça branca sai do capô; preta/azulada sai do escapamento (atrás, embaixo)
        const parked = car.state === 'parked' || (car.state === 'in' && p > 0.85);
        const [bx0, by0, bx1, by1] = parked ? carBox : [0.3, 0.3, 0.7, 0.85];
        const white = car.smoke === 'white';
        const fx = parked ? (white ? bx0 + 0.2 * (bx1 - bx0) : bx0 + 0.95 * (bx1 - bx0)) : (white ? 0.5 : 0.62);
        const fy = parked ? (white ? by0 + 0.5 * (by1 - by0) : by0 + 0.72 * (by1 - by0)) : (white ? 0.55 : 0.8);
        smoke(640 - dw / 2 + fx * dw, y - dh + fy * dh, s, car.smoke);
      }
      if (p >= 1 && car.state !== 'parked') { const r = car.resolve; if (car.state === 'out') car = null; else car.state = 'parked'; r && r(); }
    }
    if (pixelOn) livePixelFront(); else {
    // luminárias penduradas
    lampSwing(470, 0, 120, 0); lampSwing(810, 0, 105, 1.7);
    // poeira no ar
    ctx.save(); ctx.fillStyle = 'rgba(255,236,200,.7)';
    for (const m of motes) { const x = 500 + ((m.x * 600 + time * 6 * (0.3 + m.s)) % 600), y = 120 + ((m.y * 560 + Math.sin(time + m.s * 9) * 12) % 560); ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(time * 0.9 + m.s * 7)); ctx.fillRect(x, y, 2, 2); }
    ctx.restore();
    }
    // capô aberto: corta pra vista de CIMA do motor, de perto (pedido da Ary)
    if (pixelOn && car && hood > 0.001) { drawEngineTop(); return; }
    // cliente do lado do carro (sprite pixel art, sem suavizar), respirando 1 pixel
    if (customer?.cv && !(customer.img && !(customer.img.complete && customer.img.naturalWidth))) { // imagem pronta ainda carregando: não mostra o boneco antigo no lugar
      // gente em escala real (~1,75 m): 2 unidades por pixel do boneco; anda até um lugar livre do lado do carro
      const u = PXU, sw = customer.cv.width * u, shh = customer.cv.height * u; // gente 1,75 m pela régua da sala (≈1,2 m da frente)
      const target = customer.alvo ?? custTarget();
      if (customer.x == null || customer.img) customer.x = target; // personagem da história não anda: só aparece no lugar
      const dx = target - customer.x, walking = Math.abs(dx) > 1;
      if (walking) customer.x += Math.sign(dx) * Math.min(Math.abs(dx), 150 * dtLast);
      const bob = walking && Math.floor(time * 8) % 2 ? u : 0; // passinho: sobe 1 pixel, sem esticar o desenho
      // pose sorteada a cada poucos segundos quando está parado (cruza os braços, mão na cintura, celular...)
      if (walking) customer.pose = 'idle';
      else if (time > (customer.poseUntil || 0)) { const P = ['idle', 'bracos', 'cintura', 'celular', 'idle']; customer.pose = P[Math.floor(Math.random() * P.length)]; customer.poseUntil = time + 3.5 + Math.random() * 3.5; }
      const cvPose = pixelSprite(customer.look, { civil: true, pose: customer.pose || 'idle' }), cvBlink = pixelSprite(customer.look, { civil: true, blink: true, pose: customer.pose || 'idle' });
      let eyes = !walking && (time % 4.3) > 4.12 ? cvBlink : cvPose;
      if (customer.img?.complete && customer.img.naturalWidth) { // personagem com imagem pronta (história): mesma altura de gente, sem poses
        eyes = customer.img; const k = (100 * u) / customer.img.naturalHeight; customer.iw = customer.img.naturalWidth * k; customer.ih = 100 * u;
        if (walking) customer.virado = dx < 0; }
      ctx.setTransform(view.k, 0, 0, view.k, view.ox, view.oy);
      contact(ctx, customer.x, CUST_Y - 4, 52, 8, 0.45);
      const hq = eyes === customer.img && customer.img.naturalHeight > 300; /* imagem grande (história): diminui suavizado; boneco de pixel continua duro */
      ctx.imageSmoothingEnabled = hq; if (hq) ctx.imageSmoothingQuality = 'high';
      if (eyes === customer.img) { const iw = customer.iw, ih = customer.ih, ix = Math.round(customer.x - iw / 2), iy = Math.round(CUST_Y - ih);
        if (customer.virado) { ctx.save(); ctx.translate(ix + iw, 0); ctx.scale(-1, 1); ctx.drawImage(eyes, 0, iy - bob, iw, ih); ctx.restore(); } else ctx.drawImage(eyes, ix, iy - bob, iw, ih); }
      else { const x = Math.round((customer.x - sw / 2) / u) * u, y = Math.round((CUST_Y - shh + 3 * u) / u) * u;
      ctx.drawImage(eyes, x, y - bob, sw, shh); }
      ctx.imageSmoothingEnabled = true;
    }
    if (slotMarks) { // modo Decorar: espaços livres onde a peça cabe piscam em amarelo (o atual fica verde)
      ctx.setTransform(view.k, 0, 0, view.k, view.ox, view.oy);
      const a = 0.55 + 0.45 * Math.sin(time * 6);
      for (const m of slotMarks) { const [x0, y0, x1, y1] = m.r, c = m.cur ? '120,220,120' : '255,214,64';
        ctx.fillStyle = `rgba(${c},${0.18 * a})`; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        ctx.setLineDash([9, 6]); ctx.lineDashOffset = -time * 20; ctx.lineWidth = 3; ctx.strokeStyle = `rgba(${c},${0.5 + 0.5 * a})`; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0); ctx.setLineDash([]); }
    }
  }
  function custTarget() { return car && car.rightX ? Math.max(780, Math.min(1040, car.rightX + 70)) : CUST_X; }
  let pixelOn = true;
  const PXU = 3; // tamanho do pixel do mundo, em unidades da cena (igual ao pixel do personagem)
  // pixel art "assado": desenha pintado, reduz pra grade de PXU e amplia sem suavizar (custo zero por quadro)
  function bake(cv, u) {
    const w = Math.round(cv.width / u), h = Math.round(cv.height / u);
    const t = document.createElement('canvas'); t.width = w; t.height = h;
    const tc = t.getContext('2d'); tc.imageSmoothingEnabled = true; tc.imageSmoothingQuality = 'high'; tc.drawImage(cv, 0, 0, w, h);
    const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false; c.drawImage(t, 0, 0, cv.width, cv.height); c.imageSmoothingEnabled = true;
  }

  // ---------- animações em pixel (grade de 3 unidades) ----------
  const lampCv = lampSprite(), glowCv = glowSprite();
  const pr = (gx, gy, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(gx) * 3, Math.round(gy) * 3, 3, 3); };
  const pline = (x0, y0, x1, y1, c) => { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (;;) { pr(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } };
  function livePixelBack() {
    if (swing.sign) { const dx = Math.round(Math.sin(time * 1.3) * 1.2); ctx.drawImage(swing.sign, dx * 3, 0, GW * 3, GH2 * 3); } // placa pendurada balançando de leve
    ctx.save(); ctx.beginPath(); ctx.rect(DOOR.x0, DOOR.y0, DOOR.x1 - DOOR.x0, DOOR.y1 - DOOR.y0); ctx.clip();
    const kx = Math.round((700 + Math.sin(time * 0.7) * 14) / 3), ky = Math.round((275 + Math.sin(time * 1.1) * 6) / 3);
    pline(kx, ky + 3, 200, 157, 'rgba(58,36,24,.55)');
    for (const [dx, dy, c] of [[0, -3, '#c7453b'], [-1, -2, '#c7453b'], [0, -2, '#e0604f'], [1, -2, '#a83a31'], [-2, -1, '#c7453b'], [-1, -1, '#e0604f'], [0, -1, '#f1c43c'], [1, -1, '#c7453b'], [2, -1, '#a83a31'], [-1, 0, '#c7453b'], [0, 0, '#c7453b'], [1, 0, '#a83a31'], [0, 1, '#a83a31'], [0, 2, '#3a2418'], [1, 3, '#3a2418']]) pr(kx + dx, ky + dy, c);
    for (let i = 0; i < 2; i++) { const bx = Math.round(((time * 22 + i * 140) % 360 + DOOR.x0 - 20) / 3), by = Math.round((290 + i * 25 + Math.sin(time * 3 + i) * 3) / 3), up = Math.floor(time * 6 + i) % 2;
      pr(bx - 2, by - up, '#3a2418'); pr(bx - 1, by, '#3a2418'); pr(bx, by + 1 - up, '#3a2418'); pr(bx + 1, by, '#3a2418'); pr(bx + 2, by - up, '#3a2418'); }
    ctx.restore();
  }
  function livePixelFront() {
    ctx.imageSmoothingEnabled = false;
    for (const fr of swing.ferns) { const ph = (Math.sin(time * 1.1) + 1) / 2; ctx.drawImage(fr[Math.round(ph * (fr.length - 1))], 0, 0, GW * 3, GH2 * 3); } // folhas da samambaia no vento
    for (const [x, len, ph] of [[157, 40, 0], [270, 35, 1.7]]) {
      const dx = Math.round(Math.sin(time * 1.3 + ph) * 0.06 * len);
      pline(x, 0, x + dx, len, '#2b1a12');
      const flick = upgrades.luz ? 1 : (Math.sin(time * 23 + ph * 7) > 0.92 ? 0.3 : 1);
      ctx.globalAlpha = 0.28 * flick; ctx.drawImage(glowCv, (x + dx - (glowCv.width - 1) / 2) * 3, (len + 9 - (glowCv.height - 1) / 2) * 3, glowCv.width * 3, glowCv.height * 3); ctx.globalAlpha = 1;
      ctx.drawImage(lampCv, (x + dx - 10) * 3, len * 3, lampCv.width * 3, lampCv.height * 3);
    }
    for (const m of motes) { const x = 500 + ((m.x * 600 + time * 6 * (0.3 + m.s)) % 600), y = 120 + ((m.y * 560 + Math.sin(time + m.s * 9) * 12) % 560); ctx.globalAlpha = Math.abs(Math.sin(time * 0.9 + m.s * 7)) > 0.6 ? 0.7 : 0.3; pr(x / 3, y / 3, '#ffecc8'); }
    ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true;
  }

  function drawEngineTop() {
    const cw = canvas.width, chh = canvas.height, px = cw / (canvas.clientWidth || cw);
    const sa = safeFn ? safeFn() : null;
    const sl = (sa?.left || 0) * px, sb = (sa?.bottom || 0) * px, st = (sa?.top || 0) * px;
    const aw = Math.max(50, cw - sl), ah = Math.max(50, chh - sb - st);
    const img = engineTop(car.color || '#5aa0c8');
    const sc = Math.max(1, Math.floor(Math.min(aw / img.width, ah / img.height)));
    const w = img.width * sc, h = img.height * sc, x = Math.round(sl + (aw - w) / 2), y = Math.round(st + (ah - h) / 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = Math.min(1, hood * 1.4); ctx.fillStyle = '#5a4234'; ctx.fillRect(0, 0, cw, chh);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(img, x, y, w, h); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 1;
  }
  const puffs = [];
  function smoke(x, y, s, kind) {
    if (puffs.length < (gfx === 'low' ? 12 : 30) && Math.random() < 0.3) puffs.push({ x: x + (Math.random() - .5) * 40 * s, y, r: 8 * s, a: .6 });
    ctx.save();
    for (const p of puffs) { p.y -= 0.8; p.r += 0.4; p.a -= 0.006; ctx.globalAlpha = Math.max(0, p.a); ctx.fillStyle = kind === 'black' ? '#3a3330' : kind === 'blue' ? '#9fb4c8' : '#f4efe6'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    ctx.restore();
    for (let i = puffs.length - 1; i >= 0; i--) if (puffs[i].a <= 0) puffs.splice(i, 1);
  }

  function tickHood(dt) {
    if (hood === hoodTarget) return;
    hood += Math.sign(hoodTarget - hood) * dt / 0.6; hood = Math.max(0, Math.min(1, hood));
    if ((hoodTarget === 1 && hood >= 1) || (hoodTarget === 0 && hood <= 0)) { hood = hoodTarget; const r = hoodResolve; hoodResolve = null; r && r(); }
  }
  canvas.addEventListener('pointerdown', (ev) => {
    if (!pickCb && !(slotCb && slotMarks)) return;
    const r = canvas.getBoundingClientRect(), px = (ev.clientX - r.left) * canvas.width / r.width, py = (ev.clientY - r.top) * canvas.height / r.height;
    const x = (px - view.ox) / view.k, y = (py - view.oy) / view.k;
    if (slotCb && slotMarks) { // menor retângulo que contém o toque (os ganchos e a bancada ficam dentro de áreas maiores)
      const hit = slotMarks.filter(m => x >= m.r[0] - 6 && x <= m.r[2] + 6 && y >= m.r[1] - 6 && y <= m.r[3] + 6).sort((a, b) => (a.r[2] - a.r[0]) * (a.r[3] - a.r[1]) - (b.r[2] - b.r[0]) * (b.r[3] - b.r[1]))[0];
      if (hit) { slotCb(hit.id); return; }
    }
    if (!pickCb) return;
    let name = null;
    if (car?.box && x > car.box[0] && x < car.box[2] && y > car.box[1] && y < car.box[3]) name = y < car.box[1] + (car.box[3] - car.box[1]) * 0.6 ? 'capo' : 'roda';
    else for (const [n, x0, y0, x1, y1] of HOTSPOTS) if (x > x0 && x < x1 && y > y0 && y < y1) { name = n; break; }
    if (name) pickCb(name);
  });

  buildBg();
  return {
    get station() { return currentStation; },
    update(dt) { time += dt; dtLast = dt; tickHood(dt); },
    render,
    resize(w, h) { const r = gfx === 'low' ? 0.6 : Math.min(devicePixelRatio || 1, 1.5); canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); },
    setUpgrades(u, d) { upgrades = { ...(u || {}) }; if (d) decor = { ...d }; buildBg(); },
    setDecor(d) { decor = { ...(d || {}) }; buildBg(); },
    // modo Decorar: ids = espaços que piscam (null apaga); cur = onde a peça está agora
    showSlots(ids, cur) { slotMarks = ids ? ids.map(id => ({ id, cur: id === cur, r: slotRect(id) })).filter(m => m.r) : null; },
    onSlotPick(cb) { slotCb = cb; return () => { if (slotCb === cb) slotCb = null; }; },
    carArrive(c) { hood = hoodTarget = 0; buildCar(c); return new Promise((resolve) => { car = { t: 0, dur: 2.6, state: 'in', resolve, smoke: c.smoke || null, shaking: false, color: c.color || '#5aa0c8' }; }); },
    carLeave() { if (!car) return Promise.resolve(); hood = hoodTarget = 0; return new Promise((resolve) => { car.state = 'out'; car.t = 0; car.dur = 2.2; car.resolve = resolve; }); },
    setCarState(st) { if (car) { car.smoke = st?.smoke || null; car.shaking = !!st?.shaking; } },
    goTo(name) {
      currentStation = STATIONS[name] ? name : 'porta';
      return new Promise((resolve) => setTimeout(resolve, 700));
    },
    setPixel(on) { pixelOn = !!on; buildBg(); },
    setSafeArea(fn) { safeFn = typeof fn === 'function' ? fn : null; },
    openHood() { if (!car) return Promise.resolve(); hoodTarget = 1; return new Promise((r) => { hoodResolve = r; }); },
    closeHood() { if (hood <= 0) return Promise.resolve(); hoodTarget = 0; return new Promise((r) => { hoodResolve = r; }); },
    setCustomer(look, o = {}) {
      if (!look) { customer = null; return; }
      customer = { cv: pixelSprite(look, { civil: true }), blink: pixelSprite(look, { civil: true, blink: true }), look, x: o.x ?? (car && car.rightX ? Math.min(1015, car.rightX + 6) : null), alvo: o.x ?? null };
      if (look.sprite) { const c = customer, img = new Image(); img.onerror = () => { if (c.img === img) c.img = null; }; img.src = look.sprite; c.img = img; } // personagem da história: usa a imagem pronta (só cai no boneco de pixel se ela não existir)
    },
    /** Faz quem está na oficina andar até x (ex.: ir embora pela porta). */
    moveCustomer(x) { if (customer) customer.alvo = x; },
    onPick(cb) { pickCb = cb; return () => { if (pickCb === cb) pickCb = null; }; },
  };
}

export async function createGarage(canvas, opts = {}) { return createAmbiente(canvas, opts); }

// pincel compartilhado (consertos e raio-X usam o mesmo traço da oficina)
export { C, VP, shade, jitter, poly, rect, line, outline, paint, brushIn, fillShaded, box3, cyl, contact, tireFlat, wrench, screwdriver, hammer, roundLamp, chromeBar, tireFront, drawEngineBay, drawCarFront, KIND_BY_MODEL };
