// Arquétipos de clientes (do DESIGN). Dono: lógica.
import { makeRng } from '../core/rng.js';
// accept: chance base de aceitar cada faixa de preço; haggle: chance de chorar desconto em vez de recusar;
// tipChance/tipMult: gorjeta; strict: quanto o cliente liga para a qualidade (multiplica a perda de reputação);
// minRep: reputação mínima para aparecer; weight: frequência; cars: modelos preferidos.
// look: opções para sortear o PlayerLook (body, hair, hairColor, outfit, hat).

// Ids de cabelo/chapéu usados nos looks (o retrato em src/ui/portrait.js deve saber desenhar;
// ids desconhecidos devem cair num padrão).
export const HAIR_IDS = ['curto', 'careca', 'raspado', 'black', 'cacheado', 'liso', 'longo', 'coque', 'rabo', 'trancas', 'moicano', 'topete'];
export const HAT_IDS = ['bone', 'bone-aba-reta', 'chapeu-palha', 'lenco', 'bandana', 'tiara'];
export const HAIR_COLORS = {
  preto: '#1b1410', castanho: '#3b2416', ruivo: '#9a3b1b', loiro: '#d8b25a', grisalho: '#9a9a9a', branco: '#e6e3dc', rosa: '#ff7aa8', azul: '#2ec4d6',
};
const H = HAIR_COLORS;

