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
    case 'dread': for (let x = 13; x <= 30; x++) { if (x % 3 === 2) continue; const len = 31 + ((x * 7) % 5); for (let y = 6; y <= len; y++) set(x, y, (y + x) % 4 === 0 ? l : x % 3 === 1 ? d : hc); } break;
    case 'longo': for (let x = 14; x <= 29; x++) { const len = 40 - Math.abs(x - 21.5) * 0.4; for (let y = 7; y <= len; y++) set(x, y, x === 14 || x === 29 ? d : (x + y) % 7 === 0 ? l : hc); } break;
    case 'chanel': rect(14, 7, 29, 27, hc); for (let x = 14; x <= 29; x++) set(x, 27, d); break;
    case 'rabo': for (let y = 9; y <= 30; y++) { const x = 29 + Math.round(Math.sin(y / 5) * 1); set(x, y, hc); set(x + 1, y, d); if (y < 22) set(x + 2, y, d); } break;
    case 'coque': if (look.hat) break; for (let y = 0; y <= 7; y++) for (let x = 18; x <= 25; x++) { const dx = (x - 21.5) / 4, dy = (y - 3.5) / 3.8; if (dx * dx + dy * dy <= 1) set(x, y, x > 22 ? d : (x + y) % 4 === 0 ? sh(hc, 0.18) : hc); } break; // coque grudado na cabeça (some com chapéu)
    case 'trancas': break;
    case 'franja': for (let x = 14; x <= 29; x++) { const len = 38 - Math.abs(x - 21.5) * 0.3; for (let y = 7; y <= len; y++) set(x, y, x === 14 || x === 29 ? d : (x + y) % 7 === 0 ? l : hc); } break;
    case 'ondulado': for (let y = 7; y <= 42; y++) { const o = Math.round(Math.sin(y / 2.6)); for (let x = 13 + o; x <= 30 + o; x++) { if (y > 37 && (x < 15 + o || x > 28 + o)) continue; set(x, y, x === 13 + o || x === 30 + o ? d : (x + y * 2) % 7 === 0 ? l : (y % 5 === 0 && x % 3 === 0) ? d : hc); } } break;
    case 'cacheado_longo': for (let y = -1; y <= 38; y++) for (let x = 9; x <= 34; x++) { const dx = (x - 21.5) / (11.5 + Math.sin(y * 1.3) * 0.6), dy = (y - 17) / 21; if (dx * dx + dy * dy <= 1) set(x, y, (x * 3 + y * 5) % 4 === 0 ? d : (x * 7 + y) % 9 === 0 ? l : hc); } break;
    case 'maria_chiquinha': for (const cx of [12, 31]) for (let y = 9; y <= 30; y++) { const ry = (y - 19) / 11, half = 3.4 * Math.sqrt(Math.max(0, 1 - ry * ry)); for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) set(x, y, x > cx + half - 1.2 ? d : (x + y) % 4 === 0 ? l : hc); } break;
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
    case 'black': cap(6, 10); for (let x = 16; x <= 27; x++) if ((x * 5) % 3) set(x, 11, x > 24 ? d : hc); rect(15, 10, 16, 16, hc); rect(27, 10, 28, 16, d); set(15, 17, hc); set(28, 17, d); break;
    case 'dread': cap(5, 10); for (const x of [15, 16, 27, 28]) for (let y = 11; y <= 26; y++) set(x, y, (y + x) % 4 === 0 ? l : x === 16 || x === 27 ? d : hc); for (const x of [18, 20, 23, 25]) { set(x, 11, x > 22 ? d : hc); set(x, 12, d); } break;
    case 'cacheado': cap(6, 10); for (let x = 16; x <= 27; x++) { if (x % 3) set(x, 11, x > 24 ? d : hc); if (x % 3 === 1) set(x, 12, d); } rect(15, 10, 16, 18, hc); rect(27, 10, 28, 18, d); break;
    case 'longo': cap(6, 9); for (let y = 9; y <= 24; y++) { set(15, y, hc); set(16, y, y < 13 ? hc : d); set(28, y, d); set(27, y, y < 13 ? d : null); } set(21, 7, d); set(22, 8, d); break;
    case 'chanel': cap(6, 9); rect(16, 10, 27, 11, hc); for (let x = 16; x <= 27; x++) set(x, 12, x % 2 ? d : hc); rect(14, 10, 16, 26, hc); rect(27, 10, 29, 26, d); break;
    case 'rabo': cap(6, 10); set(15, 11, hc); set(28, 11, d); set(19, 8, l); set(20, 8, l); break;
    case 'trancas': cap(6, 10); set(21, 8, d); set(22, 9, d);
      for (let y = 11; y <= 44; y++) { const w = y % 3 === 0 ? d : hc; set(14, y, w); set(15, y, y % 3 === 1 ? d : hc); set(mir(14), y, w); set(mir(15), y, y % 3 === 1 ? d : hc); }
      set(14, 45, '#c7453b'); set(15, 45, '#c7453b'); set(mir(14), 45, '#c7453b'); set(mir(15), 45, '#c7453b'); break;
    case 'coque': cap(6, 10); set(15, 11, hc); set(28, 11, d); break;
    case 'franja': cap(6, 10); for (let x = 16; x <= 27; x++) { set(x, 11, x > 25 ? d : hc); if (x % 2 === 0) set(x, 12, d); }
      for (let y = 11; y <= 24; y++) { set(15, y, hc); set(16, y, y < 14 ? hc : d); set(28, y, d); set(27, y, y < 14 ? d : null); } break;
    case 'ondulado': cap(6, 10); set(20, 8, d); set(21, 9, d); for (let y = 10; y <= 27; y++) { const o = Math.round(Math.sin(y / 2.6)); set(15 + o, y, hc); set(16 + o, y, y < 14 ? hc : d); set(28 + o, y, d); if (y < 14) set(27 + o, y, d); } break;
    case 'cacheado_longo': for (let x = 16; x <= 27; x++) { set(x, 9, hc); set(x, 10, (x % 3) ? hc : d); if (x % 2) set(x, 11, d); } cap(6, 9);
      for (let y = 10; y <= 30; y++) { set(14, y, (y % 3) ? hc : d); set(15, y, hc); set(16, y, y % 4 === 0 ? d : y < 16 ? hc : null); set(27, y, y % 4 === 0 ? d : y < 16 ? d : null); set(28, y, d); set(29, y, (y % 3) ? d : hc); } break;
    case 'maria_chiquinha': cap(6, 10); for (let y = 6; y <= 9; y++) set(21, y, d); set(15, 11, hc); set(28, 11, d);
      for (const x of [14, 15, 28, 29]) { set(x, 10, '#c7453b'); set(x, 11, '#a83a31'); } break;
    case 'pixie': cap(6, 10); for (let i = 0; i <= 7; i++) { set(16 + i, 11, i > 5 ? d : hc); if (i < 3) set(16 + i, 12, d); } rect(15, 11, 16, 15, hc); rect(27, 11, 28, 14, d); break;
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

      rect(15, 10, 28, 11, d); for (let x = 16; x <= 27; x++) set(x, 12, null);
      break;
    }
    case 'veu': { const w = '#f8f4ec', w2 = '#e4dccd'; // véu de noiva: tiara + tule caindo pelos lados
      for (let x = 15; x <= 28; x++) { set(x, 7, x > 26 ? w2 : w); set(x, 8, (x % 3) ? '#e3c15a' : '#fff6c8'); }
      for (let y = 8; y <= 50; y++) { const o = Math.floor((y - 8) / 9); for (let x = 12 - o; x <= 15; x++) if ((x + y) % 3 && G.get(x, y) !== '#1d1410') set(x, y, (x + y) % 2 ? w : w2); for (let x = 28; x <= 31 + o; x++) if ((x + y) % 3) set(x, y, (x + y) % 2 ? w2 : '#d6cdbd'); }
      break; }
    case 'tiara': for (let x = 16; x <= 27; x++) { set(x, 8, x > 25 ? d : c); set(x, 9, x > 25 ? d : x % 3 ? c : l); } set(15, 10, d); set(28, 10, d); break;
    case 'bone_tras': crown(2, 10, c, d); rect(19, 8, 24, 10, sh(c, -0.45)); rect(19, 8, 24, 8, '#c9c3b5'); rect(25, 1, 31, 2, d); rect(25, 1, 30, 1, c); break;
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
  const eye = '#1d1410', white = '#f3ece0', iris = '#4a2c18', brow = sh(hc, -0.35), mina = look.body === 'mina';
  const shd = sh(skin, -0.16), s2 = sh(skin, -0.28);
  const happy = mood === 'feliz', angry = mood === 'bravo', think = mood === 'pensando';
  for (const side of [0, 1]) {
    const X = (x) => (side ? mir(x) : x);
    if (blink) { set(X(17), 18, s2); set(X(18), 18, eye); set(X(19), 18, eye); continue; }
    if (happy) { set(X(17), 18, eye); set(X(18), 17, eye); set(X(19), 17, eye); set(X(20), 18, eye); if (mina) set(X(16), 17, eye); continue; }
    const k = think ? 1 : 0;
    for (const x of [17, 18, 19, 20]) set(X(x), 17, x === 17 ? sh(eye, 0.15) : eye);   // pálpebra pesada
    set(X(17), 18, white); set(X(18 + k), 18, iris); set(X(19 + k), 18, eye); set(X(20), 18, k ? eye : white);
    set(X(18), 19, shd); set(X(19), 19, shd);                                            // olheira
    if (mina) { set(X(16), 17, eye); set(X(16), 16, eye); }
    if (angry) { set(X(17), 17, s2); }
  }
  // sobrancelhas: 4 pixels retos e simétricos, o humor só inclina
  const BR = angry ? [14, 14, 15, 16] : happy ? [15, 14, 14, 15] : [15, 15, 15, 15]; // de fora pra dentro
  [16, 17, 18, 19].forEach((x, i) => { set(x, BR[i], brow); set(mir(x), think && i < 2 ? BR[i] - 1 : BR[i], brow); });
  for (const x of [16, 19]) { set(x, BR[x === 16 ? 0 : 3] + 1, mix(skin, brow, 0.35)); set(mir(x), (think && x === 16 ? BR[0] - 1 : BR[x === 16 ? 0 : 3]) + 1, mix(skin, brow, 0.35)); } // sombrinha embaixo, sem engrossar
  // nariz
  set(21, 19, sh(skin, 0.06)); set(21, 20, shd); set(21, 21, s2); set(22, 21, shd); set(20, 21, shd);
  // bochecha / blush
  if (happy || mina) { set(17, 21, mix(skin, '#d8607a', 0.3)); set(26, 21, mix(skin, '#d8607a', 0.25)); }
  // boca
  const lip = mina ? '#a84a44' : sh(skin, -0.38), lip2 = mina ? '#c86a60' : sh(skin, -0.14);
  if (happy) { set(19, 22, lip); set(24, 22, lip); for (let x = 20; x <= 23; x++) set(x, 23, lip); set(21, 24, lip2); set(22, 24, lip2); } // sorriso de boca fechada, cantinhos pra cima
  else if (angry) { for (let x = 20; x <= 23; x++) set(x, 23, lip); set(19, 24, lip); set(24, 24, lip); }
  else if (think) { set(21, 23, lip); set(22, 23, lip); set(23, 22, lip); }
  else { for (let x = 20; x <= 23; x++) set(x, 23, lip); set(21, 24, lip2); set(22, 24, lip2); }
}

