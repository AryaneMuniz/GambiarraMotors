# Gambiarra Motors — documento de design (v0.1)

Jogo de navegador, em português do Brasil. Você é mecânico(a) numa oficina de bairro
que começa capenga. Carros chegam, o cliente conta o problema do jeito dele, você
diagnostica, abre o carro, conserta com as mãos (minigames), cobra e vai melhorando
a oficina devagar. Visão em primeira pessoa (POV do mecânico), em 3D.

## Clima: BRAZIL CORE (não é neon!)
- Paleta quente e saturada, luz de fim de tarde: verde-bandeira `#009c3b`, amarelo `#ffdf00`,
  azul `#002776`, azul-piscina `#2ec4d6`, laranja tijolo `#d9622b`, rosa chiclete `#ff7aa8`,
  branco de cal `#f4efe6`, verde-água desbotado `#8fd3c1`.
- Azulejo português (azul e branco), muro chapiscado pintado à mão, porta de enrolar de aço,
  piso de cimento queimado (rachado no começo), placa escrita a pincel, bandeirinhas de festa
  junina, calendário de borracharia, rádio no balcão, garrafa térmica de café, filtro de barro,
  ventilador de parede, Kombi encostada, plantinha em lata de tinta, adesivos na geladeira.
- Luz do sol entrando pela porta (raios, poeira no ar). Sombras macias. Nada de neon.
- O mundo deve parecer vivo: ventilador girando, poeira, carro balançando ao entrar, pássaro
  passando lá fora, cliente gesticulando.
- Original: inspirado em oficinas de jogos de mundo aberto, mas SEM copiar nenhum jogo
  (sem layout, logo, nome ou visual de GTA). Identidade própria brasileira.

### Atualização 16/12 — "hora dourada" (refs 4 e 5 em docs/refs, não versionadas)
- Vibe geral = **pôr do sol**: céu em degradê laranja → rosa → lilás, sol grande e claro, contraluz
  quente, coqueiros em silhueta, carro clássico conversível na orla. Pense em fim de tarde no litoral
  brasileiro (NÃO é neon nem synthwave: é luz natural, ilustração pintada, cores pastel quentes).
- Lá fora da oficina: céu de fim de tarde, sol baixo entrando pela porta, sombras longas.
- **Tela de carregamento/abertura**: cena ANIMADA em loop ("gif"): carro conversível parado na orla
  ao pôr do sol, coqueiros balançando, nuvens andando, brilho do sol pulsando, ondas, guarda-sóis.
  Ilustrada (canvas/SVG procedural), não foto e não cópia de arte de ninguém. Barra "carregando..."
  e título GAMBIARRA MOTORS por cima.
- **Tela de salvar**: ilustração de morro brasileiro com casinhas de tijolo empilhadas, fios
  emaranhados nos postes, pipa no céu, mercadinho na esquina, placa "PARE", céu laranja de fim de
  tarde, traço pintado à mão. Mostra "Salvando..." / "Jogo salvo!". Original, inspirada no clima,
  sem copiar a arte de referência (é de um artista: @ nunca reproduzir textos/pichações dela).

## Laço principal (um dia de trabalho)
1. Manhã: abre a porta de enrolar. Resumo: dinheiro, contas do dia, reputação.
2. Chega um cliente (carro entra na oficina). Diálogo: cliente reclama com gíria e humor
   ("Ó, ela tá fazendo um tec-tec-tec quando eu piso, sabe?").
3. Diagnóstico: o jogador inspeciona (olhar, ouvir o motor, scanner se tiver comprado) e escolhe
   o defeito. Errar custa tempo e reputação.
4. Orçamento: o jogador propõe preço (barato / justo / caro) no diálogo; cliente aceita,
   chora desconto ou vai embora. Peças precisam estar no estoque (comprar na autopeças).
5. Conserto: abre capô / levanta carro / tira roda → minigame do defeito → qualidade 0..1.
6. Entrega: cliente testa, paga, dá gorjeta ou reclama. Reputação sobe/desce.
7. Depois de N clientes (3 no começo) acaba o dia: aluguel, luz, fiado. Progressão difícil:
   no começo sobra pouco; é preciso escolher bem o que comprar.

## Consertos (MVP: 6 minigames, "abrir o bagulho" de verdade)
| id | defeito | o que fazer |
|---|---|---|
| `oil` | óleo velho/baixo | soltar bujão, drenar, trocar filtro, completar até a marca certa da vareta |
| `spark` | vela ruim (motor falhando) | tirar cabos, desrosquear velas, achar a carbonizada, apertar a nova no torque certo |
| `battery` | bateria arriada | medir com multímetro, soltar polo negativo primeiro, trocar, ligar polos certos |
| `tire` | pneu furado | achar o furo com água e sabão, remendar ou trocar, apertar porcas em estrela |
| `belt` | correia gasta/chiando | soltar tensor, alinhar marcas das polias, passar a correia nova, tensionar |
| `head` | junta do cabeçote queimada (fumaça branca) | abrir o cabeçote: tirar parafusos na ORDEM certa, trocar a junta, reapertar em sequência cruzada |

Cada minigame é curto (30–90 s), interativo com mouse e toque, em close 3D, com som.

## Carros (modelos Kenney Car Kit, CC0)
sedan, hatchback-sports, suv, suv-luxury, taxi, van, delivery, truck, police (raro),
ambulance (raro). Cada um com cor, placa brasileira (padrão Mercosul, inventada) e "apelido"
que o cliente usa ("minha Brasília", "o possante").

## Clientes (arquétipos, com diálogos engraçados e respeitosos)
Tiozão do churrasco · Motorista de aplicativo · Dona Cida (vó que dirige devagar) · Patricinha
do condomínio · Taxista contador de causo · Entregador apressado · Fazendeiro · Influencer ·
Pastor da esquina · Torcedor fanático. Cada um com 2–3 linhas por fase (chegada, reclamação,
reação ao preço, reação ao serviço) e escolhas de resposta do jogador.

## Personagem do jogador
Criador simples já no começo: cara ou mina, tom de pele (6), cabelo (estilos + cor),
macacão (cor), boné/lenço/bandana, nome. Aparece em retrato nos diálogos.
Clientes usam o MESMO sistema de retrato com sorteio de traços.

## Progressão da oficina (começa capenga)
Começo: lâmpada piscando, piso rachado, ferramentas básicas, sem elevador (alguns serviços
travados), rádio de pilha chiando. Melhorias compráveis (caras):
- Funcionais: elevador hidráulico (libera `tire` rápido e serviços por baixo), scanner OBD
  (dica no diagnóstico), compressor + parafusadeira (minigames mais rápidos), estoque maior.
- Decoração (sobe gorjeta/reputação): pintura da parede, azulejo, piso novo, placa pintada,
  bandeirinhas, plantas, geladeira de bebida, ventilador, sofá de espera, rádio novo (mais músicas).
Reputação (0–5 estrelas) libera clientes e carros melhores (pagam mais, defeitos mais difíceis).

## Música e som
Sambinha original tocando no rádio da oficina (gerado no código: surdo, tamborim, pandeiro,
agogô, cavaquinho, violão 7 cordas). 3 faixas no começo; mais com rádio melhor.
Efeitos: catraca, ar comprimido, porta de enrolar, motor bom × motor ruim, caixa registradora.

## Fora do escopo agora (ideias futuras da Ary)
Andar de moto pela cidade (jogo Motor Vibing pausado), funcionários, missões, mais roupas.
