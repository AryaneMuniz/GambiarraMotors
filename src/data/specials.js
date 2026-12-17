// Clientes especiais: chegam uma vez só, num dia marcado, com fala própria e presente no fim.
// Dono: lógica (dados puros).
export const SPECIALS = [
  {
    id: 'neyrio', day: 50, minRep: 3.5, archetype: 'influencer', gift: 'camisa',
    lostLine: 'Chegou fofoca: o Neyrio levou a Vizinha pra arrumar na oficina do Zé. A fama daqui ainda não chegou nele…',
    look: { name: 'Neyrio', retrato: 'neyrio', body: 'cara', skin: 3, hair: 'topete', hairColor: '#e8c060', outfit: '#f1c43c', hat: null },
    car: { model: 'hatchback-sports', kind: 'sport', color: '#2b2724', nickname: 'Vizinha' },
    faults: ['brake', 'spark'],
    // a graça: ele precisa da Vizinha pronta pra fugir pro carnaval antes que o time perceba
    calendar: { title: 'Carnaval', hint: 'Um famoso vai aparecer de fininho precisando de ajuda pra fugir pro carnaval…' },
    greeting: 'Psiu! Fecha esse portão, mestre! Ninguém pode saber que eu tô aqui. Preciso da Vizinha zerada hoje: vou fugir pro carnaval antes que o time perceba!',
    complaint: 'Ela tá esquisita na hora de parar e engasga quando eu piso. Se ela me deixar na mão na estrada, me acham no bloco e acabou a fantasia!',
    service: {
      otimo: 'Isso, mestre! A Vizinha tá voando! Ninguém me pega até a Quarta-feira de Cinzas!',
      ok: 'Tá rodando… vou ter que ir devagarinho pra não chamar atenção. Valeu, mestre!',
      ruim: 'Ih, ela ainda tá engasgando… vão me pegar na primeira esquina. Tchau, mestre!',
    },
    // presente só quando ele gosta (serviço ótimo); senão vai embora sem dar
    giftLine: 'Você salvou meu carnaval! Toma, minha camisa da seleção autografada, já na moldura. Mas ó: você não me viu aqui, hein!',
  },
];
export const SPECIAL_BY_ID = Object.fromEntries(SPECIALS.map(s => [s.id, s]));
