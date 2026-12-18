// Telas do Gambiarra Motors (HTML/CSS por cima do canvas 3D). Dono: telas.
// Contrato em docs/ARCHITECTURE.md → "Contrato: telas".
import { fameTitle } from '../data/fame.js';
import {
  renderPortrait, renderFullBody, poseFullBody, randomLook, SKINS, HAIRS_CARA, HAIRS_MINA, HAIRS, HATS,
  HAIR_COLORS, OUTFITS, HAT_COLORS, HAIR_NAMES, HAT_NAMES,
  BUILDS, BUILD_NAMES, ROUPAS, ROUPA_NAMES, ESTAMPAS, ESTAMPA_NAMES, CALCAS, CALCA_NAMES, TENIS, TENIS_NAMES, BARBAS, BARBA_NAMES, ACESSORIOS, ACESSORIO_NAMES, SHIRT_COLORS, PANTS_COLORS,
} from './portrait.js';
import { FAULTS } from '../data/faults.js';
import { NETOS, NETO_BY_ID, jogadorDe } from '../data/netos.js';
import { OFICIOS, TIMES, RADIOS, TIME_BY_ID, RADIO_BY_ID } from '../data/ficha.js';
import { pixelSprite } from './pixel.js';
import { busto } from './busto.js';
import { PHASES } from '../data/upgrades.js';
import { animate } from './loading.js';
import { drawBeachPixel } from './loading-pixel.js';
import { drawRuaPixel, ONIBUS_PARADO } from './menu-rua.js';
import { createRuaViva, RUA_W, RUA_H } from './rua-viva.js';
import { PERSONAGENS, EVENTOS_ATO1 } from '../data/ato1.js';
import { createSavingDrawer } from './saving.js';

// ---------- utilidades ----------
const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 0, maximumFractionDigits: 2 });
const BRL2 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 2 });
// inteiro: R$ 150 · com centavos: sempre 2 casas (R$ 1.234,50)
export const money = (v) => { const n = Math.round((Number(v) || 0) * 100) / 100; return (Number.isInteger(n) ? BRL : BRL2).format(n); };
const NUM = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });

function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
  return e;
}
const ICON = {
  radio: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="8" width="19" height="12" rx="2.5" fill="currentColor"/><path d="M6 8 L17 3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="14" r="3.2" fill="#f4efe6"/><circle cx="8" cy="14" r="1.3" fill="currentColor"/><rect x="13.5" y="11" width="5.5" height="1.6" rx=".8" fill="#f4efe6"/><rect x="13.5" y="14.5" width="5.5" height="1.6" rx=".8" fill="#f4efe6"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5 L13 12 L4 19Z M12 5 L21 12 L12 19Z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5" fill="currentColor"/><rect x="14" y="4" width="5" height="16" rx="1.5" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4 L20 12 L6 20Z" fill="currentColor"/></svg>',
  nota: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 L20 2 V15.5 A3 3 0 1 1 18 12.7 V6.3 L11 7.6 V17.5 A3 3 0 1 1 9 14.7Z" fill="currentColor"/></svg>',
  notaOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 L20 2 V15.5 A3 3 0 1 1 18 12.7 V6.3 L11 7.6 V17.5 A3 3 0 1 1 9 14.7Z" fill="currentColor" opacity=".45"/><path d="M3 3 L21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10.3 2h3.4l.5 2.6a8 8 0 0 1 2 .9l2.2-1.5 2.4 2.4-1.5 2.2c.4.6.7 1.3.9 2l2.6.5v3.4l-2.6.5a8 8 0 0 1-.9 2l1.5 2.2-2.4 2.4-2.2-1.5a8 8 0 0 1-2 .9l-.5 2.6h-3.4l-.5-2.6a8 8 0 0 1-2-.9l-2.2 1.5-2.4-2.4 1.5-2.2a8 8 0 0 1-.9-2L2 13.7v-3.4l2.6-.5c.2-.7.5-1.4.9-2L4 5.6 6.4 3.2l2.2 1.5c.6-.4 1.3-.7 2-.9zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/></svg>',
  dice: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor"/><g fill="#f4efe6"><circle cx="8" cy="8" r="1.8"/><circle cx="16" cy="8" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="8" cy="16" r="1.8"/><circle cx="16" cy="16" r="1.8"/></g></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5 L9.5 18 L20 6" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
};

const MODEL_NAMES = { sedan: 'Sedã', 'hatchback-sports': 'Hatch esportivo', suv: 'SUV', 'suv-luxury': 'SUV de luxo', taxi: 'Táxi', van: 'Van', delivery: 'Furgão de entrega', truck: 'Caminhonete', police: 'Viatura', ambulance: 'Ambulância' };
const ARCH_NAMES = { tiozao: 'Tiozão do churrasco', app: 'Motorista de app', motorista_app: 'Motorista de app', uber: 'Motorista de app', dona_cida: 'Vó que dirige devagar', vo: 'Vó que dirige devagar', cida: 'Vó que dirige devagar', patricinha: 'Patricinha do condomínio', taxista: 'Taxista contador de causo', entregador: 'Entregador apressado', fazendeiro: 'Fazendeiro', influencer: 'Influencer', pastor: 'Pastor da esquina', torcedor: 'Torcedor fanático', drag: 'Drag queen', vovo_hidro: 'Vovó da hidroginástica', funkeiro: 'Funkeiro de lupa', estatua: 'Estátua viva do centro', marombeiro: 'Marombeiro', roqueiro: 'Roqueiro das antigas', palhaco: 'Palhaço do semáforo', noiva: 'Noiva fugida', surfista: 'Surfista parafinado' };
// o tipo do cliente segue o gênero dele (antes: "Larissa · Entregador apressado", "Seu Afonso · Vovó da hidroginástica")
const ARCH_MINA = { tiozao: 'Tia do churrasco', taxista: 'Taxista contadora de causo', entregador: 'Entregadora apressada', fazendeiro: 'Fazendeira', pastor: 'Pastora da esquina', torcedor: 'Torcedora fanática', funkeiro: 'Funkeira de lupa', marombeiro: 'Marombeira', roqueiro: 'Roqueira das antigas', palhaco: 'Palhaça do semáforo', surfista: 'Surfista parafinada' };
const ARCH_CARA = { dona_cida: 'Vô que dirige devagar', vo: 'Vô que dirige devagar', cida: 'Vô que dirige devagar', vovo_hidro: 'Vovô da hidroginástica', patricinha: 'Mauricinho do condomínio', noiva: 'Noivo fugido' };
export const tipoCliente = (archetype, body) => (body === 'mina' ? ARCH_MINA[archetype] : body === 'cara' ? ARCH_CARA[archetype] : null) || ARCH_NAMES[archetype] || '';
const pretty = (s) => String(s || '').replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

const STEPS = ['Chegada', 'Diagnóstico', 'Orçamento', 'Conserto', 'Entrega'];
// etapa ATUAL a partir de job.stage (o carro já chegou quando a ordem existe)
const STAGE_STEP = { arrived: 1, diagnosed: 2, quoted: 3, repairing: 3, done: 4 };

function starsEl(rep, big = false) {
  const v = Math.max(0, Math.min(5, Math.round((Number(rep) || 0) * 2) / 2));
  const wrap = h('span', { class: 'gm-stars' + (big ? ' big' : ''), role: 'img', 'aria-label': `Reputação: ${NUM.format(v)} de 5 estrelas`, title: `Reputação ${NUM.format(v)}/5` });
  for (let i = 0; i < 5; i++) {
    const fill = Math.max(0, Math.min(1, v - i));
    wrap.append(h('span', { class: 'gm-star', html: ICON.star }, h('span', { class: 'gm-star-fill', style: { width: fill * 100 + '%' }, html: ICON.star })));
  }
  return wrap;
}

function plateEl(plate) {
  return h('span', { class: 'gm-plate', 'aria-label': 'Placa ' + (plate || '') },
    h('span', { class: 'gm-plate-top' }, h('i', { class: 'gm-plate-flag' }), 'BRASIL'),
    h('span', { class: 'gm-plate-num', text: String(plate || 'BRA0S00').toUpperCase() }));
}

