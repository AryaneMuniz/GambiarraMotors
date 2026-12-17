// Sistema de decoração: espaços livres da oficina (medidos na régua da sala, em metros) e o tamanho de cada peça.
// Sala: X -3 (parede esquerda) .. 3 (parede direita), Z 0 (frente da tela) .. 6 (parede do fundo), Y 0 (chão) .. 3.37 (teto).
// Um espaço "along" corre ao longo da parede: comprimento = along, profundidade = deep (quanto entra na sala).
// Dono: lógica (dados puros, sem desenho).

export const DECOR_SLOTS = [
  // chão, encostado nas paredes (fora da vaga do carro, que vai de X -1.35 a 1.35)
  { id: 'chao_janela', kind: 'chao', wall: 'dir', X: 2.98, Z: 2.45, along: 2.1, deep: 0.9, h: 1.2, label: 'Embaixo da janela' },
  { id: 'chao_canto_dir', kind: 'chao', wall: 'dir', X: 2.98, Z: 0.55, along: 0.8, deep: 0.8, h: 1.4, label: 'Canto da frente, à direita' },
  { id: 'chao_esq', kind: 'chao', wall: 'esq', X: -2.98, Z: 4.0, along: 1.3, deep: 0.6, h: 1.4, label: 'Parede da esquerda, entre o galão e o balde' },
  // em cima da bancada (tampo a 0.95 m)
  { id: 'bancada_1', kind: 'bancada', X: -2.61, Z: 5.66, along: 0.42, deep: 0.3, h: 0.5, label: 'Bancada, do lado do quadro' },
  { id: 'bancada_2', kind: 'bancada', X: -1.86, Z: 5.7, along: 0.38, deep: 0.3, h: 0.5, label: 'Bancada, na ponta' },
  // peitoril da janela (tábua de 18 cm a 0,85 m): só coisa fina
  { id: 'peitoril_1', kind: 'bancada', X: 2.91, Z: 1.25, top: 0.85, along: 0.4, deep: 0.18, h: 0.5, label: 'Peitoril da janela, na frente' },
  { id: 'peitoril_2', kind: 'bancada', X: 2.91, Z: 2.85, top: 0.85, along: 0.4, deep: 0.18, h: 0.5, label: 'Peitoril da janela, no fundo' },
  // parede do fundo (Y = centro do espaço, em metros do chão)
  { id: 'parede_dir_alto', kind: 'parede', X: 2.32, Z: 6, Y: 3.0, along: 0.5, deep: 0.1, h: 0.5, label: 'Parede do fundo, no alto à direita' },
  { id: 'parede_dir', kind: 'parede', X: 1.98, Z: 6, Y: 2.12, along: 0.55, deep: 0.1, h: 0.8, label: 'Parede do fundo, ao lado do portão' },
  { id: 'parede_dir_2', kind: 'parede', X: 2.6, Z: 6, Y: 2.12, along: 0.62, deep: 0.1, h: 0.8, label: 'Parede do fundo, acima da geladeira' },
  { id: 'parede_esq_alto', kind: 'parede', X: -2.23, Z: 6, Y: 3.08, along: 0.9, deep: 0.1, h: 0.5, label: 'Parede do fundo, acima do quadro' },
  // em cima do portão, do lado de fora (só o toldo vai aqui)
  { id: 'portao', kind: 'portao', X: 0, Z: 6, Y: 2.43, along: 3.1, deep: 0.1, h: 0.45, label: 'Em cima do portão' },
  // ganchos no teto (pendurado a ~2.1-2.3 m, acima da altura do carro)
  { id: 'teto_esq', kind: 'teto', X: -1.15, Z: 1.9, along: 0.6, deep: 0.6, h: 1.3, label: 'Gancho do teto, perto do portão' },
  { id: 'teto_canto', kind: 'teto', X: -2.14, Z: 1.9, along: 0.6, deep: 0.6, h: 1.3, label: 'Gancho do teto, no canto esquerdo' },
];
export const SLOT_BY_ID = Object.fromEntries(DECOR_SLOTS.map(s => [s.id, s]));

