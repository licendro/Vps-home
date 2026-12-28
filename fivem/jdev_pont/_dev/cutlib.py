import numpy as np
S0,SE=0.,339.13
def sub(P,I): return P
def refine(g,near,L=1.6,it=7):
    """coupe en deux l'arete la plus longue des triangles marques jusqu'a L metres"""
    sh,P,N,U,I=g
    for _ in range(it*2):
        T=P[I];e=np.stack([np.linalg.norm(T[:,(k+1)%3]-T[:,k],axis=1) for k in range(3)],1);m=e.max(1);b=(m>L)&near(T)
        if not b.any():break
        J=I[b];k=e[b].argmax(1);r=np.arange(len(J));a,c,d=J[r,k],J[r,(k+1)%3],J[r,(k+2)%3]
        n=len(P)+r;P=np.concatenate([P,(P[a]+P[c])/2]);N=np.concatenate([N,(N[a]+N[c])/2]);U=np.concatenate([U,(U[a]+U[c])/2])
        I=np.concatenate([I[~b],np.column_stack([a,n,d]),np.column_stack([n,c,d])])
    return (sh,P,N,U,I)
def clip(g,f):
    """separe selon f<0 / f>=0 (f par sommet)"""
    sh,P,N,U,I=g;s=f[I]>=0;n=s.sum(1);neg=[I[n==0]];pos=[I[n==3]]
    x=(n==1)|(n==2)
    if x.any():
        J=I[x];sj=s[x];one=np.where(n[x]==1,sj.argmax(1),(~sj).argmax(1));r=np.arange(len(J));a,b,c=J[r,one],J[r,(one+1)%3],J[r,(one+2)%3]
        def mid(p,q):
            nonlocal P,N,U
            t=(f[p]/(f[p]-f[q]))[:,None];i=len(P)+np.arange(len(p));P=np.concatenate([P,P[p]+(P[q]-P[p])*t]);N=np.concatenate([N,N[p]+(N[q]-N[p])*t]);U=np.concatenate([U,U[p]+(U[q]-U[p])*t]);return i
        ab=mid(a,b);ac=mid(a,c);t1=np.column_stack([a,ab,ac]);q1=np.concatenate([np.column_stack([ab,b,c]),np.column_stack([ab,c,ac])]);sg=n[x]==1
        pos+=[t1[sg],q1[np.concatenate([~sg,~sg])]];neg+=[t1[~sg],q1[np.concatenate([sg,sg])]]
    return tuple(clean((sh,P,N,U,np.concatenate(k))) for k in(neg,pos))
def clean(g):
    sh,P,N,U,I=g
    if not len(I):return (sh,P[:0],N[:0],U[:0],I.reshape(0,3))
    u,v=np.unique(I,return_inverse=True);return (sh,P[u],N[u],U[u],v.reshape(-1,3))
def jag(seed,amp=1.):
    r=np.random.default_rng(seed);w=r.uniform([.25,.25],[2.6,2.6],(9,2));p=r.uniform(0,6.28,9);a=1/np.sqrt((w**2).sum(1));a*=amp/np.sqrt((a**2).sum())
    k=r.uniform(-1,1,64)
    def f(x,y):
        v=sum(A*np.sin(q[0]*x+q[1]*y+h) for q,h,A in zip(w,p,a));c=np.floor(x/.9+31).astype(int)%64;return v+k[c]*amp*.45
    return f
def split(gs,axis,c,seed,amp=1.,L=1.6):
    """coupe dechiree perpendiculaire a axis en c"""
    o=[k for k in range(3) if k!=axis];h=jag(seed,amp);A=[];B=[]
    for g in gs:
        if not len(g[4]):continue
        x=g[1][:,axis][g[4]];lo=x.max(1)<c-2.5*amp-.5;hi=x.min(1)>c+2.5*amp+.5;m=~(lo|hi);sh,P,N,U,I=g
        if lo.any():A.append(clean((sh,P,N,U,I[lo])))
        if hi.any():B.append(clean((sh,P,N,U,I[hi])))
        if m.any():
            q=refine(clean((sh,P,N,U,I[m])),lambda T:(T[:,:,axis].min(1)<c+2.5*amp+.5)&(T[:,:,axis].max(1)>c-2.5*amp-.5),L)
            a,b=clip(q,q[1][:,axis]-c-h(q[1][:,o[0]],q[1][:,o[1]]))
            if len(a[4]):A.append(a)
            if len(b[4]):B.append(b)
    return A,B
def ntri(gs):return sum(len(g[4]) for g in gs)