// ---------- catálogo do criador ----------
export const ROUPAS = ['macacao', 'macacao_cintura', 'camiseta', 'regata', 'blusa', 'moletom', 'time', 'agasalho', 'florida', 'botao', 'cropped', 'vestido'];
export const ROUPA_NAMES = { macacao: 'Macacão', macacao_cintura: 'Macacão na cintura', camiseta: 'Camiseta larga', regata: 'Regata', moletom: 'Moletom', time: 'Camisa de time', agasalho: 'Agasalho', florida: 'Camisa florida', botao: 'Camisa de botão', cropped: 'Cropped', blusa: 'Blusinha', vestido: 'Vestido' };
export const ESTAMPAS = ['lisa', 'sol', 'faixa', 'bolinhas', 'numero', 'bandeira', 'listras'];
export const ESTAMPA_NAMES = { lisa: 'Lisa', sol: 'Sol', faixa: 'Faixa', bolinhas: 'Bolinhas', numero: 'Camisa 10', bandeira: 'Bandeira', listras: 'Listrada' };
export const CALCAS = ['larga', 'reta', 'cargo', 'jogger', 'bermuda', 'tactel', 'short_jeans', 'saia', 'saia_longa'];
export const CALCA_NAMES = { larga: 'Larga', reta: 'Reta', cargo: 'Cargo', bermuda: 'Bermuda', tactel: 'Bermuda tactel', jogger: 'Calça de moletom', short_jeans: 'Short jeans', saia: 'Saia', saia_longa: 'Saia longa' };
export const TENIS = ['tenis_branco', 'tenis_preto', 'bota', 'chinelo', 'slide', 'sandalia', 'sapatilha', 'salto', 'sapato'];
export const TENIS_NAMES = { tenis_branco: 'Tênis branco', tenis_preto: 'Tênis preto', bota: 'Bota', chinelo: 'Chinelo', slide: 'Chinelo slide', sandalia: 'Sandália', sapatilha: 'Sapatilha', salto: 'Salto', sapato: 'Sapato social' };
export const BARBAS = [null, 'bigode', 'cavanhaque', 'barba_curta', 'barba_cheia'];
export const BARBA_NAMES = { null: 'Nada', bigode: 'Bigode', cavanhaque: 'Cavanhaque', barba_curta: 'Barba rala', barba_cheia: 'Barba cheia' };
export const ACESSORIOS = ['corrente', 'perolas', 'oculos', 'lupa', 'maquiagem', 'nariz', 'brinco', 'relogio', 'pano', 'lapis', 'tatuagem', 'curativo'];
export const ACESSORIO_NAMES = { corrente: 'Correntinha', perolas: 'Colar de pérolas', lupa: 'Óculos espelhado', maquiagem: 'Maquiagem', nariz: 'Nariz de palhaço', oculos: 'Óculos escuro', brinco: 'Brinco', relogio: 'Relógio', pano: 'Pano no ombro', lapis: 'Lápis na orelha', tatuagem: 'Tatuagem', curativo: 'Curativo' };
export const SHIRT_COLORS = ['#f4efe6', '#e8d9a8', '#1d1410', '#4a4a4a', '#c7453b', '#009c3b', '#ffdf00', '#002776', '#2ec4d6', '#ff7aa8', '#d9622b', '#8fd3c1', '#7b4bd1'];
export const PANTS_COLORS = ['#232838', '#3d5a80', '#6b7fa8', '#1d1410', '#5b4a3a', '#8a7a5a', '#c9b48a', '#3a5a3a', '#e8e2d4'];

const lum = (hex) => { const [r, g, b] = hexToRgb(hex); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };

