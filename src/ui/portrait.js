// STUB (dono: telas) — substituir pelo sistema de retratos.
export function renderPortrait(look, { size = 160 } = {}) {
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('width', size); s.setAttribute('height', size);
  s.innerHTML = `<circle cx="50" cy="45" r="28" fill="#c98b6b"/><rect x="20" y="75" width="60" height="25" fill="${look?.outfit || '#009c3b'}"/>`; return s;
}
export function randomLook(rng) { return { name: 'Cliente', body: rng() < .5 ? 'cara' : 'mina', skin: Math.floor(rng() * 6), hair: 'curto', hairColor: '#2a1810', outfit: '#ffdf00', hat: null }; }
