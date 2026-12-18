// Rua viva da chegada (pedido da Ary): o cenário vem parado (assets/cenario/escolha-rua.webp, sem bandeirinhas,
// pipa, nuvens, varal e passarinhos) e essas coisas são desenhadas aqui, em pixel art, mexendo.
// Tudo é desenhado numa grade de 448x252 (1 ponto = 1 "pixel" do cenário de 1344x756) e ampliado com pixel duro.
export const RUA_W = 1344, RUA_H = 756;
const P = 3, GW = RUA_W / P, GH = RUA_H / P;

const OUT = '#1d1410';
const BANDEIRAS = ['#ffdf00', '#009c3b', '#ff7aa8', '#2ec4d6', '#e8562a', '#f4efe6', '#7b4bd6'];
const escurece = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = (v) => Math.max(0, Math.min(255, Math.round(v * f))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };

// nuvens desenhadas à mão (L = luz em cima, M = meio, S = sombra embaixo)
const NUVENS_ART = [[
  '..........LLLL..............',
  '........LLMMMMLL.....LLL....',
  '...LLL.LMMMMMMMML..LLMMML...',
  '..LMMMLMMMMMMMMMMLLMMMMMML..',
  '.LMMMMMMMMMMMMMMMMMMMMMMMML.',
  'LMMMMMMMMMMMMMMMMMMMMMMMMMML',
  'SSMMMMMMMMMMMMMMMMMMMMMMMSSS',
  '.SSSSSSMMMMMMSSSSSSSSSSSSSS.',
  '...SSSSSSSSSSSSSSSSSSSSS....',
], [
  '.....LLL.........',
  '...LLMMML..LL....',
  '.LLMMMMMMLLMML...',
  'LMMMMMMMMMMMMMLL.',
  'MMMMMMMMMMMMMMMML',
  'SSMMMMMMMMMMMSSSS',
  '.SSSSSSSSSSSSSS..',
], [
  '.............LLLL...................',
  '.....LLL....LMMMMLL......LLLL.......',
  '...LLMMMLL.LMMMMMMML...LLMMMMLL.....',
  '..LMMMMMMMLMMMMMMMMMLLLMMMMMMMMLL...',
  '.LMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMLL.',
  'LMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMML',
  'SMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMSS',
  '.SSSSMMMMMMMMMSSSSSSSMMMMMMMSSSSSSS.',
  '...SSSSSSSSSSSSSSSSSSSSSSSSSSSSSS...',
]].map((linhas) => ({ w: linhas[0].length, h: linhas.length, pts: linhas.flatMap((l, y) => [...l].map((c, x) => c === '.' ? null : [x, y, c]).filter(Boolean)) }));


