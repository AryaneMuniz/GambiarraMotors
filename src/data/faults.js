// Defeitos (na ordem em que aparecem como escolha no diagnóstico). Dono: lógica.
// part: peça principal consumida; parts: todas as peças consumidas (qtd 1 cada);
// alt: peças alternativas aceitas no lugar da principal (ex.: pneu no lugar do remendo).
// tool: ferramenta usada (texto); needs: upgrade exigido (ou null); minigame: id do minigame.
// basePrice: mão de obra base (sem peça). carState: como o carro chega.
// hint: o que o scanner/inspeção mostra quando o jogador erra.
export const FAULTS = [
  { id: 'oil', name: 'Óleo velho', symptoms: 'luz do óleo acesa, motor batendo seco, óleo preto que nem café',
    part: 'oleo', parts: ['oleo', 'filtro'], tool: 'chave de bujão e de filtro', needs: null, minigame: 'oil',
    basePrice: 40, carState: { smoke: null, shaking: false },
    hint: 'A luzinha do óleo tá acesa e a vareta saiu quase seca.' },
  { id: 'spark', name: 'Vela ruim', symptoms: 'motor falhando, carro tremendo em marcha lenta, cheiro de gasolina',
    part: 'vela', parts: ['vela'], tool: 'chave de vela', needs: null, minigame: 'spark',
    basePrice: 45, carState: { smoke: 'black', shaking: true },
    hint: 'Scanner: P0301 — falha de ignição no cilindro 1.' },
  { id: 'battery', name: 'Bateria arriada', symptoms: 'não pega de manhã, painel apagando, tec-tec-tec na partida',
    part: 'bateria', parts: ['bateria'], tool: 'multímetro e chave 10', needs: 'multimetro', minigame: 'battery',
    basePrice: 50, carState: { smoke: null, shaking: false },
    hint: 'Scanner: tensão do sistema em 11,2 V. Bateria tá pedindo arrego.' },
  { id: 'tire', name: 'Pneu furado', symptoms: 'pneu murchando, carro puxando pro lado, volante torto',
    part: 'remendo', parts: ['remendo'], alt: { remendo: 'pneu' }, tool: 'macaco, chave de roda e borrifador', needs: null, minigame: 'tire',
    basePrice: 28, carState: { smoke: null, shaking: false },
    hint: 'O pneu dianteiro tá mais baixo que os outros. Dá pra ver no olho.' },
  { id: 'belt', name: 'Correia gasta', symptoms: 'chiado agudo ao ligar, barulho de passarinho, bateria não carrega direito',
    part: 'correia', parts: ['correia'], tool: 'chave do tensor', needs: null, minigame: 'belt',
    basePrice: 60, carState: { smoke: null, shaking: false },
    hint: 'Scanner: carga do alternador oscilando. E esse chiado aí, hein?' },
  { id: 'head', name: 'Junta do cabeçote', symptoms: 'fumaça branca no escapamento, água do radiador sumindo, motor esquentando',
    part: 'junta', parts: ['junta'], tool: 'torquímetro e jogo de soquetes', needs: 'torquimetro', minigame: 'head',
    basePrice: 200, carState: { smoke: 'white', shaking: true },
    hint: 'Scanner: P0217 — superaquecimento. E a água do radiador tá com óleo misturado.' },
  { id: 'lamp', name: 'Lâmpada do farol queimada', symptoms: 'farol apagado de um lado, multa à vista, carro caolho',
    part: 'lampada', parts: ['lampada'], tool: 'mão e paciência', needs: null, minigame: 'lamp',
    basePrice: 18, carState: { smoke: null, shaking: false },
    hint: 'Liga o farol aí: só um olho acendeu.' },
  { id: 'airfilter', name: 'Filtro de ar entupido', symptoms: 'carro fraco na subida, bebendo muito, fumacinha preta',
    part: 'filtro_ar', parts: ['filtro_ar'], tool: 'chave de fenda', needs: null, minigame: 'airfilter',
    basePrice: 22, carState: { smoke: 'black', shaking: false },
    hint: 'Abri a caixa do filtro e saiu poeira que parecia estrada de terra.' },
  { id: 'brake', name: 'Pastilha de freio gasta', symptoms: 'chiado de metal ao frear, pedal mole, demora pra parar',
    part: 'pastilha', parts: ['pastilha'], tool: 'chave de roda e jogo de chaves', needs: null, minigame: 'brake',
    basePrice: 55, carState: { smoke: null, shaking: false },
    hint: 'Ouviu esse chiado de ferro quando ela freou? Pastilha no talo.' },
  { id: 'radiator', name: 'Mangueira do radiador vazando', symptoms: 'poça verde embaixo, motor esquentando, cheiro docinho',
    part: 'mangueira', parts: ['mangueira', 'aditivo'], tool: 'chave de fenda e alicate', needs: null, minigame: 'radiator',
    basePrice: 45, carState: { smoke: 'white', shaking: false },
    hint: 'Tem uma poça esverdeada embaixo dela e o ponteiro da temperatura tá lá em cima.' },
];

export const FAULT_BY_ID = Object.fromEntries(FAULTS.map(f => [f.id, f]));
