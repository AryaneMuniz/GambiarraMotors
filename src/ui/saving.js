// Cena de "salvando": morro com casinhas de tijolo, fios nos postes, pipa e mercadinho (procedural, canvas 2D). Dono: telas.
import { makeRng } from '../core/rng.js';
const INK = '#2b1a1a';

function house(ctx, x, y, w, h, col, rng) {
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
  if (col === '#b5562f' || col === '#c4673a') { // tijolinho
    ctx.strokeStyle = 'rgba(60,20,10,.25)'; ctx.lineWidth = 1;
    for (let yy = y + 5; yy < y + h; yy += 5) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
  }
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  const n = Math.max(1, Math.floor(w / 18));
  for (let i = 0; i < n; i++) {
    const wx = x + (i + 0.5) * (w / n) - 4, lit = rng() < 0.4;
    ctx.fillStyle = lit ? '#ffd27a' : '#3b2a33'; ctx.fillRect(wx, y + h * 0.3, 8, 9); ctx.strokeRect(wx, y + h * 0.3, 8, 9);
  }
  ctx.fillStyle = '#8a7f78'; ctx.fillRect(x - 2, y - 3, w + 4, 4); // laje
  if (rng() < 0.35) { ctx.fillStyle = '#2ec4d6'; ctx.fillRect(x + w - 14, y - 12, 10, 9); ctx.strokeRect(x + w - 14, y - 12, 10, 9); } // caixa d'água
}

export function createSavingDrawer() {
  return function draw(ctx, w, h, t) {
    const rng = makeRng(7);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#f08a4b'); sky.addColorStop(0.55, '#ffc070'); sky.addColorStop(1, '#ffe1a6');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,245,210,.8)'; ctx.beginPath(); ctx.arc(w * 0.18, h * 0.3, Math.min(w, h) * 0.08, 0, Math.PI * 2); ctx.fill();
    // morro
    ctx.fillStyle = '#7a5b3a';
    ctx.beginPath(); ctx.moveTo(0, h * 0.62); ctx.quadraticCurveTo(w * 0.45, h * 0.12, w, h * 0.36); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
    // casinhas empilhadas seguindo o morro
    const cols = ['#b5562f', '#c4673a', '#b5562f', '#f4efe6', '#8fd3c1', '#ff7aa8', '#ffdf00', '#c4673a'];
    const s = Math.max(0.7, Math.min(1.4, w / 1000));
    for (let row = 0; row < 9; row++) {
      for (let x = -10; x < w; ) {
        const hw = (28 + rng() * 34) * s, hh = (20 + rng() * 14) * s;
        const ground = h * 0.62 - (h * 0.62 - h * 0.2) * Math.sin(Math.min(1, x / w) * Math.PI * 0.85) + row * 26 * s;
        if (ground < h * 0.82) house(ctx, x, ground - hh + 6, hw, hh, cols[Math.floor(rng() * cols.length)], rng);
        x += hw + rng() * 4;
      }
    }
    // rua e mercadinho
    ctx.fillStyle = '#5b4a4a'; ctx.fillRect(0, h * 0.86, w, h * 0.14);
    const mx = w * 0.06, my = h * 0.66, mw = Math.max(150, w * 0.22), mh = h * 0.2;
    ctx.fillStyle = '#f4efe6'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.fillRect(mx, my, mw, mh); ctx.strokeRect(mx, my, mw, mh);
    ctx.fillStyle = '#009c3b'; ctx.fillRect(mx - 4, my - 22, mw + 8, 24); ctx.strokeRect(mx - 4, my - 22, mw + 8, 24);
    ctx.fillStyle = '#ffdf00'; ctx.font = `700 ${Math.round(16 * Math.max(0.8, s))}px "Bungee", system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('MERCADINHO', mx + mw / 2, my - 10);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#f4efe6' : '#d63a3a'; ctx.fillRect(mx + (i * mw) / 6, my + 2, mw / 6, 12); }
    ctx.fillStyle = '#3b2a33'; ctx.fillRect(mx + mw * 0.1, my + mh * 0.35, mw * 0.8, mh * 0.65);
    ctx.fillStyle = '#d9622b'; for (let i = 0; i < 5; i++) ctx.fillRect(mx + mw * 0.15 + i * mw * 0.14, my + mh * 0.55, mw * 0.08, mh * 0.12);
    // placa PARE
    const px = mx + mw + 40, py = h * 0.7;
    ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, h * 0.88); ctx.stroke();
    ctx.fillStyle = '#c8282a'; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + (i * Math.PI) / 4; ctx.lineTo(px + Math.cos(a) * 20, py + Math.sin(a) * 20); }
    ctx.closePath(); ctx.fill(); ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '700 11px "Bungee", system-ui, sans-serif'; ctx.fillText('PARE', px, py + 1);
    // postes e fios emaranhados
    const poles = [w * 0.38, w * 0.68, w * 0.96];
    ctx.strokeStyle = '#3b2a2a'; ctx.lineWidth = 5;
    for (const x of poles) { ctx.beginPath(); ctx.moveTo(x, h * 0.88); ctx.lineTo(x, h * 0.4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 16, h * 0.43); ctx.lineTo(x + 16, h * 0.43); ctx.stroke(); }
    ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(30,15,15,.8)';
    const pts = [-40, ...poles, w + 40];
    for (let k = 0; k < 7; k++) {
      for (let i = 0; i < pts.length - 1; i++) {
        const y1 = h * 0.43 + (k % 4) * 3, y2 = h * 0.43 + ((k + i) % 4) * 3, sag = 18 + k * 6 + Math.sin(t * 0.8 + k) * 1.5;
        ctx.beginPath(); ctx.moveTo(pts[i], y1); ctx.quadraticCurveTo((pts[i] + pts[i + 1]) / 2 + (k - 3) * 6, Math.max(y1, y2) + sag, pts[i + 1], y2); ctx.stroke();
      }
    }
    // pipa balançando
    const kx = w * 0.72 + Math.sin(t * 1.1) * 18, ky = h * 0.14 + Math.cos(t * 1.7) * 10, rot = Math.sin(t * 1.5) * 0.25;
    ctx.strokeStyle = 'rgba(40,20,20,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(kx, ky + 18); ctx.quadraticCurveTo(w * 0.62, h * 0.4, w * 0.5, h * 0.55); ctx.stroke();
    ctx.save(); ctx.translate(kx, ky); ctx.rotate(rot);
    ctx.fillStyle = '#ffdf00'; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(15, 0); ctx.lineTo(0, 18); ctx.lineTo(-15, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#009c3b'; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(15, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#002776'; ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(-15, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(15, 0); ctx.lineTo(0, 18); ctx.lineTo(-15, 0); ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = '#d63a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 18);
    for (let i = 1; i < 8; i++) ctx.lineTo(Math.sin(t * 5 + i) * 5, 18 + i * 6); ctx.stroke();
    ctx.restore();
    // pássaros
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const bx = ((t * 40 + i * 70) % (w + 160)) - 80, by = h * (0.1 + i * 0.04) + Math.sin(t * 2 + i) * 5, f = Math.sin(t * 10 + i) * 4;
      ctx.beginPath(); ctx.moveTo(bx - 7, by - f); ctx.quadraticCurveTo(bx - 3, by - 4, bx, by); ctx.quadraticCurveTo(bx + 3, by - 4, bx + 7, by - f); ctx.stroke();
    }
  };
}
