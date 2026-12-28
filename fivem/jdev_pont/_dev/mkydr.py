# pieces -> ydr.xml (materiaux d'origine, tangentes, LOD, collision integree), ytd, donnees
import sys,types,os,pickle,glob,copy,shutil,numpy as np,xml.etree.ElementTree as ET
sys.modules['bpy']=types.ModuleType('bpy')
from common import *
from cutlib import clean,split
OUT=D+'/bx';shutil.rmtree(OUT,ignore_errors=True)
for k in('ydr','ytd/jdev_pont','misc'):os.makedirs(f'{OUT}/{k}')
d=pickle.load(open(D+'/pieces2.pkl','rb'));PC=d['PC'];DS=d['DS'];RS,RZ,RM=pickle.load(open(D+'/road.pkl','rb'));ZT=lambda s:float(np.interp(s,RS,RZ));MD=lambda s:float(np.interp(s,RS,RM))
key=lambda n,b,t:(n,b,tuple(sorted((a,(v or'').lower()) for a,v in t.items() if v)))
LIB={}
for f in glob.glob(D+'/ex/ydr/*.xml'):
    b=os.path.basename(f)
    if not any(k in b for k in('po1_03','ap1_04')):continue
    r=ET.parse(f).getroot();sg=r.find('ShaderGroup/Shaders')
    if sg is None:continue
    sh=list(sg);use={}
    for g in r.iter('Item'):
        if g.find('ShaderIndex') is None or g.find('VertexBuffer/Layout') is None:continue
        i=int(g.find('ShaderIndex').get('value'));lay=[c.tag for c in g.find('VertexBuffer/Layout')];use.setdefault(i,(lay,g.findtext('VertexBuffer/Data') or g.findtext('VertexBuffer/Data2') or ''))
    for i,s in enumerate(sh):
        if i not in use or not s.findtext('FileName'):continue
        t={p.get('name'):p.findtext('Name') for p in s.find('Parameters') if p.get('type')=='Texture'};k=key(s.findtext('Name'),s.find('RenderBucket').get('value'),t)
        if k in LIB:continue
        lay,data=use[i];W={'Position':3,'Normal':3,'Tangent':4}
        o=0;cols={}
        A_=np.array([[float(x) for x in l.split()] for l in data.strip().splitlines()[:4000]])
        for c in lay:
            w=4 if c.startswith('Colour') else 2 if c.startswith('TexCoord') else W[c]
            if c.startswith('Colour'):cols[c]=np.round(np.median(A_[:,o:o+w],0)).astype(int)
            o+=w
        LIB[k]=(s,lay,cols)
print('materiaux connus',len(LIB))
used={};miss=set()
def shader(sd):
    k=key(sd['name'],sd['bucket'],sd['tex'])
    if k in LIB:return k
    dn=(sd['tex'].get('DiffuseSampler')or'').lower()
    c=[q for q in LIB if dict(q[2]).get('DiffuseSampler')==dn]
    if c:miss.add((k[0],dn,'->',c[0][0]));return c[0]
    b=next(q for q in LIB if q[0]=='default' and q[1]=='0')
    s=copy.deepcopy(LIB[b][0])
    for p in s.find('Parameters'):
        if p.get('name')=='DiffuseSampler':p.find('Name').text=dn
    k2=('default','0',(('DiffuseSampler',dn),));LIB[k2]=(s,LIB[b][1],LIB[b][2]);miss.add((k[0],dn,'neuf'));return k2
def tang(P,N,U,I):
    e1=P[I[:,1]]-P[I[:,0]];e2=P[I[:,2]]-P[I[:,0]];a=U[I[:,1]]-U[I[:,0]];b=U[I[:,2]]-U[I[:,0]];r=a[:,0]*b[:,1]-a[:,1]*b[:,0];r=np.where(abs(r)<1e-9,1e-9,r)[:,None]
    t=(e1*b[:,1:2]-e2*a[:,1:2])/r;bt=(e2*a[:,0:1]-e1*b[:,0:1])/r;T=np.zeros_like(P);B=np.zeros_like(P)
    nz=lambda v:v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-9)
    t=nz(t);bt=nz(bt)
    for k in range(3):np.add.at(T,I[:,k],t);np.add.at(B,I[:,k],bt)
    T-=N*(N*T).sum(1,keepdims=True);bad=np.linalg.norm(T,axis=1)<1e-4;T[bad]=np.cross(N[bad],[.3,.5,.81]);T=nz(T);w=np.where((np.cross(N,T)*B).sum(1)<0,-1.,1.);return np.column_stack([T,w])
