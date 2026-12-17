// Clientes especiais: chegam uma vez só, num dia marcado, com fala própria e presente no fim.
// Dono: lógica (dados puros).
export const SPECIALS = [
  {
    id: 'neyrio', day: 50, archetype: 'influencer', gift: 'camisa',
    look: { name: 'Neyrio', body: 'cara', skin: 3, hair: 'topete', hairColor: '#e8c060', outfit: '#f1c43c', hat: null },
    car: { model: 'hatchback-sports', kind: 'sport', color: '#2b2724', nickname: 'Vizinha' },
    faults: ['brake', 'spark'],
    greeting: 'E aí, mestre! Ouvi falar que aqui conserta de tudo. Trouxe a Vizinha, minha xodó, ela tá dando uns sustos.',
    complaint: 'A Vizinha tá freando meio torta e engasgando quando eu piso. Já levei em concessionária chique e ninguém resolveu.',
    service: {
      otimo: 'Que isso, mestre! A Vizinha tá voando! Melhor que qualquer oficina de famoso.',
      ok: 'Tá rodando, valeu demais! Vou indicar pros parças.',
      ruim: 'Hmm… ela ainda tá estranha, mas valeu pela força, mestre.',
    },
    // presente só quando ele gosta (serviço ótimo); senão vai embora sem dar
    giftLine: 'Pô, você salvou a Vizinha! Toma, minha camisa da seleção, autografada e emoldurada. Pendura aí na parede!',
  },
];
export const SPECIAL_BY_ID = Object.fromEntries(SPECIALS.map(s => [s.id, s]));
