// Catálogo da autopeças. Dono: lógica. Preços em reais (escala de jogo).
export const PARTS = [
  { id: 'oleo',    name: 'Óleo de motor (galão)', price: 28,  desc: 'Galãozinho de óleo 15W40. Cheiro de oficina garantido.' },
  { id: 'filtro',  name: 'Filtro de óleo',        price: 15,  desc: 'Trocou o óleo, troca o filtro. Regra da vó.' },
  { id: 'vela',    name: 'Vela de ignição',       price: 12,  desc: 'Uma vela novinha pra acabar com o motor engasgando.' },
  { id: 'bateria', name: 'Bateria 60Ah',          price: 95,  desc: 'Bateria selada, 60 amperes. Pesada que só.' },
  { id: 'remendo', name: 'Remendo de pneu',       price: 6,   desc: 'Macarrão + cola. Salva o dia de muita gente.' },
  { id: 'pneu',    name: 'Pneu aro 14',           price: 140, desc: 'Pneu novo, de borracharia boa. Pra quando não tem remendo que dê jeito.' },
  { id: 'correia', name: 'Correia do alternador', price: 38,  desc: 'Correia nova acaba com aquele chiado de passarinho.' },
  { id: 'junta',   name: 'Junta do cabeçote',     price: 75,  desc: 'Kit junta com parafusos. Serviço de gente grande.' },
  { id: 'lampada', name: 'Lâmpada de farol H4',    price: 9,   desc: 'Lâmpada halógena. Pega pela base, nunca pelo vidro!' },
  { id: 'filtro_ar', name: 'Filtro de ar',         price: 19,  desc: 'Motor respira melhor, bebe menos. Simples assim.' },
  { id: 'pastilha', name: 'Jogo de pastilhas',     price: 48,  desc: 'Pastilha de freio dianteira. Freio não é lugar de economia.' },
  { id: 'mangueira', name: 'Mangueira do radiador', price: 22, desc: 'Mangueira de borracha reforçada, com abraçadeiras.' },
  { id: 'aditivo', name: 'Aditivo de radiador',    price: 14,  desc: 'Água com aditivo: não ferve, não congela, não enferruja.' },
  { id: 'fusivel', name: 'Fusível (kit)',          price: 4,   desc: 'Cartela de fusíveis de lâmina. Sempre a mesma amperagem do queimado!' },
  { id: 'amortecedor', name: 'Amortecedor dianteiro', price: 160, desc: 'Amortecedor a gás. Acaba com o carro quicando.' },
  { id: 'alternador', name: 'Alternador recondicionado', price: 210, desc: 'Alternador revisado, com garantia de 3 meses.' },
];

export const PART_BY_ID = Object.fromEntries(PARTS.map(p => [p.id, p]));