def geom(si,k,P,N,U,I):
    s,lay,cols=LIB[k];C=[];F=[];layx=''.join(f'<{c} />' for c in lay)
    U=U.copy();U[:,1]=1-U[:,1]
    A_=np.column_stack([P,N,U]);_,u,v=np.unique(np.round(A_,4),axis=0,return_index=True,return_inverse=True);v=v.ravel();P,N,U=P[u],N[u],U[u];I=v[I];I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]
    if not len(I):return '',0
    assert len(P)<65535
    for c in lay:
        if c=='Position':C.append(P);F+=['%.4f']*3
        elif c=='Normal':C.append(N);F+=['%.4f']*3
        elif c=='Tangent':C.append(tang(P,N,U,I));F+=['%.4f']*3+['%.0f']
        elif c.startswith('Colour'):C.append(np.tile(cols[c],(len(P),1)));F+=['%d']*4
        elif c.startswith('TexCoord'):C.append(U);F+=['%.4f']*2
        else:raise Exception(c)
    M=np.column_stack(C);f=' '.join(F);data='\n'.join(f%tuple(r) for r in M);lo,hi=P.min(0),P.max(0)
    q=lambda n,v:f'<{n} x="{v[0]:.4f}" y="{v[1]:.4f}" z="{v[2]:.4f}" w="{v[0]:.4f}" />'
    return f'<Item><ShaderIndex value="{si}" />{q("BoundingBoxMin",lo)}{q("BoundingBoxMax",hi)}<VertexBuffer><Flags value="0" /><Layout type="GTAV1">{layx}</Layout><Data>\n{data}\n</Data></VertexBuffer><IndexBuffer><Data>\n{" ".join(map(str,I.ravel()))}\n</Data></IndexBuffer></Item>',len(I)
v3=lambda n,v:f'<{n} x="{v[0]:.5f}" y="{v[1]:.5f}" z="{v[2]:.5f}" />'
F1='MAP_DYNAMIC, MAP_ANIMAL, MAP_COVER, MAP_VEHICLE'
F2='VEHICLE_NOT_BVH, VEHICLE_BVH, PED, RAGDOLL, ANIMAL, ANIMAL_RAGDOLL, OBJECT, PLANT, PROJECTILE, EXPLOSION, FORKLIFT_FORKS, TEST_WEAPON, TEST_CAMERA, TEST_AI, TEST_SCRIPT, TEST_VEHICLE_WHEEL, GLASS'
def head(lo,hi,vol=1,ut=1):
    c=(np.array(lo)+hi)/2;return f'{v3("BoxMin",lo)}{v3("BoxMax",hi)}{v3("BoxCenter",c)}{v3("SphereCenter",c)}<SphereRadius value="{np.linalg.norm(np.array(hi)-c):.4f}" /><Margin value="0.005" /><Volume value="{vol}" /><Inertia x="1" y="1" z="1" /><MaterialIndex value="0" /><MaterialColourIndex value="0" /><ProceduralID value="0" /><RoomID value="0" /><PedDensity value="0" /><UnkFlags value="0" /><PolyFlags value="0" /><UnkType value="{ut}" />'
def bound(prisms):
    """prisms: liste (8 sommets bas(4)+haut(4), materiau)"""
    V=[];T=[]
    for q,m in prisms:
        o=len(V);V+=list(q)
        for a,b,c in((0,2,1),(0,3,2),(4,5,6),(4,6,7),(0,1,5),(0,5,4),(1,2,6),(1,6,5),(2,3,7),(2,7,6),(3,0,4),(3,4,7)):T.append((m,o+a,o+b,o+c))
    V=np.array(V);lo,hi=V.min(0)-.01,V.max(0)+.01;g=(lo+hi)/2;W=V-g
    mat=lambda t:f'<Item><Type value="{t}" /><ProceduralID value="0" /><RoomID value="0" /><PedDensity value="0" /><Flags>NONE</Flags><MaterialColourIndex value="0" /><Unk value="0" /></Item>'
    vs='\n'.join('%.4f, %.4f, %.4f'%tuple(p) for p in W);ps='\n'.join(f'<Triangle m="{m}" v1="{a}" v2="{b}" v3="{c}" f1="0" f2="0" f3="0" />' for m,a,b,c in T)
    return f'<Bounds type="Composite">{head(lo,hi)}<Children><Item type="GeometryBVH">{head(lo,hi)}<CompositeTransform>\n1 0 0 0\n0 1 0 0\n0 0 1 0\n0 0 0 1\n</CompositeTransform><CompositeFlags1>{F1}</CompositeFlags1><CompositeFlags2>{F2}</CompositeFlags2>{v3("GeometryCenter",g)}<UnkFloat1 value="7.62962742E-08" /><UnkFloat2 value="0.0025" /><Materials>{mat(1)}{mat(55)}</Materials><Vertices>\n{vs}\n</Vertices><Polygons>\n{ps}\n</Polygons></Item></Children></Bounds>'
