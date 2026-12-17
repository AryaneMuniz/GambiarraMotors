// Bolso do cliente: quanto dinheiro ele tem e se é trambiqueiro. Dono: lógica.
// O jogador vai lendo isso pelas pistas (roupa, carro, jeito de falar) e pelo "faro", que melhora com a fama.

export const BOLSOS = {
  duro: { name: 'Bolso apertado', accept: { barato: 0.02, justo: -0.08, caro: -0.28 } },
  normal: { name: 'Bolso normal', accept: { barato: 0, justo: 0, caro: 0 } },
  cheio: { name: 'Parece ter grana', accept: { barato: 0, justo: 0.05, caro: 0.22 } },
};
// chance de cada bolso por tipo de cliente [duro, normal, cheio]
export const BOLSO_ODDS = {
  tiozao: [0.25, 0.5, 0.25], motorista_app: [0.5, 0.45, 0.05], dona_cida: [0.4, 0.5, 0.1], patricinha: [0.02, 0.28, 0.7],
  taxista: [0.4, 0.5, 0.1], entregador: [0.6, 0.38, 0.02], fazendeiro: [0.15, 0.4, 0.45], influencer: [0.1, 0.4, 0.5],
  pastor: [0.35, 0.45, 0.2], torcedor: [0.4, 0.5, 0.1], drag: [0.2, 0.45, 0.35], vovo_hidro: [0.35, 0.5, 0.15],
  funkeiro: [0.35, 0.4, 0.25], estatua: [0.7, 0.28, 0.02], marombeiro: [0.3, 0.5, 0.2], roqueiro: [0.4, 0.45, 0.15],
  palhaco: [0.75, 0.23, 0.02], noiva: [0.1, 0.4, 0.5], surfista: [0.45, 0.45, 0.1],
};
export const CARROS_CAROS = ['suv-luxury', 'suv', 'hatchback-sports'];
// chance de ser trambiqueiro, pelo jeito do cliente
export const TRAMBIQUE_ODDS = { folgado: 0.3, mao_de_vaca: 0.22, tagarela: 0.1, apressado: 0.1, desconfiado: 0.04, gente_boa: 0.03 };

// frases que entregam o trambiqueiro (e de vez em quando um honesto fala também, pra deixar na dúvida)
export const TRAMBIQUE_TELL = [
  'Pago no Pix, pode confiar. Confia, né?',
  'Meu cartão tá dando um probleminha, mas no fim dá certo. Sempre dá.',
  'Se ficar caro eu pago metade agora e metade… depois. Tranquilo?',
  'Sou amigo do dono daqui. Não sou? Bom, vou ser.',
  'Tenho dinheiro, viu. Só não tô com ele aqui agora.',
  'Faz o serviço que o pagamento a gente resolve. A gente sempre resolve.',
];
export const CALOTE = [
  'Ih… o Pix só foi metade. Depois eu mando o resto, palavra!',
  'Toma o que eu tenho aqui. O resto fica pra próxima, beleza? Tchau!',
  'Meu cartão recusou a outra metade. Coisa do banco. Fui!',
  'Metade agora e metade quando eu passar aqui de novo. Juro por tudo.',
];
export const ADIANTADO = {
  pagaTrambique: ['Adiantado? …Tá bom, tá bom. Toma. Que desconfiança, hein.', 'Nossa, que mecânico esperto. Toma aí, tudo certinho.'],
  fogeTrambique: ['Adiantado?! Ah, então deixa, vou ver em outro lugar. Tchau!', 'Hmm… lembrei que tenho um compromisso. Outro dia eu volto!'],
  honesto: ['Adiantado? Tudo bem, toma aqui. Sem problema.', 'Claro! Toma. Pode fazer com calma.'],
};
