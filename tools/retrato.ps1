# Prepara um retrato pixel art gerado (JPG/PNG grande) pro jogo:
# descobre o tamanho do "pixel" do desenho, reduz pra grade de verdade, tira o fundo liso e salva PNG transparente.
# Uso: powershell -File tools/retrato.ps1 -Entrada foto.jpg -Saida assets/retratos/tio-juca_neutro.png
# -Franja 1: tira a borda clarinha  |  -Ilhas 12: tira buraquinhos de fundo presos (ex.: entre mechas)  |  -SemBaixo: não come roupa clara que encosta na borda de baixo
# -Quadradinho 20.31: força o tamanho do pixel (quando a imagem foi ampliada)  |  -Quadrado: recorta o busto num quadrado (PNG sem fundo em tela 2:3)
param([Parameter(Mandatory)] [string]$Entrada, [Parameter(Mandatory)] [string]$Saida, [int]$Tolerancia = 38, [int]$Franja = 0, [int]$Ilhas = 0, [switch]$SemBaixo, [double]$Quadradinho = 0, [switch]$Quadrado)
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @"
using System; using System.Drawing; using System.Drawing.Imaging; using System.Collections.Generic;
public static class Retrato {
  static int[] Ler(Bitmap b) { var r = new Rectangle(0, 0, b.Width, b.Height); var d = b.LockBits(r, ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
    var px = new int[b.Width * b.Height]; System.Runtime.InteropServices.Marshal.Copy(d.Scan0, px, 0, px.Length); b.UnlockBits(d); return px; }
  static int Dif(int a, int b) { return Math.Abs(((a >> 16) & 255) - ((b >> 16) & 255)) + Math.Abs(((a >> 8) & 255) - ((b >> 8) & 255)) + Math.Abs((a & 255) - (b & 255)); }
  // acha tamanho e deslocamento da grade pelos saltos de cor (bordas dos quadradinhos)
  public static double[] Grade(int[] px, int w, int h, double fixo) {
    var edges = new List<int>[2] { new List<int>(), new List<int>() };
    for (int y = 0; y < h; y += 3) for (int x = 1; x < w; x++) if (Dif(px[y * w + x], px[y * w + x - 1]) > 60) edges[0].Add(x);
    for (int x = 0; x < w; x += 3) for (int y = 1; y < h; y++) if (Dif(px[y * w + x], px[(y - 1) * w + x]) > 60) edges[1].Add(y);
    double best = -1, bs = 16, bx = 0, by = 0;
    for (double s = fixo > 0 ? fixo : 8; s <= (fixo > 0 ? fixo : 28); s += 0.25) {
      double sx = 0, ox = 0, sy = 0, oy = 0;
      for (int k = 0; k < 2; k++) { var hist = new double[64]; foreach (var e in edges[k]) { double f = (e % s) / s; hist[(int)(f * 64) % 64]++; }
        double m = 0; int mi = 0; for (int i = 0; i < 64; i++) { double v = hist[i] + hist[(i + 1) % 64] + hist[(i + 63) % 64]; if (v > m) { m = v; mi = i; } }
        double score = m / Math.Max(1, edges[k].Count); if (k == 0) { sx = score; ox = mi / 64.0 * s; } else { sy = score; oy = mi / 64.0 * s; } }
      double sc = (sx + sy) * (1 + s / 200.0); // desempata pro quadradinho maior (os múltiplos também alinham)
      if (sc > best) { best = sc; bs = s; bx = ox; by = oy; }
    }
    return new double[] { bs, bx, by };
  }
  public static Bitmap Reduzir(Bitmap src, int tol, int franja, int ilhas, bool semBaixo, double fixo, bool quadrado, out string info) {
    int w = src.Width, h = src.Height; var px = Ler(src); var g = Grade(px, w, h, fixo); double s = g[0], ox = g[1], oy = g[2];
    int gw = (int)Math.Floor((w - ox) / s), gh = (int)Math.Floor((h - oy) / s);
    var cel = new int[gw * gh];
    for (int cy = 0; cy < gh; cy++) for (int cx = 0; cx < gw; cx++) { // média do miolo da célula (tira o ruído do JPG)
      int r = 0, gg = 0, b = 0, al = 0, n = 0, x0 = (int)(ox + cx * s + s * 0.3), x1 = (int)(ox + cx * s + s * 0.7), y0 = (int)(oy + cy * s + s * 0.3), y1 = (int)(oy + cy * s + s * 0.7);
      for (int y = y0; y <= y1 && y < h; y++) for (int x = x0; x <= x1 && x < w; x++) { int c = px[y * w + x]; r += (c >> 16) & 255; gg += (c >> 8) & 255; b += c & 255; al += (c >> 24) & 255; n++; }
      cel[cy * gw + cx] = n == 0 || al / n < 128 ? 0 : unchecked((int)0xFF000000) | ((r / n) << 16) | ((gg / n) << 8) | (b / n); } // já transparente na imagem: fica vazio
    // fundo: inunda a partir das bordas tudo que for parecido com a cor dos cantos
    int bg = cel[0]; var tira = new bool[gw * gh]; var fila = new Queue<int>();
    for (int i = 0; i < cel.Length; i++) if (cel[i] == 0) tira[i] = true; // vazio (PNG sem fundo)
    for (int x = 0; x < gw; x++) { fila.Enqueue(x); if (!semBaixo) fila.Enqueue((gh - 1) * gw + x); } for (int y = 0; y < gh; y++) { fila.Enqueue(y * gw); fila.Enqueue(y * gw + gw - 1); }
    while (fila.Count > 0) { int i = fila.Dequeue(); if (bg == 0) break; if (tira[i] || Dif(cel[i], bg) > tol) continue; tira[i] = true; int x = i % gw, y = i / gw;
      if (x > 0) fila.Enqueue(i - 1); if (x < gw - 1) fila.Enqueue(i + 1); if (y > 0) fila.Enqueue(i - gw); if (y < gh - 1) fila.Enqueue(i + gw); }
    for (int pass = 0; pass < franja; pass++) { var tira2 = (bool[])tira.Clone(); // limpa a franja: quadradinho clarinho (meio fundo) encostado no fundo também sai
      for (int y = 0; y < gh; y++) for (int x = 0; x < gw; x++) { int i = y * gw + x; if (tira[i] || Dif(cel[i], bg) > tol * 2.4) continue;
        if ((x > 0 && tira[i - 1]) || (x < gw - 1 && tira[i + 1]) || (y > 0 && tira[i - gw]) || (y < gh - 1 && tira[i + gw])) tira2[i] = true; }
      tira = tira2; }
    if (ilhas > 0 && bg != 0) { var visto = new bool[gw * gh]; // buraquinho fechado com cor de fundo (até "ilhas" quadradinhos) também sai
      for (int st = 0; st < cel.Length; st++) { if (visto[st] || tira[st] || Dif(cel[st], bg) > tol / 2) continue;
        var grupo = new List<int>(); var f2 = new Queue<int>(); f2.Enqueue(st); visto[st] = true;
        while (f2.Count > 0) { int i = f2.Dequeue(); grupo.Add(i); int x = i % gw, y = i / gw;
          int[] viz = { x > 0 ? i - 1 : -1, x < gw - 1 ? i + 1 : -1, y > 0 ? i - gw : -1, y < gh - 1 ? i + gw : -1 };
          foreach (int j in viz) if (j >= 0 && !visto[j] && !tira[j] && Dif(cel[j], bg) <= tol / 2) { visto[j] = true; f2.Enqueue(j); } }
        if (grupo.Count <= ilhas) foreach (int i in grupo) tira[i] = true; } }
    int topo = 0, alt = gh; // -Quadrado: quadrado gw x gw com a base no fim do desenho
    if (quadrado && gh > gw) { int fim = 0; for (int i = 0; i < cel.Length; i++) if (!tira[i]) fim = i / gw; topo = Math.Max(0, fim + 1 - gw); alt = Math.Min(gw, gh - topo); }
    var outB = new Bitmap(gw, alt, PixelFormat.Format32bppArgb);
    for (int y = 0; y < alt; y++) for (int x = 0; x < gw; x++) { int i = (y + topo) * gw + x; outB.SetPixel(x, y, tira[i] ? Color.Transparent : Color.FromArgb(cel[i])); }
    info = String.Format("quadradinho {0:0.##}px, grade {1}x{2}", s, gw, gh); return outB;
  }
}
"@
$src = [System.Drawing.Bitmap]::FromFile((Resolve-Path $Entrada))
$info = ''
$out = [Retrato]::Reduzir($src, $Tolerancia, $Franja, $Ilhas, $SemBaixo.IsPresent, $Quadradinho, $Quadrado.IsPresent, [ref]$info)
$dir = Split-Path $Saida -Parent; if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Force $dir | Out-Null }
$out.Save($Saida, [System.Drawing.Imaging.ImageFormat]::Png)
$src.Dispose(); $out.Dispose()
"$Saida -> $info"
