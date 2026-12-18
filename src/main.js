// Integração: liga lógica, cena 3D, minigames, telas e som. Dono: integração.
import { bus } from './core/bus.js';
import { createGame } from './logic/game.js';
import { FAULTS } from './data/faults.js';
import { UPGRADES } from './data/upgrades.js';
import { SPECIALS } from './data/specials.js';
import { PERSONAGENS } from './data/ato1.js';
import { DECOR_PIECES, PIECE_BY_ID, GUARDADO, owns, placement, freeSlotsFor, SIGN_COLORS, GRAFITE_WORDS, GRAFITE_CORES } from './data/decor.js';
import { createGarage } from './scene/ambiente.js';
import * as MG from './minigames/index.js';
const { runMinigame } = MG;
import { createUI } from './ui/ui.js';
import { createAudio } from './audio/audio.js';

const SAVE_KEY = 'gambiarra-motors-v1';
const canvas = document.getElementById('view');
const mg = document.getElementById('mg');
const load = () => { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch { return null; } };

function detectGfx() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
    const ex = gl && gl.getExtension('WEBGL_debug_renderer_info');
    const name = ex ? gl.getParameter(ex.UNMASKED_RENDERER_WEBGL) : '';
    if (/swiftshader|basic render|llvmpipe|software/i.test(name)) return 'low';
  } catch {}
  return matchMedia('(pointer:coarse)').matches ? 'low' : 'high';
}

let game = createGame(load());
if (!game.state.settings.gfx) game.state.settings.gfx = detectGfx();
const audio = createAudio(bus);
const ui = createUI(document.getElementById('ui'), { game, bus });
document.body.classList.toggle('gm-bigtext', !!game.state.settings?.bigText); // configuração: texto grande
document.getElementById('boot').remove();
ui.showLoading(0.3, 'Abrindo a porta de enrolar…'); // os arquivos do jogo já chegaram (a tela de antes conta eles)
const syncState = () => bus.emit('state:changed', { state: game.state });
bus.on('settings:changed', syncState);
// loja de melhorias: prévia do item selecionado na oficina (só vale de verdade depois de comprar)
bus.on('shop:preview', (up) => garage.setUpgrades(up || game.state.upgrades, game.state.decor));
syncState();
const loadStart = performance.now();
const lento = new URLSearchParams(location.search).has('lento') ? () => new Promise((r) => setTimeout(r, 1100)) : () => null; // ?lento: deixa o carregamento devagar pra ver a barra
await lento();
try { await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 2500))]); } catch {}
ui.showLoading(0.4, 'Achando as chaves…'); await lento();
const garage = await createGarage(canvas, { gfx: game.state.settings.gfx });
ui.showLoading(0.75, 'Varrendo a oficina…'); await lento();
{ // desenha de antemão o seu boneco e uns clientes (assim o primeiro diálogo não engasga)
  const { pixelSprite } = await import('./ui/pixel.js'), { randomLook } = await import('./ui/portrait.js');
  pixelSprite(game.state.player); for (let i = 0; i < 6; i++) { pixelSprite(randomLook(Math.random), { civil: true }); if (i % 2) { ui.showLoading(0.75 + i * 0.03, 'Passando um cafezinho…'); await new Promise((r) => setTimeout(r, 0)); } }
}
ui.showLoading(0.95, 'Ligando o rádio…'); await lento();
// a câmera enquadra o carro no espaço que sobra entre o painel da OS (esquerda) e o diálogo (embaixo)
// a oficina fica SEMPRE no enquadramento padrão: diálogo, ordem de serviço, loja e menu aparecem por cima,
// sem a câmera afastar/aproximar a cena pra caber entre eles (pedido da Ary)
garage.setSafeArea?.(() => ({ bottom: 0, left: 0, top: innerHeight < 520 ? 44 : 70 }));
bus.on('jogo:sair', () => { try { game.save(); } catch {} location.reload(); }); // menu do jogo: salvar e voltar ao menu inicial
// recomeçar o dia: volta pro save guardado no começo de hoje
const INICIO_DIA = SAVE_KEY + '-inicio-do-dia';
bus.on('jogo:recomecar-dia', () => { try { const g = JSON.parse(localStorage.getItem(INICIO_DIA) || 'null'); if (g?.save) localStorage.setItem(SAVE_KEY, g.save); } catch {} location.reload(); });
addEventListener('pointerdown', () => audio.unlock(), { once: true });
addEventListener('keydown', () => audio.unlock(), { once: true });