export const ARCHETYPES = [
  { id: 'tiozao', name: 'Tiozão do churrasco', desc: 'Conta piada, chama todo mundo de campeão e só pensa na picanha de domingo.',
    minRep: 0, weight: 10, accept: { barato: .98, justo: .88, caro: .4 }, haggle: .5, tipChance: .35, tipMult: 1, strict: 1,
    cars: ['sedan', 'suv', 'truck', 'van'],
    names: { cara: ['Seu Jairo', 'Seu Valdir', 'Seu Joca', 'Tio Nelsão', 'Seu Barbosa', 'Seu Arlindo', 'Tio Carlão'], mina: ['Tia Rosângela', 'Dona Marlene', 'Tia Sônia'] },
    look: { body: { cara: .85, mina: .15 }, hair: ['careca', 'curto', 'raspado', 'topete'], hairColor: [H.grisalho, H.preto, H.castanho, H.branco],
      outfit: ['#ffdf00', '#009c3b', '#d9622b', '#f4efe6'], hat: [null, null, 'bone', 'chapeu-palha'] } },

  { id: 'motorista_app', name: 'Motorista de aplicativo', desc: 'Vive de corrida, conta cada centavo e cada minuto parado.',
    minRep: 0, weight: 10, accept: { barato: .98, justo: .82, caro: .25 }, haggle: .6, tipChance: .2, tipMult: .8, strict: 1.1,
    cars: ['sedan', 'hatchback-sports', 'suv'],
    names: { cara: ['Anderson', 'Wellington', 'Jefferson', 'Cleiton', 'Diego', 'Rodrigo'], mina: ['Jéssica', 'Daiane', 'Kelly', 'Tatiane', 'Priscila'] },
    look: { body: { cara: .6, mina: .4 }, hair: ['curto', 'black', 'raspado', 'rabo', 'liso', 'trancas'], hairColor: [H.preto, H.castanho, H.loiro],
      outfit: ['#002776', '#1f2327', '#2ec4d6', '#f4efe6'], hat: [null, null, 'bone-aba-reta'] } },

  { id: 'dona_cida', name: 'Vó que dirige devagar', desc: 'Dirige a 40 km/h na faixa da esquerda, traz bolo de fubá e chama você de meu filho/minha filha.',
    minRep: 0, weight: 8, accept: { barato: .99, justo: .92, caro: .45 }, haggle: .3, tipChance: .55, tipMult: .9, strict: .7,
    cars: ['sedan', 'hatchback-sports', 'van'],
    names: { mina: ['Dona Dirce', 'Dona Neusa', 'Dona Zuleide', 'Dona Benedita', 'Vó Lurdes', 'Dona Iracema'], cara: ['Seu Benedito', 'Vô Tonico'] },
    look: { body: { cara: .15, mina: .85 }, hair: ['coque', 'curto', 'cacheado'], hairColor: [H.branco, H.grisalho, H.grisalho],
      outfit: ['#ff7aa8', '#8fd3c1', '#f4efe6', '#d9622b'], hat: [null, null, 'lenco'] } },

  { id: 'patricinha', name: 'Patricinha do condomínio', desc: 'Óculos escuros, copo de café gelado e um carro que custa mais que a oficina.',
    minRep: 2.5, weight: 6, accept: { barato: .9, justo: .95, caro: .8 }, haggle: .1, tipChance: .5, tipMult: 1.8, strict: 1.3,
    cars: ['suv-luxury', 'suv', 'hatchback-sports'],
    names: { mina: ['Valentina', 'Maria Eduarda', 'Isabela', 'Manuela', 'Giovanna', 'Luiza'], cara: ['Enzo Gabriel', 'Pietro', 'Bernardo'] },
    look: { body: { cara: .25, mina: .75 }, hair: ['liso', 'longo', 'rabo', 'topete'], hairColor: [H.loiro, H.castanho, H.preto, H.rosa],
      outfit: ['#ff7aa8', '#f4efe6', '#e8c07a', '#2ec4d6'], hat: [null, null, 'tiara'] } },

  { id: 'taxista', name: 'Taxista contador de causo', desc: 'Já levou famoso, já viu disco voador na Dutra e vai te contar tudo.',
    minRep: 0, weight: 8, accept: { barato: .98, justo: .88, caro: .35 }, haggle: .55, tipChance: .3, tipMult: .9, strict: 1,
    cars: ['taxi', 'taxi', 'sedan'],
    names: { cara: ['Seu Lourival', 'Seu Genésio', 'Seu Dirceu', 'Seu Ademir', 'Seu Nonato'], mina: ['Dona Célia', 'Dona Vera'] },
    look: { body: { cara: .8, mina: .2 }, hair: ['curto', 'careca', 'topete'], hairColor: [H.grisalho, H.preto, H.branco],
      outfit: ['#f4efe6', '#002776', '#5d5f63'], hat: [null, 'bone', 'chapeu-palha'] } },

  { id: 'entregador', name: 'Entregador apressado', desc: 'Tem 14 entregas atrasadas e pergunta se já tá pronto a cada 30 segundos.',
    minRep: 0, weight: 8, accept: { barato: .97, justo: .85, caro: .3 }, haggle: .35, tipChance: .2, tipMult: .7, strict: 1.2,
    cars: ['delivery', 'delivery', 'van', 'hatchback-sports'],
    names: { cara: ['Kevin', 'Ryan', 'Matheus', 'Thiaguinho', 'Pedrinho'], mina: ['Larissa', 'Bia', 'Camila', 'Rayssa'] },
    look: { body: { cara: .65, mina: .35 }, hair: ['raspado', 'black', 'moicano', 'trancas', 'rabo'], hairColor: [H.preto, H.castanho, H.loiro, H.azul],
      outfit: ['#d9622b', '#b3271e', '#ffdf00', '#009c3b'], hat: ['bone-aba-reta', 'bone', null] } },

  { id: 'fazendeiro', name: 'Fazendeiro', desc: 'Chapéu de palha, bota suja de terra e dinheiro vivo no bolso da camisa.',
    minRep: 1.5, weight: 6, accept: { barato: .95, justo: .93, caro: .65 }, haggle: .4, tipChance: .45, tipMult: 1.5, strict: 1,
    cars: ['truck', 'truck', 'suv', 'van'],
    names: { cara: ['Seu Tião', 'Seu Bento', 'Seu Juvenal', 'Coronel Abílio', 'Seu Didi'], mina: ['Dona Firmina', 'Dona Aparecida'] },
    look: { body: { cara: .75, mina: .25 }, hair: ['curto', 'careca', 'trancas', 'coque'], hairColor: [H.grisalho, H.preto, H.castanho],
      outfit: ['#3d6b4f', '#7a4a2a', '#e8c07a', '#f4efe6'], hat: ['chapeu-palha', 'chapeu-palha', 'bone'] } },

  { id: 'influencer', name: 'Influencer', desc: 'Grava tudo pros stories. Se o serviço for bom, você viraliza; se for ruim, também.',
    minRep: 2, weight: 6, accept: { barato: .9, justo: .9, caro: .7 }, haggle: .25, tipChance: .4, tipMult: 1.5, strict: 1.6,
    cars: ['hatchback-sports', 'suv-luxury', 'suv'],
    names: { cara: ['Davi Lucca', 'Gui Fitness', 'Lipe Vlogs', 'Theo'], mina: ['Bruna Make', 'Ana Clara', 'Lari Trends', 'Duda'] },
    look: { body: { cara: .45, mina: .55 }, hair: ['moicano', 'topete', 'longo', 'liso', 'black', 'trancas'], hairColor: [H.rosa, H.azul, H.loiro, H.preto],
      outfit: ['#ff7aa8', '#2ec4d6', '#ffdf00', '#1f2327'], hat: [null, 'bone-aba-reta', 'bandana'] } },

  { id: 'pastor', name: 'Pastor da esquina', desc: 'Educadíssimo, abençoa a oficina e sempre quer um descontinho pra obra da igreja.',
    minRep: 0.5, weight: 6, accept: { barato: .99, justo: .9, caro: .3 }, haggle: .7, tipChance: .3, tipMult: .8, strict: .9,
    cars: ['van', 'sedan', 'suv'],
    names: { cara: ['Pastor Josué', 'Pastor Eliseu', 'Irmão Gideão', 'Pastor Natanael'], mina: ['Pastora Raquel', 'Irmã Débora', 'Missionária Ester'] },
    look: { body: { cara: .7, mina: .3 }, hair: ['curto', 'liso', 'coque', 'topete'], hairColor: [H.preto, H.castanho, H.grisalho],
      outfit: ['#002776', '#1f2327', '#f4efe6'], hat: [null] } },

  { id: 'torcedor', name: 'Torcedor fanático', desc: 'Camisa do time, buzina com hino e não fala de outra coisa além do clássico de domingo.',
    minRep: 0, weight: 8, accept: { barato: .98, justo: .86, caro: .35 }, haggle: .45, tipChance: .35, tipMult: 1, strict: 1.1,
    cars: ['hatchback-sports', 'sedan', 'van', 'taxi'],
    names: { cara: ['Marcão', 'Bigode', 'Serginho', 'Juninho', 'Fabão'], mina: ['Cris', 'Fernandinha', 'Rose', 'Michele'] },
    look: { body: { cara: .7, mina: .3 }, hair: ['raspado', 'curto', 'black', 'rabo', 'cacheado'], hairColor: [H.preto, H.castanho, H.loiro],
      outfit: ['#009c3b', '#ffdf00', '#b3271e', '#1f2327', '#002776', '#f4efe6'], hat: [null, 'bone', 'bandana'] } },
{ id: 'drag', name: 'Drag queen', desc: 'Chega de peruca, cílio postiço e salto 15. Exigente, mas se o serviço for babado, a gorjeta é de diva.',
    minRep: 1, weight: 5, accept: { barato: .92, justo: .92, caro: .6 }, haggle: .2, tipChance: .55, tipMult: 1.8, strict: 1.4,
    cars: ['brasa', 'hatchback-sports', 'bolinha', 'suv'],
    names: { cara: ['Kiara Diamante', 'Penélope Purpurina', 'Sasha Lantejoula', 'Duda Babado', 'Valéria Paetê'], mina: ['Jade Glitter', 'Mel Paetê', 'Lola Strass'] },
    look: { body: { cara: .8, mina: .2 }, hair: ['cacheado_longo'], hairColor: [H.rosa, '#f2e6b0', '#7b4bd1', '#c0392b', H.preto], outfit: ['#ff7aa8'], hat: [null] } },

  { id: 'vovo_hidro', name: 'Vovó da hidroginástica', desc: 'Acorda às cinco, faz hidro, zumba e academia da praça. Tem mais energia que a oficina inteira.',
    minRep: 0, weight: 6, accept: { barato: .99, justo: .9, caro: .4 }, haggle: .45, tipChance: .45, tipMult: 1, strict: 1,
    cars: ['bolinha', 'besouro', 'quadradinho', 'sedan'],
    names: { mina: ['Dona Glória', 'Vó Nair', 'Dona Zezé', 'Dona Lourdinha', 'Dona Filó'], cara: ['Seu Afonso', 'Vô Brito'] },
    look: { body: { cara: .15, mina: .85 }, hair: ['coque'], hairColor: [H.branco, H.grisalho, '#b9a0d8', H.grisalho], outfit: ['#ff7aa8'], hat: [null] } },

  { id: 'funkeiro', name: 'Funkeiro de lupa', desc: 'Lupa no rosto, corrente no peito, bermuda tactel e o grave no talo. Quer o carro brabo pro baile.',
    minRep: 0.5, weight: 7, accept: { barato: .97, justo: .85, caro: .5 }, haggle: .5, tipChance: .4, tipMult: 1.3, strict: 1.1,
    cars: ['hatchback-sports', 'brasa', 'sedan', 'suv'],
    names: { cara: ['MC Biscoito', 'MC Parafuso', 'DJ Torradinha', 'MC Pezinho', 'Mano Brisa'], mina: ['MC Lorinha', 'Mina Brisa', 'DJ Kamilly', 'MC Pantera'] },
    look: { body: { cara: .7, mina: .3 }, hair: ['raspado'], hairColor: ['#f2e6b0', '#f2e6b0', H.preto, H.loiro], outfit: ['#1d1410'], hat: [null] } },

  { id: 'estatua', name: 'Estátua viva do centro', desc: 'Pintado de prata (ou dourado) da cabeça aos pés. Fica imóvel… até ouvir o preço.',
    minRep: 1, weight: 3, accept: { barato: .97, justo: .8, caro: .3 }, haggle: .55, tipChance: .3, tipMult: .9, strict: .8,
    cars: ['besouro', 'perua', 'furgaozinho'],
    names: { cara: ['O Prateado', 'Seu Bronze', 'Homem de Lata', 'O Dourado'], mina: ['Dama de Prata', 'Dona Dourada', 'A Bailarina de Bronze'] },
    look: { body: { cara: .6, mina: .4 }, hair: ['curto'], hairColor: ['#9a9a9a'], outfit: ['#b8bcc4'], hat: [null] } },
{ id: 'marombeiro', name: 'Marombeiro', desc: 'Regata cavada, shake na mão e conta as séries até na fila do banco.',
    minRep: 0, weight: 6, accept: { barato: .97, justo: .85, caro: .4 }, haggle: .4, tipChance: .3, tipMult: 1, strict: 1.1,
    cars: ['hatchback-sports', 'suv', 'brasa'],
    names: { cara: ['Rodrigão', 'Thiagão Monstro', 'Paulão Shape', 'Bombadinho', 'Leleco Supino'], mina: ['Fran Fit', 'Jéssica Shape', 'Bia Maromba', 'Kel Agachamento'] },
    look: { body: { cara: .7, mina: .3 }, hair: ['raspado'], hairColor: [H.preto, H.castanho, H.loiro], outfit: ['#1d1410'], hat: [null] } },

  { id: 'roqueiro', name: 'Roqueiro das antigas', desc: 'Camiseta preta de banda que ninguém conhece, cabelão e um carro que só toca rock dos anos 80.',
    minRep: 0.5, weight: 5, accept: { barato: .96, justo: .88, caro: .45 }, haggle: .35, tipChance: .35, tipMult: 1.1, strict: 1,
    cars: ['besouro', 'perua', 'brasa', 'quadradinho'],
    names: { cara: ['Seu Lemos', 'Tio Rocha', 'Dinho Distorção', 'Marcão Metaleiro', 'Beto Guitarra'], mina: ['Rita Roqueira', 'Tati Distorção', 'Dona Cássia do Baixo'] },
    look: { body: { cara: .7, mina: .3 }, hair: ['longo'], hairColor: [H.preto, H.grisalho, H.castanho, H.branco], outfit: ['#1d1410'], hat: [null] } },

  { id: 'palhaco', name: 'Palhaço do semáforo', desc: 'Faz malabares no sinal, nunca tira o nariz vermelho e paga com notas amassadas.',
    minRep: 0, weight: 3, accept: { barato: .97, justo: .8, caro: .3 }, haggle: .6, tipChance: .35, tipMult: .8, strict: .8,
    cars: ['besouro', 'bolinha', 'furgaozinho'],
    names: { cara: ['Palhaço Pipoca', 'Palhaço Torresmo', 'Tio Bolinha', 'Palhaço Pirulito'], mina: ['Palhaça Paçoca', 'Palhaça Jujuba', 'Dona Risadinha'] },
    look: { body: { cara: .6, mina: .4 }, hair: ['black'], hairColor: [H.rosa, H.azul, '#d9622b', '#009c3b', '#7b4bd1'], outfit: ['#ffdf00'], hat: [null] } },

  { id: 'noiva', name: 'Noiva fugida', desc: 'Saiu correndo do altar de vestido e véu, e o carro resolveu dar defeito justo agora.',
    minRep: 1.5, weight: 2, accept: { barato: .99, justo: .96, caro: .75 }, haggle: .1, tipChance: .6, tipMult: 1.6, strict: .7,
    cars: ['sedan', 'perua', 'bolinha'],
    names: { mina: ['Noiva Jaqueline', 'Noiva Suellen', 'Noiva Rosimeire', 'Noiva Kátia', 'Noiva Daiane'], cara: ['Noivo Edvaldo', 'Noivo Cléber'] },
    look: { body: { mina: 1 }, hair: ['coque'], hairColor: [H.preto, H.castanho, H.loiro, H.ruivo], outfit: ['#f8f4ec'], hat: [null] } }, // só noiva: as falas são todas de noiva (véu, vestido, o noivo)

  { id: 'surfista', name: 'Surfista parafinado', desc: 'Cabelo queimado de sol, chinelo e zero pressa. Fala "irado" a cada três palavras.',
    minRep: 0, weight: 5, accept: { barato: .96, justo: .85, caro: .4 }, haggle: .35, tipChance: .35, tipMult: 1, strict: .8,
    cars: ['perua', 'furgaozinho', 'van', 'besouro'],
    names: { cara: ['Kadu', 'Rafinha Swell', 'Dudu Prancha', 'Bruninho', 'Guga Maré'], mina: ['Nina Onda', 'Manu Praia', 'Isa Parafina', 'Lua Maré'] },
    look: { body: { cara: .65, mina: .35 }, hair: ['longo'], hairColor: ['#e8c77a', '#c98f3e', H.loiro, '#e8c77a'], outfit: ['#2ec4d6'], hat: [null] } },
];

