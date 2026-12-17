// Personagens em pixel art (corpo inteiro, de frente), desenhados pixel a pixel.
// Grade 44x104: cada célula vira 1 pixel; quem desenha escala com image-rendering: pixelated.
// Estilo: proporção mais real, roupa larga, contorno escuro colorido e 2-3 tons de sombra.

export const PW = 44, PH = 104;
const OY = 3; // folga em cima (coque/chapéu) — tudo é desenhado deslocado

const INK = '#1d1410';
const SKINS = ['#f7d5b5', '#e9b48c', '#cf9065', '#a96a40', '#7b4a2b', '#4d2d1b'];

function hexToRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbToHex(r, g, b) { return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function mix(a, b, t) { const A = hexToRgb(a), Bc = hexToRgb(b); return rgbToHex(A[0] + (Bc[0] - A[0]) * t, A[1] + (Bc[1] - A[1]) * t, A[2] + (Bc[2] - A[2]) * t); }
export function sh(hex, amt) { const [r, g, b] = hexToRgb(hex); const t = amt < 0 ? 0 : 255, p = Math.abs(amt); return rgbToHex(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p); }
function hashStr(s) { let h = 2166136261; for (const c of String(s || '')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

function grid() {
  const g = new Array(PW * PH).fill(null);
  const set = (x, y, c) => { y += OY; if (x >= 0 && x < PW && y >= 0 && y < PH && c) g[y * PW + x] = c; };
  const get = (x, y) => { y += OY; return x >= 0 && x < PW && y >= 0 && y < PH ? g[y * PW + x] : null; };
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };
  // retângulo com luz da esquerda: coluna da esquerda clara, 3 da direita em sombra
  const shaded = (x0, y0, x1, y1, c, dark = 3) => {
    const hi = sh(c, 0.14), s1 = sh(c, -0.16), s2 = sh(c, -0.28);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, x === x0 ? hi : x > x1 - dark ? (x === x1 ? s2 : s1) : c);
  };
  const mir = (x) => PW - 1 - x;
  return { g, set, get, rect, shaded, mir };
}

// ---------- cabelo ----------
function hairBack(G, look, hc) {
  const { set, rect, mir } = G, d = sh(hc, -0.3), l = sh(hc, 0.18);
  switch (look.hair) {
    case 'black': { // black power: bola grande atrás
      for (let y = -2; y <= 20; y++) for (let x = 10; x <= 33; x++) { const dx = (x - 21.5) / 12, dy = (y - 9) / 11.5; if (dx * dx + dy * dy <= 1) set(x, y, (x + y) % 3 === 0 ? d : x < 17 && y < 6 ? l : hc); }
      break;
    }
    case 'cacheado': {
      for (let y = 0; y <= 22; y++) for (let x = 12; x <= 31; x++) { const dx = (x - 21.5) / 10, dy = (y - 10) / 11 + (Math.sin(x * 1.7) * 0.06); if (dx * dx + dy * dy <= 1) set(x, y, (x * 3 + y * 5) % 4 === 0 ? d : (x * 7 + y) % 9 === 0 ? l : hc); }
      break;
    }
    case 'dread': for (let x = 13; x <= 30; x++) { const len = 30 + ((x * 7) % 5); for (let y = 6; y <= len; y++) set(x, y, x % 2 ? hc : d); } break;
    case 'longo': for (let x = 14; x <= 29; x++) { const len = 40 - Math.abs(x - 21.5) * 0.4; for (let y = 7; y <= len; y++) set(x, y, x === 14 || x === 29 ? d : (x + y) % 7 === 0 ? l : hc); } break;
    case 'chanel': rect(14, 7, 29, 27, hc); for (let x = 14; x <= 29; x++) set(x, 27, d); break;
    case 'rabo': for (let y = 9; y <= 30; y++) { const x = 29 + Math.round(Math.sin(y / 5) * 1); set(x, y, hc); set(x + 1, y, d); if (y < 22) set(x + 2, y, d); } break;
    case 'coque': if (look.hat) break; for (let y = 0; y <= 7; y++) for (let x = 18; x <= 25; x++) { const dx = (x - 21.5) / 4, dy = (y - 3.5) / 3.8; if (dx * dx + dy * dy <= 1) set(x, y, x > 22 ? d : (x + y) % 4 === 0 ? sh(hc, 0.18) : hc); } break; // coque grudado na cabeça (some com chapéu)
    case 'trancas': break;
    default: break;
  }
}

function hairFront(G, look, hc, skin) {
  const { set, rect, mir } = G, d = sh(hc, -0.3), l = sh(hc, 0.2);
  const cap = (y0, y1) => { // tampa do topo da cabeça
    for (let y = y0; y <= y1; y++) { const inset = y === y0 ? 2 : y === y0 + 1 ? 1 : 0; for (let x = 15 + inset; x <= 28 - inset; x++) set(x, y, x > 25 ? d : y === y0 + 1 && x > 17 && x < 21 ? l : hc); }
  };
  switch (look.hair) {
    case 'careca': set(18, 9, sh(skin, 0.25)); set(19, 9, sh(skin, 0.25)); set(18, 10, sh(skin, 0.15)); break;
    case 'raspado': for (let y = 8; y <= 10; y++) for (let x = 16; x <= 27; x++) if ((x + y) % 2 || y === 8) set(x, y, y === 8 ? hc : d); for (let y = 11; y <= 14; y++) { if (y % 2) { set(16, y, d); set(27, y, d); } } break;
    case 'curto': cap(6, 10); rect(15, 11, 16, 15, hc); rect(27, 11, 28, 15, d); for (const x of [17, 18, 20, 23, 24, 26]) set(x, 11, x > 24 ? d : hc); break;
    case 'topete': cap(6, 10); for (let y = 2; y <= 6; y++) for (let x = 16 + (6 - y); x <= 24 - Math.max(0, 3 - y); x++) set(x, y, x > 21 ? d : y < 4 ? l : hc); rect(15, 11, 16, 14, hc); rect(27, 11, 28, 14, d); break;
    case 'black': for (let x = 16; x <= 27; x++) { set(x, 9, x > 24 ? d : hc); set(x, 10, (x % 2) ? hc : null); } rect(15, 10, 16, 17, hc); rect(27, 10, 28, 17, d); break;
    case 'dread': cap(5, 10); for (const x of [16, 18, 25, 27]) for (let y = 11; y <= 14 + (x % 3); y++) set(x, y, x > 24 ? d : hc); break;
    case 'cacheado': for (let x = 16; x <= 27; x++) { set(x, 9, hc); set(x, 10, (x % 3) ? hc : d); if (x % 2) set(x, 11, d); } rect(15, 10, 16, 18, hc); rect(27, 10, 28, 18, d); break;
    case 'longo': cap(6, 9); for (let y = 9; y <= 24; y++) { set(15, y, hc); set(16, y, y < 13 ? hc : d); set(28, y, d); set(27, y, y < 13 ? d : null); } set(21, 7, d); set(22, 8, d); break;
    case 'chanel': cap(6, 9); rect(16, 10, 27, 11, hc); for (let x = 16; x <= 27; x++) set(x, 12, x % 2 ? d : hc); rect(14, 10, 16, 26, hc); rect(27, 10, 29, 26, d); break;
    case 'rabo': cap(6, 10); set(15, 11, hc); set(28, 11, d); set(19, 8, l); set(20, 8, l); break;
    case 'trancas': cap(6, 10); set(21, 8, d); set(22, 9, d);
      for (let y = 11; y <= 44; y++) { const w = y % 3 === 0 ? d : hc; set(14, y, w); set(15, y, y % 3 === 1 ? d : hc); set(mir(14), y, w); set(mir(15), y, y % 3 === 1 ? d : hc); }
      set(14, 45, '#c7453b'); set(15, 45, '#c7453b'); set(mir(14), 45, '#c7453b'); set(mir(15), 45, '#c7453b'); break;
    case 'coque': cap(6, 10); set(15, 11, hc); set(28, 11, d); break;
    default: cap(6, 10); break;
  }
}

// ---------- chapéus ----------
function hat(G, id, c) {
  const { set, rect } = G, d = sh(c, -0.3), l = sh(c, 0.25);
  const crown = (y0, y1, col, dark) => { for (let y = y0; y <= y1; y++) { const inset = y === y0 ? 3 : y === y0 + 1 ? 1 : 0; for (let x = 15 + inset; x <= 28 - inset; x++) set(x, y, x > 25 ? dark : col); } };
  switch (id) {
    case 'bone': { // boné de tela: frente clara com emblema, tela da cor
      crown(2, 10, c, d);
      for (let y = 3; y <= 9; y++) for (let x = 17; x <= 26; x++) set(x, y, y === 3 && (x === 17 || x === 26) ? c : x > 24 ? '#ddd5c4' : '#f4efe6');
      rect(19, 5, 24, 6, c); set(20, 7, d); set(23, 7, d); set(21, 4, '#c7453b'); set(22, 4, '#c7453b');
      rect(15, 10, 28, 11, d); for (let x = 16; x <= 27; x++) set(x, 12, null);
      break;
    }
    case 'bone_aba_reta': crown(2, 10, c, d); set(18, 4, l); set(19, 4, l); rect(13, 10, 30, 11, d); rect(13, 10, 30, 10, c); set(26, 10, '#e8c77a'); set(27, 10, '#e8c77a'); break;
    case 'touca': for (let y = 2; y <= 11; y++) { const inset = y === 2 ? 3 : y === 3 ? 1 : 0; for (let x = 15 + inset; x <= 28 - inset; x++) set(x, y, y >= 9 ? ((x % 2) ? d : c) : x > 25 ? d : (x % 3 === 0 ? sh(c, -0.12) : c)); } rect(20, 0, 23, 1, l); set(21, 0, c); break;
    case 'bandana': for (let y = 6; y <= 11; y++) for (let x = 15; x <= 28; x++) set(x, y, (x + y) % 4 === 0 ? '#f4efe6' : x > 25 ? d : c); set(29, 9, c); set(30, 10, d); set(29, 11, c); set(30, 12, d); set(31, 13, c); break;
    case 'lenco': for (let y = 3; y <= 12; y++) { const inset = y === 3 ? 3 : y === 4 ? 1 : 0; for (let x = 14 + inset; x <= 29 - inset; x++) set(x, y, (y % 3 === 0) ? l : x > 26 ? d : c); } rect(19, 0, 24, 2, c); set(19, 0, d); set(24, 0, d); set(21, 1, l); break;
    case 'chapeu_palha': { const st = '#d9b56a', sd = sh(st, -0.25);
      crown(1, 8, st, sd); rect(15, 7, 28, 8, c);
      for (let x = 8; x <= 35; x++) { set(x, 9, x < 12 || x > 31 ? sd : st); set(x, 10, (x % 3) ? sd : st); }
      for (let y = 2; y <= 6; y++) for (let x = 17; x <= 26; x++) if ((x + y) % 3 === 0) set(x, y, sd);
      break; }
    default: break;
  }
}

// ---------- rosto ----------
function face(G, look, mood, skin, hc, blink) {
  const { set, mir } = G;
  const eye = '#1d1410', white = '#f8f3ea', iris = '#5a3a22', brow = sh(hc, -0.3), mina = look.body === 'mina';
  const lip = mina ? '#b04a44' : sh(skin, -0.4), mouth = '#6e2a26', shd = sh(skin, -0.16);
  const happy = mood === 'feliz', angry = mood === 'bravo', think = mood === 'pensando';
  // olhos: 3x2 com pálpebra, branco, íris e pupila (feliz = olhinho fechado sorrindo)
  for (const side of [0, 1]) {
    const X = (x) => (side ? mir(x) : x);
    if (blink) { set(X(17), 18, sh(skin, -0.32)); set(X(18), 18, eye); set(X(19), 18, eye); continue; }
    if (happy) { set(X(17), 18, eye); set(X(18), 17, eye); set(X(19), 18, eye); if (mina) set(X(16), 17, eye); continue; }
    const look2 = think ? 1 : 0; // pensando: olhar de canto
    set(X(17), 17, eye); set(X(18), 17, eye); set(X(19), 17, eye);                  // pálpebra/cílio
    set(X(17), 18, white); set(X(18), 18, white); set(X(19), 18, white);
    set(X(18 + look2), 18, iris); set(X(19 + look2 > 19 ? 19 : 19), 18, eye);       // íris + pupila
    if (!angry) set(X(17), 19, sh(skin, -0.1));                                       // olheira suave
    if (mina) { set(X(16), 17, eye); set(X(16), 16, eye); }                           // cílios
    if (angry) set(X(17), 17, sh(skin, -0.35));
  }
  // sobrancelhas por humor
  const B = angry ? [[17, 15], [18, 15], [19, 16], [24, 16], [25, 15], [26, 15]]
    : think ? [[17, 15], [18, 15], [19, 15], [24, 14], [25, 14], [26, 15]]
    : happy ? [[17, 15], [18, 14], [19, 14], [24, 14], [25, 14], [26, 15]]
    : [[17, 15], [18, 15], [19, 15], [24, 15], [25, 15], [26, 15]];
  for (const [x, y] of B) set(x, y, brow);
  // nariz com luz e sombra
  set(22, 19, sh(skin, 0.08)); set(22, 20, shd); set(22, 21, sh(skin, -0.26)); set(21, 21, shd);
  // bochechas rosadas
  if (happy || mina) { set(17, 21, mix(skin, '#e0607a', 0.35)); set(26, 21, mix(skin, '#e0607a', 0.3)); }
  // boca
  if (happy) { set(19, 22, lip); set(24, 22, lip); for (let x = 20; x <= 23; x++) set(x, 23, mouth); set(21, 23, '#f4efe6'); set(22, 23, '#f4efe6'); set(21, 24, '#c75a5a'); set(22, 24, '#c75a5a'); }
  else if (angry) { for (let x = 20; x <= 23; x++) set(x, 23, mouth); set(19, 24, lip); set(24, 24, lip); }
  else if (think) { set(21, 23, lip); set(22, 23, lip); set(23, 22, lip); }
  else { set(20, 23, lip); set(21, 23, lip); set(22, 23, lip); set(23, 22, lip); }
  // queixo
  set(26, 22, sh(skin, -0.12));
}

// ---------- catálogo do criador ----------
export const ROUPAS = ['macacao', 'macacao_cintura', 'camiseta', 'regata', 'moletom'];
export const ROUPA_NAMES = { macacao: 'Macacão', macacao_cintura: 'Macacão na cintura', camiseta: 'Camiseta larga', regata: 'Regata', moletom: 'Moletom' };
export const ESTAMPAS = ['lisa', 'sol', 'faixa', 'bolinhas', 'numero', 'bandeira', 'listras'];
export const ESTAMPA_NAMES = { lisa: 'Lisa', sol: 'Sol', faixa: 'Faixa', bolinhas: 'Bolinhas', numero: 'Camisa 10', bandeira: 'Bandeira', listras: 'Listrada' };
export const CALCAS = ['larga', 'reta', 'bermuda'];
export const CALCA_NAMES = { larga: 'Larga', reta: 'Reta', bermuda: 'Bermuda' };
export const TENIS = ['tenis_branco', 'tenis_preto', 'bota', 'chinelo'];
export const TENIS_NAMES = { tenis_branco: 'Tênis branco', tenis_preto: 'Tênis preto', bota: 'Bota', chinelo: 'Chinelo' };
export const BARBAS = [null, 'bigode', 'cavanhaque', 'barba_curta', 'barba_cheia'];
export const BARBA_NAMES = { null: 'Nada', bigode: 'Bigode', cavanhaque: 'Cavanhaque', barba_curta: 'Barba rala', barba_cheia: 'Barba cheia' };
export const ACESSORIOS = ['corrente', 'oculos', 'brinco', 'relogio', 'pano', 'lapis', 'tatuagem', 'curativo'];
export const ACESSORIO_NAMES = { corrente: 'Correntinha', oculos: 'Óculos escuro', brinco: 'Brinco', relogio: 'Relógio', pano: 'Pano no ombro', lapis: 'Lápis na orelha', tatuagem: 'Tatuagem', curativo: 'Curativo' };
export const SHIRT_COLORS = ['#f4efe6', '#e8d9a8', '#1d1410', '#4a4a4a', '#c7453b', '#009c3b', '#ffdf00', '#002776', '#2ec4d6', '#ff7aa8', '#d9622b', '#8fd3c1', '#7b4bd1'];
export const PANTS_COLORS = ['#232838', '#3d5a80', '#6b7fa8', '#1d1410', '#5b4a3a', '#8a7a5a', '#c9b48a', '#3a5a3a', '#e8e2d4'];

const lum = (hex) => { const [r, g, b] = hexToRgb(hex); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };

// ---------- corpo ----------
function body(G, look, skin, civil) {
  const { set, get, rect, shaded, mir } = G;
  const mina = look.body === 'mina';
  const n = mina ? 1 : 0; // ombros um pouco mais estreitos
  const skSh = sh(skin, -0.18), skDk = sh(skin, -0.3);
  let roupa = look.roupa || (civil ? 'camiseta' : 'macacao');
  if (civil && roupa.startsWith('macacao')) roupa = 'camiseta';
  const outfit = look.outfit || '#009c3b';
  const top = roupa === 'macacao' ? outfit : (look.shirt || (roupa === 'macacao_cintura' ? '#f4efe6' : outfit));
  const isMac = roupa === 'macacao' || roupa === 'macacao_cintura';
  const bot = isMac ? outfit : (look.pants || '#232838');
  const calca = look.calca || 'larga';
  const sleeveEnd = roupa === 'regata' || roupa === 'macacao_cintura' ? 29 : roupa === 'camiseta' ? 41 : roupa === 'moletom' ? 60 : 46;

  // capuz do moletom atrás do pescoço
  if (roupa === 'moletom') { rect(15, 26, 28, 30, sh(top, -0.22)); rect(17, 27, 26, 28, sh(top, -0.35)); }
  // pescoço
  rect(19, 26, 24, 29, skin); rect(23, 26, 24, 29, skSh); rect(19, 26, 24, 26, skDk);

  // braços (pele) abaixo da manga, e mãos
  const off = (y) => -Math.min(3, Math.max(0, Math.floor((y - Math.max(sleeveEnd, 34)) / 6))); // braço abrindo um pouco pra fora
  const pose = look._pose || 'idle', EL = 45; // cotovelo
  const posedL = pose === 'bracos' || pose === 'cintura', posedR = posedL || pose === 'celular';
  for (let y = sleeveEnd + 1; y <= 61; y++) { const o = off(y);
    if (!(posedL && y > EL)) { set(8 + n + o, y, sh(skin, 0.06)); set(9 + n + o, y, skin); set(10 + n + o, y, skSh); }
    if (!(posedR && y > EL)) { set(mir(8 + n + o), y, skSh); set(mir(9 + n + o), y, skin); set(mir(10 + n + o), y, skin); }
    if (y === 47 || y === 48) { if (!posedL) set(10 + n + o, y, skDk); if (!posedR) set(mir(10 + n + o), y, skDk); } } // dobra do cotovelo
  const oh = off(62);
  for (const sd of [0, 1]) { if ((sd === 0 && posedL) || (sd === 1 && posedR)) continue; const X = (x) => (sd ? mir(x) : x), sx = 7 + n + oh;
    for (let y = 62; y <= 66; y++) for (let x = sx; x <= sx + 3; x++) { if (y === 66 && x === sx) continue; set(X(x), y, x === sx + 3 ? skSh : y === 66 ? skSh : skin); }
    set(X(sx + 3), 62, skin); set(X(sx + 3), 63, skin); set(X(sx + 4), 63, skSh); // polegar
    set(X(sx + 1), 64, skDk); set(X(sx + 2), 65, skDk); } // dedos
  if (sleeveEnd < 31) { rect(9 + n, 29, 11 + n, 31, skin); rect(mir(11 + n), 29, mir(9 + n), 31, skSh); }

  // tronco
  const tx0 = sleeveEnd < 31 ? 12 + n : 11 + n, tx1 = sleeveEnd < 31 ? 31 - n : 32 - n;
  shaded(tx0, 30, tx1, 59, top, 4);
  for (let x = 13 + n; x <= 30 - n; x++) set(x, 29, top);
  if (sleeveEnd < 31) { // regata: alças e cava
    for (let y = 29; y <= 34; y++) { set(12 + n, y, null); set(31 - n, y, null); }
    for (let x = 17; x <= 26; x++) set(x, 29, skin); for (let x = 18; x <= 25; x++) set(x, 30, x > 23 ? skSh : skin); for (let x = 19; x <= 24; x++) set(x, 31, skSh);
  } else {
    for (let y = 30; y <= sleeveEnd; y++) { const w = y < 32 ? 2 : 3; for (let i = 0; i <= w; i++) { set(10 + n - i, y, i === w ? sh(top, 0.1) : top); set(mir(10 + n - i), y, sh(top, -0.2)); } }
    for (let x = 7 + n; x <= 10 + n; x++) { set(x, sleeveEnd, sh(top, -0.2)); set(mir(x), sleeveEnd, sh(top, -0.3)); }
    if (roupa === 'moletom') for (let x = 7 + n; x <= 10 + n; x++) { set(x, sleeveEnd - 1, sh(top, -0.25)); set(mir(x), sleeveEnd - 1, sh(top, -0.35)); }
    for (let x = 19; x <= 24; x++) set(x, 29, sh(top, -0.25)); set(18, 29, sh(top, -0.12)); set(25, 29, sh(top, -0.12));
  }
  // dobras do tecido
  for (let i = 0; i < 6; i++) { set(14 + n + (i >> 1), 44 + i, sh(top, -0.12)); set(28 - n - (i >> 2), 50 + i, sh(top, -0.24)); }

  // estampa (camiseta, regata, moletom)
  if (!isMac || roupa === 'macacao_cintura') {
    const pal = lum(top) > 0.55 ? ['#c7453b', '#002776', '#009c3b', '#1d1410'] : ['#f4efe6', '#ffdf00', '#2ec4d6', '#ff7aa8'];
    const pc = look.printColor || pal[hashStr(top) % pal.length], p2 = sh(pc, lum(pc) > 0.5 ? -0.2 : 0.25);
    const e = look.estampa || 'lisa';
    if (e === 'sol') { for (let y = 34; y <= 41; y++) for (let x = 18; x <= 25; x++) { const dx = x - 21.5, dy = y - 37.5; const r = dx * dx + dy * dy; if (r <= 7) set(x, y, pc); else if (r <= 13 && (x + y) % 2) set(x, y, p2); } }
    else if (e === 'faixa') { for (let x = tx0 + 1; x <= tx1 - 1; x++) { set(x, 37, pc); set(x, 38, pc); if (x % 2) set(x, 39, p2); } }
    else if (e === 'bolinhas') { for (let y = 32; y <= 56; y += 4) for (let x = tx0 + 2 + (y % 8 ? 2 : 0); x <= tx1 - 2; x += 4) set(x, y, pc); }
    else if (e === 'numero') { // "10" desenhado à mão
      for (let y = 35; y <= 41; y++) { set(18, y, pc); set(19, y, pc); set(22, y, pc); set(25, y, pc); }
      for (let x = 22; x <= 25; x++) { set(x, 35, pc); set(x, 41, pc); } set(17, 36, pc);
    }
    else if (e === 'bandeira') { rect(17, 34, 26, 41, '#009c3b'); for (let y = 35; y <= 40; y++) { const w = 3 - Math.abs(y - 37.5) + 0.5; for (let x = Math.ceil(21.5 - w * 1.4); x <= Math.floor(21.5 + w * 1.4); x++) set(x, y, '#ffdf00'); } rect(20, 36, 23, 39, '#002776'); set(20, 36, '#ffdf00'); set(23, 39, '#ffdf00'); set(21, 38, '#f4efe6'); }
    else if (e === 'listras') { for (let y = 31; y <= 58; y += 3) for (let x = tx0; x <= tx1; x++) set(x, y, x > tx1 - 3 ? sh(pc, -0.2) : pc); }
  }
  if (roupa === 'moletom') { // bolso canguru, cordinhas, barra
    for (let x = 15; x <= 28; x++) { set(x, 48, sh(top, -0.28)); for (let y = 49; y <= 54; y++) set(x, y, sh(top, x > 25 ? -0.2 : -0.08)); }
    for (let y = 31; y <= 36; y++) { set(19, y, '#f4efe6'); set(24, y, '#e8e2d4'); }
    for (let x = tx0; x <= tx1; x++) { set(x, 58, sh(top, -0.25)); set(x, 59, sh(top, -0.3)); }
  }
  if (roupa === 'macacao') { // zíper, etiqueta com nome, bolso, cinto do mesmo tecido
    for (let y = 31; y <= 59; y++) set(21, y, sh(top, -0.3));
    rect(13 + n, 34, 18, 37, '#f4efe6'); for (const x of [14, 15, 17]) set(x, 35, '#c7453b'); set(16, 36, '#c7453b'); rect(18, 34, 18, 37, '#d8d0c0');
    rect(24, 35, 29 - n, 39, sh(top, -0.1)); for (let x = 24; x <= 29 - n; x++) set(x, 35, sh(top, -0.28));
    rect(12 + n, 59, 31 - n, 60, sh(top, -0.32)); set(21, 59, '#c9b27a'); set(22, 59, '#c9b27a');
  } else if (roupa === 'macacao_cintura') { // parte de cima amarrada na cintura
    rect(11 + n, 57, 32 - n, 61, outfit); for (let x = 11 + n; x <= 32 - n; x++) { set(x, 57, sh(outfit, -0.3)); if (x > 28 - n) for (let y = 58; y <= 61; y++) set(x, y, sh(outfit, -0.2)); }
    rect(19, 58, 24, 61, sh(outfit, -0.15)); rect(20, 59, 23, 60, sh(outfit, -0.3));
    for (let y = 62; y <= 72; y++) { set(18 - (y > 67 ? 1 : 0), y, sh(outfit, -0.1)); set(19 - (y > 67 ? 1 : 0), y, outfit); set(24 + (y > 67 ? 1 : 0), y, outfit); set(25 + (y > 67 ? 1 : 0), y, sh(outfit, -0.25)); }
  } else { // cinto
    rect(12 + n, 60, 31 - n, 61, '#1d1410'); set(21, 60, '#c9b27a'); set(22, 60, '#c9b27a'); set(21, 61, '#8a7448'); for (const x of [15, 27]) set(x, 60, '#3a2e28');
    if (roupa !== 'moletom') rect(12 + n, 58, 17, 60, sh(top, -0.06)); // camiseta caindo de um lado
  }

  // calça
  const y0 = 62, yEnd = calca === 'bermuda' ? 75 : 92;
  for (let y = y0; y <= yEnd; y++) {
    const flare = calca === 'larga' && y > 78 ? 1 : 0, inset = calca === 'reta' ? 1 : 0;
    for (let x = 12 + n - flare + inset; x <= 31 - n + flare - inset; x++) {
      if (y >= 68 && (x === 21 || x === 22)) continue; // vão entre as pernas
      const leftLeg = x <= 21;
      const xr = leftLeg ? 20 : 31 - n + flare - inset, xl = leftLeg ? 12 + n - flare + inset : 23;
      set(x, y, x === xl ? sh(bot, 0.1) : x >= xr - 1 ? sh(bot, -0.22) : bot);
    }
  }
  const pf = sh(bot, -0.18), pl = sh(bot, 0.12);
  for (const [x, y] of [[15, 72], [16, 73], [15, 80], [16, 81], [17, 82], [26, 74], [27, 75], [26, 84], [27, 85], [28, 86], [14, 88], [29, 89]]) if (y <= yEnd) set(x, y, pf);
  for (const [x, y] of [[14, 70], [14, 71], [25, 70], [25, 71]]) set(x, y, pl);
  if (roupa === 'macacao') { rect(14, 64, 18, 66, sh(bot, -0.08)); rect(25, 64, 29 - n, 66, sh(bot, -0.08)); }
  if (calca === 'bermuda') {
    for (let x = 12 + n; x <= 31 - n; x++) if (x !== 21 && x !== 22) set(x, 75, sh(bot, -0.3));
    for (let y = 76; y <= 92; y++) { for (let x = 14; x <= 19; x++) set(x, y, x === 19 ? skSh : skin); for (let x = 24; x <= 29; x++) set(x, y, x >= 28 ? skSh : skin); }
    set(16, 82, skSh); set(26, 82, skDk); // joelho
  } else {
    for (let x = 11 + n; x <= 32 - n; x++) if (x !== 21 && x !== 22 && get(x, 91)) set(x, 92, sh(bot, -0.3));
  }

  // calçado
  const t = look.tenis || (civil ? 'tenis_branco' : 'bota');
  if (t === 'chinelo') {
    for (let y = 93; y <= 95; y++) { for (let x = 12; x <= 19; x++) set(x, y, x === 19 ? skSh : skin); for (let x = 24; x <= 31; x++) set(x, y, x >= 30 ? skSh : skin); }
    for (let x = 11; x <= 20; x++) set(x, 96, '#009c3b'); for (let x = 23; x <= 32; x++) set(x, 96, '#009c3b');
    for (const [x, y] of [[16, 93], [15, 94], [17, 94], [27, 93], [26, 94], [28, 94]]) set(x, y, '#ffdf00');
  } else {
    const shoe = t === 'tenis_branco' ? '#ece6d8' : t === 'tenis_preto' ? '#2a2a2e' : '#7a4a24';
    const top0 = t === 'bota' ? 89 : 93, so = t === 'tenis_preto' ? '#e8e2d4' : sh(shoe, -0.35), sl = sh(shoe, 0.2);
    rect(10, top0, 20, 96, shoe); rect(23, top0, 33, 96, shoe);
    for (let x = 10; x <= 20; x++) set(x, 96, so); for (let x = 23; x <= 33; x++) set(x, 96, so);
    set(10, top0, null); set(33, top0, null); set(12, top0 + 1, sl); set(13, top0 + 1, sl); set(26, top0 + 1, sl); set(27, top0 + 1, sl);
    if (t === 'tenis_branco') { const ac = look.hatColor && look.hatColor !== '#f4efe6' ? look.hatColor : '#002776'; for (const x of [15, 16, 17]) set(x, 94, ac); for (const x of [28, 29, 30]) set(x, 94, ac); }
    if (t === 'bota') { for (let x = 10; x <= 20; x++) set(x, 91, sh(shoe, -0.2)); for (let x = 23; x <= 33; x++) set(x, 91, sh(shoe, -0.2)); }
  }
  // poses (o cliente parado vai trocando): braços cruzados, mão na cintura, mexendo no celular
  if (pose !== 'idle') {
    const fa = sleeveEnd >= 55 ? top : skin, faSh = sh(fa, -0.2);
    const thick = (x0, y0, x1, y1, c, c2) => { const st = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= st; i++) { const x = Math.round(x0 + (x1 - x0) * i / st), y = Math.round(y0 + (y1 - y0) * i / st); set(x, y, c); set(x, y + 1, c); set(x, y + 2, c2); } };
    const hand = (x0, y0, w = 3, h = 3) => { rect(x0, y0, x0 + w - 1, y0 + h - 1, skin); set(x0 + w - 1, y0 + h - 1, skSh); };
    const eL = 9 + n + off(EL), eR = mir(9 + n + off(EL));
    if (pose === 'bracos') {
      thick(eL, EL - 1, 29 - n, EL + 2, fa, faSh); hand(29 - n, EL + 1);
      thick(eR, EL, 14 + n, EL + 3, sh(fa, -0.06), sh(faSh, -0.06)); hand(12 + n, EL + 2);
    } else if (pose === 'cintura') {
      thick(eL, EL, 12 + n, 56, fa, faSh); hand(11 + n, 56, 3, 3);
      thick(eR, EL, mir(12 + n), 56, fa, faSh); hand(mir(12 + n) - 2, 56, 3, 3);
    } else if (pose === 'celular') {
      thick(eR, EL, 27, 41, fa, faSh); hand(25, 39, 3, 3);
      rect(24, 33, 26, 39, '#1d1410'); rect(25, 34, 25, 37, '#8fd3ff'); // celular
    }
  }
  return { roupa, sleeveEnd, n, off, pose };
}

