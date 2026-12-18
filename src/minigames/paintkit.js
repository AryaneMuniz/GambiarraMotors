// Palco 2D pintado dos consertos (dono: consertos). Canvas 2D só, sem WebGL.
// Mesma pintura do ambiente.js: pincel, volume, contorno marrom, luz quente vindo da direita.
// Layout em 3 faixas que nunca se sobrepõem: HUD em cima / área de jogo / dica embaixo.
// A cena (1280x720 lógicos) cabe inteira (contain) na área de jogo. Desistir cancela tudo (Cancelled).
import { C, shade, jitter, poly, rect, line, outline, paint, brushIn, fillShaded, box3, cyl, contact, tireFlat } from '../scene/ambiente.js';
import { makeRng } from '../core/rng.js';
import { Px } from '../scene/oficina-pixel.js';
export { Px };
// pixel art nativa nos consertos: 1 pixel = PU pontos da cena (1280x720 vira 320x180)
export const PU = 4;
export { C, shade, jitter, poly, rect, line, outline, paint, brushIn, fillShaded, box3, cyl, contact, tireFlat, makeRng };

export const W = 1280, H = 720;
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const eio = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
export const eOut = (k) => 1 - (1 - k) * (1 - k);
export const eIn = (k) => k * k;
export const eBack = (k) => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export class Cancelled extends Error { constructor() { super('cancelado'); this.name = 'Cancelled'; } }

