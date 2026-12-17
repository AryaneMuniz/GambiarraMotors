// Brechó da Esquina: roupas que se compram com o dinheiro da oficina.
// O básico vem de graça; o resto chega por fase (dia 1 / dia 12 / dia 25), como a loja.
// Chave de cada peça: "campo:id" (o campo é o do visual: roupa, calca, tenis, hat, acess, estampa).

export const BRECHO = [
  // fase 1: já no começo, baratinho
  { key: 'roupa', id: 'moletom', price: 60, phase: 1 },
  { key: 'roupa', id: 'time', price: 80, phase: 1 },
  { key: 'calca', id: 'jogger', price: 60, phase: 1 },
  { key: 'tenis', id: 'slide', price: 50, phase: 1 },
  { key: 'hat', id: 'bone_tras', price: 40, phase: 1 },
  { key: 'acess', id: 'oculos', price: 50, phase: 1 },
  { key: 'estampa', id: 'sol', price: 30, phase: 1 },
  { key: 'estampa', id: 'bolinhas', price: 30, phase: 1 },
  { key: 'estampa', id: 'listras', price: 30, phase: 1 },
  { key: 'roupa', id: 'vestido', price: 90, phase: 1 },
  { key: 'calca', id: 'saia_longa', price: 70, phase: 1 },
  { key: 'tenis', id: 'sapato', price: 80, phase: 1 },
  { key: 'hat', id: 'tiara', price: 30, phase: 1 },
  // fase 2: dia 12
  { key: 'tenis', id: 'salto', price: 90, phase: 2 },
  { key: 'acess', id: 'perolas', price: 120, phase: 2 },
  { key: 'acess', id: 'lupa', price: 150, phase: 2 },
  { key: 'acess', id: 'nariz', price: 20, phase: 2 },
  { key: 'hat', id: 'veu', price: 200, phase: 3 },
  { key: 'roupa', id: 'agasalho', price: 140, phase: 2 },
  { key: 'roupa', id: 'florida', price: 120, phase: 2 },
  { key: 'roupa', id: 'botao', price: 100, phase: 2 },
  { key: 'calca', id: 'cargo', price: 110, phase: 2 },
  { key: 'calca', id: 'tactel', price: 80, phase: 2 },
  { key: 'calca', id: 'short_jeans', price: 70, phase: 2 },
  { key: 'calca', id: 'saia', price: 70, phase: 2 },
  { key: 'tenis', id: 'sandalia', price: 70, phase: 2 },
  { key: 'tenis', id: 'tenis_preto', price: 150, phase: 2 },
  { key: 'hat', id: 'bandana', price: 40, phase: 2 },
  { key: 'hat', id: 'lenco', price: 40, phase: 2 },
  { key: 'acess', id: 'brinco', price: 60, phase: 2 },
  { key: 'acess', id: 'corrente', price: 90, phase: 2 },
  { key: 'estampa', id: 'numero', price: 50, phase: 2 },
  { key: 'estampa', id: 'bandeira', price: 60, phase: 2 },
  // fase 3: dia 25
  { key: 'roupa', id: 'cropped', price: 90, phase: 3 },
  { key: 'hat', id: 'bone_aba_reta', price: 90, phase: 3 },
  { key: 'hat', id: 'chapeu_palha', price: 80, phase: 3 },
];
export const brechoKey = (key, id) => `${key}:${id}`;
export const BRECHO_BY_KEY = Object.fromEntries(BRECHO.map((c) => [brechoKey(c.key, c.id), c]));
/** Peça do brechó (ou null se é de graça). */
export const brechoItem = (key, id) => BRECHO_BY_KEY[brechoKey(key, id)] || null;
/** O que o visual atual usa e é do brechó (pra save antigo não perder a roupa que já veste). */
export function brechoWorn(look) {
  if (!look) return [];
  const out = [];
  for (const k of ['roupa', 'calca', 'tenis', 'hat', 'estampa']) if (look[k] && brechoItem(k, look[k])) out.push(brechoKey(k, look[k]));
  for (const a of look.acess || []) if (brechoItem('acess', a)) out.push(brechoKey('acess', a));
  return out;
}
