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
];

export const PART_BY_ID = Object.fromEntries(PARTS.map(p => [p.id, p]));
