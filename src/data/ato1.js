// Ato 1 — "A conta chegou" (dias 1 a 15): juntar R$ 1.500 do aluguel atrasado até o dia 15. Dono: história.
// Cada evento é uma lista de passos que o main.js toca na tela de conversa:
//   { quem, texto, humor }                       fala de um personagem (quem: id em PERSONAGENS)
//   { eu: texto, humor }                         pensamento/fala do jogador
//   { quem, texto, humor, opcoes: [...] }        escolha; cada opção: { id, label, se?(ctx), efeito?, depois?: [passos] }
//   { faz: 'acao' }                              ação da lógica (game.atoAcao)
// efeito = o mesmo formato de game.historia(): { marcadores, rel, flags }. Ninguém vê os números.
// {nome} vira o nome do jogador. Regra da Ary: nenhuma opção pode ser na cara "a certa".

const pers = (id, name, look) => ({ id, name, look: { ...look, name, retrato: id, sprite: `assets/personagens/${id}_jogo.png` } });

export const PERSONAGENS = {
  cida: pers('dona-cida', 'Dona Cida', { body: 'mina', build: 'gordinho', skin: 3, hair: 'coque', hairColor: '#b8b8b8', roupa: 'blusa', shirt: '#e88aa0', estampa: 'bolinhas', printColor: '#f4efe6', calca: 'saia', pants: '#6b8f5a', tenis: 'chinelo', acess: [] }),
  ronaldo: pers('seu-ronaldo', 'Seu Ronaldo', { body: 'cara', build: 'gordinho', skin: 1, hair: 'topete', hairColor: '#1d1410', roupa: 'botao', shirt: '#a9c9e8', calca: 'reta', pants: '#6b6b6b', tenis: 'sapato', barba: 'bigode', acess: ['corrente', 'relogio'] }),
  kaua: pers('kaua', 'Kauã', { body: 'cara', build: 'magro', skin: 5, hair: 'curto', hairColor: '#1d1410', roupa: 'time', shirt: '#ffdf00', printColor: '#009c3b', calca: 'bermuda', pants: '#3d5a80', tenis: 'tenis_branco', hat: 'bone_tras', hatColor: '#c7453b', acess: [] }),
  ze: pers('ze', 'Zé do Boteco', { body: 'cara', build: 'gordinho', skin: 3, hair: 'careca', hairColor: '#8a8a8a', roupa: 'regata', shirt: '#efe6c8', calca: 'tactel', pants: '#3d5a80', tenis: 'chinelo', barba: 'barba_curta', acess: [] }),
};

export const DIVIDA = { valor: 1500, prazo: 15 };