// sprite em texto: cada letra é uma cor da paleta ('.' = vazio). shear: entorta as linhas de baixo (vento)
function desenhaArt(px, art, x, y, pal, flip = false, shear = 0) {
  const h = art.length, w = art[0].length;
  for (let r = 0; r < h; r++) {
    const dx = Math.round(shear * (r / (h - 1 || 1)));
    for (let c = 0; c < w; c++) { const ch = art[r][c]; if (ch === '.' || !pal[ch]) continue; px(x + (flip ? w - 1 - c : c) + dx, y + r, pal[ch]); }
  }
}
// bandeirinha retangular com rabo em V (referência da Ary): coluna da direita mais escura
const BANDEIRA_ART = ['CCCCs', 'CCCCs', 'CCCCs', 'CCCCs', 'CCCCs', 'CC.Cs', 'C...s'];
// varal (referência da Ary): camisa de botão, calça jeans e camiseta raglan
const ROUPAS = [
  { art: ['..dd.dd..', '.dlBdBld.', 'dlBBwBBld', 'dlBBwBBbd', 'dBBBwBBbd', '.dBBwBbd.', '.dBBwBbd.', '.dlBwBbd.', '.dBBwBbd.', '.dBBwBbd.', '.dBBwBbd.', '.ddddddd.'],
    pal: { d: '#163a66', B: '#2f6fb5', b: '#1f4f8a', l: '#4a8fd6', w: '#dfe8f2' } },
  { art: ['DDDDDDDDD', 'DLJJJJJjD', 'DJJJLJJjD', 'DJJJjJJjD', 'DLJjDLJjD', 'DLJjDLJjD', 'DLJjDLJjD', 'DLJjDLJjD', 'DLJjDLJjD', 'DLJjDLJjD', 'DLJjDLJjD', 'DLLjDLLjD', 'DDDD.DDDD'],
    pal: { D: '#2b4f7a', J: '#5d8fc9', j: '#3d6fa8', L: '#8db6e0' } },
  { art: ['.rRWWWRr.', 'rRRWWWRRr', 'rRWWWWWRr', '.rWWWWWr.', '..WWWWw..', '..WWWWw..', '..WWWWw..', '..WWWWw..', '..wwwww..'],
    pal: { R: '#d22a3a', r: '#a51d2c', W: '#dcebf5', w: '#b5cde0' } },
];
// gente sentada de perfil, olhando pra direita, SEM rosto (pedido da Ary). Linha 13-14 = coxa no assento, 20 = pé
const SENTADO = [
  '..HHHH....',
  '.HHHHHH...',
  '.HHKKKK...',
  '.HKKKKK...',
  '.HKKKKk...',
  '..kKKk....',
  '...kk.....',
  '.cCCCCC...',
  'ccCCCCCC..',
  'ccCCCCCC..',
  'ccCCCCCC..',
  'ccCCCCCC..',
  'ccCCCCCc..',
  'pPPPPPPPPP',
  'pPPPPPPPPP',
  '.pppppppPP',
  '.......PPp',
  '.......LLl',
  '.......LLl',
  '.......LLl',
  '.......SSS',
];
// cabelo comprido (mulher): cai pelas costas
const CABELO_LONGO = ['..HHHH....', '.HHHHHH...', 'HHHKKKK...', 'HHKKKKK...', 'HHKKKKk...', 'HHkKKk....', 'HH.kk.....', 'HH........', 'H.........'];