def box(x0,x1,y0,y1,z0,z1,m=0):return (np.array([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],float),m)
def slab(a,b,o):
    r=[];n=max(1,int(round((b-a)/4.7)));x=np.linspace(a,b,n+1);o=np.array(o)
    for u,v in zip(x[:-1],x[1:]):
        zu,zv=ZT(u),ZT(v)
        def pr(y0,y1,lo,hi,m):r.append((np.array([[u,y0,zu+lo],[v,y0,zv+lo],[v,y1,zv+lo],[u,y1,zu+lo],[u,y0,zu+hi],[v,y0,zv+hi],[v,y1,zv+hi],[u,y1,zu+hi]])-o,m))
        pr(-13.9,13.9,-.7,0,0);pr(-13.9,-13.3,0,1.1,0);pr(13.3,13.9,0,1.1,0)
        h=MD((u+v)/2)
        if h>.15:pr(-.35,.35,0,h,0)
    return r
def drawable(name,geoms,o,col,lod=9998,med=0):
    o=np.array(o,float);G={}
    for sd,P,N,U,I in geoms:
        if len(I):G.setdefault(shader(sd),[]).append((P-o,N,U,I))
    ks=sorted(G,key=lambda k:(int(k[1]),k));H=[];L=[];nt=nl=0;lo=np.full(3,1e9);hi=-lo
    for si,k in enumerate(ks):
        used[k]=1;x=G[k];n=np.cumsum([0]+[len(g[0]) for g in x]);P,N,U=(np.concatenate([g[j] for g in x]) for j in range(3));I=np.concatenate([g[3]+n[j] for j,g in enumerate(x)])
        N=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6);q=P[I];lo=np.minimum(lo,q.min((0,1)));hi=np.maximum(hi,q.max((0,1)))
        t,c=geom(si,k,P,N,U,I)
        if not c:continue
        H.append(t);nt+=c
        ar=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)/2;m=(ar>.12)&(int(k[1])==0)
        if m.any():
            t,c=geom(si,k,P,N,U,I[m]);L.append(t);nl+=c
    c=(lo+hi)/2;r=np.linalg.norm(hi-c);mod=lambda n,g:f'<{n}><Item><RenderMask value="255" /><Flags value="0" /><HasSkin value="0" /><BoneIndex value="0" /><Unknown1 value="0" /><Geometries>{"".join(g)}</Geometries></Item></{n}>'
    sh=''.join(ET.tostring(LIB[k][0],encoding='unicode') for k in ks);two=bool(L)
    x=f'<?xml version="1.0" encoding="UTF-8"?>\n<Drawable><Name>{name}.#dr</Name>{v3("BoundingSphereCenter",c)}<BoundingSphereRadius value="{r:.4f}" />{v3("BoundingBoxMin",lo)}{v3("BoundingBoxMax",hi)}<LodDistHigh value="{170 if two else 9998}" /><LodDistMed value="9998" /><LodDistLow value="9998" /><LodDistVlow value="9998" /><FlagsHigh value="{len(H)}" /><FlagsMed value="{len(L)}" /><FlagsLow value="0" /><FlagsVlow value="0" /><ShaderGroup><Shaders>{sh}</Shaders></ShaderGroup>{mod("DrawableModelsHigh",H)}{mod("DrawableModelsMedium",L) if two else ""}{bound(col) if col else ""}<Lights /></Drawable>'
    open(f'{OUT}/ydr/{name}.ydr.xml','w',encoding='utf-8').write(x);return dict(name=name,lo=lo.tolist(),hi=hi.tolist(),r=float(r),tri=nt,low=nl,geo=len(H),col=bool(col))
