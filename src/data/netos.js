// Quem cuida da oficina: 3 netas e 3 netos do Tio Juca (o jogador escolhe um e digita o nome). Dono: lógica.
// sprite: imagem pronta do modelo do jogo (corpo inteiro). look: boneco em pixel usado enquanto a imagem não existe
// (e nos lugares pequenos, tipo o retratinho do painel).
import { fichaValida } from './ficha.js';

export const NETOS = [
  { id: 'neta-1', grupo: 'neta', sprite: 'assets/personagens/neta-1_jogo.webp',
    look: { body: 'mina', build: 'magro', skin: 1, hair: 'longo', hairColor: '#e0b04a', roupa: 'camiseta', shirt: '#f4efe6', calca: 'larga', pants: '#7d9cc0', tenis: 'tenis_branco', acess: [] } },
  { id: 'neta-2', grupo: 'neta', sprite: 'assets/personagens/neta-2_jogo.webp',
    look: { body: 'mina', build: 'magro', skin: 0, hair: 'chanel', hairColor: '#1d1410', roupa: 'camiseta', shirt: '#f4efe6', estampa: 'listras', printColor: '#c7453b', calca: 'larga', pants: '#3d5a80', tenis: 'tenis_preto', acess: [] } },
  { id: 'neta-3', grupo: 'neta', sprite: 'assets/personagens/neta-3_jogo.webp',
    look: { body: 'mina', build: 'medio', skin: 3, hair: 'trancas', hairColor: '#1d1410', roupa: 'camiseta', shirt: '#009c3b', estampa: 'faixa', printColor: '#ffdf00', calca: 'cargo', pants: '#c9b48a', tenis: 'chinelo', acess: [] } },
  { id: 'neto-1', grupo: 'neto', sprite: 'assets/personagens/neto-1_jogo.webp',
    look: { body: 'cara', build: 'forte', skin: 5, hair: 'raspado', hairColor: '#1d1410', roupa: 'regata', shirt: '#f4efe6', calca: 'jogger', pants: '#8a8f96', tenis: 'tenis_branco', acess: ['corrente'] } },
  { id: 'neto-2', grupo: 'neto', sprite: 'assets/personagens/neto-2_jogo.webp',
    look: { body: 'cara', build: 'medio', skin: 2, hair: 'cacheado', hairColor: '#3a2216', roupa: 'florida', shirt: '#2ec4d6', calca: 'reta', pants: '#3d5a80', tenis: 'tenis_branco', acess: [] } },
  { id: 'neto-3', grupo: 'neto', sprite: 'assets/personagens/neto-3_jogo.webp',
    look: { body: 'cara', build: 'magro', skin: 0, hair: 'raspado', hairColor: '#f2e6b0', roupa: 'agasalho', shirt: '#002776', printColor: '#f4efe6', calca: 'tactel', pants: '#1d1410', tenis: 'slide', acess: [] } },
];
export const NETO_BY_ID = Object.fromEntries(NETOS.map((n) => [n.id, n]));
/** Monta o jogador a partir do neto escolhido, do nome digitado e do crachá. */
export function jogadorDe(id, nome, ficha) {
  const n = NETO_BY_ID[id] || NETOS[0];
  return { ...n.look, name: (nome || '').trim() || (n.grupo === 'neta' ? 'Neta' : 'Neto'), neto: n.id, sprite: n.sprite, ficha: fichaValida(ficha) };
}
