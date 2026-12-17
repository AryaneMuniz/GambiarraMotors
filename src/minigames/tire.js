// Pneu (2D pintado): (macaco), achar o furo com água e sabão, remendar ou trocar, porcas em ESTRELA.
import { W, H, TAU, shade, rr, hgrad, vgrad, ink, slab, metal, hexNut, backdrop, grime, warmLight, hose, label, brushIn, fillShaded, rect, contact, eIn, eOut, lerp, clamp } from './paintkit.js';

const WC = { x: 560, y: 430 }, RISE = 44, TR = 200, RIM = 122, NUT_R = 58;

function bg(S, lift) {
  return S.paintBg((g, rng) => {
    backdrop(g, rng, '#e7b98c', '#c98f66', 1);
    // parede de tijolinho com luz da janela
    g.strokeStyle = 'rgba(120,60,30,.25)'; g.lineWidth = 2;
    for (let y = 20; y < 560; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (y / 34) % 2 ? 0 : 40; x < W; x += 80) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 34); g.stroke(); } }
    for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,230,170,.22)'; g.beginPath(); g.moveTo(980 + i * 60, 0); g.lineTo(1030 + i * 60, 0); g.lineTo(900 + i * 80, 640); g.lineTo(850 + i * 80, 640); g.fill(); }
    const fy = 630;
    fillShaded(g, rng, rect(0, fy, W, H - fy), '#a5806a', { dir: 'v', ink: false, brush: 1.2 });
    grime(g, rng, 100, fy + 10, 1100, 70, 8, 0.35);
    if (lift) { // elevador: coluna amarela
      metal(g, rng, 1120, 80, 70, 560, '#f1c43c', 6); slab(g, rng, 1090, 610, 130, 24, 14, '#3b3d40');
      label(g, 'ELEVADOR', 1155, 360, { size: 16, color: '#1d1410', stroke: null, rot: -Math.PI / 2 });
    }
    // bacia de porcas no chão
    g.beginPath(); g.ellipse(170, 650, 90, 22, 0, 0, TAU); g.fillStyle = hgrad(g, 80, 260, '#a9b0b2'); g.fill(); ink(g, 2);
    g.beginPath(); g.ellipse(170, 646, 72, 14, 0, 0, TAU); g.fillStyle = '#5f6668'; g.fill();
    warmLight(g);
  });
}
function tireSprite(S, fresh) {
  return S.sprite(TR * 2 + 20, TR * 2 + 20, (g) => {
    let gr = g.createRadialGradient(-40, -40, 40, 0, 0, TR);
    gr.addColorStop(0, fresh ? '#4a3f3a' : '#433834'); gr.addColorStop(0.75, fresh ? '#2a2220' : '#2e2522'); gr.addColorStop(1, '#16100e');
    g.beginPath(); g.arc(0, 0, TR, 0, TAU); g.fillStyle = gr; g.fill(); ink(g, 3);
    // banda de rodagem (gomos)
    g.strokeStyle = '#120c0a'; g.lineWidth = 5; for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; g.beginPath(); g.moveTo(Math.cos(a) * (TR - 20), Math.sin(a) * (TR - 20)); g.lineTo(Math.cos(a + 0.03) * TR, Math.sin(a + 0.03) * TR); g.stroke(); }
    g.beginPath(); g.arc(0, 0, TR - 22, 0, TAU); g.strokeStyle = 'rgba(10,6,5,.8)'; g.lineWidth = 3; g.stroke();
    // flanco com letras
    g.save(); g.fillStyle = 'rgba(244,239,230,.55)'; g.font = "16px 'Bungee', Impact, sans-serif"; g.textAlign = 'center';
    const txt = fresh ? 'NOVINHO · 175/70 R13 · ' : 'GAMBIARRA · 175/70 R13 · ';
    for (let i = 0; i < txt.length; i++) { const a = -Math.PI * 0.95 + i * 0.075; g.save(); g.rotate(a + Math.PI / 2); g.fillText(txt[i], 0, -(RIM + 34)); g.restore(); }
    g.restore();
    g.globalAlpha = fresh ? 0.35 : 0.2; g.strokeStyle = '#fff1d6'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, TR - 40, -1.1, 0.2); g.stroke(); g.globalAlpha = 1;
    // roda (aro) cromada
    gr = g.createRadialGradient(30, -30, 10, 0, 0, RIM); gr.addColorStop(0, '#f4f6f6'); gr.addColorStop(0.6, '#a9b0b2'); gr.addColorStop(1, '#5f6668');
    g.beginPath(); g.arc(0, 0, RIM, 0, TAU); g.fillStyle = gr; g.fill(); ink(g, 2.4);
    g.beginPath(); g.arc(0, 0, RIM - 14, 0, TAU); g.strokeStyle = 'rgba(40,30,25,.45)'; g.lineWidth = 3; g.stroke();
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + Math.PI / 5 + Math.PI / 2; g.save(); g.rotate(a); g.beginPath(); g.ellipse(0, -88, 14, 22, 0, 0, TAU); g.fillStyle = '#2b2422'; g.fill(); ink(g, 1.4); g.restore(); }
    g.beginPath(); g.arc(0, 0, 36, 0, TAU); g.fillStyle = hgrad(g, -36, 36, '#8d9496', -0.4, 0.4); g.fill(); ink(g, 2);
    g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.fillStyle = '#3b3d40'; g.fill();
  });
}

