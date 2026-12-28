# Calcule une destruction du pont et l'ecrit au format de data/pont.json (seulement ce qui change).
# Usage : python sim.py <data/pont.json> <bbox.json> <dossier de sortie> <scenario>
import json,sys,numpy as np
from numba import njit
base=json.load(open(sys.argv[1]));BB=json.load(open(sys.argv[2]));OUT,SC=sys.argv[3],sys.argv[4]
A=np.array([-548.,-2231.]);B=np.array([-270.4,-2425.8]);AX=(B-A)/np.linalg.norm(B-A);LT=np.array([-AX[1],AX[0]])
Z=np.array([[AX[0],LT[0],0],[AX[1],LT[1],0],[0,0,1.]]);W=lambda L:np.asarray(L)@Z.T+[A[0],A[1],0];Li=lambda P:(np.asarray(P)-[A[0],A[1],0])@Z
DS=339.13/36;rng=np.random.default_rng({'milieu':3,'cables':5,'ouest':7,'est':11,'chaine':13}[SC]);FPS=30;DUR=24.
PIECES=base['pieces'];ID={p['m'][6:]:i for i,p in enumerate(PIECES)};O=np.array([Li(np.array(p['p'][:3])/100) for p in PIECES]);kk=lambda s:int(s[-2:])*(-1 if s[-3]=='m' else 1)
SG=[-60,45,60,100,130,200,215,260,300,312,420];HG=[5,5,0,-4,-14,-21,-24,-14,-5,5,5];H=lambda s:np.interp(s,SG,HG)
# particules
X=[];M=[];C=[]            # contrainte : 4 indices, 4 poids, longueur, souplesse, groupe
def pt(p,m):X.append(np.array(p,float));M.append(m);return len(X)-1
def lien(ix,w,L,a=0.,g=-1):
    ix=list(ix)+[ix[0]]*(4-len(ix));C.append((ix,list(w)+[0.]*(4-len(w)),L,a,g))
ngr=0;GR=[]
def groupe(**k):GR.append(k);return len(GR)-1
SEC={}
for n,i in ID.items():
    if not n.startswith('route'):continue
    k=kk(n);c=O[i];I=[pt(c+[x*DS/2,y*13.5,0],200) for x in(-1,1) for y in(-1,1)]+[pt(c+[0,0,-4],200)];SEC[k]=I
    for a in range(5):
        for b in range(a):lien((I[a],I[b]),(1,-1),np.linalg.norm(X[I[a]]-X[I[b]]))
JT={}
for k in range(-8,44):
    a,b=SEC[k],SEC[k+1]
    for u,v in((a[2],b[0]),(a[3],b[1])):     # recale les hauteurs pour que les sections se touchent
        z=(X[u][2]+X[v][2])/2;X[u][2]=X[v][2]=z
    g=groupe(t='joint',k=k,s=(k+.5)*DS,z=X[a[2]][2]);JT[k]=g
    lien((a[2],b[0]),(1,-1),0,0,g);lien((a[3],b[1]),(1,-1),0,0,g);lien((a[4],b[4]),(1,-1),np.linalg.norm(X[a[4]]-X[b[4]]),1/9e4,g)
C=[(ix,w,(np.linalg.norm(X[ix[0]]-X[ix[1]]) if L>0 else 0),a,g) for ix,w,L,a,g in C]
for k,s in((-8,0),(44,2)):
    for q in(0,1):lien((SEC[k][s+q],pt(X[SEC[k][s+q]],0)),(1,-1),0)
APP={}
for w,k in((0,0),(1,36)):
    APP[w]=groupe(t='appui',k=k)
    for q in range(4):lien((SEC[k][q],pt(X[SEC[k][q]],0)),(1,-1),0,1e-7,APP[w])
