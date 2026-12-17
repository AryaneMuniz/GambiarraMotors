// Cena do menu: rua do bairro ao entardecer, em pixel art (grade 320x180, ampliada sem suavizar). Dono: telas.
// Parte fixa (céu, morro, casas, oficina, bar, rua) é desenhada uma vez; por cima vão as coisas que se mexem:
// nuvens, pipa, passarinhos, bandeirinhas, varal, gato, letreiro de neon e o ônibus que passa de vez em quando.
import { Px, text, textW } from '../scene/oficina-pixel.js';

const GW = 320, GH = 180;
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const dith = (a, b, t, x, y) => (t * 16 > BAYER[y & 3][x & 3] ? b : a);
const SKY = [[0, '#2e2350'], [0.28, '#5b3263'], [0.5, '#a8475a'], [0.68, '#e3704a'], [0.84, '#f6a356'], [1, '#ffd27a']];
const skyAt = (y, x) => { const v = Math.min(1, y / 118); for (let i = 1; i < SKY.length; i++) if (v <= SKY[i][0]) { const [a, ca] = SKY[i - 1], [b, cb] = SKY[i]; return dith(ca, cb, (v - a) / (b - a), x, y); } return SKY[SKY.length - 1][1]; };

function bake() {
  const P = new Px(GW, GH);
  // céu e sol
  for (let y = 0; y < 120; y++) for (let x = 0; x < GW; x++) P.set(x, y, skyAt(y, x));
  P.ellipse(236, 102, 20, 20, '#ffe9a0'); P.ellipse(236, 102, 16, 16, '#fff3c4');
  // morro com casinhas (a comunidade lá atrás)
  const hill = (x) => 92 + Math.sin(x / 37) * 7 + Math.sin(x / 13 + 1) * 3;
  for (let x = 0; x < GW; x++) for (let y = Math.round(hill(x)); y < 124; y++) P.set(x, y, y < hill(x) + 2 ? '#8a4a5e' : '#6e3a52');
  let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
  const CASAS = ['#c96a5a', '#d9a86a', '#9a6a8a', '#e3c15a', '#7a8aa8', '#b5553a', '#e8d3a8'];
  for (let x = 2; x < GW - 6; x += 5 + Math.floor(rnd() * 4)) {
    const y0 = Math.round(hill(x)) + 2 + Math.floor(rnd() * 8), w = 4 + Math.floor(rnd() * 4), h = 4 + Math.floor(rnd() * 5), c = CASAS[Math.floor(rnd() * CASAS.length)];
    P.rect(x, y0, x + w, y0 + h, c); P.rect(x, y0, x + w, y0, '#5a2e3e');
    if (rnd() < 0.55) P.set(x + 1 + Math.floor(rnd() * (w - 1)), y0 + 2, '#ffe08a'); // janelinha acesa
  }
  // calçada e rua
  P.rect(0, 146, GW - 1, 151, '#b8a48a'); for (let x = 0; x < GW; x += 9) P.rect(x, 146, x, 151, '#a8947a'); P.rect(0, 152, GW - 1, 153, '#7a6a58');
  P.rect(0, 154, GW - 1, GH - 1, '#4a4450'); for (let y = 154; y < GH; y++) for (let x = 0; x < GW; x++) if ((x * 7 + y * 13) % 23 === 0) P.set(x, y, '#56505c');
  for (let x = 6; x < GW; x += 26) P.rect(x, 166, x + 12, 167, '#e3c15a');
  // casa rosa (esquerda) com laje e caixa-d'água azul
  P.rect(0, 104, 66, 145, '#e89aa0'); P.rect(0, 104, 66, 106, '#c97a80'); P.rect(0, 100, 66, 103, '#a8a0a0');
  P.rect(40, 88, 54, 99, '#2f6fae'); P.rect(40, 88, 54, 90, '#4f8fce'); P.rect(42, 86, 52, 87, '#2f6fae');
  for (const wx of [8, 38]) { P.rect(wx, 112, wx + 16, 126, '#3a2a3a'); for (let k = 0; k <= 16; k += 4) P.rect(wx + k, 112, wx + k, 126, '#8a8f96'); P.rect(wx, 112, wx + 16, 112, '#8a8f96'); P.rect(wx + 1, 113, wx + 15, 125, '#ffd27a'); for (let k = 0; k <= 16; k += 4) P.rect(wx + k, 113, wx + k, 125, '#6a6f76'); }
  P.rect(24, 130, 36, 145, '#7a4a2a'); P.set(34, 138, '#e3c15a'); P.rect(2, 138, 8, 145, '#c7453b'); P.rect(1, 134, 9, 137, '#3f9b5a');
  // muro baixo entre a casa e a oficina
  P.rect(66, 128, 80, 145, '#cfc6b4'); P.rect(66, 128, 80, 129, '#e8e2d4'); for (let y = 132; y < 145; y += 4) P.rect(66, y, 80, y, '#b8ae9a');
  // a oficina: tijolinho, porta de enrolar meio aberta, placa (o neon é desenhado por cima)
  P.rect(80, 98, 192, 145, '#b5553a');
  for (let y = 100; y < 145; y += 3) for (let x = 80 + ((y / 3) % 2 ? 0 : 3); x < 192; x += 6) { P.rect(x, y, x, y + 1, '#8f3e2a'); P.rect(x, y + 2, x + 5, y + 2, '#8f3e2a'); }
  P.rect(80, 96, 192, 98, '#5b3a1e');
  P.rect(92, 102, 180, 116, '#1d1410'); P.rect(93, 103, 179, 115, '#2b2230'); // placa (fundo)
  P.rect(96, 120, 176, 145, '#1d1410'); P.rect(98, 121, 174, 145, '#2a2026'); // vão da porta
  for (let y = 121; y < 133; y += 2) P.rect(98, y, 174, y, y % 4 ? '#9aa0a8' : '#c9cdd4'); // porta de enrolar meio aberta
  P.rect(98, 133, 174, 134, '#5a5f66');
  P.rect(118, 136, 156, 145, '#c7453b'); P.rect(118, 136, 156, 137, '#e0604f'); P.rect(122, 140, 128, 145, '#1d1410'); P.rect(146, 140, 152, 145, '#1d1410'); P.rect(130, 138, 144, 140, '#9fc6cf'); // um carro vermelho lá dentro
  P.rect(86, 132, 92, 145, '#2b2b30'); P.rect(87, 133, 91, 135, '#3a3a40'); P.rect(180, 138, 188, 145, '#c7453b'); // pneus e galão na calçada
  // bar do Zé (amarelo), porta de aço, cadeiras de plástico vermelhas
  P.rect(192, 106, 258, 145, '#e8c040'); P.rect(192, 104, 258, 106, '#c79a20');
  P.rect(198, 110, 252, 119, '#1d1410'); text(P, 'BAR DO ZE', 225 - Math.floor(textW('BAR DO ZE') / 2), 112, '#ffdf00');
  P.rect(204, 124, 246, 145, '#5a5f66'); for (let y = 125; y < 145; y += 2) P.rect(204, y, 246, y, '#7a7f86'); P.rect(212, 132, 238, 145, '#2b2230'); P.rect(214, 134, 236, 139, '#ffd27a');
  for (const cx of [196, 248]) { P.rect(cx, 138, cx + 5, 139, '#c7453b'); P.rect(cx, 132, cx + 1, 139, '#c7453b'); P.rect(cx, 140, cx, 145, '#a8352b'); P.rect(cx + 5, 140, cx + 5, 145, '#a8352b'); }
  // casa azul (direita) com laje (o varal é desenhado por cima)
  P.rect(258, 100, 319, 145, '#2ec4d6'); P.rect(258, 100, 319, 102, '#1fa0b0'); P.rect(258, 96, 319, 99, '#a8a0a0');
  for (const wx of [266, 296]) { P.rect(wx, 110, wx + 14, 124, '#1d1410'); P.rect(wx + 1, 111, wx + 13, 123, '#f4efe6'); P.rect(wx + 7, 111, wx + 7, 123, '#8a8f96'); }
  P.rect(282, 130, 292, 145, '#7a4a2a');
  // postes com fios
  for (const px of [76, 260]) { P.rect(px, 50, px + 2, 145, '#5a5f66'); P.rect(px - 6, 54, px + 8, 55, '#5a5f66'); P.rect(px + 8, 52, px + 12, 54, '#3a3a40'); }
  for (let x = 0; x < GW; x++) { const y = 58 + Math.round(Math.sin((x - 76) / 184 * Math.PI) * 6 * (x > 76 && x < 260 ? 1 : 0.3)); P.set(x, y, '#2b2230'); }
  return P.toCanvas();
}

