// Retratos ilustrados (SVG) estilo anime/HQ simplificado. Dono: telas.
// PlayerLook: { name, body:'cara'|'mina', skin:0..5, hair:id, hairColor:hex, outfit:hex, hat:id|null, hatColor?:hex }
// (hatColor é opcional: sem ele o chapéu usa uma cor padrão que combina com a roupa.)

const NS = 'http://www.w3.org/2000/svg';
const INK = '#1d1410';
const SW = 3.2; // espessura do contorno (HQ)

export const SKINS = ['#f7d5b5', '#e9b48c', '#cf9065', '#a96a40', '#7b4a2b', '#4d2d1b'];
export const HAIRS_CARA = ['careca', 'raspado', 'curto', 'topete', 'black', 'dread', 'cacheado'];
export const HAIRS_MINA = ['longo', 'franja', 'ondulado', 'cacheado', 'cacheado_longo', 'black', 'rabo', 'maria_chiquinha', 'trancas', 'chanel', 'pixie', 'coque'];
export const HAIRS = [...new Set([...HAIRS_CARA, ...HAIRS_MINA])];
export const HATS = [null, 'bone', 'bone_tras', 'bone_aba_reta', 'touca', 'bandana', 'lenco', 'chapeu_palha', 'tiara', 'veu'];
export const HAIR_COLORS = ['#17100c', '#3a2216', '#6b3c1e', '#8e3d1c', '#c98f3e', '#e8c77a', '#9b9b9b', '#ff7aa8', '#2ec4d6', '#7b4bd1'];
export const OUTFITS = ['#009c3b', '#ffdf00', '#002776', '#2ec4d6', '#d9622b', '#ff7aa8', '#f4efe6', '#8fd3c1', '#3a3a3a', '#b0262b'];
export const HAT_COLORS = ['#ffdf00', '#009c3b', '#002776', '#d9622b', '#ff7aa8', '#2ec4d6', '#f4efe6', '#1d1410'];

export const HAIR_NAMES = { careca: 'Careca', raspado: 'Raspado', curto: 'Curto', topete: 'Topete', black: 'Black power', dread: 'Dread', cacheado: 'Cacheado', longo: 'Longo', rabo: 'Rabo de cavalo', trancas: 'Tranças', chanel: 'Chanel', coque: 'Coque', franja: 'Franjinha', ondulado: 'Ondulado', cacheado_longo: 'Cachos longos', maria_chiquinha: 'Maria-chiquinha', pixie: 'Curtinho' };
export const HAT_NAMES = { null: 'Nada', bone: 'Boné', bone_tras: 'Boné pra trás', bone_aba_reta: 'Boné aba reta', touca: 'Touca', bandana: 'Bandana', lenco: 'Lenço', chapeu_palha: 'Chapéu de palha', tiara: 'Tiara', veu: 'Véu de noiva' };

// ---------- cor ----------
function hexToRgb(h) {
  let s = String(h || '#000').replace('#', '');
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  const n = parseInt(s, 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const toHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export function shade(hex, amt) { // amt<0 escurece, >0 clareia
  const [r, g, b] = hexToRgb(hex);
  return amt < 0 ? toHex(r * (1 + amt), g * (1 + amt), b * (1 + amt)) : toHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt);
}
const lum = (hex) => { const [r, g, b] = hexToRgb(hex); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };

// contorno "por fora": desenha a forma grossa em tinta e depois a cor por cima
const ol = (shape, fill, w = SW * 2) => shape.replace('/>', ` fill="${INK}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`) + shape.replace('/>', ` fill="${fill}"/>`);
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const L = (d, color = INK, w = SW, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const C = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;

// ---------- cabelos: { back, front } ----------
function curls(points, r, fill) { // nuvem de cachos com contorno só por fora
  const s = points.map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${(rr || r) + SW}" fill="${INK}"/>`).join('');
  const f = points.map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr || r}" fill="${fill}"/>`).join('');
  return s + f;
}
function ring(cx, cy, rx, ry, n, r, from = 0, to = Math.PI * 2) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = from + (to - from) * (i / (n - 1 || 1)); pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r]); }
  return pts;
}

