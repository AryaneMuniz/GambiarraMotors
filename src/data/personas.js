// Jeito de cada cliente (sorteado por atendimento, por cima do tipo de cliente). Dono: lógica.
// Muda a conversa (chegada, enquanto você olha o carro, no meio do conserto) e um pouco o bolso:
// accept: soma na chance de aceitar o preço; haggle: soma na chance de chorar desconto; tip: soma na chance de gorjeta.
// Marcadores: os mesmos das falas ({chefe}, {apelido}, {nome}…).

export const PERSONAS = [
  { id: 'apressado', name: 'Apressado', weight: 1, accept: .03, haggle: -.15, tip: .05,
    chegada: ['E ó, rapidinho, tá? Tenho compromisso.', 'Quanto tempo demora? Fala que é cinco minutos.', 'Tô com o pisca-alerta ligado na vida, {chefe}. Pressa total.', 'Pode ir fazendo enquanto eu falo, que eu tô atrasado.'],
    espera: ['Já achou? Já achou? Já achou?', 'Tô vendo você pensar. Pensa mais rápido, por favor.', 'Fala logo, {chefe}, que o estacionamento da esquina tá vencendo.'],
    papo: ['Ainda falta muito? Brincadeira… mas falta?', 'Se terminar em dez minutos eu te dou um abraço.', 'Olha o relógio, {chefe}. Olha o relógio.'] },
  { id: 'tagarela', name: 'Tagarela', weight: 1.3, accept: 0, haggle: 0, tip: .05,
    chegada: ['Ah, e antes que eu esqueça: minha cunhada mandou um beijo. Você não conhece ela, mas ela mandou.', 'Sabe que eu sonhei com essa oficina essa noite? Não lembro o que era, mas era aqui.', 'Rapaz, você não sabe o que aconteceu no caminho… depois eu te conto. Na verdade, agora.'],
    espera: ['Enquanto você olha, deixa eu te contar da minha vizinha…', 'E aí, já sabe o que é? Eu acho que é mau-olhado, mas você que sabe.', 'Sabia que meu primeiro carro era azul? Não tem nada a ver, mas lembrei.'],
    papo: ['…aí ela falou pra ele, ele falou pra ela, e no fim ninguém foi no churrasco. Tá ouvindo?', '…e foi assim que eu perdi a dentadura no rio. Mas isso é outra história.', 'Você tem quantos anos? Parece mais novo. Ou mais velho. Tô falando por falar.'] },
  { id: 'desconfiado', name: 'Desconfiado', weight: 1, accept: -.08, haggle: .1, tip: -.05,
    chegada: ['Vou ficar aqui olhando, tá? Nada pessoal.', 'Da última vez trocaram uma peça boa por uma ruim. Você não vai fazer isso, né?', 'Quero ver tudo o que você mexer. Tudo.'],
    espera: ['Mostra aí o que você achou. Quero ver com meus olhos.', 'Hmm. Tem certeza? Eu pesquisei na internet.', 'Isso aí não é desculpa pra cobrar mais, né?'],
    papo: ['Essa peça aí é nova mesmo? Tem nota?', 'Tô de olho, hein. Com carinho, mas de olho.', 'Por que fez esse barulho? Isso é normal?'] },
  { id: 'folgado', name: 'Folgado', weight: 1, accept: 0, haggle: .2, tip: -.1,
    chegada: ['Já que eu tô aqui, dá uma lavadinha nela também? De cortesia.', 'Tem café? E pão de queijo? Não? Tudo bem, eu espero.', 'Coloca na minha conta, que eu pago semana que vem. Ou na outra.'],
    espera: ['Enquanto isso, você passa um paninho no painel? Na faixa, né?', 'Posso carregar o celular aí na tomada? E usar o banheiro? E o wifi?', 'Já aproveita e dá uma olhada no som também. De graça, claro.'],
    papo: ['Você não tem uma cadeira mais confortável não?', 'Ô, {chefe}, tem uma água gelada? E um biscoito?', 'Depois você me dá uma carona até o mercado? É pertinho.'] },
  { id: 'gente_boa', name: 'Gente boa', weight: 1.3, accept: .06, haggle: -.1, tip: .15,
    chegada: ['Trouxe um cafezinho pra você. Tá sem açúcar, não sabia como você gosta.', 'Sem pressa, viu? Faz com calma que eu confio.', 'Que oficina bonita, {chefe}! Tá cada dia melhor.'],
    espera: ['Tranquilo, pode olhar com calma.', 'Você trabalha bem, hein. Dá gosto de ver.', 'Se precisar de alguma coisa, me fala.'],
    papo: ['Você almoçou? Tá trabalhando muito.', 'Vou te indicar pra família toda, viu?', 'Que capricho, {chefe}!'] },
  { id: 'mao_de_vaca', name: 'Mão de vaca', weight: .9, accept: -.12, haggle: .25, tip: -.2,
    chegada: ['Já vou avisando: tô sem dinheiro. Mas quero o serviço completo.', 'Quanto fica? Antes de olhar. Só pra eu me preparar.', 'Vê se não acha muita coisa, tá?'],
    espera: ['Achou só uma coisa, né? Fala que achou só uma.', 'Dá pra consertar só metade? A metade mais barata.', 'Isso tem parcelamento em doze vezes sem juros?'],
    papo: ['Essa peça velha você me devolve? Vou vender no ferro-velho.', 'Não precisa usar peça nova não, usa uma usada boa.', 'Tá contando o tempo? Não conta o tempo.'] },
];
export const PERSONA_BY_ID = Object.fromEntries(PERSONAS.map((p) => [p.id, p]));

// Easter eggs: falas suspeitas que aparecem de vez em quando (1 a cada ~12 clientes), em qualquer tipo de cliente.
export const EASTER_EGGS = [
  'Se alguém perguntar, esse carro tá comigo faz anos, tá?',
  'Não abre o porta-malas não. Tem… é… roupa suja. Muita roupa suja.',
  'O carro é do meu primo. Que eu não conheço. Longa história.',
  'Pode tirar esse adesivo de "vendo" do vidro? Mudei de ideia ontem às três da manhã.',
  'Se o celular tocar e for a Rose, eu não tô aqui.',
  'Você não viu um gato laranja por aí? Ele tava no banco de trás quando eu saí de casa.',
  'Isso aí no banco é bolo de casamento. Não é meu. Não pergunta.',
  'Se achar uma dentadura aí dentro, é do meu sogro. Ele tá procurando faz uma semana.',
  'O GPS fica mandando eu voltar pra casa. Eu não volto.',
  'Tô fugindo da reunião de condomínio. Se perguntarem, eu tô no dentista.',
  'Pode deixar o rádio nessa estação? Às três da tarde toca uma música que é um código. Brincadeira. …Ou não.',
  'Tem uma galinha no porta-malas. Ela é de estimação. O nome dela é Shirley.',
  'Esse carro já foi de um padre, de um mágico e de um vendedor de consórcio. Nessa ordem.',
  'Se aparecer um moço de terno perguntando por mim, fala que eu fui pra Bahia.',
  'Não liga pro cheiro de peixe. Ninguém sabe de onde vem. Ninguém.',
];
