// Telas do Gambiarra Motors (HTML/CSS por cima do canvas 3D). Dono: telas.
// Contrato em docs/ARCHITECTURE.md → "Contrato: telas".
import { fameTitle } from '../data/fame.js';
import {
  renderPortrait, renderFullBody, poseFullBody, randomLook, SKINS, HAIRS_CARA, HAIRS_MINA, HAIRS, HATS,
  HAIR_COLORS, OUTFITS, HAT_COLORS, HAIR_NAMES, HAT_NAMES,
  BUILDS, BUILD_NAMES, ROUPAS, ROUPA_NAMES, ESTAMPAS, ESTAMPA_NAMES, CALCAS, CALCA_NAMES, TENIS, TENIS_NAMES, BARBAS, BARBA_NAMES, ACESSORIOS, ACESSORIO_NAMES, SHIRT_COLORS, PANTS_COLORS,
} from './portrait.js';
import { FAULTS } from '../data/faults.js';
import { brechoItem } from '../data/brecho.js';
import { provIcon, provDeco } from './provador.js';
import { PHASES } from '../data/upgrades.js';
import { animate } from './loading.js';
import { drawBeachPixel } from './loading-pixel.js';
import { drawRuaPixel, drawRuaCarregando } from './menu-rua.js';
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
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10.3 2h3.4l.5 2.6a8 8 0 0 1 2 .9l2.2-1.5 2.4 2.4-1.5 2.2c.4.6.7 1.3.9 2l2.6.5v3.4l-2.6.5a8 8 0 0 1-.9 2l1.5 2.2-2.4 2.4-2.2-1.5a8 8 0 0 1-2 .9l-.5 2.6h-3.4l-.5-2.6a8 8 0 0 1-2-.9l-2.2 1.5-2.4-2.4 1.5-2.2a8 8 0 0 1-.9-2L2 13.7v-3.4l2.6-.5c.2-.7.5-1.4.9-2L4 5.6 6.4 3.2l2.2 1.5c.6-.4 1.3-.7 2-.9zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/></svg>',
  dice: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="currentColor"/><g fill="#f4efe6"><circle cx="8" cy="8" r="1.8"/><circle cx="16" cy="8" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="8" cy="16" r="1.8"/><circle cx="16" cy="16" r="1.8"/></g></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5 L9.5 18 L20 6" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
};

