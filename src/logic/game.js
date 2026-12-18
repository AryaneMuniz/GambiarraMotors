// Lógica do jogo: estado, economia, clientes, progressão, save. Dono: lógica.
// Contrato em docs/ARCHITECTURE.md. Roda no navegador e no Node (testes).
import { bus } from '../core/bus.js';
import { makeRng } from '../core/rng.js';
import { FAULTS, FAULT_BY_ID } from '../data/faults.js';
import { PARTS, PART_BY_ID } from '../data/parts.js';
import { UPGRADES, UPGRADE_BY_ID, PHASES } from '../data/upgrades.js';
import { SPECIALS, SPECIAL_BY_ID } from '../data/specials.js';
import { fameTitle } from '../data/fame.js';
import { PIECE_BY_ID, SLOT_BY_ID, GUARDADO, fits, SIGN_COLOR_BY_ID, GRAFITE_WORDS, GRAFITE_CORES } from '../data/decor.js';
import { BRECHO_BY_KEY, brechoKey, brechoItem, brechoWorn } from '../data/brecho.js';
import { PERSONAS, PERSONA_BY_ID, EASTER_EGGS } from '../data/personas.js';
import { BOLSOS, BOLSO_ODDS, CARROS_CAROS, TRAMBIQUE_ODDS, TRAMBIQUE_TELL, CALOTE, ADIANTADO } from '../data/bolso.js';
import { CARS, CAR_COLORS, RARE_COLORS, MODEL_COLORS, makePlate } from '../data/cars.js';
import { ARCHETYPES, ARCHETYPE_BY_ID, rollCustomerLook } from '../data/archetypes.js';
import { DIALOGUES, SHOP_LINES } from '../data/dialogues.js';
import { EVENTOS_ATO1, DIVIDA } from '../data/ato1.js';
import { OFICIO_BY_ID, TIMES, TIME_BY_ID, RADIOS, fichaValida } from '../data/ficha.js';

export const SAVE_KEY = 'gambiarra-motors-v1';

// ---------- Balanço (números ajustados pela simulação em tests/economy.test.mjs) ----------
export const BALANCE = {
  startMoney: 150,
  startRep: 1,
  startInventory: { oleo: 2, filtro: 1, vela: 4, remendo: 2, lampada: 2, filtro_ar: 1, fusivel: 3 },
  tiers: { barato: 0.8, justo: 1.0, caro: 1.35 },
  partMarkup: 1.2,              // peça é cobrada com 20% de margem
  diffStep: 0.3,                // cada nível de dificuldade acima de 1 = +30% na mão de obra
  stockLimit: 6, stockLimitBig: 15,
  rent: 70, rentStep: 5, rentEvery: 7,      // aluguel sobe R$ 5 a cada 7 dias
  power: 18, powerStep: 2, powerEvery: 10,
  powerByUpgrade: { geladeira: 4, compressor: 3, elevador: 3, ventilador: 1, radio: 1, luz: 1 },
  fiadoChance: 0.2,
  rep: { wrong: -0.05, ruim: -0.45, ok: 0.05, bom: 0.1, otimo: 0.15 },
  repGain: { A: 0.45, B: 0.3 },  // fama (calibrado: caprichoso ★2 dia 12, ★3 dia 25, ★4 dia 50): ganho = base * A * e^(-B * estrelas) -> cada estrela custa mais que a anterior
  repLossFame: 0.15,              // perda cresce 15% por estrela (o povo cobra mais de quem é famoso)
};

const DEFAULT_PLAYER = { name: 'Mecânico', body: 'cara', skin: 2, hair: 'curto', hairColor: '#2a1810', outfit: '#009c3b', hat: null };
const DEFAULT_SETTINGS = { music: true, volMusic: 0.7, volSfx: 0.8, gfx: null, tutorial: true, textSpeed: 'normal', diffMode: 'normal', shake: true, turnMode: 'ambos', holdLeft: false, bigText: false };
const DEFAULT_STATS = { customers: 0, served: 0, refused: 0, wrongDiag: 0, repairs: 0, earned: 0, tips: 0, spentParts: 0, spentUpgrades: 0, bestDay: 0 };

export function defaultState() {
  return {
    version: 1, day: 0, money: BALANCE.startMoney, reputation: BALANCE.startRep,
    player: { ...DEFAULT_PLAYER }, upgrades: {}, wardrobe: {}, trajes: [null, null, null], currentJob: null, story: novaHistoria(), decor: { cores: {} }, inventory: { ...BALANCE.startInventory },
    specials: {}, jobsToday: 0, clientsToday: 0, dayIncome: 0, dayParts: 0,
    stats: { ...DEFAULT_STATS }, settings: { ...DEFAULT_SETTINGS },
  };
}

// Completa/conserta um save antigo ou incompleto.
// Traje guardado no provador: só a roupa (corpo, pele e cabelo continuam os do personagem).
export const TRAJE_KEYS = ['roupa', 'outfit', 'shirt', 'estampa', 'printColor', 'calca', 'pants', 'tenis', 'hat', 'hatColor', 'acess'];
export function cleanTraje(t) {
  if (!t || typeof t !== 'object') return null;
  const o = {}; for (const k of TRAJE_KEYS) if (t[k] !== undefined) o[k] = k === 'acess' ? (Array.isArray(t[k]) ? t[k].filter((x) => typeof x === 'string') : []) : t[k];
  return Object.keys(o).length ? o : null;
}

// História: marcadores escondidos (bairro, grana, fama, jeitinho), relação com cada personagem e marcas do que já aconteceu.
// divida: o aluguel atrasado do Ato 1 (credor muda pro Ronaldo no dia 10). eventos: ids dos eventos da história que já passaram.
export function novaHistoria() { return { marcadores: { bairro: 0, grana: 0, fama: 0, jeitinho: 0 }, rel: {}, flags: {}, eventos: {}, divida: { valor: DIVIDA.valor, prazo: DIVIDA.prazo, credor: 'senhorio', status: 'aberta' } }; }
const STATUS_DIVIDA = ['aberta', 'paga', 'parcelada', 'perdoada', 'antiga'];