function hairParts(id, col, body) {
  const sh = shade(col, -0.35), hi = shade(col, 0.35);
  switch (id) {
    case 'careca':
      return { back: '', front: `<ellipse cx="86" cy="52" rx="11" ry="6" fill="#fff" opacity=".35" transform="rotate(-20 86 52)"/>` };
    case 'raspado':
      return { back: '', front: P('M63,80 C60,44 80,33 100,33 C120,33 140,44 137,80 C132,66 122,60 112,59 L100,62 L88,59 C78,60 68,66 63,80 Z', col, 'fill-opacity=".85"') + `<path d="M70,58 L74,56 M80,50 L84,49 M94,44 L98,44 M110,46 L114,47 M124,52 L128,55" stroke="${sh}" stroke-width="2" stroke-linecap="round"/>` };
    case 'curto':
      return { back: '', front: P('M59,86 C52,44 74,26 102,27 C130,27 148,44 141,86 C139,72 135,64 129,58 C122,66 108,66 96,60 C92,66 84,70 76,68 C70,72 63,78 59,86 Z', col) + L('M84,38 Q96,34 108,40', hi, 3, 'opacity=".7"') };
    case 'topete':
      return { back: '', front: P('M60,84 C54,52 62,28 84,20 C100,10 132,12 140,30 C148,46 144,70 140,84 C138,70 132,60 124,56 C112,52 96,52 84,56 C74,60 66,70 60,84 Z', col) + P('M84,20 C96,8 124,6 134,22 C122,16 104,16 92,26 Z', sh) + L('M92,30 Q110,22 128,30', hi, 3, 'opacity=".7"') };
    case 'black': {
      const pts = ring(100, 74, 52, 50, 20, 15).concat([[100, 74, 48]]);
      return { back: curls(pts, 15, col) + `<g opacity=".35">${ring(100, 74, 40, 40, 10, 5).map(([x, y]) => C(x, y, 4, sh)).join('')}</g>`,
        front: P('M62,84 C60,58 76,48 100,50 C124,48 140,58 138,84 C146,46 128,28 100,28 C72,28 54,46 62,84 Z', col) };
    }
    case 'cacheado': {
      const long = body === 'mina';
      const pts = ring(100, 64, 44, 32, 13, 12, Math.PI * 0.85, Math.PI * 2.15);
      if (long) pts.push([56, 100, 13], [144, 100, 13], [54, 124, 13], [146, 124, 13], [60, 146, 12], [140, 146, 12]);
      else pts.push([58, 88, 11], [142, 88, 11]);
      const front = curls([[66, 66, 10], [80, 56, 11], [96, 52, 11], [112, 54, 11], [126, 60, 10], [136, 70, 9], [64, 78, 8]], 10, col);
      return { back: curls(pts, 12, col), front: front + `<g opacity=".5">${[[80, 56], [112, 54], [96, 52]].map(([x, y]) => L(`M${x - 4},${y + 2} q4,-6 8,0`, sh, 2)).join('')}</g>` };
    }
    case 'dread': {
      let back = '';
      const xs = [58, 68, 80, 120, 132, 142], lens = [150, 160, 166, 166, 160, 150];
      xs.forEach((x, i) => { back += P(`M${x - 5},60 L${x - 5},${lens[i]} Q${x},${lens[i] + 7} ${x + 5},${lens[i]} L${x + 5},60 Z`, i % 2 ? col : sh); });
      const front = P('M60,82 C56,44 78,28 100,28 C122,28 144,44 140,82 C134,64 120,56 100,56 C80,56 66,64 60,82 Z', col) +
        [74, 88, 100, 112, 126].map((x) => L(`M${x},${36 + Math.abs(100 - x) * 0.25} L${x + (x < 100 ? -3 : 3)},56`, sh, 2.2)).join('') +
        P('M60,72 L56,118 Q61,124 66,118 L68,78 Z', col) + P('M140,72 L144,118 Q139,124 134,118 L132,78 Z', col);
      return { back, front };
    }
    case 'longo':
      return { back: P('M56,84 C48,30 152,30 144,84 L152,174 C128,184 72,184 48,174 Z', col) + L('M64,120 L60,168 M136,120 L140,168', sh, 2.5),
        front: P('M60,96 C52,42 92,26 108,28 C134,30 150,54 140,96 C136,76 128,62 116,54 C108,66 86,80 60,96 Z', col) + L('M110,32 Q126,40 132,60', hi, 3, 'opacity=".6"') };
    case 'rabo':
      return { back: P('M126,48 C160,52 170,96 156,140 C150,156 140,160 138,150 C150,120 146,82 122,64 Z', col) + P('M120,46 L132,42 L136,56 L124,60 Z', '#ff7aa8'),
        front: P('M61,84 C56,46 78,30 100,30 C124,30 144,46 139,84 C134,62 118,52 100,52 C86,52 70,58 61,84 Z', col) + L('M76,48 Q100,38 124,48', hi, 2.5, 'opacity=".6"') };
    case 'trancas': {
      const braid = (x, dir) => { let s = ''; for (let i = 0; i < 7; i++) { const y = 92 + i * 12; s += `<ellipse cx="${x + Math.sin(i) * 1.5 * dir}" cy="${y}" rx="7.5" ry="7" fill="${i % 2 ? col : shade(col, -0.15)}" stroke="${INK}" stroke-width="${SW * 0.8}"/>`; } return s + P(`M${x - 6},176 L${x + 6},176 L${x + 4},186 L${x - 4},186 Z`, '#ffdf00'); };
      return { back: P('M58,90 C52,40 148,40 142,90 L142,96 L58,96 Z', col) + braid(56, 1) + braid(144, -1),
        front: P('M61,86 C56,44 78,30 100,30 C122,30 144,44 139,86 C134,64 118,50 101,46 L100,36 L99,46 C82,50 66,64 61,86 Z', col) };
    }
    case 'chanel':
      return { back: P('M54,86 C48,32 152,32 146,86 L150,134 C128,142 72,142 50,134 Z', col),
        front: P('M60,80 C58,40 142,40 140,80 L140,84 C126,76 112,80 100,74 C88,80 74,76 60,84 Z', col) + L('M76,50 Q100,42 124,50', hi, 2.5, 'opacity=".6"') };
    case 'coque':
      return { back: ol('<circle cx="100" cy="24" r="19"/>', col) + L('M88,20 Q100,12 112,22', sh, 2.5),
        front: P('M61,86 C56,46 78,32 100,32 C122,32 144,46 139,86 C134,64 120,52 100,50 C82,52 68,62 61,86 Z', col) + L('M78,46 Q100,38 122,46', hi, 2.5, 'opacity=".6"') + P('M82,44 L94,30 L106,30 L96,44 Z', shade(col, -0.1)) };
    default:
      return hairParts('curto', col, body);
  }
}

