// Fundo em vídeo que repete sem tranco: no último pedaço, o começo do vídeo entra por cima do final
// num esmaecido suave (o vídeo do Gemini não termina exatamente igual ao começo).
// Uso: const fundo = videoLoop(url); no desenho: fundo.draw(ctx, w, h); ao sair: fundo.stop().
export function videoLoop(src, fade = 1.0) {
  const mk = () => {
    const v = document.createElement('video');
    v.src = src; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('playsinline', '');
    return v;
  };
  let ativo = mk(), outro = mk(), parado = false;
  // foto do primeiro quadro (mesmo nome + -poster.jpg): aparece na hora, enquanto o vídeo ainda está chegando
  const foto = new Image(); foto.src = src.replace(/\.(mp4|webm)(\?.*)?$/, '-poster.jpg');
  const fotoPronta = () => foto.complete && foto.naturalWidth > 0;
  ativo.play().catch(() => {});
  const pronto = (v) => v.readyState >= 2 && v.videoWidth > 0;
  const cobre = (ctx, v, w, h, alpha) => { // preenche a tela inteira (corta as sobras), sem distorcer
    const vw = v.videoWidth || v.naturalWidth, vh = v.videoHeight || v.naturalHeight;
    const s = Math.max(w / vw, h / vh), dw = vw * s, dh = vh * s;
    ctx.globalAlpha = alpha; ctx.drawImage(v, (w - dw) / 2, (h - dh) / 2, dw, dh); ctx.globalAlpha = 1;
  };
  return {
    draw(ctx, w, h) {
      if (parado) return false;
      if (!pronto(ativo)) { // vídeo ainda chegando: a foto do primeiro quadro (ou a cor do céu)
        if (fotoPronta()) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; cobre(ctx, foto, w, h, 1); }
        else { ctx.fillStyle = '#e9824a'; ctx.fillRect(0, 0, w, h); }
        return true;
      }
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