// ---------- barba e acessórios ----------
function barba(G, look, hc) {
  const { set } = G, b = look.barba; if (!b) return;
  const d = sh(hc, -0.2);
  if (b === 'bigode' || b === 'cavanhaque' || b === 'barba_cheia') for (let x = 19; x <= 24; x++) set(x, 22, x === 19 || x === 24 ? d : hc);
  if (b === 'cavanhaque') { for (let x = 20; x <= 23; x++) { set(x, 24, hc); set(x, 25, d); } }
  if (b === 'barba_curta') for (let y = 20; y <= 25; y++) for (let x = 16; x <= 27; x++) if (((x + y) % 2) && (y > 22 || x < 18 || x > 25) && G.get(x, y)) set(x, y, sh(hc, 0.15));
  if (b === 'barba_cheia') { for (let y = 19; y <= 26; y++) for (let x = 15; x <= 28; x++) { if (!G.get(x, y) && y < 25) continue; if (y === 23 && x >= 20 && x <= 23) continue; if (y < 22 && x > 17 && x < 26) continue; set(x, y, x > 25 ? d : (x + y) % 5 === 0 ? sh(hc, 0.15) : hc); } }
}

function acessorios(G, look, info, skin) {
  const { set, mir } = G, acc = look.acess || [], n = info.n;
  const gold = '#e3c15a', goldD = '#a88a2e';
  if (acc.includes('corrente')) { for (const [x, y] of [[18, 30], [19, 31], [20, 32], [23, 32], [24, 31], [25, 30]]) set(x, y, gold); set(21, 33, gold); set(22, 33, goldD); set(21, 34, goldD); }
  if (acc.includes('relogio') && (info.pose || 'idle') === 'idle') { const o = info.off(58); for (let x = 8 + n + o; x <= 10 + n + o; x++) { set(x, 58, '#2a2a2e'); set(x, 59, '#2a2a2e'); } set(9 + n + o, 58, gold); }
  if (acc.includes('tatuagem') && info.sleeveEnd < 48 && (info.pose || 'idle') === 'idle') { const ink = '#2d4a63'; for (const [x, y] of [[9, 50], [10, 51], [9, 52], [10, 53], [9, 54], [8, 52]]) set(mir(x + n + info.off(y)), y, ink); }
  if (acc.includes('pano')) { for (let y = 28; y <= 38; y++) for (let x = 30; x <= 34; x++) if (y < 31 || x > 31 + (y > 34 ? 1 : 0)) set(x - n, y, (x + y) % 2 ? '#c7453b' : '#a83a31'); }
  if (acc.includes('curativo')) { set(24, 20, '#e9c9a0'); set(25, 20, '#e9c9a0'); set(26, 20, '#d9b588'); set(25, 19, '#d9b588'); }
  if (acc.includes('brinco')) { set(15, 21, gold); set(28, 21, goldD); }
}
function acessoriosFrente(G, look) {
  const { set } = G, acc = look.acess || [];
  if (acc.includes('oculos')) { for (let x = 16; x <= 27; x++) set(x, 17, '#1d1410'); for (let x = 16; x <= 20; x++) set(x, 18, x === 17 ? '#5a6a7a' : '#1d1410'); for (let x = 23; x <= 27; x++) set(x, 18, x === 24 ? '#5a6a7a' : '#1d1410'); set(21, 17, '#1d1410'); set(22, 17, '#1d1410'); }
  if (acc.includes('lapis')) { set(27, 13, '#e3b43a'); set(28, 13, '#e3b43a'); set(29, 13, '#e3b43a'); set(30, 13, '#e88a9a'); set(26, 13, '#3a2e28'); }
}

