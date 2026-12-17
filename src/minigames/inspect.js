// INSPEÇÃO COM LANTERNA (pixel art), no lugar do raio-X: frente do carro vista de cima, capô aberto.
// A oficina fica na penumbra; a lanterna revela as pistas (óleo pingando, correia rachada, zinabre...).
// Clica na peça com defeito pra apontar. Peça boa clicada conta como erro.
// runInspect({container, car, faults, upgrades, gfx, emitSfx}) -> { found, wrong, cancelled }
import { createStage, Cancelled, W, H, clamp, lerp, eBack } from './paintkit.js';
import { Px, sh, mix } from '../scene/oficina-pixel.js';

const GW = 256, GH = 144, K = W / GW; // 1 pixel da grade = 5 px do palco
export const IDS = ['oil', 'spark', 'battery', 'tire', 'belt', 'head', 'lamp', 'airfilter', 'brake', 'radiator', 'fuse', 'shock', 'alternator'];
const NAMES = { oil: 'óleo', spark: 'vela', battery: 'bateria', tire: 'pneu', belt: 'correia', head: 'junta do cabeçote', lamp: 'lâmpada do farol', airfilter: 'filtro de ar', brake: 'pastilha de freio', radiator: 'mangueira do radiador', fuse: 'fusível', shock: 'amortecedor', alternator: 'alternador' };
// onde fica cada peça (na grade) — também é a área de clique
const SPOT = {
  airfilter: [64, 22, 94, 50], battery: [162, 20, 192, 46], spark: [104, 44, 152, 60], head: [100, 60, 156, 70], oil: [138, 66, 160, 96],
  belt: [62, 56, 86, 98], radiator: [160, 60, 192, 104], lamp: null, brake: null, tire: null, shock: null,
  fuse: [112, 92, 134, 101], alternator: [86, 68, 97, 86],
};