/** Eventos do Ato 1. momento: 'manha' (antes do primeiro cliente) ou 'fim' (depois do resumo do dia). */
export const EVENTOS_ATO1 = [
  { id: 'cida-cafe', dia: 1, momento: 'fim', quem: 'cida', passos: [
    { quem: 'cida', humor: 'feliz', texto: 'Ô de casa! Trouxe um cafezinho pra inaugurar. Você é o neto do Juca, né? Tem a cara dele quando tá devendo.' },
    { quem: 'cida', humor: 'neutro', texto: 'Aquele homem consertava até rádio de pilha de graça. Só não consertava a própria vida.', opcoes: [
      { id: 'devia', label: 'O tio devia pra senhora também?', efeito: { flags: { perguntouDividaCida: true } }, depois: [
        { quem: 'cida', humor: 'envergonhado', texto: 'Uns fiados aí… Nada que eu vá cobrar de você. Ainda.' }] },
      { id: 'melhor', label: 'Prazer, vou dar meu melhor aqui.', efeito: { marcadores: { bairro: 1 }, rel: { cida: 1 } }, depois: [
        { quem: 'cida', humor: 'pensando', texto: 'Melhor que o Juca não é difícil. Melhor que o desmanche ali do Ronaldo… aí já quero ver.' }] },
      { id: 'cafe', label: 'Café de graça? Tô dentro.', efeito: { marcadores: { jeitinho: 1 }, rel: { cida: 1 } }, depois: [
        { quem: 'cida', humor: 'feliz', texto: 'De graça hoje. Amanhã é dois reais, que a vida tá cara.' }] },
    ] },
    { quem: 'cida', humor: 'neutro', texto: 'Qualquer coisa, a quitanda é ali do lado. A gente aqui se ajuda. Quando quer.' },
  ] },

  { id: 'ronaldo-cartao', dia: 3, momento: 'manha', quem: 'ronaldo', passos: [
    { quem: 'ronaldo', humor: 'feliz', texto: 'Bom dia, bom dia! Ronaldo, do desmanche aqui da esquina. Vim só conhecer a cara nova da oficina.' },
    { quem: 'ronaldo', humor: 'feliz', texto: 'O Juca era um irmão pra mim. Um irmão que me devia, mas um irmão.' },
    { quem: 'ronaldo', humor: 'neutro', texto: 'Olha, toma meu cartão. Se apertar, me liga. Eu resolvo rapidinho, sem papelada.', opcoes: [
      { id: 'guardar', label: 'Guardar o cartão no bolso.', efeito: { flags: { cartaoRonaldo: true }, rel: { ronaldo: 1 } }, depois: [
        { quem: 'ronaldo', humor: 'feliz', texto: 'Isso! Gente esperta guarda contato. Nunca se sabe, né?' }] },
      { id: 'terreno', label: 'O senhor quer comprar o terreno, né?', efeito: { flags: { cartaoRonaldo: true, confrontouRonaldo: true }, marcadores: { fama: 1 } }, depois: [
        { quem: 'ronaldo', humor: 'surpreso', texto: 'Comprar? Eu? Quem te disse isso?' },
        { quem: 'ronaldo', humor: 'feliz', texto: 'Hahaha! Querer, todo mundo quer alguma coisa. Fica com o cartão mesmo assim.' }] },
      { id: 'devolver', label: 'Obrigado, mas não vou precisar.', efeito: { flags: { devolveuCartao: true }, rel: { ronaldo: -1 }, marcadores: { fama: 1 } }, depois: [
        { quem: 'ronaldo', humor: 'desconfiado', texto: 'Não vai precisar… Tá bom. O Juca também dizia isso.' }] },
    ] },
  ] },

  { id: 'kaua-aprender', dia: 5, momento: 'manha', quem: 'kaua', passos: [
    { quem: 'kaua', humor: 'envergonhado', texto: 'E aí… Você que é o novo dono? Eu ficava aqui com o Seu Juca, passando ferramenta.' },
    { quem: 'kaua', humor: 'feliz', texto: 'Eu sei trocar pneu em quatro minutos! Três, se ninguém tiver olhando.' },
    { quem: 'kaua', humor: 'pensando', texto: 'Posso ficar por aqui? Eu quero aprender de verdade.', opcoes: [
      { id: 'gratis', label: 'Pode ficar, mas não tenho como pagar.', efeito: { flags: { kauaFica: true }, rel: { kaua: 1 }, marcadores: { bairro: 1 } }, depois: [
        { quem: 'kaua', humor: 'feliz', texto: 'Tranquilo! Minha mãe vai falar que é exploração, mas tranquilo.' }] },
      { id: 'pagar', label: 'Pode, e te pago R$ 10 por dia.', efeito: { flags: { kauaFica: true, kauaPago: true }, rel: { kaua: 2 } }, depois: [
        { quem: 'kaua', humor: 'surpreso', texto: 'Sério?! Dez conto?! Vou contar pra rua inteira!' }] },
      { id: 'nao', label: 'Agora não dá, Kauã.', efeito: { flags: { kauaRecusado: true }, rel: { kaua: -1 }, marcadores: { grana: 1 } }, depois: [
        { quem: 'kaua', humor: 'triste', texto: 'Ah… Beleza. Se mudar de ideia, eu moro ali na viela.' }] },
    ] },
  ] },

  { id: 'postal-juca', dia: 8, momento: 'manha', passos: [
    { eu: 'Chegou um cartão-postal. Na frente, uma praia de água verde. Atrás, a letra torta do Tio Juca:', humor: 'surpreso' },
    { eu: '"Aqui é tudo lindo e ninguém me conhece. Isso é o melhor. Não fala pro Ronaldo onde eu tô. Nem se ele sorrir. Principalmente se ele sorrir."', humor: 'pensando' },
  ] },

  { id: 'carta-divida', dia: 10, momento: 'manha', passos: [
    { eu: 'Debaixo da porta, um envelope pardo com carimbo de cartório. "Comunicamos que o crédito do aluguel em atraso foi cedido a RONALDO DESMANCHES ME."', humor: 'surpreso' },
    { eu: 'Ou seja: os R$ 1.500 agora são devidos pro Seu Ronaldo. Ele comprou a dívida do tio.', humor: 'desconfiado' },
    { faz: 'dividaRonaldo' },
  ] },

  { id: 'ze-ajuda', dia: 12, momento: 'fim', quem: 'ze', passos: [
    { quem: 'ze', humor: 'feliz', texto: 'Ô, {nome}! Zé, do boteco. Sei de tudo, viu? Aqui no bairro notícia corre mais que carro.' },
    { quem: 'ze', humor: 'pensando', texto: 'Dívida com o Ronaldo é que nem cachaça ruim: quanto mais demora, pior fica. Bora resolver isso?', opcoes: [
      { id: 'rifa', label: 'Topar fazer uma rifa no bar.', efeito: { flags: { rifa: true }, rel: { ze: 1 }, marcadores: { jeitinho: 1 } }, depois: [
        { quem: 'ze', humor: 'feliz', texto: 'Rifa de uma revisão completa! Eu vendo os números, você faz o serviço pro ganhador. Sexta eu te passo o dinheiro.' }] },
      { id: 'vaquinha', label: 'Pedir uma vaquinha pro bairro.', se: (c) => (c.marcadores.bairro || 0) >= 2, efeito: { flags: { vaquinha: true }, marcadores: { bairro: 1 } }, depois: [
        { quem: 'ze', humor: 'surpreso', texto: 'Olha… Você já tem crédito com o pessoal. A Cida põe a lata no balcão hoje mesmo.' }] },
      { id: 'sozinho', label: 'Valeu, Zé, mas me viro sozinho.', efeito: { flags: { sozinho: true }, marcadores: { fama: 1 }, rel: { ze: -1 } }, depois: [
        { quem: 'ze', humor: 'desconfiado', texto: 'Orgulho é bonito. Não paga boleto, mas é bonito.' }] },
    ] },
  ] },

  { id: 'dobrado', dia: 13, momento: 'manha', se: (c) => c.falta > 0, passos: [
    { eu: 'Faltam dois dias pro prazo e ainda falta {falta}. Dá pra abrir mais cedo e fechar mais tarde…', humor: 'pensando', opcoes: [
      { id: 'sim', label: 'Trabalhar dobrado até o dia 15.', efeito: { flags: { dobrado: true }, marcadores: { grana: 1 } }, depois: [
        { faz: 'dobrar' },
        { eu: 'Café forte e porta aberta. Vai vir mais cliente, mas vai ser na correria.', humor: 'bravo' }] },
      { id: 'nao', label: 'Manter o ritmo de sempre.', efeito: { flags: { ritmoNormal: true } }, depois: [
        { eu: 'Serviço bem feito vale mais que serviço rápido. Tomara que o Ronaldo concorde.', humor: 'pensando' }] },
    ] },
  ] },

  { id: 'cobranca', dia: 15, momento: 'fim', quem: 'ronaldo', passos: [
    { faz: 'receberAjuda' },
    { quem: 'ronaldo', humor: 'feliz', texto: 'Dia quinze! Dia de acertar as contas, {nome}. Nada pessoal, viu? Negócio é negócio.' },
    { quem: 'ronaldo', humor: 'neutro', texto: 'São R$ 1.500. Como a gente faz?', opcoes: [
      { id: 'pagar', label: 'Pagar tudo agora.', se: (c) => c.dinheiro >= c.divida, efeito: { flags: { pagouSozinho: true }, marcadores: { fama: 1 } }, depois: [
        { faz: 'pagar' },
        { quem: 'ronaldo', humor: 'surpreso', texto: 'Tudo? Em dinheiro? …Olha só. O Juca nunca fez isso.' },
        { quem: 'ronaldo', humor: 'desconfiado', texto: 'Parabéns. A gente ainda vai se falar muito.' }] },
      { id: 'parcelar', label: 'Parcelar com o senhor.', efeito: { flags: { parcelou: true }, rel: { ronaldo: 1 }, marcadores: { grana: -1 } }, depois: [
        { faz: 'parcelar' },
        { quem: 'ronaldo', humor: 'feliz', texto: 'Parcelar! Agora sim a gente tá conversando. Um jurinho camarada e fica tudo em família.' },
        { quem: 'ronaldo', humor: 'neutro', texto: 'Fica {parcela} até o dia 40. Eu passo aqui pra lembrar. Eu sempre passo.' }] },
      { id: 'favor', label: 'Não tenho. O que o senhor quer?', se: (c) => c.dinheiro < c.divida, efeito: { flags: { favorRonaldo: true }, rel: { ronaldo: 1 }, marcadores: { jeitinho: 1 } }, depois: [
        { quem: 'ronaldo', humor: 'pensando', texto: 'Hmm… Vamos fazer assim: eu esqueço essa dívida. E um dia eu te peço um favorzinho. Unzinho só.' },
        { quem: 'ronaldo', humor: 'feliz', texto: 'Não precisa fazer essa cara. Favor entre amigos, ué.' },
        { faz: 'perdoar' }] },
    ] },
  ] },
];
