// Troca de óleo (2D pintado): por baixo do carro — bacia, bujão, drenar, filtro; depois por cima — óleo novo até a marca.
import { W, H, TAU, shade, rr, hgrad, vgrad, ink, slab, metal, hexNut, backdrop, grime, warmLight, hose, label, brushIn, fillShaded, rect, contact, eIn, eOut, clamp, lerp } from './paintkit.js';
import { drawEngineBay, chromeBar, roundLamp } from '../scene/ambiente.js';
import { text } from '../scene/oficina-pixel.js';

const OIL = '#2a1806', NEW_OIL = '#d29a2a';
const PLUG = { x: 760, y: 336 }, MOUNT = { x: 380, y: 262 }, CAP = { x: 734, y: 355 };

// ---------- pixel art nativa (grade 320x180; 1 pixel = 4 pontos da cena) ----------
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dither = (pal, t, x, y) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(t * (pal.length - 1) + BAYER[y & 3][x & 3] / 16)))]; // degradê pontilhado
const hsh = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
function underside(S, color) { // por baixo do carro: assoalho, motor, cárter, escapamento; oficina e chão lá atrás
  return S.pixBg((P) => {
    // oficina ao fundo: parede escurecendo pra esquerda, luz da janela à direita
    const WALL = ['#33221a', '#3d281e', '#4a3226', '#5e3e2c', '#7d5540', '#a8744c', '#d29a66', '#e8b47c'];
    for (let y = 47; y < 132; y++) for (let x = 0; x < 320; x++) P.set(x, y, dither(WALL, Math.pow(x / 320, 1.3) * 0.95 + (y - 47) / 85 * 0.05, x, y));
    // silhuetas da oficina lá atrás: prateleira com latas, pilha de pneus, bancada
    P.rect(18, 76, 92, 78, '#2a1c15'); for (let k = 0; k < 6; k++) P.rect(22 + k * 12, 68, 28 + k * 12, 75, k % 2 ? '#3a2a20' : '#30221a');
    for (let k = 0; k < 3; k++) { P.ellipse(55, 104 + k * 9, 16, 5, '#221712'); P.ellipse(55, 104 + k * 9, 8, 2, '#33231b'); }
    P.rect(96, 100, 150, 131, '#2e2019'); P.rect(96, 98, 150, 100, '#3a2a20');
    for (let k = 0; k < 4; k++) P.poly([[225 + k * 18, 47], [240 + k * 18, 47], [205 + k * 22, 132], [190 + k * 22, 132]], (x, y) => ((x + y) % 2 ? '#e8b47c' : '#dca46e')); // feixes da janela
    // chão de cimento com juntas e manchas de óleo
    for (let y = 130; y < 180; y++) for (let x = 0; x < 320; x++) P.set(x, y, (x * 5 + y * 3) % 13 === 0 ? '#97705a' : y < 134 ? '#8f6a55' : '#a5806a');
    for (let x = -60; x < 320; x += 65) P.line(x, 180, x + 45, 130, '#8a6450');
    for (const [cx, cy, rx] of [[60, 150, 14], [150, 165, 9], [250, 158, 16]]) P.ellipse(cx, cy, rx, rx * 0.3, '#6e5040');
    // CARRO LEVANTADO NAS RAMPAS (lateral em cima, rodas dos lados, chassi no meio): a pessoa tá agachada olhando por baixo
    P.rect(0, 0, 319, 10, shade(color, 0.08));                                                   // lateral do carro
    for (const [x0, x1] of [[60, 140], [150, 250]]) P.rect(x0, 1, x1, 7, '#2b2f38');            // janelas
    for (const [x0, x1] of [[60, 140], [150, 250]]) P.rect(x0, 1, x0 + 4, 7, '#55606e');         // reflexo
    P.rect(145, 0, 146, 22, shade(color, -0.25)); P.rect(128, 15, 136, 16, '#c9cfd1');           // porta e maçaneta
    P.rect(0, 11, 319, 22, color); P.rect(0, 22, 319, 25, shade(color, -0.3));                   // saia
    P.box(0, 14, 8, 26, '#c9cfd1'); P.box(311, 14, 319, 26, '#c9cfd1');                          // para-choques
    P.rect(0, 26, 319, 47, '#3d3633'); for (let x = 4; x < 320; x += 22) P.rect(x, 26, x + 1, 47, '#4a4440'); // assoalho por baixo
    // rodas (pneu grande, aro e calota), apoiadas nas rampas
    for (const cx of [40, 280]) { P.ellipse(cx, 66, 27, 27, '#1d1714'); P.ellipse(cx, 66, 22, 22, '#2b2422'); P.ellipse(cx, 66, 13, 13, '#9aa0a6'); P.ellipse(cx, 66, 8, 8, '#c9cfd1'); P.ellipse(cx, 66, 3, 3, '#6c7477');
      for (let a = 0; a < 6; a++) P.set(Math.round(cx + Math.cos(a) * 18), Math.round(66 + Math.sin(a) * 18), '#4a3f3a'); }
    // rampas amarelas listradas do chão até as rodas
    for (const [x0, x1] of [[4, 76], [244, 316]]) {
      P.poly([[x0 + 10, 92], [x1 - 10, 92], [x1, 131], [x0, 131]], (x, y) => (Math.floor((x + y) / 6) % 2 ? '#f1c43c' : '#2b2422'));
      P.rect(x0 + 10, 92, x1 - 10, 93, '#ffe08a'); }
    // escapamento com abafador e ferrugem (entre as rodas)
    P.rect(66, 57, 254, 61, '#6e6660'); P.rect(66, 57, 254, 57, '#8a827a'); P.rect(66, 61, 254, 61, '#4e4844');
    P.box(222, 52, 252, 66, '#7d746c'); for (let k = 0; k < 9; k++) P.set(225 + Math.floor(hsh(k) * 25), 54 + Math.floor(hsh(k + 9) * 10), '#8a4a22');
    // bloco do motor e cárter com nervuras e parafusos
    P.box(105, 17, 215, 62, '#7d8285', { dark: 4, bottom: 2 }); P.rect(105, 17, 215, 21, '#55595c');                 // bloco (sombra do assoalho em cima)
    for (let y = 28; y < 60; y += 6) P.rect(109, y, 210, y, '#6a6f72');                                                   // nervuras
    for (const x of [112, 140, 168, 196]) for (const y of [26, 54]) { P.rect(x, y, x + 2, y + 2, '#a9b0b2'); P.set(x + 2, y + 2, '#4a4e52'); } // parafusos
    for (let k = 0; k < 14; k++) P.set(108 + Math.floor(hsh(k + 3) * 104), 24 + Math.floor(hsh(k + 30) * 34), '#2a1806');  // respingos de óleo
    P.box(120, 62, 205, 87, '#5c6064'); for (let x = 125; x < 205; x += 8) P.rect(x, 64, x, 86, '#4a4e52');
    for (let x = 123; x < 205; x += 13) { P.rect(x, 63, x + 1, 64, '#9aa1a3'); }
    for (let k = 0; k < 7; k++) P.set(175 + Math.floor(hsh(k + 50) * 28), 76 + Math.floor(hsh(k + 60) * 10), '#2a1806'); // vazamento perto do bujão
    // suporte do filtro
    P.box(84, 59, 106, 65, '#5f6668');
  });
}
function engineTop(S, color) { // por cima: carro de frente com o CAPÔ ABERTO (capô levantado, para-brisa atrás, para-lamas, rodas, faróis)
  return S.pixBg((P) => {
    const WALL = ['#a8744c', '#b88458', '#c98f66', '#d29a66'];
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) P.set(x, y, y < 128 ? dither(WALL, 1 - y / 128 * 0.7, x, y) : (x * 5 + y * 3) % 13 === 0 ? '#97705a' : '#a5806a'); // oficina
    const c = color, hi = shade(c, 0.18), lo = shade(c, -0.25);
    // capô aberto lá em cima (painel em perspectiva) e a varetinha segurando
    P.poly([[70, 4], [250, 4], [238, 34], [82, 34]], (x, y) => (y < 8 ? hi : x < 90 ? hi : x > 230 ? lo : c));
    P.poly([[86, 30], [234, 30], [230, 34], [90, 34]], lo); P.line(232, 32, 214, 78, '#c9cfd1', 1);
    // para-brisa (vidro escuro com reflexo) logo atrás do motor
    P.poly([[78, 36], [242, 36], [256, 62], [64, 62]], '#2b2f38'); P.line(100, 58, 120, 40, '#55606e', 2); P.line(140, 58, 152, 46, '#55606e', 1);
    // carroceria / para-lamas em volta do cofre
    P.poly([[44, 62], [276, 62], [286, 150], [34, 150]], (x, y) => (x < 56 ? hi : x > 266 ? lo : c));
    P.rect(70, 70, 250, 146, '#2b2826');                                                             // cofre aberto (escuro)
    // rodas aparecendo embaixo dos para-lamas
    for (const cx of [58, 262]) { P.ellipse(cx, 160, 22, 16, '#1d1714'); P.ellipse(cx, 160, 11, 8, '#9aa0a6'); }
    // motor: tampa de válvulas, bocal do óleo, bateria, radiador, reservatório, mangueiras
    P.box(120, 78, 230, 114, '#8d9496'); for (let x = 126; x < 228; x += 10) P.rect(x, 82, x + 4, 84, '#6c7477');
    P.box(176, 82, 192, 98, '#2b2826'); P.rect(178, 84, 190, 96, '#3a3634');
    P.box(78, 80, 112, 112, '#3a3634'); P.rect(80, 82, 110, 86, '#c7453b'); P.rect(84, 78, 88, 80, '#c7453b'); P.rect(102, 78, 106, 80, '#2b2b2b');
    P.box(80, 118, 240, 140, '#4a4e52'); for (let x = 84; x < 238; x += 3) P.rect(x, 120, x, 138, '#3a3e42');
    P.box(236, 80, 248, 106, '#e8e0cf'); P.rect(238, 94, 246, 104, '#7fc3d8');
    P.line(112, 100, 150, 116, '#1d1410', 2); P.line(230, 98, 238, 112, '#1d1410', 2);
    // frente: faróis, grade, para-choque
    for (const cx of [62, 258]) { P.ellipse(cx, 140, 10, 8, '#f4efe6'); P.ellipse(cx, 140, 6, 5, '#fff6c8'); }
    P.rect(76, 144, 244, 150, '#1d1714'); for (let x = 78; x < 244; x += 4) P.rect(x, 145, x + 1, 149, '#3a3634'); // grade
    P.box(30, 150, 290, 157, '#c9cfd1'); P.rect(30, 150, 290, 150, '#eef2f3');                              // para-choque
    // pano no canto
    P.poly([[284, 116], [312, 112], [316, 130], [288, 134]], (x, y) => ((x + y) % 4 ? '#e8dcc4' : '#d8cbb0'));
  });
}