const MODEL_NAMES = { sedan: 'Sedã', 'hatchback-sports': 'Hatch esportivo', suv: 'SUV', 'suv-luxury': 'SUV de luxo', taxi: 'Táxi', van: 'Van', delivery: 'Furgão de entrega', truck: 'Caminhonete', police: 'Viatura', ambulance: 'Ambulância' };
const ARCH_NAMES = { tiozao: 'Tiozão do churrasco', app: 'Motorista de app', motorista_app: 'Motorista de app', uber: 'Motorista de app', dona_cida: 'Vó que dirige devagar', vo: 'Vó que dirige devagar', cida: 'Vó que dirige devagar', patricinha: 'Patricinha do condomínio', taxista: 'Taxista contador de causo', entregador: 'Entregador apressado', fazendeiro: 'Fazendeiro', influencer: 'Influencer', pastor: 'Pastor da esquina', torcedor: 'Torcedor fanático', drag: 'Drag queen', vovo_hidro: 'Vovó da hidroginástica', funkeiro: 'Funkeiro de lupa', estatua: 'Estátua viva do centro', marombeiro: 'Marombeiro', roqueiro: 'Roqueiro das antigas', palhaco: 'Palhaço do semáforo', noiva: 'Noiva fugida', surfista: 'Surfista parafinado' };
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
  addEventListener('keydown', (e) => {
    const top = keyStack[keyStack.length - 1];
    if (!top) return;
    const t = e.target;
    const typing = t && (t.tagName === 'INPUT' && t.type !== 'range' || t.tagName === 'TEXTAREA');
    if (typing && e.key !== 'Escape' && e.key !== 'Enter') return;
    top(e);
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
        h('div', { class: 'gm-hud-rep' }, starsEl(s.reputation), h('small', { class: 'gm-hud-title', text: fameTitle(s.reputation) }))),
      h('div', { class: 'gm-hud-right' },
        h('button', { class: 'gm-icon-btn gm-radio', title: 'Rádio: próxima faixa', 'aria-label': 'Rádio: próxima faixa', html: ICON.radio, onclick: () => { bus.emit('music', { action: 'next' }); if (!music) { setMusic(true); } toast('Rádio: próxima faixa', 'info'); } }),
        h('button', { class: 'gm-icon-btn', title: music ? 'Pausar música' : 'Tocar música', 'aria-label': music ? 'Pausar música' : 'Tocar música', html: music ? ICON.pause : ICON.play, onclick: () => setMusic(!music) }),
        h('button', { class: 'gm-icon-btn', title: 'Configurações', 'aria-label': 'Configurações', html: ICON.gear, onclick: () => ui.showSettings() })),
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

  // ================= DIÁLOGO =================
  let dlg = null;
  function closeDialogue(value) {
    if (!dlg) return;
    const d = dlg; dlg = null;
    d.cleanup();
    closeLayer(d.el);
    d.resolve(value);
  }
  function showDialogue({ speaker = 'customer', look, name, text = '', choices, mood = 'neutro' } = {}) {
    closeDialogue(null);
    return new Promise((resolve) => {
      const side = speaker === 'player' ? 'right' : 'left';
      const textEl = h('p', { class: 'gm-dlg-text' });
      const next = h('span', { class: 'gm-dlg-next', 'aria-hidden': 'true' });
      const bubble = h('div', { class: 'gm-dlg-bubble' }, textEl, next);
      const chWrap = h('div', { class: 'gm-dlg-choices' });
      const por = h('div', { class: 'gm-dlg-por' }, renderPortrait(look, { size: 200, mood }));
      const el = layer(`gm-dlg gm-dlg-${side}${choices?.length ? ' has-choices' : ''}`, { role: 'dialog', 'aria-label': `Fala de ${name || ''}` },
        por,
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
      const rua = h('canvas', { class: 'gm-scene-cv gm-menu-rua', 'aria-hidden': 'true' }), ruaAnim = animate(rua, drawRuaPixel);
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

  // ================= CRIADOR =================
  function showCreator(look) {
    if (!look) { ui.hideHUD(); closeDialogue(null); } // trocando o visual no meio do jogo: o painel e a conversa continuam
    return new Promise((resolve) => {
      const cur = { name: '', body: 'cara', build: 'medio', skin: 2, hair: 'curto', hairColor: '#17100c', outfit: '#009c3b', hat: null, roupa: 'macacao', shirt: '#f4efe6', estampa: 'lisa', calca: 'larga', pants: '#232838', tenis: 'bota', barba: null, acess: [], ...(look || {}) };
      let tab = 'corpo', sub = 'tipo'; // categoria grande (em cima) e subcategoria (fileira de baixo), estilo The Sims
      // Brechó da Esquina: peça trancada mostra cadeado + preço; com a oficina aberta, toca pra comprar
      const shopOn = !!look && typeof game?.buyClothing === 'function';
      const locked = (key, id) => !!brechoItem(key, id) && !(game?.ownsClothing?.(key, id));
      const FREE = { roupa: 'camiseta', calca: 'larga', tenis: 'tenis_branco', hat: null, estampa: 'lisa' };
      const sanitize = () => { for (const k of Object.keys(FREE)) if (locked(k, cur[k])) cur[k] = FREE[k]; cur.acess = (cur.acess || []).filter((a) => !locked('acess', a)); };
      const wallet = h('b', { class: 'gm-cr2-wallet' });
      const showWallet = () => { wallet.textContent = shopOn ? 'Na carteira: ' + money(game.state.money) : ''; };
      const msgBar = h('div', { class: 'gm-cr2-msg', role: 'status', 'aria-live': 'polite' });
      const say = (...kids) => { msgBar.replaceChildren(...kids); msgBar.classList.toggle('on', kids.length > 0); };
      function tryBuy(key, id, label, apply) {
        const c = brechoItem(key, id);
        if (!shopOn) return say(h('span', { text: `${label} é do Brechó da Esquina: dá pra comprar depois, com a oficina aberta.` }));
        if (c.phase > (game.phaseNow?.() || 1)) { const ph = PHASES[c.phase - 1]; return say(h('span', { text: `${label} chega no brechó no dia ${ph.day} (com ${ph.rep.toLocaleString('pt-BR')} estrelas).` })); }
        say(h('span', { text: `${label} por ${money(c.price)}?` }),
          h('button', { class: 'gm-btn verde', onclick: () => { const r = game.buyClothing(key, id); if (!r.ok) return say(h('span', { text: r.reason })); apply(); showWallet(); try { game.save?.(); } catch {} say(h('span', { text: `Comprou ${label}! Já tá no seu guarda-roupa.` })); drawAll(); } }, h('span', { text: 'Comprar' })),
          h('button', { class: 'gm-btn', onclick: () => say() }, h('span', { text: 'Agora não' })));
      }
      if (!cur.hatColor) cur.hatColor = '#ffdf00';
      let mood = 'feliz';
      const MOODS = ['feliz', 'neutro', 'pensando', 'bravo'];
      const prevBox = h('button', { class: 'gm-cr-portrait gm-cr-full', title: 'Toque pra mudar a cara', 'aria-label': 'Prévia do personagem (toque para mudar a expressão)', onclick: () => { mood = MOODS[(MOODS.indexOf(mood) + 1) % MOODS.length]; drawPreview(true); } });
      const nameIn = h('input', { class: 'gm-cr-name', type: 'text', maxlength: '16', placeholder: 'Seu nome', 'aria-label': 'Nome', value: cur.name || '', autocomplete: 'off', spellcheck: 'false' });
      nameIn.addEventListener('input', () => { cur.name = nameIn.value; patch.textContent = nameIn.value.trim() || '???'; });
      const patch = h('div', { class: 'gm-cr-patch', text: cur.name || '???' });
      const opts = h('div', { class: 'gm-prov-rack' });
      const finishBtn = h('button', { class: 'gm-btn big verde', onclick: () => finish() }, h('span', { text: look ? 'Pronto' : 'Abrir a oficina!' })); // editando o visual: só "Pronto"
      // layout novo: nome em cima; categorias | boneco no palco (com poses) | opções; rodapé com Sortear e Pronto
      const POSES = [['idle', 'Parado'], ['bracos', 'Braços cruzados'], ['cintura', 'Mão na cintura'], ['celular', 'No celular']];
      let poseI = 0;
      const poseLbl = h('span', { class: 'gm-cr2-pose', text: POSES[0][1] });
      const turnPose = (d) => { poseI = (poseI + d + POSES.length) % POSES.length; poseLbl.textContent = POSES[poseI][1]; drawPreview(); };
      const stage = h('div', { class: 'gm-cr2-stage' },
        h('button', { class: 'gm-cr2-arrow', 'aria-label': 'Pose anterior', onclick: () => turnPose(-1), text: '◀' }),
        prevBox,
        h('button', { class: 'gm-cr2-arrow', 'aria-label': 'Próxima pose', onclick: () => turnPose(1), text: '▶' }));
      const cats = h('nav', { class: 'gm-prov-tabs', role: 'tablist', 'aria-label': 'O que trocar' });
      const subs = h('nav', { class: 'gm-prov-subs', role: 'tablist', 'aria-label': 'Subcategoria' });
      // Provador do Brechó: cena com cortinas e espelho (boneco grande) | arara com as peças nos cabides
      const el = layer('gm-creator', { role: 'dialog', 'aria-label': 'Provador do personagem' },
        h('div', { class: 'gm-prov' },
          h('div', { class: 'gm-prov-flags', 'aria-hidden': 'true' }, Array.from({ length: 28 }, (_, i) => h('i', { class: 'c' + (i % 5) }))),
          h('header', { class: 'gm-prov-top' },
            h('div', { class: 'gm-prov-title' }, h('h2', { class: 'gm-title', text: look ? 'Provador do Brechó' : 'Quem toca essa oficina?' }), shopOn ? h('small', { class: 'gm-cr2-shop' }, 'Brechó da Esquina · ', wallet) : h('small', { class: 'gm-cr2-shop', text: 'Escolhe o visual e põe o nome no crachá' })),
            h('label', { class: 'gm-prov-badge' }, h('span', { text: 'CRACHÁ' }), nameIn)),
          cats, subs,
          h('div', { class: 'gm-prov-main' },
            h('div', { class: 'gm-prov-room' },
              h('i', { class: 'gm-prov-curtain l', 'aria-hidden': 'true' }), h('i', { class: 'gm-prov-curtain r', 'aria-hidden': 'true' }),
              h('i', { class: 'gm-prov-rug', 'aria-hidden': 'true' }),
              h('img', { class: 'gm-prov-deco planta', src: provDeco('planta'), alt: '' }), h('img', { class: 'gm-prov-deco banco', src: provDeco('banquinho'), alt: '' }),
              h('b', { class: 'gm-prov-plaque', text: 'PROVADOR', 'aria-hidden': 'true' }),
              h('div', { class: 'gm-prov-mirror' }, stage),
              h('div', { class: 'gm-prov-under' }, poseLbl, h('small', { text: 'Toca no espelho pra mudar a cara' }))),
            opts),
          msgBar,
          h('div', { class: 'gm-prov-actions' },
            h('button', { class: 'gm-btn rosa', onclick: () => { const r = randomLook(Math.random, { player: true }); Object.assign(cur, r, { name: cur.name }); sanitize(); say(); drawAll(); } }, h('span', { class: 'gm-ico', html: ICON.dice }), h('span', { text: 'Sortear' })),
            finishBtn)));
      function drawPreview(pose) { const fb = renderFullBody(cur, { height: 360, mood, animated: true, pose: POSES[poseI][0] }); prevBox.replaceChildren(fb); if (pose) poseFullBody(fb); }
      function section(title, content) { return h('section', { class: 'gm-prov-sec' }, h('h3', { text: title }), content); }
      function swatches(list, key, label) {
        return h('div', { class: 'gm-prov-paints', role: 'radiogroup', 'aria-label': label }, list.map((c, k) => h('button', {
          class: 'gm-prov-paint' + (cur[key] === c ? ' on' : ''), style: { background: c }, role: 'radio', 'aria-checked': String(cur[key] === c), 'aria-label': `${label} ${k + 1}`,
          onclick: () => { cur[key] = c; drawAll(); },
        })));
      }
      function thumbs(list, key, names, mk, crop = 'rosto') {
        return h('div', { class: 'gm-prov-rail', role: 'radiogroup' }, list.map((id) => { const lk = locked(key, id), c = lk && brechoItem(key, id); return h('button', {
          class: 'gm-prov-item' + (cur[key] === id ? ' on' : '') + (lk ? ' locked' : ''), role: 'radio', 'aria-checked': String(cur[key] === id), title: names[id], 'aria-label': names[id] + (lk ? ` (trancado, ${money(c.price)})` : ''),
          onclick: () => { if (lk) return tryBuy(key, id, names[id], () => { cur[key] = id; }); say(); cur[key] = id; drawAll(); },
        }, renderPortrait(mk(id), { size: 64, mood: 'neutro', crop }), h('span', { text: names[id] }), lk ? h('i', { class: 'gm-cr2-lock', text: money(c.price) }) : null); }));
      }
      function toggles(list, names, crop) { // acessórios: liga/desliga vários
        return h('div', { class: 'gm-prov-rail' }, list.map((id) => { const on = cur.acess.includes(id), lk = locked('acess', id), c = lk && brechoItem('acess', id); return h('button', {
          class: 'gm-prov-item' + (on ? ' on' : '') + (lk ? ' locked' : ''), 'aria-pressed': String(on), title: names[id], 'aria-label': names[id] + (lk ? ` (trancado, ${money(c.price)})` : ''),
          onclick: () => { if (lk) return tryBuy('acess', id, names[id], () => { cur.acess = [...cur.acess, id]; }); say(); cur.acess = on ? cur.acess.filter((a) => a !== id) : [...cur.acess, id]; drawAll(); },
        }, renderPortrait({ ...cur, acess: [id] }, { size: 64, mood: 'neutro', crop: crop(id) }), h('span', { text: names[id] }), lk ? h('i', { class: 'gm-cr2-lock', text: money(c.price) }) : null); }));
      }
      // 3 trajes guardados: cabides com nome no topo da arara (só com a oficina aberta)
      const TK = ['roupa', 'outfit', 'shirt', 'estampa', 'printColor', 'calca', 'pants', 'tenis', 'hat', 'hatColor', 'acess'];
      const snap = () => Object.fromEntries(TK.map((k) => [k, k === 'acess' ? [...(cur.acess || [])] : cur[k]]));
      function trajes() {
        if (!shopOn || typeof game.saveTraje !== 'function') return null;
        const list = game.state.trajes || [null, null, null];
        const guardar = (i) => { game.saveTraje(i, snap()); try { game.save?.(); } catch {} say(h('span', { text: `Guardado no Traje ${i + 1}!` })); drawAll(false); };
        return section('Meus trajes', h('div', { class: 'gm-prov-trajes' }, list.map((t, i) => h('div', { class: 'gm-prov-slot' + (t ? '' : ' vazio') },
          t ? renderPortrait({ ...cur, ...t }, { size: 60, mood: 'neutro', crop: 'tronco' }) : h('b', { class: 'gm-prov-slot-plus', text: '+' }),
          h('span', { text: 'Traje ' + (i + 1) }),
          h('div', { class: 'gm-prov-slot-btns' },
            t ? h('button', { class: 'gm-btn verde mini', onclick: () => { Object.assign(cur, t, { acess: [...(t.acess || [])] }); sanitize(); say(h('span', { text: `Vestiu o Traje ${i + 1}.` })); drawAll(); } }, h('span', { text: 'Vestir' })) : null,
            h('button', { class: 'gm-btn mini', onclick: () => {
              if (!t) return guardar(i);
              say(h('span', { text: `Guardar o visual de agora no Traje ${i + 1}? O que tá lá sai.` }),
                h('button', { class: 'gm-btn verde', onclick: () => guardar(i) }, h('span', { text: 'Guardar' })),
                h('button', { class: 'gm-btn', onclick: () => say() }, h('span', { text: 'Agora não' })));
            } }, h('span', { text: 'Guardar' })))))));
      }
      const CATS = [['corpo', 'Corpo', 'corpo', [['tipo', 'Tipo'], ['pele', 'Pele']]], ['cabeca', 'Cabeça', 'cabelo', [['cabelo', 'Cabelo'], ['rosto', 'Barba'], ['chapeu', 'Chapéu']]],
        ['roupa', 'Roupa', 'cima', [['cima', 'Blusa'], ['baixo', 'Calça'], ['pes', 'Pés']]], ['acess', 'Acessórios', 'acess', [['acess', 'Acessórios']]],
        ...(shopOn ? [['trajes', 'Trajes', 'trajes', [['trajes', 'Meus trajes']]]] : [])];
      function drawAll(pose = true) {
        drawPreview(pose);
        const scroll = opts.scrollTop;
        const bodyHairs = cur.body === 'mina' ? HAIRS_MINA : HAIRS_CARA;
        const hairs = [...bodyHairs, ...HAIRS.filter((x) => !bodyHairs.includes(x))];
        const mac = cur.roupa === 'macacao', macC = cur.roupa === 'macacao_cintura';
        const main = CATS.find((c) => c[0] === tab) || CATS[0];
        if (!main[3].some(([id]) => id === sub)) sub = main[3][0][0];
        cats.replaceChildren(...CATS.map(([id, label, icon, ss]) => h('button', { class: 'gm-prov-tab' + (tab === id ? ' on' : ''), role: 'tab', 'aria-selected': String(tab === id), title: label, onclick: () => { tab = id; sub = ss[0][0]; opts.scrollTop = 0; drawAll(false); } }, h('img', { src: provIcon(icon), alt: '' }), h('span', { text: label }))));
        subs.replaceChildren(...(main[3].length > 1 ? main[3].map(([id, label]) => h('button', { class: 'gm-prov-sub' + (sub === id ? ' on' : ''), role: 'tab', 'aria-selected': String(sub === id), onclick: () => { sub = id; opts.scrollTop = 0; drawAll(false); } }, label)) : []));
        subs.classList.toggle('vazio', main[3].length < 2);
        const pages = {
          tipo: () => [
            section('Corpo', h('div', { class: 'gm-seg' }, ['cara', 'mina'].map((b) => h('button', { class: 'gm-seg-btn' + (cur.body === b ? ' on' : ''), 'aria-pressed': String(cur.body === b), onclick: () => {
              if (cur.body === b) return; cur.body = b;
              const list = b === 'mina' ? HAIRS_MINA : HAIRS_CARA; if (!list.includes(cur.hair)) cur.hair = list[0] === 'careca' ? 'curto' : list[0];
              drawAll();
            } }, b === 'cara' ? 'Cara' : 'Mina')))),
            section('Tipo de corpo', thumbs(BUILDS, 'build', BUILD_NAMES, (id) => ({ ...cur, build: id }), 'corpo')),
          ],
          pele: () => [
            section('Tom de pele', h('div', { class: 'gm-prov-paints', role: 'radiogroup', 'aria-label': 'Tom de pele' }, SKINS.map((c, k) => h('button', { class: 'gm-prov-paint big' + (cur.skin === k ? ' on' : ''), style: { background: c }, role: 'radio', 'aria-checked': String(cur.skin === k), 'aria-label': 'Tom de pele ' + (k + 1), onclick: () => { cur.skin = k; drawAll(); } })))),
          ],
          cabelo: () => [section('Cabelo', thumbs(hairs, 'hair', HAIR_NAMES, (id) => ({ ...cur, hair: id, hat: null }))), section('Cor do cabelo', swatches(HAIR_COLORS, 'hairColor', 'Cor do cabelo'))],
          rosto: () => [section('Barba e bigode', thumbs(BARBAS, 'barba', BARBA_NAMES, (id) => ({ ...cur, barba: id, hat: null })))],
          cima: () => [
            section('Roupa de cima', thumbs(ROUPAS, 'roupa', ROUPA_NAMES, (id) => ({ ...cur, roupa: id }), 'tronco')),
            (mac || macC) ? section(macC ? 'Cor do macacão (na cintura)' : 'Cor do macacão', swatches(OUTFITS, 'outfit', 'Cor do macacão')) : null,
            !mac ? section(macC ? 'Cor da regata' : 'Cor da blusa', swatches(SHIRT_COLORS, 'shirt', 'Cor da blusa')) : null,
            !mac ? section('Estampa', thumbs(ESTAMPAS, 'estampa', ESTAMPA_NAMES, (id) => ({ ...cur, estampa: id }), 'tronco')) : null,
          ],
          baixo: () => [section('Calça', thumbs(CALCAS, 'calca', CALCA_NAMES, (id) => ({ ...cur, calca: id }), 'pernas')), !(mac || macC) ? section('Cor da calça', swatches(PANTS_COLORS, 'pants', 'Cor da calça')) : null],
          pes: () => [section('Nos pés', thumbs(TENIS, 'tenis', TENIS_NAMES, (id) => ({ ...cur, tenis: id }), 'pes'))],
          trajes: () => [trajes()],
          chapeu: () => [section('Na cabeça', thumbs(HATS, 'hat', HAT_NAMES, (id) => ({ ...cur, hat: id }))), cur.hat ? section('Cor do chapéu', swatches(HAT_COLORS, 'hatColor', 'Cor do chapéu')) : null],
          acess: () => [section('Acessórios (pode marcar vários)', toggles(ACESSORIOS, ACESSORIO_NAMES, (id) => (['corrente', 'pano', 'tatuagem', 'relogio'].includes(id) ? 'tronco' : 'rosto')))],
        };
        opts.replaceChildren(...(pages[sub] ? pages[sub]() : []).filter(Boolean));
        opts.scrollTop = scroll;
      }
      function finish() {
        const name = (cur.name || '').trim() || (cur.body === 'mina' ? 'Mecânica' : 'Mecânico');
        sanitize(); off(); closeLayer(el);
        resolve({ ...cur, name, hat: cur.hat || null, acess: [...cur.acess] });
      }
      nameIn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); nameIn.blur(); } });
      const off = pushKeys(() => {});
      showWallet(); drawAll(false);
    });
  }

  // ================= ORDEM DE SERVIÇO =================
  let jobPanel = null, jobRef = null, jobSig = '', jobTimer = null;
  function jobSignature(j) { return [j.stage, j.price, j.car?.plate, j.complaint].join('|'); }
  function refreshJob() {
    if (!jobPanel || !jobRef) return;
    const j = jobRef; jobSig = jobSignature(j);
    const stepNow = STAGE_STEP[j.stage] ?? 0;
    const car = j.car || {};
    const cust = j.customer || {};
    const arch = ARCH_NAMES[cust.archetype] || (cust.archetype ? pretty(cust.archetype) : '');
    const num = String(Math.abs(Number(String(j.id).slice(-4)) || 1)).padStart(4, '0');
    const body = h('div', { class: 'gm-job-body' },
      h('div', { class: 'gm-job-cust' }, h('span', { class: 'gm-job-face' }, renderPortrait(cust.look, { size: 52 })),
        h('div', {}, h('b', { text: cust.name || 'Cliente' }), arch ? h('small', { text: arch }) : null)),
      h('div', { class: 'gm-job-car' },
        h('div', {}, h('i', { class: 'gm-dot', style: { background: car.color || '#888' } }), h('b', { text: car.nickname ? `“${car.nickname}”` : 'Carro' }), h('small', { text: MODEL_NAMES[car.model] || pretty(car.model) })),
        plateEl(car.plate)),
      j.complaint ? h('p', { class: 'gm-job-complaint', text: j.complaint }) : null,
      (() => { const fa = game.faro?.(j); if (!fa || j.special) return null; // faro: lê o bolso do cliente (melhora com a fama)
        if (!fa.nivel) return h('div', { class: 'gm-job-faro' }, h('b', { text: 'Bolso: ???' }), h('small', { text: 'seu faro melhora com a fama' }));
        return h('div', { class: 'gm-job-faro' + (fa.trambique ? ' alerta' : '') }, h('b', { text: 'Bolso: ' + fa.bolso }), fa.teto ? h('small', { text: fa.teto }) : null, fa.trambique ? h('small', { class: 'tramb', text: 'Cheiro de trambique! Cobra adiantado.' }) : null); })(),
      h('ol', { class: 'gm-job-steps' }, STEPS.map((s, k) => h('li', { class: k < stepNow || j.stage === 'done' ? 'done' : k === stepNow ? 'now' : '' }, h('i', { html: k < stepNow || j.stage === 'done' ? ICON.check : String(k + 1) }), h('span', { text: s })))),
      j.price ? h('div', { class: 'gm-job-price' }, 'Orçamento: ', h('b', { text: money(j.price) })) : null,
    );
    jobPanel.replaceChildren(
      h('button', { class: 'gm-job-head', 'aria-expanded': String(!jobPanel.classList.contains('collapsed')), onclick: () => { jobPanel.classList.toggle('collapsed'); refreshJob(); } },
        h('span', { class: 'gm-job-title', text: 'Ordem de serviço' }), h('span', { class: 'gm-job-num', text: 'Nº ' + num }),
        h('span', { class: 'gm-job-mini', text: STEPS[Math.min(4, stepNow)] })),
      body,
      j.stage === 'done' ? h('div', { class: 'gm-stamp ok', text: 'PAGO' }) : h('div', { class: 'gm-stamp', text: 'RECEBIDO' }),
    );
  }
  function showJobPanel(job) {
    jobRef = job;
    if (!jobPanel) {
      jobPanel = h('div', { class: 'gm-job' + (innerWidth < 700 || innerHeight < 520 ? ' collapsed' : '') }); // tela pequena: começa recolhida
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
    if (job) { job.style.maxHeight = ''; job.style.overflow = ''; }
    if (!dlg) return;
    const W = innerWidth, pad = 10;
    let left = pad;
    if (job) {
      const jr = job.getBoundingClientRect();
      if (W - (jr.right + 12) - pad >= 420) left = jr.right + 12;
      else { const top = dlg.getBoundingClientRect().top; job.style.maxHeight = Math.max(60, top - jr.top - 10) + 'px'; job.style.overflow = 'auto'; }
    }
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
      const tabs = isParts ? [{ id: 'pecas', label: 'Peças', items: PARTS }]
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
      const TABS = [['som', 'Som'], ['jogo', 'Jogo'], ['controles', 'Controles'], ['visual', 'Visual'], ['personagem', 'Personagem']];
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
          seg('Girar parafuso', 'turnMode', [['ambos', 'Os dois'], ['rodar', 'Rodar o dedo'], ['segurar', 'Só segurar']]),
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
        if (tab === 'personagem') rows = [
          h('div', { class: 'gm-set-row col' }, h('span', { text: 'Seu personagem' }),
            h('small', { class: 'gm-note', text: 'Muda cabelo, roupa, pele e nome sem perder o jogo.' }),
            h('button', { class: 'gm-btn azul', onclick: async () => { off(); closeLayer(el); const look = await showCreator(game.state.player); if (look) { game.setPlayer ? game.setPlayer(look) : (game.state.player = look); save(); } renderHUD(); resolve(); } }, h('span', { text: 'Mudar meu visual' }))),
        ];
        body.replaceChildren(tabsEl, ...rows.filter(Boolean));
      }
      // efeitos: um clique de teste ao soltar o controle
      body.addEventListener('change', (e) => { if (e.target.getAttribute?.('aria-label') === 'Volume dos efeitos') bus.emit('sfx', { name: 'clique' }); });
      const off = pushKeys((e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } });
      draw();
    });
  }

  // ================= CARREGANDO / SALVANDO =================
  let loading = null;
  function showLoading(progress = 0, label) {
    const p = Math.max(0, Math.min(1, Number(progress) || 0));
    if (!loading) {
      const cv = h('canvas', { class: 'gm-scene-cv', 'aria-hidden': 'true' });
      const fill = h('i', { class: 'gm-load-fill' }), car = h('b', { class: 'gm-load-car', 'aria-hidden': 'true' }), pct = h('span', { class: 'gm-load-pct', text: '0%' });
      const txt = h('div', { class: 'gm-load-txt', text: 'Carregando a oficina…' });
      const el = layer('gm-loading', { role: 'status', 'aria-label': 'Carregando' }, cv,
        h('div', { class: 'gm-load-top' }, logoEl(true),
          h('div', { class: 'gm-load-track' }, h('div', { class: 'gm-load-bar' }, fill), car), h('div', { class: 'gm-load-line' }, txt, pct)));
      loading = { el, fill, car, pct, txt, shown: 0, target: 0, anim: animate(cv, drawRuaCarregando) };
      const step = () => { if (!loading) return; const L = loading; L.shown += (L.target - L.shown) * 0.12; if (L.target - L.shown < 0.002) L.shown = L.target;
        const v = L.shown * 100; L.fill.style.width = v + '%'; L.car.style.left = v + '%'; L.pct.textContent = Math.floor(v) + '%'; L.raf = requestAnimationFrame(step); };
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
    showCreator,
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