// ---------- pincel extra (close-ups) ----------
export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
export function hgrad(g, x0, x1, col, dark = -0.4, light = 0.22) {
  const gr = g.createLinearGradient(x0, 0, x1, 0);
  gr.addColorStop(0, shade(col, dark)); gr.addColorStop(0.55, col); gr.addColorStop(0.82, shade(col, light)); gr.addColorStop(1, shade(col, dark * 0.4));
  return gr;
}
export function vgrad(g, y0, y1, col, light = 0.22, dark = -0.38) {
  const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, shade(col, light)); gr.addColorStop(0.5, col); gr.addColorStop(1, shade(col, dark)); return gr;
}
export function ink(g, w = 2.2, a = 0.85) { g.save(); g.strokeStyle = C.ink; g.globalAlpha = a; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); g.restore(); }
// bloco com face de cima e lateral direita (luz da direita)
export function slab(g, rng, x, y, w, h, d, col, { brush = 0.7 } = {}) {
  const dx = d * 0.55;
  fillShaded(g, rng, [[x, y], [x + w, y], [x + w + dx, y - d], [x + dx, y - d]], shade(col, 0.2), { dir: 'v', brush: brush * 0.6 });
  fillShaded(g, rng, [[x + w, y], [x + w + dx, y - d], [x + w + dx, y + h - d], [x + w, y + h]], shade(col, 0.08), { brush: brush * 0.5, dark: -0.1, light: 0.2 });
  fillShaded(g, rng, rect(x, y, w, h), col, { brush });
}
// painel metálico arredondado com pincel
export function metal(g, rng, x, y, w, h, col, r = 8, { brush = 0.6, dir = 'h' } = {}) {
  g.save(); rr(g, x, y, w, h, r); g.fillStyle = dir === 'h' ? hgrad(g, x, x + w, col) : vgrad(g, y, y + h, col); g.fill();
  if (brush) { rr(g, x, y, w, h, r); brushIn(g, rng, x, y, w, h, col, brush); }
  rr(g, x, y, w, h, r); ink(g, 2); g.restore();
}
// porca sextavada vista de frente, em (0,0)
export function hexNut(g, r, col = '#a9b0b2', { washer = true } = {}) {
  g.save();
  if (washer) { g.beginPath(); g.arc(1, 2, r * 1.28, 0, TAU); g.fillStyle = 'rgba(40,20,10,.35)'; g.fill(); g.beginPath(); g.arc(0, 0, r * 1.22, 0, TAU); g.fillStyle = hgrad(g, -r, r, shade(col, -0.15)); g.fill(); ink(g, 1.4); }
  g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + Math.PI / 6; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath();
  const gr = g.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, shade(col, -0.45)); gr.addColorStop(0.55, col); gr.addColorStop(0.8, shade(col, 0.45)); gr.addColorStop(1, shade(col, -0.1));
  g.fillStyle = gr; g.fill(); ink(g, 1.8);
  g.strokeStyle = 'rgba(255,250,235,.55)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(r * 0.87, -r * 0.5); g.lineTo(r * 0.87, r * 0.5); g.stroke();
  g.beginPath(); g.arc(0, 0, r * 0.55, 0, TAU); g.fillStyle = shade(col, -0.25); g.fill(); g.strokeStyle = 'rgba(40,20,10,.5)'; g.lineWidth = 1; g.stroke();
  g.beginPath(); g.arc(0, 0, r * 0.3, 0, TAU); g.fillStyle = shade(col, -0.5); g.fill();
  g.restore();
}
// fundo pintado: gradiente + pinceladas
export function backdrop(g, rng, top, bottom, n = 1) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.beginPath(); g.rect(0, 0, W, H / 2); brushIn(g, rng, 0, 0, W, H / 2, top, n);
  g.beginPath(); g.rect(0, H / 2, W, H / 2); brushIn(g, rng, 0, H / 2, W, H / 2, bottom, n);
}
// manchas de graxa
export function grime(g, rng, x, y, w, h, n = 6, a = 0.25) {
  g.save(); for (let i = 0; i < n; i++) { const cx = x + rng() * w, cy = y + rng() * h, r = 6 + rng() * 22; const gr = g.createRadialGradient(cx, cy, 1, cx, cy, r * 1.4); gr.addColorStop(0, `rgba(30,18,12,${a})`); gr.addColorStop(1, 'rgba(30,18,12,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(cx, cy, r * 1.4, r, rng() * 3, 0, TAU); g.fill(); } g.restore();
}
// luz de fim de tarde vindo da janela (direita) + vinheta
export function warmLight(g, a = 1) {
  g.save();
  let gr = g.createRadialGradient(W * 0.92, H * 0.1, 40, W * 0.92, H * 0.1, W * 0.85);
  gr.addColorStop(0, `rgba(255,214,140,${0.28 * a})`); gr.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  gr = g.createRadialGradient(W / 2, H * 0.48, H * 0.42, W / 2, H * 0.5, W * 0.72);
  gr.addColorStop(0, 'rgba(40,18,8,0)'); gr.addColorStop(1, `rgba(40,18,8,${0.5 * a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.restore();
}
// cabo/mangueira grossa pintada (2, 3 ou 4 pontos)
export function hose(g, pts, w, col) {
  const path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); if (pts.length === 4) g.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]); else if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else g.lineTo(pts[1][0], pts[1][1]); };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  path(); g.strokeStyle = C.ink; g.globalAlpha = 0.9; g.lineWidth = w + 4; g.stroke(); g.globalAlpha = 1;
  path(); g.strokeStyle = col; g.lineWidth = w; g.stroke();
  g.translate(w * 0.15, -w * 0.2); path(); g.strokeStyle = shade(col, 0.4); g.globalAlpha = 0.5; g.lineWidth = Math.max(1, w * 0.25); g.stroke();
  g.restore();
}
export function label(g, txt, x, y, { size = 20, color = '#f4efe6', font = 'Bungee', align = 'center', stroke = C.ink, sw = 4, rot = 0 } = {}) {
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.font = `${size}px '${font}', Impact, 'Arial Black', sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
  if (stroke) { g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = sw; g.strokeText(txt, 0, 0); }
  g.fillStyle = color; g.fillText(txt, 0, 0); g.restore();
}
// pixel art: reduz o desenho pintado pra grade de u px e amplia sem suavizar
export const PXU = 3;
export function bakePixel(cv, u) {
  if (!(u > 1.2)) return cv;
  const w = Math.max(1, Math.round(cv.width / u)), h = Math.max(1, Math.round(cv.height / u));
  const t = document.createElement('canvas'); t.width = w; t.height = h;
  const tc = t.getContext('2d'); tc.imageSmoothingEnabled = true; tc.imageSmoothingQuality = 'high'; tc.drawImage(cv, 0, 0, w, h);
  const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false; c.drawImage(t, 0, 0, cv.width, cv.height);
  return cv;
}
export function makeSprite(w, h, fn, s = 1) {
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * s)); c.height = Math.max(1, Math.ceil(h * s));
  const g = c.getContext('2d'); g.setTransform(s, 0, 0, s, (w * s) / 2, (h * s) / 2); fn(g, w, h); c.lw = w; c.lh = h; return c;
}

// ---------- mãozinha de dica (imagem da Ary: assets/ui/mao.png, 14x31, ponta do dedo em cima no meio) ----------
const maoImg = typeof Image !== 'undefined' ? new Image() : null;
if (maoImg) maoImg.src = new URL('../../assets/ui/mao.png', import.meta.url).href; // funciona de qualquer página
function maoSprite() { // amplia sem suavizar pra ~120 unidades de altura; tipX = ponta do dedo
  if (!maoImg || !maoImg.complete || !maoImg.naturalWidth) return null;
  const s = 4, c = document.createElement('canvas'); c.width = maoImg.naturalWidth * s; c.height = maoImg.naturalHeight * s;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(maoImg, 0, 0, c.width, c.height);
  c.lw = c.width; c.lh = c.height; c.tipX = 6.5 * s; c.mao = true; return c;
}
// ---------- mão de luva e ferramentas (sprites) ----------
function drawGlove(g) { // ponta do indicador em (-35,-45)
  const cap = (x0, y0, x1, y1, w, col) => { g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const parts = (pad, col, cuff) => {
    cap(-35, -45, -8, -6, 17 + pad, col); cap(-12, 20, -30, 4, 16 + pad, col);
    for (const [x, y] of [[10, -14], [21, -5], [27, 8]]) { g.beginPath(); g.arc(x, y, 11 + pad / 2, 0, TAU); g.fillStyle = col; g.fill(); }
    g.beginPath(); g.ellipse(6, 10, 26 + pad / 2, 26 + pad / 2, -0.4, 0, TAU); g.fillStyle = col; g.fill();
    g.save(); g.translate(26, 38); g.rotate(-0.6); g.beginPath(); g.roundRect(-18 - pad / 2, -9 - pad / 2, 36 + pad, 20 + pad, 5); g.fillStyle = cuff; g.fill(); g.restore();
  };
  parts(5, C.ink, C.ink);
  parts(0, '#f2b33d', '#2f6fa3');
  g.globalAlpha = 0.5; cap(-31, -41, -14, -16, 4, '#fff1c9'); g.beginPath(); g.arc(14, 4, 9, -1.2, 0.4); g.strokeStyle = '#fff1c9'; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1;
  g.strokeStyle = 'rgba(90,50,20,.6)'; g.lineWidth = 1.5; for (const [x, y] of [[8, -6], [18, 2]]) { g.beginPath(); g.arc(x, y, 8, 2.2, 3.6); g.stroke(); }
}
function drawWrench(g) { // anel em (-100,0), cabo pra direita
  const col = '#c9cfd1';
  g.save(); g.translate(-100, 0);
  g.beginPath(); g.roundRect(8, -9, 150, 18, 8); g.fillStyle = vgrad(g, -9, 9, col, 0.5, -0.45); g.fill(); ink(g, 2);
  g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.arc(0, 0, 14, 0, TAU, true); g.fillStyle = vgrad(g, -26, 26, col, 0.5, -0.45); g.fill('evenodd'); ink(g, 2);
  g.beginPath(); g.moveTo(158, -16); g.lineTo(186, -22); g.lineTo(190, -8); g.lineTo(172, -6); g.lineTo(172, 6); g.lineTo(190, 8); g.lineTo(186, 22); g.lineTo(158, 16); g.closePath(); g.fillStyle = vgrad(g, -22, 22, col, 0.45, -0.45); g.fill(); ink(g, 2);
  label(g, 'GAMBIARRA', 84, 1, { size: 9, color: '#5d6466', stroke: null });
  g.globalAlpha = 0.6; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, -5); g.lineTo(150, -5); g.stroke();
  g.restore();
}
function drawGun(g) { // soquete em (-130,-40)
  g.save(); g.translate(-130, -40);
  g.beginPath(); g.roundRect(-8, -12, 26, 24, 4); g.fillStyle = vgrad(g, -12, 12, '#8d9496', 0.5, -0.4); g.fill(); ink(g, 2);
  g.beginPath(); g.roundRect(16, -26, 110, 52, 18); g.fillStyle = vgrad(g, -26, 26, '#f1c43c', 0.35, -0.35); g.fill(); ink(g, 2.4);
  g.beginPath(); g.moveTo(70, 20); g.lineTo(104, 20); g.lineTo(118, 96); g.lineTo(84, 96); g.closePath(); g.fillStyle = hgrad(g, 70, 118, '#2b2422'); g.fill(); ink(g, 2.4);
  g.beginPath(); g.roundRect(56, 24, 14, 26, 6); g.fillStyle = '#c7453b'; g.fill(); ink(g, 1.6);
  label(g, 'TURBO', 72, 0, { size: 14, color: '#1d1410', stroke: null });
  g.globalAlpha = 0.5; g.fillStyle = '#fff1c9'; g.fillRect(28, -20, 86, 6);
  g.restore();
}
function drawSpray(g) { // bico em (-55,-75)
  g.save(); g.translate(-55, -75);
  g.beginPath(); g.moveTo(-2, -4); g.lineTo(28, -12); g.lineTo(32, 6); g.lineTo(12, 10); g.closePath(); g.fillStyle = '#f1c43c'; g.fill(); ink(g, 2);
  g.beginPath(); g.moveTo(22, 6); g.lineTo(16, 34); g.lineTo(28, 34); g.closePath(); g.fillStyle = '#d9622b'; g.fill(); ink(g, 1.6);
  g.beginPath(); g.roundRect(14, 10, 40, 80, 10); g.fillStyle = hgrad(g, 14, 54, '#7fc3d8'); g.fill(); ink(g, 2.2);
  g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(19, 36, 30, 22); label(g, 'SABÃO', 34, 47, { size: 8, color: '#2f6fa3', stroke: null });
  g.restore();
}
function drawScraper(g) { // lâmina em (-100,0)
  g.save(); g.translate(-100, 0);
  g.beginPath(); g.moveTo(-4, -16); g.lineTo(-4, 16); g.lineTo(34, 8); g.lineTo(34, -8); g.closePath(); g.fillStyle = hgrad(g, -4, 34, '#c9cfd1'); g.fill(); ink(g, 2);
  g.beginPath(); g.roundRect(30, -7, 70, 16, 7); g.fillStyle = vgrad(g, -7, 9, '#b8743f', 0.3, -0.35); g.fill(); ink(g, 2);
  g.restore();
}

// ---------- CSS (mesma cara do ui.css: Bungee / Baloo 2, tinta #1d1410, papel, amarelo, verde) ----------
const CSS = `
.cz-root{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;background:#24150e;font-family:'Baloo 2','Nunito',system-ui,sans-serif;color:#1d1410;user-select:none;-webkit-user-select:none;z-index:1}
.cz-root button{font-family:inherit;color:inherit;cursor:pointer}
.cz-top{flex:none;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;padding:8px 10px;background:linear-gradient(#3a2418,#2c1a11);border-bottom:3px solid #1d1410}
.cz-title{font:400 clamp(14px,1.7vw,20px) 'Bungee',Impact,sans-serif;color:#ffdf00;-webkit-text-stroke:1px #1d1410;text-shadow:0 2px 0 #1d1410;background:#d9622b;border:3px solid #1d1410;border-radius:12px;padding:1px 10px;box-shadow:0 3px 0 #1d1410;transform:rotate(-1.5deg);white-space:nowrap}
.cz-steps{display:flex;gap:5px;flex:1 1 160px;min-width:0;overflow:hidden;align-items:center}
.cz-step{flex:none;background:#f7e8b8;border:2px solid #1d1410;border-radius:999px;min-width:26px;height:26px;padding:0 7px;font:800 14px/22px 'Baloo 2',system-ui,sans-serif;text-align:center;opacity:.7;white-space:nowrap}
.cz-step .nm{display:none}
.cz-step.now{background:#ffdf00;opacity:1;flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;box-shadow:0 2px 0 #1d1410}
.cz-step.now .nm{display:inline}
.cz-step.done{background:#009c3b;color:#fff;opacity:.95}
.cz-capr{flex:none;background:#f4efe6;border:3px solid #1d1410;border-radius:10px;padding:0 8px 4px;font:800 12px/16px 'Baloo 2',system-ui;width:130px}
.cz-bar{height:10px;border:2px solid #1d1410;border-radius:6px;background:#e1d4bb;overflow:hidden}
.cz-bar i{display:block;height:100%;width:100%;background:#009c3b;transition:width .3s,background .3s}
.cz-quit{flex:none;margin-left:auto;min-height:40px;padding:2px 14px;background:#f4efe6;border:3px solid #1d1410;border-radius:12px;box-shadow:0 3px 0 #1d1410;font:800 16px 'Baloo 2',system-ui}
.cz-quit:active{transform:translateY(3px);box-shadow:0 0 0 #1d1410}
.cz-quit.sure{background:#c8282a;color:#fff;animation:cz-wob .4s}
.cz-play{flex:1 1 auto;min-height:0;position:relative}
.cz-play canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.cz-bot{flex:none;position:relative;display:flex;align-items:center;gap:10px;min-height:60px;padding:6px 10px;background:linear-gradient(#2c1a11,#3a2418);border-top:3px solid #1d1410}
.cz-hint{flex:1;min-width:0;text-align:center;font:700 clamp(13px,1.5vw,18px)/1.2 'Baloo 2',system-ui;color:#f7e8b8;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cz-toast{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font:800 clamp(14px,1.6vw,20px) 'Baloo 2',system-ui;padding:2px 16px;border:3px solid #1d1410;border-radius:12px;box-shadow:0 3px 0 #1d1410;pointer-events:none;animation:cz-pop .28s cubic-bezier(.3,1.6,.5,1);white-space:nowrap;max-width:60%;overflow:hidden;text-overflow:ellipsis;z-index:2}
.cz-toast.ok{background:#009c3b;color:#fff}.cz-toast.bad{background:#c8282a;color:#fff}.cz-toast.info{background:#f4efe6}
.cz-extra{flex:none;display:flex;gap:8px;align-items:center}
.cz-extra:empty{display:none}
.cz-hold{--p:0;flex:none;min-width:150px;height:48px;border-radius:999px;border:3px solid #1d1410;box-shadow:0 4px 0 #1d1410;background:linear-gradient(90deg,#009c3b calc(var(--p)*100%),#ffdf00 0);font:800 15px/1 'Baloo 2',system-ui;padding:0 14px;touch-action:none}
.cz-hold[hidden]{display:none}
.cz-bot.cz-left{flex-direction:row-reverse}
.cz-hold.on{transform:translateY(3px);box-shadow:0 1px 0 #1d1410}
.cz-gauge{flex:none;width:clamp(130px,18vw,220px);font:400 11px/14px 'Bungee',Impact;color:#ffdf00}
.cz-gauge .bar{position:relative;height:22px;border:3px solid #1d1410;border-radius:8px;overflow:hidden;background:#e9e0cf}
.cz-gauge .z{position:absolute;top:0;bottom:0}
.cz-gauge .needle{position:absolute;top:-2px;bottom:-2px;width:6px;margin-left:-3px;background:#1d1410;border-radius:3px}
.cz-btn{min-height:46px;padding:6px 16px;background:#ffdf00;border:3px solid #1d1410;border-radius:14px;box-shadow:0 4px 0 #1d1410;font:800 17px/1.1 'Baloo 2',system-ui}
.cz-btn:hover{filter:brightness(1.06)}.cz-btn:active{transform:translateY(3px);box-shadow:0 1px 0 #1d1410}
.cz-btn.go{background:#009c3b;color:#fff;font-size:21px;padding:6px 30px}
.cz-modal{position:absolute;inset:0;display:grid;place-items:center;background:rgba(29,20,16,.55);padding:16px;animation:cz-in .2s;z-index:5;overflow:auto}
.cz-card{position:relative;background:#f7e8b8;border:4px solid #1d1410;border-radius:16px;box-shadow:0 8px 0 #1d1410;padding:18px 22px 16px;max-width:min(520px,92vw);text-align:center;transform:rotate(-.8deg)}
.cz-card::before{content:'';position:absolute;left:50%;top:-14px;width:90px;height:24px;margin-left:-45px;background:rgba(241,196,60,.8);transform:rotate(-3deg)}
.cz-card h2{font:400 clamp(18px,2.4vw,26px) 'Bungee',Impact;margin:0 0 2px;color:#d9622b;-webkit-text-stroke:1px #1d1410}
.cz-card p{font:700 19px/1.3 'Baloo 2',system-ui;margin:0 0 12px}
.cz-ops{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}
.cz-stars{font-size:clamp(32px,5vw,46px);letter-spacing:4px;line-height:1.1;margin:2px 0}
.cz-stars b{display:inline-block;color:#ffdf00;-webkit-text-stroke:2px #1d1410;animation:cz-star .45s cubic-bezier(.3,1.8,.5,1) both}
.cz-stars b.off{color:#d8d0c2}
.cz-meta{font:700 16px 'Baloo 2',system-ui;margin-bottom:4px}
.cz-card ul{text-align:left;margin:4px 0 12px;padding-left:22px;font:600 15px/1.3 'Baloo 2',system-ui}
/* ===== padrão do jogo (pedido da Ary): painéis turquesa, borda creme, letras de pixel, destaque amarelo ===== */
.cz-root{--a:#1f6266;--b:#0e3236;--ln:#f4efe6;--dk:#061a1c;--sel:#ffdf00;--sub:#8fe3d8;font-family:'Pixelify Sans','Courier New',monospace;color:var(--ln)}
.cz-top,.cz-bot{background:linear-gradient(180deg,var(--a),var(--b));border-color:var(--ln);box-shadow:0 0 0 2px var(--dk)}
.cz-top{border-bottom:3px solid var(--ln)}.cz-bot{border-top:3px solid var(--ln)}
.cz-title{font:700 clamp(15px,1.7vw,20px) 'Pixelify Sans',monospace;color:var(--sel);-webkit-text-stroke:0;text-shadow:none;background:rgba(6,26,28,.55);border:3px solid var(--ln);border-radius:4px;box-shadow:0 0 0 2px var(--dk);transform:none;padding:2px 12px;text-transform:uppercase;letter-spacing:1px}
.cz-step{background:rgba(6,26,28,.5);border:2px solid var(--ln);border-radius:4px;color:var(--ln);font:600 14px/22px 'Pixelify Sans',monospace;opacity:.85}
.cz-step.now{background:var(--sel);color:#1d1410;box-shadow:0 0 0 2px var(--dk)}
.cz-step.done{background:#3fd06a;color:#0b2a12;opacity:1}
.cz-capr{background:rgba(6,26,28,.55);border:3px solid var(--ln);border-radius:4px;color:var(--ln);font:600 12px/16px 'Pixelify Sans',monospace;box-shadow:0 0 0 2px var(--dk)}
.cz-bar{border-color:var(--ln);border-radius:2px;background:rgba(6,26,28,.8)}.cz-bar i{background:#3fd06a}
.cz-quit{background:linear-gradient(180deg,var(--a),var(--b));border:3px solid var(--ln);border-radius:4px;box-shadow:0 0 0 2px var(--dk);color:var(--ln);font:600 16px 'Pixelify Sans',monospace}
.cz-quit.sure{background:#c8282a;color:#fff}
.cz-hint{color:var(--ln);font:500 clamp(14px,1.5vw,19px)/1.25 'Pixelify Sans',monospace}
.cz-toast{font:600 clamp(14px,1.6vw,20px) 'Pixelify Sans',monospace;border:3px solid var(--ln);border-radius:4px;box-shadow:0 0 0 2px var(--dk)}
.cz-toast.ok{background:#2f9e52}.cz-toast.bad{background:#c8282a}.cz-toast.info{background:var(--b);color:var(--ln)}
.cz-hold{border:3px solid var(--ln);box-shadow:0 0 0 2px var(--dk);border-radius:4px;color:#1d1410;font:700 15px/1 'Pixelify Sans',monospace;background:linear-gradient(90deg,#3fd06a calc(var(--p)*100%),var(--sel) 0)}
.cz-gauge{font:600 12px/14px 'Pixelify Sans',monospace;color:var(--sel)}.cz-gauge .bar{border-color:var(--ln);border-radius:2px}
.cz-btn{background:linear-gradient(180deg,var(--a),var(--b));border:3px solid var(--ln);border-radius:4px;box-shadow:0 0 0 2px var(--dk);color:var(--ln);font:600 17px/1.1 'Pixelify Sans',monospace}
.cz-btn:active{transform:translateY(2px);box-shadow:0 0 0 2px var(--dk)}
.cz-btn.go{background:var(--sel);color:#1d1410;font-size:20px}
.cz-modal{background:rgba(6,26,28,.55)}
.cz-card{background:linear-gradient(180deg,rgba(31,98,102,.92),rgba(14,50,54,.95));border:3px solid var(--ln);border-radius:4px;box-shadow:0 0 0 3px var(--dk),6px 6px 0 3px rgba(0,0,0,.35);color:var(--ln);transform:none}
.cz-card::before{display:none}
.cz-card h2{font:700 clamp(18px,2.4vw,26px) 'Pixelify Sans',monospace;color:var(--sel);-webkit-text-stroke:0;text-transform:uppercase;letter-spacing:1px}
.cz-card p,.cz-meta,.cz-card ul{font-family:'Pixelify Sans',monospace;color:var(--ln)}
.cz-stars b{-webkit-text-stroke:2px var(--dk)}.cz-stars b.off{color:rgba(244,239,230,.25)}
@keyframes cz-pop{from{transform:translate(-50%,-50%) scale(.4)}}
@keyframes cz-wob{25%{rotate:-4deg}50%{rotate:4deg}75%{rotate:-2deg}}
@keyframes cz-in{from{opacity:0}}
@keyframes cz-star{from{transform:scale(0) rotate(-40deg)}}
`;
function injectCss() {
  if (document.getElementById('cz-css')) return;
  const s = document.createElement('style'); s.id = 'cz-css'; s.textContent = CSS; document.head.append(s);
}
function ensureFonts() {
  if (document.getElementById('gm-fonts')) return;
  const l = document.createElement('link'); l.id = 'gm-fonts'; l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Bungee&family=Baloo+2:wght@500;600;700;800&family=Permanent+Marker&family=Pixelify+Sans:wght@400;500;600;700&display=swap';
  document.head.append(l);
}

// ---------- palco ----------
export function createStage(opts) {
  const { container, gfx = 'high', title = 'Conserto', steps = [], emitSfx = () => {}, upgrades = {}, par = 60, hud = 'steps' } = opts;
  injectCss(); ensureFonts();
  const low = gfx === 'low';
  const root = document.createElement('div'); root.className = 'cz-root';
  root.innerHTML = `<div class="cz-top"><div class="cz-title"></div><div class="cz-steps"></div>${hud === 'steps' ? '<div class="cz-capr">Capricho<div class="cz-bar"><i></i></div></div>' : ''}<button class="cz-quit" type="button">Desistir</button></div>
<div class="cz-play"><canvas></canvas><div class="cz-load" style="position:absolute;inset:0;display:grid;place-items:center;color:#f4efe6;font:700 clamp(16px,2vw,22px) \'Baloo 2\',system-ui;pointer-events:none">Abrindo o capô…</div></div>
<div class="cz-bot${(opts.settings || {}).holdLeft ? ' cz-left' : ''}"><div class="cz-extra"></div><div class="cz-hint" aria-live="polite"></div><button class="cz-hold" type="button" hidden></button></div>`;
  container.append(root);
  const $ = (s) => root.querySelector(s);
  const cv = $('canvas'), play = $('.cz-play');
  const ctx = cv.getContext('2d');
  if (!ctx) { root.remove(); throw new Error('sem canvas 2d'); }
  $('.cz-title').textContent = title;
  const stepsEl = $('.cz-steps'), hintEl = $('.cz-hint'), holdBtn = $('.cz-hold'), quit = $('.cz-quit'), extraEl = $('.cz-extra'), botEl = $('.cz-bot');

  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const view = { k: dpr * (low ? 0.6 : 1), sc: 1, ox: 0, oy: 0, cw: 1, ch: 1 };
  const fit = () => { // área de jogo = faixa do meio (medida de verdade); cena inteira dentro dela
    const r = play.getBoundingClientRect(); const cw = Math.max(1, r.width), ch = Math.max(1, r.height);
    view.cw = cw; view.ch = ch; view.sc = Math.min(cw / W, ch / H); view.ox = (cw - W * view.sc) / 2; view.oy = (ch - H * view.sc) / 2;
    cv.width = Math.max(1, Math.round(cw * view.k)); cv.height = Math.max(1, Math.round(ch * view.k));
  };
  fit();
  const bgS = clamp(Math.max(view.sc, 0.5) * view.k, 0.45, low ? 0.6 : 1.5);
  const pxU = bgS * Math.max(PXU, 2.6 / Math.max(view.sc, 0.1)); // pixel nunca menor que ~2.6px na tela
  const ro = new ResizeObserver(fit); ro.observe(play);

  const SET = opts.settings || {}; // configurações do jogador (tutorial, tremida, jeito de girar, botão do lado esquerdo)
  const S = { low, settings: SET, difficulty: Math.max(1, Math.min(5, opts.difficulty || 1)), upgrades: upgrades || {}, q: 1, remarks: [], cancelled: false, finished: false, time: 0, anim: 0, extra: {}, root, W, H, extraEl,
    rng: makeRng(1234 + Math.floor(Math.random() * 99999)), bg: null, cursor: 'hand', pressed: false, btnPressed: false, ptr: null, lastMove: 0, input: null, bgS };
  S.sfx = (n) => { try { emitSfx(n); } catch (e) { /* som é opcional */ } };
  S.sprite = (w, h, fn) => bakePixel(makeSprite(w, h, fn, bgS), pxU);
  // pixel art de verdade (sem filtro): desenha numa grade e amplia sem suavizar
  const upscale = (P, w, h) => { const src = P.toCanvas(), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, w, h); return c; };
  S.pixBg = (fn) => { const P = new Px(W / PU, H / PU); fn(P, S.rng); const c = upscale(P, W, H); c.lw = W; c.lh = H; return c; };
  S.pixSprite = (gw, gh, fn, outlineAmt = -0.6) => { const P = new Px(gw, gh); fn(P); if (outlineAmt !== false) P.outline(outlineAmt); const c = upscale(P, gw * PU, gh * PU); c.lw = gw * PU; c.lh = gh * PU; return c; };
  S.paintBg = (fn) => { const c = document.createElement('canvas'); c.width = Math.ceil(W * bgS); c.height = Math.ceil(H * bgS); const g = c.getContext('2d'); g.setTransform(bgS, 0, 0, bgS, 0, 0); fn(g, S.rng); c.lw = W; c.lh = H; return bakePixel(c, pxU); };
  let bgOld = null, bgFade = 0, fadeRate = 2;
  S.setBg = (c, fade = 0) => { if (fade && S.bg) { bgOld = S.bg; bgFade = 1; fadeRate = 1000 / fade; } S.bg = c; };
  const tools = {};
  const tool = (k) => tools[k] || (k === 'hand' && (tools[k] = maoSprite())) || (k === 'hand' ? (tools.luva || (tools.luva = bakePixel(makeSprite(110, 120, drawGlove, bgS), pxU))) : tools[k] = bakePixel(k === 'wrench' ? makeSprite(400, 60, drawWrench, bgS)
    : k === 'gun' ? makeSprite(300, 300, drawGun, bgS) : k === 'spray' ? makeSprite(130, 170, drawSpray, bgS) : makeSprite(220, 50, drawScraper, bgS), pxU));
  S.tool = tool;

  // ---- loop ----
  const ticks = new Set(), objs = [], parts = [], booms = [], overlays = new Set(), hls = new Set();
  let shake = 0, flash = 0, flashCol = '200,40,42', raf = 0, last = performance.now(), fc = 0, tap = null;
  S.tick = (fn) => { ticks.add(fn); return () => ticks.delete(fn); };
  S.overlay = (fn) => { overlays.add(fn); return () => overlays.delete(fn); };
  S.add = (o) => { const ob = Object.assign({ x: 0, y: 0, z: 0, rot: 0, sx: 1, sy: 1, alpha: 1, visible: true, hx: 0, hy: 0, _sq: 0, _wb: 0 }, o); objs.push(ob); return ob; };
  S.remove = (ob) => { const i = objs.indexOf(ob); if (i >= 0) objs.splice(i, 1); };
  S.squash = (ob) => { if (ob) ob._sq = 1; };
  S.wobble = (ob) => { if (ob) ob._wb = 1; };
  S.shake = (v = 0.35) => { if (SET.shake === false) return; shake = Math.max(shake, v); };
  S.flash = (v = 0.3, col) => { flash = v; flashCol = col || '200,40,42'; };
  S.rOf = (o) => o.hr || Math.max(o.hw || 0, o.hh || 0) || 30;
  // alvos simples ({x, y} soltos, sem hx/hy/visible) também valem: antes o anel de "segura" não aparecia e o toque não pegava (vela, macaco)
  S.center = (o) => ({ x: o.x + (o.hx || 0), y: o.y + (o.hy || 0) });
  S.hitObj = (o, p) => {
    if (!o || o.visible === false || !p) return false;
    const cx = o.x + (o.hx || 0), cy = o.y + (o.hy || 0);
    // folga de 20%: clique perto da peça também vale (dedo/mouse não é cirúrgico)
    return o.hw ? Math.abs(p.x - cx) < o.hw * 1.2 && Math.abs(p.y - cy) < o.hh * 1.2 : Math.hypot(p.x - cx, p.y - cy) < (o.hr || 30) * 1.2;
  };
  S.hitAny = (list, p) => { let best = null; for (const o of list) if (S.hitObj(o, p) && (!best || o.z >= best.z)) best = o; return best; };

  const maxP = low ? 70 : 240;
  // kind: spark | drop | bubble | smoke | puff | flake
  S.emit = (kind, x, y, n = 8, o = {}) => {
    const k = low ? Math.ceil(n / 2) : n;
    for (let i = 0; i < k && parts.length < maxP; i++) {
      const a = (o.angle ?? -Math.PI / 2) + (Math.random() - 0.5) * (o.spread ?? TAU), sp = (o.speed ?? 300) * (0.4 + Math.random() * 0.8);
      parts.push({ kind, x: x + (Math.random() - 0.5) * (o.jx || 0), y: y + (Math.random() - 0.5) * (o.jy || 0), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0,
        life: (o.life ?? 0.6) * (0.7 + Math.random() * 0.6), s: (o.size ?? 4) * (0.6 + Math.random() * 0.8), color: o.color || '#24160a', floor: o.floor ?? 9999,
        g: o.g ?? (kind === 'spark' ? 900 : kind === 'drop' || kind === 'flake' ? 1300 : kind === 'smoke' || kind === 'bubble' ? -40 : 0), r: Math.random() * 6 });
    }
  };
  S.boom = () => {}; // sem palavras de onomatopeia (pedido da Ary): só os barulhinhos
  S._boomText = (text, x, y, o = {}) => { booms.push({ text, x: clamp(x, 90, W - 90), y: clamp(y, 50, H - 40), t: 0, life: o.life || 0.9, color: o.color || '#ffdf00', fg: o.fg || '#c8282a', size: o.size || 34, rot: o.rot ?? (Math.random() - 0.5) * 0.35, w: 0 }); };

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!S.finished && !S.cancelled) S.time += dt;
    S.anim += dt;
    for (const f of [...ticks]) { try { f(dt); } catch (e) { console.error('[minigame tick]', e); } }
    for (const o of objs) { if (o._sq > 0) o._sq = Math.max(0, o._sq - dt * 2.4); if (o._wb > 0) o._wb = Math.max(0, o._wb - dt * 1.7); }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'bubble' || p.kind === 'smoke') p.x += Math.sin(p.t * 5 + p.r) * 20 * dt;
      if (p.y > p.floor) { p.t = p.life; if (p.kind === 'drop' && parts.length < maxP) parts.push({ kind: 'splat', x: p.x, y: p.floor, vx: 0, vy: 0, t: 0, life: 0.35, s: p.s * 1.8, color: p.color, g: 0, floor: 1e9 }); }
      if (p.t >= p.life) parts.splice(i, 1);
    }
    for (let i = booms.length - 1; i >= 0; i--) { booms[i].t += dt; if (booms[i].t > booms[i].life) booms.splice(i, 1); }
    shake = Math.max(0, shake - dt * 1.2); flash = Math.max(0, flash - dt * 1.4);
    if (bgFade > 0) bgFade = Math.max(0, bgFade - dt * fadeRate);
    if (low && (fc++ & 1)) return;
    render();
  };

  function drawObj(o) {
    if (!o.visible || o.alpha <= 0) return;
    let sx = o.sx, sy = o.sy, rot = o.rot;
    if (o._sq > 0) { const e = Math.sin((1 - o._sq) * Math.PI * 3) * o._sq * 0.2; sx *= 1 + e; sy *= 1 - e; }
    if (o._wb > 0) rot += Math.sin(o._wb * 32) * 0.13 * o._wb;
    ctx.save(); ctx.translate(o.x, o.y); if (rot) ctx.rotate(rot); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
    if (o.alpha < 1) ctx.globalAlpha = o.alpha;
    if (o.img) ctx.drawImage(o.img, -o.img.lw / 2 + (o.ox || 0), -o.img.lh / 2 + (o.oy || 0), o.img.lw, o.img.lh);
    if (o.draw) o.draw(ctx, o, S.anim);
    ctx.restore();
  }
  function drawBoom(b) {
    const k = b.t / b.life, s = b.t < 0.18 ? eBack(b.t / 0.18) : 1, a = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
    ctx.save(); ctx.translate(b.x, b.y - k * 26); ctx.rotate(b.rot); ctx.scale(s, s); ctx.globalAlpha = a;
    ctx.font = `${b.size}px 'Bungee', Impact, 'Arial Black', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (!b.w) b.w = ctx.measureText(b.text).width;
    const rx = b.w * 0.62 + 18, ry = b.size * 0.95;
    ctx.beginPath(); for (let i = 0; i < 28; i++) { const ang = (i / 28) * TAU, r = i % 2 ? 0.8 : 1.05 + ((i * 7) % 5) * 0.03; ctx.lineTo(Math.cos(ang) * rx * r, Math.sin(ang) * ry * r); } ctx.closePath();
    ctx.fillStyle = b.color; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 3.5; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.lineWidth = 6; ctx.strokeText(b.text, 0, 2); ctx.fillStyle = b.fg; ctx.fillText(b.text, 0, 2);
    ctx.restore();
  }
  function drawParts() {
    for (const p of parts) {
      const a = 1 - p.t / p.life;
      if (p.kind === 'spark') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,${190 + ((p.r * 10) | 0)},110,${a})`; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); ctx.stroke(); ctx.restore();
      } else if (p.kind === 'drop') {
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.s * 0.75, p.s * 1.25, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,240,200,.45)'; ctx.beginPath(); ctx.arc(p.x + p.s * 0.25, p.y - p.s * 0.4, p.s * 0.25, 0, TAU); ctx.fill();
      } else if (p.kind === 'splat') {
        ctx.globalAlpha = a; ctx.fillStyle = p.color; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.s * (1.4 - a * 0.4), p.s * 0.35, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      } else if (p.kind === 'bubble') {
        ctx.strokeStyle = `rgba(255,255,255,${0.85 * a})`; ctx.lineWidth = 1.6; ctx.fillStyle = `rgba(200,235,240,${0.25 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(p.x + p.s * 0.35, p.y - p.s * 0.35, p.s * 0.22, 0, TAU); ctx.fill();
      } else if (p.kind === 'smoke' || p.kind === 'puff') {
        const r = p.s * (1 + p.t * 2.2); ctx.fillStyle = p.kind === 'puff' ? `rgba(245,236,220,${0.5 * a})` : `rgba(90,82,78,${0.32 * a})`; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      } else if (p.kind === 'flake') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r + p.t * 8); ctx.fillStyle = p.color; ctx.globalAlpha = a; ctx.fillRect(-p.s, -p.s * 0.5, p.s * 2, p.s); ctx.restore();
      }
    }
  }
  function drawHl() {
    for (const h of hls) {
      if (h.pulse) for (const o of h.list) {
        if (o.visible === false) continue; const c = S.center(o), r = S.rOf(o) + 8 + Math.sin(S.anim * 6) * 5;
        ctx.save(); ctx.setLineDash([10, 8]); ctx.lineDashOffset = -S.anim * 30; ctx.strokeStyle = 'rgba(255,223,0,.95)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, TAU); ctx.stroke(); ctx.restore();
      }
      if (h.hover && h.hover.visible !== false) {
        const c = S.center(h.hover), r = S.rOf(h.hover) + 6;
        ctx.save(); ctx.strokeStyle = 'rgba(29,20,16,.7)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, TAU); ctx.stroke();
        ctx.strokeStyle = '#ffdf00'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
      }
    }
  }
  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#24150e'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.imageSmoothingEnabled = false;
    const k = view.k, sc = view.sc;
    // sobra (tarja) com o próprio fundo esticado e escurecido, pra não ficar buraco
    if (S.bg && (view.ox > 2 || view.oy > 2)) {
      const cs = Math.max(view.cw / W, view.ch / H) * k; ctx.globalAlpha = 0.35;
      ctx.drawImage(S.bg, (cv.width - W * cs) / 2, (cv.height - H * cs) / 2, W * cs, H * cs); ctx.globalAlpha = 1;
    }
    const sx = shake > 0 ? (Math.random() - 0.5) * shake * 30 : 0, sy = shake > 0 ? (Math.random() - 0.5) * shake * 18 : 0;
    ctx.setTransform(k * sc, 0, 0, k * sc, k * view.ox, k * view.oy);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); ctx.translate(sx, sy);
    if (S.bg) ctx.drawImage(S.bg, 0, 0, W, H);
    if (bgOld && bgFade > 0) { ctx.globalAlpha = bgFade; ctx.drawImage(bgOld, 0, 0, W, H); ctx.globalAlpha = 1; }
    objs.sort((a, b) => a.z - b.z);
    for (const o of objs) drawObj(o);
    drawParts();
    for (const f of overlays) { ctx.save(); try { f(ctx, S.anim); } catch (e) { console.error(e); } ctx.restore(); }
    drawHl();
    for (const b of booms) drawBoom(b);
    const p = S.ptr;
    if (S.cursor && p && p.in && p.type === 'mouse') {
      const img = tool(S.cursor), hov = [...hls].some((h) => h.hover);
      const s = S.pressed ? 0.9 : hov ? 1.08 : 1;
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(s, s);
      if (S.cursor === 'hand') { if (img.mao) { ctx.rotate(-0.42); ctx.drawImage(img, -img.tipX, 0, img.lw, img.lh); } else ctx.drawImage(img, 35 - img.lw / 2, 45 - img.lh / 2, img.lw, img.lh); } // ponta do dedo no ponteiro, mão meio de ladinho
      else if (S.cursor === 'spray') ctx.drawImage(img, 55 - img.lw / 2, 75 - img.lh / 2, img.lw, img.lh);
      else { ctx.rotate(-0.5); ctx.drawImage(img, 100 - img.lw / 2, -img.lh / 2, img.lw, img.lh); }
      ctx.restore();
    } else if (tap && S.anim - tap.t < 0.35 && S.cursor === 'hand') {
      const img = tool('hand'), e = (S.anim - tap.t) / 0.35;
      ctx.save(); ctx.globalAlpha = 1 - e; ctx.translate(tap.x, tap.y); if (img.mao) { ctx.rotate(-0.42); ctx.drawImage(img, -img.tipX, 0, img.lw, img.lh); } else ctx.drawImage(img, 35 - img.lw / 2, 45 - img.lh / 2, img.lw, img.lh); ctx.restore();
    }
    ctx.restore();
    if (flash > 0) { ctx.fillStyle = `rgba(${flashCol},${flash})`; ctx.fillRect(0, 0, W, H); }
  }
  raf = requestAnimationFrame(frame);

  // ---- entrada ----
  const toL = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - view.ox) / view.sc, y: (e.clientY - r.top - view.oy) / view.sc }; };
  let downAt = null;
  const onDown = (e) => {
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    const p = toL(e); S.ptr = { ...p, type: e.pointerType, in: true }; S.pressed = true; S.latch = false; S.lastMove = S.anim; downAt = p;
    if (e.pointerType !== 'mouse') tap = { ...p, t: S.anim };
    S.input && S.input.down && S.input.down(p, e);
  };
  const onMove = (e) => {
    const p = toL(e); const prev = S.ptr; S.ptr = { ...p, type: e.pointerType, in: true };
    if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) > 2) S.lastMove = S.anim;
    if (S.pressed) S.input && S.input.move && S.input.move(p, e);
    S.input && S.input.hover && S.input.hover(p, e);
  };
  const onUp = (e) => {
    if (!S.pressed) return; S.pressed = false; S.latch = false; const p = toL(e);
    const moved = downAt ? Math.hypot(p.x - downAt.x, p.y - downAt.y) : 0;
    S.input && S.input.up && S.input.up(p, e, moved);
  };
  const onLeave = () => { if (S.ptr) S.ptr.in = false; };
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp); cv.addEventListener('pointerleave', onLeave);
  cv.style.cursor = 'none';
  const setInput = (h) => { const prev = S.input; S.input = h; return () => { if (S.input === h) S.input = prev; }; };
  S.setInput = setInput;
  const hb = (v) => { S.btnPressed = v; S.latch = false; holdBtn.classList.toggle('on', v); };
  holdBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); hb(true); });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) holdBtn.addEventListener(ev, () => hb(false));
  const onKey = (e) => { if ((e.code === 'Space' || e.code === 'Enter') && (!holdBtn.hidden || holdTarget)) { e.preventDefault(); hb(e.type === 'keydown'); } };
  window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKey);

  // ---- tarefas canceláveis ----
  const pending = new Set();
  let cancelReject;
  S.cancelP = new Promise((_, rej) => { cancelReject = rej; });
  S.cancelP.catch(() => {});
  S.task = (fn) => new Promise((resolve, reject) => {
    if (S.cancelled) { reject(new Cancelled()); return; }
    const e = { reject, cleanup: null }; pending.add(e);
    let finished = false;
    const done = (v) => { if (finished) return; finished = true; pending.delete(e); if (S.btnPressed || S.pressed) S.latch = true; /* etapa acabou com o dedo ainda apertado: a próxima espera soltar */ try { e.cleanup && e.cleanup(); } catch (err) { console.warn(err); } resolve(v); };
    let c; try { c = fn(done); } catch (err) { pending.delete(e); reject(err); return; }
    if (finished) { try { c && c(); } catch (err) { console.warn(err); } } else e.cleanup = c || null;
  });
  S.cancel = () => {
    if (S.cancelled || S.finished) return; S.cancelled = true;
    for (const e of [...pending]) { pending.delete(e); try { e.cleanup && e.cleanup(); } catch (err) { /* */ } e.reject(new Cancelled()); }
    cancelReject(new Cancelled());
  };
  S.check = () => { if (S.cancelled) throw new Cancelled(); };
  S.wait = (ms) => S.task((done) => { let t = 0; return S.tick((dt) => { t += dt * 1000; if (t >= ms) done(); }); });
  S.tween = (t, props, ms = 400, ease = eio, onStep) => S.task((done) => {
    const from = {}; for (const k in props) from[k] = t[k];
    let e = 0;
    return S.tick((dt) => {
      e += dt * 1000; const k = Math.min(1, e / ms), v = ease(k);
      for (const p in props) t[p] = from[p] + (props[p] - from[p]) * v;
      onStep && onStep(k);
      if (k >= 1) done();
    });
  });

  // ---- HUD ----
  let sureT = 0;
  quit.onclick = () => {
    if (!quit.classList.contains('sure')) {
      quit.classList.add('sure'); quit.textContent = 'Certeza?'; S.sfx('clique');
      clearTimeout(sureT); sureT = setTimeout(() => { quit.classList.remove('sure'); quit.textContent = 'Desistir'; }, 2600);
      return;
    }
    S.sfx('clique'); S.cancel();
  };
  // passos: só números; o atual mostra o nome (não estoura a barra)
  S.setSteps = (list) => {
    stepsEl.replaceChildren();
    list.forEach((t, i) => { const s = document.createElement('span'); s.className = 'cz-step'; s.title = t; s.innerHTML = `${i + 1}<span class="nm"></span>`; s.lastChild.textContent = ' · ' + t; stepsEl.append(s); });
  };
  S.setSteps(steps);
  S.setStepText = (txt) => { stepsEl.replaceChildren(); const s = document.createElement('span'); s.className = 'cz-step now'; s.textContent = txt; stepsEl.append(s); };
  S.step = (i, text) => {
    [...stepsEl.children].forEach((el, k) => { el.classList.toggle('done', k < i); el.classList.toggle('now', k === i); });
    if (text) S.say(text);
  };
  S.say = (t) => { hintEl.textContent = t || ''; };
  let toastEl = null, toastT = 0;
  S.pop = (text, kind = 'info', ms = 1300) => {
    if (toastEl) toastEl.remove(); clearTimeout(toastT);
    toastEl = document.createElement('div'); toastEl.className = 'cz-toast ' + kind; toastEl.textContent = text; botEl.append(toastEl);
    hintEl.style.visibility = 'hidden'; // o aviso entra NO LUGAR da dica, nunca por cima dela
    const el = toastEl; toastT = setTimeout(() => { el.remove(); if (toastEl === el) { toastEl = null; hintEl.style.visibility = ''; } }, ms);
  };
  const caprBar = root.querySelector('.cz-bar i');
  const updCapr = () => { if (!caprBar) return; const q = clamp(S.q, 0, 1); caprBar.style.width = q * 100 + '%'; caprBar.style.background = q > 0.75 ? '#009c3b' : q > 0.5 ? '#ffdf00' : '#d9622b'; };
  S.penal = (pen, remark) => { S.q = Math.max(0, S.q - pen); if (remark) S.remarks.push(remark); updCapr(); };
  S.good = (text, sfx = 'sucesso') => { S.pop(text, 'ok'); if (sfx) S.sfx(sfx); };
  S.oops = (text, pen = 0.05, remark, ob) => {
    S.penal(pen, remark || text); S.pop(text, 'bad', 1800); S.sfx('erro'); S.shake(0.4); S.flash(0.16);
    if (ob) { S.wobble(ob); const c = S.center(ob); S.boom('OPS!', c.x, c.y - S.rOf(ob) - 20, { color: '#f4efe6', fg: '#c8282a', size: 28 }); }
  };
  // segurar NA CENA: anel piscando em volta da peça + "segura"; só vale apertando em cima dela (ou espaço no teclado).
  // Sem peça (at), cai no botão amarelo da barra de baixo.
  let holdTarget = null, holdP = 0;
  S.showHold = (lbl, at) => { holdP = 0; holdBtn.style.setProperty('--p', 0); if (at) { holdTarget = { obj: at, lbl }; holdBtn.hidden = true; } else { holdTarget = null; holdBtn.hidden = false; holdBtn.textContent = lbl; } };
  S.holdProgress = (f) => { holdP = f; holdBtn.style.setProperty('--p', f); };
  S.hideHold = () => { holdTarget = null; holdBtn.hidden = true; S.btnPressed = false; holdBtn.classList.remove('on'); };
  const onHoldTarget = () => !!(holdTarget && S.pressed && S.ptr && S.hitObj(holdTarget.obj, S.ptr));
  overlays.add((g, t) => { // o anel do "segura aqui", em pixel
    if (!holdTarget) return;
    const o = holdTarget.obj; if (o.visible === false) return;
    const c = S.center(o), r = S.rOf(o) + 16, N = 28, on = S.down();
    for (let k = 0; k < N; k++) { const a = -Math.PI / 2 + k / N * TAU, filled = k / N < holdP;
      if (!filled && !on && (k + Math.floor(t * 8)) % 2) continue;
      g.fillStyle = filled ? '#ffdf00' : on ? '#f4efe6' : 'rgba(244,239,230,.85)';
      g.fillRect(Math.round(c.x + Math.cos(a) * r) - 4, Math.round(c.y + Math.sin(a) * r) - 4, 8, 8); }
    if (!on) { const txt = 'segura', w = 86, x = Math.round(c.x - w / 2), y = Math.round(c.y - r - 46) + (Math.floor(t * 3) % 2) * 2;
      g.fillStyle = '#1d1410'; g.fillRect(x - 3, y - 3, w + 6, 34); g.fillStyle = '#ffdf00'; g.fillRect(x, y, w, 28); g.fillRect(Math.round(c.x) - 5, y + 28, 10, 8);
      g.fillStyle = '#1d1410'; g.font = 'bold 18px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, Math.round(c.x), y + 15); }
  });
  S.down = () => !S.latch && (S.btnPressed || (holdTarget ? onHoldTarget() : S.pressed)); // apertando de verdade (não vale o aperto que sobrou da etapa anterior)
  S.holding = () => !S.latch && (S.btnPressed || (holdTarget ? onHoldTarget() && S.anim - S.lastMove > 0.28 : S.pressed && S.anim - S.lastMove > 0.28));

  // ---- interações ----
  S.pick = (cands, o = {}) => S.task((done) => {
    const list = cands.filter(Boolean);
    const hintAfter = o.hint === false || SET.tutorial === false ? Infinity : o.hint === 'now' ? 0 : (o.hintAfter ?? 6); // tutorial desligado: sem mãozinha
    let t = 0;
    const hl = { list, pulse: false, hover: null }; hls.add(hl);
    const off = setInput({ down(p) { const h = S.hitAny(list, p); if (!h) return;
      S.squash(h); S.sfx('clique'); done(h); } });
    const offT = S.tick((dt) => { t += dt; hl.pulse = t > hintAfter; hl.hover = S.ptr && S.ptr.in ? S.hitAny(list, S.ptr) : null; });
    return () => { off(); offT(); hls.delete(hl); };
  });
  S.hints = (list) => { const hl = { list, pulse: true, hover: null }; hls.add(hl); return () => hls.delete(hl); };

  // girar: só o gesto circular em volta da peça (pedido da Ary: sem a opção de segurar). dir -1 = anti-horário (soltar), +1 = horário (apertar)
  S.turn = (o) => S.task((done) => {
    const { obj, dir = -1, turns = 1, onProgress } = o;
    const comp = !!S.upgrades.compressor && o.gun !== false;
    const mult = comp ? 2.2 : 1; /* parafusadeira: cada volta do dedo vale mais */
    let prog = 0, wrong = 0, warned = false, prevA = null, lastClick = 0, air = false, toolA = o.toolAngle ?? -0.6, vib = 0;
    // obstáculo: parafuso enferrujado na hora de SOLTAR (mais comum em carro difícil). Precisa de desengripante; se forçar, espanha.
    let rusty = dir < 0 && o.rusty !== false && Math.random() < Math.min(0.6, (S.difficulty - 1) * 0.15), force = 0, sprayBtn = null, offRust = null, stripped = false;
    if (rusty) {
      S.pop('Ih, tá enferrujado! Passa desengripante antes', 'info', 2000);
      { const c0 = S.center(obj);
        const lata = S.add({ x: Math.min(W - 90, c0.x + 150), y: Math.min(H - 90, c0.y + 110), z: 9, hw: 34, hh: 52, img: S.pixSprite(14, 24, (P) => { // latinha de desengripante
          P.rect(5, 0, 8, 3, '#1d1410'); P.rect(6, 1, 7, 2, '#c7453b'); P.box(1, 4, 12, 23, '#2f5fae'); P.rect(2, 9, 11, 15, '#f1c43c'); P.rect(2, 5, 3, 22, '#4f7fce'); }) });
        const offH = S.hints([lata]);
        const offIn = setInput({ down(p) { if (!rusty || !S.hitObj(lata, p)) return; offH(); offIn(); S.squash(lata); const c = S.center(obj); S.emit('drop', c.x, c.y - 10, 14, { speed: 140, life: 0.6, color: '#c9b46a' }); S.sfx('ar');
          setTimeout(() => { rusty = false; S.remove(lata); sprayBtn = null; S.good('Soltou a ferrugem!', 'clique'); }, 600); } });
        sprayBtn = { remove: () => { offH(); offIn(); S.remove(lata); } }; }
      offRust = S.overlay((g) => { if (!rusty) return; const c = S.center(obj), r = S.rOf(obj); g.fillStyle = 'rgba(150,70,30,.85)';
        for (let k = 0; k < 14; k++) { const a = k * 2.4, rr = r * (0.5 + (k % 3) * 0.2); g.fillRect(Math.round(c.x + Math.cos(a) * rr) - 3, Math.round(c.y + Math.sin(a) * rr) - 3, 6, 6); } });
    }
    const R = Math.max(58, S.rOf(obj) * 1.7);
    const add = (x) => {
      if (prog >= turns) return;
      if (rusty) { // forçando parafuso enferrujado
        force += x; vib = 0.15;
        if (force > 0.45 && !stripped) { stripped = true; rusty = false; sprayBtn?.remove(); sprayBtn = null; S.oops('Espanou! Forçou sem desengripante', 0.08, 'Espanou um parafuso enferrujado', obj); }
        return;
      }
      prog += x; toolA += x * TAU * dir * (comp ? 0 : 1); vib = 0.15;
      onProgress && onProgress(Math.min(1, prog / turns), x);
      if (prog - lastClick > 0.22) { lastClick = prog; if (!comp) { S.sfx('catraca'); if (Math.random() < 0.3) { const c = S.center(obj); S.boom(Math.random() < 0.5 ? 'TREC!' : 'CREC!', c.x + R * 0.9, c.y - R * 0.8, { size: 20, life: 0.6 }); } } }
      if (prog >= turns) { const c = S.center(obj); S.boom(dir < 0 ? 'TCHAC!' : 'TOC!', c.x, c.y - R - 10, { size: 30 }); S.emit('spark', c.x, c.y, 5, { speed: 220, life: 0.3 }); done(true); }
    };
    const off = setInput({
      down(p) { const c = S.center(obj); prevA = Math.atan2(p.y - c.y, p.x - c.x); },
      move(p) {
        const c = S.center(obj); const dx = p.x - c.x, dy = p.y - c.y;
        if (Math.hypot(dx, dy) < 12) { prevA = null; return; }
        const a = Math.atan2(dy, dx);
        if (prevA !== null) {
          let d = a - prevA; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
          const t = d / TAU; // tela com y pra baixo: positivo = horário
          if (t * dir > 0) { add(Math.abs(t) * mult); wrong = Math.max(0, wrong - Math.abs(t) * 0.5); }
          else {
            wrong += Math.abs(t);
            if (wrong > 0.35 && !warned) { warned = true; S.oops(dir < 0 ? 'Pro outro lado! Solta pra ESQUERDA' : 'Pro outro lado! Aperta pra DIREITA', 0.02, 'Girou pro lado errado', obj); }
          }
        }
        prevA = a;
      },
      up() { prevA = null; },
    });
    const offT = S.tick((dt) => {
      vib = Math.max(0, vib - dt);
      if (comp && !air && prog > 0) { air = true; S.sfx('ar'); const c = S.center(obj); S.boom('VRRRR!', c.x + 110, c.y - 80, { size: 26, color: '#8fd3c1', fg: '#1d1410' }); } // parafusadeira: roda mais rápido
    });
    const offO = S.overlay((g, t) => {
      const c = S.center(obj), f = Math.min(1, prog / turns);
      g.translate(c.x, c.y);
      if (o.tool !== false) {
        if (comp) { const img = tool('gun'), jx = vib > 0 ? (Math.random() - 0.5) * 5 : 0; g.save(); g.translate(jx, jx * 0.5); g.drawImage(img, -img.lw / 2 + 130, -img.lh / 2 + 40, img.lw, img.lh); g.restore(); }
        else { const img = tool('wrench'); g.save(); g.rotate(toolA); g.drawImage(img, -img.lw / 2 + 100, -img.lh / 2, img.lw, img.lh); g.restore(); }
      }
      g.lineWidth = 10; g.strokeStyle = 'rgba(29,20,16,.35)'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
      g.setLineDash([14, 10]); g.lineDashOffset = dir * t * 40; g.strokeStyle = 'rgba(255,223,0,.9)'; g.lineWidth = 4; g.stroke(); g.setLineDash([]);
      if (f > 0) { g.strokeStyle = '#3fd06a'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + dir * f * TAU, dir < 0); g.stroke(); }
      for (const base of [0, Math.PI]) {
        const a = base + dir * t * 1.6; const x = Math.cos(a) * R, y = Math.sin(a) * R, tx = -Math.sin(a) * dir, ty = Math.cos(a) * dir;
        g.beginPath(); g.moveTo(x + tx * 16, y + ty * 16); g.lineTo(x - tx * 4 + Math.cos(a) * 11, y - ty * 4 + Math.sin(a) * 11); g.lineTo(x - tx * 4 - Math.cos(a) * 11, y - ty * 4 - Math.sin(a) * 11); g.closePath();
        g.fillStyle = '#ffdf00'; g.fill(); g.strokeStyle = C.ink; g.lineWidth = 2; g.stroke();
      }
      const ly = c.y - R - 22 < 24 ? R + 24 : -R - 22;
      label(g, dir < 0 ? '↺ ESQUERDA' : '↻ DIREITA', 0, ly, { size: 16, color: dir < 0 ? '#ffdf00' : '#8fd3c1' });
    });
    return () => { off(); offT(); offO(); sprayBtn?.remove(); offRust && offRust(); };
  });

  // torque/tensão: segura pra subir o ponteiro e solta na faixa verde.
  // Mostrador de torquímetro em pixel art grudado no parafuso (sem barra lá embaixo). Dificuldade: faixa mais estreita, ponteiro mais rápido e tremendo.
  S.torque = (o = {}) => S.task((done) => {
    const d = S.difficulty;
    let [g0, g1] = o.green || [0.62, 0.8];
    const mid = (g0 + g1) / 2, half = ((g1 - g0) / 2) * (1 - (d - 1) * 0.12) + (S.upgrades.torquimetro ? 0.035 : 0);
    g0 = mid - half; g1 = mid + half;
    const speed = (o.speed || 0.5) * (1 + (d - 1) * 0.12), shake = (d - 1) * 0.011;
    let v = o.start || 0, was = false, lastC = v, shown = v;
    const N = 48, dial = document.createElement('canvas'); dial.width = dial.height = N; const dg = dial.getContext('2d');
    const A0 = Math.PI * 0.75, SPAN = Math.PI * 1.5; // ponteiro vai de baixo-esquerda (0) até baixo-direita (1)
    const ang = (u) => A0 + Math.min(1.06, Math.max(0, u)) / 1.06 * SPAN;
    const face = (() => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), cx = N / 2 - 0.5;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const dx = x - cx, dy = y - cx, r = Math.hypot(dx, dy); if (r > 23) continue;
        let col = r > 21 ? '#1d1410' : r > 20 ? '#8a8f91' : '#f4efe6';
        if (r <= 19 && r > 15) { const rel = (((Math.atan2(dy, dx) - A0) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), u = rel / SPAN * 1.06;
          if (rel <= SPAN) col = u < g0 ? '#b8b0a0' : u <= g1 ? '#2fae4a' : '#d9483a'; }
        g.fillStyle = col; g.fillRect(x, y, 1, 1); }
      for (let k = 0; k <= 10; k++) { const a = ang(k / 10 * 1.06); for (let r = 12; r <= 14; r++) { g.fillStyle = '#3a2418'; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cx + Math.sin(a) * r), 1, 1); } }
      g.fillStyle = '#3a2418'; g.fillRect(cx - 4, cx + 9, 9, 3); // plaquinha de baixo
      return c; })();
    S.showHold(o.label || 'Segura pra apertar', o.at || o.obj);
    const off = setInput({});
    const offT = S.tick((dt) => {
      const h = S.down();
      if (h) {
        v = Math.min(1.06, v + dt * speed * (0.45 + v));
        if (v - lastC > 0.08) { lastC = v; S.sfx('catraca'); }
        o.onValue && o.onValue(v);
      } else if (was) {
        if (v < g0) S.pop('Ainda frouxo… mais um pouco', 'info');
        else if (v <= g1) {
          const err = Math.abs(v - (g0 + g1) / 2) / ((g1 - g0) / 2);
          S.penal(0.03 * err);
          S.pop(err < 0.4 ? 'Torque no capricho!' : 'No verde!', 'ok', 900); S.sfx('clique');
          done({ v, err });
        } else {
          S.oops('Passou do torque! Afrouxa e vai de novo', 0.07, 'Passou do torque', o.obj);
          v = g0 * 0.45; lastC = v; o.onValue && o.onValue(v);
        }
      }
      was = h;
      // ponteiro: segue o aperto com um tremidinho que cresce com a dificuldade (mais forte quando está segurando)
      const jit = shake * (h ? 1 : 0.35) * (Math.sin(S.time * 37) + Math.sin(S.time * 23.7) * 0.6);
      shown += (v + jit - shown) * Math.min(1, dt * 18);
      S.holdProgress(Math.min(1, v));
    });
    const offO = S.overlay((g) => {
      const c = o.at ? { x: o.at.x + (o.at.hx || 0), y: o.at.y + (o.at.hy || 0) } : { x: S.W / 2, y: 150 };
      const sc = 3, size = N * sc, px = Math.round(c.x - size / 2), py = Math.round(c.y - size - 70 < 20 ? c.y + 70 : c.y - size - 70);
      dg.clearRect(0, 0, N, N); dg.drawImage(face, 0, 0);
      const a = ang(shown), cx = N / 2 - 0.5; dg.fillStyle = '#c7302a';
      for (let r = 0; r <= 17; r += 0.5) dg.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cx + Math.sin(a) * r), 1, 1);
      dg.fillStyle = '#1d1410'; dg.fillRect(cx - 1, cx - 1, 3, 3);
      g.save(); g.imageSmoothingEnabled = false; g.drawImage(dial, px, py, size, size); g.restore();
      label(g, (o.title || 'Torque').toUpperCase(), c.x, py + size + 14, { size: 14, color: '#ffdf00' });
    });
    return () => { S.hideHold(); off(); offT(); offO(); };
  });

  // segurar até completar (bombear macaco, levantar peça pesada...)
  S.hold = (o = {}) => S.task((done) => {
    const { duration = 1.2, onProgress } = o;
    let t = 0, lastS = 0;
    S.showHold(o.label || 'Segura!', o.at);
    const off = setInput({});
    const offT = S.tick((dt) => {
      if (S.down()) {
        t += dt; onProgress && onProgress(Math.min(1, t / duration));
        if (o.sfx && t - lastS > (o.sfxEvery || 0.35)) { lastS = t; S.sfx(o.sfx); }
        S.holdProgress(Math.min(1, t / duration));
        if (t >= duration) done(true);
      }
    });
    return () => { S.hideHold(); off(); offT(); };
  });

  S.choose = (question, ops) => S.task((done) => {
    const w = document.createElement('div'); w.className = 'cz-modal';
    w.innerHTML = '<div class="cz-card"><p></p><div class="cz-ops"></div></div>';
    w.querySelector('p').textContent = question;
    const wrap = w.querySelector('.cz-ops');
    for (const op of ops) { const b = document.createElement('button'); b.type = 'button'; b.className = 'cz-btn'; b.textContent = op.label; b.onclick = () => { S.sfx('clique'); done(op.id); }; wrap.append(b); }
    root.append(w);
    return () => w.remove();
  });
  // botão extra na faixa de baixo (ex.: "Fechar a tampa")
// ---- teste final: painel do carro, o jogador dá a partida (ou calibra) e vê a prova de que o conserto funcionou ----
  // kind: oleo (luz do óleo apaga) | bateria (pega de primeira) | vela (giro firme) | forca (acelera bonito) | silencio (sem chiado) | temp (temperatura no meio) | pneu (calibra 32 libras)
  S.finalTest = (o = {}) => S.task((done) => {
    const kind = o.kind || 'forca', pneu = kind === 'pneu', X0 = 430, PWD = 420;
    const hit = S.add({ x: pneu ? X0 + PWD / 2 : X0 + PWD / 2, y: pneu ? 26 + 96 : 26 + 210 - 86, z: 0, hr: pneu ? 80 : 40 }); // a chave (ou o calibrador) é tocável
    const offHint = S.hints([hit]);
    let t = -1, rpm = 0, gauge = kind === 'temp' ? 0.05 : 0, fin = false;
    const Y0 = 26, PHT = 210, px = (x, y, w, h, c) => { g0.fillStyle = c; g0.fillRect(Math.round(x), Math.round(y), w, h); };
    let g0 = null;
    const dial = (cx, cy, r, v, label, marks) => { // mostrador redondo em pixel: aro, marcas, faixa vermelha e ponteiro
      for (let a = 0; a < 64; a++) { const ang = Math.PI * (0.75 + 1.5 * a / 63); px(cx + Math.cos(ang) * r - 3, cy + Math.sin(ang) * r - 3, 6, 6, a > 52 ? '#c8282a' : '#8a8f96'); }
      for (let k = 0; k <= marks; k++) { const ang = Math.PI * (0.75 + 1.5 * k / marks); px(cx + Math.cos(ang) * (r - 14) - 2, cy + Math.sin(ang) * (r - 14) - 2, 5, 5, '#f4efe6'); }
      const ang = Math.PI * (0.75 + 1.5 * Math.max(0, Math.min(1, v)));
      for (let d = 0; d < r - 10; d += 4) px(cx + Math.cos(ang) * d - 2, cy + Math.sin(ang) * d - 2, 5, 5, '#ff7a3c');
      px(cx - 6, cy - 6, 12, 12, '#3a3a40');
      g0.fillStyle = '#f4efe6'; g0.font = 'bold 15px monospace'; g0.textAlign = 'center'; g0.fillText(label, cx, cy + r * 0.55);
    };
    const light = (x, on, col, txt) => { px(x, Y0 + PHT - 40, 54, 24, on ? col : '#2a2420'); px(x, Y0 + PHT - 40, 54, 3, on ? '#fff3' : '#3a3430'); g0.fillStyle = on ? '#1d1410' : '#6a625a'; g0.font = 'bold 12px monospace'; g0.textAlign = 'center'; g0.fillText(txt, x + 27, Y0 + PHT - 23); };
    const offO = S.overlay((g) => {
      g0 = g; g.save();
      px(X0 - 6, Y0 - 6, PWD + 12, PHT + 12, '#1d1410'); px(X0, Y0, PWD, PHT, '#2b2622'); px(X0, Y0, PWD, 6, '#3d3631'); // painel
      const lit = t < 0.8; // antes de pegar, as luzes de aviso ficam acesas
      if (pneu) { dial(X0 + PWD / 2, Y0 + 96, 72, gauge, gauge > 0.5 ? '32 LB' : Math.round(gauge * 58) + ' LB', 8); }
      else {
        dial(X0 + 110, Y0 + 92, 66, rpm, 'GIRO', 8);
        dial(X0 + PWD - 110, Y0 + 92, 66, gauge, 'TEMP', 4);
        light(X0 + 74, kind === 'oleo' ? lit : t < 0.8 && t >= 0, '#ffb030', 'ÓLEO');
        light(X0 + 183, kind === 'bateria' ? lit : t < 0.8 && t >= 0, '#e0403a', 'BAT');
        light(X0 + 292, t >= 0 && t < 0.8, '#e0403a', 'TEMP');
        { const kx = X0 + PWD / 2, ky = Y0 + PHT - 86, a = t < 0 ? 0 : Math.min(1, t * 4) * 1.2; // miolo da ignição com a chave (gira quando dá a partida)
          px(kx - 22, ky - 22, 44, 44, '#1d1410'); px(kx - 18, ky - 18, 36, 36, '#5a5f66'); px(kx - 12, ky - 12, 24, 24, '#8a8f96');
          for (let d = -26; d <= 26; d += 4) px(kx + Math.cos(a - 1.57) * d - 3, ky + Math.sin(a - 1.57) * d - 3, 6, 6, d < -10 ? '#e3c15a' : '#c9cdd4'); }
        if (kind === 'silencio' && t > 1.1) { g.fillStyle = '#8fd3c1'; g.font = 'bold 16px monospace'; g.textAlign = 'center'; g.fillText('SEM CHIADO', X0 + PWD / 2, Y0 + 34); }
      }
      g.restore();
    });
    const offT = S.tick((dt) => {
      if (t < 0) return; t += dt;
      if (pneu) { gauge = Math.min(0.55, gauge + dt * 0.35); }
      else {
        const idle = 0.26 + (kind === 'vela' ? 0 : Math.sin(t * 9) * 0.004);
        rpm = t < 0.6 ? 0.08 + Math.random() * 0.08 : kind === 'forca' && t > 1.2 && t < 2.0 ? Math.min(0.78, rpm + dt * 1.4) : rpm + (idle - rpm) * Math.min(1, dt * 5);
        gauge = Math.min(0.5, gauge + dt * 0.3);
      }
      if (t > 2.4 && !fin) { fin = true; done(); }
    });
    const offIn = setInput({ down(p) { if (t >= 0 || !S.hitObj(hit, p)) return; offHint(); t = 0; S.sfx(pneu ? 'ar' : 'motor_bom'); if (!pneu) S.shake(0.25); } });
    return () => { offIn(); offHint(); S.remove(hit); offO(); offT(); };
  });

  S.button = (text, cls = 'go') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'cz-btn ' + cls; b.textContent = text; extraEl.append(b); return b; };

  // ---- fim ----
  S.finish = () => new Promise((res) => {
    S.finished = true; S.hideHold(); S.input = null; quit.style.display = 'none'; S.say('');
    const over = Math.max(0, S.time - par * (1 - (S.difficulty - 1) * 0.08)); // carro difícil: tempo esperado menor
    const tp = Math.min(0.12, (over / 60) * 0.08);
    if (over > 8) S.remarks.push(`Demorou uns ${Math.round(over)} s a mais que o normal`);
    const q = clamp(S.q - tp, 0.05, 1);
    const stars = clamp(Math.round(q * 5), 1, 5);
    const mm = Math.floor(S.time / 60), ss = Math.round(S.time % 60);
    const uniq = [...new Set(S.remarks)].slice(0, 5);
    const verdict = stars >= 5 ? 'Serviço de primeira!' : stars >= 4 ? 'Ficou bom, hein!' : stars >= 3 ? 'Deu pro gasto.' : stars >= 2 ? 'Meio na gambiarra…' : 'Vixe, ficou feio.';
    const w = document.createElement('div'); w.className = 'cz-modal';
    let st = ''; for (let i = 0; i < 5; i++) st += `<b class="${i < stars ? '' : 'off'}" style="animation-delay:${0.15 + i * 0.12}s">★</b>`;
    w.innerHTML = `<div class="cz-card"><h2></h2><div class="cz-stars">${st}</div><div class="cz-meta">${verdict} · Capricho ${Math.round(q * 100)}% · ${mm ? mm + 'min ' : ''}${ss}s</div><ul></ul><button class="cz-btn go" type="button">Pronto</button></div>`;
    w.querySelector('h2').textContent = title + ' — feito!';
    const ul = w.querySelector('ul');
    (uniq.length ? uniq : ['Serviço limpo, sem vacilo!']).forEach((t) => { const li = document.createElement('li'); li.textContent = t; ul.append(li); });
    root.append(w);
    S.sfx(q >= 0.6 ? 'motor_bom' : 'motor_ruim');
    setTimeout(() => S.sfx('sucesso'), 350);
    const b = w.querySelector('button');
    b.onclick = () => { S.sfx('clique'); res(q); };
    setTimeout(() => { try { b.focus(); } catch (e) { /* */ } }, 50);
  });

  S.dispose = () => {
    cancelAnimationFrame(raf); ro.disconnect(); clearTimeout(sureT); clearTimeout(toastT);
    window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKey);
    for (const e of [...pending]) { pending.delete(e); try { e.cleanup && e.cleanup(); } catch (err) { /* */ } }
    ticks.clear(); root.remove();
  };
  return S;
}
