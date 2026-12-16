// Texturas desenhadas em canvas (dono: gráficos). Nada baixado: tudo pintado no código.
import * as THREE from 'three';
import { rng } from './kit.js';

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, { repeat = false, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 2;
  return t;
}
const BR = { verde: '#009c3b', amarelo: '#ffdf00', azul: '#002776', piscina: '#2ec4d6', tijolo: '#d9622b', rosa: '#ff7aa8', cal: '#f4efe6', agua: '#8fd3c1' };
export { BR };

function speckle(g, w, h, n, cols, r, rmax = 2.2, alpha = 0.35) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * (0.4 + r() * 0.6);
    g.fillStyle = cols[(r() * cols.length) | 0];
    const s = 0.6 + r() * rmax;
    g.fillRect(r() * w, r() * h, s, s);
  }
  g.globalAlpha = 1;
}
function blob(g, x, y, rad, r, pts = 12) {
  g.beginPath();
  for (let i = 0; i <= pts; i++) {
    const a = (i / pts) * Math.PI * 2, rr = rad * (0.65 + r() * 0.5);
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.closePath(); g.fill();
}

/** Azulejo português: 2×2 ladrilhos por repetição (1 repetição ≈ 0,3 m). */
export function azulejo() {
  const [c, g] = cv(256, 256); const T = 128;
  for (let iy = 0; iy < 2; iy++) for (let ix = 0; ix < 2; ix++) {
    g.save(); g.translate(ix * T, iy * T);
    g.fillStyle = '#f3f0e8'; g.fillRect(0, 0, T, T);
    g.strokeStyle = '#1d4fa3'; g.fillStyle = '#1d4fa3'; g.lineWidth = 5;
    // quartos de círculo nos cantos (formam rosáceas com os vizinhos)
    for (const [cx, cy] of [[0, 0], [T, 0], [0, T], [T, T]]) {
      g.beginPath(); g.arc(cx, cy, 34, 0, Math.PI * 2); g.stroke();
      g.beginPath(); g.arc(cx, cy, 18, 0, Math.PI * 2); g.fill();
    }
    // flor central
    g.save(); g.translate(T / 2, T / 2);
    for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(0, -22, 7, 17, 0, 0, Math.PI * 2); g.fillStyle = k % 2 ? '#2f6fd0' : '#173f8a'; g.fill(); }
    g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fillStyle = '#e9b93a'; g.fill();
    g.restore();
    // losango fino
    g.lineWidth = 3; g.strokeStyle = '#2f6fd0';
    g.beginPath(); g.moveTo(T / 2, 8); g.lineTo(T - 8, T / 2); g.lineTo(T / 2, T - 8); g.lineTo(8, T / 2); g.closePath(); g.stroke();
    // rejunte
    g.fillStyle = '#c9c3b5'; g.fillRect(0, 0, T, 2); g.fillRect(0, 0, 2, T);
    g.restore();
  }
  return tex(c, { repeat: true });
}

