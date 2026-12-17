// Diagnóstico por RAIO-X (2D pintado): carro de lado; a lente mostra as tripas em azul.
// Defeito de verdade só aparece dentro da lente. Bip de contador Geiger acelera perto.
// runXray({container, car, faults, upgrades, gfx, emitSfx}) -> { found, wrong, cancelled }
import { createStage, Cancelled, W, H, TAU, shade, rr, hgrad, vgrad, ink, backdrop, grime, warmLight, label, brushIn, fillShaded, rect, contact, clamp, lerp, eBack } from './paintkit.js';
import { KIND_BY_MODEL, chromeBar, roundLamp } from '../scene/ambiente.js';

const IDS = ['oil', 'spark', 'battery', 'tire', 'belt', 'head', 'lamp', 'airfilter', 'brake', 'radiator'];
const NAMES = { oil: 'óleo', spark: 'vela', battery: 'bateria', tire: 'pneu', belt: 'correia', head: 'junta do cabeçote', lamp: 'lâmpada do farol', airfilter: 'filtro de ar', brake: 'pastilha de freio', radiator: 'mangueira do radiador' };
const GROUND = 645, WY = 577, WR = 68, U = 1.25;
// perfis laterais (frente pra direita): carroceria, vidros, rodas
const KINDS = {
  sedan: { body: [[175, 545], [168, 470], [180, 425], [400, 412], [505, 318], [560, 292], [770, 290], [860, 400], [1080, 418], [1105, 450], [1110, 545]], glass: [[515, 400], [560, 308], [765, 306], [840, 398]], pill: [650], wr: 330, wf: 930 },
  hatch: { body: [[195, 545], [188, 450], [205, 330], [260, 300], [720, 295], [840, 400], [1070, 420], [1100, 455], [1105, 545]], glass: [[262, 395], [277, 318], [715, 312], [815, 398]], pill: [400, 600], wr: 340, wf: 925 },
  suv: { body: [[175, 545], [170, 330], [190, 285], [760, 280], [850, 385], [1080, 400], [1110, 440], [1112, 545]], glass: [[200, 380], [205, 300], [750, 296], [830, 385]], pill: [380, 590], wr: 330, wf: 935 },
  van: { body: [[175, 560], [170, 250], [190, 215], [900, 212], [1000, 300], [1090, 370], [1110, 420], [1112, 560]], glass: [[200, 330], [205, 235], [890, 232], [975, 310], [975, 330]], pill: [420, 660, 860], wr: 320, wf: 965 },
  pickup: { body: [[175, 545], [172, 400], [600, 398], [610, 300], [640, 288], [800, 288], [880, 395], [1080, 410], [1110, 445], [1112, 545]], glass: [[618, 395], [640, 305], [795, 303], [862, 393]], pill: [], wr: 330, wf: 935 },
  besouro: { body: [[200, 545], [185, 470], [210, 380], [330, 300], [470, 255], [640, 250], [780, 300], [870, 400], [1010, 430], [1080, 470], [1095, 545]], glass: [[360, 385], [480, 275], [640, 272], [760, 318], [825, 390]], pill: [600], wr: 320, wf: 905, rear: true, chrome: true },
  perua: { body: [[180, 560], [175, 250], [205, 210], [1030, 208], [1080, 240], [1100, 330], [1105, 560]], glass: [[200, 320], [210, 228], [1020, 226], [1070, 250], [1080, 320]], pill: [440, 700, 940], wr: 320, wf: 965, rear: true, chrome: true, twoTone: true },
  quadradinho: { body: [[180, 545], [175, 430], [200, 420], [260, 330], [300, 312], [740, 312], [850, 410], [1090, 422], [1100, 450], [1102, 545]], glass: [[270, 410], [300, 330], [735, 328], [825, 410]], pill: [520], wr: 330, wf: 925, molding: true },
};

function smooth(g, pts) { // caminho arredondado pelos pontos médios
  const n = pts.length; g.beginPath();
  const m = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  const s = m(n - 1); g.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) { const e = m(i); g.quadraticCurveTo(pts[i][0], pts[i][1], e[0], e[1]); }
  g.closePath();
}
function layout(K) {
  const side = K.rear ? -1 : 1;
  const E = { x: K.rear ? K.wr - 10 : K.wf + 10, y: 468 };
  const near = [{ x: K.wr, y: WY }, { x: K.wf, y: WY }];
  const far = near.map((p) => ({ x: p.x - 34, y: p.y - 20 }));
  return { side, E, tires: [near[0], near[1], far[0], far[1]], bat: { x: E.x - side * 125 * U, y: E.y - 12 * U }, pul: { x: E.x + side * 80 * U, cam: E.y - 38 * U, crank: E.y + 6 * U } };
}

