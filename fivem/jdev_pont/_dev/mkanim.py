import pickle,json,numpy as np,glob,xml.etree.ElementTree as ET,os,math
S=pickle.load(open('sim3.pkl','rb'));PC=pickle.load(open('pieces2.pkl','rb'));DS,cuts=PC['DS'],PC['cuts'];PC=PC['PC'];META=pickle.load(open('meta.pkl','rb'));E_,M_=pickle.load(open('bridge.pkl','rb'))
A=np.array([-548.,-2231.]);B=np.array([-270.4,-2425.8]);AX=(B-A)/np.linalg.norm(B-A);LT=np.array([-AX[1],AX[0]])
Z=np.array([[AX[0],LT[0],0],[AX[1],LT[1],0],[0,0,1.]]);W=lambda L:L@Z.T+[A[0],A[1],0]
FR=S['frames'];n=len(FR);T=np.arange(n)/30.
c=np.array([f[0] for f in FR]);R=np.array([f[1] for f in FR]);cx=np.array([f[2] for f in FR]);sx=np.array([f[3] for f in FR]);js,ct,cr,sr=S['js'],S['ct'],S['cr'],S['sr']
nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def align(a,b):
    a=nz(np.broadcast_to(a,b.shape));b=nz(b);v=np.cross(a,b);w=1+(a*b).sum(-1,keepdims=True);return nz(np.concatenate([v,np.maximum(w,1e-6)],-1))
def q2m(q):
    x,y,z,w=np.moveaxis(q,-1,0);return np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1).reshape(q.shape[:-1]+(3,3))
def m2q(m):
    q=np.empty(m.shape[:-2]+(4,))
    K=np.stack([1+m[...,0,0]-m[...,1,1]-m[...,2,2],1-m[...,0,0]+m[...,1,1]-m[...,2,2],1-m[...,0,0]-m[...,1,1]+m[...,2,2],1+m[...,0,0]+m[...,1,1]+m[...,2,2]],-1);i=K.argmax(-1);s=2*np.sqrt(np.maximum(np.take_along_axis(K,i[...,None],-1),1e-12))[...,0]
    a=m[...,2,1]-m[...,1,2];b=m[...,0,2]-m[...,2,0];d=m[...,1,0]-m[...,0,1];xy=m[...,0,1]+m[...,1,0];xz=m[...,0,2]+m[...,2,0];yz=m[...,1,2]+m[...,2,1]
    O=np.stack([np.stack([s/4,xy/s,xz/s,a/s],-1),np.stack([xy/s,s/4,yz/s,b/s],-1),np.stack([xz/s,yz/s,s/4,d/s],-1),np.stack([a/s,b/s,d/s,s/4],-1)],-2);return np.take_along_axis(O,i[...,None,None],-2)[...,0,:]
q2m_=q2m
def slerp(a,b,u):
    d=(a*b).sum(-1,keepdims=True);b=np.where(d<0,-b,b);return nz(a*(1-u)+b*u)
def keys(P,Q,r):
    K={0,n-1};st=[(0,n-1)]
    while st:
        a,b=st.pop()
        if b-a<2:continue
        u=((np.arange(a+1,b)-a)/(b-a))[:,None];p=P[a]*(1-u)+P[b]*u;q=slerp(Q[a],np.broadcast_to(Q[b],(b-a-1,4)),u);d=np.abs((q*Q[a+1:b]).sum(1)).clip(0,1)
        e=np.linalg.norm(p-P[a+1:b],axis=1)+2*np.arccos(d)*r
        i=e.argmax()
        if e[i]>.10:K.add(a+1+i);st+=[(a,a+1+i),(a+1+i,b)]
    return sorted(K)