const resize = () => garage.resize(innerWidth, innerHeight);
addEventListener('resize', resize); resize();
let last = performance.now();
(function frame(t) { const dt = Math.min(0.05, (t - last) / 1000); last = t; garage.update(dt); garage.render(); requestAnimationFrame(frame); })(last);
// deixa a cena de abertura aparecer um pouquinho mesmo se carregar rápido
await new Promise(r => setTimeout(r, Math.max(0, 900 - (performance.now() - loadStart))));
ui.showLoading(1, 'Pronto! Bora trabalhar.');
await new Promise(r => setTimeout(r, 450));
ui.hideLoading();

const say = (job, text, choices, mood) => ui.showDialogue({ speaker: 'customer', look: job.customer.look, name: job.customer.name, text, choices, mood });
const me = (text, choices, mood) => ui.showDialogue({ speaker: 'player', look: game.state.player, name: game.state.player.name, text, choices, mood });
const station = (faultId) => (faultId === 'tire' ? 'roda' : 'capo');

async function leave() { game.dropJob?.(); garage.setCustomer(null); await garage.carLeave(); ui.hideJobPanel(); game.save(); }

async function playJob(job) {
  ui.showJobPanel(job);
  await garage.goTo('porta');
  bus.emit('sfx', { name: 'motor_ruim' });
  await garage.carArrive(job.car);
  // clientes comuns NÃO ficam em pé na oficina: aparecem só nas conversas (retrato); na cena, só os personagens principais (pedido da Ary)
  garage.setCustomer(job.customer.look?.sprite ? job.customer.look : null);
  garage.setCarState(job.carState || { smoke: null, shaking: false });
  const resumeRepairs = !!(job.resumed && job.price > 0 && job.stage !== 'arrived'); // voltou depois de recarregar, com o preço já combinado
  if (job.resumed) await say(job, resumeRepairs ? 'Voltei! Bora continuar de onde parou?' : 'Voltei! Deu uma travadinha aqui, mas tô de volta. Olha ela de novo pra mim?', null, 'feliz');
  else { await say(job, job.greeting || 'Bom dia, chefe!');
  await say(job, job.complaint, null, 'pensando');
  if (job.talk?.chegada) await say(job, job.talk.chegada, null, job.customer.persona === 'desconfiado' || job.customer.persona === 'apressado' ? 'pensando' : 'feliz');
  if (job.egg) await say(job, job.egg, null, 'pensando'); // fala suspeita (easter egg)
  if (job.tell) await say(job, job.tell, null, 'feliz'); // a frase que entrega o trambiqueiro (às vezes um honesto fala também)
  }
  await garage.goTo('carro');
  if (job.resumed && !resumeRepairs) job.diagnosed = []; // voltou antes do orçamento: olha de novo
  if (!resumeRepairs) {

  // diagnóstico: inspeção com lanterna (ou escolha na lista, se não houver)
  if (MG.runDiagnosis) {
    await me('Deixa eu abrir o capô e dar uma olhada com a lanterna…', null, 'pensando');
    if (job.talk?.espera) await say(job, job.talk.espera, null, 'pensando');
    mg.style.display = 'block';
    const dx = await MG.runDiagnosis({ container: mg, car: job.car, faults: job.faults, upgrades: game.state.upgrades, gfx: game.state.settings.gfx, emitSfx: (name) => bus.emit('sfx', { name }) });
    mg.style.display = 'none'; mg.replaceChildren();
    if (dx.cancelled) { await say(job, 'Ué, desistiu? Vou procurar outra oficina.', null, 'bravo'); return leave(); }
    for (const w of dx.wrong || []) game.diagnose(job, w);
    let last;
    for (const f of job.faults) last = game.diagnose(job, f);
    if (last) await say(job, last.line, null, 'feliz');
  } else for (const real of job.faults) {
    for (;;) {
      const opened = await me('Deixa eu dar uma olhada… O que será?', FAULTS.map(f => ({ id: f.id, label: f.name })), 'pensando');
      const d = game.diagnose(job, opened);
      await say(job, d.line, null, d.correct ? 'feliz' : 'bravo');
      if (d.correct) break;
    }
  }

  // ferramenta: descobre logo depois do diagnóstico, antes de prometer preço
  for (const faultId of job.faults) {
    for (;;) {
      const can = game.canRepair(job, faultId);
      if (can.missing !== 'tool') break;
      const c = await me(can.reason, [{ id: 'loja', label: 'Comprar a ferramenta' }, { id: 'dispensar', label: 'Indicar outra oficina' }], 'pensando');
      if (c === 'dispensar') { await say(job, 'Tranquilo, valeu pela sinceridade!', null, 'feliz'); return leave(); }
      await ui.showShop('melhorias');
      await afterShop();
    }
  }

  // orçamento
  const brl = (tierId) => { try { return ` · R$ ${game.priceFor(job, tierId)}`; } catch { return ''; } };
  const tier = await me('Vou te passar o orçamento:', [{ id: 'barato', label: 'Preço camarada' + brl('barato') }, { id: 'justo', label: 'Preço justo' + brl('justo') }, { id: 'caro', label: 'Preço chique' + brl('caro') }]);
  const q = game.quote(job, tier);
  await say(job, q.line, null, q.accepts ? 'feliz' : 'bravo');
  if (!q.accepts) return leave();
  // cliente suspeito (falou demais ou o faro desconfiou): dá pra cobrar adiantado
  if (job.tell || game.faro(job).trambique) {
    const c = await me(game.faro(job).trambique ? 'Hmm… tô sentindo cheiro de trambique.' : 'Hmm… esse papo de pagar depois…', [{ id: 'adiantado', label: 'Cobrar adiantado' }, { id: 'confiar', label: 'Confiar e fazer o serviço' }], 'pensando');
    if (c === 'adiantado') { const u = game.chargeUpfront(job); if (u.ok) bus.emit('sfx', { name: 'caixa' }); await say(job, u.line, null, u.ok ? 'pensando' : 'bravo'); if (!u.ok) return leave(); }
  }
  game.save(); // preço combinado: se recarregar, volta direto pros consertos
  }

  // consertos
  for (const faultId of job.faults) {
    if (job.repairs[faultId] != null) continue; // já consertado antes de recarregar
    for (;;) {
      const can = game.canRepair(job, faultId);
      if (can.ok) break;
      const tool = can.missing === 'tool';
      const c = await me(can.reason || 'Falta coisa aqui…', [{ id: 'loja', label: tool ? 'Comprar a ferramenta' : 'Comprar na autopeças' }, { id: 'desistir', label: 'Desistir do serviço' }], 'pensando');
      if (c === 'desistir') { await say(job, 'Poxa… vou procurar outra oficina então.', null, 'bravo'); return leave(); }
      await ui.showShop(tool ? 'melhorias' : 'pecas');
      await afterShop();
    }
    await garage.goTo(station(faultId));
    if (station(faultId) === 'capo') await garage.openHood();
    mg.style.display = 'block';
    const st = game.state.settings || {}, dOff = st.diffMode === 'tranquilo' ? -1 : st.diffMode === 'raiz' ? 1 : 0;
    const r = await runMinigame(faultId, { container: mg, car: job.car, settings: st, difficulty: Math.max(1, Math.min(5, (job.difficulty || 1) + dOff)), upgrades: game.state.upgrades, gfx: game.state.settings.gfx, emitSfx: (name) => bus.emit('sfx', { name }) });
    mg.style.display = 'none'; mg.replaceChildren();
    if (r.cancelled) {
      if (station(faultId) === 'capo') await garage.closeHood();
      await say(job, 'Largou no meio?! Vou levar pra outra oficina, viu.', null, 'bravo');
      return leave();
    }
    game.completeRepair(job, faultId, r.quality);
    game.save();
    if (station(faultId) === 'capo') await garage.closeHood(); // fecha o capô ANTES de qualquer conversa: a oficina volta inteira, sem a cena do motor parada atrás
    if (job.talk?.papo && !job.talkedPapo) { job.talkedPapo = true; await say(job, job.talk.papo, null, 'feliz'); } // o cliente puxa papo no meio do serviço
  }
  garage.setCarState({ smoke: null, shaking: false });
  bus.emit('sfx', { name: 'motor_bom' });
  const res = game.finishJob(job);
  bus.emit('sfx', { name: 'caixa' });
  await say(job, res.line, null, res.calote ? 'feliz' : res.repDelta >= 0 ? 'feliz' : 'bravo');
  if (res.calote) ui.toast?.(`Levou um calote de R$ ${res.calote}! Da próxima, cobra adiantado.`, 'erro');
  if (res.newTitle) ui.toast?.(res.newTitle.up ? `A fama subiu! Agora a oficina é "${res.newTitle.name}".` : `Ih, a fama caiu… o povo agora te chama de "${res.newTitle.name}".`, res.newTitle.up ? 'ok' : 'erro');
  if (res.gift) { // presente de cliente especial: aparece na oficina na hora
    garage.setUpgrades(game.state.upgrades, game.state.decor);
    bus.emit('sfx', { name: 'caixa' });
    await say(job, res.gift.line, null, 'feliz');
    ui.toast?.('Ganhou: camisa autografada emoldurada! Dá pra mudar de lugar em "Arrumar a decoração".', 'ok');
  }
  garage.setCustomer(null);
  await garage.carLeave();
  ui.hideJobPanel();
  game.save();
}