// ---------- chapéus ----------
function defaultHatColor(look) {
  const o = look.outfit || '#009c3b';
  const opts = ['#ffdf00', '#009c3b', '#002776', '#d9622b', '#ff7aa8'];
  const [r1, g1, b1] = hexToRgb(o);
  let best = opts[0], bd = -1;
  for (const c of opts) { const [r, g, b] = hexToRgb(c); const d = (r - r1) ** 2 + (g - g1) ** 2 + (b - b1) ** 2; if (d > bd) { bd = d; best = c; } }
  return best;
}
function hatSvg(id, col) {
  const sh = shade(col, -0.3), hi = shade(col, 0.3);
  switch (id) {
    case 'bone':
      return P('M58,70 C56,28 144,28 142,70 Z', col) + L('M100,30 L100,68', sh, 2) + C(100, 30, 4, sh, `stroke="${INK}" stroke-width="2"`) +
        P('M52,72 Q100,58 148,72 Q150,84 100,84 Q50,84 52,72 Z', sh) + `<circle cx="100" cy="52" r="8" fill="#f4efe6" stroke="${INK}" stroke-width="2"/><path d="M96,52 L100,48 L104,52 L100,56 Z" fill="${col}"/>`;
    case 'bone_aba_reta':
      return P('M58,66 C56,24 144,24 142,66 Z', col) + C(100, 27, 4, sh, `stroke="${INK}" stroke-width="2"`) +
        P('M44,64 L156,64 L156,76 L44,76 Z', sh) + `<circle cx="132" cy="70" r="4" fill="#ffdf00" stroke="${INK}" stroke-width="1.5"/>` + L('M70,40 Q100,30 130,40', hi, 3, 'opacity=".6"');
    case 'bandana':
      return P('M58,74 C56,30 144,30 142,74 Q100,62 58,74 Z', col) +
        [[78, 50], [100, 42], [122, 50], [90, 62], [112, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#f4efe6"/><circle cx="${x}" cy="${y}" r="1.2" fill="${sh}"/>`).join('') +
        P('M138,64 L158,56 L152,72 Z', col) + P('M138,68 L156,84 L142,82 Z', sh);
    case 'lenco':
      return P('M56,84 C50,24 150,24 144,84 C136,64 118,56 100,56 C82,56 64,64 56,84 Z', col) +
        [[72, 60], [100, 46], [128, 60], [86, 40], [114, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${hi}" stroke="${INK}" stroke-width="1.2"/>`).join('') +
        P('M100,30 C86,14 78,26 92,34 Z', col) + P('M100,30 C114,14 122,26 108,34 Z', col) + C(100, 31, 5, sh, `stroke="${INK}" stroke-width="2"`);
    case 'chapeu_palha': {
      const straw = '#e9c46a', sw = '#c79a3a';
      return P('M30,62 C30,50 170,50 170,62 C170,74 30,74 30,62 Z', straw) +
        L('M44,62 Q100,70 156,62', sw, 2) +
        P('M68,60 C66,20 134,20 132,60 Z', straw) + P('M68,52 L132,52 L132,60 L68,60 Z', col) +
        L('M80,32 L78,50 M92,26 L91,50 M108,26 L109,50 M120,32 L122,50', sw, 1.6);
    }
    default: return '';
  }
}

// ---------- rosto ----------
function eyes(mood, body, browCol, skin) {
  const lash = body === 'mina';
  const iris = '#3b2418';
  const one = (cx, flip) => {
    const f = (x) => cx + (x - cx) * flip;
    if (mood === 'feliz') {
      return L(`M${f(cx - 10)},${95} Q${cx},${84} ${f(cx + 10)},${95}`, INK, 3.6) + (lash ? L(`M${f(cx + 9)},${93} l${4 * flip},-3`, INK, 2.4) : '');
    }
    const lookX = mood === 'pensando' ? 3 * flip * (flip > 0 ? 1 : -1) + 2 : 0;
    const lookY = mood === 'pensando' ? -2.5 : 0;
    let s = `<path d="M${f(cx - 10)},93 Q${cx},82 ${f(cx + 10)},93 Q${cx},101 ${f(cx - 10)},93 Z" fill="#fff" stroke="${INK}" stroke-width="1.6"/>`;
    s += `<ellipse cx="${cx + lookX}" cy="${92.5 + lookY}" rx="5.4" ry="6.4" fill="${iris}"/>`;
    s += `<ellipse cx="${cx + lookX}" cy="${93 + lookY}" rx="2.6" ry="3.2" fill="${INK}"/>`;
    s += `<circle cx="${cx + lookX - 2}" cy="${90 + lookY}" r="1.9" fill="#fff"/>`;
    if (mood === 'bravo') {
      s += `<path d="M${f(cx - 12)},84 L${f(cx + 12)},90 L${f(cx + 12)},82 L${f(cx - 12)},80 Z" fill="${skin}"/>`;
      s += L(`M${f(cx - 11)},88 L${f(cx + 11)},92`, INK, 3.4);
    } else {
      s += L(`M${f(cx - 11)},93 Q${cx},81 ${f(cx + 11)},92`, INK, 3.4);
      if (lash) s += L(`M${f(cx + 10)},91 l${4 * flip},-4 M${f(cx + 7)},87.5 l${3 * flip},-4`, INK, 2.2);
    }
    return s;
  };
  // olho esquerdo da imagem (x=84) e direito (x=116); flip espelha detalhes para fora
  let s = one(84, -1) + one(116, 1);
  // sobrancelhas
  const bw = body === 'mina' ? 3.2 : 4.6;
  const B = {
    neutro: ['M73,77 Q84,72 94,76', 'M106,76 Q116,72 127,77'],
    feliz: ['M73,74 Q84,67 94,72', 'M106,72 Q116,67 127,74'],
    bravo: ['M73,73 L95,81', 'M105,81 L127,73'],
    pensando: ['M73,72 Q84,64 94,70', 'M106,79 L127,77'],
  }[mood] || null;
  const b = B || ['M73,77 Q84,72 94,76', 'M106,76 Q116,72 127,77'];
  s += L(b[0], browCol, bw) + L(b[1], browCol, bw);
  return s;
}
function mouth(mood) {
  switch (mood) {
    case 'feliz':
      return `<path d="M87,114 Q100,132 113,114 Q100,118 87,114 Z" fill="#8a2323" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
        `<path d="M90,115.5 Q100,119 110,115.5 L109,118 Q100,121 91,118 Z" fill="#fff"/>` + `<path d="M95,124 Q100,127 105,124" fill="#ff7aa8" opacity=".8"/>`;
    case 'bravo':
      return `<path d="M89,123 Q100,113 111,123 Q100,120 89,123 Z" fill="#8a2323" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` + L('M92,121.5 L108,121.5', '#fff', 1.6);
    case 'pensando':
      return L('M93,120 Q99,117 104,120 Q107,121 109,119', INK, 2.8) + `<g transform="translate(150,64)"><circle r="3" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="8" cy="-9" r="4.5" fill="#fff" stroke="${INK}" stroke-width="1.5"/></g>`;
    default:
      return L('M92,119 Q100,122 108,119', INK, 2.8);
  }
}

function bodySvg(look, skin, skinSh) {
  const o = look.outfit || '#009c3b';
  const oSh = shade(o, -0.28), oHi = shade(o, 0.25);
  const mina = look.body === 'mina';
  const torso = mina
    ? 'M38,202 C40,176 56,162 84,156 L100,164 L116,156 C144,162 160,176 162,202 Z'
    : 'M24,202 C26,172 46,158 80,153 L100,163 L120,153 C154,158 174,172 176,202 Z';
  let s = '';
  // pescoço
  s += P('M87,124 L87,160 L113,160 L113,124 Z', skin) + `<path d="M88,126 L112,126 L112,140 Q100,148 88,140 Z" fill="${skinSh}"/>`;
  // macacão / roupa
  s += P(torso, o);
  // sombra lateral (cel)
  s += `<path d="${mina ? 'M150,170 C158,180 160,190 161,200 L140,200 Z' : 'M160,166 C170,176 173,188 174,200 L150,200 Z'}" fill="${oSh}"/>`;
  // camiseta por baixo (gola)
  s += P('M84,156 L100,176 L116,156 L112,154 L100,166 L88,154 Z', '#f4efe6');
  // golas do macacão
  s += P('M80,153 L100,176 L88,182 L70,160 Z', oHi) + P('M120,153 L100,176 L112,182 L130,160 Z', oHi);
  // zíper
  s += L('M100,178 L100,202', INK, 2.4) + `<rect x="97" y="182" width="6" height="8" rx="1.5" fill="#cfcfcf" stroke="${INK}" stroke-width="1.6"/>`;
  // bolso com etiqueta do nome
  const px = mina ? 118 : 122;
  s += P(`M${px},184 L${px + 28},184 L${px + 28},202 L${px},202 Z`, oSh) + `<ellipse cx="${px + 14}" cy="${190}" rx="11" ry="5" fill="#f4efe6" stroke="${INK}" stroke-width="1.6"/>` + L(`M${px + 7},190 L${px + 21},190`, '#b0262b', 1.6);
  // manchinha de graxa
  s += `<path d="M58,188 q5,-4 9,0 q3,4 -3,6 q-6,1 -6,-6z" fill="${INK}" opacity=".25"/>`;
  return s;
}

function faceSvg(look, mood, skin, skinSh, hairCol) {
  const mina = look.body === 'mina';
  const head = mina
    ? 'M64,84 C62,48 80,36 100,36 C120,36 138,48 136,84 C136,106 128,124 113,134 C106,139 94,139 87,134 C72,124 64,106 64,84 Z'
    : 'M62,82 C62,46 80,36 100,36 C120,36 138,46 138,82 L136,104 C134,122 118,138 100,140 C82,138 66,122 64,104 Z';
  let s = '';
  // orelhas
  s += P('M66,84 C52,76 52,104 66,104 Z', skin) + P('M134,84 C148,76 148,104 134,104 Z', skin);
  s += L('M62,88 Q58,94 63,99', skinSh, 2) + L('M138,88 Q142,94 137,99', skinSh, 2);
  if (mina) s += `<circle cx="60" cy="106" r="3" fill="#ffdf00" stroke="${INK}" stroke-width="1.4"/><circle cx="140" cy="106" r="3" fill="#ffdf00" stroke="${INK}" stroke-width="1.4"/>`;
  s += P(head, skin);
  // sombra cel do lado direito do rosto
  s += mina
    ? `<path d="M130,96 C132,110 124,124 112,132 C120,120 126,108 130,96 Z" fill="${skinSh}" opacity=".8"/>`
    : `<path d="M132,96 C134,114 124,130 108,138 C120,126 128,112 132,96 Z" fill="${skinSh}" opacity=".8"/>`;
  // nariz
  s += L('M100,99 Q96,108 101,110', skinSh, 2.6);
  // bochechas
  if (mood === 'feliz' || mina) s += `<ellipse cx="77" cy="107" rx="7" ry="3.5" fill="#ff7aa8" opacity="${mood === 'feliz' ? 0.5 : 0.28}"/><ellipse cx="123" cy="107" rx="7" ry="3.5" fill="#ff7aa8" opacity="${mood === 'feliz' ? 0.5 : 0.28}"/>`;
  if (mood === 'bravo') s += L('M126,70 l6,-3 M128,74 l7,0', '#b0262b', 2) ;
  // barba rala para alguns caras (determinístico pelo nome)
  if (!mina && hashStr(look.name || '') % 4 === 0) s += `<path d="M70,108 C74,128 88,138 100,139 C112,138 126,128 130,108 C124,122 112,128 100,128 C88,128 76,122 70,108 Z" fill="${hairCol}" opacity=".55"/>`;
  s += eyes(mood, look.body, browColor(hairCol), skin);
  s += mouth(mood);
  return s;
}
function browColor(hairCol) { return lum(hairCol) > 0.55 ? shade(hairCol, -0.45) : shade(hairCol, -0.1); }
function hashStr(s) { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }

const LOOK_DEFAULT = { body: 'cara', skin: 2, hair: 'curto', hairColor: '#2a1810', outfit: '#009c3b', hat: null };
// partes da cabeça compartilhadas entre retrato e corpo inteiro
function headLayers(look, mood) {
  const skin = SKINS[Math.max(0, Math.min(5, look.skin | 0))];
  const skinSh = shade(skin, -0.2);
  const hairCol = look.hairColor || '#2a1810';
  const hair = HAIRS.includes(look.hair) ? look.hair : 'curto';
  const hp = hairParts(hair, hairCol, look.body);
  const hatId = HATS.includes(look.hat) ? look.hat : null;
  const hatCol = look.hatColor || defaultHatColor(look);
  // com chapéu, esconde a frente "alta" de alguns cabelos
  let front = hp.front;
  if (hatId && ['topete', 'coque', 'black'].includes(hair)) front = hairParts(hair === 'black' ? 'black' : 'raspado', hairCol, look.body).front;
  let back = hp.back;
  if (hatId && hair === 'coque') back = '';
  if (hatId === 'chapeu_palha' && hair === 'topete') front = '';
  return { skin, skinSh, hairCol, back, face: faceSvg(look, mood, skin, skinSh, hairCol), front, hat: hatId ? hatSvg(hatId, hatCol) : '' };
}

/** Monta o SVG do retrato. */
function renderPortraitSvg(look, { size = 160, mood = 'neutro' } = {}) {
  look = { ...LOOK_DEFAULT, ...(look || {}) };
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 200 200');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('class', 'gm-portrait');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Retrato de ${look.name || 'alguém'}`);
  const hl = headLayers(look, mood);
  svg.innerHTML = `<g>${hl.back}${bodySvg(look, hl.skin, hl.skinSh)}${hl.face}${hl.front}${hl.hat}</g>`;
  return svg;
}

// ---------- corpo inteiro (cartoon, animado só com CSS) ----------
const FB_CSS = `
.gm-fb{overflow:visible}
.gm-fb.anim .fb-sway{animation:fb-sway 9s ease-in-out infinite;transform-origin:100px 352px}
.gm-fb.anim .fb-breath{animation:fb-breath 3.2s ease-in-out infinite;transform-origin:100px 238px}
.gm-fb.anim .fb-head{animation:fb-head 3.2s ease-in-out infinite;transform-origin:100px 140px}
.gm-fb.anim .fb-lid{transform-box:fill-box;transform-origin:50% 0;transform:scaleY(0);animation:fb-blink 4.7s linear infinite}
.gm-fb.anim .fb-arm-l{animation:fb-scratch 11s ease-in-out infinite;transform-origin:64px 156px}
.gm-fb.anim .fb-arm-r{animation:fb-wave 8s ease-in-out infinite;transform-origin:136px 156px}
.gm-fb.anim.pose .fb-pose{animation:fb-pose .7s cubic-bezier(.3,1.3,.5,1);transform-origin:100px 352px}
.gm-fb.anim.pose .fb-arm-r{animation:fb-cheer .7s ease-out,fb-wave 8s ease-in-out .7s infinite}
.gm-fb.anim.pose .fb-arm-l{animation:fb-cheer-l .7s ease-out,fb-scratch 11s ease-in-out .7s infinite}
@keyframes fb-sway{0%,30%,100%{transform:none}45%,62%{transform:translateX(3px) rotate(1.4deg)}}
@keyframes fb-breath{0%,100%{transform:none}50%{transform:scale(1.012,1.022)}}
@keyframes fb-head{0%,100%{transform:none}50%{transform:translateY(-2.4px) rotate(.8deg)}}
@keyframes fb-blink{0%,93%,100%{transform:scaleY(0)}96%{transform:scaleY(1)}}
@keyframes fb-wave{0%,60%,100%{transform:none}67%{transform:rotate(-42deg)}71%{transform:rotate(-30deg)}75%{transform:rotate(-44deg)}79%{transform:rotate(-30deg)}87%{transform:none}}
@keyframes fb-scratch{0%,20%,44%,100%{transform:none}26%,38%{transform:rotate(16deg)}32%{transform:rotate(11deg)}}
@keyframes fb-pose{0%{transform:none}18%{transform:scale(1.1,.86)}45%{transform:translateY(-16px) scale(.94,1.07)}72%{transform:scale(1.05,.95)}100%{transform:none}}
@keyframes fb-cheer{0%,100%{transform:none}40%,60%{transform:rotate(-150deg)}}
@keyframes fb-cheer-l{0%,100%{transform:none}40%,60%{transform:rotate(40deg)}}
@media (prefers-reduced-motion:reduce){.gm-fb *{animation:none!important}}
`;
function ensureFbCss() {
  if (typeof document === 'undefined' || document.getElementById('gm-fb-css')) return;
  const st = document.createElement('style');
  st.id = 'gm-fb-css';
  st.textContent = FB_CSS;
  document.head.append(st);
}
const MIRROR = (inner) => `<g transform="translate(200,0) scale(-1,1)">${inner}</g>`;

function fbLeg(o, oSh, shoe) {
  return P('M62,232 L99,232 L97,322 L67,322 Z', o) + L('M88,252 L87,300', oSh, 2) +
    P('M64,314 L99,314 L98,330 L62,330 Z', oSh) +
    P('M66,326 L97,326 L98,338 Q98,351 86,351 L56,351 Q47,351 50,342 Q53,333 66,331 Z', shoe) +
    L('M56,343 Q60,336 70,335', shade(shoe, 0.35), 2.4) + L('M52,348 L96,348', INK, 2);
}
function fbArm(o, oSh, skin, extra = '') {
  return P('M68,150 C55,152 48,170 46,196 L64,198 C64,184 68,168 76,158 Z', o) +
    P('M44,192 L66,194 L65,205 L42,203 Z', oSh) +
    P('M46,203 L63,205 L61,227 L49,227 Z', skin) + extra +
    `<circle cx="55" cy="232" r="9.5" fill="${skin}" stroke="${INK}" stroke-width="${SW}"/>` + L('M60,226 Q66,229 63,235', INK, 2);
}
function fbTorso(look, o, oSh, oHi) {
  const mina = look.body === 'mina';
  let s = P(mina
    ? 'M64,162 C64,150 76,146 86,146 L100,156 L114,146 C124,146 136,150 136,162 L130,204 Q128,220 136,238 L64,238 Q72,220 70,204 Z'
    : 'M60,162 C60,150 74,146 86,146 L100,156 L114,146 C126,146 140,150 140,162 L142,238 L58,238 Z', o);
  s += `<path d="${mina ? 'M124,152 C134,156 136,168 133,182 L128,204 Q126,222 133,236 L124,236 Z' : 'M126,152 C137,156 139,170 139,190 L140,236 L128,236 Z'}" fill="${oSh}" opacity=".9"/>`;
  s += P('M86,146 L100,166 L114,146 L110,144 L100,157 L90,144 Z', '#f4efe6');
  s += P('M84,146 L100,166 L90,173 L74,152 Z', oHi) + P('M116,146 L100,166 L110,173 L126,152 Z', oHi);
  s += L('M100,168 L100,226', INK, 2.4) + `<rect x="97" y="172" width="6" height="8" rx="1.5" fill="#cfcfcf" stroke="${INK}" stroke-width="1.6"/>`;
  // bolso com caneta e etiqueta do nome
  s += P('M72,182 L90,182 L90,200 L72,200 Z', oSh) + L('M78,182 L78,173', '#b0262b', 3.4);
  s += `<ellipse cx="119" cy="188" rx="12" ry="6" fill="#f4efe6" stroke="${INK}" stroke-width="1.6"/>` + L('M112,188 L126,188', '#b0262b', 1.6);
  // cinto + fivela
  const bx = mina ? 65 : 59, bw = mina ? 70 : 82;
  s += P(`M${bx},226 L${bx + bw},226 L${bx + bw},238 L${bx},238 Z`, '#3a2216') + `<rect x="93" y="224" width="14" height="16" rx="2" fill="#e9c46a" stroke="${INK}" stroke-width="2"/>`;
  // estopa vermelha pendurada no cinto + graxa
  s += P('M128,236 L140,238 L139,258 L134,252 L130,260 Z', '#b0262b');
  s += `<path d="M78,212 q5,-4 9,0 q3,4 -3,6 q-6,1 -6,-6z" fill="${INK}" opacity=".25"/>`;
  return s;
}
function fbLids(skin) {
  const lid = (cx) => `<g class="fb-lid"><path d="M${cx - 12},81 L${cx + 12},81 L${cx + 12},96 Q${cx},103 ${cx - 12},96 Z" fill="${skin}"/>${L(`M${cx - 11},96 Q${cx},102 ${cx + 11},96`, INK, 3)}</g>`;
  return lid(84) + lid(116);
}

/** Personagem de corpo inteiro (macacão de mecânico). Retorna um <svg>; anime com {animated:true}.
 *  Para repetir o "pulinho" de pose num elemento já montado, use poseFullBody(el). */
// roupa de cliente (civil): camiseta + calça, sem ferramenta, sem crachá
function fbTorsoCivil(look, o, oSh, oHi) {
  const mina = look.body === 'mina';
  let s = P(mina
    ? 'M64,162 C64,150 76,146 86,146 Q100,158 114,146 C124,146 136,150 136,162 L130,204 Q128,220 134,236 L66,236 Q72,220 70,204 Z'
    : 'M60,162 C60,150 74,146 86,146 Q100,158 114,146 C126,146 140,150 140,162 L140,236 L60,236 Z', o);
  s += `<path d="${mina ? 'M124,152 C134,156 136,168 133,182 L128,204 Q126,222 131,234 L124,234 Z' : 'M126,152 C137,156 139,170 139,190 L139,234 L128,234 Z'}" fill="${oSh}" opacity=".9"/>`;
  s += L('M87,147 Q100,160 113,147', INK, 2.4);
  // estampa simples no peito (listra ou bolinha conforme a cor)
  s += parseInt(o.slice(1, 3), 16) > 160 ? `<path d="M${mina ? 70 : 64},186 L${mina ? 130 : 136},186 L${mina ? 129 : 137},196 L${mina ? 71 : 63},196 Z" fill="${oHi}" opacity=".8"/>` : `<circle cx="100" cy="190" r="9" fill="${oHi}" opacity=".8"/>`;
  return s;
}
function fbArmCivil(o, oSh, skin) {
  return P('M68,150 C55,152 50,166 48,182 L66,184 C66,174 69,164 76,158 Z', o) +
    P('M48,182 L66,184 L63,227 L49,227 Z', skin) +
    `<circle cx="55" cy="232" r="9.5" fill="${skin}" stroke="${INK}" stroke-width="${SW}"/>` + L('M60,226 Q66,229 63,235', INK, 2);
}

function renderFullBodySvg(look, { height = 360, mood = 'neutro', animated = true, civil = false } = {}) {
  look = { ...LOOK_DEFAULT, ...(look || {}) };
  if (animated) ensureFbCss();
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 -14 200 378');
  svg.setAttribute('height', height);
  svg.setAttribute('width', Math.round(height * 200 / 378));
  svg.setAttribute('class', 'gm-portrait gm-fb' + (animated ? ' anim' : ''));
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `${look.name || 'Personagem'} de macacão`);
  const hl = headLayers(look, mood);
  const o = look.outfit || '#009c3b', oSh = shade(o, -0.28), oHi = shade(o, 0.25);
  const shoe = '#4a2c1a';
  const wrench = `<g transform="translate(54,232) rotate(22)">${P('M-4,0 L4,0 L4,34 L-4,34 Z', '#b9b9b9')}${P('M-10,32 L10,32 L10,46 L4,46 L4,39 L-4,39 L-4,46 L-10,46 Z', '#d6d6d6')}</g>`;
  const lids = animated && mood !== 'feliz' ? fbLids(hl.skin) : '';
  svg.innerHTML = `<ellipse cx="100" cy="352" rx="58" ry="8" fill="${INK}" opacity=".2"/>` +
    `<g class="fb-pose"><g class="fb-sway">` +
      (civil ? fbLeg(look.pants || '#3d5a80', shade(look.pants || '#3d5a80', -0.3), shoe) + MIRROR(fbLeg(look.pants || '#3d5a80', shade(look.pants || '#3d5a80', -0.3), shoe))
             : fbLeg(o, oSh, shoe) + MIRROR(fbLeg(o, oSh, shoe))) +
      `<g class="fb-breath">` +
        `<g class="fb-head">${hl.back}</g>` +
        P('M88,124 L88,152 L112,152 L112,124 Z', hl.skin) + `<path d="M89,126 L111,126 L111,138 Q100,146 89,138 Z" fill="${hl.skinSh}"/>` +
        (civil ? fbTorsoCivil(look, o, oSh, oHi) : fbTorso(look, o, oSh, oHi)) +
        `<g class="fb-arm-l">${civil ? fbArmCivil(o, oSh, hl.skin) : fbArm(o, oSh, hl.skin)}</g>` +
        `<g class="fb-arm-r">${MIRROR(civil ? fbArmCivil(o, oSh, hl.skin) : fbArm(o, oSh, hl.skin, wrench))}</g>` +
        `<g class="fb-head">${hl.face}${lids}${hl.front}${hl.hat}</g>` +
      `</g>` +
    `</g></g>`;
  return svg;
}

/** Reinicia a animação de pose (pulinho + braço pra cima) num corpo inteiro já montado. */
export function poseFullBody(svg) {
  if (!svg || !svg.classList) return;
  svg.classList.remove('pose');
  void svg.getBoundingClientRect();
  svg.classList.add('pose');
}

const NAMES_CARA = ['Seu Zé', 'Juninho', 'Tião', 'Marcão', 'Seu Valdir', 'Pedrinho', 'Toninho', 'Edson', 'Cleber', 'Wesley', 'Seu Ivo', 'Rafa'];
const NAMES_MINA = ['Dona Cida', 'Jéssica', 'Rosângela', 'Bia', 'Dona Neide', 'Kelly', 'Tati', 'Marlene', 'Luana', 'Dandara', 'Sueli', 'Mari'];

/** Sorteia um visual variado (pele, cabelo crespo/liso/cacheado, cores reais e algumas tingidas). */
export function randomLook(rng = Math.random, { player = false } = {}) {
  const pk = (a) => a[Math.floor(rng() * a.length) % a.length];
  const body = rng() < 0.5 ? 'cara' : 'mina';
  const skin = Math.floor(rng() * 6) % 6;
  let hair = rng() < 0.85 ? pk(body === 'cara' ? HAIRS_CARA : HAIRS_MINA) : pk(HAIRS);
  // cabelos crespos mais comuns em peles mais escuras, sem exclusividade
  if (skin >= 3 && rng() < 0.35) hair = pk(['black', 'cacheado', 'dread', 'trancas', body === 'cara' ? 'raspado' : 'coque']);
  const r = rng();
  const natural = ['#17100c', '#17100c', '#3a2216', '#3a2216', '#6b3c1e', '#8e3d1c', '#c98f3e', '#e8c77a', '#9b9b9b'];
  let hairColor = r < 0.1 ? pk(['#ff7aa8', '#2ec4d6', '#7b4bd1', '#ffdf00']) : pk(skin >= 3 ? natural.slice(0, 6).concat('#9b9b9b') : natural);
  const hat = rng() < 0.45 ? null : pk(HATS.slice(1));
  const acess = ACESSORIOS.filter((a) => rng() < (a === 'corrente' || a === 'relogio' ? 0.25 : 0.1));
  return {
    name: pk(body === 'cara' ? NAMES_CARA : NAMES_MINA), body, build: pk(BUILDS), skin, hair, hairColor, outfit: pk(OUTFITS), hat, hatColor: pk(HAT_COLORS),
    roupa: player ? pk(ROUPAS) : pk(['camiseta', 'camiseta', 'regata', 'moletom', 'time', 'florida', 'botao', 'agasalho', ...(body === 'mina' ? ['cropped'] : [])]), shirt: pk(SHIRT_COLORS), estampa: pk(ESTAMPAS),
    calca: pk(CALCAS.filter((c) => body === 'mina' || c !== 'saia')), pants: pk(PANTS_COLORS), tenis: pk(TENIS), barba: body === 'cara' && rng() < 0.4 ? pk(BARBAS.slice(1)) : null, acess,
  };
}

// ---------- pixel art (gráfico atual) ----------
import { pixelSprite, PW, PH, FACE_BOX, BUILDS, ROUPAS, SHIRT_COLORS, ESTAMPAS, CALCAS, PANTS_COLORS, TENIS, BARBAS, ACESSORIOS } from './pixel.js';
export { pixelSprite } from './pixel.js';
export { BUILDS, BUILD_NAMES, ROUPAS, ROUPA_NAMES, ESTAMPAS, ESTAMPA_NAMES, CALCAS, CALCA_NAMES, TENIS, TENIS_NAMES, BARBAS, BARBA_NAMES, ACESSORIOS, ACESSORIO_NAMES, SHIRT_COLORS, PANTS_COLORS } from './pixel.js';

const PX_CSS = `
.gm-px image{image-rendering:pixelated;image-rendering:crisp-edges}
.gm-px .px-blink{opacity:0}
.gm-px.anim .px-blink{animation:gmpxBlink 4.2s steps(1) infinite}
.gm-px.anim .px-bob{animation:gmpxBob 1.3s steps(1) infinite}
.gm-px.pose .px-all{animation:gmpxHop .5s steps(5) 1}
@keyframes gmpxBlink{0%,93%{opacity:0}94%,97%{opacity:1}98%{opacity:0}}
@keyframes gmpxBob{0%,50%{transform:translateY(0)}51%,100%{transform:translateY(1px)}}
@keyframes gmpxHop{0%{transform:translateY(0)}40%{transform:translateY(-6px)}100%{transform:translateY(0)}}
@media (prefers-reduced-motion:reduce){.gm-px *{animation:none!important}}`;
function ensurePxCss() { if (document.getElementById('gm-px-css')) return; const st = document.createElement('style'); st.id = 'gm-px-css'; st.textContent = PX_CSS; document.head.appendChild(st); }
const CROPS = { rosto: FACE_BOX, tronco: [0, 24, 44, 44], pernas: [0, 58, 44, 44], pes: [4, 84, 36, 20], corpo: [0, 0, PW, PH] };
function pxSvg(look, { mood, civil, animated, crop, w, h, label, pose = 'idle' }) {
  ensurePxCss();
  const [cx, cy, cw, ch] = crop;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `${cx} ${cy} ${cw} ${ch}`);
  svg.setAttribute('width', w); svg.setAttribute('height', h);
  svg.setAttribute('class', 'gm-portrait gm-px' + (animated ? ' anim' : ''));
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label);
  svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
  const a = pixelSprite(look, { mood, civil, pose }).toDataURL();
  const b = animated && mood !== 'feliz' ? pixelSprite(look, { mood, civil, blink: true, pose }).toDataURL() : null;
  svg.innerHTML = `<g class="px-all"><g class="px-bob"><image href="${a}" x="0" y="0" width="${PW}" height="${PH}"/>` +
    (b ? `<image class="px-blink" href="${b}" x="0" y="0" width="${PW}" height="${PH}"/>` : '') + `</g></g>`;
  return svg;
}
/** Retrato (recorte do sprite). crop: rosto | tronco | pernas | pes | corpo */
export function renderPortrait(look, { size = 160, mood = 'neutro', crop = 'rosto', civil = false } = {}) {
  look = { ...LOOK_DEFAULT, ...(look || {}) };
  return pxSvg(look, { mood, civil, animated: false, crop: CROPS[crop] || CROPS.rosto, w: size, h: size, label: `Retrato de ${look.name || 'alguém'}` });
}
/** Corpo inteiro em pixel art. */
export function renderFullBody(look, { height = 360, mood = 'neutro', animated = true, civil = false, pose = 'idle' } = {}) {
  look = { ...LOOK_DEFAULT, ...(look || {}) };
  return pxSvg(look, { mood, civil, animated, crop: [-2, -2, PW + 4, PH + 4], w: Math.round(height * (PW + 4) / (PH + 4)), h: height, label: `${look.name || 'Personagem'}`, pose });
}