RS,RZ=pickle.load(open('road.pkl','rb'))[:2];rest=m2q(Z);out=[];tot=0;C0=c[0];last=0
for m in META:
    p=m['piece'];o=np.array(m['o']);h=0
    if m['ty']=='fixe':P=np.repeat(o[None],n,0);RR=np.repeat(np.eye(3)[None],n,0)
    elif m['ty']=='cable':
        s=(m['me']['sg']+1)//2;j=min(max(m['me']['j']-int(js[0]),0),len(js)-2);v=cx[:,s,j+1]-cx[:,s,j];RR=q2m(align(cr[s,j+1]-cr[s,j],v))
        if j>0:
            k=T>=ct[s,j];w=cx[:,s,j]-cx[:,s,j-1];RR[k]=q2m(align(cr[s,j]-cr[s,j-1],w))[k]
        P=cx[:,s,j]+(RR@(o-cr[s,j])[:,None])[...,0]
    elif m['ty']=='susp':
        k=S['sn'].index(p);RR=q2m(align(sr[k,1]-sr[k,0],sx[:,k,1]-sx[:,k,0]));P=sx[:,k].mean(1)+(RR@(o-sr[k].mean(0))[:,None])[...,0]
        g=(T>S['low_t'][k]+3)|((T>S['low_t'][k]+.2)&(sx[:,k,0,2]>72))
        if g.any():h=int(T[g.argmax()]*1000)
    else:k=S['names'].index(p);RR=R[:,k];P=c[:,k]+(RR@(o-C0[k])[:,None])[...,0]
    PW=W(P);Q=m2q(Z@RR);
    for i in range(1,n):
        if (Q[i]*Q[i-1]).sum()<0:Q[i]=-Q[i]
    K=keys(PW,Q,m['r']*.7);
    if len(K)==2 and np.linalg.norm(PW[-1]-PW[0])<.02:K=[0]
    # retire la queue immobile
    while len(K)>1 and np.abs(PW[K[-1]]-PW[K[-2]]).max()<.02 and np.abs(Q[K[-1]]-Q[K[-2]]).max()<.002:K.pop()
    tot+=len(K);last=max(last,T[K[-1]]);e=dict(m=m['name'],y=m['ty'],r=round(m['r'],1),t=[int(round(T[k]*1000)) for k in K],p=[int(x) for k in K for x in np.round(PW[k]*100)],q=[int(x) for k in K for x in np.round(Q[k]*1e4)])
    if h:e['h']=h
    if m['col']:e['c']=1
    if m['ty']=='route':
        i=m['me']['k']+8;e['a']=round(cuts[i]-o[0],2);e['b']=round(cuts[i+1]-o[0],2);e['s']=[round(cuts[i],2),round(cuts[i+1],2)];e['z']=[round(float(np.interp(v,RS,RZ))-float(o[2]),2) for v in e['s']]
        if p in S['rel']:e['l']=int(S['rel'][p]*1000)
    err=np.linalg.norm(PW[0]-W(o));assert err<.05,(p,err)
    out.append(e)
E1=[]
# lampadaires
L=[];rt=[e for e in out if e['y']=='route']
for f in glob.glob('ex/ymap/hei_*.xml'):
    es=ET.parse(f).getroot().find('entities')
    if es is None:continue
    for it in es:
        a=it.findtext('archetypeName').lower()
        if a not in('prop_streetlight_03b','prop_streetlight_03d'):continue
        p=np.array([float(it.find('position').get(k)) for k in'xyz']);q=p[:2]-A;s,t=q@AX,q@LT
        if not(-90<s<430 and abs(t)<24 and p[2]>16):continue
        z,w=-float(it.find('rotation').get('z')),float(it.find('rotation').get('w'));h=math.degrees(2*math.atan2(z,w))%360
        k=next((i for i,e in enumerate(rt) if e['s'][0]<=s<e['s'][1]),-1)
        L.append(dict(m=a,x=[round(v,3) for v in p],h=round(h,2),n=rt[k]['m'] if k>=0 else ''))
