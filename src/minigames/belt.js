// Correia dentada (2D pintado): soltar tensor, tirar a velha, alinhar marcas, passar a nova, tensionar.
import { W, H, TAU, shade, rr, hgrad, vgrad, ink, slab, metal, hexNut, backdrop, grime, warmLight, hose, label, brushIn, fillShaded, rect, contact, eIn, eOut, lerp } from './paintkit.js';

const K = 420, X = (x) => 640 + x * K, Y = (y) => 380 - y * K;
const P_ = [
  { id: 'crank', name: 'virabrequim', x: 0, y: -0.5, r: 0.16, col: '#8d9496' },
  { id: 'tens', name: 'tensor', x: 0.38, y: -0.05, r: 0.08, col: '#e8e2d6' },
  { id: 'cam', name: 'comando', x: 0.05, y: 0.55, r: 0.2, col: '#8d9496' },
  { id: 'idler', name: 'polia lisa', x: -0.4, y: 0.3, r: 0.07, col: '#e8e2d6' },
  { id: 'pump', name: "bomba d'água", x: -0.35, y: -0.2, r: 0.11, col: '#4f8fa6' },
];
const P = P_;

// ---------- pixel art nativa (grade 320x180; 1 pixel = 4 pontos) ----------
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dither = (pal, t, x, y) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(t * (pal.length - 1) + BAYER[y & 3][x & 3] / 16)))];
function bg(S, color) { // frente do motor com o capô aberto: para-lamas dos lados, tampa da distribuição no meio
  return S.pixBg((P) => {
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) P.set(x, y, dither(['#1d1512', '#2b1f1a', '#3a2a22'], 0.35 + 0.4 * Math.sin(x / 320 * Math.PI), x, y));
    for (const [x0, x1] of [[0, 37], [282, 319]]) { P.rect(x0, 0, x1, 179, color); P.rect(x0 + 22, 0, x0 + 23, 179, shade(color, 0.25)); P.rect(x0 === 0 ? x1 : x0, 0, x0 === 0 ? x1 : x0, 179, shade(color, -0.35)); }
    P.rect(0, 0, 319, 6, shade(color, -0.45)); for (let x = 50; x < 280; x += 40) P.rect(x, 1, x + 24, 4, shade(color, -0.3)); // capô aberto
    // tampa da distribuição (cinza, pontilhada) com parafusos
    P.poly([[82, 8], [240, 8], [247, 172], [77, 172]], (x, y) => dither(['#4e5356', '#5f6466', '#6d7275', '#7d8285'], 0.25 + (x - 77) / 170 * 0.7, x, y));
    for (const [x, y] of [[90, 17], [232, 17], [88, 162], [237, 162], [220, 82], [95, 90]]) { P.rect(x - 2, y - 2, x + 2, y + 2, '#9aa0a6'); P.set(x + 2, y + 2, '#4a4e52'); P.set(x - 2, y - 2, '#c9cfd1'); }
    for (let k = 0; k < 16; k++) P.set(90 + Math.floor(Math.abs(Math.sin(k * 7.1)) * 140), 15 + Math.floor(Math.abs(Math.sin(k * 3.3)) * 150), '#3a3e42'); // sujeirinha
    P.line(250, 140, 265, 150, '#2b2422', 6); P.line(265, 150, 278, 130, '#2b2422', 6); P.line(278, 130, 283, 118, '#2b2422', 6); // mangueira
    // setinhas fixas das marcas (comando e virabrequim)
    for (const id of ['crank', 'cam']) { const p = P_.find((q) => q.id === id), x = X(p.x) / 4, y = (Y(p.y) - p.r * K - 14) / 4;
      P.poly([[x - 3.5, y - 6.5], [x + 3.5, y - 6.5], [x, y]], '#f1c43c'); }
  });
}
function pulleySprite(S, p) { // polia em pixel: disco com luz de cima, dentes (nas dentadas), furos, miolo sextavado e marquinha amarela
  const r = p.r * K / 4, toothed = p.id === 'crank' || p.id === 'cam', n = Math.ceil(r * 2 + 4), c = n / 2;
  return S.pixSprite(n, n, (L) => {
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy); if (d > r) continue;
      let col = (dx + dy) < -r * 0.5 ? shade(p.col, 0.35) : (dx + dy) > r * 0.6 ? shade(p.col, -0.35) : p.col;
      if (toothed && d > r - 1.6 && Math.floor((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2) * Math.round(r * 2)) % 2) col = shade(p.col, -0.5);
      if (Math.abs(d - r * 0.8) < 0.5) col = shade(p.col, -0.3);
      if (d < Math.max(2, r * 0.22)) col = '#5f6668'; if (d < Math.max(1, r * 0.1)) col = '#3b3d40';
      L.set(x, y, col);
    }
    if (r > 10) for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.4; L.ellipse(c + Math.cos(a) * r * 0.5, c + Math.sin(a) * r * 0.5, r * 0.14, r * 0.14, '#2b2422'); }
    if (toothed) L.poly([[c - 1.5, c - r * 0.92], [c + 1.5, c - r * 0.92], [c + 1, c - r * 0.6], [c - 1, c - r * 0.6]], '#f1c43c');
  });
}
// laço externo da correia (tangentes + arcos), em coordenadas do motor (y pra cima)
function loopPts(pos) {
  const pts = [], n = P.length;
  const N = (A, B) => { const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, s = (A.r - B.r) / L, c = Math.sqrt(1 - s * s); return [s * ux + c * uy, s * uy - c * ux]; };
  const Q = P.map((p, i) => ({ x: pos[i].x, y: pos[i].y, r: p.r }));
  for (let i = 0; i < n; i++) {
    const A = Q[i], nin = N(Q[(i - 1 + n) % n], A), nout = N(A, Q[(i + 1) % n]);
    let a0 = Math.atan2(nin[1], nin[0]), a1 = Math.atan2(nout[1], nout[0]);
    while (a1 < a0) a1 += TAU;
    for (let k = 0; k <= 10; k++) { const a = a0 + (a1 - a0) * (k / 10); pts.push([X(A.x + Math.cos(a) * (A.r + 0.016)), Y(A.y + Math.sin(a) * (A.r + 0.016))]); }
  }
  return pts;
}
function drawBelt(g, pts, old, t) {
  g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
  g.strokeStyle = '#1d1410'; g.lineWidth = 15; g.stroke();
  g.strokeStyle = old ? '#3a302a' : '#26201c'; g.lineWidth = 10; g.stroke();
  g.setLineDash([3, 6]); g.strokeStyle = old ? 'rgba(200,180,150,.25)' : 'rgba(255,240,210,.35)'; g.lineWidth = 6; g.stroke(); g.setLineDash([]);
  if (old) { g.strokeStyle = '#f0d9b0'; g.lineWidth = 1.6; for (let i = 3; i < pts.length; i += 7) { const [x, y] = pts[i], [x2, y2] = pts[i - 1]; const nx = -(y - y2), ny = x - x2, L = Math.hypot(nx, ny) || 1; g.beginPath(); g.moveTo(x - (nx / L) * 5, y - (ny / L) * 5); g.lineTo(x + (nx / L) * 3 + 2, y + (ny / L) * 3); g.lineTo(x + (nx / L) * 6, y + (ny / L) * 6 - 2); g.stroke(); } }
}

