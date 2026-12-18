// Efeitos sonoros sintetizados (curtos, sem arquivos de áudio).
import { perc, noiseSrc, ksNote } from './synth.js';

export function createSfx(ctx, out, noise) {
  const env = (t, peak, a, d, dest = out) => { const g = ctx.createGain(); perc(g.gain, t, peak, a, d); g.connect(dest); return g; };
  const osc = (type, f, t, dur) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dur + 0.02); return o; };
  const filt = (type, f, q = 1) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
  const nz = (t, dur, f, q, type = 'bandpass', rate = 1) => { const b = filt(type, f, q); noiseSrc(ctx, noise, t, dur, rate).connect(b); return b; };
  const plucks = new Map();
  const pluck = (m) => { if (!plucks.has(m)) plucks.set(m, ksNote(ctx, m, 0.9, { bright: 0.85, decay: 0.995 })); return plucks.get(m); };
  // ruído com "trepidação" (AM por onda quadrada): ar comprimido, porta, partida
  const rattle = (t, dur, f, q, rate1, rate2, peak) => {
    const b = nz(t, dur, f, q), g = ctx.createGain(), am = ctx.createGain(), lfo = osc('square', rate1, t, dur);
    lfo.frequency.linearRampToValueAtTime(rate2, t + dur);
    g.gain.value = 0.5; am.gain.value = 0.5; lfo.connect(am).connect(g.gain);
    const e = ctx.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(peak, t + 0.03);
    e.gain.setValueAtTime(peak, t + dur - 0.08); e.gain.linearRampToValueAtTime(0.0001, t + dur);
    b.connect(g).connect(e).connect(out);
    return e;
  };
  const engine = (t, dur, f0, f1, f2, peak) => { // ronco: dente-de-serra grave filtrado, rotação sobe e assenta
    const o = osc('sawtooth', f0, t, dur), lp = filt('lowpass', 380, 2), g = ctx.createGain();
    o.frequency.linearRampToValueAtTime(f1, t + dur * 0.35); o.frequency.exponentialRampToValueAtTime(f2, t + dur * 0.8);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + 0.08);
    g.gain.setValueAtTime(peak, t + dur * 0.75); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp).connect(g).connect(out);
  };
  const starter = (t, dur) => rattle(t, dur, 900, 0.8, 11, 13, 0.5); // motor de arranque "rã-rã-rã"
  const pop = (t, v) => { nz(t, 0.12, 300, 0.6, 'lowpass').connect(env(t, v, 0.002, 0.1)); };

  const S = {
    tecla(t) { // tec de máquina de escrever: estalo agudo curtinho + batidinha grave, cada um um pouco diferente
      const f = 2200 + Math.random() * 900;
      nz(t, 0.018, f, 2.5).connect(env(t, 0.22, 0.0008, 0.016));
      osc('triangle', 150 + Math.random() * 40, t, 0.03).connect(env(t, 0.1, 0.001, 0.028)); },
    clique(t) { osc('sine', 1900, t, 0.03).connect(env(t, 0.25, 0.001, 0.025)); nz(t, 0.02, 4000, 1).connect(env(t, 0.3, 0.001, 0.012)); },
    catraca(t) {
      for (let i = 0; i < 7; i++) {
        const ti = t + i * 0.042 - i * i * 0.0012;
        nz(ti, 0.03, 3600, 3).connect(env(ti, 0.9, 0.001, 0.018));
        osc('square', 2300, ti, 0.02).connect(env(ti, 0.06, 0.001, 0.012));
      }
    },
    parafuso(t) {
      for (let i = 0; i < 5; i++) { const ti = t + i * 0.055; nz(ti, 0.03, 5200 + i * 300, 4).connect(env(ti, 0.5, 0.001, 0.02)); }
      const o = osc('triangle', 1400, t + 0.3, 0.12); o.frequency.exponentialRampToValueAtTime(2100, t + 0.36); o.connect(env(t + 0.3, 0.18, 0.002, 0.1));
      nz(t + 0.32, 0.04, 1500, 2).connect(env(t + 0.32, 0.5, 0.001, 0.03));
    },
    ar(t) { // parafusadeira pneumática: "brrrt... brrrrt" + chiado do ar
      rattle(t, 0.35, 2600, 0.9, 38, 32, 0.6); rattle(t + 0.45, 0.45, 2500, 0.9, 34, 28, 0.7);
      nz(t + 0.9, 0.35, 6000, 0.5, 'highpass').connect(env(t + 0.9, 0.18, 0.01, 0.3));
      const o = osc('sawtooth', 95, t, 0.9), lp = filt('lowpass', 260); o.connect(lp).connect(env(t, 0.12, 0.02, 0.85));
    },
    porta(t) { // porta de enrolar de aço subindo: chacoalho metálico acelerando + rangido + batida no fim
      rattle(t, 1.6, 950, 1.5, 12, 19, 0.55);
      nz(t, 1.6, 220, 0.7, 'lowpass').connect(env(t, 0.35, 0.2, 1.4));
      for (const dt of [0.35, 0.9]) { const o = osc('triangle', 1150, t + dt, 0.25); o.frequency.linearRampToValueAtTime(1320, t + dt + 0.2); o.connect(env(t + dt, 0.04, 0.05, 0.2)); }
      nz(t + 1.6, 0.25, 400, 0.8, 'lowpass').connect(env(t + 1.6, 0.9, 0.002, 0.2));
      osc('triangle', 180, t + 1.6, 0.4).connect(env(t + 1.6, 0.25, 0.002, 0.35));
    },
    motor_bom(t) { starter(t, 0.55); pop(t + 0.55, 0.6); engine(t + 0.55, 1.6, 30, 75, 38, 0.5); },
    motor_ruim(t) { // arranque, tosse, falha... e um pipoco
      starter(t, 0.7); pop(t + 0.72, 0.4); engine(t + 0.72, 0.35, 28, 40, 22, 0.3);
      starter(t + 1.15, 0.6); pop(t + 1.5, 0.35); pop(t + 1.62, 0.25); engine(t + 1.75, 0.4, 30, 44, 20, 0.25); pop(t + 2.1, 0.9);
    },
    caixa(t) { // tecla, gaveta, "plim" e moedas
      nz(t, 0.04, 700, 1, 'lowpass').connect(env(t, 0.7, 0.001, 0.03));
      nz(t + 0.06, 0.25, 1800, 2).connect(env(t + 0.06, 0.3, 0.08, 0.15));
      for (const [f, v] of [[2637, 0.3], [4120, 0.12], [5600, 0.05]]) osc('sine', f, t + 0.12, 1).connect(env(t + 0.12, v, 0.002, 0.9));
      for (let i = 0; i < 5; i++) { const ti = t + 0.3 + i * 0.06 + Math.random() * 0.03; osc('sine', 3200 + Math.random() * 2500, ti, 0.12).connect(env(ti, 0.08, 0.001, 0.1)); }
    },
    erro(t) {
      for (const [dt, f] of [[0, 220], [0.18, 160]]) { const o = osc('square', f, t + dt, 0.17), lp = filt('lowpass', 900); o.connect(lp).connect(env(t + dt, 0.22, 0.005, 0.15)); }
    },
    sucesso(t) { // arpejo de cavaquinho: Dó Mi Sol Dó
      [72, 76, 79, 84].forEach((m, i) => {
        const s = ctx.createBufferSource(); s.buffer = pluck(m); s.connect(env(t + i * 0.07, 0.6, 0.002, 0.8)); s.start(t + i * 0.07);
      });
      osc('sine', 2093, t + 0.28, 0.5).connect(env(t + 0.28, 0.08, 0.005, 0.45));
    },
    buzina(t) { // buzina de carro: dois tons juntos (fá e lá), "bí-bííí"
      for (const [dt, dur] of [[0, 0.16], [0.24, 0.55]]) {
        const g = ctx.createGain(), bp = filt('bandpass', 1400, 0.7), lp = filt('lowpass', 3200);
        g.gain.setValueAtTime(0.0001, t + dt); g.gain.linearRampToValueAtTime(0.32, t + dt + 0.015);
        g.gain.setValueAtTime(0.32, t + dt + dur - 0.04); g.gain.linearRampToValueAtTime(0.0001, t + dt + dur);
        for (const f of [349, 440]) osc('square', f, t + dt, dur).connect(bp);
        bp.connect(lp).connect(g).connect(out);
      }
    },
    agua(t) { // bolhas subindo + fiozinho de água
      nz(t, 0.8, 1200, 0.6).connect(env(t, 0.12, 0.1, 0.65));
      for (let i = 0; i < 7; i++) {
        const ti = t + Math.random() * 0.7, f = 380 + Math.random() * 500, o = osc('sine', f, ti, 0.08);
        o.frequency.exponentialRampToValueAtTime(f * 2.6, ti + 0.06); o.connect(env(ti, 0.2, 0.002, 0.06));
      }
    },
  };
  return (name, t) => { const f = S[name]; if (f) f(t); else console.warn('[som] efeito desconhecido:', name); };
}
export const SFX_NAMES = ['catraca', 'ar', 'porta', 'motor_bom', 'motor_ruim', 'caixa', 'clique', 'erro', 'sucesso', 'parafuso', 'agua', 'buzina', 'tecla'];
