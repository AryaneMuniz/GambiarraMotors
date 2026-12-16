// Retratos ilustrados (SVG) estilo anime/HQ simplificado. Dono: telas.
// PlayerLook: { name, body:'cara'|'mina', skin:0..5, hair:id, hairColor:hex, outfit:hex, hat:id|null, hatColor?:hex }
// (hatColor é opcional: sem ele o chapéu usa uma cor padrão que combina com a roupa.)

const NS = 'http://www.w3.org/2000/svg';
const INK = '#1d1410';
const SW = 3.2; // espessura do contorno (HQ)

export const SKINS = ['#f7d5b5', '#e9b48c', '#cf9065', '#a96a40', '#7b4a2b', '#4d2d1b'];
export const HAIRS_CARA = ['careca', 'raspado', 'curto', 'topete', 'black', 'dread', 'cacheado'];
export const HAIRS_MINA = ['longo', 'cacheado', 'black', 'rabo', 'trancas', 'chanel', 'coque'];
export const HAIRS = [...new Set([...HAIRS_CARA, ...HAIRS_MINA])];
export const HATS = [null, 'bone', 'bone_aba_reta', 'bandana', 'lenco', 'chapeu_palha'];
export const HAIR_COLORS = ['#17100c', '#3a2216', '#6b3c1e', '#8e3d1c', '#c98f3e', '#e8c77a', '#9b9b9b', '#ff7aa8', '#2ec4d6', '#7b4bd1'];
export const OUTFITS = ['#009c3b', '#ffdf00', '#002776', '#2ec4d6', '#d9622b', '#ff7aa8', '#f4efe6', '#8fd3c1', '#3a3a3a', '#b0262b'];
export const HAT_COLORS = ['#ffdf00', '#009c3b', '#002776', '#d9622b', '#ff7aa8', '#2ec4d6', '#f4efe6', '#1d1410'];

export const HAIR_NAMES = { careca: 'Careca', raspado: 'Raspado', curto: 'Curto', topete: 'Topete', black: 'Black power', dread: 'Dread', cacheado: 'Cacheado', longo: 'Longo', rabo: 'Rabo de cavalo', trancas: 'Tranças', chanel: 'Chanel', coque: 'Coque' };
export const HAT_NAMES = { null: 'Nada', bone: 'Boné', bone_aba_reta: 'Boné aba reta', bandana: 'Bandana', lenco: 'Lenço', chapeu_palha: 'Chapéu de palha' };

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

/** Monta o SVG do retrato. */
export function renderPortrait(look, { size = 160, mood = 'neutro' } = {}) {
  look = { body: 'cara', skin: 2, hair: 'curto', hairColor: '#2a1810', outfit: '#009c3b', hat: null, ...(look || {}) };
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 200 200');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('class', 'gm-portrait');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Retrato de ${look.name || 'alguém'}`);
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
  svg.innerHTML = `<g>${back}${bodySvg(look, skin, skinSh)}${faceSvg(look, mood, skin, skinSh, hairCol)}${front}${hatId ? hatSvg(hatId, hatCol) : ''}</g>`;
  return svg;
}

const NAMES_CARA = ['Seu Zé', 'Juninho', 'Tião', 'Marcão', 'Seu Valdir', 'Pedrinho', 'Toninho', 'Edson', 'Cleber', 'Wesley', 'Seu Ivo', 'Rafa'];
const NAMES_MINA = ['Dona Cida', 'Jéssica', 'Rosângela', 'Bia', 'Dona Neide', 'Kelly', 'Tati', 'Marlene', 'Luana', 'Dandara', 'Sueli', 'Mari'];

/** Sorteia um visual variado (pele, cabelo crespo/liso/cacheado, cores reais e algumas tingidas). */
export function randomLook(rng = Math.random) {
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
  return { name: pk(body === 'cara' ? NAMES_CARA : NAMES_MINA), body, skin, hair, hairColor, outfit: pk(OUTFITS), hat, hatColor: pk(HAT_COLORS) };
}
