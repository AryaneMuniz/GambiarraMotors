// Títulos da oficina pela fama (estrelas). Dono: lógica (dados puros).
export const FAME_TITLES = [
  { min: 0, name: 'Gambiarreiro' },
  { min: 2, name: 'Quebra-galho' },
  { min: 3, name: 'Mecânico de confiança' },
  { min: 4, name: 'Mestre da rua' },
  { min: 4.7, name: 'Lenda da quebrada' },
];
export const fameTitle = (rep) => FAME_TITLES.reduce((t, x) => ((Number(rep) || 0) >= x.min ? x : t), FAME_TITLES[0]).name;