export function migrateState(saved) {
  const base = defaultState();
  if (!saved || typeof saved !== 'object') return base;
  const s = { ...base, ...saved, version: 1 };
  const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  s.day = Math.max(0, Math.floor(num(s.day, 0)));
  s.money = num(s.money, base.money);
  s.reputation = clamp(num(s.reputation, base.reputation), 0, 5);
  s.player = { ...DEFAULT_PLAYER, ...(saved.player || {}) };
  if (s.player.ficha) s.player.ficha = fichaValida(s.player.ficha);
  if (typeof s.player.sprite === 'string') s.player.sprite = s.player.sprite.replace(/_jogo\.webp$/, '_jogo.png'); // corpo inteiro: versão na grade de pixel do desenho (nítida no tamanho da cena)
  s.settings = { ...DEFAULT_SETTINGS, ...(saved.settings || {}) };
  s.stats = { ...DEFAULT_STATS, ...(saved.stats || {}) };
  s.upgrades = {};
  for (const [k, v] of Object.entries(saved.upgrades || {})) if (v && UPGRADE_BY_ID[k]) s.upgrades[k] = true;
  if (saved.upgrades?.plantas) for (const k of ['comigo', 'espada', 'samambaia']) s.upgrades[k] = true; // save antigo: "Plantinhas" virou 3 itens
  s.wardrobe = {}; // roupas compradas no Brechó da Esquina
  for (const [k, v] of Object.entries(saved.wardrobe || {})) if (v && BRECHO_BY_KEY[k]) s.wardrobe[k] = true;
  for (const k of brechoWorn(s.player)) s.wardrobe[k] = true; // o que já veste continua seu
  s.trajes = [0, 1, 2].map((i) => cleanTraje(saved.trajes?.[i]));
  const cj = saved.currentJob; // cliente que estava sendo atendido quando a página fechou
  s.currentJob = cj && typeof cj === 'object' && cj.stage !== 'done' && Array.isArray(cj.faults) && cj.faults.every((f) => FAULT_BY_ID[f]) && cj.customer?.look && cj.car?.model ? cj : null; // 3 trajes guardados no provador
  { const h = novaHistoria(), o = saved.story || {}; // história: guarda o que já veio, sem aceitar lixo
    for (const k of Object.keys(h.marcadores)) if (typeof o.marcadores?.[k] === 'number') h.marcadores[k] = o.marcadores[k];
    for (const [k, v] of Object.entries(o.rel || {})) if (typeof v === 'number') h.rel[k] = v;
    for (const [k, v] of Object.entries(o.flags || {})) if (v === true) h.flags[k] = true;
    for (const [k, v] of Object.entries(o.eventos || {})) if (v === true) h.eventos[k] = true;
    const d = o.divida;
    if (d && typeof d === 'object' && STATUS_DIVIDA.includes(d.status)) h.divida = { valor: Math.max(0, num(d.valor, DIVIDA.valor)), prazo: Math.max(1, Math.floor(num(d.prazo, DIVIDA.prazo))), credor: d.credor === 'ronaldo' ? 'ronaldo' : 'senhorio', status: d.status };
    else if (s.day > 1) h.divida.status = 'antiga'; // save de antes da história: não cai uma dívida do nada no meio do jogo
    s.story = h; }
  s.specials = { ...(saved.specials || {}) }; // clientes especiais que já vieram
  s.decor = {}; // onde o jogador pôs cada peça de decoração
  if (saved.decor?.filtro_barro && !saved.decor.filtro) saved.decor.filtro = saved.decor.filtro_barro; // peça renomeada
  if (saved.upgrades?.filtro_barro) s.upgrades.filtro_plastico = true; // quem já tinha o de barro passou pelo de plástico
  for (const [k, v] of Object.entries(saved.decor || {})) if (PIECE_BY_ID[k] && (v === GUARDADO || fits(PIECE_BY_ID[k], SLOT_BY_ID[v]))) s.decor[k] = v;
  if (GRAFITE_WORDS.includes(saved.decor?.grafite)) s.decor.grafite = saved.decor.grafite;
  if (GRAFITE_CORES.some((c) => c.id === saved.decor?.grafiteCor)) s.decor.grafiteCor = saved.decor.grafiteCor;
  s.decor.cores = {}; // cor de cada item, escolhida uma vez na compra
  for (const [k, v] of Object.entries(saved.decor?.cores || {})) if (UPGRADE_BY_ID[k]?.color && SIGN_COLOR_BY_ID[v]) s.decor.cores[k] = v;
  if (SIGN_COLOR_BY_ID[saved.decor?.placaCor] && !s.decor.cores.letreiro) s.decor.cores.letreiro = saved.decor.placaCor;
  s.inventory = {};
  for (const p of PARTS) s.inventory[p.id] = Math.max(0, Math.floor(num(saved.inventory?.[p.id], saved.inventory ? 0 : base.inventory[p.id] || 0)));
  for (const k of ['jobsToday', 'clientsToday', 'dayIncome', 'dayParts']) s[k] = num(s[k], 0);
  return s;
}