// peças que dá pra mudar de lugar. upgrade = a melhoria que traz a peça. along/deep/h em metros.
export const DECOR_PIECES = [
  { id: 'sofa', upgrade: 'sofa', name: 'Sofá', art: 'o', kind: 'chao', along: 2.0, deep: 0.86, h: 0.78, def: 'chao_janela' },
  { id: 'espada', upgrade: 'espada', name: 'Espada-de-são-jorge', art: 'a', kind: 'chao', along: 0.35, deep: 0.35, h: 0.85, def: 'chao_canto_dir' },
  { id: 'samambaia', upgrade: 'samambaia', name: 'Samambaia', art: 'a', kind: 'teto', along: 0.6, deep: 0.6, h: 1.0, def: 'teto_esq' },
  { id: 'comigo', upgrade: 'comigo', name: 'Comigo-ninguém-pode', art: 'a', kind: 'bancada', along: 0.16, deep: 0.16, h: 0.35, def: 'bancada_2' },
  { id: 'relogio', upgrade: 'relogio', name: 'Relógio', art: 'o', kind: 'parede', along: 0.45, deep: 0.05, h: 0.45, def: 'parede_dir_alto' },
  { id: 'calendario', upgrade: 'calendario', name: 'Calendário', art: 'o', kind: 'parede', along: 0.5, deep: 0.02, h: 0.64, def: 'parede_dir' },
  { id: 'cafezinho', upgrade: 'cafezinho', name: 'Cafezinho', art: 'o', kind: 'bancada', along: 0.25, deep: 0.14, h: 0.35, def: 'peitoril_1' },
  { id: 'camisa', upgrade: 'camisa', name: 'Camisa autografada', art: 'a', kind: 'parede', along: 0.6, deep: 0.05, h: 0.75, def: 'parede_dir_2' },
  { id: 'filtro', upgrade: ['filtro_plastico', 'filtro_barro'], name: 'Filtro de água', art: 'o', kind: 'chao', along: 0.35, deep: 0.35, h: 1.38, def: 'chao_esq' },
  { id: 'sao_cristovao', upgrade: 'sao_cristovao', name: 'São Cristóvão', art: 'o', kind: 'parede', along: 0.3, deep: 0.03, h: 0.4, def: 'parede_esq_alto' },
  { id: 'toldo', upgrade: 'toldo', name: 'Toldo listrado', art: 'o', kind: 'portao', along: 3.0, deep: 0.1, h: 0.4, def: 'portao' },
  { id: 'picole', upgrade: 'picole', name: 'Geladeira de picolé', art: 'a', kind: 'chao', along: 0.9, deep: 0.6, h: 0.85, def: 'chao_esq' },
  { id: 'assento', upgrade: null, name: 'Assento do cliente', art: 'o', kind: 'chao', along: 0.78, deep: 0.8, h: 1.0, def: 'chao_canto_dir' }, // banquinho -> cadeira de bar -> poltrona
  { id: 'radio', upgrade: 'radio', name: 'Rádio', art: 'o', kind: 'bancada', along: 0.38, deep: 0.2, h: 0.22, def: 'bancada_1' },
];
export const PIECE_BY_ID = Object.fromEntries(DECOR_PIECES.map(p => [p.id, p]));

export const GUARDADO = 'guardado';