// itens com cor (placa de lata, vasos): a cor é escolhida UMA vez, logo depois da compra. Mostra na oficina e pede confirmação.
async function afterShop() {
  garage.setUpgrades(game.state.upgrades, game.state.decor);
  const pending = UPGRADES.filter(u => u.color && game.state.upgrades[u.id] && !game.state.decor?.cores?.[u.id]);
  const grafite = game.state.upgrades.mural && (!game.state.decor?.grafite || !game.state.decor?.grafiteCor);
  if (!pending.length && !grafite) return;
  await garage.goTo('porta');
  for (const u of pending) {
    for (;;) {
      const cor = await me(`${u.name} chegou! De que cor ${/^(as|os) /.test(u.colorPart || '') ? 'vão' : 'vai'} ${u.colorPart || 'ele'}? Depois de pintar não dá pra trocar.`, SIGN_COLORS.map(c => ({ id: c.id, label: c.name })));
      const id = cor || SIGN_COLORS[0].id;
      garage.setUpgrades(game.state.upgrades, { ...game.state.decor, cores: { ...(game.state.decor.cores || {}), [u.id]: id } });
      const ok = await me('Ficou assim. Fechado?', [{ id: 'sim', label: 'Fechado, pode pintar' }, { id: 'outra', label: 'Quero ver outra cor' }]);
      if (ok === 'outra') continue;
      game.setItemColor(u.id, id); garage.setUpgrades(game.state.upgrades, game.state.decor); bus.emit('sfx', { name: 'caixa' });
      break;
    }
  }
  while (grafite) { // o grafiteiro pergunta o lugar e as cores, mostra na parede e confirma
    const w = game.state.decor.grafite || await me('O grafiteiro chegou com as latas de spray! Que lugar ele escreve na parede? Depois de pintado não sai.', GRAFITE_WORDS.map(x => ({ id: x, label: x })));
    const word = w || GRAFITE_WORDS[2];
    garage.setUpgrades(game.state.upgrades, { ...game.state.decor, grafite: word });
    const c = game.state.decor.grafiteCor || await me('E as cores das latas?', GRAFITE_CORES.map(x => ({ id: x.id, label: x.name })));
    const cor = c || GRAFITE_CORES[0].id;
    garage.setUpgrades(game.state.upgrades, { ...game.state.decor, grafite: word, grafiteCor: cor });
    const ok = await me('Ficou assim. Fechado?', [{ id: 'sim', label: 'Fechado, pode pintar' }, { id: 'outra', label: 'Quero ver outro jeito' }]);
    if (ok === 'outra') continue;
    game.setGrafite(word); game.setGrafiteCor(cor); garage.setUpgrades(game.state.upgrades, game.state.decor); bus.emit('sfx', { name: 'caixa' });
    break;
  }
  game.save();
}

