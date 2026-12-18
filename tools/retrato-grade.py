import sys, numpy as np
from PIL import Image
def acha_grade(a):
  # energia de borda por coluna/linha; testa períodos e fases
  g=a[...,:3].astype(float); al=a[...,3]>128
  dx=np.abs(np.diff(g,axis=1)).sum(2)*al[:,1:]; dy=np.abs(np.diff(g,axis=0)).sum(2)*al[1:,:]
  cx=dx.sum(0); cy=dy.sum(1)
  best=None
  for p in np.arange(float(sys.argv[3]) if len(sys.argv)>3 else 4.0, float(sys.argv[4]) if len(sys.argv)>4 else 9.0, 0.01):
    for ph in np.arange(0,p,0.25):
      idx=np.round(np.arange(ph,len(cx)-1,p)).astype(int); idx=idx[idx<len(cx)]
      sc=cx[idx].sum()/ (cx.sum()/p+1e-9)
      if best is None or sc>best[0]: best=(sc,p,ph)
  p=best[1]; phx=best[2]
  besty=None
  for ph in np.arange(0,p,0.25):
    idx=np.round(np.arange(ph,len(cy)-1,p)).astype(int); idx=idx[idx<len(cy)]
    sc=cy[idx].sum()
    if besty is None or sc>besty[0]: besty=(sc,ph)
  return p,phx,besty[1],best[0]
def nativo(im):
  a=np.asarray(im.convert('RGBA'))
  p,phx,phy,sc=acha_grade(a)
  # bordas de bloco ficam entre idx e idx+1 → centro do bloco = borda+1 + p/2
  xs=np.arange(phx+1+p/2-p, a.shape[1], p); xs=xs[(xs>=0)&(xs<a.shape[1])]
  ys=np.arange(phy+1+p/2-p, a.shape[0], p); ys=ys[(ys>=0)&(ys<a.shape[0])]
  out=a[np.ix_(ys.astype(int), xs.astype(int))]
  return Image.fromarray(out,'RGBA'), p, sc
if __name__=='__main__':
  im=Image.open(sys.argv[1]); n,p,sc=nativo(im); print(sys.argv[1].split('/')[-1], 'periodo %.2f'%p, 'score %.2f'%sc, n.size); n.save(sys.argv[2])