META=[];c0,c1=d['cuts'][0],d['cuts'][-1]
short=lambda n:'jpont_'+n.replace('fixe_','fx_').replace('+','p').replace('-','m')
def run(n,g,o,ty,me,col):
    m=drawable(short(n),g,o,col);m.update(piece=n,o=[float(v) for v in o],ty=ty,me=me);META.append(m)
for n,(ty,me,o,g) in PC.items():
    if not sum(len(x[4]) for x in g):continue
    if ty=='fixe' and n.startswith('fixe'):
        w=n.endswith('ouest');lims=[(-420,-300),(-300,-190),(-190,c0)] if w else [(c1,540),(540,670),(670,800)]
        T=[(x,x[1][x[4]].mean(1)[:,0]) for x in g]
        for i,(a,b) in enumerate(lims):
            lo=-1e9 if i==0 else a;hi=1e9 if i==2 else b
            q=[clean((x[0],x[1],x[2],x[3],x[4][(c>=lo)&(c<hi)])) for x,c in T];q=[x for x in q if len(x[4])]
            if not q:continue
            m=(max(a,-420)+min(b,800))/2;oo=(m,0,ZT(m));col=None
            if w and i==2:col=slab(c0-34,c0,oo)
            if not w and i==0:col=slab(c1,c1+34,oo)
            run(f'{n}_{i}',q,oo,ty,me,col)
        continue
    col=None
    if ty=='route':col=slab(d['cuts'][me['k']+8],d['cuts'][me['k']+9],o)
    if n.startswith('socle'):
        s0=0 if n[-1]=='0' else 339.13;o=(s0,0,12.);col=[box(-4,4,y-2.6,y+2.6,-14,12,1) for y in(-16.5,16.5)]
    if ty=='pilier':
        P=np.concatenate([x[1] for x in g])-np.array(o);col=[box(-3.2,3.2,-1.6,1.6,P[:,2].min(),P[:,2].max(),1)]
    run(n,g,o,ty,me,col)
print('remplaces',miss);print(len(META),'pieces',sum(m['tri'] for m in META),'tri',sum(m['low'] for m in META),'lod, geometries',sum(m['geo'] for m in META))
# textures
import re
names=set()
for k in used:
    for p in LIB[k][0].find('Parameters'):
        if p.get('type')=='Texture' and p.findtext('Name'):names.add(p.findtext('Name').lower())
it='';tot=0;abs_=[]
for n in sorted(names):
    f=TEX.get(n)
    if not f:abs_.append(n);continue
    f=D+'/'+f.replace('\\','/');b=open(f,'rb').read();h,w=np.frombuffer(b[12:20],'<u4');mp=int(np.frombuffer(b[28:32],'<u4')[0]);cc=b[84:88];
    if w*h>=2048*1024 and mp>2 and cc in(b'DXT1',b'DXT5',b'DXT3',b'ATI2',b'ATI1'): # allege : retire le plus grand mip
        bs=8 if cc in(b'DXT1',b'ATI1') else 16;sk=max(1,w//4)*max(1,h//4)*bs;w,h,mp=w//2,h//2,mp-1;hd=bytearray(b[:128]);hd[12:20]=np.array([h,w],'<u4').tobytes();hd[20:24]=np.array([max(1,w//4)*max(1,h//4)*bs],'<u4').tobytes();hd[28:32]=np.array([mp],'<u4').tobytes();b=bytes(hd)+b[128+sk:]
    tot+=len(b)
    fm={b'DXT1':'D3DFMT_DXT1',b'DXT3':'D3DFMT_DXT3',b'DXT5':'D3DFMT_DXT5',b'ATI1':'D3DFMT_ATI1',b'ATI2':'D3DFMT_ATI2'}.get(cc,'D3DFMT_A8R8G8B8')
    open(f'{OUT}/ytd/jdev_pont/{n}.dds','wb').write(b)
    it+=f'<Item><Name>{n}</Name><Unk32 value="128" /><Usage>DIFFUSE</Usage><UsageFlags>UNK24</UsageFlags><ExtraFlags value="0" /><Width value="{w}" /><Height value="{h}" /><MipLevels value="{max(mp,1)}" /><Format>{fm}</Format><FileName>{n}.dds</FileName></Item>'
open(OUT+'/ytd/jdev_pont.ytd.xml','w').write(f'<?xml version="1.0" encoding="UTF-8"?>\n<TextureDictionary>{it}</TextureDictionary>')
print('textures',len(names),'absentes',abs_,tot/1e6,'Mo');pickle.dump(META,open(D+'/meta.pkl','wb'))
