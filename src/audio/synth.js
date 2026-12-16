// Utilitários de síntese compartilhados pela música e pelos efeitos.
// Tudo é gerado no código: ruído branco reaproveitado e cordas dedilhadas (Karplus-Strong)
// renderizadas UMA vez em AudioBuffers e guardadas em cache (barato na hora de tocar).

// ---------- notas e acordes ----------
const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
export const pcOf = (name) => PC[name];

const QUAL = {
  '': [0, 4, 7], '6': [0, 4, 7, 9], maj7: [0, 4, 7, 11], '7': [0, 4, 7, 10], '7b9': [0, 4, 10, 13], '9': [0, 4, 10, 14],
  m: [0, 3, 7], m6: [0, 3, 7, 9], m7: [0, 3, 7, 10], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9],
};
export const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 11] /* menor harmônica */ };

// "Dm7" → { name, root:pc, tones:[pc...], intervals }
export function parseChord(name) {
  const m = /^([A-G][b#]?)(.*)$/.exec(name);
  if (!m || !(m[2] in QUAL)) throw new Error('acorde desconhecido: ' + name);
  const root = PC[m[1]], iv = QUAL[m[2]];
  return { name, root, intervals: iv, tones: iv.map((i) => (root + i) % 12) };
}

// Notas (MIDI) entre lo e hi cujas classes estão em pcs.
export function notesIn(pcs, lo, hi) {
  const out = [];
  for (let n = lo; n <= hi; n++) if (pcs.includes(((n % 12) + 12) % 12)) out.push(n);
  return out;
}

// ---------- ruído ----------
export function makeNoise(ctx, seconds = 1.5) {
  const len = Math.floor(ctx.sampleRate * seconds), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
  let s = 1234567;
  for (let i = 0; i < len; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 1073741823.5) - 1; }
  return b;
}

// ---------- Karplus-Strong ----------
// Renderiza uma corda dedilhada em Float32Array. bright 0..1 (timbre do ataque), decay = fator de perda.
export function ksString(sr, freq, seconds, { bright = 0.6, decay = 0.996, seed = 1 } = {}) {
  const len = Math.floor(sr * seconds), out = new Float32Array(len);
  const L = sr / freq - 0.5; // o filtro de média soma meio sample de atraso
  let N = Math.floor(L), frac = L - N;
  if (frac < 0.1) { N -= 1; frac += 1; }
  const C = (1 - frac) / (1 + frac); // passa-tudo de atraso fracionário (afinação certinha)
  const buf = new Float32Array(N);
  let s = seed * 9301 + 49297;
  for (let i = 0; i < N; i++) { s = (s * 16807) % 2147483647; buf[i] = (s / 1073741823.5) - 1; }
  // escurece o "palhetada" inicial conforme bright (algumas passadas de média)
  const passes = Math.round((1 - bright) * 4);
  for (let p = 0; p < passes; p++) for (let i = 0; i < N; i++) buf[i] = 0.5 * (buf[i] + buf[(i + 1) % N]);
  let mean = 0; for (let i = 0; i < N; i++) mean += buf[i]; mean /= N;
  for (let i = 0; i < N; i++) buf[i] -= mean;
  let idx = 0, x1 = 0, y1 = 0;
  for (let n = 0; n < len; n++) {
    const a = buf[idx], b = buf[idx + 1 === N ? 0 : idx + 1];
    out[n] = a;
    const x = decay * 0.5 * (a + b);
    const y = C * x + x1 - C * y1; x1 = x; y1 = y;
    buf[idx] = y;
    idx = idx + 1 === N ? 0 : idx + 1;
  }
  return out;
}

// Acorde "rasgado": cada corda entra alguns ms depois da outra (para baixo ou para cima).
export function ksStrum(ctx, midis, dir, seconds, opts) {
  const sr = ctx.sampleRate, len = Math.floor(sr * seconds);
  const b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0);
  const order = dir === 'u' ? [...midis].reverse() : midis;
  const gap = Math.floor(sr * 0.009);
  order.forEach((m, k) => {
    const s = ksString(sr, mtof(m), seconds, { ...opts, seed: m * 7 + k });
    const off = k * gap, amp = 0.28 * (dir === 'u' ? 1 - k * 0.12 : 0.8 + k * 0.07);
    for (let i = 0; i + off < len; i++) d[i + off] += s[i] * amp;
  });
  return b;
}

export function ksNote(ctx, midi, seconds, opts) {
  const sr = ctx.sampleRate, b = ctx.createBuffer(1, Math.floor(sr * seconds), sr);
  b.getChannelData(0).set(ksString(sr, mtof(midi), seconds, { ...opts, seed: midi }));
  return b;
}

// ---------- envelopes ----------
// Ataque linear rápido + queda exponencial; deixa o parâmetro em ~0 ao final.
export function perc(param, t, peak, attack, decay) {
  param.cancelScheduledValues(t);
  param.setValueAtTime(0.0001, t);
  param.linearRampToValueAtTime(peak, t + attack);
  param.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

// Fonte de ruído (do buffer compartilhado) começando num ponto aleatório.
export function noiseSrc(ctx, noise, t, dur, rate = 1) {
  const s = ctx.createBufferSource();
  s.buffer = noise; s.playbackRate.value = rate;
  const need = dur * rate + 0.01;
  if (need >= noise.duration - 0.05) { s.loop = true; s.start(t, Math.random() * noise.duration); s.stop(t + dur + 0.01); return s; }
  s.start(t, Math.random() * (noise.duration - need), need);
  return s;
}