function head(G, skin) {
  const { set, rect } = G;
  const s1 = sh(skin, -0.14), s2 = sh(skin, -0.26);
  for (let y = 8; y <= 25; y++) {
    const inset = y === 8 ? 2 : y === 9 ? 1 : y === 24 ? 1 : y === 25 ? 3 : 0;
    for (let x = 16 + inset; x <= 27 - inset; x++) set(x, y, x >= 26 - (y > 22 ? 1 : 0) ? s1 : x === 16 + inset && y > 10 && y < 22 ? sh(skin, 0.06) : skin);
  }
  for (let x = 18; x <= 25; x++) set(x, 25, s1);
  // orelhas
  rect(15, 15, 15, 20, skin); set(15, 17, s1); rect(28, 15, 28, 20, s1); set(28, 17, s2);
  // sombra da testa
  for (let x = 17; x <= 26; x++) set(x, 11, sh(skin, -0.08));
}

/** Contorno: célula vazia encostada no boneco vira a cor do vizinho bem escura. */
function outline(G) {
  const { g } = G, out = g.slice();
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    if (g[y * PW + x]) continue;
    const nb = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].map(([a, b]) => (a >= 0 && a < PW && b >= 0 && b < PH ? g[b * PW + a] : null)).find(Boolean);
    if (nb) out[y * PW + x] = sh(nb, -0.62);
  }
  G.g = out;
}