/** Parede chapiscada. peeling=true: tinta velha descascada. false: pintada (barrado verde-água + faixa amarela). */
export function wall(peeling) {
  const W = 512, H = 512; const [c, g] = cv(W, H); const r = rng(peeling ? 7 : 8);
  if (peeling) {
    g.fillStyle = '#d6cbb2'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#a7c4a8'; g.fillRect(0, H * 0.74, W, H * 0.26); // barrado velho
    speckle(g, W, H, 9000, ['#8d846f', '#efe7d2', '#b7ab90'], r);
    // manchas de infiltração
    for (let i = 0; i < 6; i++) { g.globalAlpha = 0.18; g.fillStyle = '#7a6a4c'; const x = r() * W; g.fillRect(x, 0, 14 + r() * 40, 60 + r() * 220); }
    g.globalAlpha = 1;
    // descascados: mostra o reboco cinza
    for (let i = 0; i < 26; i++) {
      const x = r() * W, y = r() * H, s = 8 + r() * 34;
      g.fillStyle = '#9c9488'; blob(g, x, y, s, r);
      g.fillStyle = '#8a8276'; speckleIn(g, x, y, s, r);
      g.strokeStyle = '#f3ecda'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, s * 0.95, r() * 3, r() * 3 + 2); g.stroke();
    }
    // tijolinho aparecendo
    for (let i = 0; i < 4; i++) {
      const x = r() * (W - 60), y = r() * (H - 40);
      g.fillStyle = '#9c9488'; blob(g, x + 30, y + 18, 34, r);
      g.fillStyle = '#b45a36';
      for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) g.fillRect(x + 8 + j * 26 + (k % 2) * 12, y + 4 + k * 11, 22, 8);
    }
  } else {
    g.fillStyle = BR.cal; g.fillRect(0, 0, W, H);
    g.fillStyle = BR.agua; g.fillRect(0, H * 0.72, W, H * 0.28);
    g.fillStyle = BR.amarelo; g.fillRect(0, H * 0.7, W, H * 0.025);
    g.fillStyle = BR.verde; g.fillRect(0, H * 0.725, W, H * 0.008);
    speckle(g, W, H, 7000, ['#d8d0bf', '#ffffff', '#c8c0ae'], r, 2, 0.25);
    // pinceladas
    g.globalAlpha = 0.07; g.fillStyle = '#b9ad94';
    for (let i = 0; i < 40; i++) g.fillRect(r() * W, r() * H * 0.7, 40 + r() * 80, 3);
    g.globalAlpha = 1;
  }
  return tex(c, { repeat: true });
}
function speckleIn(g, x, y, s, r) { for (let i = 0; i < 30; i++) { g.fillRect(x + (r() - 0.5) * s * 1.4, y + (r() - 0.5) * s * 1.4, 2, 2); } }

/** Piso de cimento queimado. cracked=true: rachado e manchado de óleo. */
export function floor(cracked) {
  const W = 1024; const [c, g] = cv(W, W); const r = rng(cracked ? 21 : 22);
  g.fillStyle = cracked ? '#a59c8e' : '#b9aa96'; g.fillRect(0, 0, W, W);
  // manchas de queimado
  for (let i = 0; i < 70; i++) { g.globalAlpha = 0.06 + r() * 0.06; g.fillStyle = r() < 0.5 ? '#7d7466' : '#cfc4b2'; blob(g, r() * W, r() * W, 30 + r() * 110, r, 10); }
  g.globalAlpha = 1;
  speckle(g, W, W, 14000, ['#857d70', '#c6bcac', '#958c7d'], r, 2, 0.35);
  // juntas de dilatação (a cada ~2 m numa repetição de ~7 m)
  g.strokeStyle = cracked ? '#6d665b' : '#8f8170'; g.lineWidth = 3;
  for (let i = 1; i < 4; i++) { const p = (i / 4) * W; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, W); g.moveTo(0, p); g.lineTo(W, p); g.stroke(); }
  if (cracked) {
    // rachaduras
    g.strokeStyle = '#3e3a33'; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      let x = r() * W, y = r() * W, a = r() * Math.PI * 2;
      g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y);
      const n = 12 + (r() * 20 | 0);
      for (let k = 0; k < n; k++) {
        a += (r() - 0.5) * 1.1; x += Math.cos(a) * 14; y += Math.sin(a) * 14; g.lineTo(x, y);
        if (r() < 0.15) { g.stroke(); g.lineWidth = Math.max(1, g.lineWidth - 0.4); g.beginPath(); g.moveTo(x, y); }
      }
      g.stroke();
    }
    // manchas de óleo
    for (let i = 0; i < 10; i++) { g.globalAlpha = 0.35 + r() * 0.3; g.fillStyle = '#2b2620'; blob(g, r() * W, r() * W, 12 + r() * 45, r, 14); }
    g.globalAlpha = 1;
    // buracos no reboco
    for (let i = 0; i < 6; i++) { g.fillStyle = '#7a7163'; blob(g, r() * W, r() * W, 6 + r() * 14, r, 8); }
  } else {
    // brilho de cera
    g.globalAlpha = 0.08; g.fillStyle = '#fff6e0';
    for (let i = 0; i < 18; i++) blob(g, r() * W, r() * W, 60 + r() * 120, r, 10);
    g.globalAlpha = 1;
  }
  return tex(c, { repeat: true });
}

