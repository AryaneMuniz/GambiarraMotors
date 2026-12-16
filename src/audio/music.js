// Banda de samba sintetizada: compila as faixas (acordes, baixaria, melodia) e toca
// cada semicolcheia. Poucos nós por nota; cordas vêm de buffers Karplus-Strong em cache.
import { makeRng } from '../core/rng.js';
import { parseChord, notesIn, pcOf, SCALES, mtof, ksStrum, ksNote, perc, noiseSrc } from './synth.js';

// ---------- compilação da faixa ----------
const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h >>> 0; };

// Notas permitidas num compasso: escala da parte + notas do acorde, tirando as notas da
// escala que ficam meio tom abaixo de uma nota do acorde (ex.: Ré natural sobre B7).
function allowedPcs(key, scale, chord) {
  const k = pcOf(key), sc = SCALES[scale].map((i) => (k + i) % 12);
  const ok = sc.filter((p) => chord.tones.includes(p) || !chord.tones.includes((p + 1) % 12));
  return [...new Set([...ok, ...chord.tones])];
}

const bassRoot = (ch) => 38 + ((ch.root - 2 + 12) % 12); // registro Ré2..Dó#3
function voicingFor(ch, prev) {
  let tones = [...new Set(ch.tones)];
  if (tones.length === 3) tones = [tones[0], tones[1], tones[2], tones[0]];
  const cands = [];
  for (let r = 0; r < tones.length; r++) {
    const ord = tones.slice(r).concat(tones.slice(0, r));
    for (const base of [60, 64, 67]) {
      const v = []; let last = base - 1;
      for (const p of ord) { let n = last + 1; while (n % 12 !== p) n++; v.push(n); last = n; }
      if (v[0] >= 60 && v[3] <= 79) cands.push(v);
    }
  }
  const score = (v) => prev ? v.reduce((s, n, i) => s + Math.abs(n - prev[i]), 0) : Math.abs(v[0] + v[3] - 136);
  cands.sort((a, b) => score(a) - score(b));
  return cands[0] || tones.map((p, i) => 60 + p + (i === 3 ? 12 : 0)).sort((a, b) => a - b);
}

// Ritmos de melodia (2 compassos = 16 semicolcheias): [passo, duração]
const TPL = [
  [[0, 2], [2, 1], [3, 3], [6, 2], [9, 1], [10, 2], [12, 3]],
  [[1, 2], [3, 2], [6, 1], [7, 3], [10, 2], [12, 4]],
  [[0, 1], [1, 1], [2, 1], [3, 2], [6, 2], [8, 3], [11, 1], [12, 4]],
  [[2, 2], [4, 2], [7, 5], [14, 2]],
  [[0, 3], [3, 1], [4, 2], [6, 2], [9, 2], [11, 2], [13, 3]],
];
const TPL_BUSY = [
  [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 2], [10, 1], [11, 1], [12, 2], [14, 1], [15, 1]],
  [[0, 2], [2, 1], [3, 1], [4, 1], [5, 1], [6, 2], [8, 1], [9, 1], [10, 1], [11, 1], [12, 3], [15, 1]],
  [[1, 1], [2, 1], [3, 1], [4, 2], [6, 1], [7, 1], [8, 2], [10, 1], [11, 1], [12, 4]],
];
const CAD = [[0, 2], [3, 2], [6, 2], [8, 6]];

