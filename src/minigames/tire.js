// Pneu (2D pintado): (macaco), achar o furo com água e sabão, remendar ou trocar, porcas em ESTRELA.
import { text } from '../scene/oficina-pixel.js';
import { W, H, TAU, shade, rr, hgrad, vgrad, ink, slab, metal, hexNut, backdrop, grime, warmLight, hose, label, brushIn, fillShaded, rect, contact, eIn, eOut, lerp, clamp } from './paintkit.js';

const WC = { x: 560, y: 430 }, RISE = 44, TR = 200, RIM = 122, NUT_R = 58;

// ---------- pixel art nativa (grade 320x180; 1 pixel = 4 pontos) ----------
function bg(S, lift) { // parede de tijolinho com luz da janela, chão, coluna do elevador e bacia de porcas
  return S.pixBg((P) => {
    for (let y = 0; y < 158; y++) for (let x = 0; x < 320; x++) {
      const row = Math.floor(y / 8.5), mortar = y % 8.5 < 1 || (x + (row % 2) * 10) % 20 === 0;
      const light = x > 240 ? 1 : 0, c = mortar ? '#c9946a' : (x * 7 + row * 13) % 5 === 0 ? '#d49c70' : '#e0aa7c';
      P.set(x, y, light && !mortar && (x + y) % 2 === 0 ? '#ecbb8e' : c);
    }
    for (let k = 0; k < 4; k++) P.poly([[245 + k * 15, 0], [257 + k * 15, 0], [225 + k * 20, 158], [213 + k * 20, 158]], (x, y) => ((x + y) % 2 ? '#f2c79a' : '#e8b88a')); // luz da janela
    for (let y = 158; y < 180; y++) for (let x = 0; x < 320; x++) P.set(x, y, (x * 5 + y * 3) % 13 === 0 ? '#97705a' : y < 160 ? '#8f6a55' : '#a5806a');
    if (lift) { P.box(280, 20, 297, 160, '#f1c43c', { dark: 3 }); for (let y = 30; y < 155; y += 12) P.rect(282, y, 294, y + 4, '#2b2422'); P.box(272, 152, 305, 158, '#3b3d40'); }
    P.ellipse(42, 162, 22, 5.5, '#a9b0b2'); P.ellipse(42, 161, 18, 3.5, '#5f6668');                  // bacia de porcas
  });
}
function tireSprite(S, fresh) { // pneu em pixel: banda com gomos, flanco, aro cromado com 5 furos, miolo
  return S.pixSprite(105, 105, (P) => {
    const c = 52.5;
    for (let y = 0; y < 105; y++) for (let x = 0; x < 105; x++) {
      const dx = x + 0.5 - c, dy = y + 0.5 - c, r = Math.hypot(dx, dy); if (r > 50) continue;
      const a = Math.atan2(dy, dx); let col;
      if (r > 45) col = Math.floor((a + Math.PI) / (Math.PI * 2) * 48) % 2 ? '#16100e' : (fresh ? '#2e2624' : '#2b2422'); // gomos da banda
      else if (r > 31) col = r > 44 ? '#120c0a' : (fresh ? '#3a302c' : '#352c29');
      else if (r > 29) col = '#5f6668';
      else col = r < 4 ? '#3b3d40' : r < 9 ? (dx < 0 ? '#a9b0b2' : '#7d8487') : (dx + dy < -8 ? '#eef2f3' : dx + dy < 10 ? '#c9cfd1' : '#9aa1a3');
      P.set(x, y, col);
    }
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 + Math.PI / 5 + Math.PI / 2; P.ellipse(c + Math.cos(a - Math.PI / 2) * 23, c + Math.sin(a - Math.PI / 2) * 23, 2.2, 2.2, '#5f6668'); } // furinhos do aro (discretos)
    for (let k = 0; k < 9; k++) { const a = -2.6 + k * 0.12; P.set(Math.round(c + Math.cos(a) * 38), Math.round(c + Math.sin(a) * 38), fresh ? '#8a807a' : '#5e5450'); } // letrinhas no flanco
    for (let k = 0; k < 10; k++) { const a = -1.1 + k * 0.13; P.set(Math.round(c + Math.cos(a) * 41), Math.round(c + Math.sin(a) * 41), fresh ? '#5a4e4a' : '#463c38'); } // brilho da borracha
  });
}

