// Crachá da oficina: o que o jogador escolhe antes de descer do ônibus. Dono: lógica.
// Cada escolha mexe em alguma coisa do jogo (effect usa as mesmas chaves das melhorias da loja quando dá).

/** O que fazia antes de cair na oficina. effect: vantagem pequena desde o dia 1. */
export const OFICIOS = [
  { id: 'vendas', nome: { mina: 'Vendedora', cara: 'Vendedor' }, dica: 'Cliente aceita orçamento mais salgado e pechincha menos.', effect: { accept: 0.04 } },
  { id: 'engenharia', nome: { mina: 'Estudante de engenharia', cara: 'Estudante de engenharia' }, dica: 'Faro afiado: lê melhor o defeito e o bolso do cliente.', effect: { faro: 1 } },
  { id: 'bico', nome: { mina: 'Vida de bico', cara: 'Vida de bico' }, dica: 'Conhece o desmanche: peça na autopeças sai 15% mais barata.', effect: { pecas: 0.15 } },
  { id: 'influencer', nome: { mina: 'Influencer de bairro', cara: 'Influencer de bairro' }, dica: 'Já chega com um pouco de fama na quebrada.', effect: { startRep: 0.4 } },
  { id: 'app', nome: { mina: 'Motorista de app', cara: 'Motorista de app' }, dica: 'Conhece a rua: chega um cliente a mais por dia.', effect: { clients: 1 } },
];

/** Times inventados (só cores, nenhum time de verdade). rival: o do outro lado da arquibancada. */
export const TIMES = [
  { id: 'capivara', nome: 'Capivara FC', cores: ['#1f7a3a', '#f4efe6'], rival: 'marimbondo' },
  { id: 'marimbondo', nome: 'Marimbondo EC', cores: ['#ffdf00', '#1d1410'], rival: 'capivara' },
  { id: 'tamandua', nome: 'Tamanduá AC', cores: ['#002776', '#f4efe6'], rival: 'siri' },
  { id: 'siri', nome: 'Siri do Mangue', cores: ['#c7453b', '#1d1410'], rival: 'tamandua' },
];

/** O que toca no rádio da oficina (dá pra trocar depois). Cada tipo de cliente curte um estilo. */
export const RADIOS = [
  { id: 'pagode', nome: 'Pagode', },
  { id: 'funk', nome: 'Funk', },
  { id: 'sertanejo', nome: 'Sertanejo', },
  { id: 'rock', nome: 'Rock', },
  { id: 'mpb', nome: 'MPB', },
];

export const OFICIO_BY_ID = Object.fromEntries(OFICIOS.map((o) => [o.id, o]));
export const TIME_BY_ID = Object.fromEntries(TIMES.map((t) => [t.id, t]));
export const RADIO_BY_ID = Object.fromEntries(RADIOS.map((r) => [r.id, r]));

/** Só guarda o que existe (save velho ou mexido não quebra). */
export function fichaValida(f) {
  const x = f && typeof f === 'object' ? f : {};
  return { oficio: OFICIO_BY_ID[x.oficio] ? x.oficio : null, time: TIME_BY_ID[x.time] ? x.time : null, radio: RADIO_BY_ID[x.radio] ? x.radio : null };
}