function genMelody(bars, song, seed) {
  const L = song.lead, nG = Math.ceil(bars.length / 2), pool = L.busy ? TPL_BUSY.concat(TPL.slice(0, 2)) : TPL;
  const r0 = makeRng(seed), plan = [];
  for (let g = 0; g < nG; g++) plan.push(g === nG - 1 ? CAD : g === 2 ? plan[0] : pool[Math.floor(r0() * pool.length)]);
  const notes = []; let prev = Math.round((L.lo + L.hi) / 2);
  for (let g = 0; g < nG; g++) {
    const rng = makeRng(seed * 13 + (g === 2 ? 0 : g) * 977); // grupo 3 repete o "desenho" do 1
    if (g === 2) prev = notes.length ? notes[0].m : prev;
    plan[g].forEach(([st, len], ni) => {
      const abs = g * 16 + st; const bar = bars[Math.floor(abs / 8)]; if (!bar) return;
      const step = abs % 8, ch = bar.chordAt[step], strong = step % 4 === 0 || len >= 3;
      const isLast = g === nG - 1 && ni === plan[g].length - 1;
      if (!strong && !isLast && rng() < 0.1) return; // respiro
      let pcs = strong ? ch.tones : allowedPcs(bar.key, bar.scale, ch);
      if (isLast) pcs = [ch.tones[0], ch.tones[1]];
      const cands = notesIn(pcs, L.lo, L.hi);
      const w = cands.map((c) => Math.exp(-Math.abs(c - prev) / (L.busy ? 2.2 : 3)) * (c === prev ? 0.35 : 1));
      let x = rng() * w.reduce((a, b) => a + b, 0), m = cands[0];
      for (let i = 0; i < cands.length; i++) { x -= w[i]; if (x <= 0) { m = cands[i]; break; } }
      notes.push({ abs, len, m, vel: strong ? 1 : 0.8 });
      prev = m;
    });
  }
  return notes;
}

function genBass(bar, next, rng, phraseEnd) {
  const c = bar.chordAt[0], c2 = bar.chordAt[4], n = next.chordAt[0], out = [];
  const add = (step, m, len, vel) => out.push({ step, m, len, vel });
  const target = bassRoot(n);
  const approach = () => (rng() < 0.5 ? target - 1 : target + 1);
  if (c2.name !== c.name) {
    add(0, bassRoot(c), 3, 1); add(4, bassRoot(c2), 2, 0.95);
    add(6, bassRoot(c2) + (c2.intervals[1] === 3 ? 3 : 4), 1, 0.7); add(7, approach(), 1, 0.75);
    return out;
  }
  const r = bassRoot(c), run = rng() < (phraseEnd ? 0.85 : 0.35);
  if (run) {
    add(0, r, 2, 1);
    if (rng() < 0.5) add(2, r + (c.intervals[1] === 3 ? 3 : 4), 2, 0.7);
    const list = [...new Set([...notesIn(allowedPcs(bar.key, bar.scale, c), 31, 60), target])].sort((a, b) => a - b);
    const i = list.indexOf(target);
    const down = i + 4 >= list.length ? false : i - 4 < 0 ? true : rng() < 0.6; // baixaria descendo é a mais típica
    const run4 = down ? [list[i + 4], list[i + 3], list[i + 2], list[i + 1]] : [list[i - 4], list[i - 3], list[i - 2], list[i - 1]];
    if (rng() < 0.35) run4[3] = down ? target + 1 : target - 1;
    run4.forEach((m, k) => add(4 + k, m, 1, k === 0 ? 0.9 : 0.75));
  } else {
    add(0, r, 3, 1);
    add(4, r - 5 >= 33 ? r - 5 : r + 7, 2, 0.95);
    if (rng() < 0.5) add(6, r, 1, 0.6);
    if (rng() < 0.5) add(7, approach(), 1, 0.7);
  }
  return out;
}

function kitFor(e, bi, nb, followedByBreak) {
  if (e.s === 'V') return { brk: 1 };
  if (e.s === 'intro') return { cav: 1, ganza: 1, vio: bi >= 1, pand: bi >= 2, tamb: bi === nb - 1 ? 'fill' : bi >= 2 ? 1 : 0, surdo: bi === nb - 1 ? 1 : 0 };
  const k = { surdo: 1, tamb: 1, pand: 1, ganza: 1, cav: 1, vio: 1, mel: e.mel || 0 };
  if (e.s === 'A' && !e.mel) k.agogo = 1;
  if (e.s === 'B') { k.surdo = 2; k.tamb = 'carreteiro'; k.agogo = bi % 2; k.cuica = bi % 4 === 1 || bi === 6; }
  if (followedByBreak && bi === nb - 1) k.tamb = 'fill';
  return k;
}

