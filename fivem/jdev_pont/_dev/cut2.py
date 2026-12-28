import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import types,sys as _s
_s.modules['bpy']=types.ModuleType('bpy')
from common import *
from cutlib import *
import time;t0=time.time()
DS=SE/36;K0,K1=-8,44
allg=[];NT={}
for e in bridge_entities():
    if not e[0].startswith(('po1_03','ap1_04','hei_po1_03','hei_ap1_04')):continue
    for g in soup(e):
        if 'DiffuseSampler' not in g[0]['tex'] or not g[0]['tex']['DiffuseSampler']:
            if g[0]['name']=='default':NT[e[0]]=NT.get(e[0],0)+len(g[4]);continue
        c=g[1][g[4]].mean(1);k=abs(c[:,1])<26
        if k.any():allg.append((e[0],clean((g[0],g[1],g[2],g[3],g[4][k]))))
def take(g,k):return clean((g[0],g[1],g[2],g[3],g[4][k]))
C={'cab':[],'han':[],'tow0':[],'tow1':[],'deck':[]}
# altitude chaussee
rp=[];
for n,g in allg:
    if 'road' in (g[0]['tex'].get('DiffuseSampler')or'') :
        nz=g[2][g[4]].mean(1)[:,2];c=g[1][g[4]].mean(1);k=(nz>.9)&(abs(c[:,1])<12);rp.append(g[1][g[4][k]].reshape(-1,3))
rp=np.concatenate(rp);gs=np.arange(-160,500,DS);gz=[];
for s in gs:
    q=rp[abs(rp[:,0]-s)<14];gz.append(np.median(q[:,2]) if len(q) else np.nan)
gz=np.array(gz);ok=~np.isnan(gz);zd=np.interp(gs,gs[ok],gz[ok]);print('chaussee',np.round(zd[::6],1))
ZD=lambda s:np.interp(s,gs,zd)
for n,g in allg:
    c=g[1][g[4]].mean(1);m=np.zeros(len(c),int)
    if 'test_wire' in n:C['han'].append(g);continue
    if any(k in n for k in('cb69','cb01','csup01','bridge_cables','cablehd','cablemesh','hdrails')):C['cab'].append(g);continue
    for i,s0 in enumerate((S0,SE)):
        near=abs(c[:,0]-s0)<6.6;m[near&((abs(c[:,1])>14.3)|(c[:,2]>67)|(c[:,2]<51.3))]=1+i
        m[(abs(c[:,0]-s0)<12.5)&(c[:,2]>110)]=1+i
    m[(m==0)&(c[:,2]>ZD(c[:,0])+2.6)&(abs(c[:,1])>13.9)]=3
    for v,kk in enumerate(('deck','tow0','tow1','cab')):
        if (m==v).any():C[kk].append(take(g,m==v))
print({k:ntri(v) for k,v in C.items()},round(time.time()-t0,1))
CONC={'name':'default','bucket':'0','tex':{'DiffuseSampler':'im_concrete17'}}
FER={'name':'default','bucket':'0','tex':{'DiffuseSampler':'rsn_et_beamrusty001'}}
_rs,_rz,_=pickle.load(open(D+'/road.pkl','rb'))
ZT=lambda s:float(np.interp(s,_rs,_rz))
def torn(c,seed,side):
    h=jag(seed,1.);t=np.arange(-13.4,13.41,.67);z=ZT(c);rng=np.random.default_rng(seed+side+7);o=[]
    rows=[];
    for dz in(-.02,-.2,-.42,-.7):
        zz=np.full_like(t,z+dz);rows.append(np.column_stack([c+h(t,zz)+(0 if dz>0 else rng.normal(0,.07,len(t))-(side*.12)),t,zz]))
    P=np.concatenate(rows);n=len(t);I=[]
    for r in range(3):
        for i in range(n-1):a=r*n+i;I+=[[a,a+1,a+n+1],[a,a+n+1,a+n]]
    o.append((CONC,P,np.tile([side,0,.2],(len(P),1)).astype(float),np.column_stack([P[:,1]*.4,P[:,2]*.4]),np.array(I)))
    P=[];I=[]
    for _ in range(14):
        y=rng.uniform(-13,13);x=c+float(h(np.array([y]),np.array([z]))[0]);zz=z-rng.choice([.14,.42]);L=rng.uniform(.4,1.7);b=rng.uniform(-1.1,-.1);w=rng.uniform(-.4,.4);pts=[np.array([x-side*.3,y,zz]),np.array([x+side*L*.5,y+w*.3*L,zz+b*.2*L]),np.array([x+side*L,y+w*L,zz+b*L])]
        o0=len(P)
        for p in pts:
            for a in range(4):P.append(p+.028*np.array([0,math.cos(a*1.571),math.sin(a*1.571)]))
        for r in range(2):
            for a in range(4):i=o0+r*4+a;j=o0+r*4+(a+1)%4;I+=[[i,j,j+4],[i,j+4,i+4]]
    P=np.array(P);o.append((FER,P,np.tile([0,0,1.],(len(P),1)),P[:,:2]*0,np.array(I)));return o
