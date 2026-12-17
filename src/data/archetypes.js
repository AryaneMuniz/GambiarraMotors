// Arquétipos de clientes (do DESIGN). Dono: lógica.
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
    names: { cara: ['Seu Zé', 'Seu Valdir', 'Seu Joca', 'Tio Nelsão', 'Seu Barbosa', 'Seu Arlindo', 'Tio Carlão'], mina: ['Tia Rosângela', 'Dona Marlene', 'Tia Sônia'] },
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
    names: { mina: ['Dona Cida', 'Dona Neusa', 'Dona Zuleide', 'Dona Benedita', 'Vó Lurdes', 'Dona Iracema'], cara: ['Seu Benedito', 'Vô Tonico'] },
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
    names: { cara: ['Kauã', 'Ryan', 'Matheus', 'Thiaguinho', 'Pedrinho'], mina: ['Larissa', 'Bia', 'Camila', 'Rayssa'] },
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
];

export const ARCHETYPE_BY_ID = Object.fromEntries(ARCHETYPES.map(a => [a.id, a]));

const pickArr = (rng, arr) => arr[Math.floor(rng() * arr.length)];

// Sorteia um PlayerLook coerente com o arquétipo. Retorna { name, body, skin, hair, hairColor, outfit, hat }.
export function rollCustomerLook(rng, arch) {
  const L = arch.look;
  const body = rng() < (L.body.cara ?? .5) ? 'cara' : 'mina';
  const names = arch.names[body] && arch.names[body].length ? arch.names[body] : arch.names.cara || arch.names.mina;
  let hair = pickArr(rng, L.hair);
  if (hair === 'careca' && body === 'mina') hair = 'curto';
  const look = {
    name: pickArr(rng, names),
    body,
    skin: Math.floor(rng() * 6),
    hair,
    hairColor: pickArr(rng, L.hairColor),
    outfit: pickArr(rng, L.outfit),
    hat: pickArr(rng, L.hat) ?? null,
  };
  // tipo de corpo sai do próprio cliente (sem gastar sorteio)
  let hsh = 7; for (const c of look.name + look.skin + look.hair + look.outfit) hsh = (hsh * 31 + c.charCodeAt(0)) >>> 0;
  look.build = ['magro', 'medio', 'medio', 'gordinho', 'forte'][hsh % 5];
  return look;
}