export function compileSong(song) {
  const bars = []; let loopBar = 0; const melCache = new Map();
  song.form.forEach((e, ei) => {
    if (ei === song.loopFrom) loopBar = bars.length;
    const sec = song.sections[e.s], nb = sec.bars.length;
    const nextIsBreak = song.form[ei + 1]?.s === 'V';
    const startBar = bars.length;
    sec.bars.forEach((str, bi) => {
      const chords = str.split(' ').map(parseChord);
      const chordAt = Array.from({ length: 8 }, (_, st) => chords[chords.length === 1 || st < 4 ? 0 : 1]);
      bars.push({ sec: e.s, bi, chordAt, kit: kitFor(e, bi, nb, nextIsBreak), key: sec.key || song.key, scale: sec.scale || song.scale, mel: [], bass: [] });
    });
    if (e.mel) {
      const key = e.s + e.mel, mine = bars.slice(startBar);
      if (!melCache.has(key)) melCache.set(key, genMelody(mine, song, song.seed * 101 + hash(key)));
      for (const nt of melCache.get(key)) mine[Math.floor(nt.abs / 8)]?.mel.push({ ...nt, step: nt.abs % 8 });
    }
  });
  bars.forEach((b, i) => { b.next = i + 1 < bars.length ? i + 1 : loopBar; });
  // vozes do cavaquinho com condução suave; baixaria nova em cada passada
  let prev = null;
  const rng = makeRng(song.seed * 7919);
  bars.forEach((b, i) => {
    for (let s = 0; s < 8; s++) {
      const ch = b.chordAt[s];
      if (!ch.voicing) { ch.voicing = voicingFor(ch, prev); prev = ch.voicing; }
    }
    if (b.kit.vio) b.bass = genBass(b, bars[b.next], rng, b.bi % 2 === 1);
  });
  return { song, bars, loopBar };
}

// ---------- a banda ----------
const CAV = [ // levada de partido-alto no cavaco (2 compassos): [passo, direção, intensidade, duração s, antecipa?]
  [[0, 'd', 0.55, 0.09], [2, 'u', 0.4, 0.07], [3, 'd', 0.9, 0.16], [6, 'd', 0.8, 0.13]],
  [[1, 'u', 0.5, 0.07], [2, 'd', 0.9, 0.15], [4, 'u', 0.4, 0.07], [5, 'd', 0.7, 0.11], [7, 'u', 0.85, 0.2, 1]],
];
const TELECO = [[[0, 1], [2, 0.6], [3, 0.9], [5, 0.7], [7, 0.8]], [[1, 0.6], [3, 0.9], [4, 0.6], [6, 0.9]]];
const AGOGO = [[[0, 0], [2, 1], [3, 1], [5, 0], [6, 1]], [[0, 1], [2, 0], [4, 1], [5, 0], [6, 0]]];
const PAND = [0.5, 0.2, 0.32, 0.9], GANZA = [0.85, 0.35, 0.55, 0.7];
const SWING = [0, 0.09, 0.03, 0.05]; // fração da semicolcheia (ginga sutil)

