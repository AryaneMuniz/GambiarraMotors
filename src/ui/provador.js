// Provador do Brechó: ícones em pixel art das categorias do criador (12x12, ampliados sem suavizar).
const PAL = { k: '#1d1410', y: '#ffdf00', w: '#f4efe6', g: '#009c3b', b: '#2ec4d6', r: '#c7453b', s: '#e9b48c', h: '#3a2216', n: '#3d5a80' };
const ART = {
  corpo: ['....kkkk....', '...kssssk...', '...kssssk...', '....kssk....', '..kkggggkk..', '.kggggggggk.', '.kgkggggkgk.', '.kskggggksk.', '...knnnnk...', '...knkknk...', '...knkknk...', '...kkk.kkk..'],
  cabelo: ['..kkkkkkkk..', '.khhhhhhhhk.', 'khhhhhhhhhhk', 'khhssssssshk', 'khsskssksshk', 'khsssssssshk', 'khhsskksshhk', 'khhhssssshhk', 'khhhhkkhhhhk', 'khhhhhhhhhhk', '.khhhhhhhhk.', '..kkkkkkkk..'],
  rosto: ['...kkkkkk...', '..kssssssk..', '.kssssssssk.', 'kssksssskssk', 'kssksssskssk', 'kssssssssssk', 'kssshhhhsssk', 'kssssrrssssk', '.kssssssssk.', '..kssssssk..', '...kkkkkk...', '............'],
  cima: ['............', '..kkkkkkkk..', '.kyyykkyyyk.', 'kyyyyyyyyyyk', 'kyyyyyyyyyyk', 'kkkyyyyyykkk', '..kyyyyyyk..', '..kyygyyyk..', '..kyyyyyyk..', '..kyyyyyyk..', '..kkkkkkkk..', '............'],
  baixo: ['............', '..kkkkkkkk..', '..knnnnnnk..', '..knnnnnnk..', '..knnkknnk..', '..knnkknnk..', '.knnnkknnnk.', '.knnnkknnnk.', '.knnnkknnnk.', 'knnnnkknnnnk', 'kkkkkkkkkkkk', '............'],
  pes: ['............', '............', '............', '..kkkk......', '.kwwwwk.....', '.kwwrwwkk...', '.kwwwrwwwkk.', '.kwwwwwwwwwk', 'kkkkkkkkkkkk', 'kwwwwwwwwwwk', 'kkkkkkkkkkkk', '............'],
  cabeca: ['............', '............', '...kkkkkk...', '..kbbbwbbk..', '.kbbbbwbbbk.', '.kbbbbbbbbk.', '.kkkkkkkkkkk', '....kbbbbbbk', '.....kkkkkk.', '............', '............', '............'],
  trajes: ['.....kk.....', '....k..k....', '.......k....', '......k.....', '.....kk.....', '...kkyykk...', '..kyyyyyyk..', '.kyyyyyyyyk.', 'kyyyyyyyyyyk', 'kkkkkkkkkkkk', '............', '............'],
  acess: ['............', '............', '............', 'kkkkkkkkkkkk', 'kbbbbkkbbbbk', 'kbwbbkkbwbbk', 'kbbbbkkbbbbk', '.kkkk..kkkk.', '............', '............', '............', '............'],
};
const cache = {};
/** Ícone da categoria como dataURL (canvas 12x12; quem mostra amplia com image-rendering: pixelated). */
export function provIcon(id) {
  if (cache[id]) return cache[id];
  const rows = ART[id]; if (!rows) return '';
  const cv = document.createElement('canvas'); cv.width = 12; cv.height = 12;
  const g = cv.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (PAL[ch]) { g.fillStyle = PAL[ch]; g.fillRect(x, y, 1, 1); } }));
  return (cache[id] = cv.toDataURL());
}
