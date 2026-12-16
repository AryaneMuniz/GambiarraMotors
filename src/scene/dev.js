// Página de teste da garagem (dono: gráficos). Abra src/scene/dev.html?gfx=low|high
import { createGarage } from './garage.js';
import { UPGRADE_IDS } from './world.js';
const gfx = new URLSearchParams(location.search).get('gfx') || 'high';
const g = await createGarage(document.getElementById('v'), { gfx });
window.garage = g;
const rs = () => g.resize(innerWidth, innerHeight); addEventListener('resize', rs); rs();
const ms = document.getElementById('ms'); let last = performance.now(), acc = 0, n = 0, work = 0;
(function f(t) { const dt = Math.min(0.05, (t - last) / 1000); last = t; const a = performance.now(); g.update(dt); g.render(); g.renderer.getContext().finish(); work += performance.now() - a; acc += dt; n++;
  if (acc > 1) { ms.textContent = `${gfx} · ${(acc * 1000 / n).toFixed(1)} ms/quadro · trabalho ${(work / n).toFixed(1)} ms · draw ${g.renderer.info.render.calls}`; window.frameMs = work / n; acc = 0; n = 0; work = 0; } requestAnimationFrame(f); })(last);
g.onPick(e => console.log('[pick]', e.name));
const P = document.getElementById('p'); const ups = {};
const sec = (t) => P.insertAdjacentHTML('beforeend', `<b>${t}</b>`);
const btn = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.onclick = fn; P.appendChild(b); return b; };
sec(`gfx: ${gfx}`); btn('low', () => (location.search = '?gfx=low')); btn('high', () => (location.search = '?gfx=high'));
sec('carro');
for (const m of ['sedan', 'hatchback-sports', 'suv', 'suv-luxury', 'taxi', 'van', 'delivery', 'truck', 'police', 'ambulance', 'firetruck', 'garbage-truck'])
  btn(m, () => g.carArrive({ model: m, color: ['#d9622b', '#2ec4d6', '#ff7aa8', '#009c3b', '#ffdf00'][(Math.random() * 5) | 0] }));
btn('sair', () => g.carLeave()); btn('abrir capô', () => g.openHood()); btn('fechar capô', () => g.closeHood());
sec('estado'); btn('fumaça branca', () => g.setCarState({ smoke: 'white' })); btn('fumaça preta', () => g.setCarState({ smoke: 'black', shaking: true })); btn('tremendo', () => g.setCarState({ shaking: true })); btn('normal', () => g.setCarState(null));
sec('câmera'); for (const s of ['porta', 'carro', 'capo', 'roda', 'bancada', 'balcao', 'radio']) btn(s, () => g.goTo(s));
sec('cliente');
btn('cara', () => g.setCustomer({ body: 'cara', skin: 3, hair: 'curto', hairColor: '#2a1810', outfit: '#ffdf00', hat: 'bone' }));
btn('mina', () => g.setCustomer({ body: 'mina', skin: 1, hair: 'longo', hairColor: '#7a3b1a', outfit: '#ff7aa8', hat: null }));
btn('vó', () => g.setCustomer({ body: 'mina', skin: 5, hair: 'coque', hairColor: '#cccccc', outfit: '#2ec4d6', hat: 'chapeu_palha' }));
btn('sem cliente', () => g.setCustomer(null));
sec('melhorias'); btn('todas', () => { UPGRADE_IDS.forEach(i => (ups[i] = true)); g.setUpgrades(ups); }); btn('nenhuma', () => { UPGRADE_IDS.forEach(i => delete ups[i]); g.setUpgrades(ups); });
for (const id of UPGRADE_IDS) btn(id, () => { ups[id] = !ups[id]; g.setUpgrades(ups); });
