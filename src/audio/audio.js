// Som do Gambiarra Motors: sambinha original no rádio da oficina + efeitos, tudo Web Audio.
// Contrato: createAudio(bus) → { unlock(), music:{ play(i?), pause(), next(), setVolume(v) }, sfx(name), tracks }
import { makeRng } from '../core/rng.js';
import { makeNoise } from './synth.js';
// música: lo-fi brasileiro (o samba antigo continua em songs.js/music.js, sem uso)
import { LOFI_SONGS as SONGS, compileLofi as compileSong, createLofiBand as createBand } from './lofi.js';
import { createSfx } from './sfx.js';

const LOOKAHEAD = 0.15, TICK_MS = 25, LOOPS_PER_TRACK = 2;

export function createAudio(bus) {
  let ctx = null, nodes = null, band = null, playSfx = null;
  const st = { music: true, volMusic: 0.7, volSfx: 0.8, radio: false };
  let wanted = false, playing = false, idx = 0, comp = null, timer = null, nextT = 0, bar = 0, step = 0, loops = 0;
  const compiled = [];
  const rng = makeRng(99);
  const stats = { ticks: 0, maxMs: 0, totalMs: 0, late: 0 };

  function build() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC({ latencyHint: 'playback' });
    const noise = makeNoise(ctx, 2.5);
    const comp_ = ctx.createDynamicsCompressor();
    comp_.threshold.value = -16; comp_.knee.value = 10; comp_.ratio.value = 4; comp_.attack.value = 0.005; comp_.release.value = 0.2;
    comp_.connect(ctx.destination);
    const g = (v, to) => { const n = ctx.createGain(); n.gain.value = v; if (to) n.connect(to); return n; };
    const musicVol = g(st.volMusic * st.volMusic, comp_), fade = g(0, musicVol), musicOut = g(1, fade);
    const musicIn = g(1), dry = g(st.radio ? 1 : 0, musicOut), radioG = g(st.radio ? 0 : 1.6, musicOut);
    musicIn.connect(dry);
    // rádio de pilha: mono, passa-banda de alto-falante pequeno, leve saturação
    const f = (type, fr, q, gain) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = fr; b.Q.value = q; if (gain) b.gain.value = gain; return b; };
    const hp = f('highpass', 420, 0.8), pk = f('peaking', 1700, 1, 6), lp = f('lowpass', 3100, 1);
    hp.channelCount = 1; hp.channelCountMode = 'explicit';
    const sh = ctx.createWaveShaper(), curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const x = i / 127.5 - 1; curve[i] = Math.tanh(1.8 * x) / Math.tanh(1.8); }
    sh.curve = curve;
    musicIn.connect(hp); hp.connect(pk).connect(lp).connect(sh).connect(radioG);
    const hiss = ctx.createBufferSource(); hiss.buffer = noise; hiss.loop = true;
    const hissG = g(st.radio ? 0 : 0.018, fade), hissF = f('bandpass', 4500, 0.6);
    hiss.connect(hissF).connect(hissG); hiss.start();
    const sfxVol = g(st.volSfx * st.volSfx, comp_);
    nodes = { noise, musicVol, fade, dry, radioG, hissG, sfxVol, musicIn };
    band = createBand(ctx, musicIn, noise);
    playSfx = createSfx(ctx, sfxVol, noise);
    return true;
  }

  const ramp = (p, v, tc = 0.08) => { if (ctx) { p.cancelScheduledValues(ctx.currentTime); p.setTargetAtTime(v, ctx.currentTime, tc); } };
  function applySettings() {
    if (!nodes) return;
    ramp(nodes.musicVol.gain, st.volMusic * st.volMusic); ramp(nodes.sfxVol.gain, st.volSfx * st.volSfx);
    ramp(nodes.dry.gain, st.radio ? 1 : 0, 0.15); ramp(nodes.radioG.gain, st.radio ? 0 : 1.6, 0.15); ramp(nodes.hissG.gain, st.radio ? 0 : 0.018, 0.15);
  }

  function getComp(i) { return compiled[i] || (compiled[i] = compileSong(SONGS[i])); }

  function tick() {
    const t0 = performance.now();
    const ahead = document.hidden ? 1.5 : LOOKAHEAD; // aba em segundo plano: setInterval fica lento
    let sd = 60 / comp.song.bpm / 4;
    if (nextT < ctx.currentTime - 0.05) { stats.late++; nextT = ctx.currentTime + 0.05; }
    while (nextT < ctx.currentTime + ahead) {
      band.play(comp, bar, step, nextT, sd, rng);
      if (!st.radio && rng() < 0.015) band.I.jingle(nextT + rng() * sd, 0.15); // estalinho de rádio velho
      nextT += sd;
      if (++step === 8) {
        step = 0; const nb = comp.bars[bar].next;
        if (nb <= bar) { loops++; if (loops >= LOOPS_PER_TRACK) { loops = 0; idx = (idx + 1) % SONGS.length; comp = getComp(idx); band.prepare(comp); sd = 60 / comp.song.bpm / 4; bar = 0; continue; } }
        bar = nb;
      }
    }
    const ms = performance.now() - t0; stats.ticks++; stats.totalMs += ms; if (ms > stats.maxMs) stats.maxMs = ms;
  }

  function start() {
    if (playing || !ctx || !wanted || !st.music) return;
    if (ctx.state !== 'running') return; // espera o unlock
    comp = getComp(idx); band.prepare(comp);
    bar = 0; step = 0; loops = 0; nextT = ctx.currentTime + 0.1;
    playing = true; ramp(nodes.fade.gain, 1, 0.05);
    timer = setInterval(tick, TICK_MS); tick();
  }
  function stop() {
    if (!playing) return;
    playing = false; clearInterval(timer); timer = null;
    ramp(nodes.fade.gain, 0, 0.06);
  }
  function tuneNoise() { // chiadinho de "trocar de estação"
    if (!ctx || st.radio) return;
    const t = ctx.currentTime, b = ctx.createBiquadFilter(), gg = ctx.createGain(), s = ctx.createBufferSource();
    b.type = 'bandpass'; b.Q.value = 4; b.frequency.setValueAtTime(600, t); b.frequency.exponentialRampToValueAtTime(3500, t + 0.35);
    gg.gain.setValueAtTime(0.12, t); gg.gain.linearRampToValueAtTime(0, t + 0.4);
    s.buffer = nodes.noise; s.connect(b).connect(gg).connect(nodes.sfxVol); s.start(t, 0, 0.4);
  }

  const music = {
    play(i) {
      if (typeof i === 'number' && i !== idx) { idx = ((i % SONGS.length) + SONGS.length) % SONGS.length; if (playing) { stop(); setTimeout(start, 250); } }
      wanted = true; start();
    },
    pause() { wanted = false; stop(); },
    next() {
      idx = (idx + 1) % SONGS.length; wanted = true;
      if (playing) { stop(); tuneNoise(); setTimeout(start, 400); } else start();
    },
    setVolume(v) { st.volMusic = Math.max(0, Math.min(1, +v || 0)); applySettings(); },
    get index() { return idx; },
    get playing() { return playing; },
  };

  function unlock() {
    if (!ctx && !build()) return;
    if (ctx.state !== 'running') {
      const r = ctx.resume(); if (r && r.then) r.then(start, () => {}); else start();
    } else start();
  }

  function sfx(name) {
    if (!ctx) unlock(); // dentro de um gesto já libera
    if (!ctx || ctx.state !== 'running') return;
    playSfx(name, ctx.currentTime + 0.01);
  }

  function setRadio(on) { st.radio = !!on; applySettings(); }

  bus?.on('sfx', (d) => d && sfx(d.name));
  bus?.on('music', (d) => {
    if (!d) return;
    if (typeof d.volume === 'number') music.setVolume(d.volume);
    if (d.action === 'play') music.play(); else if (d.action === 'pause') music.pause(); else if (d.action === 'next') music.next();
  });
  bus?.on('state:changed', (d) => {
    const s = d?.state; if (!s) return;
    const se = s.settings || {};
    if (typeof se.volMusic === 'number') st.volMusic = se.volMusic;
    if (typeof se.volSfx === 'number') st.volSfx = se.volSfx;
    if (typeof se.music === 'boolean' && se.music !== st.music) { st.music = se.music; if (!st.music) stop(); else start(); }
    st.radio = !!s.upgrades?.radio;
    applySettings();
  });
  bus?.on('upgrade:bought', (d) => { if (d?.upgrades) setRadio(d.upgrades.radio); });

  return { unlock, music, sfx, tracks: SONGS.map((s) => ({ name: s.name })), setRadio, stats };
}