// Guarda-roupa de cada tipo de cliente (homem e mulher). Cabelo e chapéu usam o sorteio principal;
// o resto sai de um sorteio próprio do cliente (não mexe na sequência da economia).
const C = { branco: '#f4efe6', creme: '#e8d9a8', preto: '#1d1410', cinza: '#4a4a4a', vermelho: '#c7453b', verde: '#009c3b', amarelo: '#ffdf00', azul: '#002776',
  ciano: '#2ec4d6', rosa: '#ff7aa8', laranja: '#d9622b', menta: '#8fd3c1', roxo: '#7b4bd1', vinho: '#7a2a3a', bege: '#c9b48a', marrom: '#5b4a3a',
  jeans: '#3d5a80', jeansC: '#6b7fa8', marinho: '#232838', oliva: '#3a5a3a', lilas: '#b9a0d8', caqui: '#8a7a5a' };
const TEAMS = [[C.amarelo, C.verde], [C.vermelho, C.preto], [C.branco, C.preto], [C.verde, C.branco], [C.azul, C.branco], [C.preto, C.branco], [C.branco, C.vermelho]];
export const STYLES = {
  tiozao: {
    cara: { roupa: ['camiseta', 'botao', 'regata', 'time', 'florida'], shirt: [C.amarelo, C.verde, C.branco, C.vermelho, C.ciano], calca: ['bermuda', 'bermuda', 'tactel', 'reta'], pants: [C.caqui, C.jeans, C.bege, C.marinho],
      tenis: ['chinelo', 'chinelo', 'tenis_branco', 'slide'], hair: ['careca', 'curto', 'raspado', 'topete'], hat: [null, null, 'bone', 'chapeu_palha'], acess: { relogio: .45, corrente: .35 }, barba: [.6, ['bigode', 'bigode', 'barba_cheia', 'cavanhaque']] },
    mina: { roupa: ['blusa', 'vestido', 'florida', 'camiseta'], shirt: [C.rosa, C.amarelo, C.menta, C.laranja, C.branco], estampa: ['lisa', 'bolinhas', 'sol'], calca: ['saia', 'reta', 'bermuda'], pants: [C.jeans, C.branco, C.bege],
      tenis: ['sapatilha', 'chinelo', 'sandalia'], hair: ['chanel', 'ondulado', 'cacheado', 'coque', 'pixie'], hat: [null, null, 'tiara'], acess: { brinco: .7, perolas: .2 } },
  },
  motorista_app: {
    cara: { roupa: ['camiseta', 'botao', 'time', 'moletom'], shirt: [C.azul, C.preto, C.branco, C.cinza, C.ciano], calca: ['reta', 'jogger', 'larga'], pants: [C.marinho, C.jeans, C.preto, C.caqui],
      tenis: ['tenis_branco', 'tenis_preto', 'slide'], hair: ['curto', 'raspado', 'black', 'topete'], hat: [null, null, 'bone_aba_reta', 'bone_tras'], acess: { relogio: .4, corrente: .2 }, barba: [.4, ['cavanhaque', 'barba_curta']] },
    mina: { roupa: ['blusa', 'camiseta', 'moletom'], shirt: [C.preto, C.branco, C.rosa, C.lilas, C.azul], calca: ['reta', 'jogger', 'larga'], pants: [C.jeans, C.preto, C.marinho],
      tenis: ['tenis_branco', 'slide', 'tenis_preto'], hair: ['rabo', 'longo', 'franja', 'trancas', 'cacheado_longo'], hat: [null, null, 'bone_tras'], acess: { brinco: .7, oculos: .2 } },
  },
  dona_cida: {
    mina: { roupa: ['vestido', 'vestido', 'blusa'], shirt: [C.rosa, C.lilas, C.menta, C.creme, C.ciano], estampa: ['bolinhas', 'lisa', 'sol', 'bolinhas'], calca: ['saia_longa', 'saia'], pants: [C.marrom, C.marinho, C.bege],
      tenis: ['sapatilha', 'sapatilha', 'sandalia', 'chinelo'], hair: ['coque', 'coque', 'chanel', 'cacheado', 'pixie'], hat: [null, null, 'lenco'], acess: { perolas: .5, brinco: .6 } },
    cara: { roupa: ['botao', 'regata', 'camiseta'], shirt: [C.branco, C.creme, C.azul, C.menta], calca: ['reta', 'bermuda'], pants: [C.caqui, C.marrom, C.bege],
      tenis: ['chinelo', 'sapato', 'chinelo'], hair: ['careca', 'curto', 'topete'], hat: [null, 'chapeu_palha'], acess: { relogio: .5 }, barba: [.5, ['bigode']] },
  },
  patricinha: {
    mina: { roupa: ['cropped', 'blusa', 'vestido', 'blusa'], shirt: [C.rosa, C.branco, C.lilas, C.creme, C.preto], calca: ['saia', 'reta', 'short_jeans', 'larga'], pants: [C.branco, C.jeansC, C.bege, C.preto],
      tenis: ['salto', 'tenis_branco', 'sapatilha', 'salto'], hair: ['longo', 'franja', 'ondulado', 'rabo'], hat: [null, null, 'tiara'], acess: { oculos: .5, brinco: .8, perolas: .25 } },
    cara: { roupa: ['botao', 'florida', 'camiseta'], shirt: [C.branco, C.rosa, C.ciano, C.creme], calca: ['reta', 'bermuda'], pants: [C.bege, C.branco, C.jeansC],
      tenis: ['tenis_branco', 'sapato'], hair: ['topete', 'curto', 'franja'], hat: [null, null], acess: { relogio: .7, oculos: .4 } },
  },
  taxista: {
    cara: { roupa: ['botao', 'camiseta', 'regata'], shirt: [C.branco, C.creme, C.azul, C.amarelo], calca: ['reta', 'larga'], pants: [C.marinho, C.caqui, C.marrom],
      tenis: ['sapato', 'tenis_preto', 'chinelo'], hair: ['curto', 'careca', 'topete'], hat: [null, 'bone', 'chapeu_palha'], acess: { relogio: .5 }, barba: [.6, ['bigode', 'bigode', 'barba_curta']] },
    mina: { roupa: ['blusa', 'botao'], shirt: [C.branco, C.amarelo, C.azul, C.rosa], calca: ['reta', 'saia'], pants: [C.marinho, C.preto],
      tenis: ['sapatilha', 'tenis_branco'], hair: ['chanel', 'coque', 'rabo', 'pixie'], hat: [null, null], acess: { brinco: .7, oculos: .35 } },
  },
  entregador: {
    cara: { roupa: ['agasalho', 'moletom', 'camiseta', 'time'], shirt: [C.vermelho, C.laranja, C.preto, C.verde, C.amarelo], calca: ['jogger', 'larga', 'bermuda', 'tactel'], pants: [C.preto, C.marinho, C.jeans],
      tenis: ['tenis_preto', 'tenis_branco', 'slide'], hair: ['raspado', 'black', 'trancas', 'curto'], hat: ['bone_aba_reta', 'bone_tras', 'bone', null], acess: { corrente: .3 } },
    mina: { roupa: ['agasalho', 'moletom', 'cropped', 'camiseta'], shirt: [C.vermelho, C.laranja, C.preto, C.rosa], calca: ['jogger', 'larga', 'short_jeans'], pants: [C.preto, C.jeans, C.marinho],
      tenis: ['tenis_branco', 'tenis_preto'], hair: ['rabo', 'trancas', 'maria_chiquinha', 'cacheado_longo'], hat: [null, 'bone_tras', 'bone'], acess: { brinco: .7 } },
  },
  fazendeiro: {
    cara: { roupa: ['botao', 'botao', 'camiseta'], shirt: [C.vermelho, C.creme, C.oliva, C.azul], calca: ['reta', 'larga'], pants: [C.jeans, C.caqui, C.marrom],
      tenis: ['bota'], hair: ['curto', 'careca', 'topete'], hat: ['chapeu_palha', 'chapeu_palha', 'bone'], acess: { relogio: .4 }, barba: [.5, ['bigode', 'barba_cheia']] },
    mina: { roupa: ['botao', 'blusa', 'vestido'], shirt: [C.vermelho, C.creme, C.amarelo, C.menta], estampa: ['lisa', 'bolinhas'], calca: ['reta', 'saia_longa'], pants: [C.jeans, C.caqui],
      tenis: ['bota', 'sapatilha'], hair: ['trancas', 'rabo', 'longo', 'coque'], hat: ['chapeu_palha', null], acess: { brinco: .5 } },
  },
  influencer: {
    cara: { roupa: ['florida', 'agasalho', 'camiseta', 'moletom'], shirt: [C.rosa, C.ciano, C.amarelo, C.preto, C.roxo], calca: ['cargo', 'larga', 'short_jeans'], pants: [C.preto, C.bege, C.jeansC],
      tenis: ['tenis_branco', 'slide', 'tenis_preto'], hair: ['topete', 'black', 'trancas', 'franja'], hat: [null, 'bone_aba_reta', 'bandana', 'bone_tras'], acess: { oculos: .5, corrente: .4, brinco: .4 } },
    mina: { roupa: ['cropped', 'blusa', 'vestido', 'moletom'], shirt: [C.rosa, C.lilas, C.ciano, C.branco, C.preto], calca: ['saia', 'short_jeans', 'cargo', 'larga'], pants: [C.preto, C.jeansC, C.branco],
      tenis: ['tenis_branco', 'salto', 'slide'], hair: ['longo', 'franja', 'ondulado', 'maria_chiquinha', 'cacheado_longo'], hat: [null, 'tiara', 'bone_tras'], acess: { oculos: .5, brinco: .8 } },
  },
  pastor: {
    cara: { roupa: ['botao'], shirt: [C.branco, C.branco, C.azul, C.creme], calca: ['reta'], pants: [C.marinho, C.preto, C.cinza],
      tenis: ['sapato'], hair: ['curto', 'raspado', 'topete'], hat: [null], acess: { relogio: .6 }, barba: [.25, ['bigode', 'barba_curta']] },
    mina: { roupa: ['blusa', 'vestido', 'blusa'], shirt: [C.branco, C.lilas, C.rosa, C.creme, C.azul], estampa: ['lisa', 'lisa', 'bolinhas'], calca: ['saia_longa'], pants: [C.marinho, C.preto, C.vinho, C.marrom],
      tenis: ['sapatilha', 'salto'], hair: ['coque', 'longo', 'ondulado', 'cacheado_longo'], hat: [null], acess: { perolas: .45, brinco: .7 } },
  },
  torcedor: {
    cara: { roupa: ['time', 'time', 'regata'], team: true, calca: ['bermuda', 'tactel', 'jogger'], pants: [C.preto, C.branco, C.jeans],
      tenis: ['chinelo', 'slide', 'tenis_branco'], hair: ['raspado', 'curto', 'black', 'cacheado'], hat: [null, 'bone', 'bandana', 'bone_aba_reta'], acess: { corrente: .35 }, barba: [.35, ['cavanhaque', 'barba_curta']] },
    mina: { roupa: ['time', 'time', 'cropped'], team: true, calca: ['short_jeans', 'bermuda', 'jogger'], pants: [C.jeansC, C.preto, C.branco],
      tenis: ['tenis_branco', 'chinelo', 'slide'], hair: ['rabo', 'longo', 'trancas', 'cacheado_longo'], hat: [null, 'bandana'], acess: { brinco: .6 } },
  },
  drag: {
    cara: { roupa: ['vestido', 'vestido', 'cropped'], shirt: ['#ff7aa8', '#7b4bd1', '#e3c15a', '#c7453b', '#2ec4d6', '#1d1410'], estampa: ['bolinhas', 'lisa', 'bolinhas'], print: ['#e3c15a', '#f4efe6'], calca: ['saia', 'short_jeans'], pants: ['#1d1410', '#e3c15a'],
      tenis: ['salto'], hair: ['cacheado_longo', 'black', 'cacheado_longo', 'ondulado'], hat: [null, 'tiara', 'tiara'], acess: { maquiagem: 1, brinco: 1, perolas: .5 } },
    mina: { roupa: ['vestido', 'cropped'], shirt: ['#ff7aa8', '#7b4bd1', '#e3c15a', '#2ec4d6'], estampa: ['bolinhas', 'lisa'], print: ['#e3c15a', '#f4efe6'], calca: ['saia'], pants: ['#1d1410'],
      tenis: ['salto'], hair: ['cacheado_longo', 'black', 'ondulado'], hat: ['tiara', null], acess: { maquiagem: 1, brinco: 1, perolas: .5 } },
  },
  vovo_hidro: {
    mina: { roupa: ['agasalho', 'regata', 'camiseta'], shirt: [C.rosa, C.roxo, C.ciano, C.menta, C.laranja], calca: ['jogger', 'bermuda'], pants: [C.preto, C.rosa, C.roxo, C.marinho],
      tenis: ['tenis_branco'], hair: ['coque', 'cacheado', 'chanel', 'coque'], hat: [null, 'tiara', 'tiara'], acess: { brinco: 1, pano: .6, oculos: .3, relogio: .5 } },
    cara: { roupa: ['regata', 'agasalho'], shirt: [C.azul, C.verde, C.branco, C.laranja], calca: ['bermuda', 'tactel'], pants: [C.marinho, C.preto, C.azul],
      tenis: ['tenis_branco'], hair: ['careca', 'curto'], hat: ['bone', null], acess: { pano: .6, relogio: .5 }, barba: [.35, ['bigode']] },
  },
  funkeiro: {
    cara: { roupa: ['regata', 'time', 'camiseta', 'agasalho'], shirt: [C.preto, C.branco, C.vermelho, C.azul, C.amarelo], calca: ['tactel', 'tactel', 'bermuda', 'cargo'], pants: ['#3d6fd0', C.preto, C.branco, C.vermelho],
      tenis: ['slide', 'tenis_preto', 'chinelo'], hair: ['raspado', 'raspado', 'curto', 'trancas'], hat: [null, 'bone_aba_reta', 'bone_aba_reta', 'bone_tras'], acess: { lupa: .9, corrente: 1, relogio: .5, brinco: .5 }, barba: [.3, ['cavanhaque']] },
    mina: { roupa: ['cropped', 'cropped', 'regata', 'time'], shirt: [C.preto, C.branco, C.rosa, C.amarelo], calca: ['short_jeans', 'tactel', 'saia'], pants: [C.jeansC, '#3d6fd0', C.preto],
      tenis: ['slide', 'tenis_branco', 'salto'], hair: ['trancas', 'longo', 'rabo', 'cacheado_longo'], hat: [null, 'bone_aba_reta'], acess: { lupa: .8, corrente: .8, brinco: 1 } },
  },
  estatua: {
    cara: { metal: true, roupa: ['botao', 'camiseta'], calca: ['reta'], tenis: ['sapato'], hair: ['curto', 'careca', 'topete'], hat: [null] },
    mina: { metal: true, roupa: ['vestido', 'blusa'], calca: ['saia_longa'], tenis: ['sapatilha'], hair: ['coque', 'longo', 'chanel'], hat: [null] },
  },
  marombeiro: {
    cara: { build: ['forte', 'forte', 'medio'], roupa: ['regata', 'regata', 'camiseta'], shirt: [C.preto, C.cinza, C.vermelho, C.amarelo, C.branco], calca: ['tactel', 'bermuda', 'jogger'], pants: [C.preto, C.marinho, C.cinza, '#3d6fd0'],
      tenis: ['tenis_branco', 'tenis_preto', 'slide'], hair: ['raspado', 'curto', 'topete', 'raspado'], hat: [null, null, 'bone_tras'], acess: { relogio: .4, corrente: .35, tatuagem: .4 }, barba: [.4, ['barba_curta', 'cavanhaque']] },
    mina: { build: ['forte', 'medio', 'magro'], roupa: ['cropped', 'cropped', 'regata'], shirt: [C.preto, C.rosa, C.roxo, C.ciano], calca: ['jogger', 'short_jeans'], pants: [C.preto, C.rosa, C.roxo],
      tenis: ['tenis_branco'], hair: ['rabo', 'rabo', 'trancas', 'maria_chiquinha'], hat: [null], acess: { brinco: .8 } },
  },
  roqueiro: {
    cara: { roupa: ['camiseta', 'camiseta', 'regata'], shirt: [C.preto, C.preto, C.cinza, C.vinho], estampa: ['sol', 'faixa', 'lisa', 'sol'], print: [C.vermelho, C.branco, '#e3c15a'], calca: ['reta', 'larga'], pants: [C.preto, C.jeans],
      tenis: ['bota', 'bota', 'tenis_preto'], hair: ['longo', 'longo', 'careca', 'rabo'], hat: [null, null, 'bandana'], acess: { corrente: .5, brinco: .5, tatuagem: .7, oculos: .3 }, barba: [.7, ['barba_cheia', 'cavanhaque', 'bigode']] },
    mina: { roupa: ['camiseta', 'cropped', 'regata'], shirt: [C.preto, C.vinho, C.cinza], estampa: ['sol', 'lisa'], print: [C.vermelho, C.branco], calca: ['larga', 'saia', 'short_jeans'], pants: [C.preto, C.jeans],
      tenis: ['bota', 'tenis_preto'], hair: ['longo', 'franja', 'pixie', 'ondulado'], hat: [null, 'bandana'], acess: { brinco: 1, tatuagem: .6, corrente: .4 } },
  },
  palhaco: {
    cara: { roupa: ['camiseta', 'botao'], shirt: [C.amarelo, C.vermelho, C.ciano, C.laranja], estampa: ['bolinhas', 'listras', 'bolinhas'], print: [C.vermelho, C.azul, C.amarelo, C.branco], calca: ['larga'], pants: ['#3d6fd0', C.vermelho, C.verde, C.roxo],
      tenis: ['tenis_branco', 'bota'], hair: ['black', 'cacheado'], hat: [null], acess: { nariz: 1 } },
    mina: { roupa: ['camiseta', 'vestido'], shirt: [C.amarelo, C.rosa, C.ciano, C.laranja], estampa: ['bolinhas', 'listras'], print: [C.vermelho, C.azul, C.branco], calca: ['larga', 'saia'], pants: ['#3d6fd0', C.roxo, C.verde],
      tenis: ['tenis_branco', 'sapatilha'], hair: ['black', 'maria_chiquinha', 'cacheado_longo'], hat: [null], acess: { nariz: 1, brinco: .5 } },
  },
  noiva: {
    mina: { roupa: ['vestido'], shirt: ['#f8f4ec'], estampa: ['lisa'], calca: ['saia_longa'], tenis: ['sapatilha', 'salto'], hair: ['coque', 'ondulado', 'longo', 'cacheado_longo'], hat: ['veu'], acess: { perolas: .8, brinco: 1, maquiagem: .5 } },
    cara: { roupa: ['botao'], shirt: ['#f4efe6'], calca: ['reta'], pants: [C.preto, C.marinho], tenis: ['sapato'], hair: ['curto', 'topete'], hat: [null], acess: { relogio: .5 }, barba: [.3, ['bigode']] },
  },
  surfista: {
    cara: { roupa: ['regata', 'florida', 'camiseta'], shirt: [C.ciano, C.branco, C.amarelo, C.laranja, C.menta], calca: ['tactel', 'bermuda'], pants: ['#3d6fd0', C.laranja, C.verde, C.ciano],
      tenis: ['chinelo', 'chinelo', 'slide'], hair: ['longo', 'ondulado', 'cacheado', 'topete'], hat: [null, null, 'bone_tras'], acess: { corrente: .3, brinco: .3 }, barba: [.3, ['barba_curta']] },
    mina: { roupa: ['cropped', 'regata', 'florida'], shirt: [C.ciano, C.branco, C.amarelo, C.rosa], calca: ['short_jeans', 'tactel', 'saia'], pants: [C.jeansC, C.ciano, C.laranja],
      tenis: ['chinelo', 'slide'], hair: ['ondulado', 'longo', 'rabo', 'cacheado_longo'], hat: [null, 'bone_tras'], acess: { brinco: .8 } },
  },
};