// modo Decorar: escolhe uma peça e toca num espaço livre onde ela cabe (piscando na oficina), ou escolhe pela lista
async function decorate() {
  await garage.goTo('porta');
  for (;;) {
    const up = game.state.upgrades, dec = game.state.decor || {};
    const mine = DECOR_PIECES.filter(p => owns(up, p));
    const pid = await me('O que você quer mudar de lugar?', [...mine.map(p => ({ id: p.id, label: p.name + (dec[p.id] === GUARDADO ? ' (guardado)' : '') })), { id: 'pronto', label: 'Pronto, ficou bonito' }]);
    if (!pid || pid === 'pronto') break;
    const piece = PIECE_BY_ID[pid];
    const cur = Object.entries(placement(up, dec)).find(([, p]) => p === pid)?.[0] || null;
    const slots = freeSlotsFor(pid, up, dec);
    garage.showSlots(slots.map(s => s.id), cur);
    const others = slots.filter(s => s.id !== cur);
    const choices = [...others.map(s => ({ id: s.id, label: s.label })), ...(cur ? [{ id: GUARDADO, label: 'Guardar no depósito' }] : []), { id: 'voltar', label: 'Voltar' }];
    const text = others.length ? `Onde vai ${piece.art} ${piece.name.toLowerCase()}? Toca num espaço piscando.` : 'Não tem outro espaço livre onde isso caiba. Tira alguma coisa do lugar primeiro.';
    let off = () => {};
    const tapped = new Promise((r) => { off = garage.onSlotPick((id) => (id === cur ? null : r(id))); });
    const pick = await Promise.race([me(text, choices), tapped]);
    off(); garage.showSlots(null);
    if (pick && pick !== 'voltar' && pick !== cur) {
      const res = game.placeDecor(pid, pick);
      if (res.ok) { garage.setUpgrades(up, game.state.decor); bus.emit('sfx', { name: 'clique' }); }
    }
  }
  game.save();
}