PC={}  # nom -> (type, meta, origine, geoms)
rest=C['deck'];cuts=[(k-.5)*DS for k in range(K0,K1+2)]
stA,rest=split(rest,0,cuts[0],1000);PC['fixe_ouest']=('fixe',{},(0,0,0),stA+torn(cuts[0],1000,1))
for i,k in enumerate(range(K0,K1+1)):
    seg,rest=split(rest,0,cuts[i+1],1001+i,1.,5.5);c=(cuts[i]+cuts[i+1])/2;PC[f'route_{k:+03d}']=('route',{'k':k},(c,0,float(ZD(c))),seg+torn(cuts[i],1000+i,-1)+torn(cuts[i+1],1001+i,1))
PC['fixe_est']=('fixe',{},(0,0,0),rest+torn(cuts[-1],1001+i,-1));print('route',round(time.time()-t0,1))
LV=[24,52,88]
for w,(kk,s0) in enumerate((('tow0',S0),('tow1',SE))):
    low,up=split(C[kk],2,LV[0],50+w,2.2,5.);PC[f'socle_{w}']=('fixe',{},(0,0,0),low)
    for l in range(3):
        if l<2:a,up=split(up,2,LV[l+1],60+w*3+l,1.6,5.)
        else:a=up
        L,R=split(a,1,0,80+w*3+l,.8,4.)
        for sg,x in((-1,L),(1,R)):
            P=np.concatenate([g[1] for g in x]);z0,z1=P[:,2].min(),P[:,2].max();PC[f'pilier_{w}_{l}_{"g" if sg<0 else "d"}']=('pilier',{'w':w,'l':l,'sg':sg,'z':(float(LV[l]),float(LV[l+1]) if l<2 else 126.)},(s0,sg*16.5,float((z0+z1)/2)),x)
# noeuds de cable
C['cab']=[take(g,g[1][g[4]].mean(1)[:,0]<479) for g in C['cab']];C['cab']=[g for g in C['cab'] if len(g[4])]
allc=np.concatenate([g[1][g[4]].mean(1) for g in C['cab']]);print('cable s',allc[:,0].min(),allc[:,0].max())
J0,J1=int(np.ceil(allc[:,0].min()/DS)),int(np.floor(allc[:,0].max()/DS))
js=list(range(J0,J1+1));core=np.concatenate([g[1][g[4]].mean(1) for g in C['cab'] if (g[0]['tex'].get('DiffuseSampler')or'')])
nz=[]
for j in js:
    q=allc[(abs(allc[:,0]-j*DS)<2.2)&(abs(abs(allc[:,1])-15.7)<1.6)];nz.append(np.median(q[:,2]) if len(q)>4 else np.nan)
nz=np.array(nz);ok=~np.isnan(nz);nz=np.interp(np.array(js),np.array(js)[ok],nz[ok])
print('noeuds',J0,J1,np.round(nz[::3]).astype(int))
for sg in(-1,1):
    r=[take(g,g[1][g[4]].mean(1)[:,1]*sg>0) for g in C['cab']];r=[g for g in r if len(g[4])]
    for a,j in enumerate(js[:-1]):
        if a<len(js)-2:x,r=split(r,0,js[a+1]*DS,300+a,.12,7.)
        else:x=r
        if ntri(x):PC[f'cable_{"g" if sg<0 else "d"}_{j:+03d}']=('cable',{'sg':sg,'j':j},((j+.5)*DS,sg*15.7,float((nz[a]+nz[a+1])/2)),x)
# suspentes : regroupees par s et cote
H={}
for g in C['han']:
    c=g[1][g[4]].mean(1)
    # composantes
    par=np.arange(len(g[1]));_,w=np.unique(np.round(g[1],2),axis=0,return_inverse=True);w=w.ravel()
    lab=np.arange(w.max()+1);T=w[g[4]]
    for _ in range(60):
        m=lab[T].min(1);old=lab.copy();np.minimum.at(lab,T.ravel(),np.repeat(m,3));lab=lab[lab]
        if (old==lab).all():break
    L=lab[T[:,0]]
    for l in np.unique(L):
        k=L==l;q=g[1][g[4][k]].reshape(-1,3);key=(int(round(q[:,0].mean()/DS)),1 if q[:,1].mean()>0 else -1);H.setdefault(key,[]).append(take(g,k))
for (k,sg),x in H.items():
    P=np.concatenate([g[1] for g in x]);PC[f'susp_{"g" if sg<0 else "d"}_{k:+03d}']=('susp',{'k':k,'sg':sg,'z':(float(P[:,2].min()),float(P[:,2].max())),'s':float(P[:,0].mean())},tuple(float(v) for v in((P.max(0)+P.min(0))/2)),x)
print('susp',sorted({k for k,_ in H}))
pickle.dump({'PC':PC,'DS':DS,'K':(K0,K1),'js':js,'nz':nz,'cuts':cuts,'zd':(gs,zd)},open(D+'/pieces2.pkl','wb'))
import collections
for ty in('fixe','route','pilier','cable','susp'):
    x=[(n,ntri(p[3])) for n,p in PC.items() if p[0]==ty];print(ty,len(x),'tri',sum(v for _,v in x),'max',max(x,key=lambda v:v[1]))

print(NT)