let base = null, off = null, octx = null;
const px = (x, y, w, h, c) => { octx.fillStyle = c; octx.fillRect(Math.round(x), Math.round(y), w, h); };
const FLAG = ['#ffdf00', '#009c3b', '#ff7aa8', '#2ec4d6', '#d9622b', '#f4efe6'];

// ônibus amarelo e verde, andando pra direita; porta (0 fechada, 1 aberta) perto da frente
export const ONIBUS_PARADO = 100; // x do ônibus parado na frente da oficina
function onibus(x, porta, t) {
  const y = 152;
  px(x, y, 66, 20, '#e8c040'); px(x, y, 66, 2, '#f6d860'); px(x, y + 12, 66, 3, '#009c3b');
  for (let k = 0; k < 5; k++) px(x + 4 + k * 10, y + 4, 8, 6, '#9fc6cf'); px(x + 62, y + 4, 4, 9, '#9fc6cf');
  px(x + 54, y + 3, 7, 15, porta > 0.5 ? '#2b2230' : '#c9a020'); if (porta <= 0.5) { px(x + 57, y + 3, 1, 15, '#8a6a10'); px(x + 55, y + 4, 2, 6, '#9fc6cf'); px(x + 58, y + 4, 2, 6, '#9fc6cf'); }
  for (const wx of [x + 8, x + 44]) { px(wx, y + 17, 8, 6, '#1d1410'); px(wx + 3, y + 19, 2, 2, '#8a8f96'); }
  px(x + 64, y + 14, 2, 2, '#ffe9a0'); // farol
}