// calendário de eventos: liberado com o calendário na parede. Mostra o que vem por aí (e o que já passou).
async function showAgenda() {
  const d = game.state.day, lines = [];
  for (const sp of [...SPECIALS].sort((a, b) => a.day - b.day)) {
    if (!sp.calendar) continue;
    if (game.state.specials?.[sp.id]) lines.push(`Dia ${sp.day} · ${sp.calendar.title}: já passou${sp.gift && game.state.upgrades[sp.gift] ? ' (ganhou presente!)' : game.state.specials[sp.id] === 'perdeu' ? ' (ele foi em outra oficina…)' : ''}.`);
    else if (sp.minRep && game.state.reputation < sp.minRep) { const n = sp.day - d; lines.push(`Dia ${sp.day} · ${sp.calendar.title} (${n <= 0 ? 'hoje!' : `daqui a ${n} dias`}): ${sp.calendar.hint} Mas só vem se a oficina tiver fama de ${sp.minRep.toLocaleString('pt-BR')} estrelas.`); }
    else { const n = sp.day - d; lines.push(`Dia ${sp.day} · ${sp.calendar.title} (${n <= 0 ? 'hoje!' : n === 1 ? 'amanhã' : `daqui a ${n} dias`}): ${sp.calendar.hint}`); }
  }
  await me(lines.length ? lines.join(' ') : 'Nada marcado no calendário por enquanto.', [{ id: 'ok', label: 'Fechar o calendário' }]);
}