export function createBand(ctx, dest, noise) {
  const chan = (gain, pan) => {
    const g = ctx.createGain(); g.gain.value = gain;
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(dest); } else g.connect(dest);
    return g;
  };
  const ch = {
    surdo: chan(0.95, 0), tamb: chan(0.3, 0.35), pand: chan(0.5, -0.25), ganza: chan(0.16, 0.2), agogo: chan(0.16, -0.4),
    cav: chan(0.5, 0.3), vio: chan(0.8, -0.15), lead: chan(0.2, 0.05), cuica: chan(0.17, 0.45),
  };
  const filt = (type, f, q, out) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(out); return b; };
  const F = {
    surdo: filt('lowpass', 500, 0.7, ch.surdo), tamb: filt('bandpass', 3400, 1.1, ch.tamb), jingle: filt('bandpass', 7800, 0.9, ch.pand),
    slap: filt('bandpass', 1400, 1.2, ch.pand), ganza: filt('bandpass', 5200, 1.3, ch.ganza), cuica: filt('lowpass', 1700, 5, ch.cuica),
    breath: filt('bandpass', 2200, 0.8, ch.lead),
  };
  // vibrato compartilhado da melodia (um LFO só)
  const lfo = ctx.createOscillator(), vib = ctx.createGain(); lfo.frequency.value = 5.4; vib.gain.value = 14; lfo.connect(vib); lfo.start();
  const fluteWave = ctx.createPeriodicWave(new Float32Array([0, 1, 0.32, 0.11, 0.05, 0.02]), new Float32Array(6));
  const strums = new Map(), notes = new Map();

  const env = (t, peak, a, d, out) => { const g = ctx.createGain(); perc(g.gain, t, peak, a, d); g.connect(out); return g; };
  const osc = (type, t, dur) => { const o = ctx.createOscillator(); o.type = type; o.start(t); o.stop(t + dur); return o; };

  const I = {
    surdo(t, f, decay, v, beater = true) {
      const o = osc('sine', t, decay + 0.05); o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
      o.connect(env(t, v, 0.004, decay, ch.surdo));
      if (beater) noiseSrc(ctx, noise, t, 0.05).connect(env(t, v * 0.35, 0.002, 0.04, F.surdo));
    },
    tamb(t, v, muted) {
      const o = osc('triangle', t, 0.12); o.frequency.setValueAtTime(820, t); o.frequency.exponentialRampToValueAtTime(610, t + 0.03);
      o.connect(env(t, v * 0.6, 0.001, muted ? 0.025 : 0.07, ch.tamb));
      noiseSrc(ctx, noise, t, 0.04).connect(env(t, v, 0.001, 0.025, F.tamb));
    },
    jingle(t, v) { noiseSrc(ctx, noise, t, 0.12).connect(env(t, v * 0.6, 0.003, 0.08 + v * 0.05, F.jingle)); },
    grave(t, v) {
      const o = osc('sine', t, 0.2); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(92, t + 0.06);
      o.connect(env(t, v * 0.8, 0.003, 0.16, ch.pand));
    },
    slap(t, v) { noiseSrc(ctx, noise, t, 0.08).connect(env(t, v * 0.9, 0.001, 0.05, F.slap)); },
    ganza(t, v) { noiseSrc(ctx, noise, t, 0.1).connect(env(t, v, 0.012, 0.05, F.ganza)); },
    agogo(t, hi, v) {
      const f = hi ? 940 : 705, c = osc('sine', t, 0.45), m = osc('sine', t, 0.45), mg = ctx.createGain();
      c.frequency.value = f; m.frequency.value = f * 1.414;
      mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(f * 0.15, t + 0.12);
      m.connect(mg).connect(c.frequency); c.connect(env(t, v, 0.002, 0.38, ch.agogo));
    },
    cuica(t, up, v) {
      const o = osc('sawtooth', t, 0.32), f = o.frequency;
      if (up) { f.setValueAtTime(380, t); f.exponentialRampToValueAtTime(860, t + 0.11); f.exponentialRampToValueAtTime(690, t + 0.26); }
      else { f.setValueAtTime(760, t); f.exponentialRampToValueAtTime(360, t + 0.22); }
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g).connect(F.cuica);
    },
    cav(t, voicing, dir, v, len) {
      const k = voicing.join(',') + dir; let b = strums.get(k);
      if (!b) { b = ksStrum(ctx, voicing, dir, 0.5, { bright: 0.85, decay: 0.993 }); strums.set(k, b); }
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b;
      g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + len); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.05);
      s.connect(g).connect(ch.cav); s.start(t); s.stop(t + len + 0.06);
    },
    vio(t, m, v, len) {
      let b = notes.get(m);
      if (!b) { b = ksNote(ctx, m, 1.1, { bright: 0.45, decay: 0.998 }); notes.set(m, b); }
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b;
      g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + len); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.09);
      s.connect(g).connect(ch.vio); s.start(t); s.stop(t + len + 0.1);
    },
    lead(t, m, len, v, kind) {
      const f = mtof(m), o = osc('sine', t, len + 0.1);
      if (kind === 'flauta') o.setPeriodicWave(fluteWave);
      o.frequency.setValueAtTime(f * (kind === 'assobio' ? 0.93 : 0.985), t); o.frequency.exponentialRampToValueAtTime(f, t + (kind === 'assobio' ? 0.06 : 0.03));
      vib.connect(o.detune); o.onended = () => { try { vib.disconnect(o.detune); } catch {} };
      const g = ctx.createGain(), a = kind === 'assobio' ? 0.025 : 0.04;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a);
      g.gain.linearRampToValueAtTime(v * 0.72, t + Math.max(a + 0.01, len * 0.75)); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.07);
      o.connect(g).connect(ch.lead);
      if (kind === 'flauta' && v > 0.9) noiseSrc(ctx, noise, t, 0.08).connect(env(t, 0.35, 0.01, 0.06, F.breath));
    },
  };

  // Pré-renderiza as cordas de uma faixa (evita trabalho no meio do agendamento).
  function prepare(comp) {
    for (const b of comp.bars) {
      for (const c of b.chordAt) for (const d of ['d', 'u']) { const k = c.voicing.join(',') + d; if (!strums.has(k)) strums.set(k, ksStrum(ctx, c.voicing, d, 0.5, { bright: 0.85, decay: 0.993 })); }
      for (const n of b.bass) if (!notes.has(n.m)) notes.set(n.m, ksNote(ctx, n.m, 1.1, { bright: 0.45, decay: 0.998 }));
    }
  }

  // Toca a semicolcheia `step` (0..7) do compasso `bi` no tempo t.
  function play(comp, bi, step, t, sd, rng) {
    const bar = comp.bars[bi], k = bar.kit, pos = step % 4, odd = bar.bi % 2;
    t += SWING[pos] * sd * comp.song.swing;
    const h = () => t + (rng() - 0.5) * 0.006; // mão humana
    const nextBar = comp.bars[bar.next];
    if (k.brk) { // breque: todo mundo junto em 1, "e-da" e 2-e, depois silêncio
      const hits = { 0: 1, 3: 0.9, 6: 1 }, v = hits[step];
      if (v) {
        I.surdo(t, 55, 0.5, v); I.tamb(t, v, false); I.grave(t, v * 0.8); I.slap(t, v * 0.6);
        I.cav(t, bar.chordAt[step].voicing, 'd', v, 0.12); I.vio(t, bassRoot(bar.chordAt[0]), v * 0.9, 0.15);
      }
      if (step === 7) { I.tamb(t, 0.5, true); I.jingle(t, 0.7); }
      return;
    }
    if (k.surdo) {
      if (step === 0) I.surdo(h(), 68, 0.32, 0.62);
      if (step === 4) I.surdo(h(), 54, 0.75, 1);
      if (step === 7 && rng() < 0.35) I.surdo(h(), 54, 0.06, 0.3, false); // abafada
      if (k.surdo === 2 && (step === 2 || step === 6) && rng() < 0.7) I.surdo(h(), 82, 0.16, 0.38); // cortador
    }
    if (k.pand) {
      I.jingle(h(), PAND[pos] * (0.85 + rng() * 0.2));
      if (pos === 0) I.grave(h(), step === 4 ? 0.8 : 0.55);
      if (step === 6 && odd) I.slap(h(), 0.7);
    }
    if (k.ganza) I.ganza(h(), GANZA[pos] * (0.8 + rng() * 0.3));
    if (k.tamb === 'fill') { if (step >= 2) I.tamb(h(), 0.35 + step * 0.08, step % 2 === 1); }
    else if (k.tamb === 'carreteiro') I.tamb(h(), step % 3 === 0 || step === 7 ? 0.85 : 0.3, !(step % 3 === 0 || step === 7));
    else if (k.tamb) for (const [s, v] of TELECO[odd]) if (s === step) I.tamb(h(), v, v < 0.7);
    if (k.agogo) for (const [s, hi] of AGOGO[odd]) if (s === step) I.agogo(h(), hi, hi ? 0.8 : 1);
    if (k.cuica && (step === 3 || step === 6) && rng() < 0.75) I.cuica(h(), step === 3, 0.9);
    if (k.cav) {
      const soft = k.mel ? 0.75 : 1;
      for (const [s, dir, v, len, ant] of CAV[odd]) if (s === step) {
        const chord = ant ? nextBar.chordAt[0] : bar.chordAt[step];
        I.cav(h(), chord.voicing, dir, v * soft, len);
      }
    }
    if (k.vio) for (const n of bar.bass) if (n.step === step) I.vio(h(), n.m, n.vel, n.len * sd * 0.92);
    if (k.mel) for (const n of bar.mel) if (n.step === step) I.lead(t, n.m, n.len * sd * 0.95, n.vel, comp.song.lead.kind);
  }

  return { prepare, play, I, stop() { try { lfo.stop(); } catch {} } };
}