export const ARCHETYPE_BY_ID = Object.fromEntries(ARCHETYPES.map(a => [a.id, a]));

const pickArr = (rng, arr) => arr[Math.floor(rng() * arr.length)];

// Sorteia um PlayerLook coerente com o arquétipo. Retorna { name, body, skin, hair, hairColor, outfit, hat }.
export function rollCustomerLook(rng, arch) {
  const L = arch.look;
  const body = rng() < (L.body.cara ?? .5) ? 'cara' : 'mina';
  const names = arch.names[body] && arch.names[body].length ? arch.names[body] : arch.names.cara || arch.names.mina;
  const ST = STYLES[arch.id]?.[body];
  let hair = pickArr(rng, ST?.hair || L.hair);
  if (hair === 'careca' && body === 'mina') hair = 'curto';
  const look = {
    name: pickArr(rng, names),
    body,
    skin: Math.floor(rng() * 6),
    hair,
    hairColor: pickArr(rng, L.hairColor),
    outfit: pickArr(rng, L.outfit),
    hat: pickArr(rng, ST?.hat || L.hat) ?? null,
  };
  // tipo de corpo sai do próprio cliente (sem gastar sorteio)
  let hsh = 7; for (const c of look.name + look.skin + look.hair + look.outfit) hsh = (hsh * 31 + c.charCodeAt(0)) >>> 0;
  look.build = ['magro', 'medio', 'medio', 'gordinho', 'forte'][hsh % 5];
  if (ST?.build) look.build = ST.build[hsh % ST.build.length];
  if (ST) { // roupa do estilo do tipo de cliente (sorteio próprio)
    const R = makeRng(hsh ^ 0x9e3779b9), pk = (a) => a[Math.floor(R() * a.length)];
    look.roupa = pk(ST.roupa);
    if (ST.team) { const [a, b] = pk(TEAMS); look.shirt = a; look.printColor = b; } else if (ST.shirt) look.shirt = pk(ST.shirt);
    if (ST.print) look.printColor = pk(ST.print);
    look.estampa = ST.estampa ? pk(ST.estampa) : 'lisa';
    look.calca = pk(ST.calca); if (ST.pants) look.pants = pk(ST.pants); look.tenis = pk(ST.tenis);
    look.hatColor = pk([C.amarelo, C.verde, C.azul, C.vermelho, C.branco, C.preto, C.rosa]);
    look.acess = Object.entries(ST.acess || {}).filter(([, p]) => R() < p).map(([id]) => id);
    look.barba = body === 'cara' && ST.barba && R() < ST.barba[0] ? pk(ST.barba[1]) : null;
    if (ST.metal) { // estátua viva: pele, cabelo e roupa da mesma tinta
      const m = pk(['#b8bcc4', '#b8bcc4', '#c9a84a', '#a8743a']);
      Object.assign(look, { skin: m, hairColor: m, shirt: m, pants: m, hatColor: m, printColor: m, estampa: 'lisa', acess: [], barba: null });
    }
  }
  look.retrato = `${arch.id}_${body}`; // retrato grande da conversa: assets/retratos/<tipo>_<cara|mina>_<expressão>.png
  return look;
}