print('lampadaires',len(L),[l['n'] for l in L])
# masquage
kw=('_brig','bridge','brsup','test_wire','cablemesh','hdrails');ex={x[2:] if x.startswith('H:') else x for x in 'po1_03_brg_sloda po1_03_brg_slodb ap1_04_cabledummy_slod ap1_04_wiredummy_slod ap1_04_3_slod1 po1_03_light_master2 po1_03_ggcloth po1_03_ggcloth008 po1_03_ggcloth2 po1_03_bcloth2'.split()}
X='0cf30cef 0df754fe 1e0811e1 295424d3 2e190684 424e9a7a 506c5143 5e475e56 66b9e877 7936fd8a 89be20c0 8d98566f a79ac717 a7b5999e b8e12eed cff8636d d189f535 def5d05a e389a482 e8073b60 ea43cedb effb9d7e ff10c54f'.split()
pos={}
for f in glob.glob('ex/ymap/*.xml'):
    if not any(k in os.path.basename(f) for k in('po1_03','ap1_04')):continue
    es=ET.parse(f).getroot().find('entities')
    if es is None:continue
    for it in es:
        a=it.findtext('archetypeName').lower();l=it.findtext('lodLevel')
        if not(a in ex or a[5:] in X and a.startswith('hash_') or a.startswith(('po1_03','ap1_04','hei_')) and any(k in a for k in kw)) or 'SLOD2' in l or 'SLOD3' in l:continue
        pos.setdefault(a,set()).add(tuple(round(float(it.find('position').get(k)),2) for k in'xyz'))
H=[]
for a,v in sorted(pos.items()):
    v=np.array(list(v));c_=v.mean(0);H.append([int(a[5:],16) if a.startswith('hash_') else a]+[round(float(x),1) for x in c_]+[round(float(np.linalg.norm(v-c_,axis=1).max())+4,1)])
for l in L:H.append([l['m']]+[round(v,1) for v in l['x']]+[2.0])
BE=set();import sys,types;sys.modules['bpy']=types.ModuleType('bpy')
from common import bridge_entities
BE={e[0] for e in bridge_entities() if e[0].startswith(('po1_03','ap1_04','hei_po1_03','hei_ap1_04'))}
print('masques',len(H),'non masques mais copies',[b for b in BE if b not in pos],'masques sans copie',[a for a in pos if a not in BE and 'lod' not in a and not a.startswith('hash')])
ev=[[k,int(t*1000)]+[round(float(x),1) for x in W(np.array([p]))[0]]+[round(float(v),1)] for k,t,p,v,_ in S['ev']]
wp=lambda s,t,z:[round(float(x),1) for x in W(np.array([[s,t,z]]))[0]]
expl=[[int((S['TW'][i]+d)*1000)]+wp(s_,t_,z_)+[1] for i,s_ in enumerate((0,339.13)) for z_,d in((26,0),(56,.16),(90,.38)) for t_ in(-17,17)]+[[int(t*1000)]+wp(a,b,z_)+[2] for t,a,b,z_ in[(2.3,14,-12,58),(3.0,38,12,59),(3.9,66,13,60),(4.6,325,-12,60),(5.3,300,12,62),(6.1,262,-12,63)]]
tb=[e['s'] for e in rt if e['p'][2]-e['p'][-1]>1500];bout=[min(v[0] for v in tb),max(v[1] for v in tb)];print('bouts',bout)
print('surface',[e['z'] for e in rt][:4],'rayon max',max(e['r'] for e in out))
json.dump(dict(explosions=expl,fumees=[wp(0,-17,14),wp(0,17,14),wp(339.13,-17,14),wp(339.13,17,14),wp(bout[0]-3,0,np.interp(bout[0],RS,RZ)),wp(bout[1]+3,0,np.interp(bout[1],RS,RZ))],trou=[wp(bout[0]-25,0,20)[:2],wp(bout[1]+25,0,20)[:2]],pieces=out,lampes=L,masques=H,impacts=ev,cassures=[[int(t*1000)]+[round(float(x),1) for x in W(np.array([[s,0,float(np.interp(s,*pickle.load(open('road.pkl','rb'))[:2]))]]))[0]] for t,s in S['brk']]),open('data.json','w'),separators=(',',':'))
print('pieces',len(out),'cles',tot,'fin',last,'Ko',os.path.getsize('data.json')//1024, 'types',{e['y'] for e in out},[e.get('l') for e in rt][:60])
