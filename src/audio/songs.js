// As 3 faixas originais do rádio da oficina. Cada compasso é 2/4 (8 semicolcheias).
// Um compasso com dois acordes ("Dm7 G7") troca no tempo 2.
// form: ordem das partes; mel = assobio/flauta toca (1 ou 2 = variação); loopFrom = volta para cá.
export const SONGS = [
  {
    name: 'Samba da Gambiarra',
    bpm: 98, key: 'C', scale: 'major', seed: 11, swing: 1,
    lead: { kind: 'assobio', lo: 74, hi: 91, busy: false },
    sections: {
      intro: { bars: ['Dm7', 'G7', 'C6', 'A7b9'] },
      A: { bars: ['C6', 'A7', 'Dm7', 'G7', 'Em7', 'A7', 'Dm7 G7', 'C6'] },
      B: { bars: ['C7', 'F6', 'Fm6', 'Em7 A7', 'D7', 'G7', 'C6 A7', 'Dm7 G7'] },
      V: { bars: ['G7'] },
    },
    form: [{ s: 'intro' }, { s: 'A' }, { s: 'A', mel: 1 }, { s: 'B', mel: 1 }, { s: 'A', mel: 1 }, { s: 'V' },
      { s: 'B' }, { s: 'B', mel: 2 }, { s: 'A', mel: 2 }, { s: 'V' }],
    loopFrom: 1,
  },
  {
    name: 'Pagode do Macaco Hidráulico',
    bpm: 94, key: 'G', scale: 'major', seed: 23, swing: 1.3,
    lead: { kind: 'flauta', lo: 72, hi: 88, busy: false },
    sections: {
      intro: { bars: ['Am7', 'D7', 'Bm7 E7', 'Am7 D7'] },
      A: { bars: ['G6', 'E7', 'Am7', 'D7', 'Bm7', 'E7', 'Am7 D7', 'G6'] },
      B: { bars: ['Em7', 'B7', 'Em7', 'E7', 'Am7', 'D7', 'Gmaj7 E7', 'Am7 D7'] },
      V: { bars: ['D7'] },
    },
    form: [{ s: 'intro' }, { s: 'A' }, { s: 'A', mel: 1 }, { s: 'B', mel: 1 }, { s: 'V' }, { s: 'A', mel: 2 },
      { s: 'B' }, { s: 'B', mel: 1 }, { s: 'A', mel: 1 }, { s: 'V' }],
    loopFrom: 1,
  },
  {
    name: 'Chorinho da Chave Inglesa',
    bpm: 104, key: 'D', scale: 'minor', seed: 37, swing: 0.8,
    lead: { kind: 'flauta', lo: 74, hi: 91, busy: true },
    sections: {
      intro: { bars: ['Em7b5 A7', 'Dm', 'Em7b5', 'A7b9'] },
      A: { bars: ['Dm', 'A7', 'A7', 'Dm', 'D7', 'Gm', 'Em7b5 A7', 'Dm'] },
      // parte B no relativo maior (Fá), com Bb7 de passagem voltando para o Ré menor
      B: { bars: ['F6', 'D7', 'Gm7', 'C7', 'F6', 'A7', 'Dm Bb7', 'Em7b5 A7'], key: 'F', scale: 'major' },
      V: { bars: ['A7'] },
    },
    form: [{ s: 'intro' }, { s: 'A', mel: 1 }, { s: 'A', mel: 2 }, { s: 'B' }, { s: 'B', mel: 1 }, { s: 'V' },
      { s: 'A', mel: 1 }, { s: 'B', mel: 2 }, { s: 'A' }, { s: 'V' }],
    loopFrom: 1,
  },
];