SEG={};CJ={};SAD={}
for sg,c in((-1,'g'),(1,'d')):
    js=list(range(-16,50));m=np.array([O[ID[f"cable_{c}_{'m' if j<0 else 'p'}{abs(j):02d}"]][2] for j in js]);n=len(js)
    R=[];r=[]
    for a in range(n):
        if js[a] in(-1,0):continue            # hauteurs faussees par la tete du pilier ouest
        e=np.zeros(n+1);e[a]=e[a+1]=.5*50;R.append(e);r.append(m[a]*50)
    e=np.zeros(n+1);e[js.index(0)]=50;R.append(e);r.append(123.*50)
    for a in range(1,n):
        if js[a] in(0,36):continue
        e=np.zeros(n+1);e[a-1]=e[a+1]=3;e[a]=-6;R.append(e);r.append(0)
    nz=np.linalg.lstsq(np.array(R),np.array(r),rcond=None)[0]
    for a,j in enumerate(js):SEG[sg,j]=(pt([j*DS,sg*15.7,nz[a]],70),pt([(j+1)*DS,sg*15.7,nz[a+1]],70));u,v=SEG[sg,j];lien((u,v),(1,-1),np.linalg.norm(X[u]-X[v]))
    for j in js[1:]:
        CJ[sg,j]=groupe(t='cable',sg=sg,j=j);lien((SEG[sg,j-1][1],SEG[sg,j][0]),(1,-1),0,0,CJ[sg,j])
        if j in(0,36):p=pt(X[SEG[sg,j][0]],0);SAD[sg,j//36]=(p,X[p].copy());lien((SEG[sg,j][0],p),(1,-1),0,0,groupe(t='selle',w=j//36,sg=sg))
    lien((SEG[sg,-16][0],pt(X[SEG[sg,-16][0]],0)),(1,-1),0);lien((SEG[sg,49][1],pt(X[SEG[sg,49][1]],0)),(1,-1),0)
HA=[]
for n,i in ID.items():
    if not n.startswith('susp'):continue
    b=BB['jpont_'+n];s=O[i][0];sg=1 if '_d_' in n else -1;h=b['hi'][2]-.3;y=O[i][1];j=int(np.floor(s/DS));u=s/DS-j;a,b_=SEG[sg,j]
    top=X[a]*(1-u)+X[b_]*u;zb=O[i][2]-h;t=pt([s,top[1],top[2]],25);d=pt([s,y,zb],25);gt=groupe(t='haut',s=s,sg=sg,i=i);gb=groupe(t='bas',s=s,sg=sg,i=i)
    lien((t,d),(1,-1),np.linalg.norm(X[t]-X[d]),1e-6);lien((t,a,b_),(1,-(1-u),-u),0,0,gt)
    k=int(round(s/DS))
    if k in SEC:
        S=SEC[k];q=0 if sg<0 else 1;v=float(np.clip((s-k*DS)/DS+.5,0,1));P=X[S[q]]*(1-v)+X[S[2+q]]*v;f=pt([s,y,P[2]],8) # attache sur le bord
        for z in range(4):lien((f,S[z]),(1,-1),np.linalg.norm(X[f]-X[S[z]]))
        lien((f,S[4]),(1,-1),np.linalg.norm(X[f]-X[S[4]]));X[d]=X[f].copy();C[-6-0]=C[-6]
        lien((d,f),(1,-1),0,0,gb)
    else:lien((d,pt(X[d],0)),(1,-1),0,0,gb)
    HA.append((i,t,d,gt,gb,s,sg))
X=np.array(X);w=np.array([0 if m==0 else 1/m for m in M])
IX=np.array([c[0] for c in C],np.int64);WT=np.array([c[1] for c in C],float);LN=np.array([c[2] for c in C],float);AL=np.array([c[3] for c in C],float);GI=np.array([c[4] for c in C],np.int64)
# longueurs reelles au repos (les hauteurs ont pu etre recalees)
for q in range(len(C)):
    if LN[q]>0:LN[q]=np.linalg.norm((X[IX[q]]*WT[q][:,None]).sum(0))
@njit(cache=True)
def pas(X,V,w,IX,WT,LN,AL,GI,on,F,n,dt,damp,SG,HG,marge):
    N=len(X);Y=X.copy()
    for _ in range(n):
        for i in range(N):
            if w[i]==0:continue
            eau=X[i,2]<0;k=(1.9 if eau else .03)+damp
            for c in range(3):V[i,c]*=1-k*dt
            V[i,2]-=9.81*(.55 if eau else 1.)*dt
            for c in range(3):Y[i,c]=X[i,c];X[i,c]+=V[i,c]*dt
        for q in range(len(IX)):
            g=GI[q]
            if g>=0 and not on[g]:continue
            dx=dy=dz=0.;W=AL[q]/dt**2
            for a in range(4):
                p=IX[q,a];m=WT[q,a]
                if m!=0:dx+=m*X[p,0];dy+=m*X[p,1];dz+=m*X[p,2];W+=m*m*w[p]
            d=(dx*dx+dy*dy+dz*dz)**.5
            if d<1e-9 or W==0:continue
            l=(d-LN[q])/W;s=l/d
            if g>=0:F[g]+=(abs(l)/dt**2-F[g])*min(1.,dt*6)
            for a in range(4):
                p=IX[q,a];m=WT[q,a]*w[p]*s
                if m!=0:X[p,0]-=m*dx;X[p,1]-=m*dy;X[p,2]-=m*dz
        for i in range(N):
            if w[i]==0:continue
            h=np.interp(X[i,0],SG,HG)+marge[i]
            if X[i,2]<h:
                X[i,2]=h
                X[i,0]-=(X[i,0]-Y[i,0])*.12;X[i,1]-=(X[i,1]-Y[i,1])*.12
            for c in range(3):V[i,c]=(X[i,c]-Y[i,c])/dt
V=np.zeros_like(X);on=np.ones(len(GR),bool);F=np.zeros(len(GR));SGa=np.array(SG,float);HGa=np.array(HG,float)
mg=np.full(len(X),.3)
for S in SEC.values():
    for q in S[:4]:mg[q]=.9+rng.uniform(0,.5)
SUB=50;dt=1/FPS/SUB;X0=X.copy()
for _ in range(10*FPS):pas(X,V,w,IX,WT,LN,AL,GI,on,F,SUB,dt,3.,SGa,HGa,mg)
V[:]=0;R0=X.copy();F0=F.copy();print(SC,'tassement max m',np.abs(X-X0).max().round(2))
if len(sys.argv)>5:
    dd=np.abs(X-X0).max(1);r=np.array([np.linalg.norm((X[IX[q]]*WT[q][:,None]).sum(0))-LN[q] for q in range(len(IX))]);r0=np.array([np.linalg.norm((X0[IX[q]]*WT[q][:,None]).sum(0))-LN[q] for q in range(len(IX))])
    for q in np.argsort(-abs(r))[:12]:print('residu',round(r[q],2),'init',round(r0[q],2),IX[q],WT[q],LN[q].round(2),GR[GI[q]] if GI[q]>=0 else '')
    for q in np.argsort(-abs(r0))[:12]:print('init',round(r0[q],2),IX[q],WT[q],LN[q].round(2),GR[GI[q]] if GI[q]>=0 else '')
    print([(j,X0[SEG[1,j][0]].round(1).tolist(),X[SEG[1,j][0]].round(1).tolist()) for j in list(range(-3,6))+[34,35,36,37]]);print('sections',{k:np.round((X-X0)[S].mean(0),1).tolist() for k,S in list(SEC.items())[::4]})
    print('cable',{j:np.round((X-X0)[SEG[1,j][0]],1).tolist()+[round(float(X0[SEG[1,j][0]][2]),1)] for j in range(-16,50,3)})
    print('susp',[(round(h[5]),np.round((X-X0)[h[1]],1).tolist(),np.round((X-X0)[h[2]],1).tolist()) for h in HA[::6]]);sys.exit()
# pieces de pilier : reprises de l'animation d'origine, decalees dans le temps
def q2m(q):
    x,y,z,s=np.moveaxis(np.asarray(q,float),-1,0);return np.stack([1-2*(y*y+z*z),2*(x*y-z*s),2*(x*z+y*s),2*(x*y+z*s),1-2*(x*x+z*z),2*(y*z-x*s),2*(x*z-y*s),2*(y*z+x*s),1-2*(x*x+y*y)],-1).reshape(np.shape(q)[:-1]+(3,3))
nz_=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def pose(p,t):
    T=p['t'];P=np.array(p['p']).reshape(-1,3)/100;Q=np.array(p['q']).reshape(-1,4)/1e4;i=max(0,np.searchsorted(T,t,'right')-1)
    if i>=len(T)-1:return P[-1],nz_(Q[-1])
    if t<=T[0]:return P[0],nz_(Q[0])
    u=(t-T[i])/(T[i+1]-T[i]);return P[i]*(1-u)+P[i+1]*u,nz_(Q[i]*(1-u)+Q[i+1]*u)
D0={0:1000,1:3200}
CH={'milieu':{},'cables':{},'ouest':{0:1000},'est':{1:1000},'chaine':{0:5200,1:6400}}[SC]     # instant de chute des piliers
AC=[];EX=[]                                                  # actions (t, fonction) et explosions
def fort(s,t,z,k):return [round(float(x),1) for x in W([s,t,z])]+[k]
def couper(*g):
    for x in g:on[x]=False
def souffler(s,v,r=14):
    d=np.abs(X[:,0]-s);k=(d<r)&(w>0)&(np.abs(X[:,2]-60)<9);V[k]+=np.stack([np.sign(X[k,0]-s)*2.2*rng.uniform(.5,1.5,k.sum()),rng.normal(0,1.2,k.sum()),v*(1-d[k]/r)*rng.uniform(.6,1.3,k.sum())],1)
def charge(t,s,joints,genre=2,v=7.,susp=6.,cote=(-12,12)):
    def f():
        couper(*[JT[j] for j in joints if j in JT]);couper(*[h[3+int(rng.integers(2))] for h in HA if abs(h[5]-s)<susp]);souffler(s,v)
    AC.append((t,f))
    for i,y in enumerate(cote):EX.append([int(t*1000)+i*60]+fort(s,y,57,genre))
zone=(1e9,-1e9);sev=2.6
if SC=='milieu':
    for t,k in((1.,18),(1.16,16),(1.32,20),(1.6,14),(1.75,22)):charge(t,k*DS,(k-1,k),1 if k in(16,18,20) else 2,9.)
    for a,(t,k) in enumerate(((3.1,12),(3.7,24),(4.7,10),(5.4,26))):AC.append((t,lambda k=k:couper(*[h[3] for h in HA if abs(h[5]-k*DS)<6],JT[k-1] if k<18 else JT[k])))
    zone=(8*DS,28*DS)
elif SC=='cables':
    for t,sg,j in((1.,-1,18),(1.45,1,17)):
        AC.append((t,lambda sg=sg,j=j:couper(CJ[sg,j])));EX.append([int(t*1000)]+fort(j*DS,sg*15.7,69,1));EX.append([int(t*1000)+90]+fort(j*DS+5,sg*15.7,66,2))
    AC.append((2.2,lambda:couper(JT[17])));EX.append([2200]+fort(17.5*DS,0,58,2));zone=(-200,600)
elif SC in('ouest','est'):
    s0=0 if SC=='ouest' else 339.13;d=1 if SC=='ouest' else -1
    for t,s in((2.1,s0+d*3.5*DS),(2.9,s0-d*2.5*DS),(3.8,s0+d*7.5*DS),(4.8,s0+d*12.5*DS)):charge(t,s,(int(np.floor(s/DS)),),2,4.,3.)
    zone=(-200,600)
else:
    for a,k in enumerate(range(-6,43,3)):
        if k in(0,36):continue
        charge(1.+a*.27,k*DS,(k-1,k),1 if a%4==0 else 2,8.,6.,(-12 if a%2 else 12,))
    zone=(-200,600)
for wt,t0 in CH.items():
    for e in base['explosions']:
        if e[4]==1 or e[4]>1:
            pass
    for e in base['explosions'][wt*6:wt*6+6]:EX.append([e[0]-D0[wt]+t0]+e[1:])
    AC.append((t0/1000,lambda wt=wt:couper(APP[wt])))
AC.sort(key=lambda a:a[0])
seuil={g:(4. if x['t']=='joint' else sev)*rng.uniform(.8,1.25) for g,x in enumerate(GR)}
NF=int(DUR*FPS);FR=np.empty((NF,)+X.shape);CAS=[];lache={k:None for k in SEC};relie={};vivant=[]
for f in range(NF):
    t=f/FPS
    while AC and AC[0][0]<=t:AC.pop(0)[1]()
    for (sg,wt),(p,r) in SAD.items():
        if wt in CH:
            i=ID[f"pilier_{wt}_2_{'g' if sg<0 else 'd'}"];tt=max(0,t*1000-CH[wt]+D0[wt]);P,q=pose(PIECES[i],tt);P0,q0=pose(PIECES[i],0);X[p]=Li(q2m(q)@q2m(q0).T@(W(r)-P0)+P)
        else:   # le pilier reste debout, tire puis oscille
            u=max(0,t-1.2);a={'milieu':.18,'cables':.9}.get(SC,.5)*(1-np.exp(-u*1.5)*np.cos(u*2.6))*(-1 if wt==0 else 1)*(1 if SC in('cables','milieu') else -1);X[p]=r+[a,0,0]
    if t>=1:
        for k,g in JT.items():
            if not on[g]:continue
            a,b=SEC[k],SEC[k+1];x=lambda S:nz_(X[S[2]]+X[S[3]]-X[S[0]]-X[S[1]]);c=np.degrees(np.arccos(np.clip(x(a)@x(b),-1,1)));y=nz_(X[a[1]]-X[a[0]]);y2=nz_(X[b[1]]-X[b[0]]);c=max(c,1.6*np.degrees(np.arccos(np.clip(y@y2,-1,1))))
            if c>seuil[g]*(1.6) and zone[0]<GR[g]['s']<zone[1]:on[g]=False
        for h in HA:
            for g in h[3:5]:
                if on[g] and zone[0]-1<h[5]<zone[1]+1 and F[g]>seuil[g]*max(F0[g],3000):on[g]=False;break
            if not on[h[3]] and not on[h[4]] and h[0] not in relie:relie[h[0]]=t
    for k,g in JT.items():
        if not on[g] and g not in vivant:
            vivant.append(g);s=GR[g]['s'];CAS.append([int(t*1000)]+[round(float(x),1) for x in W([s,0,(X[SEC[k][2]][2]+X[SEC[k+1][0]][2])/2])])
    for k,S in SEC.items():
        if lache[k] is None and X[S[:4],2].mean()<R0[S[:4],2].mean()-1.5:lache[k]=t
    FR[f]=X;pas(X,V,w,IX,WT,LN,AL,GI,on,F,SUB,dt,0.,SGa,HGa,mg)
    if t>15:V*=.9
print('sections tombees',[k for k in lache if FR[-1][SEC[k][:4],2].mean()<R0[SEC[k][:4],2].mean()-8],'joints rompus',len(vivant),'nan',np.isnan(FR).any(),'vitesse max',np.abs(np.diff(FR,axis=0)).max()*FPS)
# poses -> images cles
def m2q(m):
    K=np.stack([1+m[...,0,0]-m[...,1,1]-m[...,2,2],1-m[...,0,0]+m[...,1,1]-m[...,2,2],1-m[...,0,0]-m[...,1,1]+m[...,2,2],1+m[...,0,0]+m[...,1,1]+m[...,2,2]],-1);i=K.argmax(-1);s=2*np.sqrt(np.maximum(np.take_along_axis(K,i[...,None],-1),1e-12))[...,0]
    a=m[...,2,1]-m[...,1,2];b=m[...,0,2]-m[...,2,0];d=m[...,1,0]-m[...,0,1];xy=m[...,0,1]+m[...,1,0];xz=m[...,0,2]+m[...,2,0];yz=m[...,1,2]+m[...,2,1]
    O_=np.stack([np.stack([s/4,xy/s,xz/s,a/s],-1),np.stack([xy/s,s/4,yz/s,b/s],-1),np.stack([xz/s,yz/s,s/4,d/s],-1),np.stack([a/s,b/s,d/s,s/4],-1)],-2);return np.take_along_axis(O_,i[...,None,None],-2)[...,0,:]
def align(a,b):
    a=nz_(np.broadcast_to(a,b.shape));b=nz_(b);v=np.cross(a,b);c=1+(a*b).sum(-1,keepdims=True);return q2m(nz_(np.concatenate([v,np.maximum(c,1e-6)],-1)))
def rep(F_):   # repere d'une section
    x=nz_(F_[...,2,:]+F_[...,3,:]-F_[...,0,:]-F_[...,1,:]);y=F_[...,1,:]+F_[...,3,:]-F_[...,0,:]-F_[...,2,:];y=nz_(y-x*(x*y).sum(-1,keepdims=True));return np.stack([x,y,np.cross(x,y)],-1)
def keys(P,Q,r,tol):
    n=len(P);K={0,n-1};st=[(0,n-1)]
    while st:
        a,b=st.pop()
        if b-a<2:continue
        u=((np.arange(a+1,b)-a)/(b-a))[:,None];p=P[a]*(1-u)+P[b]*u;q=nz_(Q[a]*(1-u)+Q[b]*u);e=np.linalg.norm(p-P[a+1:b],axis=1)+2*np.arccos(np.abs((q*Q[a+1:b]).sum(1)).clip(0,1))*r;i=e.argmax()
        if e[i]>tol:K.add(a+1+i);st+=[(a,a+1+i),(a+1+i,b)]
    return sorted(K)
res=[None]*len(PIECES);T=np.arange(NF)/FPS
def sortir(i,P,RR,tol=.12,h=0,l=None):
    PW=W(P);Q=m2q(Z@RR)
    for k in range(1,NF):
        if (Q[k]*Q[k-1]).sum()<0:Q[k]=-Q[k]
    r=PIECES[i]['r']*.7;ref=np.abs(PW-PW[0]).max()+2*np.arccos(np.abs((Q*Q[0]).sum(1)).clip(0,1)).max()*r
    K=[0] if ref<.10 else keys(PW,Q,r,tol)
    while len(K)>1 and np.abs(PW[K[-1]]-PW[K[-2]]).max()<.03 and np.abs(Q[K[-1]]-Q[K[-2]]).max()<.003:K.pop()
    e=dict(t=[int(round(T[k]*1000)) for k in K],p=[int(x) for k in K for x in np.round(PW[k]*100)],q=[int(x) for k in K for x in np.round(Q[k]*1e4)])
    if h:e['h']=h
    if l is not None:e['l']=int(l*1000)
    res[i]=e
IMP=[]
for k,S in SEC.items():
    i=ID[f"route_{'m' if k<0 else 'p'}{abs(k):02d}"];G=FR[:,S];g0=R0[S];RR=rep(G)@rep(g0).T;P=O[i]+G[:,:4].mean(1)-g0[:4].mean(0);sortir(i,P,RR,l=lache[k])
    if lache[k]:
        s=P[:,0];zmin=G[:,:,2].min(1);sol=H(P[:,0]);eau=sol<-1;c=zmin<np.where(eau,0,sol+1.2);c[0]=False
        if c.any():
            f=int(c.argmax());v=float(np.linalg.norm(P[f]-P[max(f-1,0)])*FPS);IMP.append(['eau' if eau[f] else 'sol',int(T[f]*1000)]+[round(float(x),1) for x in W([P[f,0],P[f,1],max(0,zmin[f])])]+[round(v,1)])
for (sg,j),(a,b) in SEG.items():
    i=ID[f"cable_{'g' if sg<0 else 'd'}_{'m' if j<0 else 'p'}{abs(j):02d}"];RR=align(R0[b]-R0[a],FR[:,b]-FR[:,a]);mid=(R0[a]+R0[b])/2;P=(FR[:,a]+FR[:,b])/2+(RR@(O[i]-mid)[:,None])[...,0];sortir(i,P,RR,.18)
for i,a,b,gt,gb,s,sg in HA:
    RR=align(R0[a]-R0[b],FR[:,a]-FR[:,b]);mid=(R0[a]+R0[b])/2;P=(FR[:,a]+FR[:,b])/2+(RR@(O[i]-mid)[:,None])[...,0];h=0
    bas=FR[:,[a,b],2].max(1)<np.maximum(H(P[:,0]),0)+2.
    if bas.any():h=int((T[bas.argmax()]+1.5)*1000)
    sortir(i,P,RR,.18,h)
def norme(e):  # l'animation d'origine commence a t=0
    return e
for n,i in ID.items():
    p=PIECES[i]
    if n.startswith(('fx','socle')):res[i]=dict(t=[0],p=p['p'][:3],q=p['q'][:4])
    if n.startswith('pilier'):
        wt=int(n[7])
        if wt in CH:
            d=CH[wt]-D0[wt];P,q=pose(p,-d if d<0 else 0);TT=[(0,P,q)]+[(t+d,np.array(p['p'][3*a:3*a+3])/100,np.array(p['q'][4*a:4*a+4])/1e4) for a,t in enumerate(p['t']) if t+d>0];res[i]=dict(t=[a[0] for a in TT],p=[int(round(x*100)) for a in TT for x in a[1]],q=[int(round(x*1e4)) for a in TT for x in a[2]])
        else:
            # le pilier plie d'un bloc autour de sa base
            pt0=SAD[1,wt];ax=FR[:,pt0[0],0]-pt0[1][0];an=ax/(pt0[1][2]-24);RR=np.zeros((NF,3,3));RR[:,0,0]=RR[:,2,2]=np.cos(an);RR[:,0,2]=np.sin(an);RR[:,2,0]=-np.sin(an);RR[:,1,1]=1;pv=np.array([wt*339.13,0,24.]);P=pv+(RR@(O[i]-pv)[:,None])[...,0];sortir(i,P,RR,.06)
if CH:
    for e in base['impacts']:
        pass
tb=[k for k in SEC if FR[-1][SEC[k][:4],2].mean()<R0[SEC[k][:4],2].mean()-8];b0,b1=(min(tb)-.5)*DS,(max(tb)+.5)*DS;zr=lambda s:float(np.interp(s,[O[ID[f"route_{'m' if k<0 else 'p'}{abs(k):02d}"]][0] for k in SEC],[O[ID[f"route_{'m' if k<0 else 'p'}{abs(k):02d}"]][2] for k in SEC])) 
wp=lambda s,t,z:[round(float(x),1) for x in W([s,t,z])]
fum=[wp(b0-3,0,zr(b0)),wp(b1+3,0,zr(b1))]+[wp(k*339.13,y,14) for k in CH for y in(-17,17)]
# morceaux de pilier qui touchent l'eau ou le sol
for wt in CH:
    for l in range(3):
        for c in'gd':
            i=ID[f'pilier_{wt}_{l}_{c}'];p=res[i];P=np.array([Li(pose(p,t)[0]) for t in range(0,int(DUR*1000),50)]);bs=np.maximum(H(P[:,0]),0)+6;k=P[:,2]<bs
            if k.any():f=int(k.argmax());IMP.append(['eau' if H(P[f,0])<-1 else 'sol',f*50]+wp(P[f,0],P[f,1],max(0,H(P[f,0])))+[round(float(np.linalg.norm(P[f]-P[max(0,f-1)])*20),1)])
EX.sort();IMP.sort(key=lambda a:a[1]);CAS.sort()
json.dump(dict(explosions=EX,fumees=fum,trou=[wp(b0-25,0,20)[:2],wp(b1+25,0,20)[:2]],impacts=IMP,cassures=CAS,pieces=res),open(f'{OUT}/{SC}.json','w'),separators=(',',':'))
import os
tt=[x for x in res if x is None];print('manque',len(tt),'cles',sum(len(r['t']) for r in res),'fin',max(r['t'][-1] for r in res),'Ko',os.path.getsize(f'{OUT}/{SC}.json')//1024,'impacts',len(IMP),'cassures',len(CAS),'trou',round(b0),round(b1))