// ---------- corpo ----------
export const BUILDS = ['magro', 'medio', 'gordinho', 'forte'];
export const BUILD_NAMES = { magro: 'Magrinho', medio: 'Médio', gordinho: 'Gordinho', forte: 'Fortão' };
// x da borda esquerda (o lado direito espelha): ombro, cintura (barriga), quadril; largura do braço
const BUILD = { magro: { sh: 13, wa: 14, hp: 13, arm: 2 }, medio: { sh: 12, wa: 13, hp: 12, arm: 3 }, gordinho: { sh: 11, wa: 8, hp: 10, arm: 4, fat: 1 }, forte: { sh: 9, wa: 12, hp: 12, arm: 4 } };
export function buildOf(look) { const b = { ...(BUILD[look.build] || BUILD.medio) }; if (look.body === 'mina') { b.sh += 1; if (!b.fat) b.wa += 1; } return b; }

function body(G, look, skin, civil) {
  const { set, get, rect, mir } = G;
  const mina = look.body === 'mina', B = buildOf(look), n = mina ? 1 : 0;
  const skSh = sh(skin, -0.18), skDk = sh(skin, -0.3), skHi = sh(skin, 0.08);
  let roupa = look.roupa || (civil ? 'camiseta' : 'macacao');
  if (civil && roupa.startsWith('macacao')) roupa = 'camiseta';
  const outfit = look.outfit || '#009c3b';
  const top = roupa === 'macacao' ? outfit : (look.shirt || (roupa === 'macacao_cintura' ? '#f4efe6' : outfit));
  const isMac = roupa === 'macacao' || roupa === 'macacao_cintura';
  const dress = roupa === 'vestido', fitted = dress || roupa === 'blusa'; // vestido e blusinha: justos no corpo
  const bot = dress ? top : isMac ? outfit : (look.pants || '#232838');
  const calca = dress ? (look.calca === 'saia_longa' ? 'saia_longa' : 'saia') : (look.calca || 'larga');
  const tank = roupa === 'regata' || roupa === 'macacao_cintura';
  const longS = roupa === 'moletom' || roupa === 'agasalho'; const sE = tank ? 29 : longS ? 59 : fitted ? 36 : roupa === 'macacao' ? 45 : 43; // fim da manga
  const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
  const Lx = (y) => B.fat ? Math.round(y <= 31 ? B.sh : lerp(B.sh, B.hp, (y - 31) / 29) - (B.hp - B.wa + 1) * Math.sin(Math.PI * Math.min(1, (y - 31) / 30) ** 0.75)) : Math.round(y <= 31 ? B.sh : y <= 50 ? lerp(B.sh, B.wa, (y - 31) / 19) : lerp(B.wa, B.hp, (y - 50) / 10));
  const teeL = (y) => { if (tank) return y <= 30 ? Lx(31) + 1 : Lx(y); if (y <= 29) return B.sh + 3; if (y === 30) return B.sh + 1; return fitted ? Lx(y) : Math.min(B.sh, Lx(y)) - 1; };
  const aw = B.arm, ax = (tank ? Lx(40) : teeL(40)) - aw;
  const AX = []; { let m = 99; for (let y = 0; y <= 70; y++) { m = Math.min(m, (tank ? Lx(Math.max(y, 33)) : teeL(Math.max(y, 33))) - aw); AX[y] = B.fat ? m : ax; } }
  const axAt = (y) => AX[Math.min(70, Math.max(0, y))];
  const row = (y, l, r, c, dk = 4) => { for (let x = l; x <= r; x++) set(x, y, x === l ? sh(c, 0.12) : x === r ? sh(c, -0.3) : x > r - dk ? sh(c, -0.15) : c); };
  const pose = look._pose || 'idle', EL = 46;
  const posedL = pose === 'bracos' || pose === 'cintura', posedR = posedL || pose === 'celular';
  const akimbo = pose === 'cintura' && sE < 55, cut = akimbo ? sE + 1 : EL; // mão na cintura: o braço todo dobra (cotovelo pra fora)

  if (roupa === 'moletom') { rect(15, 26, 28, 30, sh(top, -0.22)); rect(17, 27, 26, 28, sh(top, -0.35)); }
  // pescoço
  const nk = B.fat ? 1 : 0;
  rect(19 - nk, 25, 24 + nk, 30, skin); rect(23 + nk, 25, 24 + nk, 30, skSh); for (let x = 19 - nk; x <= 24 + nk; x++) set(x, 26, skDk);

  // braços (pele) — pendurados retos
  const armTop = tank ? 30 : sE + 1;
  for (let y = armTop; y <= 60; y++) for (let i = 0; i < aw; i++) {
    const c = i === 0 ? skHi : i === aw - 1 ? skSh : skin;
    if (!(posedL && y > cut)) set(axAt(y) + i, y, y === 48 && i === aw - 1 ? skDk : c);
    if (!(posedR && y > cut)) set(mir(axAt(y) + i), y, i === 0 ? skDk : i === aw - 1 ? skin : skSh);
  }

  // calçado (antes da calça: a barra cai por cima)
  const flareAt = (y) => calca === 'larga' ? Math.max(0, Math.min(3, Math.floor((y - 66) / 8))) : calca === 'cargo' ? Math.max(0, Math.min(2, Math.floor((y - 66) / 10))) : 0;
  const legL = (y) => B.hp - 1 - flareAt(y) + (calca === 'reta' ? 1 : 0) + (calca === 'jogger' ? (y >= 84 ? 1 : 0) + (y >= 87 ? 1 : 0) : 0) - (calca === 'saia' ? Math.floor((y - 61) / 4) : 0) - (calca === 'saia_longa' ? Math.floor((y - 61) / 7) : 0);
  const t = look.tenis || (civil ? 'tenis_branco' : 'bota');
  const s0 = Math.min(B.hp - 1 - flareAt(91) + (calca === 'reta' ? 1 : 0), 12) - 1; // tamanho do pé pelo corpo (saia/short não mudam o pé)
  const feet = () => { for (let y = 92; y <= 95; y++) { for (let x = s0 + 2; x <= 19; x++) set(x, y, x === 19 ? skSh : skin); for (let x = 24; x <= mir(s0 + 2); x++) set(x, y, x >= mir(s0 + 2) - 1 ? skSh : skin); } for (const sx of [s0 + 2, 24]) for (let k = 0; k < 4; k++) set(sx + 1 + k, 95, skDk); };
  if (t === 'slide') { // chinelo slide: tira larga e sola grossa
    feet(); for (const side of [0, 1]) { const X = (x) => (side ? mir(x) : x), a = side ? '#cfc8b8' : '#f0ebe0';
      for (let x = s0 + 1; x <= 20; x++) { set(X(x), 92, a); set(X(x), 93, x === s0 + 1 ? sh(a, -0.15) : a); set(X(x), 96, sh(a, -0.12)); } }
  } else if (t === 'sandalia') { // sandália de borracha preta com tiras
    feet(); for (const side of [0, 1]) { const X = (x) => (side ? mir(x) : x);
      for (let x = s0 + 1; x <= 20; x++) set(X(x), 96, '#1d1410');
      for (let x = s0 + 2; x <= 19; x++) { set(X(x), 92, side ? '#2a2a2e' : '#3a3a40'); if ((x - s0) % 3 === 0) { set(X(x), 93, '#2a2a2e'); set(X(x), 94, '#2a2a2e'); } } }
  } else if (t === 'sapatilha' || t === 'salto') { // sapato fechado cobrindo o pé; só o tornozelo aparece
    const sc = t === 'salto' ? '#b0262b' : '#1d1410';
    for (const side of [0, 1]) { const X = (x) => (side ? mir(x) : x), c1 = side ? sh(sc, -0.15) : sc, hi = sh(sc, 0.25), dk = sh(sc, -0.4);
      if (t === 'sapatilha') {
        for (let x = s0 + 3; x <= 19; x++) set(X(x), 93, x === s0 + 3 || x === 19 ? c1 : dk); // boca da sapatilha
        for (let y = 94; y <= 95; y++) for (let x = s0 + 2; x <= 20; x++) set(X(x), y, x === s0 + 2 && !side ? hi : c1);
        for (let x = s0 + 2; x <= 20; x++) set(X(x), 96, sh(sc, -0.5));
      } else {
        for (let x = s0 + 3; x <= 19; x++) set(X(x), 93, c1); set(X(s0 + 6), 93, dk);
        for (let y = 94; y <= 95; y++) for (let x = s0 + 1; x <= 19; x++) set(X(x), y, x === s0 + 1 && !side ? hi : c1);
        for (let x = s0 + 1; x <= s0 + 5; x++) set(X(x), 96, dk); // sola da ponta
        set(X(19), 96, dk); set(X(18), 96, dk); // saltinho
      }
    }
  } else if (t === 'chinelo') {
    for (let y = 92; y <= 95; y++) { for (let x = s0 + 2; x <= 19; x++) set(x, y, x === 19 ? skSh : skin); for (let x = 24; x <= mir(s0 + 2); x++) set(x, y, x >= mir(s0 + 2) - 1 ? skSh : skin); }
    for (const sx of [s0 + 2, 24]) for (let k = 0; k < 4; k++) set(sx + 1 + k, 95, skDk);
    for (let x = s0 + 1; x <= 20; x++) set(x, 96, '#009c3b'); for (let x = 23; x <= mir(s0 + 1); x++) set(x, 96, '#007a2e');
    for (const [x, y] of [[16, 93], [15, 94], [17, 94], [27, 93], [26, 94], [28, 94]]) set(x, y, '#ffdf00');
  } else {
    const shoe = t === 'tenis_branco' ? '#ece6d8' : t === 'tenis_preto' ? '#26262b' : t === 'sapato' ? '#241a16' : '#6e4222';
    const so = t === 'tenis_branco' ? '#c9c1b0' : t === 'tenis_preto' ? '#f0ebe0' : t === 'sapato' ? '#120c0a' : '#3a2414';
    for (const side of [0, 1]) { const X = (x) => (side ? mir(x) : x);
      for (let y = 90; y <= 96; y++) for (let x = s0 + (y < 93 ? 2 : 0); x <= 20; x++) {
        let c = y === 96 || (t === 'tenis_preto' && y === 95) ? so : x === s0 + (y < 93 ? 2 : 0) ? sh(shoe, 0.15) : x >= 19 ? sh(shoe, -0.18) : shoe;
        if (side) c = y >= 95 ? sh(so, -0.05) : sh(c, -0.1);
        if (y === 93 && (x === s0 || x === s0 + 1)) continue;
        set(X(x), y, c);
      }
      set(X(s0), 96, null);
      if (t === 'tenis_branco') { const ac = look.hatColor && look.hatColor !== '#f4efe6' ? look.hatColor : '#1d1410'; for (let x = s0 + 3; x <= s0 + 6; x++) set(X(x), 94, ac); }
      if (t === 'tenis_preto') { for (let x = s0 + 2; x <= s0 + 7; x++) set(X(x), 94, '#f0ebe0'); set(X(s0 + 1), 94, '#f0ebe0'); }
    }
  }

  // calça
  const SHORT = { bermuda: 74, tactel: 74, short_jeans: 70, saia: 76, saia_longa: 88 }, yEnd = SHORT[calca] || 91;
  for (let y = 61; y <= yEnd; y++) {
    const l = legL(y), r = mir(l), gap = y >= 69 && calca !== 'saia' && calca !== 'saia_longa';
    for (let x = l; x <= r; x++) {
      if (gap && (x === 21 || x === 22)) continue;
      const left = x <= 21;
      let c = left ? (x === l ? sh(bot, 0.12) : x >= 19 && gap ? sh(bot, -0.16) : bot) : (x >= r - 2 ? sh(bot, -0.2) : x === 23 && gap ? sh(bot, -0.24) : sh(bot, -0.05));
      if (x === r) c = sh(bot, -0.32);
      set(x, y, c);
    }
  }
  const pf = sh(bot, -0.22), pl = sh(bot, 0.12);
  const crease = (pts) => pts.forEach(([x, y]) => { if (y <= yEnd && get(x, y)) set(x, y, pf); });
  crease([[21, 63], [21, 64], [21, 65], [21, 66], [21, 67], [22, 66]]);                       // costura/braguilha
  crease([[B.hp + 3, 72], [B.hp + 3, 73], [B.hp + 4, 74], [B.hp + 4, 75], [17, 80], [17, 81], [18, 82], [26, 76], [26, 77], [27, 78], [27, 79], [mir(B.hp) - 4, 83], [mir(B.hp) - 4, 84]]);
  [[B.hp + 1, 70], [B.hp + 1, 71], [25, 71], [25, 72]].forEach(([x, y]) => { if (get(x, y)) set(x, y, pl); });
  if (calca === 'jogger') for (let y = 88; y <= 91; y++) for (let x = legL(y); x <= mir(legL(y)); x++) { if (get(x, y)) set(x, y, (x + y) % 2 ? sh(bot, -0.12) : sh(bot, -0.26)); }
  if (yEnd === 91 && calca !== 'jogger') { // barra amontoada em cima do tênis
    for (const y of [85, 88]) for (let x = legL(y); x <= mir(legL(y)); x++) if (get(x, y) && (x + y) % 4 !== 0) set(x, y, x > 21 ? sh(bot, -0.28) : pf);
    for (const y of [86, 89]) for (let x = legL(y) + 1; x <= mir(legL(y)) - 1; x++) if (get(x, y) && (x * 3 + y) % 5 === 0) set(x, y, pl);
    for (let x = legL(91); x <= mir(legL(91)); x++) if (get(x, 91)) set(x, 91, sh(bot, -0.34));
  }
  if (calca === 'cargo') for (const X of [(x) => x, mir]) { const px = legL(75); for (let y = 74; y <= 80; y++) for (let x = px; x <= px + 3; x++) set(X(x), y, y === 74 ? sh(bot, -0.3) : x === px + 3 || y === 80 ? sh(bot, -0.22) : sh(bot, -0.08)); }
  if (yEnd < 91) {
    for (let x = legL(yEnd); x <= mir(legL(yEnd)); x++) if (get(x, yEnd)) set(x, yEnd, calca === 'short_jeans' && x % 2 ? sh(bot, 0.35) : sh(bot, -0.32));
    if (calca === 'saia' || calca === 'saia_longa') for (let y = 63; y < yEnd; y++) for (let x = legL(y) + 3; x < mir(legL(y)) - 1; x += 4) set(x, y, x > 21 ? sh(bot, -0.3) : sh(bot, -0.18));
    if (calca === 'tactel') for (let y = 62; y <= 73; y++) { set(legL(y), y, '#f4efe6'); set(mir(legL(y)), y, '#e8e2d4'); }
    const lw = B.fat ? 6 : B.arm + 3;
    for (let y = yEnd + 1; y <= (['chinelo', 'slide', 'sandalia'].includes(t) ? 91 : ['sapatilha', 'salto'].includes(t) ? 92 : 89); y++) { for (let x = 19 - lw + 1; x <= 19; x++) set(x, y, x === 19 ? skSh : x === 19 - lw + 1 ? skHi : skin); for (let x = 24; x <= 24 + lw - 1; x++) set(x, y, x >= 24 + lw - 2 ? skDk : skSh); }
    if (yEnd < 82) { set(17, 82, skSh); set(26, 82, skDk); } // joelho só com a perna de fora
  }

  // cinto
  const bl = legL(61);
  if (dress) rect(bl, 61, mir(bl), 61, sh(top, -0.28)); // costura da cintura do vestido
  else if (!isMac) { rect(bl, 61, mir(bl), 62, '#1d1410'); for (let x = bl + 2; x <= mir(bl) - 2; x += 3) set(x, 61, '#b9b2a2'); rect(20, 61, 23, 62, '#c9c3b5'); set(21, 62, '#1d1410'); set(22, 62, '#1d1410'); }

  // tronco (camiseta larga cai reto do ombro)
  for (let y = 29; y <= 60; y++) row(y, teeL(y), mir(teeL(y)), top, 4);
  if (tank) { // regata: cava e decote
    for (let x = 17; x <= 26; x++) set(x, 29, skin); for (let x = 18; x <= 25; x++) set(x, 30, x > 23 ? skSh : skin); for (let x = 19; x <= 24; x++) set(x, 31, skSh);
    for (let y = 29; y <= 34; y++) { set(teeL(y), y, null); set(mir(teeL(y)), y, null); set(teeL(y) + 1, y, y < 31 ? null : get(teeL(y) + 1, y)); set(mir(teeL(y) + 1), y, y < 31 ? null : get(mir(teeL(y) + 1), y)); }
    for (let y = 30; y <= 36; y++) for (let x = axAt(y) + Math.max(0, 3 - (y - 30)); x < teeL(y) + 2; x++) { set(x, y, x === axAt(y) ? skHi : skin); set(mir(x), y, skSh); } // ombro redondo (sem ombreira)
  } else {
    // gola
    for (let x = 18; x <= 25; x++) set(x, 29, x === 18 || x === 25 ? sh(top, -0.12) : skin);
    for (let x = 19; x <= 24; x++) set(x, 30, sh(top, -0.28)); set(18, 30, sh(top, -0.2)); set(25, 30, sh(top, -0.2));
    if (fitted) { // decote redondo
      for (let x = 17; x <= 26; x++) set(x, 29, skin); for (let x = 18; x <= 25; x++) set(x, 30, x > 23 ? skSh : skin); for (let x = 19; x <= 24; x++) set(x, 31, x > 22 ? skSh : skin);
      set(18, 31, sh(top, -0.25)); set(25, 31, sh(top, -0.35)); for (let x = 19; x <= 24; x++) set(x, 32, sh(top, x > 21 ? -0.32 : -0.2));
    }
    // mangas caídas: começam no meio do ombro e abrem um pouco
    for (let y = 30; y <= sE; y++) {
      const so = y === 30 ? axAt(y) + 2 : y === 31 ? axAt(y) : axAt(y) - 1 - (y >= 37 && sE < 50 && !B.fat ? 1 : 0);
      for (let x = so; x < teeL(y); x++) { set(x, y, x === so ? sh(top, 0.12) : y === sE ? sh(top, -0.2) : top); set(mir(x), y, x === so ? sh(top, -0.35) : y === sE ? sh(top, -0.38) : sh(top, -0.18)); }
      if (y >= 34) { set(teeL(y), y, sh(top, -0.16)); set(mir(teeL(y)), y, sh(top, -0.36)); } // dobra da axila
    }
    if (longS) for (const y of [57, 58]) for (let x = ax - 1; x < teeL(y); x++) { set(x, y, sh(top, -0.24)); set(mir(x), y, sh(top, -0.38)); }
  }
  // dobras do tecido e barra
  for (let i = 0; i < 6; i++) { set(teeL(44) + 3 + (i >> 1), 44 + i, sh(top, -0.12)); set(mir(teeL(50)) - 3 - (i >> 2), 50 + i, sh(top, -0.24)); }
  if (B.fat) { // barriga: luz em cima à esquerda, sombra embaixo em curva
    for (let x = teeL(56); x <= mir(teeL(56)); x++) { const d = Math.abs(x - 21.5); const y = 58 - Math.round(d * d / 40); set(x, y, sh(top, x > 21 ? -0.3 : -0.2)); for (let yy = y + 1; yy <= 59; yy++) set(x, yy, sh(top, x > 21 ? -0.24 : -0.12)); }
  }
  for (let x = teeL(60); x <= mir(teeL(60)); x++) set(x, 60, sh(top, -0.2));
  const tx0 = teeL(40), tx1 = mir(tx0);

  // estampa
  if ((!isMac || roupa === 'macacao_cintura') && !['time', 'agasalho', 'florida', 'botao'].includes(roupa)) {
    const pal = lum(top) > 0.55 ? ['#c7453b', '#002776', '#009c3b', '#1d1410'] : ['#f4efe6', '#ffdf00', '#2ec4d6', '#ff7aa8'];
    const pc = look.printColor || pal[hashStr(top) % pal.length], p2 = sh(pc, lum(pc) > 0.5 ? -0.2 : 0.25);
    const e = look.estampa || 'lisa';
    if (e === 'sol') { for (let y = 34; y <= 41; y++) for (let x = 18; x <= 25; x++) { const dx = x - 21.5, dy = y - 37.5; const r = dx * dx + dy * dy; if (r <= 7) set(x, y, pc); else if (r <= 13 && (x + y) % 2) set(x, y, p2); } }
    else if (e === 'faixa') { for (let x = tx0 + 1; x <= tx1 - 1; x++) { set(x, 37, pc); set(x, 38, pc); if (x % 2) set(x, 39, p2); } }
    else if (e === 'bolinhas') { for (let y = 33; y <= 57; y += 4) for (let x = tx0 + 2 + (y % 8 ? 2 : 0); x <= tx1 - 2; x += 4) set(x, y, pc); }
    else if (e === 'numero') { for (let y = 35; y <= 41; y++) { set(18, y, pc); set(19, y, pc); set(22, y, pc); set(25, y, pc); } for (let x = 22; x <= 25; x++) { set(x, 35, pc); set(x, 41, pc); } set(17, 36, pc); }
    else if (e === 'bandeira') { rect(17, 34, 26, 41, '#009c3b'); for (let y = 35; y <= 40; y++) { const w = 3 - Math.abs(y - 37.5) + 0.5; for (let x = Math.ceil(21.5 - w * 1.4); x <= Math.floor(21.5 + w * 1.4); x++) set(x, y, '#ffdf00'); } rect(20, 36, 23, 39, '#002776'); set(20, 36, '#ffdf00'); set(23, 39, '#ffdf00'); set(21, 38, '#f4efe6'); }
    else if (e === 'listras') { for (let y = 32; y <= 58; y += 3) for (let x = tx0; x <= tx1; x++) set(x, y, x > tx1 - 3 ? sh(pc, -0.2) : pc); }
  }
  if (roupa === 'moletom') {
    for (let x = 15; x <= 28; x++) { set(x, 48, sh(top, -0.28)); for (let y = 49; y <= 54; y++) set(x, y, sh(top, x > 25 ? -0.2 : -0.08)); }
    for (let y = 31; y <= 36; y++) { set(19, y, '#f4efe6'); set(24, y, '#e8e2d4'); }
    for (let x = tx0; x <= tx1; x++) { set(x, 58, sh(top, -0.25)); set(x, 59, sh(top, -0.3)); }
  }
  if (roupa === 'macacao') {
    for (let y = 31; y <= 60; y++) set(21, y, sh(top, -0.3));
    rect(tx0 + 3, 34, tx0 + 7, 37, '#f4efe6'); set(tx0 + 4, 35, '#c7453b'); set(tx0 + 5, 35, '#c7453b'); set(tx0 + 6, 36, '#c7453b');
    rect(24, 35, tx1 - 3, 39, sh(top, -0.1)); for (let x = 24; x <= tx1 - 3; x++) set(x, 35, sh(top, -0.28));
    rect(legL(60), 60, mir(legL(60)), 61, sh(top, -0.32)); set(21, 60, '#c9b27a'); set(22, 60, '#c9b27a');
    rect(legL(64) + 2, 64, legL(64) + 6, 66, sh(bot, -0.08)); rect(mir(legL(64) + 6), 64, mir(legL(64) + 2), 66, sh(bot, -0.14));
  } else if (roupa === 'macacao_cintura') {
    const l = legL(57) - 1; rect(l, 57, mir(l), 61, outfit);
    for (let x = l; x <= mir(l); x++) { set(x, 57, sh(outfit, -0.3)); if (x > mir(l) - 3) for (let y = 58; y <= 61; y++) set(x, y, sh(outfit, -0.2)); }
    rect(19, 58, 24, 61, sh(outfit, -0.15)); rect(20, 59, 23, 60, sh(outfit, -0.3));
    for (let y = 62; y <= 72; y++) { set(18 - (y > 67 ? 1 : 0), y, sh(outfit, -0.1)); set(19 - (y > 67 ? 1 : 0), y, outfit); set(24 + (y > 67 ? 1 : 0), y, outfit); set(25 + (y > 67 ? 1 : 0), y, sh(outfit, -0.25)); }
  }

  // roupas brasileiras (sem nome nem marca)
  const trim = look.printColor || (lum(top) > 0.55 ? '#002776' : '#f4efe6');
  const soAt = (y) => axAt(y) - 1 - (y >= 37 && sE < 50 && !B.fat ? 1 : 0);
  const fab = (x, y) => (x >= teeL(y) && x <= mir(teeL(y))) || (y <= sE && y >= 31 && (x >= soAt(y) && x <= mir(soAt(y))));
  if (roupa === 'time') { // camisa de time: gola V, faixa do lado, punho e escudinho liso
    { const tr = (x, y) => set(x, y, x > 21 ? sh(trim, -0.22) : trim), sk = (x, y) => set(x, y, x > 22 ? skSh : skin); // gola V
      for (let x = 19; x <= 24; x++) sk(x, 29); for (const x of [17, 18, 25, 26]) tr(x, 29);
      for (let x = 20; x <= 23; x++) sk(x, 30); for (const x of [18, 19, 24, 25]) tr(x, 30);
      sk(21, 31); sk(22, 31); for (const x of [19, 20, 23, 24]) tr(x, 31);
      for (const x of [20, 21, 22, 23]) tr(x, 32); tr(21, 33); tr(22, 33); }
    for (let y = 33; y <= 59; y++) { set(teeL(y) + 1, y, trim); set(mir(teeL(y) + 1), y, sh(trim, -0.25)); }
    for (let x = soAt(sE); x < teeL(sE); x++) { set(x, sE, trim); set(mir(x), sE, sh(trim, -0.25)); }
    rect(25, 34, 27, 36, trim); set(26, 37, trim); set(27, 35, sh(trim, -0.2)); set(27, 36, sh(trim, -0.2)); set(25, 34, sh(trim, 0.2));
  }
  if (roupa === 'agasalho') { // agasalho aberto, camiseta branca por baixo, 2 faixas na manga
    for (let y = 29; y <= 60; y++) for (let x = 19; x <= 24; x++) set(x, y, y === 29 ? skin : y === 30 ? (x === 19 || x === 24 ? '#f4efe6' : '#ddd5c4') : x >= 23 ? '#ddd5c4' : '#f4efe6');
    for (let y = 30; y <= 59; y++) { set(18, y, sh(top, -0.35)); set(25, y, sh(top, -0.42)); }
    for (let y = 27; y <= 31; y++) { set(17, y, top); set(18, y, sh(top, 0.1)); set(25, y, sh(top, -0.15)); set(26, y, sh(top, -0.3)); }
    const st = look.printColor || (lum(top) > 0.55 ? '#1d1410' : '#f4efe6');
    for (let y = 31; y <= 56; y++) for (const k of aw >= 3 ? [1, 3] : [1]) { set(soAt(y) + k, y, st); set(mir(soAt(y) + k), y, sh(st, -0.2)); }
    for (let x = teeL(59); x <= mir(teeL(59)); x++) if (x < 19 || x > 24) set(x, 59, sh(top, -0.3));
  }
  if (roupa === 'florida') { // camisa florida de botão aberta, regata branca por baixo
    const fl = look.printColor || (lum(top) > 0.55 ? '#c7453b' : '#ffdf00'), mid = fl === '#ffdf00' ? '#c7453b' : '#ffdf00', lf = '#2f7a3a';
    for (let y = 32; y <= 58; y += 5) for (let x = soAt(40) + 1 + ((y / 5) % 2 ? 2 : 0); x <= mir(soAt(40)); x += 5) {
      if (!fab(x, y)) continue;
      for (const [dx, dy, c] of [[0, 0, mid], [-1, 0, fl], [1, 0, fl], [0, -1, fl], [0, 1, fl], [1, 1, lf]]) if (fab(x + dx, y + dy)) set(x + dx, y + dy, x + dx > 21 ? sh(c, -0.15) : c);
    }
    for (let y = 31; y <= 60; y++) for (let x = 20; x <= 23; x++) set(x, y, x === 23 ? '#ddd5c4' : '#f4efe6');
    for (let y = 29; y <= 60; y++) { set(19, y, sh(top, -0.3)); set(24, y, sh(top, -0.38)); }
    for (const [x, y] of [[17, 29], [18, 29], [18, 30], [19, 30], [19, 31]]) { set(x, y, sh(top, 0.2)); set(mir(x), y, sh(top, -0.05)); }
    for (let x = 20; x <= 23; x++) { set(x, 29, skin); set(x, 30, x === 23 ? skSh : skin); }
  }
  if (roupa === 'botao') { // camisa de botão de oficina: gola, botões e dois bolsos
    for (const [x, y] of [[17, 29], [18, 29], [19, 29], [18, 30], [19, 30], [20, 30], [20, 31]]) { set(x, y, sh(top, 0.2)); set(mir(x), y, sh(top, 0.02)); }
    set(21, 29, skin); set(22, 29, skin); set(21, 30, skSh); set(22, 30, skSh);
    for (let y = 32; y <= 60; y++) set(21, y, sh(top, -0.25));
    for (const y of [34, 39, 44, 49, 54]) set(22, y, '#f4efe6');
    const px = teeL(36) + 2;
    for (let y = 35; y <= 39; y++) for (let x = px; x <= px + 3; x++) { set(x, y, y === 35 ? sh(top, -0.28) : sh(top, -0.06)); set(mir(x), y, y === 35 ? sh(top, -0.4) : sh(top, -0.22)); }
  }
  if (roupa === 'cropped') { // blusinha curta: barriga de fora
    for (let y = 51; y <= 60; y++) for (let x = teeL(y); x <= mir(teeL(y)); x++) set(x, y, null);
    for (let x = teeL(50); x <= mir(teeL(50)); x++) set(x, 50, sh(top, x > 21 ? -0.36 : -0.22));
    for (let y = 51; y <= 60; y++) row(y, Lx(y), mir(Lx(y)), skin, 4);
    set(21, 56, skDk); set(21, 57, skSh);
  }

  // mãos
  const hw = Math.max(3, aw + 1);
  for (const side of [0, 1]) { if ((side === 0 && posedL) || (side === 1 && posedR)) continue;
    const X = (x) => (side ? mir(x) : x), hx = axAt(60) - (hw - aw > 1 ? 1 : 0);
    for (let y = 61; y <= 66; y++) for (let x = hx; x < hx + hw; x++) { if (y === 66 && (x === hx || x === hx + hw - 1)) continue; set(X(x), y, side ? (x === hx ? skDk : skSh) : x === hx + hw - 1 ? skSh : x === hx ? skHi : skin); }
    set(X(hx + hw), 62, side ? skDk : skSh); set(X(hx + hw), 63, side ? skDk : skSh); // polegar
    for (let x = hx + 1; x < hx + hw - 1; x += 1) set(X(x), 65, skDk);
  }

  const armAt = {}; const along = (x0, y0, x1, y1, t) => ({ x: Math.round(x0 + (x1 - x0) * t), y: Math.round(y0 + (y1 - y0) * t) });
  // poses: antebraço da grossura do braço, com a cor da manga quando é manga comprida
  if (pose !== 'idle') {
    const longArm = sE >= 55, fa = longArm ? top : skin, w = aw;
    const brush = (x, y, k, c, edge) => { const o = k >> 1; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) set(x + a - o, y + b - o, edge || (b === 0 ? sh(c, 0.1) : b === k - 1 ? sh(c, -0.22) : c)); };
    const limb = (x0, y0, x1, y1) => { const st = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      for (const pass of [0, 1]) for (let i = 0; i <= st; i++) { const x = Math.round(x0 + (x1 - x0) * i / st), y = Math.round(y0 + (y1 - y0) * i / st); pass ? brush(x, y, w, fa) : brush(x, y, w + 2, null, sh(fa, -0.38)); } };
    const hand = (x, y) => { const k = w + 1, o = k >> 1; for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) set(x + a - o, y + b - o, a === k - 1 || b === k - 1 ? skSh : skin);
      if (longArm) for (let a = 0; a < k; a++) set(x + a - o, y - o - 1, sh(top, -0.28)); };
    const eL = axAt(EL) + (aw >> 1), eR = mir(eL);
    if (pose === 'bracos') { // braços cruzados na frente do peito (em cima da barriga no gordinho)
      // em X: cada antebraço sobe do cotovelo até a dobra do outro braço, a mão some embaixo do braço
      const yA = EL + (B.fat ? -1 : 1), top = yA - 4 - (B.fat ? 1 : 0);
      limb(eR, yA, eL + w + 1, top); hand(eL + w, top);          // o de baixo (vai pra esquerda)
      limb(eL, yA, eR - w - 1, top + 1); hand(eR - w, top + 1);  // o de cima (vai pra direita)
      armAt.wrist = along(eL, yA, eR - w - 1, top + 1, .8); armAt.tat = along(eR, yA, eL + w + 1, top, .25);
    } else if (pose === 'cintura') { // mão na cintura, cotovelo pra fora
      for (const side of [0, 1]) { const X = (x) => (side ? mir(x) : x), mid = axAt(EL) + (aw >> 1), ex = akimbo ? mid - 3 : mid - 1;
        if (akimbo) limb(X(mid), sE + 1, X(ex), EL);
        limb(X(ex), EL, X(teeL(57) + 1), 57); hand(X(teeL(57) + 1), 57);
        if (side) armAt.tat = along(X(ex), EL, X(teeL(57) + 1), 57, .35); else armAt.wrist = along(X(ex), EL, X(teeL(57) + 1), 57, .8); }
    } else if (pose === 'celular') { // segura o celular na frente do peito
      limb(eR, EL, 26, 42); hand(26, 41); armAt.tat = along(eR, EL, 26, 42, .3);
      rect(24, 34, 27, 40, '#1d1410'); rect(25, 35, 26, 38, '#8fd3ff'); set(25, 35, '#d4f0ff');
    }
  }
  return { armAt, roupa, sleeveEnd: sE, n, ax: axAt(58), aw, teeL, pose, fat: !!B.fat };
}