async function playDay() {
  game.startDay(); game.save();
  try { const g = JSON.parse(localStorage.getItem(INICIO_DIA) || 'null'); if (!g || g.day !== game.state.day) localStorage.setItem(INICIO_DIA, JSON.stringify({ day: game.state.day, save: localStorage.getItem(SAVE_KEY) })); } catch {} // foto do começo do dia (pro "Recomeçar o dia")
  if (game.state.newFaults?.length) {
    ui.toast?.(`A fama tá crescendo! Agora chega: ${game.state.newFaults.join(', ')}.`, 'ok');
    game.state.newFaults = [];
  }
  garage.setUpgrades(game.state.upgrades, game.state.decor);
  ui.showHUD(game.state);
  if (game.state.newPhase) { ui.toast?.(`Novidade na loja! A oficina virou "${game.state.newPhase}": tem melhoria nova pra comprar.`, 'ok'); game.state.newPhase = null; }
  if (game.state.upgrades.calendario) { const sp = SPECIALS.find((x) => x.calendar && x.day === game.state.day && !game.state.specials?.[x.id]); if (sp) ui.toast?.(`Hoje tem ${sp.calendar.title} marcado no calendário!`, 'ok'); }
  await rodarEventos('manha');
  bus.emit('sfx', { name: 'porta' });
  let job;
  while ((job = game.nextJob())) { game.save(); if (game.state.lostSpecial) { ui.toast?.(game.state.lostSpecial, 'erro'); game.state.lostSpecial = null; } await playJob(job); }
  garage.goTo('porta');
  const sum = game.endDay();
  await ui.showDaySummary(sum);
  game.save(); await ui.showSaving();
  await rodarEventos('fim');
  for (;;) {
    const c = await me('Fim do expediente. E agora?', [{ id: 'pecas', label: 'Comprar peças' }, { id: 'melhorias', label: 'Melhorar a oficina' }, ...(DECOR_PIECES.some(p => p.upgrade && owns(game.state.upgrades, p)) ? [{ id: 'decorar', label: 'Arrumar a decoração' }] : []), ...(game.state.upgrades.calendario ? [{ id: 'agenda', label: 'Olhar o calendário' }] : []), { id: 'dormir', label: 'Fechar a porta e ir pra casa' }]);
    if (c === 'dormir' || c == null) break;
    if (c === 'decorar') { await decorate(); continue; }
    if (c === 'agenda') { await showAgenda(); continue; }
    await ui.showShop(c);
    await afterShop();
  }
  game.save(); await ui.showSaving();
}

// ---------- eventos da história (Ato 1): personagem entra, conversa com escolhas, vai embora ----------
const reais = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
function textoHistoria(t) {
  const c = game.contextoHistoria(), d = game.state.story.divida || {};
  const neta = String(game.state.player.neto || '').startsWith('neta') || game.state.player.body === 'mina';
  return t.replaceAll('{o_neto}', neta ? 'a neta' : 'o neto').replaceAll('{nome}', game.state.player.name || 'você').replaceAll('{falta}', reais(c.falta)).replaceAll('{parcela}', reais(d.valor || 0));
}
async function rodarPassos(passos) {
  for (const p of passos) {
    if (p.faz) { const msg = game.atoAcao(p.faz); ui.showHUD(game.state); if (msg) await me(msg, null, 'feliz'); continue; }
    const ctx = game.contextoHistoria();
    const opcoes = p.opcoes?.filter((o) => !o.se || o.se(ctx));
    const choices = opcoes?.map((o) => ({ id: o.id, label: textoHistoria(o.label) }));
    const quem = p.quem && PERSONAGENS[p.quem];
    const id = quem
      ? await ui.showDialogue({ speaker: 'customer', look: quem.look, name: quem.name, text: textoHistoria(p.texto), choices, mood: p.humor || 'neutro' })
      : await me(textoHistoria(p.eu), choices, p.humor);
    const o = opcoes?.find((x) => x.id === id) || opcoes?.[0];
    if (o) { if (o.efeito) game.historia(o.efeito); if (o.depois) await rodarPassos(o.depois); }
  }
}
async function rodarEventos(momento) {
  let ev;
  while ((ev = game.eventoPendente(momento))) {
    const quem = ev.quem && PERSONAGENS[ev.quem];
    await garage.goTo('porta');
    if (quem) { garage.setCustomer(quem.look, { x: 760 }); await espera(300); }
    await rodarPassos(ev.passos);
    if (quem) { await espera(400); garage.setCustomer(null); } // sai junto com a conversa: só troca a cena, sem andar
    game.marcarEvento(ev.id); game.save(); ui.showHUD(game.state);
  }
}