function scene(color, faults, pick) {
  const P = new Px(GW, GH), has = (f) => faults.has(f);
  // chão da oficina
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) P.set(x, y, (x * 7 + y * 13) % 19 === 0 ? '#9a7860' : (x + y) % 11 === 0 ? '#b8937a' : '#ab8a70');
  const part = (fn) => { const L = new Px(GW, GH); fn(L); L.outline(-0.6); L.stamp(P); };
  // rodas (de cima): pneu com banda + pinça do freio do lado de dentro
  const tires = [[6, 30, 32, 74], [224, 30, 250, 74]];
  tires.forEach(([x0, y0, x1, y1], i) => part((L) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) L.set(x, y, (y + (x >> 2)) % 4 === 0 ? '#141110' : x === x0 || x === x1 ? '#1c1816' : '#2b2523');
    if (has('tire') && pick.tire === i) { // prego na banda + pneu meio murcho
      const nx = i ? x0 + 6 : x1 - 8, ny = y0 + 18; L.rect(nx, ny, nx + 2, ny + 2, '#c9cfd1'); L.set(nx + 1, ny + 1, '#5a6266'); L.set(nx + 3, ny + 1, '#9aa1a3');
      for (let y = y0; y <= y1; y++) L.set(i ? x0 - 1 : x1 + 1, y, '#2b2523');
    }
  }));
  // carroceria vista de cima (para-lamas, frente) e o cofre
  part((L) => {
    L.poly([[30, 10], [226, 10], [232, 118], [222, 132], [34, 132], [24, 118]], (x, y) => (x < 60 ? sh(color, 0.12) : x > 196 ? sh(color, -0.18) : color));
    for (let x = 32; x <= 224; x++) L.set(x, 11, sh(color, 0.3));
    L.rect(60, 16, 196, 116, '#1e1714');
    for (let x = 60; x <= 196; x++) L.set(x, 16, '#120d0b');
    // para-choque
    for (let y = 133; y <= 137; y++) L.rect(28, y, 228, y, ['#ffffff', '#dfe4e5', '#b4bbbd', '#8a9294', '#6f7678'][y - 133]);
    // capô levantado lá em cima (parte de baixo)
    L.poly([[32, 0], [224, 0], [216, 10], [40, 10]], (x, y) => ((x + y) % 9 === 0 ? sh(color, -0.5) : sh(color, -0.38)));
  });
  // faróis
  [[30, 118, 58, 128], [198, 118, 226, 128]].forEach(([x0, y0, x1, y1], i) => part((L) => {
    L.rect(x0, y0, x1, y1, '#b9c0c2'); L.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, '#fff0c8'); L.rect(x0 + 2, y0 + 2, x0 + 7, y0 + 3, '#ffffff');
    const cx = (x0 + x1) >> 1, cy = (y0 + y1) >> 1;
    if (has('lamp') && pick.lamp === i) { L.rect(cx - 3, cy - 2, cx + 3, cy + 2, '#4a4038'); L.set(cx - 1, cy, '#c7453b'); L.set(cx + 1, cy - 1, '#c7453b'); L.set(cx + 2, cy + 1, '#1d1410'); }
    else { L.rect(cx - 3, cy - 2, cx + 3, cy + 2, '#fff8dc'); L.rect(cx - 1, cy, cx + 1, cy, '#f1c43c'); }
  }));
  // pinças do freio (lado de dentro das rodas)
  [[33, 44, 38, 60], [218, 44, 223, 60]].forEach(([x0, y0, x1, y1], i) => part((L) => {
    L.box(x0, y0, x1, y1, '#c7453b', { dark: 1 });
    if (has('brake') && i === pick.brake) { L.rect(i ? x0 - 1 : x1 + 1, y0 + 2, i ? x0 - 1 : x1 + 1, y1 - 2, '#ff5a3c'); for (const [dx, dy] of [[2, -3], [4, 1], [3, 5], [6, -1]]) L.set((i ? x0 - dx : x1 + dx), y0 + 8 + dy, '#e4e9ea'); }
    else L.rect(i ? x0 - 1 : x1 + 1, y0 + 2, i ? x0 - 1 : x1 + 1, y1 - 2, '#5a4a3a');
  }));
  // radiador (embaixo) com mangueira até o reservatório
  part((L) => { L.rect(70, 104, 186, 113, '#3a3533'); for (let x = 71; x < 186; x += 2) L.rect(x, 105, x, 112, '#6f7678'); });
  part((L) => { L.box(166, 62, 186, 84, '#ece6d8', { dark: 1 }); L.rect(167, 72, 185, 83, has('radiator') ? '#6fbf9a' : '#7fc3d8'); L.rect(167, 72, 185, 72, '#a8dcea'); L.rect(173, 60, 179, 61, '#2b5aa6'); });
  part((L) => { for (let y = 85; y <= 103; y++) { L.set(176, y, '#2b2523'); L.set(177, y, '#3a3330'); L.set(178, y, '#2b2523'); }
    if (has('radiator')) { L.set(179, 92, '#c7453b'); L.set(179, 93, '#c7453b'); for (const [x, y] of [[180, 95], [181, 98], [179, 101], [182, 102], [180, 104]]) L.set(x, y, '#5fd39a'); L.rect(178, 103, 184, 104, '#2e6b4f'); } });
  // motor: bloco, tampa de válvulas, velas e cabos, tampa do óleo
  part((L) => {
    L.box(98, 40, 158, 92, '#8e9597', { dark: 3 }); for (let y = 74; y <= 90; y += 4) L.rect(99, y, 154, y, '#7a8183');
    L.box(102, 44, 154, 64, '#c7453b', { dark: 3, top: 1 }); L.rect(103, 45, 153, 45, '#e0554a');
    L.rect(100, 66, 156, 67, has('head') ? '#e8e2d4' : '#5a6266'); // junta entre o bloco e o cabeçote
    for (let i = 0; i < 4; i++) { const x = 110 + i * 12; L.rect(x, 50, x + 2, 53, '#e8e2d4'); L.line(x + 1, 54, x - 4 + i * 2, 72, '#1b1411');
      if (has('spark') && i === pick.spark) { L.rect(x - 1, 49, x + 3, 54, '#1d1410'); L.set(x + 4, 48, '#f1c43c'); L.set(x - 2, 47, '#fff08a'); L.set(x + 1, 46, '#f1c43c'); } }
    // tampa do óleo + vareta
    L.ellipse(148, 76, 4, 4, '#f1c43c'); L.set(147, 75, '#ffe08a');
    if (has('oil')) { for (const [x, y] of [[152, 79], [153, 82], [151, 85], [154, 88], [150, 90], [145, 81], [156, 84]]) L.rect(x, y, x + 1, y + 1, '#120a06'); L.rect(143, 92, 152, 95, '#1a0f08'); }
    if (has('head')) { L.ellipse(148, 76, 2, 2, '#e9dcc0'); L.set(147, 76, '#fff4dc'); for (let k = 0; k < 4; k++) L.set(120 + k * 9, 68, '#f4efe6'); } // "maionese" na tampa do óleo
    L.ellipse(96, 94, 2.5, 2.5, (x, y, dx, dy) => (dx * dx + dy * dy > 0.35 ? '#f1c43c' : null));
  });
  // filtro de ar (redondo, em cima à esquerda)
  part((L) => {
    L.ellipse(79, 36, 13, 13, (x, y, dx, dy) => { const r = dx * dx + dy * dy; return r > 0.75 ? '#2b2523' : r > 0.15 ? (has('airfilter') ? ((x + y) % 3 ? '#5a4632' : '#3a2e22') : '#3d3533') : '#c9cfd1'; });
    if (has('airfilter')) for (const [x, y] of [[70, 28], [88, 30], [74, 44], [86, 42], [79, 24], [66, 36]]) { L.set(x, y, '#a07850'); L.set(x + 1, y, '#8a6a48'); }
  });
  // correia e polias (esquerda)
  part((L) => {
    L.ellipse(76.5, 64.5, 6, 6, (x, y, dx, dy) => (dx * dx + dy * dy < 0.2 ? '#5a6266' : '#9aa1a3')); L.ellipse(80.5, 88.5, 7, 7, (x, y, dx, dy) => (dx * dx + dy * dy < 0.2 ? '#5a6266' : '#9aa1a3'));
    for (let y = 64; y <= 88; y++) { L.set(69 + Math.round((y - 64) * -0.05), y, '#120d0b'); L.set(84 + Math.round((y - 64) * 0.15), y, '#120d0b'); }
    if (has('belt')) for (const y of [70, 74, 79, 83]) { L.set(68, y, '#ff5a3c'); L.set(87, y + 1, '#ff5a3c'); L.set(70, y + 2, '#e8e2d4'); }
  });
  // bateria (direita em cima)
  part((L) => {
    L.box(164, 22, 190, 44, '#2d2a28', { dark: 2 }); L.rect(166, 32, 188, 33, '#f1c43c');
    L.rect(167, 20, 171, 22, '#c7453b'); L.rect(182, 20, 186, 22, '#1b1411');
    if (has('battery')) { for (const [x, y] of [[166, 19], [170, 18], [172, 21], [168, 23], [165, 22], [173, 19]]) L.set(x, y, '#d6f0d0'); L.set(169, 17, '#9fd89a'); L.rect(163, 26, 163, 40, '#3d3a38'); L.rect(191, 26, 191, 40, '#3d3a38'); }
  });
  // caixa de fusíveis
  part((L) => { L.box(112, 93, 134, 101, '#2b2422', { dark: 1 }); const cols = ['#f1c43c', '#c7453b', '#4f8fc6', '#3f9b5a', '#f1c43c', '#e8e2d4'];
    for (let i = 0; i < 6; i++) { const x = 114 + i * 3; L.rect(x, 95, x + 1, 99, cols[i]); if (has('fuse') && i === pick.fuse) { L.rect(x, 95, x + 1, 99, '#3a2e28'); L.set(x, 94, '#1d1410'); L.set(x + 1, 93, '#5a4a3a'); } } });
  // alternador (ao lado da correia)
  part((L) => { L.ellipse(91.5, 77, 5.5, 8, (x, y, dx, dy) => (dx * dx + dy * dy < 0.25 ? '#5a6266' : (x + y) % 3 ? '#9aa1a3' : '#7e8587'));
    if (has('alternator')) { L.set(90, 72, '#1d1410'); L.set(93, 74, '#1d1410'); L.set(91, 70, '#5a4a3a'); L.set(95, 79, '#f1c43c'); L.set(96, 78, '#f1c43c'); } });
  // topos dos amortecedores (nos para-lamas)
  [[40, 18, 54, 32], [202, 18, 216, 32]].forEach(([x0, y0, x1, y1], i) => part((L) => {
    L.ellipse((x0 + x1) / 2, (y0 + y1) / 2, 6, 6, (x, y, dx, dy) => (dx * dx + dy * dy < 0.2 ? '#c9cfd1' : '#5a6266'));
    if (has('shock') && i === pick.shock) { for (const [dx, dy] of [[-6, 3], [-4, 6], [5, 5], [2, 8], [-1, 9]]) L.set((x0 + x1) / 2 + dx, (y0 + y1) / 2 + dy, '#1a0f08'); L.ellipse((x0 + x1) / 2, (y0 + y1) / 2 + 9, 4, 1.5, '#2a1a10'); }
  }));
  return P;
}