// ---------- carro pintado de lado ----------
function paintCar(g, rng, K, color) {
  const L = layout(K);
  contact(g, 640, GROUND + 4, 520, 26, 0.6);
  // rodas de trás (lado oposto) apagadas
  for (const t of L.tires.slice(2)) { g.beginPath(); g.arc(t.x, t.y, WR, 0, TAU); g.fillStyle = '#140e0c'; g.fill(); }
  // carroceria
  smooth(g, K.body); g.fillStyle = vgrad(g, 200, 560, color, 0.3, -0.42); g.fill();
  if (K.twoTone) { g.save(); smooth(g, K.body); g.clip(); g.fillStyle = vgrad(g, 200, 390, '#f4efe6', 0.1, -0.15); g.fillRect(0, 0, W, 392); g.restore(); }
  g.save(); smooth(g, K.body); brushIn(g, rng, 160, 200, 960, 370, color, 1); g.restore();
  g.save(); smooth(g, K.body); g.clip(); const sh = g.createLinearGradient(0, 470, 0, 560); sh.addColorStop(0, 'rgba(30,14,8,0)'); sh.addColorStop(1, 'rgba(30,14,8,.45)'); g.fillStyle = sh; g.fillRect(0, 470, W, 100);
  g.fillStyle = 'rgba(255,236,200,.35)'; g.fillRect(0, 438, W, 6); g.restore();
  // vidros
  smooth(g, K.glass); const gl = g.createLinearGradient(0, 220, 0, 410); gl.addColorStop(0, '#f8d39a'); gl.addColorStop(0.5, '#d39a78'); gl.addColorStop(1, '#5d4038'); g.fillStyle = gl; g.fill();
  g.save(); smooth(g, K.glass); g.clip(); g.globalAlpha = 0.4; g.fillStyle = '#fff3d6';
  for (const x of [K.glass[1][0] + 60, K.glass[1][0] + 200]) { g.beginPath(); g.moveTo(x, 200); g.lineTo(x + 40, 200); g.lineTo(x - 60, 420); g.lineTo(x - 100, 420); g.fill(); }
  g.globalAlpha = 1; for (const x of K.pill) { g.fillStyle = vgrad(g, 220, 410, shade(color, K.twoTone ? 0.6 : -0.1)); g.fillRect(x - 9, 200, 18, 220); }
  g.restore(); smooth(g, K.glass); ink(g, 2.4);
  // adesivo do Brasil no vidro de trás
  const sx = K.glass[0][0] + 40, sy = K.glass[0][1] - 26;
  g.fillStyle = '#009c3b'; g.fillRect(sx - 16, sy - 10, 32, 21); g.fillStyle = '#ffdf00'; g.beginPath(); g.moveTo(sx, sy - 8); g.lineTo(sx + 13, sy); g.lineTo(sx, sy + 9); g.lineTo(sx - 13, sy); g.fill(); g.fillStyle = '#002776'; g.beginPath(); g.arc(sx, sy, 4.5, 0, TAU); g.fill();
  // portas, maçaneta, frisos
  const doorX = K.pill.length ? K.pill : [640];
  g.strokeStyle = 'rgba(29,20,16,.6)'; g.lineWidth = 2.4; for (const x of doorX) { g.beginPath(); g.moveTo(x, 410); g.lineTo(x + 4, 540); g.stroke(); }
  for (const x of doorX) { g.beginPath(); g.roundRect(x - 64, 452, 36, 10, 5); g.fillStyle = '#d6dcde'; g.fill(); ink(g, 1.4); }
  if (K.molding) { g.fillStyle = '#2b2422'; g.fillRect(190, 478, 900, 14); }
  if (K.chrome) chromeBar(g, 200, 470, 880, 6, 3);
  // faróis, lanternas, para-choques
  const fx = K.body[K.body.length - 2][0], rx = K.body[1][0];
  if (K.chrome) roundLamp(g, fx - 34, 440, 18); else { g.beginPath(); g.roundRect(fx - 46, 428, 44, 22, 8); g.fillStyle = '#fff0c8'; g.fill(); ink(g, 1.8); }
  g.beginPath(); g.roundRect(rx - 2, 430, 22, 34, 6); g.fillStyle = '#c7453b'; g.fill(); ink(g, 1.6);
  if (K.chrome) { chromeBar(g, fx - 40, 508, 64, 16, 6); chromeBar(g, rx - 24, 508, 60, 16, 6); }
  else { g.fillStyle = '#2b2422'; g.beginPath(); g.roundRect(fx - 50, 505, 62, 26, 8); g.fill(); g.beginPath(); g.roundRect(rx - 16, 505, 56, 26, 8); g.fill(); }
  smooth(g, K.body); ink(g, 3);
  // caixas de roda e rodas da frente (deste lado)
  for (const t of L.tires.slice(0, 2)) {
    g.beginPath(); g.arc(t.x, t.y, WR + 12, Math.PI, 0); g.lineTo(t.x + WR + 12, t.y + 10); g.lineTo(t.x - WR - 12, t.y + 10); g.closePath(); g.fillStyle = '#1d1410'; g.fill();
    const tg = g.createRadialGradient(t.x - 18, t.y - 18, 10, t.x, t.y, WR); tg.addColorStop(0, '#4a3d37'); tg.addColorStop(0.8, '#2a211e'); tg.addColorStop(1, '#120c0a');
    g.beginPath(); g.arc(t.x, t.y, WR, 0, TAU); g.fillStyle = tg; g.fill(); ink(g, 2.4);
    const rg = g.createRadialGradient(t.x + 10, t.y - 10, 4, t.x, t.y, 40); rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.6, '#a9b0b2'); rg.addColorStop(1, '#5f6668');
    g.beginPath(); g.arc(t.x, t.y, K.chrome ? 36 : 40, 0, TAU); g.fillStyle = rg; g.fill(); ink(g, 1.8);
    if (!K.chrome) for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; g.beginPath(); g.arc(t.x + Math.cos(a) * 24, t.y + Math.sin(a) * 24, 6, 0, TAU); g.fillStyle = '#3b3d40'; g.fill(); }
    g.globalAlpha = 0.3; g.strokeStyle = '#fff1d6'; g.lineWidth = 4; g.beginPath(); g.arc(t.x, t.y, WR - 10, -1.2, 0); g.stroke(); g.globalAlpha = 1;
  }
}