// ---------- barba e acessórios ----------
function barba(G, look, hc) {
  const { set, get } = G, b = look.barba; if (!b) return;
  const d = sh(hc, -0.22), l = sh(hc, 0.2);
  const onFace = (x, y) => !!get(x, y);
  const bigode = () => { for (let x = 19; x <= 24; x++) set(x, 22, x > 22 ? d : hc); set(18, 23, hc); set(25, 23, d); set(20, 22, l); };
  if (b === 'bigode') bigode();
  if (b === 'cavanhaque') { bigode(); set(19, 24, hc); set(24, 24, d); for (let x = 20; x <= 23; x++) set(x, 25, x > 22 ? d : hc); set(21, 26, hc); set(22, 26, d); }
  if (b === 'barba_curta') { // barba rala: sombra suave no queixo, buço e costeleta
    for (let y = 18; y <= 25; y++) for (let x = 14; x <= 29; x++) {
      if (!onFace(x, y)) continue;
      const side = x <= 17 || x >= 26, jaw = y >= 23, lip = y === 22 && x >= 20 && x <= 23;
      if (!(side && y >= 19) && !jaw && !lip) continue;
      if (y === 23 && x >= 20 && x <= 23) continue; if (y === 24 && x >= 21 && x <= 22) continue;
      if (x < 15 || x > 28) continue;
      set(x, y, mix(get(x, y), hc, (x + y) % 3 ? 0.42 : 0.55));
    }
  }
  if (b === 'barba_cheia') { // barba cheia: costeleta grossa descendo até o queixo, boca à mostra
    for (let y = 18; y <= 26; y++) for (let x = 14; x <= 29; x++) {
      const face = onFace(x, y);
      if (y <= 25 && !face) continue; if (y === 26 && (x < 18 || x > 25)) continue;
      const side = y >= 21 ? x <= 17 || x >= 26 : x <= 16 || x >= 27, low = y >= 22;
      if (!side && !low) continue; if (side && y < 19) continue;
      if (y === 23 && x >= 20 && x <= 23) continue; if (y === 24 && x >= 21 && x <= 22) continue;
      if (x < 15 || x > 28) continue;
      set(x, y, x >= 25 || y === 26 ? d : (x * 7 + y * 3) % 11 === 0 ? l : hc);
    }
    set(21, 24, sh(hc, 0.1)); set(22, 24, sh(hc, 0.1));
  }
}