export default {
  title: 'Troca de correia',
  par: 85,
  steps: () => ['Soltar tensor', 'Tirar a velha', 'Alinhar marcas', 'Passar a nova', 'Tensionar', 'Testar'],
  async play(S, { car }) {
    S.setBg(bg(S, car.color || '#2ec4d6'));
    const pos = P.map((p) => ({ x: p.x, y: p.y }));
    const objs = P.map((p, i) => S.add({ x: X(p.x), y: Y(p.y), z: 3, img: pulleySprite(S, p), hr: Math.max(40, p.r * K), i }));
    S.tick(() => objs.forEach((o, i) => { o.x = X(pos[i].x); o.y = Y(pos[i].y); }));
    const by = Object.fromEntries(P.map((p, i) => [p.id, { p, o: objs[i], i }]));
    const belts = { old: { on: true, dy: 0, a: 1 }, nw: { on: false } };
    const beltObj = S.add({ x: 640, y: 380, z: 4, hw: 220, hh: 300, draw(g) {
      g.translate(-640, -380);
      if (belts.old.on) { g.save(); g.translate(0, belts.old.dy); g.globalAlpha = belts.old.a; drawBelt(g, loopPts(pos), true); g.restore(); }
      if (belts.nw.on) drawBelt(g, loopPts(pos), false);
    } });
    const T = by.tens;

    // 1. tensor
    S.step(0, 'Solta o parafuso do tensor (a polia branca da direita): pra ESQUERDA.');
    await S.pick([T.o], { hintAfter: 3 });
    await S.turn({ obj: T.o, dir: -1, turns: 1, onProgress: (f, d) => { T.o.rot -= d * TAU; } });
    await S.tween(pos[T.i], { x: 0.46 }, 300);
    S.sfx('parafuso'); S.boom('TLEC!', T.o.x + 80, T.o.y - 60, { size: 22 });
    // 2. velha
    S.step(1, 'Correia velha, toda rachada. Puxa ela fora.');
    await S.pick([beltObj], { hintAfter: 3 });
    S.boom('NHEEC!', 900, 200, { size: 28 });
    S.emit('flake', 700, 380, 14, { color: '#3a302a', speed: 200, size: 4, floor: 700 });
    await S.tween(belts.old, { dy: 500, a: 0 }, 550, eIn);
    belts.old.on = false; beltObj.visible = false;
    // 3. marcas
    for (const id of ['crank', 'cam']) {
      const { p, o } = by[id];
      o.rot = 1.4 + Math.random() * 3;
      S.step(2, `Gira a polia do ${p.name} até a marca amarela bater na setinha.`);
      for (;;) {
        await spinFree(S, o);
        let e = ((o.rot % TAU) + TAU) % TAU; if (e > Math.PI) e = TAU - e;
        const deg = (e * 180) / Math.PI;
        if (deg > 20) { S.oops('Tá longe ainda, olha a setinha!', 0.02, 'Marca desalinhada', o); continue; }
        S.penal(Math.min(0.1, deg * 0.006), deg > 6 ? 'Marca um pouco fora' : null);
        S.good(deg < 4 ? 'Na mosca!' : 'Quase em cima, serve.', 'clique');
        S.boom(deg < 4 ? 'NA MOSCA!' : 'TÁ BOM!', o.x + 120, o.y - 40, { size: 24 });
        break;
      }
    }
    // 4. passar a nova (adesivo do capô pintado no canto)
    pos[T.i].x = 0.38;
    const offStk = S.overlay((g) => {
      g.translate(160, 160); g.rotate(-0.05);
      g.beginPath(); g.roundRect(-120, -125, 240, 260, 12); g.fillStyle = '#f4efe6'; g.fill(); ink(g, 3);
      g.fillStyle = 'rgba(241,196,60,.8)'; g.fillRect(-40, -136, 80, 20);
      label(g, 'ADESIVO DO CAPÔ', 0, -102, { size: 12, color: '#1d1410', stroke: null });
      const sx = (x) => x * 200, sy = (y) => 10 - y * 160;
      g.setLineDash([6, 4]); g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(sx(p.x), sy(p.y)) : g.moveTo(sx(p.x), sy(p.y)))); g.closePath(); g.strokeStyle = '#1d1410'; g.lineWidth = 3; g.stroke(); g.setLineDash([]);
      P.forEach((p) => { g.beginPath(); g.arc(sx(p.x), sy(p.y), p.r * 80, 0, TAU); g.fillStyle = p.id === 'crank' ? '#f1c43c' : '#8fd3c1'; g.fill(); ink(g, 2); });
      label(g, 'começa aqui', sx(0), sy(-0.5) + 30, { size: 10, color: '#c7453b', stroke: null });
    });
    S.step(3, 'Passa a correia nova: começa no virabrequim (embaixo) e vai polia por polia, por fora.');
    let k = 0, dir = 0;
    const glowed = new Set();
    const offG = S.overlay((g) => { for (const i of glowed) { const o = objs[i], r = P[i].r * K + 7; g.beginPath(); g.arc(o.x, o.y, r, 0, TAU); g.strokeStyle = '#1d1410'; g.lineWidth = 14; g.stroke(); g.strokeStyle = '#26201c'; g.lineWidth = 9; g.stroke(); } });
    await S.pick([by.crank.o], { hintAfter: 3 }); glowed.add(0); k = 1; S.boom('ENCAIXA!', by.crank.o.x + 130, by.crank.o.y - 30, { size: 20 });
    while (k < P.length) {
      const o = await S.pick(objs, { hint: false });
      const i = o.i;
      const next = dir === 0 ? (i === 1 ? 1 : i === P.length - 1 ? -1 : 0) : dir;
      const want = ((dir || next) > 0) ? k : (P.length - k) % P.length;
      if (!next || i !== want) { S.oops('Por aí não! Olha o adesivo.', 0.05, 'Errou o caminho da correia', o); continue; }
      dir = next; glowed.add(i); k++; S.sfx('clique'); S.boom('TUC!', o.x + 60, o.y - 50, { size: 18, life: 0.5 });
    }
    offG(); offStk();
    belts.nw.on = true; beltObj.visible = true;
    S.good('Correia no lugar!');
    // 5. tensionar
    S.step(4, 'Tensiona: segura e solta na faixa VERDE.');
    pos[T.i].x = 0.46;
    await S.torque({ title: 'Tensão', green: [0.58, 0.76], label: 'Segura pra esticar', at: T.o, obj: T.o, onValue: (v) => { pos[T.i].x = 0.46 - Math.min(1, v) * 0.08; } });
    S.say('Aperta o parafuso do tensor pra DIREITA.');
    await S.turn({ obj: T.o, dir: 1, turns: 0.8, onProgress: (f, d) => { T.o.rot += d * TAU; } });
    S.step(5, 'Dá a partida: não pode ter chiado.');
    await S.finalTest({ kind: 'silencio' });
    S.good('Ligou sem chiado, motor sincronizado!');
    let spin = 0; const offSpin = S.tick((dt) => { spin += dt; objs.forEach((o, i) => { o.rot += dt * 6 / (P[i].r * 10); }); });
    S.boom('VRUUM!', 640, 120, { size: 44, life: 1.2 });
    await S.wait(900); offSpin();
  },
};

// girar a polia na mão: arrasta em volta e solta
function spinFree(S, o) {
  return S.task((done) => {
    let prevA = null, acc = 0;
    const hl = S.hints([o]);
    const off = S.setInput({
      down(p) { if (Math.hypot(p.x - o.x, p.y - o.y) > S.rOf(o) * 2.4) return; prevA = Math.atan2(p.y - o.y, p.x - o.x); },
      move(p) {
        if (prevA === null) return;
        const a = Math.atan2(p.y - o.y, p.x - o.x); let d = a - prevA; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
        o.rot += d; prevA = a; acc += Math.abs(d); if (acc > 0.3) { acc = 0; S.sfx('clique'); }
      },
      up() { if (prevA !== null) { prevA = null; done(); } },
    });
    return () => { off(); hl(); };
  });
}
