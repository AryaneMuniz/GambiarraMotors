// Fundo em vídeo que repete sem tranco: no último pedaço, o começo do vídeo entra por cima do final
// num esmaecido suave (o vídeo do Gemini não termina exatamente igual ao começo).
// Uso: const fundo = videoLoop(url); no desenho: if (!fundo.draw(ctx, w, h)) desenhaOutraCoisa(); ao sair: fundo.stop().
export function videoLoop(src, fade = 1.0) {
  const mk = () => {
    const v = document.createElement('video');
    v.src = src; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('playsinline', '');
    return v;
  };
  let ativo = mk(), outro = mk(), parado = false;
  ativo.play().catch(() => {});
  const pronto = (v) => v.readyState >= 2 && v.videoWidth > 0;
  const cobre = (ctx, v, w, h, alpha) => { // preenche a tela inteira (corta as sobras), sem distorcer
    const s = Math.max(w / v.videoWidth, h / v.videoHeight), dw = v.videoWidth * s, dh = v.videoHeight * s;
    ctx.globalAlpha = alpha; ctx.drawImage(v, (w - dw) / 2, (h - dh) / 2, dw, dh); ctx.globalAlpha = 1;
  };
  return {
    draw(ctx, w, h) {
      if (parado || !pronto(ativo)) return false;
      const d = ativo.duration || 0, t = ativo.currentTime;
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      cobre(ctx, ativo, w, h, 1);
      if (d && t > d - fade) { // emenda: o começo vai aparecendo por cima do final
        if (outro.paused) { outro.currentTime = 0; outro.play().catch(() => {}); }
        if (pronto(outro)) cobre(ctx, outro, w, h, Math.min(1, (t - (d - fade)) / fade));
      }
      if (ativo.ended || (d && t >= d - 0.03)) { // troca: o que estava entrando vira o principal
        ativo.pause(); const v = ativo; ativo = outro; outro = v; outro.currentTime = 0;
        if (ativo.paused) ativo.play().catch(() => {});
      }
      return true;
    },
    stop() { parado = true; for (const v of [ativo, outro]) { v.pause(); v.removeAttribute('src'); v.load(); } },
  };
}