// ---------- abertura: o ônibus te deixa na oficina e o Tio Juca entrega a chave ----------
const JUCA = { name: 'Tio Juca', retrato: 'tio-juca', sprite: 'assets/personagens/tio-juca_jogo.png', body: 'cara', skin: 3, hair: 'curto', hairColor: '#9a9a9a', roupa: 'macacao', outfit: '#3d5a80', barba: 'bigode' };
const juca = (text, mood = 'neutro', choices) => ui.showDialogue({ speaker: 'customer', look: JUCA, name: 'Tio Juca', text, choices, mood });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
// carrega antes as imagens dos personagens da história (assim nunca aparece o boneco antigo esperando a imagem nova)
const EXPRESSOES = ['neutro', 'feliz', 'bravo', 'pensando', 'triste', 'surpreso', 'desconfiado', 'envergonhado'];
function precarregar() {
  const looks = [JUCA, ...Object.values(PERSONAGENS).map((p) => p.look)];
  for (const l of looks) { new Image().src = l.sprite; for (const e of EXPRESSOES) new Image().src = `assets/retratos/px/${l.retrato}_${e}.png`; }
}
setTimeout(precarregar, 1200);
async function abertura() { // o ônibus já te deixou (tela da escolha); corta direto pro Tio Juca na oficina
  await garage.goTo('porta');
  garage.setCustomer(JUCA, { x: 760 });
  await espera(500);
  const nome = game.state.player.name;
  await juca(`Olha quem chegou! Cresceu, hein, ${nome}. Senta aí que a conversa é séria… mais ou menos.`, 'feliz');
  const c1 = await juca('Seguinte: eu tô indo pra Bahia. Pra sempre. Talvez. A oficina agora é sua.', 'envergonhado',
    [{ id: 'sempre', label: 'Como assim, pra sempre?' }, { id: 'fugindo', label: 'Tá fugindo de quê, tio?' }, { id: 'ganho', label: 'E eu ganho o quê com isso?' }]);
  if (c1 === 'fugindo') { game.historia({ flags: { desconfiouJuca: true } }); await juca('Fugindo? Eu? …De ninguém que você precise conhecer agora.', 'pensando'); }
  else if (c1 === 'ganho') { game.historia({ marcadores: { grana: 1 }, rel: { juca: -1 } }); await juca('Ganha uma oficina inteirinha! Com goteira, mas inteirinha.', 'surpreso'); }
  else { game.historia({ rel: { juca: 1 } }); await juca('Pra sempre é muito tempo, né? Digamos que até a saudade apertar. Ou o dinheiro acabar.', 'feliz'); }
  const c2 = await juca('Agora, as continhas. Tem o aluguel atrasado: R$ 1.500 até o dia 15. E o Seu Ronaldo, do desmanche da esquina, vive querendo comprar o terreno.', 'pensando',
    [{ id: 'comigo', label: 'Deixa comigo.' }, { id: 'furada', label: 'Isso é furada, tio.' }, { id: 'ronaldo', label: 'Quem é esse Seu Ronaldo?' }]);
  if (c2 === 'comigo') { game.historia({ marcadores: { fama: 1 }, rel: { juca: 1 } }); await juca('É isso! Eu sabia que podia contar com você.', 'feliz'); }
  else if (c2 === 'furada') { game.historia({ flags: { pessimista: true } }); await juca('Toda oficina é furada no começo. Depois vira buraco. Brincadeira… acho.', 'envergonhado'); }
  else { game.historia({ flags: { perguntouRonaldo: true } }); await juca('Um homem de negócios. Sorri bastante. Empresta fácil, cobra difícil. Tira suas conclusões.', 'desconfiado'); }
  await juca('Toma a chave. Cuida dela, que ela cuida de você.', 'feliz');
  await espera(400); garage.setCustomer(null); // ele sai junto com a conversa (sem andar)
  const ps = game.state.story.flags.perguntouRonaldo ? ' Embaixo, com outra caneta: "Sobre o Ronaldo: escuta mais do que fala."' : '';
  await me(`Em cima da bancada ficou um bilhete: "Cuida bem da oficina. E não confia em todo mundo que sorri demais. — Juca".${ps}`, null, 'pensando');
  game.historia({ flags: { introVista: true } }); game.save();
}

async function start() {
  for (;;) {
    const choice = await ui.showMainMenu();
    if (choice === 'config') { await ui.showSettings(); continue; }
    if (choice === 'novo') {
      const settings = game.state.settings;
      game = createGame(null); game.state.settings = settings; ui.setGame?.(game); syncState(); localStorage.removeItem(INICIO_DIA); // jogo novo: esquece a foto do dia do jogo antigo
      await ui.showIntro(); // tela preta contando como você foi parar na oficina
      const look = await ui.showEscolha(); // 3 netas e 3 netos do Tio Juca
      game.setPlayer(look); game.save();
      await abertura();
    }
    break;
  }
  audio.music.play();
  bus.emit('music', { action: 'play' });
  for (;;) await playDay();
}
start();