/** Desenha a rua animada cobrindo w×h (canvas já com dpr). t em segundos.
 *  o.onibus = { x, porta }: ônibus num lugar fixo; o.antes(px, t): desenha atrás do ônibus; o.depois(ctx, s, ox, oy): por cima, em coordenadas de tela. */
export function drawRuaPixel(ctx, w, h, t, o = {}) {
  if (!base) { base = bake(); off = document.createElement('canvas'); off.width = GW; off.height = GH; octx = off.getContext('2d'); }
  octx.drawImage(base, 0, 0);
  // nuvens passando devagar
  for (const [k, y, len] of [[0, 18, 34], [1, 34, 26], [2, 12, 20]]) { const x = ((t * (3 + k) + k * 140) % (GW + 80)) - 40; px(x, y, len, 4, '#f6b88a'); px(x + 4, y - 3, len - 10, 3, '#f9c9a0'); px(x + 2, y + 4, len - 4, 2, '#e89a7a'); }
  // passarinhos
  for (let k = 0; k < 3; k++) { const x = ((t * 14 + k * 23) % (GW + 40)) - 20, y = 44 + k * 5 + Math.sin(t * 3 + k) * 2, up = Math.floor(t * 6 + k) % 2; px(x - 2, y - up, 2, 1, '#2b2230'); px(x, y, 1, 1, '#2b2230'); px(x + 1, y - up, 2, 1, '#2b2230'); }
  // pipa no céu (com rabiola e linha descendo pra trás da casa rosa)
  { const kx = 52 + Math.sin(t * 0.7) * 9, ky = 42 + Math.sin(t * 1.3) * 4;
    for (let i = 0; i < 26; i++) { const f = i / 26; px(kx + (30 - kx) * f + Math.sin(f * 6 + t) * 2, ky + 6 + (100 - ky) * f, 1, 1, '#f4efe6'); }
    for (let d = 0; d <= 5; d++) { px(kx - d, ky + d, d * 2 + 1, 1, d < 3 ? '#c7453b' : '#ffdf00'); px(kx - (5 - d), ky + 6 + d, (5 - d) * 2 + 1, 1, d < 3 ? '#ffdf00' : '#c7453b'); }
    for (let i = 0; i < 6; i++) px(kx + Math.sin(t * 4 + i) * 2, ky + 12 + i * 3, 2, 2, i % 2 ? '#2ec4d6' : '#ff7aa8'); }
  // bandeirinhas entre os postes, balançando
  for (let i = 0; i < 22; i++) { const x = 80 + i * 8.2, sag = Math.sin((x - 76) / 184 * Math.PI) * 6, y = 58 + sag, sw = Math.round(Math.sin(t * 2.2 + i * 0.7)); const c = FLAG[i % FLAG.length];
    for (let r = 0; r < 5; r++) px(x + sw * (r > 2 ? 1 : 0) + r * 0.5, y + 1 + r, 5 - r, 1, c); }
  // letreiro de neon da oficina (pisca às vezes)
  { const blink = (t % 6.3) > 5.9 && Math.floor(t * 20) % 2, cor = blink ? '#5a3a4a' : Math.floor(t * 2) % 2 ? '#ffdf00' : '#ffe96a';
    const s1 = 'GAMBIARRA', s2 = 'MOTORS', P = { set: (x, y, c) => px(x, y, 1, 1, c) };
    text(P, s1, 136 - Math.floor(textW(s1) / 2), 104, cor); text(P, s2, 136 - Math.floor(textW(s2) / 2), 110, blink ? '#3a4a5a' : '#2ec4d6');
    if (!blink) { octx.globalAlpha = 0.18; px(92, 100, 89, 18, '#ffdf00'); octx.globalAlpha = 1; } }
  // varal na laje da casa azul
  { px(264, 86, 1, 10, '#5a5f66'); px(314, 86, 1, 10, '#5a5f66'); px(264, 86, 51, 1, '#3a3a40');
    const roupas = [[268, 8, 9, '#c7453b'], [280, 6, 12, '#3d5a80'], [290, 10, 7, '#f4efe6'], [303, 7, 8, '#ffdf00']];
    for (const [x, wd, hg, c] of roupas) { const sw = Math.sin(t * 2 + x) * 1.2; for (let r = 0; r < hg; r++) px(x + sw * r / hg, 87 + r, wd, 1, r === 0 ? '#1d1410' : c); } }
  // gato no muro (o rabo mexe)
  { const gx = 70, gy = 122; px(gx, gy, 7, 5, '#2b2230'); px(gx + 6, gy - 3, 4, 4, '#2b2230'); px(gx + 6, gy - 4, 1, 1, '#2b2230'); px(gx + 9, gy - 4, 1, 1, '#2b2230'); px(gx + 7, gy - 2, 1, 1, '#ffdf00');
    const tl = Math.sin(t * 2.5) > 0 ? -1 : 1; px(gx - 1, gy + 1, 1, 3, '#2b2230'); px(gx - 2, gy + tl, 1, 2, '#2b2230'); }
  // ônibus passando de tempo em tempo
  if (o.antes) o.antes(px, t); // quem fica atrás do ônibus (na calçada)
  if (o.onibus) onibus(o.onibus.x, o.onibus.porta || 0, t);
  else if (!o.semOnibus) { const cyc = t % 16; if (cyc < 7) onibus(-70 + cyc / 7 * (GW + 140), 0, t); }
  // luz do poste começando a acender
  if (Math.floor(t * 3) % 9) { octx.globalAlpha = 0.5; px(258, 54, 18, 4, '#ffe9a0'); px(74, 54, 18, 4, '#ffe9a0'); octx.globalAlpha = 1; }

  // amplia cobrindo a tela (corta as sobras do céu/rua), sem suavizar
  const s = Math.max(w / GW, h / GH), dw = GW * s, dh = GH * s;
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#2e2350'; ctx.fillRect(0, 0, w, h);
  const ox = Math.round((w - dw) / 2), oy = Math.round(h - dh);
  ctx.drawImage(off, ox, oy, Math.round(dw), Math.round(dh));
  if (o.depois) o.depois(ctx, s, ox, oy, t);
}

/** Carregamento: o ônibus é a barra de progresso. Entra pela esquerda e para na frente da oficina no 100%. */
let progresso = 0;
export function setProgressoOnibus(p) { progresso = Math.max(0, Math.min(1, p)); }
export const drawRuaCarregando = (ctx, w, h, t) => { const e = 1 - (1 - progresso) ** 2; drawRuaPixel(ctx, w, h, t, { onibus: { x: -70 + e * (ONIBUS_PARADO + 70), porta: 0 } }); };
