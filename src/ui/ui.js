// STUB (dono: telas) — substituir pelas telas completas no estilo Brazil core.
import { renderPortrait } from './portrait.js';
export function createUI(root, { game, bus }) {
  const box = (html) => { const d = document.createElement('div'); d.className = 'dlg'; d.innerHTML = html; root.append(d); return d; };
  const choose = (d, choices) => new Promise((res) => { if (!choices) { d.onclick = () => { d.remove(); res(null); }; return; }
    for (const c of choices) { const b = document.createElement('button'); b.textContent = c.label; b.onclick = (e) => { e.stopPropagation(); d.remove(); res(c.id); }; d.querySelector('.ch').append(b); } });
  return {
    setGame(g) { game = g; },
    showMainMenu() { const d = box('<div><b>GAMBIARRA MOTORS</b><div class="ch"></div></div>'); return choose(d, [{ id: game.state.day ? 'continuar' : 'novo', label: game.state.day ? 'Continuar' : 'Novo jogo' }, { id: 'novo', label: 'Novo jogo' }]); },
    async showCreator() { return game.state.player; },
    showDialogue({ look, name, text, choices }) { const d = box('<div></div><div><b>' + name + '</b><p>' + text + '</p><div class="ch"></div></div>'); d.firstChild.append(renderPortrait(look, { size: 90 })); return choose(d, choices); },
    showHUD() {}, hideHUD() {}, toast() {}, async showShop() {}, async showDaySummary(s) { const d = box('<div>Fim do dia. Saldo ' + s.net + '<div class="ch"></div></div>'); return choose(d, [{ id: 'ok', label: 'Ok' }]); },
    async showSettings() {}, showJobPanel() {}, hideJobPanel() {},
  };
}