export async function runInspect(opts = {}) {
  const { container, car = {}, faults = [], upgrades = {}, gfx = 'high', emitSfx = () => {} } = opts;
  const real = new Set((faults || []).filter((f) => IDS.includes(f)));
  const color = (car && car.color) || '#2ec4d6';
  let S;
  try { S = createStage({ container, gfx, emitSfx, upgrades, title: 'Inspeção', steps: [], par: 999, hud: 'xray' }); }
  catch (e) { console.warn('[inspeção] sem canvas', e); return { found: [...real], wrong: [], cancelled: false }; }
  const found = [], wrong = [], total = real.size;
  const upd = () => S.setStepText(`Achados ${found.length}/${total}`);
  upd();
  const pick = { tire: Math.floor(Math.random() * 2), lamp: Math.floor(Math.random() * 2), brake: Math.floor(Math.random() * 2), spark: Math.floor(Math.random() * 4), fuse: Math.floor(Math.random() * 6), shock: Math.floor(Math.random() * 2) };
  const spots = { ...SPOT,
    tire: pick.tire ? [222, 28, 252, 76] : [4, 28, 34, 76], lamp: pick.lamp ? [196, 116, 228, 130] : [28, 116, 60, 130], brake: pick.brake ? [212, 42, 224, 62] : [32, 42, 44, 62], shock: pick.shock ? [200, 16, 218, 38] : [38, 16, 56, 38] };
  const other = { tire: pick.tire ? [4, 28, 34, 76] : [222, 28, 252, 76], lamp: pick.lamp ? [28, 116, 60, 130] : [196, 116, 228, 130], brake: pick.brake ? [32, 42, 44, 62] : [212, 42, 224, 62], shock: pick.shock ? [38, 16, 56, 38] : [200, 16, 218, 38] };
  // imagem acesa e imagem na penumbra (mesmo desenho, sem as pistas e escurecida)
  const lit = scene(color, real, pick).toCanvas();
  const darkP = scene(color, new Set(), pick); darkP.tint((x, y, r, g, b) => [r * 0.2, g * 0.19, b * 0.25]);
  const dark = darkP.toCanvas();
  const bg = document.createElement('canvas'); bg.width = W; bg.height = H; const bgc = bg.getContext('2d'); bgc.imageSmoothingEnabled = false; bgc.drawImage(dark, 0, 0, W, H);
  S.setBg(bg);
  container.querySelector('.cz-load')?.remove();
  const R = upgrades && upgrades.scanner ? 30 : 22; // raio da lanterna (scanner = lanterna boa)
  const lens = { x: W / 2, y: H / 2, wob: 0 };
  const center = (id) => { const s = spots[id]; return { x: (s[0] + s[2]) / 2 * K, y: (s[1] + s[3]) / 2 * K }; };
  const spotAt = (p) => {
    const gx = p.x / K, gy = p.y / K; let best = null, ba = 1e9;
    const test = (id, s, isOther) => { if (s && gx >= s[0] - 1 && gx <= s[2] + 1 && gy >= s[1] - 1 && gy <= s[3] + 1) { const a = (s[2] - s[0]) * (s[3] - s[1]); if (a < ba) { ba = a; best = { id, other: isOther }; } } };
    for (const id of IDS) test(id, spots[id], false);
    for (const id of Object.keys(other)) test(id, other[id], true);
    return best;
  };
  // medidor de "pista" e lanterna que treme perto
  const meter = document.createElement('div');
  meter.style.cssText = "width:clamp(110px,16vw,180px);font:400 12px/16px 'DotGothic16','Pixelify Sans',monospace;color:#ffdf00";
  meter.innerHTML = 'Pista<div style="height:14px;border:2px solid #f4efe6;background:#0e174e;overflow:hidden"><i style="display:block;height:100%;width:0;background:#ffdf00;transition:width .1s"></i></div>';
  S.extraEl.append(meter);
  const meterBar = meter.querySelector('i');
  let near01 = 0;
  S.say('Passa a lanterna no carro. Viu algo esquisito? Clica em cima!');
  S.cursor = null;
  S.tick((dt) => {
    let d = 1e9;
    for (const id of real) if (!found.includes(id)) { const t = center(id); d = Math.min(d, Math.hypot(t.x - lens.x, t.y - lens.y)); }
    near01 = d < 260 ? 1 - d / 260 : 0;
    meterBar.style.width = Math.round(near01 * 5) * 20 + '%';
    lens.wob = Math.max(0, lens.wob - dt * 2);
  });
  const stamps = [];
  S.overlay((g, t) => {
    // foco da lanterna em pixel: recorte redondo na grade, com franja pontilhada
    const flick = near01 > 0.5 && Math.sin(t * 40) > 0.6 ? 1 : 0;
    const cx = Math.round(lens.x / K + Math.sin(lens.wob * 40) * 2 * lens.wob), cy = Math.round(lens.y / K), r = R + flick;
    g.save(); g.imageSmoothingEnabled = false;
    for (let y = -r - 2; y <= r + 2; y++) {
      const w = Math.sqrt(Math.max(0, r * r - y * y));
      if (w > 0) g.drawImage(lit, cx - Math.floor(w), cy + y, Math.floor(w) * 2 + 1, 1, (cx - Math.floor(w)) * K, (cy + y) * K, (Math.floor(w) * 2 + 1) * K, K);
      // franja: pontinhos acesos na borda
      const w2 = Math.sqrt(Math.max(0, (r + 2) * (r + 2) - y * y));
      for (let x = Math.floor(w) + 1; x <= Math.floor(w2); x++) for (const sx of [-x, x]) if ((sx + y + cx + cy) % 2 === 0) g.drawImage(lit, cx + sx, cy + y, 1, 1, (cx + sx) * K, (cy + y) * K, K, K);
    }
    g.fillStyle = 'rgba(255,240,190,0.07)'; g.beginPath(); g.arc(cx * K, cy * K, r * K, 0, Math.PI * 2); g.fill();
    g.restore();
  });
  S.overlay((g) => {
    for (const s of stamps) {
      const e = Math.min(1, (S.anim - s.t) / 0.25), k = s.big ? lerp(2.2, 1, eBack(e)) : lerp(1.8, 1, eBack(e));
      if (s.fade && S.anim - s.t > 1.2) continue;
      g.save(); g.translate(s.x, s.y); g.rotate(s.rot); g.scale(k, k); g.globalAlpha = 0.95 * Math.min(1, e * 2);
      g.font = `${s.size}px 'Pixelify Sans', monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const w = g.measureText(s.text).width + 22, h = s.size + 14;
      g.fillStyle = s.bg; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = s.col; g.lineWidth = 4; g.strokeRect(-w / 2, -h / 2, w, h);
      g.fillStyle = s.col; g.fillText(s.text, 0, 2); g.restore();
    }
  });
  const stamp = (text, x, y, o = {}) => stamps.push({ text, x: clamp(x, 120, W - 120), y: clamp(y, 40, H - 40), t: S.anim, rot: o.rot ?? (Math.random() - 0.5) * 0.3, size: o.size || 24, col: o.col || '#c8282a', bg: o.bg || 'rgba(14,23,78,.92)', fade: o.fade, big: o.big });

  try {
    if (!total) await S.wait(600);
    else await S.task((done) => {
      const off = S.setInput({
        hover(p) { lens.x = p.x; lens.y = p.y; },
        down(p) { lens.x = p.x; lens.y = p.y; },
        move(p) { lens.x = p.x; lens.y = p.y; },
        up(p, e, moved) {
          if (moved > 12) return;
          const s = spotAt(p);
          if (!s) { S.pop('Aí não tem peça nenhuma.', 'info', 900); S.sfx('clique'); return; }
          if (real.has(s.id) && !s.other) {
            if (found.includes(s.id)) { S.pop('Esse já foi!', 'info', 900); return; }
            found.push(s.id); upd();
            stamp('ACHEI!', p.x, p.y - 40, { col: '#ffdf00' }); S.boom(NAMES[s.id].toUpperCase() + '!', p.x + 90, p.y - 100, { size: 22 });
            S.good(`Achou: ${NAMES[s.id]}!`); S.shake(0.15);
            if (found.length >= total) setTimeout(() => done(), 500);
          } else {
            if (!real.has(s.id) && !wrong.includes(s.id)) wrong.push(s.id);
            lens.wob = 1; S.shake(0.3); S.sfx('erro');
            S.pop(s.other && real.has(s.id) ? `Esse ${NAMES[s.id]} tá bom, é o do outro lado!` : `Opa… ${NAMES[s.id]} tá de boa!`, 'bad', 1300);
            stamp('ops', p.x, p.y - 30, { col: '#9aa1a3', size: 18, fade: true });
          }
        },
      });
      return off;
    });
    stamp('INSPEÇÃO COMPLETA!', 640, 150, { size: 40, col: '#7cf09a', rot: -0.04, big: true });
    S.sfx('sucesso'); S.say('Tudo achado. Bora consertar!'); S.extraEl.replaceChildren();
    await S.wait(1600);
    return { found, wrong, cancelled: false };
  } catch (e) {
    if (e instanceof Cancelled) return { found: [], wrong: [], cancelled: true };
    console.error('[inspeção]', e);
    return { found: [...real], wrong, cancelled: false };
  } finally {
    S.dispose();
  }
}

// o passo do óleo novo (troca de óleo) usa o mesmo desenho do motor visto de cima
export { scene as inspectScene, GW as INSPECT_GW };