function acessorios(G, look, info, skin) {
  const { set, mir } = G, acc = look.acess || [];
  const gold = '#e3c15a', goldD = '#a88a2e', f = info.fat ? 1 : 0;
  if (acc.includes('perolas')) for (const [x, y] of [[18, 30], [19, 31], [20, 32], [21, 33], [22, 33], [23, 32], [24, 31], [25, 30]]) set(x, y, (x + y) % 2 ? '#f4efe6' : '#d8d0c0');
  if (acc.includes('corrente')) { for (const [x, y] of [[18, 30], [19, 31], [20, 32], [23, 32], [24, 31], [25, 30]]) set(x, y, gold); set(21, 33, gold); set(22, 33, goldD); set(21, 34, goldD); }
  const p = info.pose || 'idle', leftPosed = p === 'bracos' || p === 'cintura';
  if (acc.includes('relogio') && leftPosed && info.armAt?.wrist && info.sleeveEnd < 55) { const { x, y } = info.armAt.wrist; set(x, y - 1, '#2a2a2e'); set(x, y, '#2a2a2e'); set(x + 1, y - 1, '#2a2a2e'); set(x + 1, y, gold); set(x, y + 1, '#2a2a2e'); }
  if (acc.includes('relogio') && !leftPosed) { for (let x = info.ax; x < info.ax + info.aw; x++) { set(x, 58, '#2a2a2e'); set(x, 59, '#2a2a2e'); } set(info.ax + (info.aw >> 1), 58, gold); }
  if (acc.includes('tatuagem') && info.sleeveEnd < 48 && p !== 'idle' && info.armAt?.tat) { const { x, y } = info.armAt.tat, ink = '#2d4a63'; for (const [dx, dy] of [[0, -1], [1, 0], [0, 0], [-1, 0], [0, 1]]) set(x + dx, y + dy, ink); }
  if (acc.includes('tatuagem') && info.sleeveEnd < 48 && p === 'idle') { const ink = '#2d4a63', x0 = mir(info.ax + info.aw - 1); for (const [dx, y] of [[0, 50], [1, 51], [0, 52], [1, 53], [0, 54]]) set(x0 + Math.min(dx, info.aw - 1), y, ink); }
  if (acc.includes('pano')) { const x0 = mir(info.teeL(31)) - 3; for (let y = 28; y <= 38; y++) for (let x = x0; x <= x0 + 4; x++) if (y < 31 || x > x0 + 1 + (y > 34 ? 1 : 0)) set(x, y, (x + y) % 2 ? '#c7453b' : '#a83a31'); }
  if (acc.includes('curativo')) { set(24, 20, '#e9c9a0'); set(25, 20, '#e9c9a0'); set(26, 20, '#d9b588'); set(25, 19, '#d9b588'); }
  if (acc.includes('brinco')) { set(14 - f, 21, gold); set(29 + f, 21, goldD); }
}
function acessoriosFrente(G, look) {
  const { set, mir } = G, acc = look.acess || [];
  if (acc.includes('oculos')) { for (let x = 16; x <= 27; x++) set(x, 17, '#1d1410'); for (let x = 16; x <= 20; x++) set(x, 18, x === 17 ? '#5a6a7a' : '#1d1410'); for (let x = 23; x <= 27; x++) set(x, 18, x === 24 ? '#5a6a7a' : '#1d1410'); set(21, 17, '#1d1410'); set(22, 17, '#1d1410'); }
  if (acc.includes('maquiagem')) { const sombra = '#c84aa0'; // sombra, cílio postiço, batom e blush
    for (const X of [(x) => x, mir]) { for (const x of [17, 18, 19, 20]) set(X(x), 16, sombra); set(X(16), 16, '#1d1410'); set(X(16), 17, '#1d1410'); set(X(15), 16, '#1d1410'); set(X(17), 21, '#e88a9a'); }
    for (let x = 20; x <= 23; x++) set(x, 23, '#b0203a'); set(21, 24, '#d8405a'); set(22, 24, '#d8405a'); }
  if (acc.includes('nariz')) { for (const [x, y] of [[21, 20], [22, 20], [20, 21], [21, 21], [22, 21], [23, 21], [21, 22], [22, 22]]) set(x, y, '#d81e1e'); set(21, 20, '#ff8a8a'); } // nariz de palhaço
  if (acc.includes('lupa')) { for (let x = 15; x <= 28; x++) set(x, 17, '#1d1410'); for (let x = 16; x <= 27; x++) set(x, 18, x === 21 || x === 22 ? '#1d1410' : (x < 19 || (x > 22 && x < 25)) ? '#f1c43c' : '#e0604f'); set(16, 17, '#ffe9a0'); set(23, 17, '#ffe9a0'); } // óculos espelhado esportivo
  if (acc.includes('lapis')) { set(27, 13, '#e3b43a'); set(28, 13, '#e3b43a'); set(29, 13, '#e3b43a'); set(30, 13, '#e88a9a'); set(26, 13, '#3a2e28'); }
}

