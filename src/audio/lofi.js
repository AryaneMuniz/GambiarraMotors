// Lo-fi brasileiro (pedido da Ary): batida boom-bap arrastada, teclado tipo Rhodes com acordes de 7ª/9ª,
// violão de nylon na batida de bossa, baixo redondo, ganzá e chiado de vinil. Tudo sintetizado, faixas originais.
// Mesmo contrato do samba: compile(song) -> comp { song, bars[{next, ...}] }, band.prepare(comp), band.play(comp, bar, step, t, sd, rng).
// Cada "compasso" aqui tem 8 semicolcheias (meio 4/4); cada acorde dura 2 compassos.
import { makeRng } from '../core/rng.js';
import { mtof, perc, noiseSrc, ksStrum, ksNote } from './synth.js';

const PC = { C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const Q = { maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], 9: [0, 4, 7, 10, 14], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], '7b9': [0, 4, 7, 10, 13], m11: [0, 3, 7, 10, 17], '69': [0, 4, 7, 9, 14] };
function chord(name) { const m = /^([A-G][b#]?)(.*)$/.exec(name); return { root: PC[m[1]], iv: Q[m[2]] || Q.maj7, name }; }

export const LOFI_SONGS = [
  { name: 'Fim de Tarde na Laje', bpm: 76, seed: 5, prog: ['Dmaj9', 'Bm9', 'Em9', 'A9', 'Dmaj9', 'F#m7', 'Gmaj9', 'A7b9'] },
  { name: 'Garoa no Capô', bpm: 72, seed: 17, prog: ['Am9', 'Dm9', 'G9', 'Cmaj9', 'Fmaj9', 'Bm7', 'E7b9', 'Am9'] },
  { name: 'Chave de Fenda e Café', bpm: 80, seed: 29, prog: ['Fmaj9', 'Em7', 'Am9', 'Dm9', 'Gm9', 'C9', 'Fmaj9', 'C69'] },
];

// voicing de teclado perto do Dó central, sem a fundamental (soa "jazzy")
function voicing(c) {
  const out = c.iv.slice(1).map((i) => 55 + ((c.root + i - 55 % 12 + 120) % 12));
  return out.map((n, k) => (k && n <= out[k - 1] ? n + 12 : n)).sort((a, b) => a - b).map((n) => (n > 76 ? n - 12 : n)).sort((a, b) => a - b);
}
export function compileLofi(song) {
  const bars = [];
  const rng = makeRng(song.seed * 31);
  const pent = [0, 2, 4, 7, 9];
  song.prog.forEach((name, ci) => {
    const c = chord(name), v = voicing(c);
    for (let half = 0; half < 2; half++) {
      // melodia esparsa: 0 a 2 notas por meio-compasso, da pentatônica do acorde
      const mel = [];
      if (half === 1 || rng() < 0.55) {
        const n = rng() < 0.4 ? 1 : 2;
        for (let i = 0; i < n; i++) { const st = [0, 3, 4, 6][Math.floor(rng() * 4)]; const pc = (c.root + pent[Math.floor(rng() * 5)]) % 12; mel.push({ st, m: 72 + ((pc - 72 % 12 + 12) % 12), len: 2 + Math.floor(rng() * 3) }); }
      }
      bars.push({ c, v, half, ci, mel, fill: ci % 4 === 3 && half === 1 });
    }
  });
  bars.forEach((b, i) => { b.next = (i + 1) % bars.length; });
  return { song, bars, loopBar: 0 };
}

export function createLofiBand(ctx, dest, noise) {
  // saída quente: passa-baixa + leve "wow" no teclado
  const warm = ctx.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 3800; warm.Q.value = 0.4; warm.connect(dest);
  const ch = (gain) => { const g = ctx.createGain(); g.gain.value = gain; g.connect(warm); return g; };
  const C = { kick: ch(0.9), snare: ch(0.32), hat: ch(0.09), shaker: ch(0.1), keys: ch(0.22), gtr: ch(0.32), bass: ch(0.55), lead: ch(0.12), vinyl: ch(0.05) };
  const hp = (f, out) => { const b = ctx.createBiquadFilter(); b.type = 'highpass'; b.frequency.value = f; b.connect(out); return b; };
  const bp = (f, q, out) => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; b.connect(out); return b; };
  const F = { hat: hp(7000, C.hat), shaker: bp(5500, 1.4, C.shaker), snare: bp(1900, 0.8, C.snare), vinyl: bp(2500, 0.6, C.vinyl) };
  const wow = ctx.createOscillator(), wowG = ctx.createGain(); wow.frequency.value = 0.35; wowG.gain.value = 9; wow.connect(wowG); wow.start();
  const trem = ctx.createOscillator(), tremG = ctx.createGain(); trem.frequency.value = 4.2; tremG.gain.value = 0.25; trem.connect(tremG); trem.start();
  const keysAmp = ctx.createGain(); keysAmp.gain.value = 0.75; tremG.connect(keysAmp.gain); keysAmp.connect(C.keys);
  const env = (t, peak, a, d, out) => { const g = ctx.createGain(); perc(g.gain, t, peak, a, d); g.connect(out); return g; };
  const osc = (type, t, dur) => { const o = ctx.createOscillator(); o.type = type; o.start(t); o.stop(t + dur); return o; };
  const strums = new Map(), notes = new Map();
  const I = {
    kick(t, v) { const o = osc('sine', t, 0.45); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.12); o.connect(env(t, v, 0.003, 0.38, C.kick)); },
    snare(t, v, rim) {
      if (rim) { const o = osc('triangle', t, 0.06); o.frequency.value = 1700; o.connect(env(t, v * 0.5, 0.001, 0.035, C.snare)); return; }
      noiseSrc(ctx, noise, t, 0.25).connect(env(t, v, 0.002, 0.18, F.snare));
      const o = osc('triangle', t, 0.1); o.frequency.setValueAtTime(240, t); o.frequency.exponentialRampToValueAtTime(170, t + 0.06); o.connect(env(t, v * 0.4, 0.001, 0.08, C.snare));
    },
    hat(t, v) { noiseSrc(ctx, noise, t, 0.05).connect(env(t, v, 0.001, 0.03, F.hat)); },
    shaker(t, v) { noiseSrc(ctx, noise, t, 0.09).connect(env(t, v, 0.015, 0.05, F.shaker)); },
    keys(t, voicing, len, v) { // Rhodes: seno + harmônico, ataque suave
      for (const m of voicing) {
        const f = mtof(m), o = osc('sine', t, len + 0.6), o2 = osc('sine', t, len + 0.6);
        o.frequency.value = f; o2.frequency.value = f * 2.001; wowG.connect(o.detune);
        const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(v * 0.35, t + len); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.55);
        const g2 = ctx.createGain(); g2.gain.setValueAtTime(v * 0.25, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        o.connect(g).connect(keysAmp); o2.connect(g2).connect(keysAmp);
        o.onended = () => { try { wowG.disconnect(o.detune); } catch {} };
      }
    },
    gtr(t, voicing, dir, v) { // violão de nylon (Karplus-Strong), batida de bossa
      const k = voicing.join(',') + dir; let b = strums.get(k);
      if (!b) { b = ksStrum(ctx, voicing.map((m) => m - 12), dir, 0.6, { bright: 0.35, decay: 0.994 }); strums.set(k, b); }
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      s.connect(g).connect(C.gtr); s.start(t); s.stop(t + 0.55);
    },
    bass(t, m, len, v) {
      const o = osc('triangle', t, len + 0.1), o2 = osc('sine', t, len + 0.1); o.frequency.value = mtof(m); o2.frequency.value = mtof(m) / 2;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.setValueAtTime(v * 0.8, t + len * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.08);
      o.connect(g); o2.connect(g); g.connect(C.bass);
    },
    lead(t, m, len, v) { // assobio/flauta bem suave
      const o = osc('sine', t, len + 0.2); o.frequency.setValueAtTime(mtof(m) * 0.97, t); o.frequency.exponentialRampToValueAtTime(mtof(m), t + 0.05); wowG.connect(o.detune);
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.05); g.gain.linearRampToValueAtTime(v * 0.6, t + len * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.15);
      o.connect(g).connect(C.lead); o.onended = () => { try { wowG.disconnect(o.detune); } catch {} };
    },
    jingle(t, v) { noiseSrc(ctx, noise, t, 0.02).connect(env(t, v * 1.6, 0.0005, 0.01, F.vinyl)); }, // estalinho de vinil
  };
  const HAT = [0.7, 0.25, 0.45, 0.3, 0.6, 0.25, 0.45, 0.35];
  const BOSSA = [[0, 'd', 0.8], [3, 'u', 0.55], [6, 'd', 0.65]];
  function prepare() {}
  function play(comp, bi, step, t, sd, rng) {
    const b = comp.bars[bi];
    if (step % 2 === 1) t += sd * 0.22; // swing arrastado (MPC)
    const h = () => t + (rng() - 0.5) * 0.008;
    // vinil: chiadinho constante + estalos
    if (rng() < 0.35) I.jingle(t + rng() * sd, 0.3 + rng() * 0.5);
    // bateria boom-bap (o 2º meio-compasso tem o bumbo deslocado)
    if (step === 0 && !(b.half === 0 && b.ci === 0 && bi === 0 && false)) I.kick(h(), 0.95);
    if (b.half === 1 && step === 5) I.kick(h(), 0.7);
    if (b.half === 0 && step === 7 && rng() < 0.4) I.kick(h(), 0.45);
    if (step === 4) I.snare(h(), b.fill ? 0.75 : 0.62, false);
    if (b.fill && step >= 6) I.snare(h(), 0.3 + step * 0.03, true);
    if (!b.fill || step < 6) I.hat(h(), HAT[step] * (0.8 + rng() * 0.3));
    if (step % 2 === 0) I.shaker(h(), 0.6 + rng() * 0.3);
    // teclado: acorde no começo de cada acorde (2 meio-compassos), com repique leve
    if (b.half === 0 && step === 0) I.keys(t + 0.01, b.v, sd * 14, 0.26);
    if (b.half === 1 && step === 6 && rng() < 0.5) I.keys(t, b.v.slice(1), sd * 2, 0.12);
    // violão na bossa
    for (const [st, dir, v] of BOSSA) if (st === step) I.gtr(h(), b.v, dir, v * (b.half ? 0.85 : 1));
    // baixo: fundamental no 1, quinta ou aproximação no 6
    const root = 36 + ((b.c.root - 36 % 12 + 12) % 12);
    if (step === 0) I.bass(h(), root, sd * 5, 0.9);
    if (step === 6) I.bass(h(), b.half ? root + 7 : root + 12, sd * 2, 0.6);
    // melodia
    for (const n of b.mel) if (n.st === step) I.lead(h(), n.m, sd * n.len, 0.9);
  }
  return { prepare, play, I };
}