// cores de fundo da placa de lata (3ª evolução da placa). ink = cor da letra e do contorno.
export const SIGN_COLORS = [
  { id: 'vermelho', name: 'Vermelho', bg: '#b8332a', dark: '#922620', rust: '#7a3a22', ink: '#efe3c6', shadow: '#6e1a14' },
  { id: 'verde', name: 'Verde-escuro', bg: '#2f5e3a', dark: '#244a2d', rust: '#7a5a2a', ink: '#efe3c6', shadow: '#16301c' },
  { id: 'preto', name: 'Preto', bg: '#2b2724', dark: '#1d1a18', rust: '#6a4a2a', ink: '#efe3c6', shadow: '#0e0c0b' },
  { id: 'amarelo', name: 'Amarelo', bg: '#e8b730', dark: '#c99a20', rust: '#9a6a2a', ink: '#2b2422', shadow: '#b8862a' },
  { id: 'azul', name: 'Azul-escuro', bg: '#24406e', dark: '#1b3156', rust: '#6a5a4a', ink: '#efe3c6', shadow: '#101e36' },
];
// palavra do grafite (escolhida uma vez, na compra do grafite)
// combinações de cor do grafite (os tons ficam em oficina-pixel.js)
export const GRAFITE_CORES = [{ id: 'brasil', name: 'Brasil (amarelo e verde)' }, { id: 'fogo', name: 'Fogo (laranja e preto)' }, { id: 'mar', name: 'Mar (azul-piscina e branco)' }, { id: 'verdeagua', name: 'Verde-água (verde e rosa)' }];
export const GRAFITE_WORDS = ['CAXIAS', 'BELFORD ROXO', 'ROCINHA', 'MADUREIRA', 'VIDIGAL', 'BRASIL'];
export const SIGN_COLOR_BY_ID = Object.fromEntries(SIGN_COLORS.map(c => [c.id, c]));
// cor de cada item (decor.cores[id]); antes de escolher, usa a padrão
export const DEFAULT_COLOR = { letreiro: 'vermelho', espada: 'vermelho', samambaia: 'preto', comigo: 'amarelo', relogio: 'preto', calendario: 'vermelho', cafezinho: 'vermelho', filtro_barro: 'preto', sao_cristovao: 'azul', toldo: 'vermelho', picole: 'azul', cadeira_bar: 'vermelho', poltrona: 'verde' };
export const colorOf = (decor, id) => SIGN_COLOR_BY_ID[decor?.cores?.[id]] || SIGN_COLOR_BY_ID[DEFAULT_COLOR[id] || 'vermelho'];

// a peça cabe no espaço? (mesmo tipo de lugar e cabe em comprimento, profundidade e altura)
export function fits(piece, slot) {
  return !!piece && !!slot && piece.kind === slot.kind && piece.along <= slot.along + 1e-6 && piece.deep <= slot.deep + 1e-6 && piece.h <= slot.h + 1e-6;
}

export const owns = (upgrades, piece) => !piece.upgrade || [].concat(piece.upgrade).some((u) => !!upgrades?.[u]); // peça com evolução: vale qualquer nível

// onde cada peça está agora: { slotId: pieceId }. decor = escolhas do jogador { pieceId: slotId | 'guardado' }.
// Escolha válida primeiro; quem não escolheu vai pro lugar padrão (ou pro primeiro espaço livre onde cabe).
export function placement(upgrades = {}, decor = {}) {
  const bySlot = {};
  const mine = DECOR_PIECES.filter(p => owns(upgrades, p));
  const take = (p, sid) => { const s = SLOT_BY_ID[sid]; if (s && !bySlot[sid] && fits(p, s)) { bySlot[sid] = p.id; return true; } return false; };
  const rest = [];
  for (const p of mine) { const want = decor?.[p.id]; if (want === GUARDADO) continue; if (!(want && take(p, want))) rest.push(p); }
  for (const p of rest) if (!take(p, p.def)) DECOR_SLOTS.some(s => take(p, s.id));
  return bySlot;
}

// espaços onde a peça pode ir agora (cabe e está livre, ou é o dela mesmo)
export function freeSlotsFor(pieceId, upgrades, decor) {
  const p = PIECE_BY_ID[pieceId]; if (!p) return [];
  const now = placement(upgrades, decor);
  return DECOR_SLOTS.filter(s => fits(p, s) && (!now[s.id] || now[s.id] === pieceId));
}
