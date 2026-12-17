// Falas dos clientes em PT-BR. Dono: lógica.
// Marcadores trocados pela lógica: {apelido} (apelido do carro), {preco} (ex.: R$ 120),
// {nome} (nome do jogador), {filho} ('meu filho' / 'minha filha', conforme o jogador),
// {chefe} ('chefe'/'chefa'), {querido}, {magro} ('magrinho'/'magrinha'), {moco} ('moço'/'moça'), {rapido} ('rápido'/'rápida').
// Cada arquétipo tem: greeting, complaint{faultId}, price{aceita,chora,recusa}, wrongDiag, service{otimo,ok,ruim}, tip.
// 'comum' é misturado com as falas do arquétipo (mais variedade).

export const DIALOGUES = {
  comum: {
    greeting: [
      'Opa, bom dia! Aqui que é a Gambiarra Motors?',
      'E aí, {chefe}! Tem um tempinho pra {apelido}?',
      'Licença, licença… Me indicaram aqui, falaram que é gente boa.',
      'Bom dia! Vim de guincho de vizinho, mas vim!',
    ],
    complaint: {
      lamp: [
        'Um farol apagou. Ela tá andando de tapa-olho que nem pirata.',
        'O guarda já me parou duas vezes por causa do farol. Me salva, {chefe}!',
        'De noite só um lado acende. Parece que tá piscando pra todo mundo.',
      ],
      airfilter: [
        'Na subida ela perde a força toda. Parece que tá sem fôlego, coitada.',
        'Tá bebendo gasolina que nem time de várzea bebe refri depois do jogo.',
        'Sai uma fumacinha preta quando eu acelero. É normal, né? …Né?',
      ],
      brake: [
        'Quando eu freio faz um IIIIIIH de ferro que arrepia até a alma.',
        'O pedal do freio tá mole, afunda que nem pé na areia.',
        'Pra parar eu tô tendo que planejar com dois quarteirões de antecedência.',
      ],
      radiator: [
        'Tá saindo uma aguinha verde embaixo dela. Será que ela tá chorando?',
        'O ponteiro da temperatura vai lá no vermelho e eu vou junto de nervoso.',
        'Tem um cheirinho doce saindo do motor. Parece bala, mas eu acho que não é bom.',
      ],
      oil: [
        'Acendeu uma luzinha amarela que parece uma lâmpada mágica de gênio. É grave?',
        'O motor tá fazendo um tec-tec-tec seco, tipo máquina de costura nervosa.',
        'Tirei aquela varetinha e saiu um negócio preto que nem café de rodoviária.',
        'Faz uns… dois anos? Três? Que eu não troco o óleo. Isso importa?',
      ],
      spark: [
        'Ela tá tremendo parada no sinal que nem cachorro molhado.',
        'O motor engasga, tosse, parece que tá gripado. Será que é virose?',
        'Quando eu piso, ela dá uns trancos: vai, para, vai, para. Que nem ônibus lotado.',
        'Tá bebendo gasolina que nem camelo depois do deserto e ainda falhando.',
      ],
      battery: [
        'Viro a chave e ela só faz tec-tec-tec e mais nada. Morreu?',
        'De manhã ela não pega nem rezando. Tive que empurrar com o vizinho.',
        'O painel pisca que nem árvore de Natal e depois apaga tudo.',
        'O farol tá fraquinho, parecendo vela de aniversário.',
      ],
      tire: [
        'Ela tá puxando pra direita sozinha, parece que quer ir pra praia.',
        'Toda manhã o pneu tá mais murcho que pastel frio.',
        'Passei num prego na obra da esquina e agora ela faz flap-flap-flap.',
        'O volante tá torto. Eu vou reto e o volante vai pra esquerda.',
      ],
      belt: [
        'Quando liga, faz um chiiiiiiiiado agudo que espanta até gato.',
        'Tem um passarinho preso no motor, juro. Fica piando: piu-piu-piu.',
        'De manhã ela grita que nem chaleira por uns minutos e depois para.',
        'Chia toda vez que eu viro o volante. Os vizinhos já reclamaram.',
      ],
      head: [
        'Sai uma fumaça branca do escapamento que nem chaleira, mesmo no calor.',
        'A água do radiador some! Eu ponho e no outro dia sumiu. Fantasma?',
        'O ponteiro da temperatura sobe que nem preço de tomate.',
        'Fumaça branca, cheiro doce e o motor esquentando. Tá tudo errado, né?',
      ],
    },
    price: {
      aceita: ['Fechado! {preco}, pode mandar ver.', 'Tá bom, tá justo. Pode fazer.', 'Beleza, confio em você. Bora!'],
      chora: ['Ai, {chefe}… faz {preco} que eu fecho agora, vai.', 'Tá puxado, hein… {preco} e não se fala mais nisso?', 'Chorei aqui, viu? Fica {preco}?'],
      recusa: ['Nossa, aí não dá. Vou ver em outro lugar, desculpa.', 'Com esse preço eu compro outro carro! Valeu, tchau.', 'Vou pensar com carinho… lá em casa. Tchau!'],
    },
    wrongDiag: [
      'Hmm… tem certeza? Não parece ser isso não.',
      'Será? Eu não entendo nada, mas acho que não é isso.',
      'Olha, não quero ensinar padre a rezar missa, mas…',
    ],
    repeatDiag: ['Isso aí você já achou, {chefe}! Tem mais coisa?', 'Esse já foi! E o outro problema?'],
    service: {
      otimo: ['Nossa, ficou zero bala! Parece que saiu da loja!', 'Que capricho! Vou indicar pra todo mundo!', 'Ronronando que nem gatinho. Obrigado demais!'],
      ok: ['Tá bom, tá andando. Valeu!', 'Melhorou bastante. Obrigado!', 'Ficou bom, ficou bom. Até a próxima!'],
      ruim: ['Ué… ainda tá meio estranha, hein.', 'Hmm, paguei, mas não sei não…', 'Tá pior que antes? Acho que tá pior que antes.'],
    },
    tip: ['Toma aqui um extra pro cafezinho!', 'Fica com o troco, você merece!'],
  },

  tiozao: {
    greeting: [
      'E aí, campeão! Tudo em cima? Trouxe {apelido} pra uma revisão de leve.',
      'Fala, {chefe}! Domingo tem churrasco lá em casa, e {apelido} precisa estar inteira pra buscar o carvão!',
      'Bom dia, bom dia! Sabe por que o mecânico não joga baralho? Porque ele sempre troca as peças! Hahaha!',
      'Opa! Vim no sapatênis e na fé. {apelido} tá dando trabalho.',
      'Fala, {filho}! Ô calor, hein? Parece a churrasqueira lá de casa.',
    ],
    complaint: {
      lamp: ['Um farol queimou. Ela tá dando aquela piscadinha pro guarda que não é bem-vinda.', 'Só um olho acende, que nem eu depois do almoço de domingo.'],
      airfilter: ['Na subida da ladeira ela perde o gás que nem eu no churrasco às três da tarde.', 'Tá soltando uma fumacinha preta. Igual minha churrasqueira, mas sem a linguiça.'],
      brake: ['Quando eu freio sai um grito que parece minha sogra vendo a conta de luz.', 'O freio tá mole, mole. Pra parar eu rezo e jogo o pé com fé.'],
      radiator: ['Tá pingando uma água verde embaixo dela. Será que ela tá com vontade?', 'O ponteiro da temperatura sobe mais que o preço da cerveja no verão.'],
      oil: ['Ela tá fazendo um tec-tec-tec que parece o tamborim da escola de samba. Mas desafinado.', 'Acendeu uma luz no painel que parece um bule. Bule! Vai fazer café, {apelido}?'],
      spark: ['Ela tá engasgando igual eu quando como farofa sem refri.', 'Tremendo no sinal que nem pudim. Pudim é bom, carro tremendo não.'],
      battery: ['Fui buscar a carne e ela não pegou. A carne quase estragou, campeão!', 'Só faz tec-tec-tec e morre. Parece eu depois da feijoada.'],
      tire: ['Passei por cima de um espeto de churrasco, acho. Ela tá mancando.', 'Tá puxando pro lado do açougue. Ela sabe o caminho, mas não precisa exagerar.'],
      belt: ['Liga e grita que nem minha sogra quando o Flamengo perde. Iiiiiiih!', 'Tem um chiado que parece a panela de pressão do feijão.'],
      head: ['Sai mais fumaça dela do que da minha churrasqueira, e olha que a minha é boa!', 'Fumaça branca, campeão. Branca! Parece que tão elegendo papa no meu escapamento.'],
    },
    price: {
      aceita: ['{preco}? Fechou! É o preço de dois quilos de picanha, mas fechou.', 'Tá justo, campeão. Manda bala!', 'Beleza! Depois passa lá em casa domingo, vai ter costela.'],
      chora: ['Ô, campeão, faz {preco} que eu te trago uma linguiça da boa.', 'Aí pesou… {preco} e eu te conto mais três piadas de graça.', 'Faz {preco} pra este velho amigo que você acabou de conhecer!'],
      recusa: ['Aí não, campeão! Por esse preço eu faço churrasco pro bairro inteiro.', 'Eita! Vou ali no meu cunhado, que ele "entende de carro".', 'Tá maluco? Isso é preço de restaurante chique! Tchau, tchau.'],
    },
    wrongDiag: ['Ih, campeão, acho que você errou o corte da carne. Não é isso não.', 'Tem certeza? Meu cunhado falou que não é isso. E ele nunca acerta, então…', 'Hmm, aí não, {chefe}. Olha de novo com carinho.'],
    service: {
      otimo: ['Ficou uma beleza, campeão! Vou falar de você no grupo da família!', 'Tá roncando que nem eu depois do almoço. Perfeito!', 'Isso que é serviço! Domingo cê tá convidado pro churrasco!'],
      ok: ['Tá bom, tá bom. Vai dar pra buscar o carvão.', 'Andou! Valeu, campeão.', 'Ficou bom! Não ficou picanha, mas ficou uma fraldinha honesta.'],
      ruim: ['Ô campeão… ficou que nem carne passada do ponto.', 'Hmm, ela ainda tá esquisita. Vou falar pro meu cunhado olhar.', 'Pagar eu pago, mas que ficou meia-boca, ficou.'],
    },
    tip: ['Toma, campeão, pra cerveja… quer dizer, pro guaraná!', 'Fica com o troco e um abraço de urso!'],
  },

  motorista_app: {
    greeting: [
      'Fala, {chefe}! Rapidinho, por favor, que cada hora parada é corrida perdida.',
      'Bom dia! Tô com 4,92 estrelas e {apelido} quer me derrubar pra 4,8.',
      'E aí! Desliguei o app só pra vir aqui. Me ajuda?',
      'Oi! Passageiro reclamou do barulho e me deu uma estrela. UMA.',
      'Licença! O GPS me trouxe aqui, então deve ser destino.',
    ],
    complaint: {
      lamp: ['Passageiro reclamou que o farol tá apagado. Perdi uma estrela, chefe!', 'Rodo a noite toda com um farol só. Não dá, a avaliação despenca.'],
      airfilter: ['Tá gastando muito, o lucro da corrida tá indo tudo pro tanque.', 'Na subida pro aeroporto ela engasga e o passageiro olha feio pra mim.'],
      brake: ['Freio chiando alto. Passageiro achou que era o rádio e pediu pra mudar de estação.', 'O pedal afunda. Já quase beijei a traseira de um ônibus hoje.'],
      radiator: ['A temperatura subiu no meio de uma corrida de 40 minutos. Suei mais que o motor.', 'Tá deixando poça verde em todo ponto de embarque. Tão achando que é slime.'],
      oil: ['Rodo 300 km por dia e acho que esqueci do óleo uns… seis meses.', 'Acendeu a luz do óleo bem na corrida de aeroporto. Que vergonha.'],
      spark: ['Ela dá umas engasgadas e o passageiro acha que eu tô dirigindo mal.', 'Tá falhando na subida. Passageiro desceu e foi a pé.'],
      battery: ['Desliguei pra almoçar e ela não quis mais ligar. Perdi a corrida dinâmica!', 'Faz tec-tec-tec e nada. Meu celular carrega mais que ela.'],
      tire: ['Tá puxando pro lado e o passageiro achou que era emoção demais.', 'O pneu murchou bem na porta do shopping. Tive que cancelar a corrida.'],
      belt: ['Chia tanto que o passageiro perguntou se tinha um pássaro no carro.', 'Liga o ar e ela grita. O passageiro me deu nota baixa por "barulho de bicho".'],
      head: ['Saiu fumaça branca no meio da corrida. O passageiro saiu correndo!', 'Esquentando direto e sumindo água. Não posso ficar parado, {chefe}!'],
    },
    price: {
      aceita: ['{preco}. Tá, dá umas 8 corridas. Fechado.', 'Beleza, pode fazer. Mas capricha, hein?', 'Fechou! Já tô no prejuízo mesmo, bora.'],
      chora: ['{chefe}, a taxa do app tá me matando… faz {preco}?', 'Hoje a dinâmica tá baixa… {preco} e eu fecho agora.', 'Faz {preco} e eu deixo 5 estrelas pra você no mapa.'],
      recusa: ['Aí não dá. É minha semana inteira de corrida.', 'Vou ter que rodar mais um pouco assim mesmo. Valeu!', 'Muito caro pra mim agora, desculpa. Tamo junto.'],
    },
    wrongDiag: ['Hmm, acho que não… e o relógio tá correndo, {chefe}!', 'Será? Não parece não. Cada minuto aqui é uma corrida perdida!', 'Ixi, errou o trajeto. Recalculando rota…'],
    service: {
      otimo: ['Cinco estrelas pra você! Nota máxima!', 'Tá rodando lisinho. Agora vai dar pra fazer o dobro de corrida!', 'Perfeito! Vou mandar os colegas do app tudo pra cá.'],
      ok: ['Tá bom, dá pra rodar. Valeu!', 'Melhorou! Quatro estrelas.', 'Deu certo. Bora pra rua!'],
      ruim: ['Hmm… três estrelas, {chefe}. Tô sendo generoso.', 'Ainda tá estranha. Vou ter que voltar, e isso é corrida perdida.', 'Uma estrela. Desculpa, mas é verdade.'],
    },
    tip: ['Toma uma gorjetinha, que nem os passageiros bons fazem!', 'Tá aqui um extra. Gorjeta pelo app não existe, mas aqui existe!'],
  },

  dona_cida: {
    greeting: [
      'Bom dia, {filho}! Trouxe um bolo de fubá pra você. Come, tá {magro}!',
      'Ai, {filho}, que bom que abriu. {apelido} tá dodói.',
      'Oi, {querido}! Vim devagarinho, a 30 por hora, pra não forçar {apelido}.',
      'Bênção, {filho}! Meu neto mandou eu vir aqui. Disse que você é de confiança.',
      'Licença, {filho}… Aqui é a oficina ou a farmácia? A vista não ajuda.',
    ],
    complaint: {
      lamp: ['Meu neto falou que o farol tá queimado. Eu nem dirijo de noite, mas vai que precisa.', 'Um farolzinho apagou. Ela tá parecendo meu gato caolho, o Bartolomeu.'],
      airfilter: ['Ela tá fraquinha na subida da igreja. Parece eu depois da procissão.', 'Tá saindo uma fumaça escura. Será que ela tá fumando escondido, {querido}?'],
      brake: ['Faz um barulho de unha no quadro quando eu freio. Me arrepia toda.', 'O freio tá esquisito, {filho}. Eu piso e ela demora pra obedecer, que nem meu neto.'],
      radiator: ['Tem uma aguinha verde embaixo dela. Achei que era o regador vazando.', 'Ela esquenta que nem panela de pressão. Já tô com medo de apitar.'],
      oil: ['Meu falecido marido trocava o óleo. Depois que ele foi, ninguém trocou mais. Faz uns cinco anos.', 'Acendeu uma luzinha vermelha que parece um regador. Vou regar as plantas?'],
      spark: ['Ela tá tremendo que nem eu no inverno, {filho}.', 'Tá tossindo, coitadinha. Será que é friagem?'],
      battery: ['Fui pra missa e ela não quis ligar na volta. Fiquei rezando dentro do carro.', 'Ela faz um tec-tec-tec e não liga. Igual meu marca-passo, só que ao contrário.'],
      tire: ['Ela tá meio torta, {filho}. Eu também, mas ela é mais nova.', 'Um moço buzinou e gritou que meu pneu tava murcho. Achei que tava me paquerando.'],
      belt: ['Ela chia que nem chaleira quando liga. Eu até fui ver se tinha água no fogo.', 'Tem um passarinho cantando no motor. Achei bonito, mas meu neto disse que não é normal.'],
      head: ['Sai uma fumacinha branca, parece incenso. Mas acho que não é bênção não.', 'A água some, a fumaça sobe e o ponteiro vai lá pro vermelho. Tá com febre, {filho}?'],
    },
    price: {
      aceita: ['{preco}? Tá bom, {filho}. Deus te pague. Quer dizer, eu te pago.', 'Pode fazer, {querido}. Confio em você.', 'Tá certo! Depois te trago um pudim.'],
      chora: ['Ai, {filho}, aposentadoria é pouquinha… faz {preco} pra vó?', 'Faz {preco} que eu trago bolo toda semana, combinado?', 'Faz {preco}, vai, que a vó te ama.'],
      recusa: ['Ai, {filho}, isso é o valor da minha aposentadoria inteira…', 'Vou pedir pro meu neto ver, tá? Obrigada mesmo assim, viu?', 'Nossa, meu Deus! Tá muito caro, {querido}. Fica com Deus.'],
    },
    wrongDiag: ['Hmm, {filho}, não sei não… mas você que sabe, né?', 'Ai, será? Meu marido dizia que era outra coisa. Mas ele também errava muito.', 'Toma um pedacinho de bolo e olha de novo, {filho}.'],
    service: {
      otimo: ['Ai, que maravilha, {filho}! Vou te colocar nas minhas orações!', 'Tá novinha! Vou contar pra todas as amigas do grupo de oração.', 'Que capricho! Você é um anjo, {filho}.'],
      ok: ['Tá bom, {filho}. Obrigada!', 'Ela tá andando direitinho. Deus te abençoe.', 'Ficou bom, {querido}. Até a próxima!'],
      ruim: ['Ai, {filho}… ainda tá estranha, mas tudo bem. Ninguém é perfeito.', 'Hmm, acho que ela ainda tá dodói, viu?', 'Tá meio ruinzinha ainda… mas não vou brigar com você não.'],
    },
    tip: ['Toma, {filho}, pra comprar um lanche. Tá {magro}!', 'Fica com isso aqui. E leva o resto do bolo!'],
  },

  patricinha: {
    greeting: [
      'Oi, oi! Gente, que oficina… raiz. Amei a vibe.',
      'Bom dia! Meu personal disse que aqui é ótimo. Ele entende de carro? Não sei.',
      'Oi! Dá pra ser rapidinho? Tenho unha às três.',
      'Gente, a {apelido} tá fazendo um barulho nada a ver com ela.',
      'Oiê! Vim aqui porque a concessionária demora um século.',
    ],
    complaint: {
      lamp: ['Um farol apagou e ficou TOTALMENTE assimétrico. Isso não é estético.', 'Tá com um farol só, parece que piscou pra foto. Odeio.'],
      airfilter: ['Ela tá sem força na subida do shopping. Que vergonha na frente do valet.', 'Saiu uma fumacinha preta que estragou meu look branco.'],
      brake: ['O freio faz um barulho tipo unha na lousa, sabe? Insuportável.', 'Pisei no freio e ela demorou. Quase encostei no carro do ex. Imagina.'],
      radiator: ['Tem uma poça verde embaixo. Combina com nada da minha garagem.', 'O ponteirinho vai no vermelho e eu fico nervosa. Vermelho só no batom.'],
      oil: ['Apareceu uma luz no painel que combina zero com o interior. Tira, por favor?', 'O motor tá fazendo um tec-tec-tec tipo salto alto em piso de mármore.'],
      spark: ['Ela tá tremendo, gente. Tipo, vibrando. E não é a massagem do banco.', 'Tá engasgando na saída do condomínio. Os vizinhos viram. Que mico.'],
      battery: ['Ela não liga. Liguei pro meu pai, mas ele também não atendeu.', 'O painel apagou todo, tipo blackout. E o meu carregador por indução?'],
      tire: ['O pneu tá murcho, tipo, sem autoestima nenhuma.', 'Ela tá puxando pro lado, tipo, querendo ir pro shopping sozinha.'],
      belt: ['Ela grita quando liga. Tipo, grito agudo. Não é o meu áudio, é ela.', 'Tem um chiado irritante que não combina com a playlist.'],
      head: ['Saiu fumaça branca e eu achei que era gelo seco de festa. Não era.', 'O carro tá esquentando mais que meu story de férias.'],
    },
    price: {
      aceita: ['{preco}? Ah, tá ótimo, passa no cartão.', 'Pode fazer! Coloca no débito, crédito, sei lá.', 'Super ok. Só não demora, tá?'],
      chora: ['Hm, fica {preco}? Meu pai vai ver a fatura…', 'Faz {preco} que eu marco você nos stories.', 'Tipo, {preco} e tá fechado, pode ser?'],
      recusa: ['Ai, gente, nem a concessionária cobra isso. Tchau, beijo.', 'Vou chamar o seguro, tá? Beijos!', 'Hmm, vou ver com meu pai. Tchauzinho!'],
    },
    wrongDiag: ['Hm, acho que não é isso não, tá? Tipo, sei lá.', 'Gente, você tá chutando? Parece que tá chutando.', 'Não é isso não, eu acho. Mas eu não sei nem onde abre o capô.'],
    service: {
      otimo: ['Gente, ficou perfeita! Vou indicar pro condomínio inteiro.', 'Amei! Ela tá até mais cheirosa.', 'Nossa, impecável. Te sigo de volta!'],
      ok: ['Tá ok, obrigada!', 'Ficou bom, valeu!', 'Hm, tá aceitável. Beijo!'],
      ruim: ['Gente… não. Ainda tá estranho.', 'Paguei, mas vou falar no grupo do condomínio, tá?', 'Sério que é isso? Achei meio nada a ver.'],
    },
    tip: ['Fica com o troco, flor. E compra um ventilador!', 'Toma uma gorjetinha, você foi um amor.'],
  },

  taxista: {
    greeting: [
      'Bom dia! Rapaz, você não sabe quem eu levei ontem no táxi… vou te contar enquanto você olha.',
      'Fala, {chefe}! Trinta anos de praça e {apelido} nunca me deixou na mão. Até ontem.',
      'Bom dia! Sabia que eu já levei um cantor famoso? Não lembro o nome, mas era famoso.',
      'Opa! Vim fugindo do engarrafamento. Conheço todos os atalhos da cidade.',
      'Salve, {chefe}! Uma vez eu vi um disco voador na estrada. Juro. Mas isso é outro causo.',
    ],
    complaint: {
      lamp: ['Farol queimado. Em 30 anos de praça nunca rodei caolho, não vai ser agora.', 'No meu primeiro táxi, farol durava dez anos. Esse aqui não aguenta um.'],
      airfilter: ['Ela tá fraca na subida e bebendo que nem eu no tempo do Carnaval de 88.', 'Na minha época era só soprar o filtro. Hoje acho que nem soprando.'],
      brake: ['Freio chiando. Já ouvi isso em 1994, foi pastilha. Aposto que é pastilha.', 'O pedal tá baixo. Passageiro segurou no puxador com força hoje.'],
      radiator: ['Esquentou no trânsito da Avenida. Fiquei parado que nem estátua de praça.', 'Tá pingando água verde. No meu Opala isso era sinal de mangueira.'],
      oil: ['Na época do meu primeiro táxi, a gente trocava óleo de 3 em 3 mil. Hoje eu esqueço de 30 em 30.', 'Tá batendo seco que nem a porta do meu primeiro carro, um Fusca 72 que eu…, enfim, tá batendo.'],
      spark: ['Ela tá engasgando que nem passageiro que esquece a carteira.', 'Falha na subida, falha na descida. Parece o cunhado do meu compadre, que nunca acerta nada.'],
      battery: ['Ontem ela não pegou no ponto. Os colegas tudo rindo de mim.', 'Faz tec-tec-tec e morre. Tive que pedir pros colegas empurrar.'],
      tire: ['Passei num buraco que tava lá desde o tempo do prefeito retrasado. Murchou.', 'Puxa pra direita. Eu falo que ela gosta de passageiro desse lado.'],
      belt: ['Chia na partida. O passageiro achou que era o rádio fora de sintonia.', 'Tem um piado no motor. Pensei que era um sabiá, mas sabiá não mora em motor.'],
      head: ['Fumaça branca, {chefe}. Igual aquela neblina na serra onde eu vi o disco voador.', 'Tá esquentando e sumindo água. Esse é o causo que eu não queria contar.'],
    },
    price: {
      aceita: ['{preco}. Justo, justo. Pode tocar.', 'Fechado! Enquanto isso eu te conto do dia em que levei uma noiva fugida.', 'Tá certo. Trabalhador entende trabalhador.'],
      chora: ['Faz {preco} que eu te levo de graça uma vez. Tá bom?', 'Taxímetro tá parado, {chefe}… {preco}?', 'Desconto de colega, vai: {preco}.'],
      recusa: ['Rapaz, com isso eu pago a diária do táxi uma semana. Não dá.', 'Vou ali no Seu Nicanor, ele cobra em parcelas.', 'Aí apertou. Fica pra próxima, {chefe}.'],
    },
    wrongDiag: ['Hmm, acho que não… lembra um caso que aconteceu em 98, mas também não era isso.', 'Não é isso não, {chefe}. Trinta anos de praça, eu sinto essas coisas.', 'Errou o caminho, mas tudo bem, eu também já errei. Uma vez fui parar em Minas.'],
    service: {
      otimo: ['Rapaz, ficou melhor que quando saiu da fábrica! Vou espalhar no ponto!', 'Que beleza! Esse serviço vai virar causo.', 'Perfeito! Vou mandar todos os colegas do ponto aqui.'],
      ok: ['Tá bom, dá pra rodar o dia.', 'Ficou direitinho. Valeu!', 'Melhorou! E olha que ela é teimosa.'],
      ruim: ['Hmm… vai virar causo, mas não do jeito bom.', 'Ainda tá estranha, {chefe}. Vou ficar de olho.', 'Já vi serviço melhor em 1987. E pior também, mas melhor.'],
    },
    tip: ['Toma aqui, que nem passageiro bom faz no fim da corrida.', 'Gorjeta de taxista, vale ouro!'],
  },

  entregador: {
    greeting: [
      'Fala, {chefe}! Rapidão, tô com 14 entregas atrasadas!',
      'E aí! Já tá pronto? Brincadeira. Mas dá pra ser rápido?',
      'Opa! O cliente da marmita tá me ligando. Faz o milagre, por favor!',
      'Salve! Corri que nem doido pra chegar antes de fechar.',
      'Bom dia! Tem como fazer enquanto eu espero aqui do lado? Do lado mesmo.',
    ],
    complaint: {
      lamp: ['Farol apagado e eu entrego de noite. Tô no escuro, literalmente.', 'O guarda me parou por causa do farol e o açaí derreteu.'],
      airfilter: ['Ela tá fraca na subida e eu tenho 12 entregas atrasadas.', 'Bebendo gasolina demais, o frete não tá pagando nem o combustível.'],
      brake: ['O freio tá gritando mais que cliente esperando pizza.', 'Pedal mole. Quase atropelei uma bicicleta de outro entregador. Foi mal, colega.'],
      radiator: ['Esquentou no meio da rota. Fiquei parado e o lanche esfriou.', 'Tá deixando poça verde em todo condomínio. Já fui xingado no grupo do prédio.'],
      oil: ['A luz do óleo acendeu faz uma semana, mas não dava tempo de parar.', 'Ela tá batendo tec-tec-tec e o lanche do cliente tá esfriando.'],
      spark: ['Ela tá engasgando em todo semáforo. Perdi três entregas!', 'Treme toda parada, parece que ela também tá com pressa.'],
      battery: ['Ela não pegou depois da entrega. Tive que empurrar com a marmita no banco.', 'O painel apaga e o GPS some. Como é que eu acho as casas?'],
      tire: ['Furou numa rua de terra. Rodei 10 km assim. Desculpa, pneu.', 'Tá puxando pro lado e eu já tô atrasado pros dois lados.'],
      belt: ['Chia alto. O cachorro de um cliente correu atrás de mim por causa do barulho.', 'Tem um piiiiii no motor quando eu acelero. E eu acelero muito.'],
      head: ['Saiu fumaça branca e o pessoal achou que a entrega era de pizza no forno a lenha.', 'Esquentando e sumindo água. Não dá pra parar agora, {chefe}!'],
    },
    price: {
      aceita: ['{preco}! Fechou, só faz rápido!', 'Tá, tá, pode fazer, fechou, bora!', 'Beleza! Paga em Pix? Paga. Bora!'],
      chora: ['Faz {preco}, {chefe}, a taxa de entrega é uma miséria.', '{preco} e eu fecho agora, sem pensar!', 'Ô, faz {preco} que eu te trago um lanche de graça.'],
      recusa: ['Nem a pau, {chefe}. Vou rodar assim mesmo.', 'Aí não dá, é o dinheiro da semana. Fui!', 'Caro demais! Desculpa, tô atrasado. Tchau!'],
    },
    wrongDiag: ['Não é isso não, {chefe}! E o tempo tá correndo!', 'Errou? Sério? Tô atrasadão!', 'Hmm, acho que não… mas acerta logo, pelo amor!'],
    service: {
      otimo: ['Voando! Agora eu bato meta! Valeu demais!', 'Ficou top! Vou mandar a galera da entrega pra cá.', 'Perfeita! Vou entregar até antes do prazo hoje.'],
      ok: ['Beleza, tá rodando! Fui!', 'Tá bom! Valeu, fui, tchau!', 'Melhorou, vai dar pro dia. Fui!'],
      ruim: ['Hmm, ainda tá estranha. E eu perdi tempo à toa.', 'Demorou e não ficou bom… aí complica, {chefe}.', 'Vou ter que voltar amanhã? Sério?'],
    },
    tip: ['Toma uma gorjeta, você foi {rapido}!', 'Fica com o troco. Valeu pela correria!'],
  },

  fazendeiro: {
    greeting: [
      'Bom dia, sô! Vim lá da roça, duas horas de estrada de terra.',
      'Opa, bão? {apelido} aguenta tudo, mas tá pedindo uma ajuda.',
      'Bom dia! Trouxe um queijo da fazenda pra você. Fresquinho!',
      'Licença, {moco}! Aqui que conserta coisa difícil? Que a minha é difícil.',
      'Ô de casa! Ô da oficina! Bom dia, sô.',
    ],
    complaint: {
      lamp: ['Um farol queimou. Na estrada de terra de noite fico mais perdido que boi na neblina.', 'Ela tá com um olho só, que nem a vaca Mimosa depois da briga com o touro.'],
      airfilter: ['Rodei muito na estrada de terra. O filtro deve tá parecendo cupinzeiro, sô.', 'Na subida da serra ela empaca que nem mula teimosa.'],
      brake: ['O freio chia que nem porteira velha, sô.', 'Pedal tá mole igual doce de leite no sol.'],
      radiator: ['Tá pingando uma água verde que nem garapa estragada.', 'Esquentou mais que chapa de fogão a lenha.'],
      oil: ['O óleo tá mais preto que café de coador de pano, sô.', 'Ela tá batendo tec-tec-tec que nem pica-pau no mourão.'],
      spark: ['Ela tá tremendo que nem bezerro recém-nascido.', 'Tá engasgando na subida da serra. E na roça é tudo subida.'],
      battery: ['De manhã cedinho ela não pega. Tive que puxar com o trator.', 'Faz tec-tec-tec e morre. Igual o rádio velho da cozinha.'],
      tire: ['Pisei num toco na estrada e o pneu murchou que nem balão de São João.', 'Ela tá puxando pro lado do pasto. Deve tá com saudade do gado.'],
      belt: ['Ela chia que nem porteira enferrujada, sô.', 'Tem um piado no motor. Acho que um sabiá fez ninho lá dentro.'],
      head: ['Sai fumaça branca que nem fogão a lenha de manhã.', 'A água do radiador some, sô. E não é o gado que tá bebendo.'],
    },
    price: {
      aceita: ['{preco}? Tá bão. Pago em dinheiro vivo.', 'Pode fazer, sô. Serviço bom vale o preço.', 'Fechado! Coisa boa não sai barato.'],
      chora: ['Faz {preco} que eu te dou um queijo e uma linguiça.', 'Ô, sô, a safra foi fraca… {preco}?', '{preco} e eu volto com a caminhonete do meu irmão também.'],
      recusa: ['Uai, aí é caro demais, sô. Prefiro consertar com arame.', 'Com esse dinheiro eu compro um bezerro. Fica pra outra vez.', 'Vixe, não dá não. Bom dia procê!'],
    },
    wrongDiag: ['Uai, acho que não é isso não, sô.', 'Hmm, na roça a gente diria que cê errou o bezerro.', 'Não é isso não. Mas sem pressa, que na roça ninguém corre.'],
    service: {
      otimo: ['Ficou bão demais, sô! Vou falar pra roça inteira!', 'Ô trem bom! Nunca vi ela tão macia.', 'Serviço de primeira! Volto com o queijo semana que vem.'],
      ok: ['Tá bão. Valeu, sô.', 'Ficou direitinho. Brigado!', 'Tá andando, e isso que importa.'],
      ruim: ['Uai… ainda tá ruim, sô.', 'Hmm, não ficou bão não. Meu peão faz melhor com arame.', 'Paguei, mas fiquei meio cabreiro.'],
    },
    tip: ['Toma aqui um agrado, sô!', 'Leva esse dinheirinho e um queijo. Merecido!'],
  },

  influencer: {
    greeting: [
      'Oi, gente! Tô aqui na oficina mais raiz da cidade! Posso gravar você?',
      'E aí, seguidores! Hoje é dia de cuidar da {apelido}! Dá um oi, {chefe}!',
      'Oi! Isso vai virar um reels: "levei meu carro numa oficina de bairro". Topa?',
      'Gente, que estética! Esse lugar é muito aesthetic de um jeito brasileiro!',
      'Oiê! Usa o meu cupom? Brincadeira. Mas posso te marcar?',
    ],
    complaint: {
      lamp: ['Farol queimado! Isso estraga TODA a estética noturna dos meus reels.', 'Tô com um farol só. Meus seguidores acharam que era filtro novo.'],
      airfilter: ['Saiu uma fumaça preta no meio de uma live. Engajamento foi lá em cima, mas né.', 'Ela tá fraquinha na subida. Perdi o pôr do sol pro conteúdo.'],
      brake: ['O freio faz um barulho que estragou o áudio do meu vlog.', 'Pisei no freio e ela não respondeu, tipo meu ex no direct.'],
      radiator: ['Tem uma poça verde embaixo dela. Postei e perguntaram se era slime.', 'O motor esquentou tanto que dava pra fritar ovo. Pensei em fazer um vídeo, mas fiquei com medo.'],
      oil: ['Apareceu uma luz que parece uma lâmpada de gênio. Fiz até enquete nos stories.', 'O motor tá fazendo um ASMR horrível: tec-tec-tec.'],
      spark: ['Ela tá tremendo! Não é filtro de vídeo, é real!', 'Engasga toda vez que eu vou gravar uma cena de direção. Flopou.'],
      battery: ['Ela morreu no meio de uma live. Mil pessoas viram.', 'Faz tec-tec-tec e não liga. Os seguidores votaram que é bateria. Eles acertam?'],
      tire: ['O pneu murchou e o vídeo ficou torto. Literalmente.', 'Tá puxando pra direita. Não é posicionamento político, é o carro.'],
      belt: ['Ela grita quando liga. O áudio ficou estourado em todos os vídeos.', 'Tem um chiado tipo trend de som irritante.'],
      head: ['Saiu fumaça branca e eu achei que era efeito especial. Era o motor.', 'Tá esquentando mais que os meus comentários. E sumindo água.'],
    },
    price: {
      aceita: ['{preco}? Fechou! Vou marcar a oficina!', 'Pode fazer! Vai ser publi espontânea.', 'Topei! Já tô gravando a reação.'],
      chora: ['Faz {preco} que eu divulgo pra 50 mil seguidores?', 'E se for {preco} com permuta de divulgação?', '{preco} e você aparece no meu reels!'],
      recusa: ['Gente, caro demais. Vou fazer enquete pra ver se vale.', 'Hmm, meus seguidores vão achar caro. Passo.', 'Não rola, desculpa! Beijo e se inscreve no canal!'],
    },
    wrongDiag: ['Hmm, o chat tá dizendo que não é isso…', 'Errou! Vou ter que cortar essa parte do vídeo.', 'Gente, acho que não é isso não. Plot twist!'],
    service: {
      otimo: ['MEU DEUS, ficou perfeito! Vou postar AGORA!', 'Isso vai viralizar! Oficina raiz é outro nível!', 'Ficou incrível! Já te marquei, olha!'],
      ok: ['Ficou ok! Vou postar nos melhores amigos.', 'Tá bom! Valeu!', 'Deu certo, ficou bonitinho.'],
      ruim: ['Gente… vou ter que fazer um vídeo de "minha experiência", hein.', 'Não ficou bom não. O chat tá falando mal.', 'Hmm, isso vai pro story de desabafo.'],
    },
    tip: ['Toma uma gorjeta! E segue lá!', 'Fica com o extra! Vai ter publi grátis também.'],
  },

  pastor: {
    greeting: [
      'Paz do Senhor, meu irmão! Deus abençoe essa oficina.',
      'Bom dia! Que a bênção esteja sobre suas mãos e suas ferramentas.',
      'Paz! {apelido} leva os irmãos pro culto. Ela não pode parar.',
      'Bom dia, {filho}! Vim pedir uma ajuda e uma oração pela {apelido}.',
      'Paz, paz! Abençoado dia de trabalho pra você.',
    ],
    complaint: {
      lamp: ['Um farol apagou. Mas a luz que importa é a de dentro, não é, irmão? Mesmo assim, troca.', 'Tô andando com um farol só. Foi um teste de humildade.'],
      airfilter: ['Ela tá sem forças na subida, que nem a congregação depois da vigília.', 'Saiu uma fumaça preta. Repreendi, mas não adiantou.'],
      brake: ['O freio tá gemendo. Já orei, mas acho que precisa de pastilha.', 'O pedal afunda. Glória a Deus que eu sempre dirijo devagar.'],
      radiator: ['Tá saindo água verde embaixo. Será sinal? Acho que é mangueira mesmo.', 'Esquentou no caminho do culto. Tive que esperar com paciência de Jó.'],
      oil: ['Acendeu a luzinha do óleo bem na hora do culto. Foi um teste de fé.', 'O motor tá fazendo tec-tec-tec. Parece o pandeiro do grupo de louvor, mas fora do ritmo.'],
      spark: ['Ela tá tremendo mais que irmão novo na hora de dar testemunho.', 'Tá engasgando. E eu oro, mas ela continua engasgando.'],
      battery: ['Ela não pegou depois do culto. Os irmãos empurraram com muita fé.', 'Faz tec-tec-tec e morre. Até a palavra de ânimo não resolveu.'],
      tire: ['O pneu murchou no caminho do retiro. Sinal de que era pra vir aqui.', 'Ela tá puxando pro lado. Eu sigo pelo caminho reto, mas ela não.'],
      belt: ['Ela chia que nem o microfone da igreja quando chega perto da caixa de som.', 'Tem um apito no motor. Os irmãos acharam que era o hino começando.'],
      head: ['Sai uma fumaça branca que parece incenso, mas nossa igreja nem usa incenso.', 'A água do radiador some. Já orei, agora vim no mecânico.'],
    },
    price: {
      aceita: ['{preco}. Amém! Pode fazer.', 'Tá certo, digno é o trabalhador do seu salário.', 'Fechado! Que Deus multiplique.'],
      chora: ['Faz {preco} pra obra da igreja, meu irmão?', 'Uma oferta de {preco}, pode ser? Pela reforma do templo.', '{preco} e eu te coloco na corrente de oração.'],
      recusa: ['Ai, irmão… não temos esse valor no caixa. Deus proverá outra oficina.', 'Vou orar sobre isso. Fica com Deus!', 'Tá acima do nosso orçamento. Mas Deus te abençoe mesmo assim.'],
    },
    wrongDiag: ['Hmm, acho que não é isso, irmão. Ora e olha de novo.', 'Será? Tenha paciência, a resposta virá.', 'Não parece ser isso. Mas a fé move montanhas, tenta de novo.'],
    service: {
      otimo: ['Glória! Ficou abençoada! Vou anunciar no culto!', 'Que capricho! Deus abençoe suas mãos!', 'Perfeito, irmão! Os irmãos vão vir tudo pra cá.'],
      ok: ['Amém, tá andando. Obrigado!', 'Ficou bom, graças a Deus.', 'Deus te pague, irmão.'],
      ruim: ['Hmm, ainda não tá boa… mas eu perdoo, irmão.', 'Vou orar pela {apelido} de novo, porque ainda tá estranha.', 'Paciência… mas ficou devendo, viu?'],
    },
    tip: ['Uma ofertinha pra você, irmão!', 'Toma, que Deus multiplique!'],
  },

  torcedor: {
    greeting: [
      'Fala, {chefe}! Domingo tem clássico e {apelido} tem que me levar no estádio!',
      'E aí! Viu o jogo ontem? Que roubo! Mas enfim, o carro.',
      'Ôôô! Bom dia! Hoje é dia de vitória, sinto no coração!',
      'Salve, {chefe}! Cê torce pra quem? Responde direito que isso influencia na gorjeta. Brincadeira!',
      'Bom dia! Ela tá mais devagar que o lateral do meu time.',
    ],
    complaint: {
      lamp: ['Um farol queimou. Ela tá jogando com um a menos, chefe!', 'Só um farol acende. Parece o goleiro do meu time: apagado.'],
      airfilter: ['Na subida ela perde o fôlego que nem meu time no segundo tempo.', 'Soltando fumaça preta igual sinalizador de torcida. Mas não tô comemorando.'],
      brake: ['O freio tá apitando mais que juiz ruim.', 'Pedal mole! Freio tá pior que a zaga do meu time.'],
      radiator: ['Esquentou que nem clássico no estádio lotado.', 'Tá pingando água verde. Até que combina com a camisa, mas não pode, né?'],
      oil: ['Ela tá fazendo tec-tec-tec que nem a torcida batendo palma fora do ritmo.', 'Acendeu uma luz no painel. Amarela! Cartão amarelo pra ela!'],
      spark: ['Ela tá tremendo mais que goleiro em pênalti de final.', 'Engasga que nem o atacante do meu time na cara do gol.'],
      battery: ['Ela não pegou depois do jogo. Fiquei no estacionamento até meia-noite.', 'Faz tec-tec-tec e morre. Igual meu time no segundo tempo.'],
      tire: ['Murchou que nem meu time depois do gol de empate.', 'Tá puxando pro lado. Pro lado do rival, ainda por cima!'],
      belt: ['Ela grita quando liga que nem a torcida no gol.', 'Tem um apito no motor que parece o juiz. E o juiz é ruim.'],
      head: ['Sai fumaça branca que nem sinalizador de torcida.', 'Tá esquentando mais que clássico com VAR. E sumindo água!'],
    },
    price: {
      aceita: ['{preco}? É gol! Pode fazer!', 'Fechou, {chefe}! Joga junto!', 'Beleza! Isso é menos que o ingresso da final.'],
      chora: ['Faz {preco} que eu te levo no próximo jogo!', 'Ô, {chefe}, desconto de torcida: {preco}?', '{preco} e eu grito seu nome no estádio!'],
      recusa: ['Aí é falta! Cartão vermelho pro preço!', 'Com isso eu pago o sócio-torcedor do ano. Não dá!', 'Impedimento! Tá caro demais, valeu!'],
    },
    wrongDiag: ['Chutou pra fora, {chefe}! Não é isso não!', 'Na trave! Quase, mas não.', 'Hmm, VAR revisou e não é isso não.'],
    service: {
      otimo: ['GOOOOOL! Ficou perfeita! Craque!', 'Ficou de seleção! Vou indicar pra torcida toda!', 'Isso é jogada de craque! Obrigadão!'],
      ok: ['Empate honesto. Tá bom, valeu!', 'Ficou bom! Vai dar pra ir no jogo.', 'Tá andando. Um a zero, suado, mas é vitória.'],
      ruim: ['Que fase… ficou que nem meu time: sem jogar nada.', 'Tomei gol de bobeira aqui, hein.', 'Hmm, vou pedir revisão no VAR, {chefe}.'],
    },
    tip: ['Toma, craque! Gorjeta de campeão!', 'Fica com o troco, isso é bicho de vitória!'],
  },
};

// Linhas do mecânico/oficina (não são do cliente), usadas pela lógica.
export const SHOP_LINES = {
  missingPart: 'Tá faltando {peca} no estoque. Bora na autopeças?',
  missingTool: {
    multimetro: 'Sem multímetro eu não mexo em bateria, é perigoso. Preciso comprar um na loja de melhorias.',
    torquimetro: 'Junta de cabeçote sem torquímetro? Nem pensar, vai empenar tudo. Preciso comprar um na loja de melhorias.',
  },
  scannerHint: 'O scanner apitou: {dica}',
  lookHint: 'Pensando bem… {dica}',
};

// Reação do cliente quando o diagnóstico está certo (genérico, serve pra todo mundo).
DIALOGUES.comum.rightDiag = [
  'Isso! Faz todo sentido!', 'Nossa, achou rapidinho! E dá pra arrumar?', 'Ah, então era isso! Que alívio.',
  'Eu sabia que era alguma coisa assim! (Não sabia não.)', 'Tá vendo? Quem entende, entende!', 'Ufa! Achou o culpado.',
];