const cache = new Map();
/**
 * Desenha o personagem num canvas PW x PH (1 célula = 1 pixel).
 * look: { body, skin, hair, hairColor, outfit, hat, hatColor, shirt?, pants?, name }
 */
export function pixelSprite(look, { mood = 'neutro', civil = false, blink = false, pose = 'idle' } = {}) {
  if (pose !== 'idle') look = { ...look, _pose: pose };
  const key = JSON.stringify([look, mood, civil, blink]);
  if (cache.has(key)) return cache.get(key);
  const skin = typeof look.skin === 'number' ? SKINS[look.skin % SKINS.length] : (look.skin || SKINS[2]);
  const hc = look.hairColor || '#2a1810';
  const G = grid();
  hairBack(G, look, hc);
  const info = body(G, look, skin, civil);
  head(G, skin);
  face(G, look, mood, skin, hc, blink);
  barba(G, look, hc);
  acessorios(G, look, info, skin);
  hairFront(G, look, hc, skin);
  acessoriosFrente(G, look);
  if (look.hat) hat(G, look.hat, look.hatColor || '#ffdf00');
  outline(G);
  const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
  const ctx = cv.getContext('2d'); const img = ctx.createImageData(PW, PH);
  G.g.forEach((c, i) => { if (!c) return; const [r, gg, b] = hexToRgb(c); img.data.set([r, gg, b, 255], i * 4); });
  ctx.putImageData(img, 0, 0);
  if (cache.size > 300) cache.clear();
  cache.set(key, cv);
  return cv;
}

/** Recorte do rosto (cabeça + ombros) para retratos. */
export const FACE_BOX = [4, 0, 36, 36]; // x, y, w, h dentro do sprite