function head(G, skin, fat, mina) {
  const { set, rect } = G;
  const s1 = sh(skin, -0.14), s2 = sh(skin, -0.26), f = fat ? 1 : 0;
  const TOP = { 10: 2, 11: 1 }, JAW = mina ? { 21: 1, 22: 1, 23: 2, 24: 2, 25: 3 } : { 22: 1, 23: 1, 24: 2, 25: 3 };
  for (let y = 10; y <= 25; y++) {
    const inset = TOP[y] ?? Math.max(0, (JAW[y] || 0) - f);
    const w = y >= 17 ? f : 0, x0 = 15 + inset - w, x1 = 28 - inset + w;
    for (let x = x0; x <= x1; x++) set(x, y, x >= x1 - (y > 20 ? 0 : 1) ? s1 : x === x0 && y > 10 && y < 22 ? sh(skin, 0.06) : skin);
  }
  { const i25 = Math.max(0, (JAW[25] || 0) - f); for (let x = 15 + i25; x <= 28 - i25; x++) set(x, 25, x > 23 ? s2 : s1); }
  set(17 - f, 22 + (mina ? 0 : 1), sh(skin, -0.08)); // bochecha virando pro queixo
  if (fat) for (let x = 18; x <= 25; x++) set(x, 26, x > 23 ? s2 : s1); // papada
  rect(14 - f, 16, 14 - f, 20, skin); set(14 - f, 18, s1); rect(29 + f, 16, 29 + f, 20, s1); set(29 + f, 18, s2);
  for (let x = 16; x <= 27; x++) set(x, 13, sh(skin, -0.08)); // sombra da linha do cabelo
}

