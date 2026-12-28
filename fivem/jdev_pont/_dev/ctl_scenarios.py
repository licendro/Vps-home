import json,sys,numpy as np,matplotlib;matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.collections import PolyCollection
b=json.load(open('pont/data/pont.json'));BB=json.load(open('bbox.json'));sc=sys.argv[1];ts=[float(x) for x in sys.argv[2].split(',')]
d=b if sc=='piliers' else json.load(open(f'sc/{sc}.json'))
A=np.array([-548.,-2231.]);AX=np.array([.81857,-.57441]);LT=np.array([.57441,.81857]);w=lambda s,t,z:np.array([A[0]+s*AX[0]+t*LT[0],A[1]+s*AX[1]+t*LT[1],z])
def rot(q):
    x,y,z,s=q/np.linalg.norm(q);return np.array([[1-2*(y*y+z*z),2*(x*y-z*s),2*(x*z+y*s)],[2*(x*y+z*s),1-2*(x*x+z*z),2*(y*z-x*s)],[2*(x*z-y*s),2*(y*z+x*s),1-2*(x*x+y*y)]])
def pose(p,t):
    T=p['t'];P=np.array(p['p']).reshape(-1,3)/100;Q=np.array(p['q']).reshape(-1,4)/1e4;i=max(0,np.searchsorted(T,t,'right')-1)
    if i>=len(T)-1:return P[-1],rot(Q[-1])
    u=max(0,(t-T[i])/(T[i+1]-T[i]));return P[i]*(1-u)+P[i+1]*u,rot(Q[i]*(1-u)+Q[i+1]*u)
eye=w(170,-430,95);tg=w(170,0,45);f=(tg-eye)/np.linalg.norm(tg-eye);r=np.cross(f,[0,0,1]);r/=np.linalg.norm(r);u=np.cross(r,f)
pr=lambda P:np.stack([(P-eye)@r/((P-eye)@f),(P-eye)@u/((P-eye)@f)],-1)
F=[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]];COL=dict(route='#444',cable='#2f7d4a',susp='#7ab58c',pilier='#2c6e42',fixe='#9a958a')
fig,ax=plt.subplots(len(ts),1,figsize=(11,3.1*len(ts)))
for a,t in zip(np.atleast_1d(ax),ts):
    Y=[];C=[];D=[]
    for p,q in zip(b['pieces'],d['pieces']):
        if q.get('h') and t*1000>q['h']:continue
        P,R=pose(q,t*1000);B=BB[p['m']];lo,hi=np.array(B['lo']),np.array(B['hi'])
        if p['y']=='cable':lo[1:]=-.4;hi[1:]=.4     # sans les restes de suspentes de la boite
        if p['y']=='route':lo[2],hi[2]=-3.5,1.
        if p['y'] =='susp':lo[:2]=-.15;hi[:2]=.15
        if p['y']=='fixe' and '_fx_' in p['m']:lo[2]=max(lo[2],hi[2]-12)
        V=np.array([[(lo,hi)[i][0],(lo,hi)[j][1],(lo,hi)[k][2]] for i in(0,1) for j in(0,1) for k in(0,1)])@R.T+P
        if ((V-eye)@f<5).any():continue
        for g in F:Y.append(pr(V[g]));C.append(COL[p['y']]);D.append(-((V[g].mean(0)-eye)@f))
    s=np.linspace(-150,480,60);wt=[pr(np.array([w(x,-60,0) for x in s])),pr(np.array([w(x,900,0) for x in s]))]
    a.fill(np.r_[wt[0][:,0],wt[1][::-1,0]],np.r_[wt[0][:,1],wt[1][::-1,1]],color='#8fb6cc',zorder=0)
    o=np.argsort(D);a.add_collection(PolyCollection([Y[i] for i in o],facecolors=[C[i] for i in o],edgecolors='k',linewidths=.15))
    a.set_xlim(-.85,.85);a.set_ylim(-.27,.21);a.set_aspect('equal');a.axis('off');a.set_title(f'{sc} t={t}s',fontsize=8,loc='left')
plt.tight_layout(pad=.2);plt.savefig(f'ctl_{sc}.png',dpi=70)
