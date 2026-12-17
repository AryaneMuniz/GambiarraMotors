# Contexto para continuar o Gambiarra Motors (16/12)

## Quem e como
- Dona: **Ary** (com Y). Fala em português, tom casual. Projeto pessoal.
- Uma coisa de cada vez: ela manda referências por parte (personagens, ambiente, diálogos, menu…) e a gente faz no pique delas.
- Antes de agir: resumo de 1–2 linhas do que vai fazer e por quê.
- **Não chamar subagentes**: gastam muitos tokens. Fazer direto, com poucos screenshots.
- **Nunca excluir ou sobrescrever** arquivo existente sem antes mandar uma frase de confirmação e ela copiar a frase de volta.
- Não copiar logos ou nomes de jogos e marcas existentes. Fusca, Kombi e Gol aparecem como "besouro", "perua" e "quadradinho".
- Commits:
  - Autora `Aryane Muniz`, e-mail `186922399+AryaneMuniz@users.noreply.github.com`.
  - A mensagem termina com `Co-Authored-By: Claude <noreply@anthropic.com>`.
  - `git push` simples funciona.

## Projeto
- Repo: github.com/AryaneMuniz/GambiarraMotors. Site no GitHub Pages: https://aryanemuniz.github.io/GambiarraMotors/
- Jogo de oficina mecânica de bairro, vibe Brasil (sem neon). A oficina é vista de frente, com pôr do sol e o morro pela porta.
- O ciclo de um cliente:
  1. O cliente chega de carro.
  2. Diagnóstico com lente de RAIO-X (minigame).
  3. Orçamento.
  4. Conserto em minigames (óleo, vela, bateria, pneu, correia, cabeçote).
  5. Fim do dia.
  6. Loja de peças e melhorias da oficina.
  7. Salvar e começar o dia seguinte.
- Stack: ES modules estáticos, sem build, canvas 2D. Servidor local: `node tools/serve.mjs 5200`, depois abrir http://127.0.0.1:5200/
- Testes: `node --test tests/` (9 testes passando).
- O PC do trabalho dela não tem placa de vídeo: o jogo precisa ser leve.

## Arquivos principais
- `src/main.js`: fluxo do jogo (dia, clientes, loja).
- `src/logic/game.js`: regras, dinheiro e save (localStorage `gambiarra-motors-v1`).
- `src/scene/ambiente.js`: a oficina.
  - Cena de 1280×720 com câmera por estação (porta, carro, capo, roda, bancada…).
  - Carros vistos de frente, cliente ao lado do carro, melhorias visuais.
  - Página de teste: `src/scene/ambiente.html`.
- `src/minigames/`: consertos e raio-X.
  - `paintkit.js` é o palco (barra de cima, área de jogo, dica embaixo).
  - Página de teste: `src/minigames/dev.html`.
- `src/ui/ui.js` e `ui.css`: menu, criador, diálogos, HUD e loja. Página de teste: `src/ui/dev.html`.
- `src/ui/pixel.js` (**NOVO**): gerador de personagem em PIXEL ART.
- `src/ui/portrait.js`: usa o `pixel.js` no corpo inteiro e nos retratos. O código antigo em SVG continua lá, sem uso.

## Direção de arte ATUAL: PIXEL ART PRA TUDO
A referência dela é um personagem pixel art de corpo inteiro, de frente:
- proporção mais realista;
- boné de tela;
- camiseta larga clara e calça larga escura;
- bota;
- contorno escuro colorido;
- 2 a 3 tons de sombra, com luz vinda da esquerda.

Ela disse: "QUERO ESSE GRÁFICO, PRA TUDO".

### Já feito: personagens. Ela aprovou, o cliente ficou "impecável" e é pra MANTER.
- `pixelSprite(look, {mood, civil, blink})` em `pixel.js`:
  - grade de 44×104;
  - cada célula vira 1 pixel;
  - contorno automático (vizinho escurecido);
  - cache.
- O que dá pra personalizar:
  - Corpo: cara ou mina, 6 tons de pele.
  - Cabelo: 12 estilos, 10 cores.
  - Na cabeça: boné, aba reta, touca, bandana, lenço, chapéu de palha.
  - Barba: bigode, cavanhaque, rala, cheia.
  - Roupa: macacão, macacão na cintura, camiseta larga, regata, moletom, com cor e estampa (lisa, sol, faixa, bolinhas, camisa 10, bandeira, listrada).
  - Calça larga, reta ou bermuda, com cor.
  - Nos pés: tênis branco, tênis preto, bota, chinelo.
  - Acessórios: correntinha, óculos, brinco, relógio, pano no ombro, lápis, tatuagem, curativo.
  - Humor: feliz, neutro, pensando, bravo. Piscada animada.
- O criador tem 4 abas (Corpo / Cabelo / Roupa / Acessórios) e o botão Sortear. Ela pediu um **criador AMPLO**, então dá pra seguir aumentando.
- O cliente é desenhado na oficina com `PXU = 3`: 1 pixel do sprite = 3 unidades da cena, sem suavizar.

### O que NÃO funcionou: o ambiente com filtro
- Hoje a oficina e os consertos são o desenho pintado antigo passado por um filtro que reduz e amplia o pixel: a função `bake()` em `ambiente.js` e `bakePixel()` em `paintkit.js`.
- Ela achou **discrepante** do personagem.
- Ela quer o **ambiente DESENHADO em pixel art de verdade**, peça por peça, no mesmo traço do personagem:
  - contorno escuro;
  - cores chapadas com 2 a 3 tons;
  - sem gradiente borrado e sem filtro.

## PRÓXIMO PASSO
Redesenhar a oficina em pixel art nativo, mantendo a composição que ela amou:
- vista de frente com a porta grande no fundo;
- pôr do sol e o morro de casinhas lá fora;
- fios e postes;
- parede de tijolo, prateleiras, painel de ferramentas, bancada com gaveteiro vermelho, rádio;
- pneus, janelão, luminárias balançando;
- quadrado de serviço no chão.

Escala sugerida: grade de 427×240 pixels (1280÷3 por 720÷3), pra bater com o `PXU = 3` do personagem. O desenho seria feito em um canvas pequeno e ampliado sem suavizar.

Depois disso, fazer os carros (vistos de frente) e os minigames no mesmo traço.

**Primeiro, peça a ela referências da oficina em pixel art (se ela tiver).**

## Atualização: oficina em pixel art nativo (feito)
- `src/scene/oficina-pixel.js` desenha a oficina pixel a pixel numa grade de 427×240, com contorno, 2 a 3 tons e as melhorias.
- `ambiente.js` usa esse desenho quando `pixelOn` está ligado (padrão). Lâmpadas, pipa, passarinhos e poeira também são pixel.
- Carros em pixel: `src/scene/carros-pixel.js` (9 modelos de frente + capô aberto com motor). Falta: **minigames** (ainda com filtro `bakePixel` no `paintkit`).
- Ary pediu **menus estilo RPG pixel**: caixa azul-escura com borda branca, setinha ▶ de seleção, fonte pixel, caixa de conversa com retrato.