// ---------- tripas em raio-X ----------
function paintXray(g, K, faults, pick) {
  const L = layout(K), E = L.E, s = L.side;
  let gr = g.createRadialGradient(640, 400, 40, 640, 400, 760); gr.addColorStop(0, '#174a78'); gr.addColorStop(1, '#06182c'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(120,200,255,.08)'; g.lineWidth = 1; for (let x = 0; x < W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const line = 'rgba(215,242,255,.9)', fill = 'rgba(170,225,255,.16)';
  const part = (path, f = fill, w = 2) => { path(); g.fillStyle = f; g.fill(); g.strokeStyle = line; g.lineWidth = w; g.stroke(); };
  g.save(); g.shadowColor = 'rgba(140,220,255,.9)'; g.shadowBlur = 12;
  smooth(g, K.body); g.fillStyle = 'rgba(120,200,255,.07)'; g.fill(); g.strokeStyle = 'rgba(190,235,255,.85)'; g.lineWidth = 3; g.stroke();
  smooth(g, K.glass); g.strokeStyle = 'rgba(190,235,255,.5)'; g.lineWidth = 2; g.stroke(); g.restore();
  // chassi, eixos, bancos, volante, escapamento
  g.strokeStyle = 'rgba(190,235,255,.35)'; g.lineWidth = 6; g.beginPath(); g.moveTo(200, 535); g.lineTo(1080, 535); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.moveTo(E.x, E.y + 40); g.bezierCurveTo(700, 560, 400, 560, 180, 548); g.stroke();
  for (const x of [520, 700]) { g.beginPath(); g.roundRect(x, 400, 70, 22, 8); g.moveTo(x + 8, 400); g.lineTo(x - 6, 320); g.strokeStyle = 'rgba(190,235,255,.3)'; g.lineWidth = 8; g.stroke(); }
  // pneus: os 2 do outro lado mais apagados
  L.tires.forEach((t, i) => {
    g.globalAlpha = i >= 2 ? 0.5 : 1;
    part(() => { g.beginPath(); g.arc(t.x, t.y, WR, 0, TAU); g.arc(t.x, t.y, WR - 18, 0, TAU, true); }, 'rgba(170,225,255,.22)', 2);
    g.beginPath(); g.arc(t.x, t.y, 36, 0, TAU); g.strokeStyle = line; g.lineWidth = 2; g.stroke();
    for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; g.beginPath(); g.moveTo(t.x, t.y); g.lineTo(t.x + Math.cos(a) * 36, t.y + Math.sin(a) * 36); g.stroke(); }
    g.globalAlpha = 1;
  });
  if (faults.has('tire')) { // prego
    const t = L.tires[pick.tire], a = pick.tire >= 2 ? -2.3 : -1.1 - Math.random() * 0.8 + (pick.tire === 0 ? 2.5 : 0);
    const px = t.x + Math.cos(a) * (WR - 6), py = t.y + Math.sin(a) * (WR - 6);
    g.save(); g.translate(px, py); g.rotate(a + Math.PI); g.fillStyle = '#e6f2f8'; g.strokeStyle = '#06182c'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(-6, -3); g.lineTo(26, -1.5); g.lineTo(32, 0); g.lineTo(26, 1.5); g.lineTo(-6, 3); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(-7, 0, 3, 8, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
    pick.nail = { x: px, y: py };
  }
  // motor
  const u = U;
  part(() => rr(g, E.x - 60 * u, E.y - 30 * u, 120 * u, 42 * u, 6)); // bloco
  for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(E.x - 52 * u + i * 27 * u, E.y - 26 * u, 22 * u, 30 * u, 4); g.strokeStyle = 'rgba(215,242,255,.5)'; g.lineWidth = 1.5; g.stroke(); }
  part(() => rr(g, E.x - 62 * u, E.y - 46 * u, 124 * u, 12 * u, 4)); // cabeçote
  // junta
  if (faults.has('head')) {
    g.fillStyle = '#0a0503'; g.fillRect(E.x - 62 * u, E.y - 34 * u, 124 * u, 4 * u);
    const hg = g.createRadialGradient(E.x, E.y - 32 * u, 2, E.x, E.y - 32 * u, 40); hg.addColorStop(0, 'rgba(255,140,60,.9)'); hg.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = hg; g.fillRect(E.x - 40, E.y - 32 * u - 14, 80, 28);
    g.fillStyle = '#0a0503'; g.fillRect(E.x - 14, E.y - 35 * u, 28, 6 * u);
  } else { g.fillStyle = 'rgba(215,242,255,.75)'; g.fillRect(E.x - 62 * u, E.y - 34 * u, 124 * u, 3 * u); }
  // velas
  for (let i = 0; i < 4; i++) {
    const x = E.x - 45 * u + i * 30 * u, bad = faults.has('spark') && i === pick.plug;
    g.beginPath(); g.roundRect(x - 5, E.y - 62 * u, 10, 16 * u, 3);
    if (bad) { const sg = g.createRadialGradient(x, E.y - 50 * u, 2, x, E.y - 50 * u, 22); sg.addColorStop(0, 'rgba(0,0,0,.95)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = '#050302'; g.fill(); g.fillStyle = sg; g.fillRect(x - 22, E.y - 72 * u, 44, 44); }
    else { g.fillStyle = 'rgba(230,248,255,.85)'; g.fill(); }
    g.strokeStyle = line; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x - 5, E.y - 62 * u, 10, 16 * u, 3); g.stroke();
  }
  // cárter
  const pan = () => { g.beginPath(); g.moveTo(E.x - 55 * u, E.y + 12 * u); g.lineTo(E.x + 55 * u, E.y + 12 * u); g.lineTo(E.x + 46 * u, E.y + 34 * u); g.lineTo(E.x - 46 * u, E.y + 34 * u); g.closePath(); };
  if (faults.has('oil')) {
    part(pan, 'rgba(20,12,6,.95)', 2);
    g.save(); pan(); g.clip(); for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(E.x - 50 * u + Math.random() * 100 * u, E.y + 16 * u + Math.random() * 16 * u, 3 + Math.random() * 6, 0, TAU); g.fillStyle = 'rgba(70,45,15,.9)'; g.fill(); } g.restore();
  } else { part(pan); g.save(); pan(); g.clip(); g.fillStyle = 'rgba(255,215,120,.35)'; g.fillRect(E.x - 60 * u, E.y + 24 * u, 120 * u, 12 * u); g.restore(); }
  // correia e polias
  const P = L.pul, rC = 13 * u, rK = 16 * u;
  const beltPath = () => { g.beginPath(); g.moveTo(P.x - rC, P.cam); g.lineTo(P.x - rK, P.crank); g.arc(P.x, P.crank, rK, Math.PI, 0, true); g.lineTo(P.x + rC, P.cam); g.arc(P.x, P.cam, rC, 0, Math.PI, true); g.closePath(); };
  beltPath(); g.strokeStyle = faults.has('belt') ? 'rgba(200,220,235,.8)' : 'rgba(225,248,255,.95)'; g.lineWidth = 5; g.stroke();
  for (const [y, r] of [[P.cam, rC], [P.crank, rK]]) { g.beginPath(); g.arc(P.x, y, r - 3, 0, TAU); g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.lineWidth = 1.5; g.stroke(); }
  if (faults.has('belt')) {
    g.strokeStyle = '#ff5a3c'; g.lineWidth = 2.5;
    for (const [x, y] of [[P.x - rK, P.crank - 14], [P.x + rC + 1, P.cam + 12], [P.x - rC - 1, P.cam + 18], [P.x + rK, P.crank - 6]]) { g.beginPath(); g.moveTo(x - 6, y - 6); g.lineTo(x + 3, y - 2); g.lineTo(x - 3, y + 2); g.lineTo(x + 6, y + 6); g.stroke(); }
    g.fillStyle = '#06182c'; g.fillRect(P.x + rC - 4, P.cam + 26, 9, 7);
  }
  // bateria
  const B = L.bat;
  part(() => rr(g, B.x - 24 * u, B.y - 18 * u, 48 * u, 36 * u, 4));
  for (const dx of [-12, 12]) { g.fillStyle = line; g.fillRect(B.x + dx * u - 4, B.y - 18 * u - 6, 8, 6); }
  const low = faults.has('battery');
  g.strokeStyle = low ? '#ff5a3c' : '#7dffb0'; g.lineWidth = 2; g.strokeRect(B.x - 15, B.y - 7, 26, 14); g.fillStyle = g.strokeStyle; g.fillRect(B.x + 11, B.y - 3, 3, 6);
  if (low) g.fillRect(B.x - 13, B.y - 5, 5, 10); else for (let k = 0; k < 4; k++) g.fillRect(B.x - 13 + k * 6, B.y - 5, 4, 10);
  // ---- peças novas: freio (roda da frente), radiador (bico), lâmpada (farol), filtro de ar (do lado do motor)
  const fx = K.body[K.body.length - 2][0], FT = L.tires[1], RED = '#ff5a3c';
  L.brake = { x: FT.x + 22, y: FT.y - 26 };
  part(() => { g.beginPath(); g.arc(FT.x, FT.y, 30, 0, TAU); }, 'rgba(170,225,255,.12)', 1.5); // disco
  part(() => rr(g, L.brake.x - 9, L.brake.y - 16, 18, 32, 4));                                   // pinça
  if (faults.has('brake')) { g.strokeStyle = RED; g.lineWidth = 2.5; g.beginPath(); g.moveTo(L.brake.x - 4, L.brake.y - 12); g.lineTo(L.brake.x - 4, L.brake.y + 12); g.stroke(); g.fillStyle = RED; for (let k = 0; k < 4; k++) g.fillRect(L.brake.x + 10 + k * 4, L.brake.y - 8 + k * 5, 3, 2); }
  else { g.fillStyle = 'rgba(215,242,255,.8)'; g.fillRect(L.brake.x - 6, L.brake.y - 12, 4, 24); }
  L.rad = { x: fx - 78, y: 470 };
  part(() => rr(g, L.rad.x - 10, L.rad.y - 36, 20, 72, 3));
  for (let k = -30; k <= 30; k += 6) { g.strokeStyle = 'rgba(215,242,255,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(L.rad.x - 8, L.rad.y + k); g.lineTo(L.rad.x + 8, L.rad.y + k); g.stroke(); }
  g.strokeStyle = faults.has('radiator') ? RED : line; g.lineWidth = 4; g.beginPath(); g.moveTo(L.rad.x - 10, L.rad.y - 24); g.bezierCurveTo(L.rad.x - 40, L.rad.y - 40, E.x + 40, E.y - 40, E.x + 50, E.y - 20); g.stroke();
  if (faults.has('radiator')) { g.fillStyle = '#7dffb0'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(L.rad.x - 24 + k * 3, L.rad.y - 14 + k * 14, 3, 5, 0, 0, TAU); g.fill(); } }
  L.lamp = { x: fx - 26, y: 440 };
  g.beginPath(); g.arc(L.lamp.x, L.lamp.y, 18, 0, TAU); g.strokeStyle = line; g.lineWidth = 1.5; g.stroke();
  g.beginPath(); g.ellipse(L.lamp.x, L.lamp.y, 6, 9, 0, 0, TAU); g.fillStyle = faults.has('lamp') ? 'rgba(20,12,6,.8)' : 'rgba(255,250,200,.9)'; g.fill(); g.stroke();
  if (faults.has('lamp')) { g.strokeStyle = RED; g.lineWidth = 2; g.beginPath(); g.moveTo(L.lamp.x - 4, L.lamp.y - 2); g.lineTo(L.lamp.x - 1, L.lamp.y + 2); g.moveTo(L.lamp.x + 1, L.lamp.y - 3); g.lineTo(L.lamp.x + 4, L.lamp.y + 1); g.stroke(); }
  else { g.strokeStyle = '#ffe08a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(L.lamp.x - 3, L.lamp.y); g.lineTo(L.lamp.x + 3, L.lamp.y); g.stroke(); }
  L.air = { x: E.x - s * 88 * u, y: E.y - 22 * u };
  part(() => { g.beginPath(); g.arc(L.air.x, L.air.y, 16 * u, 0, TAU); }, faults.has('airfilter') ? 'rgba(40,24,12,.9)' : fill, 2);
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.strokeStyle = faults.has('airfilter') ? 'rgba(120,80,40,.9)' : 'rgba(215,242,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(L.air.x, L.air.y); g.lineTo(L.air.x + Math.cos(a) * 14 * u, L.air.y + Math.sin(a) * 14 * u); g.stroke(); }
  // marquinhas de "raio-x"
  label(g, 'RX-3000', 1180, 690, { size: 12, color: 'rgba(190,235,255,.5)', stroke: null });
  return L;
}

export async function runXray(opts = {}) {
  const { container, car = {}, faults = [], upgrades = {}, gfx = 'high', emitSfx = () => {} } = opts;
  const real = new Set((faults || []).filter((f) => IDS.includes(f)));
  const kind = KIND_BY_MODEL[car && car.model] || 'sedan';
  const K = KINDS[kind] || KINDS.sedan;
  const color = (car && car.color) || '#2ec4d6';
  let S;
  try { S = createStage({ container, gfx, emitSfx, upgrades, title: 'Raio-X', steps: [], par: 999, hud: 'xray' }); }
  catch (e) { console.warn('[raio-x] sem canvas', e); return { found: [...real], wrong: [], cancelled: false }; }
  const found = [], wrong = [];
  const total = real.size;
  const upd = () => S.setStepText(`Achados ${found.length}/${total}`);
  upd();
  const scanner = !!(upgrades && upgrades.scanner);
  const LR = scanner ? 135 : 95, RANGE = scanner ? 380 : 240;
  const pick = { plug: Math.floor(Math.random() * 4), tire: Math.floor(Math.random() * 2) }; // prego só nos pneus visíveis (lado de cá)
  S.setBg(S.paintBg((g, rng) => {
    backdrop(g, rng, '#e7b98c', '#c98f66', 1);
    g.strokeStyle = 'rgba(120,60,30,.2)'; g.lineWidth = 2; for (let y = 30; y < GROUND; y += 36) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,230,170,.2)'; g.beginPath(); g.moveTo(1000 + i * 60, 0); g.lineTo(1050 + i * 60, 0); g.lineTo(900 + i * 80, GROUND); g.lineTo(850 + i * 80, GROUND); g.fill(); }
    fillShaded(g, rng, rect(0, GROUND - 20, W, H - GROUND + 20), '#a5806a', { dir: 'v', ink: false, brush: 1.2 });
    grime(g, rng, 100, GROUND, 1100, 60, 8, 0.3);
    paintCar(g, rng, K, color);
    warmLight(g, 0.8);
  }));
  let L;
  const xr = S.paintBg((g) => { L = paintXray(g, K, real, pick); });
  const E = L.E, u = U;
  // pontos clicáveis (retângulos ou círculos), por peça
  const spots = [
    { id: 'spark', x: E.x, y: E.y - 54 * u, hw: 62 * u, hh: 10 * u },
    { id: 'head', x: E.x, y: E.y - 36 * u, hw: 64 * u, hh: 8 * u },
    { id: 'oil', x: E.x, y: E.y + 23 * u, hw: 56 * u, hh: 12 * u },
    { id: 'belt', x: L.pul.x, y: (L.pul.cam + L.pul.crank) / 2, hw: 20 * u, hh: 38 * u },
    { id: 'battery', x: L.bat.x, y: L.bat.y, hw: 26 * u, hh: 20 * u },
    { id: 'brake', x: L.brake.x, y: L.brake.y, hw: 12, hh: 18 },
    { id: 'radiator', x: L.rad.x, y: L.rad.y, hw: 13, hh: 38 },
    { id: 'lamp', x: L.lamp.x, y: L.lamp.y, hw: 18, hh: 18 },
    { id: 'airfilter', x: L.air.x, y: L.air.y, hw: 17 * u, hh: 17 * u },
    ...L.tires.slice(0, 2).map((t, i) => ({ id: 'tire', x: t.x, y: t.y, r: WR, far: false, i })),
  ];
  const near = L.tires.slice(0, 2);
  const dist = (s, p) => {
    if (s.r) { if (s.far && near.some((n) => Math.hypot(p.x - n.x, p.y - n.y) < WR * 0.85)) return 1e9; return Math.max(0, Math.hypot(p.x - s.x, p.y - s.y) - s.r); }
    return Math.hypot(Math.max(0, Math.abs(p.x - s.x) - s.hw), Math.max(0, Math.abs(p.y - s.y) - s.hh));
  };
  const spotAt = (p) => { let best = null, bd = 16; for (const s of spots) { const d = dist(s, p); if (d < bd || (d === 0 && best && bd === 0 && (s.hw || 99) < (best.hw || 99))) { best = s; bd = d; } } return best; };
  const target = (id) => { if (id === 'tire') return pick.nail || L.tires[pick.tire]; const s = spots.find((q) => q.id === id); return { x: s.x, y: s.y }; };

  // lente
  const lens = { x: 640, y: 300, wob: 0, led: 0 };
  let ac = null, armed = false, beepT = 0, near01 = 0;
  const beep = () => {
    lens.led = 1;
    if (!armed) return;
    try {
      if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) { armed = false; return; } ac = new A(); }
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime, o = ac.createOscillator(), gn = ac.createGain();
      o.type = 'square'; o.frequency.value = 1400 + Math.random() * 300;
      gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.045, t + 0.003); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      o.connect(gn); gn.connect(ac.destination); o.start(t); o.stop(t + 0.04);
    } catch (e) { armed = false; }
  };
  const meter = document.createElement('div');
  meter.style.cssText = 'width:clamp(110px,16vw,180px);font:400 11px/14px Bungee,Impact,sans-serif;color:#ffdf00';
  meter.innerHTML = 'Contador<div style="height:16px;border:3px solid #1d1410;border-radius:8px;background:#e9e0cf;overflow:hidden"><i style="display:block;height:100%;width:0;background:linear-gradient(90deg,#009c3b,#ffdf00,#c8282a);transition:width .1s"></i></div>';
  S.extraEl.append(meter);
  const meterBar = meter.querySelector('i');
  S.say('Arrasta a lente pelo carro. Bipou rápido? Clica no defeito!');
  S.cursor = null;
  S.tick((dt) => {
    let d = 1e9;
    for (const id of real) if (!found.includes(id)) { const t = target(id); d = Math.min(d, Math.hypot(t.x - lens.x, t.y - lens.y)); }
    near01 = d < RANGE ? 1 - d / RANGE : 0;
    meterBar.style.width = near01 * 100 + '%';
    if (near01 > 0) { beepT -= dt; if (beepT <= 0) { beepT = lerp(0.65, 0.06, near01); beep(); } }
    lens.wob = Math.max(0, lens.wob - dt * 1.8); lens.led = Math.max(0, lens.led - dt * 8);
  });
  const stamps = [];
  S.overlay((g, t) => {
    const x = lens.x + Math.sin(lens.wob * 40) * 14 * lens.wob, y = lens.y, r = LR;
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    g.drawImage(xr, 0, 0, W, H);
    if (real.has('head') && !S.low) { // fumacinha da junta queimada
      g.strokeStyle = 'rgba(220,235,245,.55)'; g.lineWidth = 3; g.lineCap = 'round';
      for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1, bx = E.x - 20 + k * 20, by = E.y - 40 * u - ph * 70; g.globalAlpha = 1 - ph; g.beginPath(); g.moveTo(bx, by + 30); g.bezierCurveTo(bx + 12, by + 18, bx - 12, by + 8, bx + Math.sin(t * 3 + k) * 8, by); g.stroke(); }
      g.globalAlpha = 1;
    }
    if (real.has('battery') && Math.sin(t * 8) > 0) label(g, '!', L.bat.x, L.bat.y - 40, { size: 20, color: '#ff5a3c', stroke: '#06182c', sw: 3 });
    const sy = y - r + ((t * 140) % (2 * r)); const sg = g.createLinearGradient(0, sy - 14, 0, sy + 14); sg.addColorStop(0, 'rgba(160,230,255,0)'); sg.addColorStop(0.5, 'rgba(160,230,255,.22)'); sg.addColorStop(1, 'rgba(160,230,255,0)'); g.fillStyle = sg; g.fillRect(x - r, sy - 14, 2 * r, 28);
    g.restore();
    // aro, cabo, LED, reflexo
    g.save(); g.lineCap = 'round';
    g.strokeStyle = '#1d1410'; g.lineWidth = 26; g.beginPath(); g.moveTo(x + r * 0.75, y + r * 0.75); g.lineTo(x + r * 1.25, y + r * 1.25); g.stroke();
    g.strokeStyle = '#f1c43c'; g.lineWidth = 19; g.stroke();
    g.beginPath(); g.arc(x, y, r + 7, 0, TAU); g.strokeStyle = '#1d1410'; g.lineWidth = 20; g.stroke();
    const rg = g.createLinearGradient(x - r, y - r, x + r, y + r); rg.addColorStop(0, '#5f6668'); rg.addColorStop(0.5, '#e8eced'); rg.addColorStop(1, '#7d8285');
    g.strokeStyle = rg; g.lineWidth = 13; g.stroke();
    g.beginPath(); g.arc(x + r * 1.02, y + r * 1.02, 7, 0, TAU); g.fillStyle = lens.led > 0.1 ? '#ff5a3c' : '#5a1f18'; g.fill(); g.strokeStyle = '#1d1410'; g.lineWidth = 2; g.stroke();
    g.globalAlpha = 0.35; g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r - 12, -2.6, -1.7); g.stroke();
    g.restore();
  });
  S.overlay((g) => {
    for (const s of stamps) {
      const e = Math.min(1, (S.anim - s.t) / 0.25), k = s.big ? lerp(2.4, 1, eBack(e)) : lerp(2, 1, eBack(e));
      if (s.fade && S.anim - s.t > 1.2) continue;
      g.save(); g.translate(s.x, s.y); g.rotate(s.rot); g.scale(k, k); g.globalAlpha = 0.92 * Math.min(1, e * 2);
      g.font = `${s.size}px 'Bungee', Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const w = g.measureText(s.text).width + 22, h = s.size + 14;
      g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 8); g.fillStyle = s.bg; g.fill(); g.strokeStyle = s.col; g.lineWidth = 4; g.stroke();
      g.fillStyle = s.col; g.fillText(s.text, 0, 2); g.restore();
    }
  });
  const stamp = (text, x, y, o = {}) => stamps.push({ text, x: clamp(x, 120, W - 120), y: clamp(y, 40, H - 40), t: S.anim, rot: o.rot ?? (Math.random() - 0.5) * 0.4, size: o.size || 24, col: o.col || '#c8282a', bg: o.bg || 'rgba(255,245,225,.8)', big: o.big, fade: o.fade });

  try {
    if (!total) { await S.wait(600); }
    else await S.task((done) => {
      const off = S.setInput({
        hover(p) { lens.x = p.x; lens.y = p.y; },
        down(p) { lens.x = p.x; lens.y = p.y; armed = true; },
        move(p) { lens.x = p.x; lens.y = p.y; },
        up(p, e, moved) {
          if (moved > 12) return;
          const s = spotAt(p);
          if (!s) { S.pop('Aí não tem peça nenhuma.', 'info', 900); S.sfx('clique'); return; }
          if (real.has(s.id) && (s.id !== 'tire' || s.i === pick.tire)) {
            if (found.includes(s.id)) { S.pop('Esse já foi!', 'info', 900); return; }
            found.push(s.id); upd();
            stamp('ACHEI!', p.x, p.y - 40, {}); S.boom(NAMES[s.id].toUpperCase() + '!', p.x + 90, p.y - 100, { size: 22 });
            S.good(`Achou: ${NAMES[s.id]}!`); S.shake(0.15);
            if (found.length >= total) setTimeout(() => done(), 500);
          } else {
            if (!real.has(s.id) && !wrong.includes(s.id)) wrong.push(s.id);
            lens.wob = 1; S.shake(0.3); S.sfx('erro'); S.pop(s.id === 'tire' && real.has('tire') ? 'Esse pneu tá bom, é outro!' : `ops… ${NAMES[s.id]} tá boa!`, 'bad', 1300);
            stamp('ops', p.x, p.y - 30, { col: '#7d8285', bg: 'rgba(240,240,240,.7)', size: 18, fade: true });
          }
        },
      });
      return off;
    });
    stamp('DIAGNÓSTICO COMPLETO!', 640, 150, { size: 40, col: '#009c3b', bg: 'rgba(247,232,184,.95)', rot: -0.06, big: true });
    S.sfx('sucesso'); S.say('Tudo achado. Bora consertar!'); S.extraEl.replaceChildren();
    await S.wait(1700);
    return { found, wrong, cancelled: false };
  } catch (e) {
    if (e instanceof Cancelled) return { found: [], wrong: [], cancelled: true };
    console.error('[raio-x]', e);
    return { found: [...real], wrong, cancelled: false };
  } finally {
    try { ac && ac.close(); } catch (e) { /* */ }
    S.dispose();
  }
}
