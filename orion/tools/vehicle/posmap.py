# Carte « texel -> position 3D » de la carrosserie (UV livrée = TexCoord1 des shaders peinture)
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paths import WORK, NKXML, CONV, HERE
from yft import geos
s=open(NKXML + 'nkcruiser_hi/nkcruiser_hi.yft.xml').read()
N=2048
P=np.full((N,N,3),np.nan,np.float32); NR=np.zeros((N,N,3),np.float32)
for si,off,V,I in geos(s):
    if si>1: continue
    uv=V[:,off['TexCoord1']:off['TexCoord1']+2]*N; X=V[:,0:3]; Nn=V[:,off['Normal']:off['Normal']+3]
    for t in I:
        x=uv[t,0]; y=uv[t,1]
        x0,x1=int(max(0,np.floor(x.min()))),int(min(N-1,np.ceil(x.max()))); y0,y1=int(max(0,np.floor(y.min()))),int(min(N-1,np.ceil(y.max())))
        if x1<x0 or y1<y0: continue
        gx,gy=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5)
        d=(y[1]-y[2])*(x[0]-x[2])+(x[2]-x[1])*(y[0]-y[2])
        if abs(d)<1e-12: continue
        w0=((y[1]-y[2])*(gx-x[2])+(x[2]-x[1])*(gy-y[2]))/d; w1=((y[2]-y[0])*(gx-x[2])+(x[0]-x[2])*(gy-y[2]))/d; w2=1-w0-w1
        m=(w0>=-.02)&(w1>=-.02)&(w2>=-.02)
        if not m.any(): continue
        pos=w0[...,None]*X[t[0]]+w1[...,None]*X[t[1]]+w2[...,None]*X[t[2]]
        nor=w0[...,None]*Nn[t[0]]+w1[...,None]*Nn[t[1]]+w2[...,None]*Nn[t[2]]
        P[y0:y1+1,x0:x1+1][m]=pos[m]; NR[y0:y1+1,x0:x1+1][m]=nor[m]
np.savez_compressed(WORK + 'posmap.npz',P=P,N=NR)
ok=~np.isnan(P[...,0]); print('texels couverts',ok.mean().round(3), 'z range',np.nanmin(P[...,2]),np.nanmax(P[...,2]),'y',np.nanmin(P[...,1]),np.nanmax(P[...,1]))
