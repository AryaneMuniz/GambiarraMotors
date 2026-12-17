// Carros (modelos .glb em assets/models/carkit/). Dono: lógica.
// weight: frequência relativa; minRep: reputação mínima; needs: upgrade exigido para aparecer;
// diff: bônus de dificuldade (carro grande/chique = serviço mais caro).
export const CARS = [
  { model: 'besouro', name: 'Besouro', weight: 9, minRep: 0, diff: 0,
    nicknames: ['o besourinho', 'a Joaninha', 'o Bicho', 'o véio de guerra', 'a Tartaruga'] },
  { model: 'perua', name: 'Perua', weight: 7, minRep: 0, diff: 0,
    nicknames: ['a perua do Tio', 'a Lotação', 'o Pão de Forma', 'a Kombosa', 'a Saia e Blusa'] },
  { model: 'quadradinho', name: 'Quadradinho', weight: 9, minRep: 0, diff: 0,
    nicknames: ['o quadradinho', 'o Caixote', 'o Tijolinho', 'o Bolinha (não é bolinha)', 'o Guerreiro'] },
  { model: 'bolinha', name: 'Bolinha', weight: 8, minRep: 0, diff: 0,
    nicknames: ['a Bolinha', 'o Sabonete', 'a Pulguinha', 'o Redondinho', 'a Xodó'] },
  { model: 'brasa', name: 'Brasa', weight: 7, minRep: 0, diff: 0,
    nicknames: ['a Brasa', 'a Bananinha', 'o Caixotão', 'a Relíquia', 'a véia de guerra'] },
  { model: 'furgaozinho', name: 'Furgãozinho', weight: 6, minRep: 0, diff: 0,
    nicknames: ['o Baúzinho', 'a Firma', 'o Furgãozinho', 'a Mulinha', 'o Entrega Rápida'] },
  { model: 'sedan', name: 'Sedã', weight: 10, minRep: 0, diff: 0,
    nicknames: ['a possante', 'o sedanzão', 'a Belinha', 'minha nave', 'o Tubarão', 'a véia de guerra'] },
  { model: 'hatchback-sports', name: 'Hatch esportivo', weight: 7, minRep: 0, diff: 0,
    nicknames: ['o foguetinho', 'a Pimentinha', 'o Turbinado (sem turbo)', 'minha nave', 'o Raio'] },
  { model: 'taxi', name: 'Táxi', weight: 6, minRep: 0, diff: 0,
    nicknames: ['o ganha-pão', 'a Amarelinha', 'o escritório', 'a Firmeza'] },
  { model: 'van', name: 'Van', weight: 5, minRep: 0, diff: 0,
    nicknames: ['a Kombosa', 'o busão da família', 'a Lotação', 'o Baú'] },
  { model: 'delivery', name: 'Furgão de entrega', weight: 5, minRep: 0, diff: 0,
    nicknames: ['o Burro de Carga', 'a Firma', 'o Entregão', 'a Mula'] },
  { model: 'suv', name: 'SUV', weight: 6, minRep: 1, diff: 1,
    nicknames: ['o Tanque', 'a Jamanta', 'o Trator Urbano', 'o Brutão'] },
  { model: 'suv-luxury', name: 'SUV de luxo', weight: 4, minRep: 2, diff: 1,
    nicknames: ['a Princesa', 'o Navio', 'meu xodó', 'a Joia', 'o Importado'] },
  { model: 'truck', name: 'Caminhonete', weight: 4, minRep: 1, diff: 1,
    nicknames: ['a Brutona', 'a Cabine Dupla', 'o Burrão', 'a Valente'] },
  // raros
  { model: 'police', name: 'Viatura', weight: 1, minRep: 4, diff: 1, rare: true,
    nicknames: ['a viatura', 'a Patrulheira', 'a Giroflex'] },
  { model: 'ambulance', name: 'Ambulância', weight: 1, minRep: 4, diff: 1, rare: true,
    nicknames: ['a ambulância', 'a Salva-Vidas', 'a Uiuiu'] },
  { model: 'garbage-truck', name: 'Caminhão de lixo', weight: 1, minRep: 3, diff: 2, rare: true, needs: 'elevador',
    nicknames: ['o Cheirosinho', 'o Caminhão da Limpeza', 'o Gigante'] },
  { model: 'firetruck', name: 'Caminhão de bombeiro', weight: 0.6, minRep: 4.5, diff: 2, rare: true, needs: 'elevador',
    nicknames: ['o Vermelhão', 'a Escada Magirus', 'o Apaga-Fogo'] },
];

// Cores de carro (hex) — paleta Brazil core + cores comuns de rua.
export const CAR_COLORS = [
  '#f4efe6', '#c9c4bb', '#5d5f63', '#1f2327', '#b3271e', '#d9622b', '#ffdf00', '#009c3b',
  '#002776', '#2ec4d6', '#8fd3c1', '#ff7aa8', '#7a4a2a', '#e8c07a', '#3d6b4f',
];
// paleta própria por modelo (fusquinha nas cores clarinhas de antigamente)
export const MODEL_COLORS = {
  besouro: ['#6fa8d6', '#8cc0e6', '#f1ece0', '#a8d8c0', '#f3dc8a', '#e9c9b0', '#c9d6e3', '#d64f3f', '#4f8fa6'],
  bolinha: ['#c7453b', '#f1ece0', '#3d6fa8', '#5d5f63', '#e8c07a', '#2e7d5b'],
  brasa: ['#e9b44c', '#f1ece0', '#8a5a3a', '#3d6b4f', '#d9622b', '#c9c4bb'],
  furgaozinho: ['#f1ece0', '#f4efe6', '#c9c4bb', '#d64f3f'],
};
// cores fixas dos carros raros (ou null = do próprio modelo)
export const RARE_COLORS = { police: '#f4efe6', ambulance: '#f4efe6', 'garbage-truck': '#3d6b4f', firetruck: '#b3271e' };

export const CAR_BY_MODEL = Object.fromEntries(CARS.map(c => [c.model, c]));

// Placa Mercosul brasileira inventada: ABC1D23
export function makePlate(rng) {
  const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', D = '0123456789';
  const l = () => L[Math.floor(rng() * 26)], d = () => D[Math.floor(rng() * 10)];
  return l() + l() + l() + d() + l() + d() + d();
}