export default {
  title: 'Pneu furado',
  par: 85,
  steps: ({ upgrades }) => [...(upgrades.elevador ? [] : ['Macaco']), 'Achar o furo', 'Decidir', 'Soltar porcas', 'Consertar', 'Apertar em estrela', ...(upgrades.elevador ? [] : ['Baixar'])],
  async play(S, { car, upgrades }) {
    const color = car.color || '#2ec4d6';
    const lift = !!upgrades.elevador;
    let si = 0;
    S.setBg(bg(S, lift));
    const st = { L: lift ? 1 : 0 };
    const cy = () => WC.y - RISE * st.L;
    // carroceria com caixa de roda recortada
    const body = S.sprite(1040, 400, (g) => {
      const ax = 560 - 600, ay = 430 - 300;
      g.beginPath(); g.moveTo(-520, -170); g.lineTo(520, -190); g.lineTo(520, 150); g.lineTo(-520, 150); g.closePath(); g.fillStyle = vgrad(g, -190, 150, color, 0.3, -0.4); g.fill();
      g.beginPath(); g.moveTo(-520, -170); g.lineTo(520, -190); g.lineTo(520, 150); g.lineTo(-520, 150); g.closePath(); brushIn(g, S.rng, -520, -190, 1040, 340, color, 0.9);
      g.fillStyle = 'rgba(255,240,210,.35)'; g.fillRect(-520, -60, 1040, 10); g.fillStyle = shade(color, -0.45); g.fillRect(-520, 120, 1040, 30);
      g.strokeStyle = 'rgba(29,20,16,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(360, -180); g.lineTo(360, 120); g.stroke();
      g.beginPath(); g.roundRect(400, -110, 60, 14, 6); g.fillStyle = '#c9cfd1'; g.fill(); ink(g, 1.4);
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(ax, ay, TR + 34, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over';
      g.beginPath(); g.arc(ax, ay, TR + 34, Math.PI * 1.02, Math.PI * 1.98); g.strokeStyle = '#1f1612'; g.lineWidth = 12; g.stroke();
      g.beginPath(); g.moveTo(-520, -170); g.lineTo(520, -190); g.lineTo(520, 150); g.lineTo(-520, 150); g.closePath(); ink(g, 3);
      g.fillStyle = 'rgba(20,10,6,.75)'; g.beginPath(); g.arc(ax, ay, TR + 28, Math.PI, 0); g.lineTo(ax + TR + 28, ay); g.fill();
    });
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
    const nutImg = S.sprite(50, 50, (g) => hexNut(g, 14, '#b8bec0'));
    for (let i = 0; i < 5; i++) nuts.push(S.add({ i, z: 4, img: nutImg, hr: 26, att: true, ang: -Math.PI / 2 + (i * TAU) / 5 }));
    S.tick(() => { for (const n of nuts) if (n.att) { const a = n.ang + wheel.rot; n.x = wheel.x + Math.cos(a) * NUT_R; n.y = wheel.y + Math.sin(a) * NUT_R; } });
    // macaco jacaré
    const jack = { on: !lift };
    S.add({ z: 5, draw(g) {
      if (!jack.on) return;
      const bx = 900, by = 618, top = { x: 830, y: cy() + 42 };
      g.save(); g.beginPath(); g.roundRect(bx - 60, by - 20, 200, 30, 8); g.fillStyle = hgrad(g, bx - 60, bx + 140, '#c7453b'); g.fill(); ink(g, 2);
      for (const wx of [bx - 40, bx + 120]) { g.beginPath(); g.arc(wx, by + 12, 11, 0, TAU); g.fillStyle = '#2b2422'; g.fill(); ink(g, 1.4); }
      g.lineCap = 'round'; g.strokeStyle = C_INK; g.lineWidth = 22; g.beginPath(); g.moveTo(bx + 60, by - 10); g.lineTo(top.x, top.y); g.stroke(); g.strokeStyle = '#d9622b'; g.lineWidth = 16; g.stroke();
      g.strokeStyle = C_INK; g.lineWidth = 9; g.beginPath(); g.moveTo(bx + 120, by - 10); g.lineTo(bx + 260, by - 120 + Math.sin(S.anim * 10) * (jack.pump || 0) * 20); g.stroke(); g.strokeStyle = '#8d9496'; g.lineWidth = 5; g.stroke();
      g.beginPath(); g.roundRect(top.x - 30, top.y - 10, 60, 16, 4); g.fillStyle = '#3b3d40'; g.fill(); ink(g, 1.6);
      g.restore();
    } });

    if (!lift) {
      S.step(si++, 'Bombeia o macaco pra levantar o carro.');
      let last = 0;
      await S.hold({ duration: 1.8, label: 'Segura pra bombear', sfx: 'clique', onProgress: (f) => { st.L = f; jack.pump = 1; if (f - last > 0.3) { last = f; S.boom('TEC TEC', 1080, 430, { size: 18, life: 0.6 }); } } });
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
    S.step(si++);
    const ch = await S.choose(side ? 'O furo tá no FLANCO (lateral do pneu). E aí?' : 'É um preguinho na BANDA (onde roda no chão). E aí?', [
      { id: 'remendo', label: 'Remendar (furo pequeno)' }, { id: 'pneu', label: 'Trocar o pneu' }]);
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
      await S.hold({ duration: 1.5, label: 'Segura pra remendar', sfx: 'parafuso', sfxEvery: 0.5, onProgress: (f) => { f0 = f; } });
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
      await S.hold({ duration: 1, label: 'Segura pra baixar', onProgress: (f) => { st.L = 1 - f; } });
      jack.on = false; S.boom('TUM!', 820, 520, { size: 26 }); S.shake(0.2);
    }
    S.good('Rodando liso!');
    await S.wait(700);
  },
};
const C_INK = '#3a2418';