export function loadSaved() {
  try {
    if (typeof localStorage === 'undefined') return null;
    return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
  } catch { return null; }
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
const money = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');

// idade do tipo de cliente, pra escolher falas que combinam com ele
export const IDOSOS = new Set(['dona_cida', 'vovo_hidro']);
export const JOVENS = new Set(['influencer', 'entregador', 'funkeiro', 'patricinha', 'marombeiro', 'surfista']);
const GIRIA_JOVEM = /(^|[^\p{L}])(bora|zero bala|e aí|fala,|valeu|chorei aqui|coé|irado|mano|macumba|tipo assim|tá ligado)(?=$|[^\p{L}])/iu;
const COISA_DE_IDOSO = /dentadura|terceira idade|no meu tempo|reumatismo|bengala/i;
export function combinaIdade(arch, texto) {
  if (IDOSOS.has(arch) && GIRIA_JOVEM.test(texto)) return false;
  if (JOVENS.has(arch) && COISA_DE_IDOSO.test(texto)) return false;
  return true;
}

export function createGame(saved, opts = {}) {
  const state = migrateState(saved);
  const rng = makeRng(opts.seed ?? (Date.now() ^ Math.floor(Math.random() * 1e9)));
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const wpick = (items, w) => {
    const tot = items.reduce((s, it) => s + w(it), 0);
    let r = rng() * tot;
    for (const it of items) { r -= w(it); if (r <= 0) return it; }
    return items[items.length - 1];
  };
  const changed = () => bus.emit('state:changed', { state });
  const has = (id) => !!state.upgrades[id];
  let jobSeq = 0;

  // ---------- efeitos de melhorias ----------
  const oficio = (key) => OFICIO_BY_ID[state.player?.ficha?.oficio]?.effect?.[key] || 0; // vantagem do que o jogador fazia antes (crachá)
  const sumEffect = (key) => Object.keys(state.upgrades).reduce((s, id) => s + (UPGRADE_BY_ID[id]?.effect?.[key] || 0), oficio(key));
  // fase da loja em que a oficina está (dia E reputação)
  const phaseNow = () => PHASES.reduce((m, p) => (state.day >= p.day && state.reputation >= p.rep ? Math.max(m, p.n) : m), 1);
  const comfort = () => sumEffect('comfort');
  const acceptBonus = () => Math.min(0.12, sumEffect('accept') + comfort() * 0.008);
  const stockLimit = () => (has('estoque') ? BALANCE.stockLimitBig : BALANCE.stockLimit);
  const clientsForToday = () => {
    const r = state.reputation;
    return clamp(3 + (r >= 2 ? 1 : 0) + (r >= 3.5 ? 1 : 0) + (r >= 4.5 ? 1 : 0) + sumEffect('clients'), 3, 7) + (dobrado() ? 2 : 0); // a fama enche a porta
  };
  /** Ato 1: trabalhando dobrado do dia 13 ao 15 (mais cliente, mas na correria). */
  const dobrado = () => !!state.story?.flags?.dobrado && state.day >= 13 && state.day <= 15;

  // ---------- textos ----------
  const fem = () => state.player?.body === 'mina';
  function fill(text, job, extra = {}) {
    const f = fem();
    const cm = job?.customer?.look?.body === 'mina'; // gênero do cliente
    const map = {
      apelido: job?.car?.nickname || 'o carro', nome: state.player?.name || 'você',
      filho: f ? 'minha filha' : 'meu filho', chefe: f ? 'chefa' : 'chefe', querido: f ? 'querida' : 'querido',
      magro: f ? 'magrinha' : 'magrinho', moco: f ? 'moça' : 'moço', rapido: f ? 'rápida' : 'rápido',
      // o CLIENTE falando de si mesmo, no gênero dele (vovô não diz "obrigada", entregadora não diz "atrasado")
      obrigada: cm ? 'obrigada' : 'obrigado', atrasada: cm ? 'atrasada' : 'atrasado', nervosa: cm ? 'nervosa' : 'nervoso', sozinha: cm ? 'sozinha' : 'sozinho', velho: cm ? 'velha' : 'velho', amigo: cm ? 'amiga' : 'amigo', este: cm ? 'esta' : 'este', ...extra,
    };
    let out = String(text).replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
    out = out.replace(/([.!?]\s+)(\p{Ll})/gu, (m, p, c) => p + c.toUpperCase()); // maiúscula no começo de cada frase
    return out.charAt(0).toUpperCase() + out.slice(1);
  }
  function lines(arch, path) {
    const get = (o) => path.split('.').reduce((x, k) => (x ? x[k] : undefined), o);
    return [...(get(DIALOGUES[arch]) || []), ...combinando(arch, get(DIALOGUES.comum) || [])];
  }
  // falas que combinam com a idade do cliente (pedido da Ary): vovó não fala gíria jovem; jovem não fala de dentadura
  function combinando(arch, arr) { const ok = arr.filter((t) => combinaIdade(arch, t)); return ok.length ? ok : arr; }
  // prefere a fala do arquétipo (70%), senão mistura com as comuns
  function say(arch, path, job, extra) {
    const own = path.split('.').reduce((x, k) => (x ? x[k] : undefined), DIALOGUES[arch]) || [];
    const pool = own.length && rng() < 0.7 ? own : lines(arch, path);
    return fill(pool.length ? pick(pool) : '…', job, extra);
  }

  // ---------- geração de clientes ----------
  // ---------- progressão: o que já chega na oficina, pela reputação (e um pouquinho pelos dias) ----------
  function faultWeights() {
    const r = state.reputation, d = state.day;
    return {
      oil: 3, tire: 3, lamp: 2.4, spark: 2.4,
      airfilter: r >= 0.6 || d >= 2 ? 2 : 0,
      fuse: r >= 0.8 || d >= 3 ? 1.8 : 0,
      shock: r >= 2 || d >= 7 ? 1.4 : 0,
      alternator: has('multimetro') && (r >= 2.4 || d >= 8) ? 1.2 : 0,
      brake: r >= 1.2 || d >= 4 ? 2 : 0,
      belt: r >= 1.4 || d >= 5 ? 1.8 : 0,
      radiator: r >= 1.8 || d >= 6 ? 1.6 : 0,
      battery: has('multimetro') ? 2 : d <= 2 ? 0 : r >= 1.6 ? 0.7 : 0.3,
      head: has('torquimetro') ? 1.3 : d > 2 && r >= 2.2 ? 0.4 : 0,
    };
  }
  function unlockedFaults() { const w = faultWeights(); return FAULTS.filter((f) => (w[f.id] || 0) > 0).map((f) => f.id); }
  function rollFaults() {
    const r = state.reputation, w = faultWeights();
    const first = wpick(FAULTS, (f) => w[f.id] || 0).id;
    const out = [first];
    // quanto maior a reputação, mais chance de vir carro com 2 ou 3 defeitos de uma vez
    const p2 = state.day <= 1 ? 0 : r < 1 ? 0.1 : r < 2 ? 0.22 : r < 3 ? 0.35 : 0.45;
    const p3 = r >= 2.5 ? Math.min(0.3, (r - 2.5) * 0.15) : 0;
    const extra = rng() < p2 ? (rng() < p3 ? 2 : 1) : 0;
    for (let i = 0; i < extra; i++) {
      const pool = FAULTS.filter((f) => !out.includes(f.id) && (w[f.id] || 0) > 0);
      if (!pool.length) break;
      out.push(wpick(pool, (f) => w[f.id] || 0).id);
    }
    return out;
  }
  function rollCar(arch) {
    const r = state.reputation;
    const ok = (c) => c.minRep <= r && (!c.needs || has(c.needs));
    const rares = CARS.filter((c) => c.rare && ok(c));
    if (rares.length && rng() < 0.07) return wpick(rares, (c) => c.weight);
    const pref = arch.cars.map((m) => CARS.find((c) => c.model === m)).filter((c) => c && ok(c));
    if (pref.length && rng() < 0.8) return pick(pref);
    // fama baixa: mais carro velhinho; fama alta: mais carro caro
    const OLD = ['besouro', 'perua', 'quadradinho', 'bolinha', 'brasa', 'furgaozinho'], RICH = ['suv', 'suv-luxury', 'hatchback-sports', 'sedan'];
    return wpick(CARS.filter((c) => !c.rare && ok(c)), (c) => c.weight * (OLD.includes(c.model) ? Math.max(0.35, 1.5 - r * 0.25) : RICH.includes(c.model) ? 0.5 + r * 0.3 : 1));
  }
  function makeJob() {
    const r0 = state.reputation; // fama alta: cliente rico (minRep alto) vem mais; fama baixa: mais pechincheiro
    const arch = wpick(ARCHETYPES.filter((a) => a.minRep <= r0), (a) => a.weight * (a.minRep > 0 ? 1 + (r0 - a.minRep) * 0.35 : 1) * (a.haggle >= 0.5 ? Math.max(0.5, 1.3 - r0 * 0.15) : 1));
    const car = rollCar(arch);
    const faults = rollFaults();
    const look = rollCustomerLook(rng, arch);
    const r = state.reputation;
    const difficulty = clamp(1 + Math.floor(rng() * (1 + r * 0.8)) + (car.diff || 0), 1, 5);
    const job = {
      id: `d${state.day}-${++jobSeq}-${Math.floor(rng() * 1e6)}`,
      customer: { name: look.name, archetype: arch.id, look },
      car: { model: car.model, color: RARE_COLORS[car.model] || pick(MODEL_COLORS[car.model] || CAR_COLORS), plate: makePlate(rng), nickname: pick(car.nicknames) },
      complaint: '', faults, difficulty, stage: 'arrived', greeting: '',
      carState: { smoke: null, shaking: false },
      diagnosed: [], repairs: {}, wrongDiag: 0, price: null, tier: null,
    };
    job.greeting = say(arch.id, 'greeting', job);
    { let g = 2166136261; for (const ch of job.id + ':gosto') { g ^= ch.charCodeAt(0); g = Math.imul(g, 16777619) >>> 0; }
      const t = g % 100, rd = (g >>> 8) % 100; // uns 45% torcem pra algum time, uns 60% têm rádio preferido
      job.customer.time = t < 45 ? TIMES[t % TIMES.length].id : null; job.customer.radio = rd < 60 ? RADIOS[rd % RADIOS.length].id : null;
      if (arch.id === 'torcedor') { // torcedor SEMPRE tem time: camisa nas cores dele e retrato do time (sem escudo)
        const tm = TIMES.find((x) => x.id === job.customer.time) || TIMES[(g >>> 16) % TIMES.length];
        job.customer.time = tm.id; Object.assign(look, { shirt: tm.cores[0], printColor: tm.cores[1], retrato: `torcedor_${look.body}_${tm.id}` });
      } }
    { // jeito do cliente + fala suspeita de vez em quando (tirados do próprio atendimento, sem gastar sorteio)
      let hh = 2166136261; for (const c of job.id + look.name) { hh ^= c.charCodeAt(0); hh = Math.imul(hh, 16777619) >>> 0; }
      const R = makeRng(hh), tot = PERSONAS.reduce((s, p) => s + p.weight, 0); let x = R() * tot;
      const p = PERSONAS.find((q) => (x -= q.weight) < 0) || PERSONAS[0], pk = (a) => { const b = combinando(arch.id, a); return b[Math.floor(R() * b.length)]; };
      job.customer.persona = p.id;
      job.talk = { chegada: fill(pk(p.chegada), job), espera: fill(pk(p.espera), job), papo: fill(pk(p.papo), job) };
      job.egg = R() < 1 / 12 ? fill(pk(EASTER_EGGS), job) : null;
      // bolso (pelo tipo de cliente e pelo carro) e trambique (pelo jeito); a frase que entrega aparece em 70% dos trambiqueiros
      const od = BOLSO_ODDS[arch.id] || [0.35, 0.45, 0.2], rich = CARROS_CAROS.includes(car.model) ? 0.2 : 0;
      const rb = R(); job.customer.bolso = rb < od[0] - rich / 2 ? 'duro' : rb < od[0] + od[1] - rich ? 'normal' : 'cheio';
      job.customer.trambique = R() < (TRAMBIQUE_ODDS[p.id] || 0.05);
      job.tell = (job.customer.trambique ? R() < 0.7 : R() < 0.04) ? fill(pk(TRAMBIQUE_TELL), job) : null;
    }
    job.complaint = faults.map((f, i) => (i ? 'E tem mais: ' : '') + say(arch.id, `complaint.${f}`, job)).join(' ');
    for (const f of faults) {
      const cs = FAULT_BY_ID[f].carState;
      if (cs.smoke === 'white' || (cs.smoke && !job.carState.smoke)) job.carState.smoke = cs.smoke;
      if (cs.shaking) job.carState.shaking = true;
    }
    return job;
  }

  // cliente especial (ex.: Neyrio no dia 50): carro, falas e defeitos fixos
  function makeSpecialJob(sp) {
    const job = {
      id: `d${state.day}-${++jobSeq}-${sp.id}`, special: sp.id,
      customer: { name: sp.look.name, archetype: sp.archetype, look: { ...sp.look } },
      car: { model: sp.car.model, kind: sp.car.kind, color: sp.car.color, plate: makePlate(rng), nickname: sp.car.nickname },
      complaint: sp.complaint, faults: sp.faults.filter((f) => FAULT_BY_ID[f]), difficulty: 3, stage: 'arrived', greeting: sp.greeting,
      carState: { smoke: null, shaking: false },
      diagnosed: [], repairs: {}, wrongDiag: 0, price: null, tier: null,
    };
    for (const f of job.faults) { const cs = FAULT_BY_ID[f].carState; if (cs.smoke && !job.carState.smoke) job.carState.smoke = cs.smoke; if (cs.shaking) job.carState.shaking = true; }
    return job;
  }

  // ---------- preço ----------
  function priceFor(job, tier) {
    const labor = job.faults.reduce((s, f) => s + FAULT_BY_ID[f].basePrice, 0);
    const parts = job.faults.reduce((s, f) => s + FAULT_BY_ID[f].parts.reduce((a, p) => a + PART_BY_ID[p].price, 0), 0);
    const diffMult = 1 + BALANCE.diffStep * (job.difficulty - 1);
    return Math.round(labor * diffMult * BALANCE.tiers[tier] + parts * BALANCE.partMarkup);
  }
  /** Crachá x cliente: mesmo time ajuda, rival atrapalha, rádio no estilo dele ajuda um pouco. */
  function afinidade(job) {
    const f = state.player?.ficha || {}, c = job.customer || {};
    let a = 0;
    if (f.time && c.time) a += c.time === f.time ? 0.06 : TIME_BY_ID[f.time]?.rival === c.time ? -0.06 : 0;
    if (f.radio && c.radio === f.radio) a += 0.04;
    return a;
  }
  function acceptChance(job, tier) {
    const arch = ARCHETYPE_BY_ID[job.customer.archetype];
    const repAdj = (state.reputation - 1) * (tier === 'caro' ? 0.06 : tier === 'justo' ? 0.02 : 0.01);
    const pe = PERSONA_BY_ID[job.customer.persona];
    const bo = BOLSOS[job.customer.bolso]?.accept?.[tier] || 0, tr = job.customer.trambique ? 0.2 : 0; // trambiqueiro topa qualquer preço (não vai pagar mesmo)
    return clamp(arch.accept[tier] + repAdj + acceptBonus() + (pe ? pe.accept * (tier === 'barato' ? 0.3 : 1) : 0) + bo + tr + afinidade(job) - (dobrado() ? 0.05 : 0), 0.03, 0.99);
  }

  // ---------- peças ----------
  function partFor(fault, p) {
    if ((state.inventory[p] || 0) > 0) return p;
    const alt = fault.alt?.[p];
    if (alt && (state.inventory[alt] || 0) > 0) return alt;
    return null;
  }

  const game = {
    state,
    rng,
    // helpers úteis para a UI
    clientsForToday, stockLimit, comfort, priceFor, acceptChance, phaseNow,

    save() {
      try { if (typeof localStorage !== 'undefined') localStorage.setItem(SAVE_KEY, JSON.stringify(state)); return true; } catch { return false; }
    },

    startDay() {
      // recarregou a página no meio do expediente: continua o mesmo dia
      if (state.dayOpen) { changed(); return; }
      state.dayOpen = true;
      state.day++;
      state.jobsToday = 0; state.dayIncome = 0; state.dayParts = 0;
      state.clientsToday = clientsForToday();
      // progressão: avisa os serviços novos que começam a chegar hoje
      const now = unlockedFaults(), seen = state.seenFaults || (state.day <= 1 ? now : []);
      state.newFaults = state.day <= 1 ? [] : now.filter((id) => !seen.includes(id)).map((id) => FAULT_BY_ID[id].name);
      state.seenFaults = now;
      const ph = phaseNow(); state.newPhase = ph > (state.phase || 1) ? PHASES[ph - 1].name : null; state.phase = Math.max(state.phase || 1, ph); // fase nova da loja
      bus.emit('day:start', { day: state.day });
      changed();
    },

    nextJob() {
      if (state.currentJob && state.currentJob.stage !== 'done') { state.currentJob.resumed = true; return state.currentJob; } // recarregou: o mesmo cliente volta
      if (!state.clientsToday) state.clientsToday = clientsForToday();
      if (state.jobsToday >= state.clientsToday) return null;
      state.jobsToday++;
      state.stats.customers++;
      let sp = state.jobsToday === 1 && SPECIALS.find((x) => state.day >= x.day && !state.specials?.[x.id]);
      if (sp && sp.minRep && state.reputation < sp.minRep) { // fama baixa: o famoso vai em outra oficina (uma vez só)
        state.specials = { ...(state.specials || {}), [sp.id]: 'perdeu' }; state.lostSpecial = sp.lostLine || `${sp.look.name} foi em outra oficina…`; sp = null; }
      const job = sp ? makeSpecialJob(sp) : makeJob();
      state.currentJob = job;
      bus.emit('job:new', { job });
      changed();
      return job;
    },

    diagnose(job, faultId) {
      const arch = job.customer.archetype;
      if (job.diagnosed.includes(faultId)) return { correct: false, line: say(arch, 'repeatDiag', job) };
      if (job.faults.includes(faultId)) {
        job.diagnosed.push(faultId);
        if (job.faults.every((f) => job.diagnosed.includes(f))) job.stage = 'diagnosed';
        return { correct: true, line: say(arch, 'rightDiag', job) };
      }
      job.wrongDiag++;
      state.stats.wrongDiag++;
      state.reputation = clamp(state.reputation + BALANCE.rep.wrong, 0, 5);
      let line = say(arch, 'wrongDiag', job);
      let hint;
      if (has('scanner')) {
        const missing = job.faults.find((f) => !job.diagnosed.includes(f));
        hint = fill(SHOP_LINES.scannerHint, job, { dica: FAULT_BY_ID[missing].hint });
        line += ` (${hint})`;
      }
      changed();
      return { correct: false, line, hint };
    },

    quote(job, tier) {
      if (!BALANCE.tiers[tier]) tier = 'justo';
      const arch = ARCHETYPE_BY_ID[job.customer.archetype];
      let price = priceFor(job, tier);
      let accepts, line, haggled = false;
      if (rng() < acceptChance(job, tier)) {
        accepts = true;
        line = say(arch.id, 'price.aceita', job, { preco: money(price) });
      } else if (tier !== 'barato' && rng() < clamp(arch.haggle + (PERSONA_BY_ID[job.customer.persona]?.haggle || 0), 0, 0.95)) {
        accepts = true; haggled = true;
        price = Math.round(price * (tier === 'caro' ? 0.8 : 0.88));
        line = say(arch.id, 'price.chora', job, { preco: money(price) });
      } else {
        accepts = false;
        line = say(arch.id, 'price.recusa', job, { preco: money(price) });
      }
      job.tier = tier;
      if (accepts) { job.price = price; job.stage = 'quoted'; }
      else { job.price = 0; job.stage = 'done'; job.refused = true; state.stats.refused++; changed(); }
      return { price, accepts, line, haggled };
    },

    /** Faro do mecânico (melhora com a fama): o que dá pra ler do bolso do cliente. */
    faro(job) {
      const r = state.reputation + oficio('faro'), c = job.customer || {};
      if (job.special || !c.bolso) return { nivel: 0 };
      const teto = c.bolso === 'cheio' ? 'Topa até o preço chique' : c.bolso === 'duro' ? 'Só topa preço camarada' : 'Topa até o preço justo';
      return { nivel: r >= 3.5 ? 3 : r >= 2.5 ? 2 : r >= 1.5 ? 1 : 0, bolso: r >= 1.5 ? BOLSOS[c.bolso].name : null, teto: r >= 2.5 ? teto : null, trambique: r >= 3.5 ? !!c.trambique : null };
    },
    /** Cobrar adiantado: o honesto paga, o trambiqueiro às vezes paga e às vezes vai embora. */
    chargeUpfront(job) {
      const arch = ARCHETYPE_BY_ID[job.customer.archetype];
      if (job.customer.trambique && rng() < 0.4) { job.price = 0; job.stage = 'done'; job.refused = true; state.stats.refused++; changed(); return { ok: false, line: fill(pick(ADIANTADO.fogeTrambique), job) }; }
      const line = fill(pick(job.customer.trambique ? ADIANTADO.pagaTrambique : ADIANTADO.honesto), job);
      job.paidUpfront = true; state.money += job.price; state.dayIncome += job.price; state.stats.earned += job.price; changed();
      return { ok: true, line, arch: arch?.id };
    },

    /** Escolha da história: soma nos marcadores e nas relações e marca o que aconteceu. Ex.: historia({ marcadores: { grana: 1 }, rel: { juca: -1 }, flags: { perguntouRonaldo: true } }) */
    historia(e = {}) {
      const h = state.story || (state.story = novaHistoria());
      for (const [k, v] of Object.entries(e.marcadores || {})) h.marcadores[k] = (h.marcadores[k] || 0) + v;
      for (const [k, v] of Object.entries(e.rel || {})) h.rel[k] = (h.rel[k] || 0) + v;
      for (const k of Object.keys(e.flags || {})) h.flags[k] = true;
      changed(); return h;
    },

    /** O que a história sabe agora (pras condições das escolhas e pros textos). */
    contextoHistoria() {
      const h = state.story || novaHistoria(), d = h.divida || {};
      return { marcadores: h.marcadores, flags: h.flags, rel: h.rel, dinheiro: state.money, divida: d.valor || 0, falta: Math.max(0, (d.valor || 0) - state.money), dia: state.day };
    },
    /** Próximo evento da história pra agora ('manha' ou 'fim'); pega também o que ficou pra trás. */
    eventoPendente(momento) {
      const h = state.story; if (!h || h.divida?.status === 'antiga') return null;
      const ctx = game.contextoHistoria();
      return EVENTOS_ATO1.find((e) => e.momento === momento && e.dia <= state.day && !h.eventos?.[e.id] && (!e.se || e.se(ctx))
        && (e.id === 'cobranca' || state.day <= 15)) || null;
    },
    marcarEvento(id) { (state.story.eventos || (state.story.eventos = {}))[id] = true; changed(); },
    /** Ações dos eventos. Devolve um texto pra mostrar (ou nada). */
    atoAcao(nome) {
      const h = state.story, d = h.divida;
      if (nome === 'dividaRonaldo') { d.credor = 'ronaldo'; }
      else if (nome === 'luana20') { state.money += 20; state.dayIncome = (state.dayIncome || 0) + 20; }
      else if (nome === 'dobrar') { state.clientsToday = clientsForToday(); } // já conta os 2 a mais hoje
      else if (nome === 'receberAjuda') {
        let v = 0, de = '';
        if (h.flags.rifa && !h.flags.rifaPaga) { v = 450; de = 'O Zé passou aqui com o dinheiro da rifa'; h.flags.rifaPaga = true; }
        else if (h.flags.vaquinha && !h.flags.vaquinhaPaga) { v = Math.min(800, 300 + 100 * (h.marcadores.bairro || 0)); de = 'A Dona Cida trouxe a lata da vaquinha'; h.flags.vaquinhaPaga = true; }
        if (v) { state.money += v; changed(); return `${de}: ${money(v)}.`; }
      }
      else if (nome === 'pagar') { state.money -= d.valor; d.status = 'paga'; }
      else if (nome === 'parcelar') { d.valor = h.flags.devolveuCartao ? 2000 : 1800; d.prazo = 40; d.status = 'parcelada'; }
      else if (nome === 'perdoar') { d.status = 'perdoada'; }
      changed(); return null;
    },

    /** O cliente foi embora (recusou, desistiu): não volta mais ao recarregar. */
    dropJob() { state.currentJob = null; changed(); },

    canRepair(job, faultId) {
      const f = FAULT_BY_ID[faultId];
      if (!f) return { ok: false, reason: 'Que defeito é esse? Nunca nem vi.' };
      if (f.needs && !has(f.needs)) {
        return { ok: false, missing: 'tool', need: f.needs, reason: SHOP_LINES.missingTool[f.needs] || `Preciso de ${UPGRADE_BY_ID[f.needs].name} pra esse serviço.` };
      }
      const lacking = f.parts.filter((p) => !partFor(f, p));
      if (lacking.length) {
        const names = lacking.map((p) => PART_BY_ID[p].name.toLowerCase());
        const peca = names.length > 1 ? names.slice(0, -1).join(', ') + ' e ' + names[names.length - 1] : names[0];
        return { ok: false, missing: 'part', parts: lacking, reason: fill(SHOP_LINES.missingPart, job, { peca }) };
      }
      return { ok: true };
    },

    completeRepair(job, faultId, quality) {
      const f = FAULT_BY_ID[faultId];
      if (!f) return;
      for (const p of f.parts) {
        const use = partFor(f, p);
        if (use) state.inventory[use]--;
      }
      let q = clamp(Number(quality) || 0, 0, 1);
      if (q > 0) {
        if (has('compressor')) q += UPGRADE_BY_ID.compressor.effect.qualityBonus;
        if (has('elevador')) q += UPGRADE_BY_ID.elevador.effect.qualityBonus + (faultId === 'tire' ? UPGRADE_BY_ID.elevador.effect.tireBonus : 0);
      }
      job.repairs[faultId] = clamp(q, 0, 1);
      job.stage = 'repairing';
      state.stats.repairs++;
      changed();
    },

    finishJob(job) {
      const arch = ARCHETYPE_BY_ID[job.customer.archetype];
      const q = job.faults.reduce((s, f) => s + (job.repairs[f] ?? 0), 0) / job.faults.length;
      const price = job.price || 0;
      let paid = job.paidUpfront ? 0 : Math.round(price * (0.6 + 0.4 * q)), calote = 0;
      if (job.customer.trambique && !job.paidUpfront && paid > 0) { calote = paid - Math.round(paid * 0.5); paid -= calote; }
      let kind, repDelta;
      if (q >= 0.85) { kind = 'otimo'; repDelta = BALANCE.rep.otimo * (arch.strict > 1 ? arch.strict : 1); }
      else if (q >= 0.7) { kind = 'ok'; repDelta = BALANCE.rep.bom; }
      else if (q >= 0.45) { kind = 'ok'; repDelta = BALANCE.rep.ok; }
      else { kind = 'ruim'; repDelta = BALANCE.rep.ruim * arch.strict; }
      let tip = 0;
      if (q >= 0.85 && price > 0) {
        const c = comfort();
        if (rng() < clamp(arch.tipChance + c * 0.03 + (PERSONA_BY_ID[job.customer.persona]?.tip || 0) + (job.customer.time && job.customer.time === state.player?.ficha?.time ? 0.15 : 0), 0, 0.9)) tip = Math.max(2, Math.round(price * (0.05 + Math.min(c, 12) * 0.012) * arch.tipMult));
      }
      repDelta = repDelta > 0 ? repDelta * BALANCE.repGain.A * Math.exp(-BALANCE.repGain.B * state.reputation) : repDelta * (1 + BALANCE.repLossFame * state.reputation);
      repDelta = Math.round(repDelta * 1000) / 1000;
      const titleBefore = fameTitle(state.reputation);
      state.reputation = clamp(Math.round((state.reputation + repDelta) * 1000) / 1000, 0, 5);
      const newTitle = fameTitle(state.reputation) !== titleBefore ? { name: fameTitle(state.reputation), up: repDelta > 0 } : null;
      state.money += paid + tip;
      state.dayIncome += paid + tip;
      state.stats.served++; state.stats.earned += paid + tip; state.stats.tips += tip;
      const sp = job.special && SPECIAL_BY_ID[job.special];
      let line = sp ? sp.service[q >= 0.85 ? 'otimo' : kind] : say(arch.id, `service.${kind}`, job);
      if (calote) { tip = 0; line = fill(pick(CALOTE), job); state.stats.calotes = (state.stats.calotes || 0) + calote; }
      if (tip && !sp) line += ' ' + say(arch.id, 'tip', job);
      let gift = null;
      if (sp) { // vem uma vez só; o presente só vem se ele GOSTAR (serviço ótimo)
        state.specials = { ...(state.specials || {}), [sp.id]: true };
        if (sp.gift && q >= 0.85 && !state.upgrades[sp.gift]) { state.upgrades[sp.gift] = true; gift = { id: sp.gift, line: sp.giftLine }; bus.emit('upgrade:bought', { id: sp.gift, upgrades: state.upgrades }); }
      }
      job.stage = 'done'; state.currentJob = null;
      const result = { paid: paid + (job.paidUpfront ? job.price : 0), calote, tip, repDelta, line, quality: q, kind, gift, newTitle };
      job.result = result;
      bus.emit('job:done', { job, result });
      changed();
      return result;
    },

    endDay() {
      state.dayOpen = false; state.currentJob = null;
      const d = Math.max(1, state.day);
      const expenses = [
        { label: 'Aluguel do dia', value: BALANCE.rent + BALANCE.rentStep * Math.floor((d - 1) / BALANCE.rentEvery) },
        { label: 'Conta de luz', value: BALANCE.power + BALANCE.powerStep * Math.floor((d - 1) / BALANCE.powerEvery) +
          Object.keys(state.upgrades).reduce((s, id) => s + (BALANCE.powerByUpgrade[id] || 0), 0) },
      ];
      if (rng() < BALANCE.fiadoChance) {
        const what = pick(['Fiado do boteco (pão na chapa e café)', 'Fiado da padaria', 'Fiado da marmita da Dona Lena', 'Fiado do caldo de cana']);
        expenses.push({ label: what, value: 8 + Math.floor(rng() * 13) });
      }
      if (state.story?.flags?.kauaPago) expenses.push({ label: 'Diária do Kauã', value: 10 });
      const total = expenses.reduce((s, e) => s + e.value, 0);
      state.money -= total;
      const income = state.dayIncome;
      const summary = { day: state.day, income, expenses, net: income - total, rep: state.reputation, money: state.money,
        partsSpent: state.dayParts, clients: state.jobsToday };
      state.stats.bestDay = Math.max(state.stats.bestDay, income);
      bus.emit('day:end', { day: state.day, summary });
      changed();
      return summary;
    },

    /** Preço da peça pra você (quem vivia de bico conhece o desmanche). */
    partPrice(partId) { const p = PART_BY_ID[partId]; return p ? Math.round(p.price * (1 - oficio('pecas'))) : 0; },
    buyPart(partId, qty = 1) {
      const p = PART_BY_ID[partId];
      qty = Math.max(1, Math.floor(qty || 1));
      if (!p) return { ok: false, reason: 'Essa peça a autopeças não tem.' };
      const have = state.inventory[partId] || 0;
      if (have + qty > stockLimit()) return { ok: false, reason: `Não cabe mais na prateleira (máx. ${stockLimit()} de cada).` };
      const cost = game.partPrice(partId) * qty;
      if (state.money < cost) return { ok: false, reason: `Dinheiro curto: precisa de ${money(cost)}.` };
      state.money -= cost;
      state.inventory[partId] = have + qty;
      state.dayParts += cost; state.stats.spentParts += cost;
      changed();
      return { ok: true };
    },

    // decoração: põe a peça num espaço livre onde ela cabe (ou guarda). Quem estava lá volta pro lugar padrão.
    placeDecor(pieceId, slotId) {
      const p = PIECE_BY_ID[pieceId];
      if (!p || (p.upgrade && ![].concat(p.upgrade).some(has))) return { ok: false, reason: 'Você não tem essa peça.' };
      if (slotId !== GUARDADO && !fits(p, SLOT_BY_ID[slotId])) return { ok: false, reason: 'Não cabe nesse espaço.' };
      for (const [k, v] of Object.entries(state.decor)) if (k !== pieceId && v === slotId && slotId !== GUARDADO) delete state.decor[k];
      state.decor[pieceId] = slotId;
      changed();
      return { ok: true };
    },

    // cor de um item de decoração (placa de lata, vasos...): escolhida uma vez só, depois da compra
    setItemColor(itemId, colorId) {
      if (!UPGRADE_BY_ID[itemId]?.color) return { ok: false, reason: 'Esse item não tem cor pra escolher.' };
      if (!has(itemId)) return { ok: false, reason: 'Você não tem esse item.' };
      if (!SIGN_COLOR_BY_ID[colorId]) return { ok: false, reason: 'Essa cor não tem.' };
      state.decor.cores ||= {};
      if (state.decor.cores[itemId]) return { ok: false, reason: 'Já foi pintado.' };
      state.decor.cores[itemId] = colorId; changed(); return { ok: true };
    },
    // nome do lugar no grafite: escolhido uma vez só, depois da compra
    setGrafite(word) {
      if (!has('mural')) return { ok: false, reason: 'Precisa do grafite.' };
      if (!GRAFITE_WORDS.includes(word)) return { ok: false, reason: 'Esse lugar não tem.' };
      if (state.decor.grafite) return { ok: false, reason: 'O grafite já foi pintado.' };
      state.decor.grafite = word; changed(); return { ok: true };
    },
    setGrafiteCor(id) {
      if (!has('mural')) return { ok: false, reason: 'Precisa do grafite.' };
      if (!GRAFITE_CORES.some((c) => c.id === id)) return { ok: false, reason: 'Essa cor não tem.' };
      if (state.decor.grafiteCor) return { ok: false, reason: 'O grafite já foi pintado.' };
      state.decor.grafiteCor = id; changed(); return { ok: true };
    },
    setSignColor(colorId) { return this.setItemColor('letreiro', colorId); },

    buyUpgrade(upgradeId) {
      const u = UPGRADE_BY_ID[upgradeId];
      if (!u) return { ok: false, reason: 'Essa melhoria não existe.' };
      if (has(upgradeId)) return { ok: false, reason: 'Você já tem isso!' };
      if (u.requires && !has(u.requires)) return { ok: false, reason: `Precisa de ${UPGRADE_BY_ID[u.requires].name} antes.` };
      if ((u.phase || 1) > phaseNow()) { const ph = PHASES[(u.phase || 1) - 1]; return { ok: false, reason: `Ainda não chegou na loja: libera no dia ${ph.day} com ${ph.rep.toLocaleString('pt-BR')} estrelas.` }; }
      if (state.money < u.price) return { ok: false, reason: `Falta grana: custa ${money(u.price)}.` };
      state.money -= u.price;
      state.upgrades[upgradeId] = true;
      state.stats.spentUpgrades += u.price;
      bus.emit('upgrade:bought', { id: upgradeId, upgrades: state.upgrades });
      changed();
      return { ok: true };
    },

    ownsClothing(key, id) { return !brechoItem(key, id) || !!state.wardrobe?.[brechoKey(key, id)]; },
    buyClothing(key, id) {
      const c = brechoItem(key, id);
      if (!c) return { ok: true };
      state.wardrobe = state.wardrobe || {};
      if (state.wardrobe[brechoKey(key, id)]) return { ok: false, reason: 'Essa já é sua!' };
      if (c.phase > phaseNow()) { const ph = PHASES[c.phase - 1]; return { ok: false, reason: `Ainda não chegou no brechó: chega no dia ${ph.day} com ${ph.rep.toLocaleString('pt-BR')} estrelas.` }; }
      if (state.money < c.price) return { ok: false, reason: `Falta grana: custa ${money(c.price)}.` };
      state.money -= c.price;
      state.wardrobe[brechoKey(key, id)] = true;
      changed();
      return { ok: true };
    },

    saveTraje(i, look) {
      if (!(i >= 0 && i < 3)) return { ok: false };
      state.trajes = state.trajes || [null, null, null];
      state.trajes[i] = cleanTraje(look);
      changed();
      return { ok: true };
    },

    setPlayer(look) {
      state.player = { ...DEFAULT_PLAYER, ...(look || {}) };
      if (look?.ficha) state.player.ficha = fichaValida(look.ficha);
      if (state.day === 0 && !state.fichaAplicada) { state.reputation = clamp(state.reputation + oficio('startRep'), 0, 5); state.fichaAplicada = true; }
      changed();
    },
  };
  return game;
}
