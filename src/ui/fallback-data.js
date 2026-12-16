// Catálogos de reserva SÓ para a UI não quebrar se src/data/parts.js / upgrades.js ainda não existirem.
// Os oficiais ficam em src/data/ (dono: lógica).
export const PARTS = [
  { id: 'oleo', name: 'Óleo 5W30 (1 L)', price: 35, desc: 'Óleo de motor pra troca. O carro agradece.' },
  { id: 'filtro', name: 'Filtro de óleo', price: 25, desc: 'Sem ele o óleo novo vira óleo velho rapidinho.' },
  { id: 'vela', name: 'Jogo de velas', price: 60, desc: 'Quatro velinhas novas, motor sem engasgo.' },
  { id: 'bateria', name: 'Bateria 60 Ah', price: 320, desc: 'Pra quem não pega nem no tranco.' },
  { id: 'remendo', name: 'Kit remendo', price: 15, desc: 'Macarrão de borracha e cola. Clássico.' },
  { id: 'pneu', name: 'Pneu aro 14', price: 240, desc: 'Quando o remendo já não dá conta.' },
  { id: 'correia', name: 'Correia do alternador', price: 80, desc: 'Acaba com o chiado de manhã cedo.' },
  { id: 'junta', name: 'Junta do cabeçote', price: 180, desc: 'Peça barata, serviço caro. Respeita.' },
];
export const UPGRADES = [
  { id: 'elevador', name: 'Elevador hidráulico', price: 3500, type: 'func', desc: 'Levanta o carro sem macaco. Pneu e serviço por baixo ficam bem mais rápidos.', stats: { rapidez: 4, conforto: 2, reputacao: 2 } },
  { id: 'scanner', name: 'Scanner OBD', price: 900, type: 'func', desc: 'Pluga no carro e dá uma dica do defeito.', stats: { rapidez: 3, reputacao: 2 } },
  { id: 'compressor', name: 'Compressor + parafusadeira', price: 1500, type: 'func', desc: 'Tec-tec-tec! Parafuso sai voando.', stats: { rapidez: 5, conforto: 1 } },
  { id: 'estoque', name: 'Estoque maior', price: 700, type: 'func', desc: 'Prateleira nova pra guardar mais peça.', stats: { rapidez: 1, conforto: 1 } },
  { id: 'multimetro', name: 'Multímetro', price: 150, type: 'func', desc: 'Mede bateria sem adivinhar.', stats: { rapidez: 2 } },
  { id: 'torquimetro', name: 'Torquímetro', price: 400, type: 'func', desc: 'Aperto certinho, sem espanar.', stats: { rapidez: 1, reputacao: 2 }, requires: 'multimetro' },
  { id: 'luz', name: 'Lâmpadas novas', price: 200, type: 'decor', desc: 'Chega de lâmpada piscando.', stats: { conforto: 2, reputacao: 1 } },
  { id: 'pintura', name: 'Pintura da parede', price: 600, type: 'decor', desc: 'Verde-bandeira com faixa amarela.', stats: { conforto: 2, reputacao: 2 } },
  { id: 'piso', name: 'Piso novo', price: 1200, type: 'decor', desc: 'Cimento queimado lisinho.', stats: { conforto: 3, reputacao: 2 } },
  { id: 'azulejo', name: 'Azulejo português', price: 900, type: 'decor', desc: 'Azul e branco, chique de vó.', stats: { conforto: 1, reputacao: 3 } },
  { id: 'placa', name: 'Placa pintada à mão', price: 350, type: 'decor', desc: 'Letreiro de pincel, nada de papelão.', stats: { reputacao: 3 } },
  { id: 'radio', name: 'Rádio novo', price: 250, type: 'decor', desc: 'Mais sambinha, menos chiado.', stats: { conforto: 3 } },
];