function loadFonts() {
  if (document.getElementById('gm-fonts')) return;
  const pre = h('link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' });
  const l = h('link', { id: 'gm-fonts', rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Bungee&family=Baloo+2:wght@500;600;700;800&family=Permanent+Marker&family=Pixelify+Sans:wght@400;500;600;700&family=DotGothic16&display=swap' });
  document.head.append(pre, l);
}

let catalogP = null;
function loadCatalog() {
  if (!catalogP) catalogP = (async () => {
    let parts, ups;
    try { parts = (await import('../data/parts.js')).PARTS; } catch { /* ainda não existe */ }
    try { ups = (await import('../data/upgrades.js')).UPGRADES; } catch { /* ainda não existe */ }
    if (!parts || !ups) {
      const fb = await import('./fallback-data.js');
      if (!parts) { parts = fb.PARTS; console.warn('[telas] usando catálogo de peças de reserva'); }
      if (!ups) { ups = fb.UPGRADES; console.warn('[telas] usando catálogo de melhorias de reserva'); }
      catalogP = null; // tenta de novo na próxima vez
    }
    return { PARTS: parts || [], UPGRADES: ups || [] };
  })();
  return catalogP;
}

// ======================================================================
export function createUI(root, { game, bus }) {
  loadFonts();
  root.classList.add('gm-root');

  // ---- teclado: só a tela do topo da pilha recebe ----
  const keyStack = [];
  const pushKeys = (fn) => { keyStack.push(fn); return () => { const i = keyStack.lastIndexOf(fn); if (i >= 0) keyStack.splice(i, 1); }; };
  let menuJogoAberto = false;
  addEventListener('keydown', (e) => {
    const top = keyStack[keyStack.length - 1];
    const t = e.target;
    const typing = t && (t.tagName === 'INPUT' && t.type !== 'range' || t.tagName === 'TEXTAREA');
    if (typing && e.key !== 'Escape' && e.key !== 'Enter') return;
    if (top) top(e);
    // Esc em qualquer lugar do jogo (oficina, conversa, minijogo) abre o Menu do jogo; janelas que usam o Esc pra fechar não chegam aqui
    if (e.key === 'Escape' && !e.defaultPrevented && !menuJogoAberto && root.querySelector('.gm-hud')) { e.preventDefault(); showGameMenu(); }
  });

  // som de clique em qualquer botão
  root.addEventListener('click', (e) => { if (e.target.closest('button')) bus.emit('sfx', { name: 'clique' }); });

  const layer = (cls, attrs = {}, ...kids) => { const d = h('div', { class: 'gm-layer ' + cls, ...attrs }, ...kids); root.append(d); return d; };
  const closeLayer = (d) => { if (!d || !d.isConnected) return; d.classList.add('gm-out'); setTimeout(() => d.remove(), 160); };

  // navegação por setas numa lista de botões
  function arrowNav(e, buttons, cols = 1) {
    const list = buttons.filter((b) => !b.disabled && b.offsetParent !== null);
    if (!list.length) return false;
    const i = list.indexOf(document.activeElement);
    let n = null;
    if (e.key === 'ArrowDown') n = i < 0 ? 0 : Math.min(list.length - 1, i + cols);
    else if (e.key === 'ArrowUp') n = i < 0 ? list.length - 1 : Math.max(0, i - cols);
    else if (e.key === 'ArrowRight' && cols > 1) n = i < 0 ? 0 : Math.min(list.length - 1, i + 1);
    else if (e.key === 'ArrowLeft' && cols > 1) n = i < 0 ? 0 : Math.max(0, i - 1);
    if (n == null) return false;
    e.preventDefault(); list[n].focus(); return true;
  }

  // ================= TOAST =================
  const toasts = h('div', { class: 'gm-toasts', 'aria-live': 'polite' });
  root.append(toasts);
  root.append(h('div', { class: 'gm-rotate', role: 'status' }, h('div', { class: 'gm-rotate-ico', text: '📱' }), h('p', { text: 'Vira o celular de ladinho pra jogar!' }), h('small', { text: 'A oficina é larga, cabe melhor deitado.' })));
  function toast(text, kind = 'info') {
    const t = h('div', { class: 'gm-toast gm-toast-' + kind, text });
    t.style.setProperty('--rot', (Math.random() * 4 - 2).toFixed(1) + 'deg');
    toasts.append(t);
    while (toasts.children.length > 3) toasts.firstChild.remove();
    setTimeout(() => { t.classList.add('gm-out'); setTimeout(() => t.remove(), 300); }, 2600);
  }

  // ================= HUD =================
  let hud = null, hudState = null, shownMoney = null;
  function buildHUD() {
    hud = h('div', { class: 'gm-hud' });
    root.append(hud);
  }
  function renderHUD(state) {
    if (!hud) return;
    const s = state || game.state;
    hudState = s;
    const music = s.settings?.music !== false;
    hud.replaceChildren(
      h('div', { class: 'gm-hud-left' },
        h('div', { class: 'gm-hud-money' }, h('small', { text: 'Caixa' }), h('b', { class: 'gm-hud-money-v', text: money(s.money) })),
        h('div', { class: 'gm-hud-day' }, h('small', { text: 'Dia' }), h('b', { text: String(s.day || 0) })),
        h('div', { class: 'gm-hud-rep' }, starsEl(s.reputation), h('small', { class: 'gm-hud-title', text: fameTitle(s.reputation) })),
        (() => { const d = s.story?.divida; if (!d || !['aberta', 'parcelada'].includes(d.status)) return null; // lembrete da dívida (Ato 1)
          const resta = d.prazo - (s.day || 0), quem = d.credor === 'ronaldo' ? 'Dívida c/ Ronaldo' : 'Aluguel atrasado';
          return h('div', { class: 'gm-hud-day gm-hud-divida' + (resta <= 2 ? ' perto' : ''), title: `${quem}: ${money(d.valor)} até o dia ${d.prazo}` },
            h('small', { text: quem }), h('b', { text: `${money(d.valor)} · dia ${d.prazo}` })); })()),
      h('div', { class: 'gm-hud-right' },
        h('button', { class: 'gm-icon-btn gm-radio', title: 'Rádio: próxima faixa', 'aria-label': 'Rádio: próxima faixa', html: ICON.radio, onclick: () => { bus.emit('music', { action: 'next' }); if (!music) { setMusic(true); } toast('Rádio: próxima faixa', 'info'); } }),
        h('button', { class: 'gm-icon-btn', title: music ? 'Desligar a música' : 'Ligar a música', 'aria-label': music ? 'Desligar a música' : 'Ligar a música', html: music ? ICON.nota : ICON.notaOff, onclick: () => setMusic(!music) }), // nota musical: não confunde com pausar o jogo
        h('button', { class: 'gm-icon-btn', title: 'Menu do jogo', 'aria-label': 'Menu do jogo', html: ICON.gear, onclick: () => ui.showGameMenu() })),
    );
    if (shownMoney != null && s.money !== shownMoney) {
      const diff = s.money - shownMoney;
      const m = hud.querySelector('.gm-hud-money');
      m.classList.add(diff > 0 ? 'up' : 'down');
      m.append(h('span', { class: 'gm-float ' + (diff > 0 ? 'up' : 'down'), text: (diff > 0 ? '+' : '−') + money(Math.abs(diff)) }));
      setTimeout(() => m.classList.remove('up', 'down'), 900);
    }
    shownMoney = s.money;
  }
  function setMusic(on) {
    game.state.settings.music = on;
    bus.emit('music', { action: on ? 'play' : 'pause' });
    try { game.save(); } catch {}
    renderHUD(game.state);
  }
  bus.on('state:changed', ({ state } = {}) => {
    if (hud) renderHUD(state || game.state);
    if (jobPanel) refreshJob();
    for (const fn of moneyWatchers) fn();
  });
  const moneyWatchers = new Set();

  // barulhinho de tecla quando o texto vai aparecendo (não em todo caractere, pra não virar metralhadora)
  let ultimaTecla = 0;
  const tecla = (ch) => { if (!ch || /\s/.test(ch)) return; const n = performance.now(); if (n - ultimaTecla < 55) return; ultimaTecla = n; bus.emit('sfx', { name: 'tecla' }); };
  // ================= DIÁLOGO =================
  let dlg = null;
  function closeDialogue(value) {
    if (!dlg) return;
    const d = dlg; dlg = null;
    d.cleanup();
    if (vn) { vn.box?.remove(); vn.box = d.el; d.el.style.pointerEvents = 'none'; } else closeLayer(d.el); // a caixa fica até a próxima fala (ou sai junto com o personagem)
    vnLater(); // se não vier outra fala logo, personagem e caixa saem de cena juntos
    d.resolve(value);
  }
  // ---- tela de visual novel: cenário escurecido atrás, quem conversa com você grande no centro, caixa de texto embaixo ----
  // Você não aparece (só o seu nome quando fala). O retrato é a imagem pronta assets/retratos/px/<retrato>_<expressão>.png (na grade de pixel do desenho, ampliada com pixel duro);
  // sem imagem, cai no retrato em pixel feito do próprio boneco.
  let vn = null, vnHide = 0;
  const semRetrato = new Set();
  function vnStage() {
    clearTimeout(vnHide);
    if (!vn) { const A = h('div', { class: 'gm-vn-actor' }), N = h('div', { class: 'gm-vn-nome' }); vn = { el: layer('gm-vn', { 'aria-hidden': 'true' }, A, N), A, N, other: null, mood: 'neutro', shown: '' }; requestAnimationFrame(() => vn?.el.classList.add('in')); }
    return vn;
  }
  function showRetrato(el, look, mood) {
    const key = look.retrato, want = JSON.stringify([look, mood]);
    if (vn) vn.shown = want;
    const fallback = () => { if (vn?.shown !== want) return; const cv = busto(look, { mood, civil: true }); cv.className = 'gm-vn-px'; el.replaceChildren(cv); };
    const urls = key ? [mood, 'neutro'].map((m) => new URL(`../../assets/retratos/px/${key}_${m}.png`, import.meta.url).href).filter((u, i, a) => a.indexOf(u) === i && !semRetrato.has(u)) : [];
    const next = (i) => { if (i >= urls.length) return fallback();
      const img = new Image(); img.className = 'gm-vn-img'; img.alt = '';
      img.onload = () => { if (vn?.shown === want) el.replaceChildren(img); }; img.onerror = () => { semRetrato.add(urls[i]); next(i + 1); }; img.src = urls[i]; };
    next(0);
  }
  function vnSet(speaker, look, mood, nome) {
    const s = vnStage(), me = speaker === 'player';
    s.N.textContent = nome || ''; s.N.style.setProperty('--nome-len', Math.max(8, (nome || '').length)); // nome numa caixinha embaixo do retrato (nome comprido encolhe pra caber)
    if (!me && look) { s.other = look; s.mood = mood || 'neutro'; }
    const eu = me ? game.state.player?.sprite : null; // você falando: aparece a SUA miniatura (cabeça e peito do seu neto/neta)
    s.A.classList.toggle('vazio', me ? !eu : !s.other); s.A.classList.remove('ouvindo');
    if (eu) { s.shown = 'eu'; s.A.replaceChildren(h('div', { class: 'gm-vn-eu', style: { backgroundImage: `url("${eu}")` } })); }
    else if (!me && s.other) showRetrato(s.A, s.other, mood || 'neutro');
  }
  function vnLater() { clearTimeout(vnHide); vnHide = setTimeout(() => { if (vn) { const v = vn; vn = null; v.el.classList.remove('in'); v.box?.classList.add('gm-vn-sai'); setTimeout(() => { v.el.remove(); v.box?.remove(); }, 380); } }, 140); }
  function showDialogue({ speaker = 'customer', look, name, text = '', choices, mood = 'neutro' } = {}) {
    closeDialogue(null);
    return new Promise((resolve) => {
      const side = speaker === 'player' ? 'left' : 'right'; // visual novel: você fala do lado esquerdo
      vnSet(speaker, look, mood, name || (speaker === 'player' ? 'Você' : 'Cliente'));
      if (vn?.box) { vn.box.remove(); vn.box = null; } // troca a caixa da fala anterior pela nova, sem buraco
      const textEl = h('p', { class: 'gm-dlg-text' });
      const next = h('span', { class: 'gm-dlg-next', 'aria-hidden': 'true' });
      const bubble = h('div', { class: 'gm-dlg-bubble' }, textEl, next);
      const chWrap = h('div', { class: 'gm-dlg-choices' });
      const el = layer(`gm-dlg gm-vn-box gm-dlg-${side}${choices?.length ? ' has-choices' : ''}${vn?.other ? '' : ' sem-retrato'}`, { role: 'dialog', 'aria-label': `Fala de ${name || ''}` },
        h('div', { class: 'gm-dlg-main' }, h('div', { class: 'gm-dlg-name', text: name || (speaker === 'player' ? 'Você' : 'Cliente') }), bubble, chWrap));
      const full = String(text);
      let i = 0, timer = null, done = false;
      const live = h('span', { class: 'gm-sr', 'aria-live': 'polite', text: full });
      el.append(live);
      const btns = [];
      function finish() {
        if (done) return; done = true; clearTimeout(timer);
        textEl.textContent = full; el.classList.add('typed');
        if (choices?.length) {
          el.classList.add('com-opcoes'); // a caixa cresce pra cima só quando as opções aparecem
          chWrap.classList.toggle('many', choices.length > 3); chWrap.classList.toggle('lots', choices.length > 8); // lista grande: botões compactos
          choices.forEach((c, k) => {
            const b = h('button', { class: 'gm-btn gm-choice', style: { animationDelay: k * 40 + 'ms' }, onclick: (e) => { e.stopPropagation(); closeDialogue(c.id); } },
              h('span', { class: 'gm-choice-k', text: String(k + 1) }), h('span', { text: c.label }));
            btns.push(b); chWrap.append(b);
          });
          if (matchMedia('(pointer:fine)').matches) btns[0]?.focus({ preventScroll: true });
        }
      }
      function tick() {
        if (done) return;
        i = Math.min(full.length, i + (full.length > 140 ? 2 : 1));
        textEl.textContent = full.slice(0, i);
        tecla(full[i - 1]);
        if (i >= full.length) return finish();
        const ch = full[i - 1];
        const spd = { devagar: 1.8, normal: 1, rapido: 0.35 }[game.state.settings?.textSpeed] || 1; // velocidade do texto (configurações)
        timer = setTimeout(tick, (/[.!?…]/.test(ch) ? 160 : /[,;:]/.test(ch) ? 80 : 22) * spd);
      }
      tick();
      el.addEventListener('click', (e) => {
        if (e.target.closest('.gm-choice')) return;
        if (!done) return finish();
        if (!choices?.length) closeDialogue(null);
      });
      const off = pushKeys((e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          if (!done) { e.preventDefault(); return finish(); }
          if (!choices?.length) { e.preventDefault(); return closeDialogue(null); }
          if (!btns.includes(document.activeElement)) { e.preventDefault(); btns[0]?.focus(); }
          return;
        }
        if (done && choices?.length) {
          const n = parseInt(e.key, 10);
          if (n >= 1 && n <= btns.length) { e.preventDefault(); bus.emit('sfx', { name: 'clique' }); return closeDialogue(choices[n - 1].id); }
          arrowNav(e, btns, getComputedStyle(chWrap).gridTemplateColumns.split(' ').length);
        }
      });
      dlg = { el, resolve, cleanup: () => { clearTimeout(timer); off(); } };
    });
  }

  // ================= MENU INICIAL =================
  function logoEl(small = false) {
    return h('div', { class: 'gm-logo' + (small ? ' small' : ''), role: 'heading', 'aria-level': '1', 'aria-label': 'Gambiarra Motors' },
      h('div', { class: 'gm-logo-top', 'aria-hidden': 'true' }, ...'GAMBIARRA'.split('').map((c, k) => h('span', { style: { '--k': k }, text: c }))),
      h('div', { class: 'gm-logo-bot', 'aria-hidden': 'true' }, h('span', { text: 'MOTORS' })),
      h('div', { class: 'gm-logo-tag', 'aria-hidden': 'true', text: 'Conserta-se de tudo · Aceita-se Pix' }));
  }
  function bandeirinhas() {
    const cols = ['#009c3b', '#ffdf00', '#002776', '#ff7aa8', '#2ec4d6', '#d9622b', '#f4efe6'];
    return h('div', { class: 'gm-flags', 'aria-hidden': 'true' }, ...Array.from({ length: 22 }, (_, k) => h('i', { style: { background: cols[k % cols.length], '--k': k } })));
  }
  function showMainMenu() {
    ui.hideHUD(); ui.hideJobPanel(); closeDialogue(null);
    return new Promise((resolve) => {
      const st = game.state;
      const hasSave = (st.day || 0) > 0;
      let confirmNew = false;
      const btns = [];
      const rua = h('canvas', { class: 'gm-scene-cv gm-menu-rua', 'aria-hidden': 'true' }), ruaAnim = animate(rua, (ctx, w, hh) => { desenhaRua(ctx, w, hh); }); // a mesma rua viva do carregamento
      const go = (id) => { off(); ruaAnim.stop(); closeLayer(el); resolve(id); };
      if (hasSave) btns.push(h('button', { class: 'gm-btn big verde', onclick: () => go('continuar') }, h('span', { text: 'Continuar' }), h('small', { text: `Dia ${st.day} · ${money(st.money)}` })));
      const novo = h('button', { class: 'gm-btn big' + (hasSave ? '' : ' verde'), onclick: () => {
        if (hasSave && !confirmNew) { confirmNew = true; novo.classList.add('rosa'); novo.querySelector('span').textContent = 'Começar do zero?'; novo.querySelector('small').textContent = 'Toque de novo: o jogo salvo será apagado'; return; }
        go('novo');
      } }, h('span', { text: 'Novo jogo' }), h('small', { text: hasSave ? 'Oficina nova, do zero' : 'Abrir a oficina' }));
      btns.push(novo);
      btns.push(h('button', { class: 'gm-btn big azul', onclick: () => go('config') }, h('span', { text: 'Configurações' })));
      const el = layer('gm-menu', { role: 'dialog', 'aria-label': 'Menu inicial' },
        rua, h('i', { class: 'gm-menu-sombra', 'aria-hidden': 'true' }),
        h('div', { class: 'gm-menu-inner' }, logoEl(), h('nav', { class: 'gm-menu-btns' }, btns)),
        h('div', { class: 'gm-menu-foot', text: 'Oficina de bairro · feito com gambiarra e carinho' }));
      const off = pushKeys((e) => { arrowNav(e, btns); });
      if (matchMedia('(pointer:fine)').matches) setTimeout(() => btns[0].focus({ preventScroll: true }), 50);
    });
  }

  // ================= ESCOLHA: neto ou neta -> qual deles (carrossel) -> crachá da oficina =================
  function showEscolha() {
    ui.hideHUD(); closeDialogue(null);
    return new Promise((resolve) => {
      // abertura: o ônibus chega, para na frente da oficina e abre a porta; você escolhe com ele parado;
      // no fim a porta fecha, a tela escurece devagar e corta pra oficina (sem ninguém descendo, pedido da Ary)
      const rs = { t: 0, fechar: null, feito: false, cb: null };
      // fundo próprio desta cena (rua larga com ponto de ônibus); o ônibus (pixel art) vem da direita e para com a porta na frente da oficina
      const busImg = (n) => { const i = new Image(); i.src = new URL(`../../assets/cenario/onibus-${n}.webp`, import.meta.url).href; return i; };
      const busF = busImg('fechado'), busA = busImg('aberto');
      const FW = RUA_W, FH = RUA_H, BUS_W = 546, BUS_CHAO = 614, BUS_PARA = 459; // em pixels da foto do cenário (1344x756)
      const cenaRua = (ctx, w, h2, t) => {
        rs.t = t;
        const { s, ox, oy } = desenhaRua(ctx, w, h2); // a rua viva (a mesma do carregamento e do menu)
        const chega = Math.min(1, t / 2.2), e = 1 - (1 - chega) ** 3;
        let porta = t < 2.4 ? 0 : Math.min(1, (t - 2.4) / 0.25), escuro = 0;
        if (rs.fechar != null) { const f = t - rs.fechar; porta = f < 0.35 ? 1 : 0; escuro = Math.min(1, Math.max(0, (f - 0.6) / 1.6)); if (f > 2.4 && !rs.feito) { rs.feito = true; rs.cb && rs.cb(); } }
        const img = porta > 0.5 ? busA : busF;
        if (img.complete && img.naturalWidth) {
          const bw = BUS_W * s, bh = bw * img.naturalHeight / img.naturalWidth;
          const x = ox + (BUS_PARA + (1 - e) * (FW + 40 - BUS_PARA)) * s;
          const freio = chega < 1 ? Math.sin(t * 22) * 0.6 * (1 - e) : Math.max(0, Math.sin(Math.min(1, (t - 2.2) / 0.35) * Math.PI)) * 2; // treme andando, afunda a frente ao parar
          const y = oy + BUS_CHAO * s - bh;
          ctx.save();
          ctx.fillStyle = 'rgba(20,10,24,.35)'; ctx.beginPath(); ctx.ellipse(x + bw / 2, oy + BUS_CHAO * s - 3 * s, bw * 0.5, 9 * s, 0, 0, Math.PI * 2); ctx.fill(); // sombra
          ctx.translate(x, y + freio * s); ctx.rotate(-freio * 0.004);
          ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
          ctx.filter = 'saturate(.88) brightness(.93) sepia(.1)'; // mesma luz de fim de tarde do cenário
          ctx.drawImage(img, 0, 0, bw, bh);
          ctx.restore();
        }
        if (escuro > 0) { ctx.fillStyle = `rgba(29,20,16,${escuro})`; ctx.fillRect(0, 0, w, h2); }
      };
      const rua = h('canvas', { class: 'gm-scene-cv gm-menu-rua', 'aria-hidden': 'true' }), ruaAnim = animate(rua, cenaRua);
      const palco = h('div', { class: 'gm-esc-palco gm-esc-espera' });
      setTimeout(() => palco.classList.remove('gm-esc-espera'), 2800); // a escolha aparece com a porta já aberta
      const el = layer('gm-escolha', { role: 'dialog', 'aria-label': 'Escolher personagem' }, rua, palco);
      let teclas = () => {}, grupo = 'neta', idx = 0, escolhido = null;
      const ficha = { oficio: null, time: null, radio: null };
      const off = pushKeys((e) => teclas(e));
      const figura = (n, cls = 'gm-esc-img') => { // imagem pronta do neto; se ainda não existir, o boneco provisório
        const box = h('div', { class: 'gm-esc-fig' });
        const img = new Image(); img.alt = ''; img.className = cls;
        img.onload = () => box.replaceChildren(img); img.onerror = () => box.replaceChildren(renderFullBody(n.look, { height: 220, mood: 'neutro', animated: false }));
        img.src = /^(https?:|data:|\/)/.test(n.sprite) ? n.sprite : new URL('../../' + n.sprite, import.meta.url).href; return box; }; // caminho a partir da raiz do jogo (funciona em qualquer página)
      const passo = (...kids) => { const p = h('div', { class: 'gm-esc-card-wrap' }, ...kids); palco.replaceChildren(p); return p; };
      const voltar = (fn) => h('button', { class: 'gm-btn small', onclick: fn }, h('span', { text: '‹ Voltar' }));

      // 1) cartas (pedido da Ary): os 6 juntos num carrossel de cartas, a do meio grande, as vizinhas apagadinhas dos lados
      const CARTA = { // cor da carta e uma frase pra escolher pela personalidade, não só pela roupa
        'neta-1': { cor: '#ff7aa8', frase: 'Vende até gelo pra pinguim.' },
        'neta-2': { cor: '#2ec4d6', frase: 'Faz planilha até do churrasco.' },
        'neta-3': { cor: '#2fae5a', frase: 'Resolve tudo na conversa. Ou no chinelo.' },
        'neto-1': { cor: '#e8562a', frase: 'Levanta o carro sozinho. Quase.' },
        'neto-2': { cor: '#8a5ad6', frase: 'Chega cantando, sai consertando.' },
        'neto-3': { cor: '#e0b21a', frase: 'Mais rápido que fofoca no grupo da família.' },
      };
      // 0) neta ou neto (pedido da Ary): duas cartas, cada uma com os três do grupo juntinhos
      function passoGrupo() {
        const opc = ['neta', 'neto'].map((g) => {
          // só a palavra, e a MESMA cor nas duas (pedido da Ary: nada de rosa pra menina e azul pra menino)
          const c = h('button', { class: 'gm-carta meio gm-carta-grupo', style: '--carta:#1f6266', onclick: () => { grupo = g; idx = 0; bus.emit('sfx', { name: 'clique' }); passoCartas(); } },
            h('div', { class: 'gm-carta-palavra', text: g === 'neta' ? 'NETA' : 'NETO' }));
          return c;
        });
        const p = h('div', { class: 'gm-cartas' },
          h('h2', { class: 'gm-cartas-tit', text: 'Quem vai cuidar da oficina do Tio Juca?' }),
          h('div', { class: 'gm-cartas-dupla' }, opc));
        palco.replaceChildren(p);
        teclas = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); opc[e.key === 'ArrowLeft' ? 0 : 1].focus(); } };
        if (matchMedia('(pointer:fine)').matches) opc[0].focus({ preventScroll: true });
      }
      function passoCartas() {
        const LISTA = NETOS.filter((n) => n.grupo === grupo), N = LISTA.length;
        if (idx >= N) idx = 0;
        const carta = (n, papel) => { const c = CARTA[n.id] || { cor: '#2ec4d6', frase: '' };
          return h('div', { class: 'gm-carta ' + papel, style: `--carta:${c.cor}`, 'aria-hidden': papel === 'meio' ? 'false' : 'true' },
            h('div', { class: 'gm-carta-rot', text: n.grupo === 'neta' ? 'NETA' : 'NETO' }),
            h('div', { class: 'gm-carta-fig' }, figura(n)),
            papel === 'meio' ? h('p', { class: 'gm-carta-frase', text: c.frase }) : null); };
        const mesa = h('div', { class: 'gm-cartas-mesa' });
        const pontos = h('div', { class: 'gm-esc-pontos', 'aria-hidden': 'true' }, LISTA.map(() => h('i')));
        const vivo = h('p', { class: 'gm-sr', 'aria-live': 'polite' });
        const pergunta = h('span', { class: 'gm-cartas-q' });
        const mostra = (d = 0) => {
          const n = LISTA[idx], ant = LISTA[(idx - 1 + N) % N], prox = LISTA[(idx + 1) % N];
          const meio = carta(n, 'meio'); if (d) meio.classList.add(d > 0 ? 'vem-dir' : 'vem-esq');
          mesa.replaceChildren(carta(ant, 'lado esq'), meio, carta(prox, 'lado dir'));
          mesa.children[0].onclick = () => anda(-1); mesa.children[2].onclick = () => anda(1);
          [...pontos.children].forEach((p, i) => p.classList.toggle('on', i === idx));
          pergunta.textContent = n.grupo === 'neta' ? 'É essa?' : 'É esse?';
          vivo.textContent = `${n.grupo === 'neta' ? 'Neta' : 'Neto'} ${idx + 1} de ${N}: ${(CARTA[n.id] || {}).frase || ''}`;
        };
        const anda = (d) => { idx = (idx + d + N) % N; mostra(d); bus.emit('sfx', { name: 'tecla' }); };
        const esq = h('button', { class: 'gm-cartas-seta', 'aria-label': 'Anterior', onclick: () => anda(-1) });
        const dir = h('button', { class: 'gm-cartas-seta dir', 'aria-label': 'Próximo', onclick: () => anda(1) });
        const sim = h('button', { class: 'gm-cartas-op on', onclick: () => escolhe() }, 'SIM');
        const nao = h('button', { class: 'gm-cartas-op', onclick: () => anda(1) }, 'NÃO'); // "não" passa pra próxima carta
        [sim, nao].forEach((b) => b.addEventListener('pointerenter', () => { sim.classList.toggle('on', b === sim); nao.classList.toggle('on', b === nao); }));
        function escolhe() { // a carta vira e mostra o verso (o crachá)
          escolhido = LISTA[idx].id; bus.emit('sfx', { name: 'clique' });
          const m = mesa.querySelector('.gm-carta.meio'); if (m) m.classList.add('vira');
          mesa.classList.add('escolhendo'); p.classList.add('escolhendo'); // as vizinhas e os botões somem enquanto ela vira
          setTimeout(passoCracha, 260);
        }
        let x0 = null; // arrastar com o dedo
        mesa.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
        mesa.addEventListener('pointerup', (e) => { if (x0 != null && Math.abs(e.clientX - x0) > 40) anda(e.clientX < x0 ? 1 : -1); x0 = null; });
        const p = h('div', { class: 'gm-cartas' },
          h('h2', { class: 'gm-cartas-tit', text: grupo === 'neta' ? 'Escolha a neta' : 'Escolha o neto' }),
          h('div', { class: 'gm-cartas-linha' }, esq, mesa, dir), pontos, vivo,
          h('div', { class: 'gm-cartas-pe' }, h('button', { class: 'gm-cartas-op gm-cartas-volta', onclick: () => passoGrupo() }, '‹'), pergunta, sim, nao));
        palco.replaceChildren(p);
        mostra(0);
        teclas = (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); anda(-1); } else if (e.key === 'ArrowRight') { e.preventDefault(); anda(1); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolhe(); } else if (e.key === 'Escape') { e.preventDefault(); passoGrupo(); } };
      }

      // 3) crachá: nome + o que fazia antes + time + rádio
      function passoCracha() {
        // verso da carta (pedido da Ary): MESMO tamanho, lugar e cor da carta escolhida; uma pergunta de cada vez lá dentro
        const n = NETO_BY_ID[escolhido], corpo = n.look.body, cor = (CARTA[n.id] || {}).cor || '#2ec4d6';
        const nome = h('input', { class: 'gm-esc-nome gm-verso-nome', type: 'text', maxlength: '16', placeholder: 'Seu nome', 'aria-label': 'Seu nome', autocomplete: 'off', spellcheck: 'false' });
        // ficha no estilo da referência da Ary: barras do que muda no jogo, seletores ◀ ▶, personagem e nome do lado
        const STATS = [ // cada ofício enche uma barra (é o efeito de verdade dele no jogo)
          { id: 'labia', nome: 'LÁBIA', oficio: 'vendas' }, { id: 'faro', nome: 'FARO', oficio: 'engenharia' },
          { id: 'economia', nome: 'ECONOMIA', oficio: 'bico' }, { id: 'fama', nome: 'FAMA', oficio: 'influencer' },
          { id: 'movimento', nome: 'MOVIMENTO', oficio: 'app' },
        ];
        const BASE = 2, MAX = 5;
        if (!ficha.oficio) ficha.oficio = OFICIOS[0].id; if (!ficha.time) ficha.time = TIMES[0].id; if (!ficha.radio) ficha.radio = RADIOS[0].id;
        const barras = STATS.map((st) => { const segs = Array.from({ length: MAX }, () => h('i'));
          return { st, segs, el: h('div', { class: 'gm-ficha-stat' }, h('span', { text: st.nome }), h('div', { class: 'gm-ficha-barra' }, segs)) }; });
        const pintaBarras = () => barras.forEach(({ st, segs }) => { const v = BASE + (st.oficio === ficha.oficio ? 3 : 0); segs.forEach((sg, k) => { sg.className = k < v ? (st.oficio === ficha.oficio ? 'on forte' : 'on') : ''; }); });
        const seletor = (titulo, opcoes, chave, rotulo, extra, dica) => {
          const val = h('div', { class: 'gm-ficha-val' }), txt = h('p', { class: 'gm-ficha-dica' });
          const pinta = () => { const i = opcoes.findIndex((o) => o.id === ficha[chave]), o = opcoes[i];
            val.replaceChildren(extra ? extra(o) : '', h('span', { text: rotulo(o) })); txt.textContent = dica(o); pintaBarras(); };
          const gira = (d) => { const i = opcoes.findIndex((o) => o.id === ficha[chave]); ficha[chave] = opcoes[(i + d + opcoes.length) % opcoes.length].id; bus.emit('sfx', { name: 'tecla' }); pinta(); };
          pinta();
          return h('div', { class: 'gm-ficha-sel' }, h('span', { class: 'gm-ficha-rot', text: titulo }),
            h('div', { class: 'gm-ficha-linha' }, h('button', { class: 'gm-ficha-seta', 'aria-label': titulo + ': anterior', onclick: () => gira(-1) }), val, h('button', { class: 'gm-ficha-seta dir', 'aria-label': titulo + ': próximo', onclick: () => gira(1) })), txt);
        };
        const escudo = (t) => h('i', { class: 'gm-cracha-escudo', style: `background:linear-gradient(90deg,${t.cores[0]} 50%,${t.cores[1]} 50%)` });
        const cartao = h('div', { class: 'gm-carta meio verso desvira', style: `--carta:${cor}` },
          h('div', { class: 'gm-ficha-janela' },
            h('div', { class: 'gm-ficha-barra-tit' }, h('span', { text: 'FICHA DO FUNCIONÁRIO' }), h('b', { 'aria-hidden': 'true', text: '_ □ ×' })),
            h('div', { class: 'gm-ficha-corpo' },
              h('div', { class: 'gm-ficha-esq' },
                h('div', { class: 'gm-ficha-stats' }, barras.map((b) => b.el)),
                seletor('O QUE FAZIA ANTES', OFICIOS, 'oficio', (o) => o.nome[corpo] || o.nome.cara, null, (o) => o.dica),
                seletor('TIME DO CORAÇÃO', TIMES, 'time', (t) => t.nome, escudo, (t) => `Torcedor do ${t.nome} dá mais gorjeta. O do ${TIME_BY_ID[t.rival]?.nome || 'rival'}… torce o nariz.`),
                seletor('RÁDIO DA OFICINA', RADIOS, 'radio', (r) => r.nome, null, (r) => `Cliente que curte ${r.nome} fecha negócio mais fácil.`)),
              h('div', { class: 'gm-ficha-dir' }, h('div', { class: 'gm-ficha-fig' }, figura(n)), h('label', { class: 'gm-ficha-nome' }, h('span', { class: 'gm-ficha-rot', text: 'NOME' }), nome)))));
        const volta = h('button', { class: 'gm-cartas-op', onclick: () => passoCartas() }, '‹ VOLTAR');
        const vai = h('button', { class: 'gm-cartas-op on', onclick: () => fim() }, 'PEGAR O ÔNIBUS');
        [volta, vai].forEach((b) => b.addEventListener('pointerenter', () => { volta.classList.toggle('on', b === volta); vai.classList.toggle('on', b === vai); }));
        const p = h('div', { class: 'gm-cartas' },
          h('h2', { class: 'gm-cartas-tit', text: n.grupo === 'neta' ? 'Bora conhecer a neta' : 'Bora conhecer o neto' }),
          h('div', { class: 'gm-cartas-linha' }, h('div', { class: 'gm-cartas-mesa so-meio' }, cartao)),
          h('div', { class: 'gm-cartas-pe' }, volta, vai));
        palco.replaceChildren(p);
        // vira no MESMO tamanho da carta e só depois cresce (pedido da Ary)
        setTimeout(() => { cartao.classList.add('cresce'); p.classList.add('cresceu'); if (matchMedia('(pointer:fine)').matches) setTimeout(() => nome.focus({ preventScroll: true }), 350); }, 300);
        function fim() {
          off(); palco.classList.add('gm-esc-espera'); // some a escolha; a porta fecha e escurece
          rs.cb = () => { ruaAnim.stop(); el.remove(); resolve(jogadorDe(escolhido, nome.value, ficha)); };
          rs.fechar = rs.t;
        }
        nome.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); fim(); } });
        teclas = (e) => { if (e.target === nome) return; if (e.key === 'Escape') { e.preventDefault(); passoCartas(); } else if (e.key === 'Enter') { e.preventDefault(); fim(); } };
      }

      passoGrupo();
    });
  }

  // ================= INTRO: tela preta contando como você foi parar na oficina (jeitinho carioca, pedido da Ary) =================
  const INTRO = [
    'Papo reto: fazia um tempão que a vida tava no modo avião.',
    'Acordava cedo, trabalhava num lugar que não tinha nada a ver contigo, pagava boleto… e no dia seguinte? Tudo de novo. É mole?',
    'Aí, do nada, chega um áudio do Tio Juca. Três minutos. Dois e meio de barulho de motor.',
    'E lá no finalzinho: "Ô, vem pra cá! Tenho uma parada pra te mostrar. Mas vem logo, que eu tô sem crédito!"',
    'A oficina dele. Lá do outro lado da cidade, onde você passava as férias quando era pivete, chupando sacolé e sujando a roupa de graxa.',
    'Detalhe: você nunca trocou nem um pneu na vida. Nem de bicicleta.',
    'Mas, pô… fazia tempo que não batia aquela vontade de fazer algo diferente. E bateu.',
    'Mochila nas costas, chinelo no pé e partiu ponto. Último busão do dia.',
  ];
  function showIntro() {
    ui.hideHUD(); closeDialogue(null);
    return new Promise((resolve) => {
      const txt = h('p', { class: 'gm-intro-txt', 'aria-live': 'polite' });
      const dica = h('small', { class: 'gm-intro-dica', text: 'toque pra continuar' });
      let acabou = false;
      const fim = () => { if (acabou) return; acabou = true; clearTimeout(timer); offK(); el.classList.add('saindo'); resolve(); setTimeout(() => el.remove(), 900); }; // a próxima tela (o ônibus) já entra POR BAIXO enquanto o preto some: a oficina não aparece no meio
      const pular = h('button', { class: 'gm-btn gm-intro-pular', onclick: (e) => { e.stopPropagation(); fim(); } }, 'Pular ›');
      const el = layer('gm-intro', { role: 'dialog', 'aria-label': 'Como tudo começou', onclick: () => avanca() }, txt, dica, pular);
      let k = 0, i = 0, timer = null, escrevendo = false;
      const spd = { devagar: 1.8, normal: 1, rapido: 0.35 }[game.state.settings?.textSpeed] || 1;
      function escreve() {
        const frase = INTRO[k]; escrevendo = true; dica.classList.remove('on'); i = 0; txt.textContent = ''; txt.classList.remove('some');
        const passo = () => { i++; txt.textContent = frase.slice(0, i); tecla(frase[i - 1]);
          if (i >= frase.length) { escrevendo = false; dica.classList.add('on'); return; }
          const ch = frase[i - 1]; timer = setTimeout(passo, (/[.!?…]/.test(ch) ? 260 : /[,;:]/.test(ch) ? 120 : 38) * spd); };
        passo();
      }
      function avanca() {
        if (acabou) return;
        if (escrevendo) { clearTimeout(timer); txt.textContent = INTRO[k]; escrevendo = false; dica.classList.add('on'); return; }
        k++; if (k >= INTRO.length) return fim();
        txt.classList.add('some'); setTimeout(() => { if (!acabou) escreve(); }, 260);
      }
      const offK = pushKeys((e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); avanca(); } else if (e.key === 'Escape') fim(); });
      setTimeout(escreve, 700);
    });
  }

  // ================= ORDEM DE SERVIÇO =================
  let jobPanel = null, jobRef = null, jobSig = '', jobTimer = null, jobAberta = false;
  function jobSignature(j) { return [j.stage, j.price, j.car?.plate, j.complaint].join('|'); }
  function refreshJob() {
    if (!jobPanel || !jobRef) return;
    const j = jobRef; jobSig = jobSignature(j);
    const stepNow = STAGE_STEP[j.stage] ?? 0;
    const car = j.car || {};
    const cust = j.customer || {};
    const arch = tipoCliente(cust.archetype, cust.look?.body) || (cust.archetype ? pretty(cust.archetype) : '');
    const num = String(Math.abs(Number(String(j.id).slice(-4)) || 1)).padStart(4, '0');
    const body = h('div', { class: 'gm-job-body' },
      h('div', { class: 'gm-job-cust' }, h('span', { class: 'gm-job-face' }, renderPortrait(cust.look, { size: 52 })),
        h('div', {}, h('b', { text: cust.name || 'Cliente' }), arch ? h('small', { text: arch }) : null)),
      h('div', { class: 'gm-job-car' },
        h('div', {}, h('i', { class: 'gm-dot', style: { background: car.color || '#888' } }), h('b', { text: car.nickname ? `“${car.nickname}”` : 'Carro' }), h('small', { text: MODEL_NAMES[car.model] || pretty(car.model) })),
        plateEl(car.plate)),
      j.complaint ? h('p', { class: 'gm-job-complaint', text: j.complaint }) : null,
      (() => { const t = TIME_BY_ID[cust.time], r = RADIO_BY_ID[cust.radio], f = game.state.player?.ficha || {}; if (j.special || (!t && !r)) return null; // gosto do cliente x seu crachá
        const rel = !t || !f.time ? '' : t.id === f.time ? ' · mesmo time que você!' : TIME_BY_ID[f.time]?.rival === t.id ? ' · rival do seu time' : '';
        return h('div', { class: 'gm-job-gosto' + (rel.includes('mesmo') ? ' bom' : rel ? ' ruim' : '') },
          t ? h('span', {}, h('i', { class: 'gm-cracha-escudo', style: `background:linear-gradient(90deg,${t.cores[0]} 50%,${t.cores[1]} 50%)` }), h('span', { text: t.nome + rel })) : null,
          r ? h('small', { text: 'Curte ' + r.nome + (f.radio === r.id ? ' · tá tocando no rádio!' : '') }) : null); })(),
      (() => { const fa = game.faro?.(j); if (!fa || j.special) return null; // faro: lê o bolso do cliente (melhora com a fama)
        if (!fa.nivel) return h('div', { class: 'gm-job-faro' }, h('b', { text: 'Bolso: ???' }), h('small', { text: 'seu faro melhora com a fama' }));
        return h('div', { class: 'gm-job-faro' + (fa.trambique ? ' alerta' : '') }, h('b', { text: 'Bolso: ' + fa.bolso }), fa.teto ? h('small', { text: fa.teto }) : null, fa.trambique ? h('small', { class: 'tramb', text: 'Cheiro de trambique! Cobra adiantado.' }) : null); })(),
      h('ol', { class: 'gm-job-steps' }, STEPS.map((s, k) => h('li', { class: k < stepNow || j.stage === 'done' ? 'done' : k === stepNow ? 'now' : '' }, h('i', { html: k < stepNow || j.stage === 'done' ? ICON.check : String(k + 1) }), h('span', { text: s })))),
      j.price ? h('div', { class: 'gm-job-price' }, 'Orçamento: ', h('b', { text: money(j.price) })) : null,
    );
    jobPanel.replaceChildren(
      h('button', { class: 'gm-job-head', 'aria-expanded': String(!jobPanel.classList.contains('collapsed')), onclick: () => { jobAberta = jobPanel.classList.toggle('collapsed') === false; refreshJob(); } },
        h('span', { class: 'gm-job-title', text: 'Ordem de serviço' }), h('span', { class: 'gm-job-num', text: 'Nº ' + num }),
        h('span', { class: 'gm-job-mini', text: STEPS[Math.min(4, stepNow)] }), h('span', { class: 'gm-job-seta', 'aria-hidden': 'true', text: '▾' })),
      body,
      j.stage === 'done' ? h('div', { class: 'gm-stamp ok', text: 'PAGO' }) : h('div', { class: 'gm-stamp', text: 'RECEBIDO' }),
    );
  }
  function showJobPanel(job) {
    jobRef = job;
    if (!jobPanel) {
      jobPanel = h('div', { class: 'gm-job' + (jobAberta ? '' : ' collapsed') }); // menu recolhido: abre/fecha tocando no título (pedido da Ary); lembra a escolha
      root.append(jobPanel);
    }
    refreshJob();
    clearInterval(jobTimer);
    jobTimer = setInterval(() => { if (jobRef && jobSignature(jobRef) !== jobSig) refreshJob(); }, 500);
  }
  function hideJobPanel() {
    clearInterval(jobTimer); jobTimer = null; jobRef = null;
    if (jobPanel) { closeLayer(jobPanel); jobPanel = null; }
  }
  // NADA POR CIMA DE NADA (pedido da Ary): a conversa fica só no espaço livre ao lado da ordem de serviço;
  // se a tela for estreita demais pra ficar lado a lado, a ordem de serviço encolhe e termina antes da conversa.
  function keepClean() {
    const dlg = root.querySelector('.gm-dlg:not(.gm-out)');
    const job = jobPanel && jobPanel.isConnected && !jobPanel.classList.contains('gm-out') ? jobPanel : null;
    let mh = '', ov = ''; // só mexe no painel quando muda (senão a rolagem volta pro topo a cada instante)
    const aplica = () => { if (!job) return; if (job.style.maxHeight !== mh) job.style.maxHeight = mh; if (job.style.overflow !== ov) job.style.overflow = ov; };
    if (!dlg) { for (const v of ['--vn-esq', '--vn-caixa-esq', '--vn-larg']) root.style.removeProperty(v); return aplica(); }
    if (dlg.classList.contains('gm-vn-box')) {
      // diálogo estilo RPG: a ordem de serviço fica ABERTA e inteira; retrato + caixa vão pro centro da tela,
      // e se não couber, começam logo depois do painel (pedido da Ary)
      dlg.style.left = dlg.style.width = dlg.style.transform = '';
      const W = innerWidth, m = Math.max(4, W * 0.02);
      let larg = Math.min(W - 2 * m, 980), esq = (W - larg) / 2; // caixa com o retrato DENTRO: centralizada
      if (job) {
        const jr = job.getBoundingClientRect();
        // só desvia se o painel desce até a altura do retrato/caixa (no celular deitado ele fica lá em cima, fechadinho)
        const ator = vn?.A?.getBoundingClientRect(), topo = Math.min(dlg.getBoundingClientRect().top, ator && ator.height ? ator.top : innerHeight);
        if (jr.bottom > topo - 6 && esq < jr.right + 12) { esq = jr.right + 12; larg = Math.max(320, Math.min(larg, W - esq - m)); } /* não fica por cima do painel */
        mh = Math.max(80, innerHeight - jr.top - 10) + 'px'; ov = 'auto'; // painel inteiro até o fim da tela; se não couber, rola
      }
      root.style.setProperty('--vn-esq', Math.round(esq) + 'px'); root.style.setProperty('--vn-caixa-esq', Math.round(esq) + 'px'); root.style.setProperty('--vn-larg', Math.round(larg) + 'px');
      return aplica();
    }
    for (const v of ['--vn-esq', '--vn-caixa-esq', '--vn-larg']) root.style.removeProperty(v);
    const W = innerWidth, pad = 10;
    let left = pad;
    if (job) {
      const jr = job.getBoundingClientRect();
      if (W - (jr.right + 12) - pad >= 420) left = jr.right + 12;
      else { const top = dlg.getBoundingClientRect().top; mh = Math.max(60, top - jr.top - 10) + 'px'; ov = 'auto'; }
    }
    aplica();
    const avail = W - left - pad, w = Math.min(920, avail);
    dlg.style.left = (left + (avail - w) / 2) + 'px'; dlg.style.width = w + 'px'; dlg.style.transform = 'none';
  }
  new MutationObserver(() => keepClean()).observe(root, { childList: true });
  addEventListener('resize', keepClean);
  setInterval(keepClean, 300);
  bus.on('job:done', () => refreshJob());

  // ================= LOJA =================
  async function showShop(kind = 'pecas') {
    const { PARTS, UPGRADES } = await loadCatalog();
    const PHASES_UI = (await import('../data/upgrades.js').catch(() => ({}))).PHASES || [];
    return new Promise((resolve) => {
      const isParts = kind !== 'melhorias';
      const tabs = isParts ? [{ id: 'pecas', label: 'Peças', items: PARTS.map((p) => ({ ...p, price: game.partPrice ? game.partPrice(p.id) : p.price })) }]
        : [{ id: 'func', label: 'Funcionais', items: UPGRADES.filter((u) => u.type === 'func') }, { id: 'decor', label: 'Decoração', items: UPGRADES.filter((u) => u.type !== 'func' && (!u.gift || game.state.upgrades?.[u.id])) }];
      let tab = 0, sel = 0;
      const listEl = h('ul', { class: 'gm-shop-list', role: 'listbox', 'aria-label': 'Itens' });
      const detail = h('div', { class: 'gm-shop-detail' });
      const sub = h('div', { class: 'gm-shop-sub' });
      const tabsEl = h('div', { class: 'gm-shop-tabs', role: 'tablist' });
      const owned = (u) => !!game.state.upgrades?.[u.id];
      const nameOf = (id) => UPGRADES.find((u) => u.id === id)?.name || pretty(id);
      let lastPrev = '';
      const preview = (it) => { // mostra na oficina como fica; ao fechar volta ao que foi comprado
        if (isParts) return; const up = it && !owned(it) ? { ...game.state.upgrades, [it.id]: true } : null; const k = JSON.stringify(up); if (k === lastPrev) return; lastPrev = k; bus.emit('shop:preview', up);
      };
      const close = () => { off(); moneyWatchers.delete(render); if (!isParts) bus.emit('shop:preview', null); closeLayer(el); resolve(); };
      const el = layer('gm-shop', { role: 'dialog', 'aria-label': isParts ? 'Autopeças' : 'Melhorias' },
        h('div', { class: 'gm-shop-panel' + (isParts ? '' : ' up') },
          h('div', { class: 'gm-shop-head' }, h('button', { class: 'gm-shop-x', 'aria-label': 'Fechar', title: 'Fechar (Esc)', onclick: close, text: '✕' }), h('span', { text: isParts ? 'Autopeças do Bairro' : 'Reforma da Oficina' }), h('small', { text: isParts ? 'peça boa, preço de amigo' : 'capricha que o cliente volta' })),
          tabsEl, sub, listEl, detail,
          h('div', { class: 'gm-shop-foot' }, h('button', { class: 'gm-btn cal', onclick: close }, h('span', { text: 'Voltar' })))));
      function buy(item) {
        const r = isParts ? game.buyPart(item.id, 1) : game.buyUpgrade(item.id);
        if (r?.ok) {
          bus.emit('sfx', { name: 'caixa' });
          toast(isParts ? `+1 ${item.name} no estoque` : `${item.name}: instalado!`, 'ok');
          if (!isParts) bus.emit('sfx', { name: 'sucesso' });
        } else {
          bus.emit('sfx', { name: 'erro' });
          toast(r?.reason || 'Não deu pra comprar.', 'erro');
          detail.classList.remove('shake'); void detail.offsetWidth; detail.classList.add('shake');
        }
        render();
      }
      function statBars(stats = {}) {
        const rows = [['rapidez', 'Rapidez'], ['conforto', 'Conforto'], ['reputacao', 'Reputação']].filter(([k]) => stats[k] != null);
        if (!rows.length) return null;
        return h('div', { class: 'gm-stats' }, rows.map(([k, label]) => h('div', { class: 'gm-stat' }, h('span', { text: label }),
          h('span', { class: 'gm-bar', role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '5', 'aria-valuenow': String(stats[k]), 'aria-label': label }, ...Array.from({ length: 5 }, (_, i) => h('i', { class: stats[k] >= i + 1 ? 'on' : stats[k] > i ? 'half' : '' }))))));
      }
      function render() {
        const items = tabs[tab].items;
        sel = Math.max(0, Math.min(items.length - 1, sel));
        tabsEl.replaceChildren(...(tabs.length > 1 ? tabs.map((t, k) => h('button', { class: 'gm-tab' + (k === tab ? ' on' : ''), role: 'tab', 'aria-selected': String(k === tab), onclick: () => { tab = k; sel = 0; render(); } }, t.label)) : []));
        sub.replaceChildren(h('span', { text: `${tabs[tab].label} ${items.length ? sel + 1 : 0}/${items.length}` }), h('span', {}, 'Caixa: ', h('b', { text: money(game.state.money) })));
        listEl.replaceChildren(...items.map((it, k) => {
          const have = isParts ? (game.state.inventory?.[it.id] || 0) : 0;
          const isOwned = !isParts && owned(it), locked = !isParts && !isOwned && (it.phase || 1) > (game.phaseNow?.() || 9);
          const right = isOwned ? h('span', { class: 'gm-own', html: ICON.check + '<span>Instalado</span>' })
            : h('span', { class: 'gm-price' + (it.price > game.state.money ? ' poor' : ''), text: money(it.price) });
          return h('li', { role: 'option', 'aria-selected': String(k === sel) }, h('button', { class: 'gm-shop-item' + (k === sel ? ' on' : '') + (isOwned ? ' owned' : '') + (locked ? ' locked' : ''), onclick: () => { sel = k; render(); }, ondblclick: () => !isOwned && !locked && buy(it) },
            h('span', { class: 'gm-shop-name', text: it.name }), isParts && have ? h('span', { class: 'gm-qty', text: '×' + have }) : null, right));
        }));
        const it = items[sel];
        if (!it) { detail.replaceChildren(h('p', { text: 'Nada aqui por enquanto.' })); return; }
        const isOwned = !isParts && owned(it);
        preview(it);
        const usedBy = isParts ? FAULTS.filter((f) => f.part === it.id).map((f) => f.name) : [];
        const reqMissing = !isParts && it.requires && !game.state.upgrades?.[it.requires];
        const ph = !isParts && !isOwned && (it.phase || 1) > (game.phaseNow?.() || 9) ? PHASES_UI[(it.phase || 1) - 1] : null;
        const lockTxt = ph ? `🔒 Libera no dia ${ph.day} com ${NUM.format(ph.rep)} estrelas (fase "${ph.name}"). Hoje: dia ${game.state.day || 0}, ${NUM.format(Number(game.state.reputation || 0))} estrelas.` : '';
        detail.replaceChildren(...[
          h('p', { class: 'gm-shop-desc', text: it.desc || '' }),
          isParts ? h('p', { class: 'gm-shop-meta' }, 'No estoque: ', h('b', { text: String(game.state.inventory?.[it.id] || 0) }), usedBy.length ? ` · serve pra: ${usedBy.join(', ')}` : '') : null,
          statBars(it.stats),
          !isParts && !isOwned ? h('p', { class: 'gm-shop-prev', text: '👀 Prévia: olha na oficina como fica. Só vale depois de comprar.' }) : null,
          reqMissing ? h('p', { class: 'gm-shop-req', text: 'Precisa antes: ' + nameOf(it.requires) }) : null,
          lockTxt ? h('p', { class: 'gm-shop-req', text: lockTxt }) : null,
          h('div', { class: 'gm-shop-buy' },
            h('span', { class: 'gm-tag' + (it.price > game.state.money && !isOwned ? ' poor' : ''), text: money(it.price) }),
            isOwned ? h('span', { class: 'gm-stamp inline ok', text: 'JÁ TEM' })
              : ph ? h('span', { class: 'gm-stamp inline', text: 'TRANCADO' }) : h('button', { class: 'gm-btn verde', onclick: () => buy(it) }, h('span', { text: isParts ? 'Comprar 1' : 'Comprar' }))),
        ].filter(Boolean)); // partes vazias não viram o texto "null"
        const onBtn = listEl.querySelector('.gm-shop-item.on');
        onBtn?.scrollIntoView({ block: 'nearest' });
      }
      const off = pushKeys((e) => {
        const items = tabs[tab].items;
        if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); return close(); }
        if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); render(); listEl.querySelector('.gm-shop-item.on')?.focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); render(); listEl.querySelector('.gm-shop-item.on')?.focus(); }
        else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Tab' && false) && tabs.length > 1) { e.preventDefault(); tab = (tab + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length; sel = 0; render(); }
        else if (e.key === 'Enter' && !(document.activeElement?.tagName === 'BUTTON' && !document.activeElement.classList.contains('gm-shop-item'))) { e.preventDefault(); const it = items[sel]; if (it && !(!isParts && owned(it))) buy(it); }
      });
      moneyWatchers.add(render);
      render();
    });
  }

  // ================= FECHAMENTO DO DIA =================
  function showDaySummary(summary = {}) {
    closeDialogue(null);
    return new Promise((resolve) => {
      const exp = summary.expenses || [];
      const totalExp = exp.reduce((a, b) => a + (Number(b.value) || 0), 0);
      const net = summary.net ?? ((summary.income || 0) - totalExp);
      const pos = net >= 0;
      const close = () => { off(); closeLayer(el); resolve(); };
      const okBtn = h('button', { class: 'gm-btn big verde', onclick: close }, h('span', { text: pos ? 'Bora!' : 'Amanhã melhora' }));
      const el = layer('gm-summary gm-backdrop', { role: 'dialog', 'aria-label': 'Fechamento do caixa' },
        h('div', { class: 'gm-receipt' },
          h('i', { class: 'gm-tape tc' }),
          h('div', { class: 'gm-receipt-head' }, h('b', { text: 'Fechamento do caixa' }), h('span', { text: `Dia ${game.state.day || ''}` })),
          h('table', { class: 'gm-receipt-tab' },
            h('tbody', {},
              h('tr', { class: 'in' }, h('td', { text: 'Entradas (serviços + gorjeta)' }), h('td', { text: '+' + money(summary.income || 0) })),
              exp.map((x) => h('tr', { class: 'out' }, h('td', { text: x.label }), h('td', { text: '−' + money(Math.abs(x.value || 0)) }))),
              exp.length ? null : h('tr', { class: 'out' }, h('td', { text: 'Despesas' }), h('td', { text: money(0) })))),
          h('div', { class: 'gm-receipt-net ' + (pos ? 'pos' : 'neg') }, h('span', { text: 'Saldo do dia' }), h('b', { text: (pos ? '+' : '−') + money(Math.abs(net)) })),
          h('div', { class: 'gm-receipt-row' }, h('span', { text: 'Reputação' }), starsEl(summary.rep ?? game.state.reputation, true)),
          h('div', { class: 'gm-receipt-row' }, h('span', { text: 'No caixa agora' }), h('b', { text: money(game.state.money) })),
          h('div', { class: 'gm-stamp big ' + (pos ? 'ok' : 'bad'), text: pos ? 'LUCRO!' : 'NO VERMELHO' }),
          okBtn));
      const off = pushKeys((e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); close(); } });
      bus.emit('sfx', { name: pos ? 'caixa' : 'erro' });
    });
  }

  // ================= CONFIGURAÇÕES =================
  function showSettings() {
    return new Promise((resolve) => {
      const s = game.state.settings || (game.state.settings = { music: true, volMusic: 0.7, volSfx: 0.8, gfx: 'high' });
      const gfx0 = s.gfx;
      const save = () => { try { game.save(); } catch {} bus.emit('settings:changed', { settings: s }); };
      const body = h('div', { class: 'gm-set-body' });
      const close = () => { off(); closeLayer(el); renderHUD(); resolve(); };
      const el = layer('gm-settings gm-backdrop', { role: 'dialog', 'aria-label': 'Configurações' },
        h('div', { class: 'gm-card gm-set-card' }, h('i', { class: 'gm-tape tl' }), h('h2', { class: 'gm-title', text: 'Configurações' }), body,
          h('div', { class: 'gm-set-foot' }, h('button', { class: 'gm-btn big verde', onclick: close }, h('span', { text: 'Voltar' })))));
      function slider(label, key, onCh) {
        const val = h('output', { text: Math.round((s[key] ?? 0.7) * 100) + '%' });
        const inp = h('input', { type: 'range', min: '0', max: '100', step: '5', value: String(Math.round((s[key] ?? 0.7) * 100)), 'aria-label': label });
        inp.addEventListener('input', () => { s[key] = inp.value / 100; val.textContent = inp.value + '%'; onCh?.(s[key]); });
        inp.addEventListener('change', save);
        return h('label', { class: 'gm-set-row' }, h('span', { text: label }), h('span', { class: 'gm-range' }, inp, val));
      }
      let tab = 'som';
      const TABS = [['som', 'Som'], ['jogo', 'Jogo'], ['controles', 'Controles'], ['visual', 'Visual']];
      const seg = (label, key, opts, note) => h('div', { class: 'gm-set-row col' }, h('span', { text: label }),
        h('div', { class: 'gm-seg' }, opts.map(([id, lb]) => h('button', { class: 'gm-seg-btn' + ((s[key] ?? opts[0][0]) === id ? ' on' : ''), 'aria-pressed': String((s[key] ?? opts[0][0]) === id), onclick: () => { s[key] = id; save(); applyLook(); draw(); } }, h('span', { text: lb })))),
        note ? h('small', { class: 'gm-note', text: note }) : null);
      const sw = (label, key, note) => h('div', { class: 'gm-set-row' }, h('span', { text: label }),
        h('button', { class: 'gm-switch' + (s[key] !== false ? ' on' : ''), role: 'switch', 'aria-checked': String(s[key] !== false), 'aria-label': label, onclick: () => { s[key] = s[key] === false; save(); applyLook(); draw(); } }, h('i'), h('span', { text: s[key] !== false ? 'Ligado' : 'Desligado' })),
        note ? h('small', { class: 'gm-note', text: note }) : null);
      const applyLook = () => document.body.classList.toggle('gm-bigtext', !!s.bigText);
      function draw() {
        const tabsEl = h('div', { class: 'gm-set-tabs', role: 'tablist' }, TABS.map(([id, lb]) => h('button', { class: tab === id ? 'on' : '', role: 'tab', 'aria-selected': String(tab === id), onclick: () => { tab = id; draw(); } }, h('span', { text: lb }))));
        let rows = [];
        if (tab === 'som') rows = [
          h('div', { class: 'gm-set-row' }, h('span', { text: 'Música' }),
            h('button', { class: 'gm-switch' + (s.music !== false ? ' on' : ''), role: 'switch', 'aria-checked': String(s.music !== false), 'aria-label': 'Música', onclick: () => { s.music = s.music === false; bus.emit('music', { action: s.music ? 'play' : 'pause' }); save(); draw(); } }, h('i'), h('span', { text: s.music !== false ? 'Ligada' : 'Desligada' }))),
          h('div', { class: 'gm-set-row' }, h('span', { text: 'Faixa do rádio' }),
            h('button', { class: 'gm-btn small amarelo', onclick: () => { bus.emit('music', { action: 'next' }); if (s.music === false) { s.music = true; save(); draw(); } toast('Rádio: próxima faixa'); } }, h('span', { class: 'gm-ico', html: ICON.next }), h('span', { text: 'Próxima' }))),
          slider('Volume da música', 'volMusic', (v) => bus.emit('music', { action: 'volume', volume: v })),
          slider('Volume dos efeitos', 'volSfx', () => {}),
        ];
        if (tab === 'jogo') rows = [
          sw('Tutorial (mãozinha e dicas)', 'tutorial'),
          seg('Velocidade do texto', 'textSpeed', [['devagar', 'Devagar'], ['normal', 'Normal'], ['rapido', 'Rápido']]),
          seg('Dificuldade dos consertos', 'diffMode', [['tranquilo', 'Tranquilo'], ['normal', 'Normal'], ['raiz', 'Raiz']], 'Raiz: faixa do torque menor, mais ferrugem e menos tempo.'),
          sw('Tremer a tela', 'shake'),
        ];
        if (tab === 'controles') rows = [
          seg('Botão de segurar', 'holdLeft', [[false, 'Direita'], [true, 'Esquerda (canhoto)']]),
          h('div', { class: 'gm-set-row col' }, h('span', { text: 'Atalhos do teclado' }),
            h('div', { class: 'gm-keys' }, [['1 a 9', 'escolher uma opção do diálogo'], ['Enter / Espaço', 'pular o texto / confirmar'], ['Esc', 'fechar a janela'], ['↑ ↓', 'andar na lista da loja']].flatMap(([k, t]) => [h('kbd', { text: k }), h('span', { text: t })]))),
        ];
        if (tab === 'visual') rows = [
          h('div', { class: 'gm-set-row col' }, h('span', { text: 'Gráfico' }),
            h('div', { class: 'gm-seg' }, [['high', 'Alto'], ['low', 'Leve']].map(([id, label]) => h('button', { class: 'gm-seg-btn' + ((s.gfx || 'high') === id ? ' on' : ''), 'aria-pressed': String((s.gfx || 'high') === id), onclick: () => { s.gfx = id; save(); draw(); } }, label))),
            h('small', { class: 'gm-note', text: 'Leve = mais rápido em celular e PC sem placa de vídeo. Vale quando recarregar a página.' }),
            s.gfx !== gfx0 ? h('button', { class: 'gm-btn small azul', onclick: () => { save(); location.reload(); } }, h('span', { text: 'Recarregar agora' })) : null),
          sw('Texto grande', 'bigText'),
        ];
        body.replaceChildren(tabsEl, ...rows.filter(Boolean));
      }
      // efeitos: um clique de teste ao soltar o controle
      body.addEventListener('change', (e) => { if (e.target.getAttribute?.('aria-label') === 'Volume dos efeitos') bus.emit('sfx', { name: 'clique' }); });
      const off = pushKeys((e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } });
      draw();
    });
  }

  // ================= MENU DO JOGO (engrenagem): pausa e mostra o que o jogador precisa =================
  const REL_TXT = (r) => (r >= 2 ? 'Gente boa demais' : r >= 1 ? 'Simpatiza com você' : r <= -2 ? 'De bronca com você' : r <= -1 ? 'Meio desconfiado' : 'Ainda te conhecendo');
  function caderninho() {
    const st = game.state, sto = st.story || {}, dv = sto.divida || {}, dia = st.day || 1;
    const falta = Math.max(0, (dv.prazo || 0) - dia);
    const divida = dv.status === 'aberta' ? `${dv.credor === 'ronaldo' ? 'Dívida com o Seu Ronaldo' : 'Aluguel atrasado'}: ${money(dv.valor)}. Vence no dia ${dv.prazo} (${falta === 0 ? 'é hoje!' : falta === 1 ? 'falta 1 dia' : `faltam ${falta} dias`}).`
      : dv.status === 'parcelada' ? `Parcelado com o Seu Ronaldo: ${money(dv.valor)} até o dia ${dv.prazo}.`
      : dv.status === 'paga' ? 'Aluguel quitado! Ufa.' : dv.status === 'perdoada' ? 'O Seu Ronaldo "perdoou" a dívida… em troca de um favorzinho.' : null;
    const vistos = new Set(Object.keys(sto.eventos || {}).filter((k) => sto.eventos[k]).map((id) => EVENTOS_ATO1.find((e) => e.id === id)?.quem).filter(Boolean));
    const gente = [];
    if (sto.flags?.introVista) gente.push({ nome: 'Tio Juca', retrato: 'tio-juca', rel: sto.rel?.juca || 0, sobre: 'Te deixou a oficina e foi pra Bahia. Manda cartão-postal.' });
    for (const id of vistos) { const p = PERSONAGENS[id]; if (p) gente.push({ nome: p.name, retrato: p.look.retrato, rel: sto.rel?.[id] || 0 }); }
    const barra = (r) => h('span', { class: 'gm-rel-barra', 'aria-label': REL_TXT(r) }, [-2, -1, 0, 1, 2].map((k) => h('i', { class: k <= r && k > 0 ? 'bom' : k >= r && k < 0 ? 'ruim' : k === 0 ? 'zero' : '' })));
    return [
      h('h3', { class: 'gm-cad-tit', text: `Dia ${dia}` }),
      divida ? h('p', { class: 'gm-cad-divida', text: divida }) : null,
      h('h3', { class: 'gm-cad-tit', text: 'Gente que você conheceu' }),
      gente.length ? h('ul', { class: 'gm-cad-gente' }, gente.map((g) => h('li', {},
        h('img', { src: new URL(`../../assets/retratos/px/${g.retrato}_neutro.png`, import.meta.url).href, alt: '' }),
        h('div', {}, h('b', { text: g.nome }), h('small', { text: REL_TXT(g.rel) }), barra(g.rel), g.sobre ? h('small', { class: 'gm-cad-sobre', text: g.sobre }) : null))))
        : h('p', { text: 'Ainda ninguém. O bairro já já aparece.' }),
    ];
  }
  const AJUDA = [
    ['O dia na oficina', 'Os clientes chegam contando o que o carro tá fazendo (nunca dizem a peça). Você olha o carro, descobre o defeito, passa o orçamento, conserta e entrega.'],
    ['Orçamento', 'Caro demais, o cliente vai embora; barato demais, você perde dinheiro. O "Bolso" na Ordem de Serviço mostra quanto ele pode pagar, e fica mais certeiro com a fama.'],
    ['Capricho', 'Conserto certinho, sem errar o lado do parafuso nem forçar peça, rende mais estrelas e gorjeta.'],
    ['Fama', 'Serviço bom sobe as estrelas e traz mais cliente. Serviço ruim, caro ou largado no meio derruba.'],
    ['Fim do expediente', 'O aluguel do dia é cobrado. Dá pra comprar peças, melhorar a oficina e arrumar a decoração antes de ir pra casa.'],
    ['Atalhos', '1 a 9 escolhe a opção da conversa, Enter ou Espaço pula o texto, Esc fecha as janelas.'],
  ];
  function showGameMenu() {
    menuJogoAberto = true; document.body.classList.add('gm-menu-aberto'); // fica por cima até do minijogo
    return new Promise((resolve) => {
      const body = h('div', { class: 'gm-set-body gm-menu-jogo' });
      const tit = h('h2', { class: 'gm-title', text: 'Menu do jogo' });
      const close = () => { off(); closeLayer(el); renderHUD(); menuJogoAberto = false; document.body.classList.remove('gm-menu-aberto'); resolve(); };
      const voltar = h('button', { class: 'gm-btn big verde', onclick: () => (vista === 'menu' ? close() : mostra('menu')) }, h('span', { text: 'Continuar' }));
      const el = layer('gm-settings gm-backdrop', { role: 'dialog', 'aria-label': 'Menu do jogo' },
        h('div', { class: 'gm-card gm-set-card' }, h('i', { class: 'gm-tape tl' }), tit, body, h('div', { class: 'gm-set-foot' }, voltar)));
      let vista = 'menu';
      const item = (txt, sub, fn) => h('button', { class: 'gm-btn gm-menu-item', onclick: fn }, h('span', { text: txt }), sub ? h('small', { text: sub }) : null);
      function mostra(v) {
        vista = v; voltar.firstChild.textContent = v === 'menu' ? 'Continuar' : 'Voltar';
        if (v === 'menu') { tit.textContent = 'Menu do jogo'; body.replaceChildren(
          item('Caderninho', 'dívida, prazo e a galera do bairro', () => mostra('caderno')),
          item('Como jogar', 'as regras da oficina', () => mostra('ajuda')),
          item('Configurações', 'som, texto, dificuldade', async () => { el.hidden = true; await ui.showSettings(); el.hidden = false; }),
          (() => { let certeza = false; const b = item('Recomeçar o dia', 'volta pro começo de hoje', () => {
            if (!certeza) { certeza = true; b.firstChild.textContent = 'Tem certeza? Toca de novo'; b.lastChild.textContent = 'você perde o que fez hoje'; return; }
            off(); bus.emit('jogo:recomecar-dia'); }); return b; })(),
          item('Salvar e voltar ao menu inicial', null, () => { off(); bus.emit('jogo:sair'); })); }
        else if (v === 'caderno') { tit.textContent = 'Caderninho'; body.replaceChildren(...caderninho().filter(Boolean)); }
        else { tit.textContent = 'Como jogar'; body.replaceChildren(...AJUDA.map(([t, d]) => h('div', { class: 'gm-ajuda' }, h('b', { text: t }), h('p', { text: d })))); }
      }
      const off = pushKeys((e) => { if (e.key === 'Escape') { e.preventDefault(); vista === 'menu' ? close() : mostra('menu'); } });
      mostra('menu');
    });
  }

  // ================= CARREGANDO / SALVANDO =================
  // a rua viva (cenário novo + bandeirinhas, pipa, nuvens, varal, amigos no bar) é UMA só pro carregamento, o menu e a chegada:
  // o tempo dela corre desde que o jogo abriu, então nada recomeça quando uma tela passa pra outra
  let ruaFundo = null, ruaViva = null; const rua0 = performance.now();
  function desenhaRua(ctx, w, h2) {
    if (!ruaFundo) { ruaFundo = new Image(); ruaFundo.src = new URL('../../assets/cenario/escolha-rua.webp', import.meta.url).href; ruaViva = createRuaViva(ruaFundo); }
    const s = Math.max(w / RUA_W, h2 / RUA_H), ox = (w - RUA_W * s) / 2, oy = (h2 - RUA_H * s) / 2; // cobre a tela sem distorcer
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    if (ruaFundo.complete && ruaFundo.naturalWidth) ctx.drawImage(ruaFundo, ox, oy, RUA_W * s, RUA_H * s); else { ctx.fillStyle = '#e9824a'; ctx.fillRect(0, 0, w, h2); }
    ruaViva.draw(ctx, ox, oy, s, (performance.now() - rua0) / 1000);
    return { s, ox, oy };
  }
  let loading = null;
  function showLoading(progress = 0, label) {
    const p = Math.max(0, Math.min(1, Number(progress) || 0));
    if (!loading) {
      const cv = h('canvas', { class: 'gm-scene-cv', 'aria-hidden': 'true' });
      const pct = h('b', { text: Math.round(p * 100) + '%' }), txt = h('span', { text: 'Chegando na oficina…' });
      const el = layer('gm-loading', { role: 'status', 'aria-label': 'Carregando' }, cv,
        h('div', { class: 'gm-carrega' }, h('i', { class: 'gm-carrega-pneu', 'aria-hidden': 'true' }), txt, pct));
      // fundo: a rua viva (a mesma do menu e da chegada do ônibus)
      loading = { el, pct, txt, shown: p, target: p, anim: animate(cv, (ctx, w, h) => { desenhaRua(ctx, w, h); }) };
      const step = () => { if (!loading) return; const L = loading; L.shown += (L.target - L.shown) * 0.12; if (L.target - L.shown < 0.002) L.shown = L.target;
        L.pct.textContent = Math.floor(L.shown * 100) + '%'; L.raf = requestAnimationFrame(step); };
      step();
    }
    loading.target = Math.max(loading.target, p);
    if (label) loading.txt.textContent = label;
  }
  function hideLoading() {
    if (!loading) return;
    const l = loading; loading = null; cancelAnimationFrame(l.raf);
    l.el.classList.add('gm-out');
    setTimeout(() => { l.anim.stop(); l.el.remove(); }, 400);
  }
  function showSaving() {
    return new Promise((resolve) => {
      const cv = h('canvas', { class: 'gm-scene-cv', 'aria-hidden': 'true' });
      const msg = h('div', { class: 'gm-save-msg', text: 'Salvando…' });
      const el = layer('gm-saving', { role: 'status', 'aria-live': 'polite' }, cv, msg);
      const anim = animate(cv, createSavingDrawer());
      setTimeout(() => { msg.textContent = 'Jogo salvo!'; msg.classList.add('ok'); bus.emit('sfx', { name: 'sucesso' }); }, 700);
      setTimeout(() => { el.classList.add('gm-out'); setTimeout(() => { anim.stop(); el.remove(); }, 200); resolve(); }, 1200);
    });
  }

  // ================= API =================
  const ui = {
    showLoading,
    hideLoading,
    showSaving,
    setGame(g) { game = g; if (hud) renderHUD(g.state); },
    showMainMenu,
    showEscolha,
    showIntro,
    showGameMenu,
    showDialogue,
    showHUD(state) { if (!hud) buildHUD(); shownMoney = null; renderHUD(state || game.state); hud.classList.remove('gm-hidden'); },
    hideHUD() { if (hud) { hud.remove(); hud = null; shownMoney = null; } },
    toast,
    showShop,
    showDaySummary,
    showSettings,
    showJobPanel,
    hideJobPanel,
  };
  return ui;
}