/** Contorno: célula vazia encostada no boneco vira a cor do vizinho bem escura. */
function outline(G) {
  const { g } = G, out = g.slice();
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    if (g[y * PW + x]) continue;
    const nb = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].map(([a, b]) => (a >= 0 && a < PW && b >= 0 && b < PH ? g[b * PW + a] : null)).find(Boolean);
    if (nb) out[y * PW + x] = sh(nb, -0.5);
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
  const G2 = { ...G, set: (x, y, c) => G.set(x, y + 2, c), get: (x, y) => G.get(x, y + 2), rect: (x0, y0, x1, y1, c) => G.rect(x0, y0 + 2, x1, y1 + 2, c) }; // cabelo/chapéu acompanham o topo da cabeça
  hairBack(G2, look, hc);
  const info = body(G, look, skin, civil);
  head(G, skin, info.fat, look.body === 'mina');
  face(G, look, mood, skin, hc, blink);
  barba(G, look, hc);
  acessorios(G, look, info, skin);
  hairFront(G2, look, hc, skin);
  acessoriosFrente(G, look);
  if (look.hat) hat(G2, look.hat, look.hatColor || '#ffdf00');
  outline(G);
  const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
  const ctx = cv.getContext('2d'); const img = ctx.createImageData(PW, PH);
  G.g.forEach((c, i) => { if (!c) return; const [r, gg, b] = hexToRgb(c); img.data.set([r, gg, b, 255], i * 4); });
  ctx.putImageData(img, 0, 0);
  if (cache.size > 300) cache.clear();
  cache.set(key, cv);
  return cv;
}