/** Mural grafitado: sol, arara, morros, letras. */
export function mural() {
  const W = 1024, H = 512; const [c, g] = cv(W, H); const r = rng(33);
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2ec4d6'); sky.addColorStop(0.7, '#ffd36b'); sky.addColorStop(1, '#ff9a5a');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // sol com raios
  g.save(); g.translate(790, 170);
  for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.fillStyle = i % 2 ? '#ffdf00' : '#ffb21f'; g.beginPath(); g.moveTo(-18, 0); g.lineTo(18, 0); g.lineTo(0, -170); g.closePath(); g.fill(); }
  g.beginPath(); g.arc(0, 0, 80, 0, Math.PI * 2); g.fillStyle = '#ffdf00'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#d9622b'; g.stroke();
  g.fillStyle = '#3a1d10'; g.beginPath(); g.arc(-26, -12, 8, 0, 7); g.arc(26, -12, 8, 0, 7); g.fill();
  g.lineWidth = 7; g.beginPath(); g.arc(0, 6, 36, 0.2, Math.PI - 0.2); g.stroke();
  g.restore();
  // morros (Pão de Açúcar estilizado)
  g.fillStyle = '#009c3b'; g.beginPath(); g.moveTo(0, H); g.bezierCurveTo(120, 230, 230, 230, 330, H); g.fill();
  g.fillStyle = '#0b7d36'; g.beginPath(); g.moveTo(240, H); g.bezierCurveTo(330, 300, 420, 330, 520, H); g.fill();
  g.fillStyle = '#2ec4d6'; g.fillRect(0, H - 50, W, 50);
  g.fillStyle = '#ffffff'; for (let x = 0; x < W; x += 60) { g.beginPath(); g.arc(x + 30, H - 50, 30, Math.PI, 0); g.fill(); }
  // arara
  g.save(); g.translate(220, 210); g.rotate(-0.25);
  g.fillStyle = '#e8322b'; g.beginPath(); g.ellipse(0, 0, 55, 95, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#1d4fa3'; g.beginPath(); g.moveTo(-20, 60); g.lineTo(-90, 220); g.lineTo(-40, 210); g.lineTo(20, 70); g.fill();
  g.fillStyle = '#ffdf00'; g.beginPath(); g.moveTo(10, 70); g.lineTo(-30, 230); g.lineTo(30, 200); g.fill();
  g.fillStyle = '#1d4fa3'; g.beginPath(); g.ellipse(40, 10, 34, 80, 0.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffdf00'; g.beginPath(); g.ellipse(48, -10, 16, 46, 0.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e8322b'; g.beginPath(); g.arc(0, -95, 45, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-12, -95, 22, 18, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#111'; g.beginPath(); g.arc(-10, -97, 7, 0, 7); g.fill();
  g.fillStyle = '#2a2a2a'; g.beginPath(); g.moveTo(-40, -100); g.quadraticCurveTo(-80, -80, -60, -45); g.lineTo(-38, -75); g.fill();
  g.restore();
  // letras de grafite
  const word = 'VAI QUE DÁ!';
  g.save(); g.translate(560, 380); g.rotate(-0.06);
  g.font = '900 118px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 26; g.strokeStyle = '#1b1b1b'; g.strokeText(word, 6, 8);
  g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.strokeText(word, 0, 0);
  const lg = g.createLinearGradient(0, -60, 0, 60); lg.addColorStop(0, '#ff7aa8'); lg.addColorStop(0.5, '#ffdf00'); lg.addColorStop(1, '#d9622b');
  g.fillStyle = lg; g.fillText(word, 0, 0);
  g.restore();
  // respingos de spray
  for (let i = 0; i < 160; i++) { g.fillStyle = ['#ff7aa8', '#ffdf00', '#1d4fa3', '#009c3b', '#fff'][(r() * 5) | 0]; g.globalAlpha = 0.7; g.beginPath(); g.arc(r() * W, r() * H, 1 + r() * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  // contorno de parede (borda gasta)
  g.lineWidth = 10; g.strokeStyle = 'rgba(80,60,40,.25)'; g.strokeRect(0, 0, W, H);
  return tex(c);
}

/** Placa "GAMBIARRA MOTORS". painted=true: tábua pintada a pincel; false: papelão escrito com pincel atômico. */
export function sign(painted) {
  const W = 1024, H = 256; const [c, g] = cv(W, H); const r = rng(painted ? 41 : 42);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (painted) {
    g.fillStyle = BR.verde; g.fillRect(0, 0, W, H);
    g.fillStyle = BR.amarelo; g.fillRect(0, 0, W, 16); g.fillRect(0, H - 16, W, 16);
    g.fillStyle = '#0d7a33'; for (let i = 0; i < 30; i++) g.fillRect(0, r() * H, W, 1); // veio da madeira
    g.font = 'italic 900 112px "Trebuchet MS", "Arial Black", sans-serif';
    g.lineWidth = 16; g.strokeStyle = BR.azul; g.strokeText('GAMBIARRA', W / 2, 98);
    g.fillStyle = BR.amarelo; g.fillText('GAMBIARRA', W / 2, 94);
    g.font = 'italic 800 52px "Trebuchet MS", sans-serif';
    g.lineWidth = 10; g.strokeStyle = BR.azul; g.strokeText('★ MOTORS ★  mecânica em geral', W / 2, 192);
    g.fillStyle = BR.cal; g.fillText('★ MOTORS ★  mecânica em geral', W / 2, 190);
  } else {
    g.fillStyle = '#c49a64'; g.fillRect(0, 0, W, H);
    speckle(g, W, H, 3000, ['#a87f4d', '#d9b37e'], r, 3, 0.4);
    g.fillStyle = '#9b7645'; for (let x = 20; x < W; x += 18) g.fillRect(x, 0, 3, H); // onda do papelão
    g.globalAlpha = 0.25; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    g.font = '700 120px "Comic Sans MS", "Segoe Print", cursive';
    g.fillStyle = '#1a1a1a'; g.save(); g.translate(W / 2, 100); g.rotate(-0.04); g.fillText('GAMBIARRA', 0, 0); g.restore();
    g.font = '700 64px "Comic Sans MS", "Segoe Print", cursive'; g.fillStyle = '#b8261d';
    g.save(); g.translate(W / 2 + 40, 195); g.rotate(0.03); g.fillText('motors - conserta tudo', 0, 0); g.restore();
    g.fillStyle = 'rgba(70,40,20,.35)'; g.fillRect(W - 120, 0, 120, 60); // fita crepe
  }
  return tex(c);
}

/** Calendário de borracharia. */
export function calendar() {
  const [c, g] = cv(256, 384);
  g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 256, 384);
  const sky = g.createLinearGradient(0, 0, 0, 180); sky.addColorStop(0, '#2ec4d6'); sky.addColorStop(1, '#ffe39a');
  g.fillStyle = sky; g.fillRect(10, 10, 236, 170);
  g.fillStyle = '#009c3b'; g.fillRect(10, 140, 236, 40);
  // pneu gigante sorridente
  g.fillStyle = '#222'; g.beginPath(); g.arc(128, 105, 62, 0, 7); g.fill();
  g.fillStyle = '#888'; g.beginPath(); g.arc(128, 105, 30, 0, 7); g.fill();
  g.fillStyle = '#ffdf00'; g.beginPath(); g.arc(128, 105, 12, 0, 7); g.fill();
  g.fillStyle = '#d9622b'; g.font = '900 30px Impact, sans-serif'; g.textAlign = 'center';
  g.fillText('BORRACHARIA', 128, 212);
  g.fillStyle = '#1d4fa3'; g.font = '700 20px sans-serif'; g.fillText('DEZEMBRO', 128, 240);
  g.fillStyle = '#333'; g.font = '13px sans-serif';
  for (let d = 0; d < 31; d++) { const x = 24 + (d % 7) * 34, y = 266 + ((d / 7) | 0) * 24; g.fillStyle = d % 7 === 0 ? '#c0392b' : '#333'; g.fillText(String(d + 1), x, y); }
  g.strokeStyle = '#c0392b'; g.lineWidth = 3; g.beginPath(); g.arc(24 + 3 * 34, 266 + 2 * 24 - 5, 13, 0, 7); g.stroke();
  return tex(c);
}

/** Painel perfurado com silhuetas de ferramenta. */
export function pegboard() {
  const [c, g] = cv(512, 256);
  g.fillStyle = '#b08a5a'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#6e5333'; for (let y = 10; y < 256; y += 18) for (let x = 10; x < 512; x += 18) g.fillRect(x, y, 4, 4);
  g.fillStyle = 'rgba(30,20,10,.55)';
  const tool = (x, y, w, h, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillRect(-w / 2, -h / 2, w, h); g.restore(); };
  for (let i = 0; i < 7; i++) { tool(40 + i * 22, 90, 8, 110); g.beginPath(); g.arc(40 + i * 22, 30, 10, 0, 7); g.fill(); } // chaves
  tool(250, 80, 16, 120, 0.2); tool(290, 80, 16, 120, -0.2); // alicates
  tool(380, 70, 90, 20); tool(380, 70, 22, 110); // martelo
  tool(460, 110, 14, 150); g.beginPath(); g.arc(460, 30, 18, 0, 7); g.fill();
  return tex(c);
}

/** Céu azul com nuvens (para esfera: u = volta, v = altura). */
export function sky() {
  const W = 1024, H = 512; const [c, g] = cv(W, H); const r = rng(55);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#7d78c2'); gr.addColorStop(0.22, '#b78fc9'); gr.addColorStop(0.36, '#f49ab3'); gr.addColorStop(0.46, '#ffb27a'); gr.addColorStop(0.5, '#ffd79a'); gr.addColorStop(0.52, '#e9b98f'); gr.addColorStop(1, '#c99a7a');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // nuvens de desenho (bolhas brancas com sombra lilás)
  for (let i = 0; i < 16; i++) {
    const x = r() * W, y = 90 + r() * 140, s = 18 + r() * 26;
    for (const [col, oy] of [['#c78bb0', 7], ['#ffd0c0', 0]]) {
      g.fillStyle = col;
      for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + k * s * 0.9 - s * 2, y + oy - Math.sin((k / 5) * Math.PI) * s * 0.9, s * (0.8 + r() * 0.5), 0, 7); g.fill(); }
      g.fillRect(x - s * 2.6, y + oy, s * 5.6, s * 0.8);
    }
  }
  return tex(c);
}

/** Fachadas do outro lado da rua (casas coloridas, padaria, bar). */
export function facades() {
  const W = 2048, H = 512; const [c, g] = cv(W, H); const r = rng(77);
  g.fillStyle = '#e8c79a'; g.fillRect(0, 0, W, H);
  const cols = ['#ff7aa8', '#2ec4d6', '#ffdf00', '#8fd3c1', '#d9622b', '#f4efe6', '#7fb2ff', '#c7e05a'];
  const names = ['PADARIA', 'BAR DO ZÉ', 'SALÃO DA NEIDE', 'AÇOUGUE', 'LAN HOUSE', 'MERCADINHO', 'BORRACHARIA', 'IGREJINHA'];
  let x = 0, i = 0;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  while (x < W) {
    const w = 170 + r() * 150, h = 230 + r() * 180, col = cols[i % cols.length];
    const y0 = H - h;
    g.fillStyle = col; g.fillRect(x, y0, w, h);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + w - 10, y0, 10, h);
    // telhado / platibanda
    g.fillStyle = '#b4532a'; if (r() < 0.5) { g.beginPath(); g.moveTo(x - 6, y0); g.lineTo(x + w / 2, y0 - 50); g.lineTo(x + w + 6, y0); g.fill(); } else g.fillRect(x, y0 - 14, w, 14);
    // porta de enrolar ou porta
    const shop = r() < 0.6;
    if (shop) {
      g.fillStyle = '#9aa3ab'; g.fillRect(x + 18, H - 130, w - 36, 130);
      g.fillStyle = '#7b848c'; for (let k = H - 130; k < H; k += 10) g.fillRect(x + 18, k, w - 36, 3);
      g.fillStyle = '#fff'; g.fillRect(x + 12, H - 175, w - 24, 38);
      g.fillStyle = ['#c0392b', '#1d4fa3', '#009c3b'][i % 3]; g.font = '800 24px "Trebuchet MS", sans-serif';
      g.fillText(names[i % names.length], x + w / 2, H - 156);
    } else {
      g.fillStyle = '#6b3b22'; g.fillRect(x + w / 2 - 24, H - 110, 48, 110);
      g.fillStyle = '#3a5a7a'; g.fillRect(x + 20, H - 120, 46, 46); g.fillRect(x + w - 66, H - 120, 46, 46);
    }
    // janelas de cima
    if (h > 300) { g.fillStyle = '#3a5a7a'; g.fillRect(x + 30, y0 + 40, 50, 60); g.fillRect(x + w - 80, y0 + 40, 50, 60); g.fillStyle = '#fff'; g.fillRect(x + 54, y0 + 40, 3, 60); g.fillRect(x + w - 56, y0 + 40, 3, 60); }
    // pichação / grade / caixa d'água
    if (r() < 0.5) { g.fillStyle = '#2e6db4'; g.fillRect(x + w * 0.3, y0 - 60, 60, 46); }
    if (r() < 0.4) { g.strokeStyle = '#222'; g.lineWidth = 4; g.font = 'italic 700 26px sans-serif'; g.strokeText('~ vai ~', x + w / 2, y0 + h * 0.45); }
    x += w + 4 + r() * 10; i++;
  }
  // fios de poste
  g.strokeStyle = '#2a2a2a'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(0, 40 + k * 14); g.quadraticCurveTo(W / 2, 90 + k * 14, W, 40 + k * 14); g.stroke(); }
  return tex(c, { repeat: true });
}

