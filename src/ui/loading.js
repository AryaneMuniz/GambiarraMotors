// Cena animada de abertura/carregamento: conversível na orla ao pôr do sol (procedural, canvas 2D). Dono: telas.
const INK = '#2b1a2e';

export function fitCanvas(cv) {
  const dpr = Math.min(1.5, devicePixelRatio || 1);
  const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}
export function animate(cv, draw) {
  let raf = 0, alive = true; const t0 = performance.now();
  const loop = (now) => { if (!alive) return; const { ctx, w, h } = fitCanvas(cv); draw(ctx, w, h, (now - t0) / 1000); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  return { stop() { alive = false; cancelAnimationFrame(raf); } };
}

function palm(ctx, x, base, hgt, lean, t, ph) {
  const sway = Math.sin(t * 1.3 + ph) * 0.06;
  const tx = x + lean * hgt + sway * hgt * 0.6, ty = base - hgt;
  ctx.strokeStyle = INK; ctx.lineCap = 'round';
  ctx.lineWidth = hgt * 0.07; ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x + lean * hgt * 0.2, base - hgt * 0.5, tx, ty); ctx.stroke();
  ctx.strokeStyle = '#4a2c48'; ctx.lineWidth = hgt * 0.045; ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.55 + Math.sin(t * 1.6 + ph + i) * 0.07 + sway;
    const len = hgt * (0.42 + (i % 2) * 0.08);
    const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.55 + len * 0.35;
    const mx = tx + Math.cos(a) * len * 0.5, my = ty + Math.sin(a) * len * 0.6 - len * 0.05;
    ctx.fillStyle = '#3d2442'; ctx.beginPath(); ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(mx, my - hgt * 0.05, ex, ey); ctx.quadraticCurveTo(mx, my + hgt * 0.03, tx, ty); ctx.fill();
  }
}
function umbrella(ctx, x, y, r) {
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - r * 0.2); ctx.lineTo(x + r * 0.1, y + r * 1.1); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#f4efe6' : '#d63a3a';
    ctx.beginPath(); ctx.moveTo(x, y - r * 0.2); ctx.arc(x, y, r, Math.PI + (i * Math.PI) / 6, Math.PI + ((i + 1) * Math.PI) / 6); ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.lineWidth = 2.5; ctx.stroke();
}
function car(ctx, x, y, s, t) {
  const bob = Math.sin(t * 7) * 0.6;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 4 / s * s;
  // sombra
  ctx.fillStyle = 'rgba(43,26,46,.35)'; ctx.beginPath(); ctx.ellipse(0, 34, 120, 9, 0, 0, Math.PI * 2); ctx.fill();
  // carroceria
  ctx.fillStyle = '#2ec4d6';
  ctx.beginPath(); ctx.moveTo(-118, 18); ctx.quadraticCurveTo(-120, -6, -96, -8); ctx.lineTo(-40, -12); ctx.quadraticCurveTo(-28, -16, -16, -14);
  ctx.lineTo(56, -14); ctx.quadraticCurveTo(96, -12, 114, 0); ctx.quadraticCurveTo(122, 8, 118, 22); ctx.lineTo(-118, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8fe0ea'; ctx.beginPath(); ctx.moveTo(-108, -4); ctx.lineTo(100, -6); ctx.lineTo(108, 0); ctx.lineTo(-112, 2); ctx.fill();
  // faixa branca e cromados
  ctx.fillStyle = '#f4efe6'; ctx.fillRect(-112, 6, 228, 5); ctx.strokeRect(-112, 6, 228, 5);
  ctx.fillStyle = '#e8e2d6'; ctx.fillRect(108, 14, 14, 7); ctx.fillRect(-124, 14, 12, 7); ctx.strokeRect(108, 14, 14, 7); ctx.strokeRect(-124, 14, 12, 7);
  // para-brisa e bancos (conversível)
  ctx.fillStyle = 'rgba(220,240,255,.6)'; ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(10, -40); ctx.lineTo(16, -40); ctx.lineTo(6, -14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d9622b'; ctx.beginPath(); ctx.roundRect(-58, -30, 16, 18, 5); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-30, -28, 14, 16, 5); ctx.fill(); ctx.stroke();
  // farol
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.ellipse(112, 0, 5, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // rodas
  for (const wx of [-74, 72]) {
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(wx, 22, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4efe6'; ctx.beginPath(); ctx.arc(wx, 22, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c9c2b4'; ctx.beginPath(); ctx.arc(wx, 22, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawBeach(ctx, w, h, t) {
  const hz = h * 0.6;
  const sky = ctx.createLinearGradient(0, 0, 0, hz);
  sky.addColorStop(0, '#6d5aa6'); sky.addColorStop(0.45, '#e2739f'); sky.addColorStop(0.8, '#f79a55'); sky.addColorStop(1, '#ffd08a');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, hz + 2);
  // sol + brilho pulsando
  const m = Math.min(w, h), sx = w * 0.62, sy = hz - m * 0.05, sr = m * 0.13;
  const pulse = 0.5 + 0.5 * Math.sin(t * 1.4);
  const g = ctx.createRadialGradient(sx, sy, sr * 0.8, sx, sy, sr * (2.6 + pulse * 0.5));
  g.addColorStop(0, `rgba(255,236,190,${0.55 + pulse * 0.15})`); g.addColorStop(1, 'rgba(255,200,150,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, hz);
  ctx.fillStyle = '#fff4cf'; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  // nuvens
  const clouds = [[0.1, 0.18, 1, 6], [0.45, 0.1, 0.8, 9], [0.8, 0.26, 1.2, 5], [0.3, 0.34, 0.7, 11]];
  for (const [cx0, cy, sc, sp] of clouds) {
    const cx = ((cx0 * (w + 300) + t * sp) % (w + 300)) - 150, cy2 = cy * h, r = 26 * sc * (m / 700 + 0.4);
    ctx.fillStyle = 'rgba(255,214,222,.75)';
    for (const [dx, dy, rr] of [[0, 0, 1], [1.1, 0.2, 0.8], [-1.1, 0.25, 0.75], [0.4, -0.35, 0.8]]) { ctx.beginPath(); ctx.ellipse(cx + dx * r, cy2 + dy * r, rr * r * 1.4, rr * r * 0.7, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = 'rgba(196,130,180,.45)'; ctx.beginPath(); ctx.ellipse(cx, cy2 + r * 0.45, r * 2.2, r * 0.25, 0, 0, Math.PI * 2); ctx.fill();
  }
  // morros no horizonte (Pão de Açúcar estilizado)
  ctx.fillStyle = '#8a5a92';
  ctx.beginPath(); ctx.moveTo(0, hz); ctx.quadraticCurveTo(w * 0.08, hz - m * 0.12, w * 0.16, hz - m * 0.02); ctx.quadraticCurveTo(w * 0.2, hz - m * 0.22, w * 0.27, hz); ctx.fill();
  ctx.beginPath(); ctx.moveTo(w * 0.86, hz); ctx.quadraticCurveTo(w * 0.93, hz - m * 0.1, w, hz - m * 0.06); ctx.lineTo(w, hz); ctx.fill();
  // mar
  const sea = ctx.createLinearGradient(0, hz, 0, h * 0.76);
  sea.addColorStop(0, '#e38aa6'); sea.addColorStop(1, '#5b5697');
  ctx.fillStyle = sea; ctx.fillRect(0, hz, w, h * 0.16 + 2);
  for (let i = 0; i < 26; i++) {
    const yy = hz + 4 + (i % 9) * (h * 0.017), spread = (yy - hz) * 2.4 + 18;
    const xx = sx + Math.sin(i * 12.9) * spread, a = 0.35 + 0.35 * Math.sin(t * 3 + i * 1.7);
    ctx.strokeStyle = `rgba(255,240,200,${a})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xx - 10 - (i % 4) * 4, yy); ctx.lineTo(xx + 10 + (i % 3) * 4, yy); ctx.stroke();
  }
  // onda na areia
  const sandY = h * 0.76;
  ctx.fillStyle = '#f2c592'; ctx.fillRect(0, sandY, w, h * 0.09);
  ctx.fillStyle = 'rgba(255,250,240,.85)'; ctx.beginPath(); ctx.moveTo(0, sandY);
  for (let x = 0; x <= w; x += 20) ctx.lineTo(x, sandY + 3 + Math.sin(x * 0.03 + t * 2) * 3 + Math.sin(t * 0.9) * 2);
  ctx.lineTo(w, sandY); ctx.fill();
  for (const [ux, s] of [[0.12, 1], [0.34, 0.8], [0.9, 0.9]]) umbrella(ctx, w * ux, sandY + h * 0.035, 22 * s * (m / 700 + 0.4));
  // calçadão de ondinhas + rua
  const walkY = h * 0.85;
  ctx.fillStyle = '#f4efe6'; ctx.fillRect(0, walkY, w, h * 0.05);
  ctx.strokeStyle = '#2b1a2e'; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = 0; x <= w; x += 4) { const y = walkY + h * 0.025 + Math.sin(x * 0.06) * h * 0.012; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  ctx.fillStyle = '#4b3a52'; ctx.fillRect(0, h * 0.9, w, h * 0.1);
  ctx.fillStyle = '#ffdf00'; for (let x = (-t * 0) % 80; x < w; x += 80) ctx.fillRect(x, h * 0.95, 40, 4);
  // coqueiros
  const ph = h * 0.5;
  palm(ctx, w * 0.06, walkY + 4, ph * 0.85, 0.12, t, 0);
  palm(ctx, w * 0.22, walkY + 4, ph * 0.6, -0.1, t, 1.7);
  palm(ctx, w * 0.95, walkY + 4, ph * 0.95, -0.14, t, 3.1);
  // carro
  const cs = Math.max(0.55, Math.min(1.6, w / 900));
  car(ctx, w * 0.55, h * 0.9, cs, t);
  // pássaros
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const bx = ((t * 30 + i * 90) % (w + 200)) - 100, by = h * (0.2 + i * 0.05) + Math.sin(t * 2 + i) * 6, f = Math.sin(t * 9 + i) * 4;
    ctx.beginPath(); ctx.moveTo(bx - 8, by - f); ctx.quadraticCurveTo(bx - 3, by - 4, bx, by); ctx.quadraticCurveTo(bx + 3, by - 4, bx + 8, by - f); ctx.stroke();
  }
}