/** Camadas pro retrato grande (busto da conversa): embaixo corpo + cabeça sem rosto; em cima franja, barba, chapéu e óculos.
 *  Quem usa redesenha o rosto em resolução maior entre as duas. Devolve arrays de cor (null = vazio), PW x PH. */
export function pixelLayers(look, { civil = false } = {}) {
  const skin = typeof look.skin === 'number' ? SKINS[look.skin % SKINS.length] : (look.skin || SKINS[2]);
  const hc = look.hairColor || '#2a1810';
  const B = grid(), B2 = { ...B, set: (x, y, c) => B.set(x, y + 2, c), get: (x, y) => B.get(x, y + 2), rect: (x0, y0, x1, y1, c) => B.rect(x0, y0 + 2, x1, y1 + 2, c) };
  hairBack(B2, look, hc);
  const info = body(B, look, skin, civil);
  head(B, skin, info.fat, look.body === 'mina');
  acessorios(B, look, info, skin);
  const T = grid(), T2 = { ...T, set: (x, y, c) => T.set(x, y + 2, c), get: (x, y) => T.get(x, y + 2) || B.get(x, y + 2), rect: (x0, y0, x1, y1, c) => T.rect(x0, y0 + 2, x1, y1 + 2, c) };
  const Tf = { ...T, get: (x, y) => T.get(x, y) || B.get(x, y) }; // barba só onde tem rosto
  barba(Tf, look, hc);
  hairFront(T2, look, hc, skin);
  const acc = (look.acess || []).filter((a) => a !== 'maquiagem' && a !== 'nariz'); // maquiagem e nariz o retrato desenha
  acessoriosFrente(T, { ...look, acess: acc });
  if (look.hat) hat(T2, look.hat, look.hatColor || '#ffdf00');
  return { base: B.g, top: T.g, skin, hc, fat: !!info.fat, mina: look.body === 'mina', OY };
}

/** Recorte do rosto (cabeça + ombros) para retratos. */
export const FACE_BOX = [4, 0, 36, 36]; // x, y, w, h dentro do sprite