/** Gradiente vertical para raio de sol (alfa). */
export function rayTex() {
  const [c, g] = cv(64, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,240,200,0.9)'); gr.addColorStop(0.6, 'rgba(255,230,180,0.35)'); gr.addColorStop(1, 'rgba(255,220,170,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  const h = g.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(0.25, 'rgba(0,0,0,0)'); h.addColorStop(0.75, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = h; g.fillRect(0, 0, 64, 256);
  return tex(c);
}

/** Bolinha macia (fumaça, poeira). */
export function soft() {
  const [c, g] = cv(64, 64);
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return tex(c);
}

/** Etiqueta simples (adesivos, visor do rádio, plaquinhas). */
export function label(text, { w = 256, h = 64, bg = '#ffdf00', fg = '#002776', font = '800 34px "Trebuchet MS", sans-serif', round = 10 } = {}) {
  const [c, g] = cv(w, h);
  g.fillStyle = bg; g.beginPath(); g.roundRect ? g.roundRect(0, 0, w, h, round) : g.rect(0, 0, w, h); g.fill();
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 2);
  return tex(c);
}

/** Pôster "Óleo é vida" / tabela de preço pintada. */
export function priceBoard() {
  const [c, g] = cv(256, 320);
  g.fillStyle = '#1f3d2b'; g.fillRect(0, 0, 256, 320);
  g.strokeStyle = '#c49a64'; g.lineWidth = 12; g.strokeRect(6, 6, 244, 308);
  g.fillStyle = '#f4efe6'; g.font = '700 26px "Comic Sans MS", "Segoe Print", cursive'; g.textAlign = 'left';
  const L = [['TABELA', ''], ['óleo', 'R$ 90'], ['vela', 'R$ 60'], ['bateria', 'R$ 350'], ['pneu', 'R$ 40'], ['correia', 'R$ 120'], ['FIADO SÓ', 'AMANHÃ']];
  L.forEach(([a, b], i) => { g.fillStyle = i === 0 || i === 6 ? '#ffdf00' : '#f4efe6'; g.fillText(a, 22, 50 + i * 40); g.textAlign = 'right'; g.fillText(b, 236, 50 + i * 40); g.textAlign = 'left'; });
  return tex(c);
}