export default {
  title: 'Pneu furado',
  par: 85,
  steps: ({ upgrades }) => [...(upgrades.elevador ? [] : ['Macaco']), 'Achar o furo', 'Decidir', 'Soltar porcas', 'Consertar', 'Apertar em estrela', ...(upgrades.elevador ? [] : ['Baixar']), 'Testar'],
  async play(S, { car, upgrades }) {
    const color = car.color || '#2ec4d6';
    const lift = !!upgrades.elevador;
    let si = 0;
    S.setBg(bg(S, lift));
    const st = { L: lift ? 1 : 0 };
    const cy = () => WC.y - RISE * st.L;
    // carroceria com caixa de roda recortada
    const body = S.pixSprite(260, 100, (P) => { // lateral do carro em pixel com a caixa de roda recortada
      const ax = 120, ay = 82.5, AR = 58.5;
      P.poly([[0, 7.5], [260, 2.5], [260, 88], [0, 88]], (x, y) => (y < 35 ? shade(color, 0.12) : color));
      P.rect(0, 0, 260, 5, '#2b2f38'); P.rect(0, 35, 260, 37, shade(color, 0.3));                   // vidro lá em cima e friso
      P.rect(0, 80, 260, 88, shade(color, -0.45)); P.rect(220, 4, 221, 80, shade(color, -0.35)); P.box(230, 22, 245, 26, '#c9cfd1'); // saia, porta, maçaneta
      for (let y = 0; y < 100; y++) for (let x = 0; x < 260; x++) { const r = Math.hypot(x + 0.5 - ax, y + 0.5 - ay); if (r < AR) P.clear(x, y); else if (r < AR + 3 && y < ay) P.set(x, y, '#1f1612'); }
      for (let y = 0; y < ay; y++) for (let x = 0; x < 260; x++) { const r = Math.hypot(x + 0.5 - ax, y + 0.5 - ay); if (r < AR - 1 && r > AR - 12) P.set(x, y, '#140c0a'); } // fundo escuro da caixa de roda
    }, false);
    S.add({ z: 1, draw(g) { g.drawImage(body, 600 - body.lw / 2, cy() - 130 - body.lh / 2, body.lw, body.lh); } });
    // sombra de contato
    S.add({ z: 2, draw(g) { const gr = g.createRadialGradient(wheel.x, 632, 10, wheel.x, 632, 220); gr.addColorStop(0, `rgba(30,14,8,${0.55 - st.L * 0.25})`); gr.addColorStop(1, 'rgba(30,14,8,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(wheel.x, 632, 220, 22, 0, 0, TAU); g.fill(); } });
    const tireOld = tireSprite(S, false);
    const foam = [], bubbles = { on: false, a: 0, r: 0 };
    const wheel = S.add({ x: WC.x, y: WC.y, z: 3, img: tireOld, hr: TR,
      draw(g, o, t) {
        g.fillStyle = 'rgba(236,247,244,.8)';
        for (const f of foam) { g.beginPath(); g.arc(Math.cos(f.a) * f.r, Math.sin(f.a) * f.r, f.s, 0, TAU); g.fill(); }
        if (bubbles.on) { const bx = Math.cos(bubbles.a) * bubbles.r, by = Math.sin(bubbles.a) * bubbles.r; for (let i = 0; i < 6; i++) { const rr2 = 5 + ((t * 3 + i * 0.37) % 1) * 12; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(bx + Math.cos(i * 1.7) * 12, by + Math.sin(i * 2.3) * 10, rr2, 0, TAU); g.stroke(); } }
      } });
    S.tick(() => { if (wheel.attached !== false) wheel.y = cy(); });
    const nuts = [];
    const nutImg = S.pixSprite(12, 12, (P) => { P.poly([[3, 1], [9, 1], [11, 6], [9, 11], [3, 11], [1, 6]], (x) => (x < 4 ? '#dde2e3' : x > 8 ? '#8a9294' : '#b8bec0')); P.rect(5, 5, 6, 6, '#6c7477'); });
    for (let i = 0; i < 5; i++) nuts.push(S.add({ i, z: 4, img: nutImg, hr: 26, att: true, ang: -Math.PI / 2 + (i * TAU) / 5 }));
    S.tick(() => { for (const n of nuts) if (n.att) { const a = n.ang + wheel.rot; n.x = wheel.x + Math.cos(a) * NUT_R; n.y = wheel.y + Math.sin(a) * NUT_R; } });
    // macaco jacaré em pixel art (base vermelha com rodinhas, braço laranja até o carro, apoio e alavanca com pegador).
    // Tem posição e área de toque: é nele que você segura pra bombear (antes não tinha, e a dica nem aparecia).
    const jBase = S.pixSprite(52, 13, (P) => {
      P.box(2, 2, 49, 9, '#c7453b', { dark: 2, bottom: 2 }); P.rect(3, 3, 48, 3, '#e0604f'); P.rect(6, 6, 30, 7, '#8f2f27'); P.rect(40, 1, 46, 3, '#8f2f27');
      for (const wx of [6, 21, 44]) { P.ellipse(wx, 10.5, 2.6, 2.6, '#1d1410'); P.ellipse(wx, 10.5, 1.2, 1.2, '#8a9294'); } });
    const jArm = S.pixSprite(40, 7, (P) => { P.box(0, 1, 39, 5, '#d9622b', { dark: 1 }); P.rect(1, 2, 38, 2, '#f08a4b'); P.ellipse(3, 3, 1.4, 1.4, '#3a2a22'); P.ellipse(36, 3, 1.4, 1.4, '#3a2a22'); });
    const jSela = S.pixSprite(18, 6, (P) => { P.box(1, 1, 16, 5, '#3b3d40', { dark: 1 }); P.rect(2, 1, 15, 2, '#5d6064'); P.rect(1, 0, 3, 2, '#3b3d40'); P.rect(14, 0, 16, 2, '#3b3d40'); });
    const jCabo = S.pixSprite(42, 4, (P) => { P.rect(0, 1, 30, 2, '#9aa1a3'); P.rect(0, 1, 30, 1, '#c9cfd1'); P.box(30, 0, 41, 3, '#1d1410'); P.rect(31, 1, 40, 1, '#3a3a40'); });
    const jack = { on: !lift, visible: true, x: 980, y: 560, hx: 0, hy: 0, hr: 120 }; // área de toque em volta do macaco
    const barra = (g, img, x0, y0, x1, y1) => { const len = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.translate(x0, y0); g.rotate(a); g.drawImage(img, 0, -img.lh / 2, len, img.lh); g.restore(); };
    S.add({ z: 5, draw(g) {
      if (!jack.on) return;
      g.save(); g.imageSmoothingEnabled = false;
      const bx = 860, by = 600, top = { x: 830, y: cy() + 46 }, piv = { x: bx + 150, y: by + 4 };
      barra(g, jCabo, bx + 196, by + 10, bx + 330, by - 104 + Math.sin(S.anim * 10) * (jack.pump || 0) * 18); // alavanca com pegador
      g.drawImage(jBase, bx - 10, by - 10, jBase.lw, jBase.lh);                                            // base com rodinhas
      barra(g, jArm, piv.x, piv.y, top.x, top.y);                                                           // braço até o carro
      g.drawImage(jSela, top.x - jSela.lw / 2, top.y - jSela.lh + 6, jSela.lw, jSela.lh);                   // apoio encostado no carro
      g.restore();
    } });

    if (!lift) {
      S.step(si++, 'Bombeia o macaco pra levantar o carro.');
      let last = 0;
      await S.hold({ at: jack, duration: 1.8, label: 'Segura pra bombear', sfx: 'clique', onProgress: (f) => { st.L = f; jack.pump = 1; if (f - last > 0.3) { last = f; S.boom('TEC TEC', 1080, 430, { size: 18, life: 0.6 }); } } });
      jack.pump = 0;
    }
    // achar o furo
    S.step(si++, 'Passa o borrifador no pneu. Arrasta fora do pneu pra girar a roda.');
    S.cursor = 'spray';
    const side = Math.random() < 0.4;
    const hole = { a: Math.random() * TAU, r: side ? 140 + Math.random() * 25 : 190 };
    await S.task((done) => {
      let last = null, lastS = 0, found = false, t0 = S.time, hinted = false, offH = null;
      const spray = (p) => {
        const dx = p.x - wheel.x, dy = p.y - wheel.y, r = Math.hypot(dx, dy);
        if (r < RIM + 6 || r > TR + 6) return false;
        const a = Math.atan2(dy, dx) - wheel.rot;
        if (foam.length < (S.low ? 60 : 140)) foam.push({ a, r: Math.min(TR - 4, r), s: 6 + Math.random() * 7 });
        if (Math.random() < 0.3) S.emit('bubble', p.x, p.y, 1, { speed: 30, life: 0.8, size: 4 });
        if (S.time - lastS > 0.5) { lastS = S.time; S.sfx('agua'); S.boom('PSHH', p.x + 70, p.y - 70, { size: 16, life: 0.5, color: '#8fd3c1', fg: '#1d1410' }); }
        const hx = Math.cos(hole.a) * hole.r - Math.cos(a) * r, hy = Math.sin(hole.a) * hole.r - Math.sin(a) * r;
        if (!found && Math.hypot(hx, hy) < 32) {
          found = true; bubbles.on = true; bubbles.a = hole.a; bubbles.r = hole.r;
          S.good('Borbulhou! Achou o furo!'); S.boom('BLUB BLUB!', p.x, p.y - 90, { size: 28, color: '#f4efe6', fg: '#2f5fae' });
          setTimeout(() => done(), 900);
        }
        return true;
      };
      const offIn = S.setInput({
        down(p) { last = p; spray(p); },
        move(p) { if (!spray(p) && last) wheel.rot += (p.x - last.x) * 0.006; last = p; },
        up() { last = null; },
      });
      const holeObj = { visible: true, x: 0, y: 0, hx: 0, hy: 0, hr: 30, z: 0 };
      const off = S.tick(() => {
        if (!hinted && S.time - t0 > 25) { hinted = true; S.say('Dica: escuta o chiado… tá ali!'); offH = S.hints([holeObj]); }
        const a = hole.a + wheel.rot; holeObj.x = wheel.x + Math.cos(a) * hole.r; holeObj.y = wheel.y + Math.sin(a) * hole.r;
      });
      return () => { off(); offIn(); offH && offH(); };
    });
    S.cursor = 'hand';
    const bubHit = S.add({ z: 6, hr: 40 });
    const offB = S.tick(() => { const a = hole.a + wheel.rot; bubHit.x = wheel.x + Math.cos(a) * hole.r; bubHit.y = wheel.y + Math.sin(a) * hole.r; });
    S.say('Toca nas bolhas pra marcar o furo.');
    await S.pick([bubHit], { hintAfter: 2 });
    S.boom('AQUI Ó!', bubHit.x, bubHit.y - 70, { size: 24 });
    // decidir
    S.step(si++, side ? 'O furo tá no FLANCO (lateral do pneu). Remenda ou troca? Toca no que resolve.' : 'É um preguinho na BANDA (onde roda no chão). Remenda ou troca? Toca no que resolve.');
    // sem cartão: kit de remendo e pneu novo no chão; toca no que resolve
    const kit = S.add({ x: 290, y: 672, z: 6, hw: 60, hh: 40, ch: 'remendo', img: S.pixSprite(32, 22, (P) => { P.box(1, 5, 30, 20, '#c7453b', { dark: 2, bottom: 2 }); P.rect(1, 5, 30, 6, '#e0554a'); P.rect(11, 1, 20, 2, '#2b2422'); P.rect(11, 1, 11, 5, '#2b2422'); P.rect(20, 1, 20, 5, '#2b2422'); text(P, 'REMENDO', 3, 11, '#f4efe6'); }) });
    const spare = S.add({ x: 425, y: 664, z: 6, hr: 48, sx: 0.22, sy: 0.22, ch: 'pneu', img: tireSprite(S, true) });
    const picked = await S.pick([kit, spare], { hint: false });
    const ch = picked.ch;
    kit.visible = false; spare.visible = false;
    const right = side ? 'pneu' : 'remendo';
    if (ch !== right) S.oops(side ? 'Flanco não se remenda, é perigoso! Vai trocar.' : 'Dava pra remendar… gastou um pneu à toa.', 0.22, side ? 'Tentou remendar furo no flanco' : 'Trocou pneu que dava pra remendar', wheel);
    else S.good(side ? 'Isso! Flanco é troca.' : 'Isso! Remendo resolve.');
    const used = side ? 'pneu' : ch;
    S.extra.used = used;
    // soltar porcas
    S.step(si++, upgrades.compressor ? 'Solta as 5 porcas com a parafusadeira!' : 'Solta as 5 porcas pra ESQUERDA (qualquer ordem).');
    let left = [...nuts];
    while (left.length) {
      const n = await S.pick(left, { hintAfter: 4 });
      left = left.filter((o) => o !== n);
      await S.turn({ obj: n, dir: -1, turns: 0.7, onProgress: (f, d) => { n.rot -= d * TAU; } });
      S.sfx('parafuso');
      n.att = false;
      await S.tween(n, { x: 130 + n.i * 20, y: 640, rot: n.rot + 6 }, 380, eIn);
      S.boom('PLIM!', 170, 590, { size: 18, life: 0.5 });
    }
    // consertar
    S.step(si++);
    bubbles.on = false; offB(); bubHit.visible = false;
    await S.tween(wheel, { x: WC.x + 280 }, 600, eOut, () => { wheel.rot += 0.01; });
    if (used === 'remendo') {
      S.say('Enfia o reparo no furo: segura!');
      wheel.rot = -Math.PI / 2 - hole.a; // furo pra cima
      const hp = () => ({ x: wheel.x, y: wheel.y - hole.r });
      let f0 = 0;
      const offT = S.overlay((g) => { const p = hp(); const d = 80 - f0 * 70; g.translate(p.x, p.y - d); hose(g, [[0, -60], [0, 20]], 8, '#8d9496'); hose(g, [[-40, -60], [40, -60]], 16, '#c7453b'); });
      const furo = S.add({ x: hp().x, y: hp().y, z: 0, hr: 60 });
      await S.hold({ at: furo, duration: 1.5, label: 'Segura pra remendar', sfx: 'parafuso', sfxEvery: 0.5, onProgress: (f) => { f0 = f; } });
      offT(); S.boom('TCHAC!', hp().x + 90, hp().y - 80, { size: 32 }); foam.length = 0;
    } else {
      await S.tween(wheel, { x: 1600 }, 500, eIn, () => { wheel.rot += 0.08; });
      wheel.img = tireSprite(S, true); foam.length = 0;
      S.say('Pneu novo chegando!'); S.sfx('ar'); S.boom('FIUUU!', 1000, 300, { size: 28, color: '#8fd3c1', fg: '#1d1410' });
      await S.tween(wheel, { x: WC.x + 280 }, 500, eOut, () => { wheel.rot -= 0.08; });
    }
    await S.tween(wheel, { x: WC.x }, 600, eOut);
    for (const n of nuts) { n.att = true; n.rot = 0; n.sx = n.sy = 1.15; }
    // estrela
    S.step(si++, 'Aperta em ESTRELA: uma porca, pula a do lado, a próxima… ★');
    const order = [];
    let dirStar = 0;
    left = [...nuts];
    while (left.length) {
      const n = await S.pick(left, { hint: false });
      const i = n.i;
      if (order.length) {
        const prev = order[order.length - 1];
        const d = (i - prev + 5) % 5;
        const ok = (d === 2 || d === 3) && (!dirStar || d === dirStar);
        if (!ok) { S.oops('Em ESTRELA! Pula uma porca.', 0.06, 'Apertou fora da ordem em estrela', n); continue; }
        dirStar = d;
      }
      order.push(i); left = left.filter((o) => o !== n);
      if (upgrades.compressor) { S.sfx('ar'); S.boom('VRRT!', n.x + 60, n.y - 50, { size: 20, life: 0.5, color: '#8fd3c1', fg: '#1d1410' }); }
      await S.tween(n, { sx: 1, sy: 1, rot: n.rot + 3 }, upgrades.compressor ? 150 : 350);
      S.sfx('catraca'); S.emit('spark', n.x, n.y, 4, { speed: 160, life: 0.25 });
      S.boom(['UM', 'DOIS', 'TRÊS', 'QUATRO', 'CINCO'][order.length - 1] + '!', n.x, n.y - 60, { size: 18, life: 0.6 });
    }
    S.good('Estrelinha perfeita!', 'clique');
    if (!lift) {
      S.step(si++, 'Baixa o macaco.');
      await S.hold({ at: jack, duration: 1, label: 'Segura pra baixar', onProgress: (f) => { st.L = 1 - f; } });
      jack.on = false; S.boom('TUM!', 820, 520, { size: 26 }); S.shake(0.2);
    }
    S.step(si++, 'Calibra o pneu: tem que dar 32 libras.');
    await S.finalTest({ kind: 'pneu' });
    S.good('32 libras, rodando liso!');
    await S.wait(700);
  },
};
const C_INK = '#3a2418';