export function createRuaViva(fundoImg) {
  const cv = document.createElement('canvas'); cv.width = GW; cv.height = GH;
  const g = cv.getContext('2d');
  const px = (x, y, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); };
  const linha = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / (n || 1), y0 + (y1 - y0) * i / (n || 1), c); };

  const nuvens = [NUVENS_ART[0], NUVENS_ART[1], NUVENS_ART[2], NUVENS_ART[1]].map((f, i) => ({ f, x: [30, 150, 260, 380][i], y: [30, 46, 36, 52][i], v: [0.9, 1.4, 0.7, 1.2][i] }));

  // janelinhas do morro que acendem e apagam: só onde o desenho é parede escura (lido do próprio cenário)
  let janelas = null, ceu = null; // ceu[i] = 1 onde o cenário é céu (nuvem só passa ali, atrás de poste e fio)
  const achaJanelas = () => {
    if (janelas || !fundoImg.complete || !fundoImg.naturalWidth) return;
    janelas = [];
    try {
      const t = document.createElement('canvas'); t.width = GW; t.height = GH; const tc = t.getContext('2d');
      tc.drawImage(fundoImg, 0, 0, GW, GH);
      const d = tc.getImageData(0, 0, GW, GH).data;
      ceu = new Uint8Array(GW * GH);
      for (let k = 0; k < GW * GH; k++) { const r = d[k * 4], gg = d[k * 4 + 1], b = d[k * 4 + 2]; ceu[k] = (r * 0.3 + gg * 0.59 + b * 0.11) > 70 && Math.max(r, gg, b) - Math.min(r, gg, b) > 60 ? 1 : 0; }
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < 900 && janelas.length < 38; k++) {
        const x = 160 + Math.floor(rnd() * 235), y = 63 + Math.floor(rnd() * 28), i = (y * GW + x) * 4;
        const lum = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
        if (lum < 95 && d[i + 2] > d[i + 1]) janelas.push({ x, y, fase: rnd() * 10, vel: 0.3 + rnd() * 0.6 });
      }
    } catch { /* sem leitura do cenário: sem janelinhas */ }
  };

  function bandeirinhas(t) {
    const x0 = 99, y0 = 31, x1 = 403.5, y1 = 31, sag = 16; // amarradas no meio dos postes, abaixo da cruzeta (o alto da tela pode ser cortado)
    const corda = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)];
    for (let u = 0; u <= 1; u += 1 / 330) { const [x, y] = corda(u); px(x, y, '#2a1410'); px(x, y + 1, '#2a1410'); } // corda grossa
    for (const [nx, ny] of [[x0, y0], [x1, y1]]) { g.fillStyle = '#5a3a28'; g.fillRect(Math.round(nx) - 2, ny - 1, 5, 3); g.fillStyle = '#2a1410'; g.fillRect(Math.round(nx) - 2, ny + 1, 5, 1); } // nó dando volta no poste
    const n = 33;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, [cx, cy] = corda(u), cor = BANDEIRAS[i % BANDEIRAS.length];
      const vento = Math.sin(t * 2.3 + i * 0.75) * 1.4 + Math.sin(t * 5.1 + i * 1.9) * 0.5;
      desenhaArt(px, BANDEIRA_ART, cx - 2, cy + 2, { C: cor, s: escurece(cor, 0.78) }, false, vento);
    }
  }

  function pipa(t) {
    const kx = 52 + Math.sin(t * 0.7) * 4 + Math.sin(t * 1.9) * 1.2, ky = 40 + Math.sin(t * 1.1) * 2.5;
    const inc = Math.sin(t * 0.9) * 0.25; // a pipa tomba de leve pros lados
    // o dono da pipa: um moleque na laje da casa rosa (sem rosto), puxando a linha
    const lx = 17, chao = 90, puxa = Math.sin(t * 1.6) > 0.6 ? 1 : 0;
    const mol = ['.HHH.', 'HHHH.', 'HKKK.', '.KKK.', '..k..', 'CCCC.', 'CCCCC', 'CCCC.', 'CCCC.', 'PPPP.', 'PP.P.', 'K..K.', 'K..K.', 'S..SS'];
    desenhaArt(px, mol, lx, chao - mol.length, { H: '#1d1410', K: '#b07a4e', k: '#8e5f3a', C: '#ffdf00', P: '#2a6fb0', S: '#f4efe6' });
    const mx = lx + 6, my = chao - mol.length + 1 - puxa; // mão levantada segurando a linha
    linha(lx + 4, chao - mol.length + 6, mx, my, '#b07a4e'); linha(lx + 4, chao - mol.length + 7, mx, my + 1, '#8e5f3a');
    for (let u = 0; u <= 1; u += 1 / 90) { const x = kx + (mx - kx) * u, y = ky + 6 + (my - ky - 6) * u + Math.sin(u * Math.PI) * 5; if (((u * 90) | 0) % 2 === 0) px(x, y, 'rgba(244,239,230,.8)'); }
    // corpo: losango 9x12 em 4 cores
    const cores = ['#ffdf00', '#2ec4d6', '#ff7aa8', '#009c3b'];
    for (let y = -6; y <= 6; y++) {
      const meia = Math.round(4.5 * (1 - Math.abs(y) / 6.5));
      for (let x = -meia; x <= meia; x++) {
        const rx = Math.round(kx + x + y * inc), ry = Math.round(ky + y);
        const borda = Math.abs(x) === meia || Math.abs(y) === 6;
        px(rx, ry, borda ? OUT : cores[(y < 0 ? 0 : 2) + (x < 0 ? 0 : 1)]);
      }
    }
    // rabiola: balança como corda, com lacinhos
    let ax = kx + 6 * inc, ay = ky + 7;
    for (let i = 1; i <= 16; i++) {
      const bx = kx + 6 * inc + Math.sin(t * 3.2 - i * 0.55) * (i * 0.35), by = ky + 7 + i * 1.6;
      linha(ax, ay, bx, by, '#f4efe6'); ax = bx; ay = by;
      if (i % 4 === 0) { const c = BANDEIRAS[(i / 4) % BANDEIRAS.length]; px(bx - 1, by, c); px(bx + 1, by, c); px(bx - 1, by - 1, c); px(bx + 1, by + 1, c); }
    }
  }

  function nuvensPassando(t) {
    for (const n of nuvens) {
      const x = ((n.x + t * n.v) % (GW + 60)) - 50;
      for (const [cx, cy, parte] of n.f.pts) {
        const X = Math.round(x + cx), Y = n.y + cy;
        if (!ceu || X < 0 || X >= GW || !ceu[Y * GW + X]) continue;
        px(X, Y, parte === 'L' ? '#ffe0c4' : parte === 'S' ? '#e88a96' : '#f7b4a6');
      }
    }
  }

  function varal(t) {
    const x0 = 411, y0 = 66, x1 = 446, y1 = 66, sag = 2, laje = 85; // em cima da casa azul, longe do poste
    for (const xp of [x0, x1]) { g.fillStyle = '#5a3a28'; g.fillRect(xp - 1, y0 - 1, 2, laje - y0 + 1); g.fillStyle = '#3a2418'; g.fillRect(xp, y0 - 1, 1, laje - y0 + 1); g.fillRect(xp - 2, y0 - 1, 4, 1); } // paus do varal
    const corda = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)];
    for (let u = 0; u <= 1; u += 1 / 60) { const [x, y] = corda(u); px(x, y, '#7fb3d6'); }
    [0.2, 0.5, 0.8].forEach((u, i) => {
      const r = ROUPAS[i], w = r.art[0].length, [cx, cy] = corda(u);
      const vento = Math.sin(t * 2.4 + i * 1.4) * 1.2 + Math.sin(t * 6 + i) * 0.3;
      desenhaArt(px, r.art, cx - (w >> 1), cy + 1, r.pal, false, vento);
      for (const dx of [-(w >> 1) + 1, (w >> 1) - 1]) { px(cx + dx, cy - 1, '#e08a2a'); px(cx + dx, cy, '#e08a2a'); px(cx + dx, cy + 1, '#b0641a'); } // pregadores
    });
  }

  function passarinhos(t) {
    for (let i = 0; i < 3; i++) {
      const x = ((t * (9 + i * 2) + i * 140) % (GW + 40)) - 20, y = 34 + i * 8 + Math.sin(t * 1.3 + i) * 2;
      const asa = Math.floor(t * 5 + i) % 2 ? -1 : 1;
      px(x, y, OUT); px(x - 1, y - asa, OUT); px(x + 1, y - asa, OUT); px(x - 2, y - asa * (asa > 0 ? 1 : 0), OUT); px(x + 2, y - asa * (asa > 0 ? 1 : 0), OUT);
    }
  }

  function janelinhas(t) {
    achaJanelas();
    for (const j of janelas || []) {
      const on = Math.sin(t * j.vel + j.fase) > 0.15;
      if (on) px(j.x, j.y, 'rgba(255,214,110,.95)');
    }
  }


  // dois amigos na mesa amarela do Bar do Zé: baralho e cervejinha
  const ret = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  function copo(x, y) { ret(x, y, 2, 3, '#e8a62a'); ret(x, y, 2, 1, '#fff6e0'); px(x + 1, y + 1, '#ffd36a'); }
  function amigo(t, o) {
    const d = o.dir, top = 147, flip = d < 0, W = 10;
    const ox = flip ? o.x - (W - 1) : o.x; // o.x = costas da pessoa
    const balanco = Math.round(Math.sin(t * 1.3 + o.fase) * 0.45);
    const pal = { H: o.cabelo, K: o.pele, k: o.pele2, C: o.camisa, c: escurece(o.camisa, 0.75), P: o.calca, p: escurece(o.calca, 0.75), L: o.canela || o.calca, l: escurece(o.canela || o.calca, 0.75), S: o.chinelo };
    // tronco e cabeça balançam juntos de leve; pernas ficam paradas
    const corpo = SENTADO.slice(0, 13), pernas = SENTADO.slice(13);
    if (o.longo) desenhaArt(px, CABELO_LONGO, ox, top + balanco, pal, flip);
    desenhaArt(px, corpo, ox, top + balanco, pal, flip);
    if (o.longo) desenhaArt(px, CABELO_LONGO.slice(0, 2), ox, top + balanco, pal, flip);
    desenhaArt(px, pernas, ox, top + 13, pal, flip);
    const X = (dx) => flip ? ox + (W - 1 - dx) : ox + dx; // coordenada "pra frente" da pessoa
    const braco = (x0, y0, x1, y1, x2, y2) => { // ombro -> cotovelo (manga) -> mão (pele), 2 px de grossura
      for (const k of [0, 1]) { linha(X(x0), y0 + k, X(x1), y1 + k, o.camisa); linha(X(x1), y1 + k, X(x2), y2 + k, k ? o.pele2 : o.pele); }
    };
    const ombroY = top + 8 + balanco;
    // braço das cartas: cotovelo pra baixo, mão na beira da mesa segurando o leque
    const bater = o.bate ? Math.max(0, Math.sin((t + o.fase) * Math.PI / 2.2)) : 0, sobe = bater > 0.92 ? -3 : 0;
    braco(5, ombroY, 6, ombroY + 3, 10, top + 8 + sobe);
    g.fillStyle = '#f4efe6'; g.fillRect(Math.min(X(10), X(11)), top + 6 + sobe, 2, 3); px(X(11), top + 7 + sobe, '#d63c3c');
    // braço da cerveja: copo na mesa; a cada tanto leva até a boca
    const ciclo = ((t + o.fase * 3) % 7) / 7, bebe = ciclo > 0.78 && ciclo < 0.95;
    if (bebe) { braco(3, ombroY + 1, 5, ombroY + 4, 7, top + 4); copo(X(7) - (flip ? 1 : 0), top + 2); }
    else { braco(3, ombroY + 1, 4, ombroY + 4, 9, top + 9); copo(X(11) - (flip ? 1 : 0), top + 6); }
  }
  const AMIGOS = [
    { x: 356, dir: 1, fase: 0, pele: '#c98a5a', pele2: '#a86e45', camisa: '#f4efe6', calca: '#3d5a9e', canela: '#c98a5a', chinelo: '#2ec4d6', cabelo: '#6b6b6b' },
    { x: 394, dir: -1, fase: 1.7, pele: '#7a4a2e', pele2: '#5e3822', camisa: '#2e9e6a', calca: '#3a3a44', chinelo: '#ffdf00', cabelo: '#141010', longo: true, bate: true },
  ];
  function bar(t) {
    for (const o of AMIGOS) amigo(t, o);
    ret(374, 154, 4, 1, '#f4efe6'); px(375, 153, '#f4efe6'); px(376, 153, '#d63c3c'); // monte de cartas na mesa
  }

  // luzes de verdade (suaves, por cima): bar, poste e a lâmpada da oficina tremendo de leve
  const LUZES = [
    { x: 1025, y: 430, r: 170, cor: '255,200,110', base: 0.16 }, // dentro do Bar do Zé
    { x: 1025, y: 333, r: 150, cor: '255,220,120', base: 0.08 }, // letreiro do bar
    { x: 392, y: 182, r: 70, cor: '255,236,170', base: 0.22 }, // poste da esquerda
    { x: 1128, y: 158, r: 70, cor: '255,236,170', base: 0.22 }, // poste da direita
    { x: 628, y: 405, r: 110, cor: '255,226,150', base: 0.12 }, // lâmpada da oficina
  ];
  function luzes(ctx, ox, oy, s, t) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    LUZES.forEach((l, i) => {
      const tremor = Math.sin(t * 7.3 + i * 2) * 0.25 + Math.sin(t * 13.1 + i) * 0.15 + (Math.sin(t * 0.9 + i * 3) > 0.97 ? -0.6 : 0);
      const a = Math.max(0, l.base * (1 + tremor * 0.35));
      const x = ox + l.x * s, y = oy + l.y * s, r = l.r * s;
      const gr = ctx.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${l.cor},${a})`); gr.addColorStop(1, `rgba(${l.cor},0)`);
      ctx.fillStyle = gr; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    });
    ctx.restore();
  }

  return {
    // desenha só o que mexe, em cima do cenário; (ox, oy, s) = onde o cenário de 1344x756 está na tela
    draw(ctx, ox, oy, s, t) {
      g.clearRect(0, 0, GW, GH);
      janelinhas(t); nuvensPassando(t); passarinhos(t); pipa(t); bandeirinhas(t); varal(t); bar(t);
      ctx.save(); ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cv, ox, oy, RUA_W * s, RUA_H * s);
      ctx.restore();
      luzes(ctx, ox, oy, s, t);
    },
  };
}