export default {
  title: 'Troca de óleo',
  par: 80,
  steps: () => ['Bacia', 'Bujão', 'Drenar', 'Filtro velho', 'Filtro novo', 'Óleo novo'],
  async play(S, { car }) {
    const color = car.color || '#2ec4d6';
    S.setBg(underside(S, color));
    const nut = S.pixSprite(16, 16, (P) => { P.poly([[4, 1], [12, 1], [15, 8], [12, 15], [4, 15], [1, 8]], (x, y) => (x < 6 ? '#c9cfd1' : x > 11 ? '#6c7477' : '#9aa0a6')); P.ellipse(8, 8, 3, 3, '#4a4e52'); P.rect(6, 6, 7, 6, '#e4e9ea'); });
    const filterImg = (col, name) => S.pixSprite(26, 33, (P) => { // filtro em pixel: corpo colorido, faixa creme, tampa escura, brilho
      P.box(1, 3, 24, 31, col, { dark: 4 }); P.rect(1, 13, 24, 20, '#f4efe6'); P.rect(20, 13, 24, 20, '#d8d2c4');
      P.box(1, 1, 24, 4, '#3b3d40'); P.rect(18, 5, 19, 29, shade(col, 0.35));
      const t = name === 'NOVO!' ? 'NOVO' : 'OLEO'; text(P, t, 5, 15, col); // letreiro
    });
    const fImg = filterImg('#2f5fae', 'FILTRO'), nfImg = filterImg('#3f9b5a', 'NOVO!');
    const spinDraw = (g, o) => { g.fillStyle = 'rgba(20,10,5,.3)'; for (let k = 0; k < 4; k++) { const x = Math.round((((o.spin * 90 + k * 34) % 136) + 136) % 136 / 4) * 4 - 68; if (x > -48 && x < 44) g.fillRect(x, -40, 4, 92); } }; // faixas girando, em blocos de pixel
    const basinImg = S.pixSprite(66, 30, (P) => { // bacia laranja de plástico vista de lado
      P.poly([[2, 7], [63, 7], [56, 27], [9, 27]], (x, y) => (x < 12 ? '#f08a44' : x > 52 ? '#b8541e' : '#e0702e'));
      P.ellipse(33, 7, 31, 6, '#f08a44'); P.ellipse(33, 7, 27, 4, '#5a2a12'); P.rect(9, 26, 56, 27, '#9a4418');
    });
    const basin = S.add({ x: 980, y: 610, z: 2, img: basinImg, hw: 115, hh: 45, level: 0,
      draw(g, o) { if (o.level > 0) { const k = Math.min(1, 0.4 + o.level), rx = 104 * k, ry = 16 * k; g.fillStyle = OIL; for (let dy = -ry; dy <= ry; dy += 4) { const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)) / 4) * 4; g.fillRect(-hw, Math.round((-32 + dy) / 4) * 4, hw * 2, 4); } g.fillStyle = 'rgba(255,220,160,.35)'; g.fillRect(24, -40, 28, 4); } } }); // óleo na bacia em blocos de pixel
    contactShadow(S, basin, 110);
    const plug = S.add({ x: PLUG.x, y: PLUG.y, z: 3, img: nut, hr: 30 });
    const filt = S.add({ x: MOUNT.x, y: MOUNT.y + 52, z: 3, img: fImg, hw: 40, hh: 56, spin: 0, draw: spinDraw });
    const nf = S.add({ x: 1200, y: 640, z: 2, img: nfImg, rot: Math.PI / 2, hw: 60, hh: 44, spin: 0, draw: spinDraw });
    const stream = { on: false, w: 10, col: OIL, from: PLUG, to: { x: 760, y: 590 } };
    S.overlay((g, t) => {
      if (!stream.on) return;
      const a = stream.from, b = stream.to, wob = Math.sin(t * 13) * 5;
      hoseStream(g, a, b, wob, stream.w, stream.col);
    });
    const drip = S.tick(() => { if (stream.on && Math.random() < 0.5) S.emit('drop', stream.to.x + (Math.random() - 0.5) * 8, stream.to.y - 30, 1, { color: stream.col, speed: 80, angle: -Math.PI / 2, spread: 2, floor: stream.to.y, life: 0.8, size: 4 }); });

    // 1. bacia
    S.step(0, 'Toca na bacia pra pôr embaixo do bujão.');
    await S.pick([basin], { hintAfter: 3 });
    await S.tween(basin, { x: PLUG.x }, 600, eOut);
    S.boom('TUM!', PLUG.x + 120, 560, { size: 24 });
    // 2. bujão
    S.step(1, 'Gira o bujão pra ESQUERDA, devagar! (roda em volta ou segura)');
    await S.turn({ obj: plug, dir: -1, turns: 2, onProgress: (f, d) => { plug.rot -= d * TAU; plug.y = PLUG.y + f * 8; } });
    S.sfx('parafuso');
    stream.on = true; S.emit('drop', PLUG.x, PLUG.y + 10, 10, { color: OIL, speed: 260, floor: 590, size: 5 });
    S.boom('PSSSH!', PLUG.x - 150, PLUG.y + 60, { size: 30, color: '#f1c43c' });
    await S.tween(plug, { y: 585, x: PLUG.x - 40 }, 500, eIn);
    plug.visible = false; S.boom('PLOFT!', PLUG.x - 60, 540, { size: 22 });
    // 3. drenar
    S.step(2, 'Óleo preto saindo… espera escorrer tudo.'); S.sfx('agua');
    S.boom('GLUB GLUB', PLUG.x + 170, 470, { size: 24, color: '#f4efe6', fg: OIL, life: 1.4 });
    await S.tween(basin, { level: 1 }, 3200, (k) => k);
    stream.w = 4; await S.wait(400); stream.on = false; stream.w = 10;
    S.good('Drenou!', 'clique');
    plug.visible = true; plug.x = PLUG.x; plug.y = PLUG.y + 8; plug.rot = 0;
    S.say('Recoloca o bujão: gira pra DIREITA.');
    await S.turn({ obj: plug, dir: 1, turns: 1.2, onProgress: (f, d) => { plug.rot += d * TAU; plug.y = PLUG.y + 8 - f * 8; } });
    S.good('Bujão no lugar!');
    // 4. filtro velho
    S.step(3, 'Desrosqueia o filtro velho (azul): pra ESQUERDA.');
    await S.turn({ obj: filt, dir: -1, turns: 1.5, onProgress: (f, d) => { filt.spin += d; filt.y = MOUNT.y + 52 + f * 16; } });
    S.sfx('parafuso');
    S.emit('drop', MOUNT.x, MOUNT.y + 4, 8, { color: OIL, speed: 120, floor: 640, size: 4 });
    await S.tween(filt, { y: 620, x: 300, rot: 1.45 }, 520, eIn);
    S.boom('TOING!', 300, 560, { size: 26 }); S.shake(0.15);
    // 5. filtro novo
    S.step(4, 'Pega o filtro novo (o verde).');
    await S.pick([nf], { hintAfter: 3 });
    await S.tween(nf, { x: MOUNT.x, y: MOUNT.y + 68, rot: 0 }, 600, eOut);
    S.say('Rosqueia o filtro novo pra DIREITA, na mão.');
    await S.turn({ obj: nf, dir: 1, turns: 1.5, gun: false, onProgress: (f, d) => { nf.spin += d; nf.y = MOUNT.y + 68 - f * 16; } });
    S.good('Filtro novo!');
    drip();
    // 6. óleo novo (por cima)
    S.step(5, 'Sobe lá pro motor. Abre a tampa do óleo (amarela).');
    S.setBg(engineTop(S, color), 600);
    for (const o of [basin, plug, filt, nf]) o.visible = false;
    const capImg = S.pixSprite(15, 15, (P) => { P.ellipse(7.5, 7.5, 7, 7, '#f1c43c'); P.ellipse(7.5, 7.5, 5, 5, '#e0b020'); for (const [x, y] of [[7, 1], [13, 7], [7, 13], [1, 7], [3, 3], [11, 3], [3, 11], [11, 11]]) P.set(x, y, '#a07a10'); P.rect(5, 5, 6, 5, '#fff0a0'); });
    const cap = S.add({ x: CAP.x, y: CAP.y, z: 4, img: capImg, hr: 30 });
    await S.wait(400);
    await S.pick([cap], { hintAfter: 2 });
    S.boom('PLOC!', CAP.x, CAP.y - 60, { size: 26 });
    await S.tween(cap, { x: 830, y: 470, rot: 2 }, 380, eOut);
    const jugImg = S.pixSprite(48, 58, (P) => { // galão de óleo amarelo com rótulo azul e bico
      P.poly([[8, 14], [14, 6], [38, 6], [41, 56], [7, 56]], (x, y) => (x < 12 ? '#ffd65a' : x > 36 ? '#c9a020' : '#f1c43c'));
      P.box(24, 8, 34, 15, '#5a3a14'); P.rect(9, 25, 39, 41, '#2f5fae'); P.rect(9, 25, 39, 25, '#4f7fce');
      text(P, 'OLEO', 17, 28, '#f1c43c'); text(P, '15W40', 14, 35, '#f4efe6');
      P.box(7, 0, 13, 8, '#f1c43c'); P.rect(35, 9, 36, 52, '#fff0a0');
    });
    const jug = S.add({ x: 1150, y: 200, z: 6, img: jugImg, rot: -0.3, hw: 70, hh: 90 });
    await S.tween(jug, { x: 880 }, 500, eOut);
    const spout = () => { const lx = -56, ly = -114, c = Math.cos(jug.rot), s = Math.sin(jug.rot); return { x: jug.x + c * lx - s * ly, y: jug.y + s * lx + c * ly }; };

    const MIN = 0.55, MAX = 0.75;
    let level = 0.06, transit = 0;
    const offStick = S.overlay((g) => { // vareta pintada no canto esquerdo da cena
      const x = 120, y0 = 150, h = 400;
      label(g, 'VARETA', x, y0 - 26, { size: 18, color: '#ffdf00' });
      g.beginPath(); g.roundRect(x - 18, y0, 36, h, 10); g.fillStyle = hgrad(g, x - 18, x + 18, '#d8d0c2'); g.fill(); ink(g, 3);
      g.save(); g.beginPath(); g.roundRect(x - 18, y0, 36, h, 10); g.clip();
      const lv = Math.min(1.05, level); g.fillStyle = vgrad(g, y0 + h * (1 - lv), y0 + h, NEW_OIL, 0.25, -0.3); g.fillRect(x - 18, y0 + h * (1 - lv), 36, h * lv);
      g.fillStyle = 'rgba(63,155,90,.3)'; g.fillRect(x - 18, y0 + h * (1 - MAX), 36, h * (MAX - MIN)); g.restore();
      for (const [v, c, t] of [[MAX, '#3f9b5a', 'MÁX'], [MIN, '#d9622b', 'MÍN']]) { g.fillStyle = c; g.fillRect(x - 22, y0 + h * (1 - v) - 3, 44, 6); label(g, t, x + 54, y0 + h * (1 - v), { size: 14, color: c === '#3f9b5a' ? '#8fe0a5' : '#ffb27a' }); }
    });
    const pour = { on: false };
    S.overlay((g, t) => { if (!pour.on) return; const sp = spout(); hoseStream(g, sp, { x: CAP.x, y: CAP.y }, Math.sin(t * 15) * 3, 6, NEW_OIL); });
    S.say('Segura pra despejar e solta perto da marca MÁX. O óleo demora pra descer!');
    await S.task((done) => {
      S.showHold('Segura pra despejar');
      const btn = S.button('Fechar a tampa');
      let wantDone = false, lastS = 0, glug = 0;
      btn.onclick = () => { S.sfx('clique'); wantDone = true; S.squash(cap); };
      const offIn = S.setInput({});
      const off = S.tick((dt) => {
        const h = S.btnPressed || S.pressed;
        jug.rot = lerp(jug.rot, h ? -1.05 : -0.3, Math.min(1, dt * 8));
        pour.on = h && jug.rot < -0.8;
        if (pour.on) {
          transit += 0.13 * dt;
          if (S.anim - lastS > 0.6) { lastS = S.anim; S.sfx('agua'); }
          if ((glug += dt) > 1.1) { glug = 0; S.boom('GLUB!', CAP.x - 120, CAP.y - 80, { size: 20, color: '#f4efe6', fg: '#8a5a14', life: 0.7 }); }
        }
        const flow = Math.min(transit, transit * 1.4 * dt + 0.0001);
        transit -= flow; level += flow;
        if (wantDone && !h && transit < 0.005) done();
      });
      return () => { off(); offIn(); btn.remove(); S.hideHold(); pour.on = false; };
    });
    level += transit;
    if (level > MAX) { S.oops('Passou do máximo! Vai sair fumaça…', Math.min(0.35, 0.1 + (level - MAX) * 1.2), 'Óleo acima do MÁX', cap); S.emit('smoke', CAP.x, CAP.y - 20, 12, { speed: 60, life: 1.4, size: 12 }); }
    else if (level < MIN) S.oops('Ficou abaixo do mínimo!', Math.min(0.35, 0.1 + (MIN - level) * 1.2), 'Óleo abaixo do MÍN', cap);
    else { S.penal(0.05 * Math.abs(level - 0.7) / 0.15); S.good('Nível certinho!'); }
    await S.tween(jug, { x: 1250, rot: 0 }, 400);
    await S.tween(cap, { x: CAP.x, y: CAP.y, rot: 0 }, 300);
    S.sfx('parafuso'); S.boom('TÁ!', CAP.x, CAP.y - 60, { size: 24 });
    offStick();
    await S.wait(700);
  },
};

function contactShadow(S, o, w) {
  const sh = S.add({ z: 1, draw(g) { g.translate(o.x, o.y + 36); const gr = g.createRadialGradient(0, 0, 4, 0, 0, w); gr.addColorStop(0, 'rgba(30,14,8,.45)'); gr.addColorStop(1, 'rgba(30,14,8,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, w, 18, 0, 0, TAU); g.fill(); } });
  return sh;
}
// filete de líquido pintado (com brilho)
function hoseStream(g, a, b, wob, w, col) {
  const mx = (a.x + b.x) / 2 + wob, my = (a.y + b.y) / 2;
  g.lineCap = 'round';
  g.strokeStyle = shade(col, -0.35); g.lineWidth = w + 3; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mx, my, b.x, b.y); g.stroke();
  g.strokeStyle = col; g.lineWidth = w; g.stroke();
  g.strokeStyle = 'rgba(255,235,190,.55)'; g.lineWidth = Math.max(1, w * 0.25); g.beginPath(); g.moveTo(a.x + w * 0.2, a.y); g.quadraticCurveTo(mx + w * 0.2, my, b.x + w * 0.2, b.y); g.stroke();
}

// pra página de teste conseguir ver os fundos sem jogar o minigame inteiro
export { underside, engineTop };
