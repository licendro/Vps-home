import os,re,copy,glob,pickle,shutil,sys,types,struct,numpy as np,xml.etree.ElementTree as ET
sys.modules['bpy']=types.ModuleType('bpy')
D=os.getcwd().replace('\\','/');OUT=D+'/bx/map';shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT);os.makedirs(D+'/bx/ydr2',exist_ok=True)
A=np.array([-548.,-2231.]);B=np.array([-270.4,-2425.8]);AX=(B-A)/np.linalg.norm(B-A);LT=np.array([-AX[1],AX[0]])
W=lambda L:np.concatenate([A+L[...,:1]*AX+L[...,1:2]*LT,L[...,2:3]],-1)
vec=lambda t:np.array([[float(v) for v in l.split(',')] for l in t.strip().splitlines()])
C0,C1=-80.07,419.2;H=' <?xml version="1.0" encoding="UTF-8"?>\n'.strip()+'\n'
def vids(p):return [int(p.get(k)) for k in('v1','v2','v3','v4','v') if p.get(k) is not None]
NCH=8;ED=np.linspace(C0,C1,NCH+1);CH=[[] for _ in range(NCH)]
for f in sorted(glob.glob(D+'/ex/ybn/*.ybn.xml')):
    b=os.path.basename(f)[:-8]
    if not re.fullmatch(r'(hi@)?(hei_)?(po1_03_0|po1_03_4|ap1_04_8|ap1_04_4|ap1_04_5)',b):continue
    t=ET.parse(f);root=t.getroot();comp=root[0];kids=comp.find('Children');tot=n=0;src='hei_' in b
    for ci,c in enumerate(list(kids)):
        P=c.find('Polygons')
        if P is None or not c.findtext('Vertices'):continue
        g=c.find('GeometryCenter');V=vec(c.findtext('Vertices'))+[float(g.get(k)) for k in'xyz'];q=V[:,:2]-A;L=np.column_stack([q@AX,q@LT,V[:,2]]);rm=[]
        for p in list(P):
            v=L[vids(p)];r=float(p.get('radius')or 0);lo,hi=v.min(0)-r,v.max(0)+r
            if hi[0]>C0 and lo[0]<C1 and hi[1]>-26 and lo[1]<26 and (lo[2]>24 or hi[2]>45):rm.append((p,v[:,0].mean()))
        tot+=len(P);n+=len(rm)
        if src and rm:
            idx=np.clip(np.searchsorted(ED,[s for _,s in rm])-1,0,NCH-1)
            for k in set(idx):CH[k].append((c,V,[p for (p,_),i in zip(rm,idx) if i==k]))
        rs=set(id(p) for p,_ in rm);keep=[p for p in P if id(p) not in rs]
        if not keep:kids.remove(c);continue
        tx=P.tail;P.clear();P.tail=tx;P.extend(keep)
    print(b,n,'/',tot,'enfants',len(kids))
    if n:t.write(f'{OUT}/{b}.ybn.xml',encoding='utf-8',xml_declaration=True)
# occluders
for f in glob.glob(D+'/exl/ymap/*occl*.xml'):
    b=os.path.basename(f)[:-9];t=ET.parse(f);r=t.getroot();nb=nm=0
    bo=r.find('boxOccluders')
    for i in list(bo):
        g=lambda k:int(i.find(k).get('value'));p=np.array([g('iCenterX'),g('iCenterY')])/4.;s,l=(p-A)@AX,(p-A)@LT;z=g('iCenterZ')/4
        if -80<s<420 and abs(l)<26 and z+g('iHeight')/8>20:bo.remove(i);nb+=1
    for i in r.find('occludeModels'):
        pass
    om=r.find('occludeModels')
    for i in list(om):
        mn=np.array([float(i.find('bmin').get(k)) for k in'xyz']);mx=np.array([float(i.find('bmax').get(k)) for k in'xyz'])
        S=np.array([[x,y] for x in np.linspace(mn[0],mx[0],9) for y in np.linspace(mn[1],mx[1],9)])-A;s,l=S@AX,S@LT
        if not((s>-80)&(s<420)&(abs(l)<30)).any() or mx[2]<24:continue
        hx=re.sub(r'\s','',i.findtext('verts')or'');by=bytes.fromhex(hx) if re.fullmatch('[0-9A-Fa-f]*',hx) else b''
        nv=int(i.find('numVertsInBytes').get('value'))//12;v=np.frombuffer(by[:nv*12],'<f4').reshape(-1,3);q=v[:,:2]-A;s,l=q@AX,q@LT;h=((s>-80)&(s<420)&(abs(l)<26)&(v[:,2]>24)).sum()
        if h:om.remove(i);nm+=1
    if nb+nm:print(b,'boites',nb,'modeles',nm);t.write(f'{OUT}/{b}.ymap.xml',encoding='utf-8',xml_declaration=True)
# blocs de collision intacts
tp=open(D+'/bx/ydr/jpont_susp_g_p50.ydr.xml',encoding='utf-8').read();v3=lambda n,v:f'<{n} x="{v[0]:.5f}" y="{v[1]:.5f}" z="{v[2]:.5f}" />'
hd=lambda lo,hi:(lambda c:f'{v3("BoxMin",lo)}{v3("BoxMax",hi)}{v3("BoxCenter",c)}{v3("SphereCenter",c)}<SphereRadius value="{np.linalg.norm(hi-c):.4f}" /><Margin value="0.005" /><Volume value="1" /><Inertia x="1" y="1" z="1" /><MaterialIndex value="0" /><MaterialColourIndex value="0" /><ProceduralID value="0" /><RoomID value="0" /><PedDensity value="0" /><UnkFlags value="0" /><PolyFlags value="0" /><UnkType value="1" />')((lo+hi)/2)
COL=[];np_=0
for k,ls in enumerate(CH):
    sm=(ED[k]+ED[k+1])/2;O=W(np.array([[sm,0,60.]]))[0].round(3);its='';LO=np.full(3,1e9);HI=-LO
    for c,V,ps in ls:
        u=sorted({v for p in ps for v in vids(p)});m={a:i for i,a in enumerate(u)};X=V[u]-O;rr=max([float(p.get('radius')or 0) for p in ps]);lo,hi=X.min(0)-rr-.01,X.max(0)+rr+.01;LO=np.minimum(LO,lo);HI=np.maximum(HI,hi);g=(lo+hi)/2;s=''
        for p in ps:
            q=copy.deepcopy(p);q.tail='\n'
            for a in('v1','v2','v3','v4','v'):
                if q.get(a) is not None:q.set(a,str(m[int(q.get(a))]))
            s+=ET.tostring(q,encoding='unicode')
        np_+=len(ps);x=lambda n:ET.tostring(c.find(n),encoding='unicode') if c.find(n) is not None else ''
        vs='\n'.join('%.5f, %.5f, %.5f'%tuple(a) for a in X-g)
        its+=f'<Item type="GeometryBVH">{hd(lo,hi)}<CompositeTransform>\n1 0 0 0\n0 1 0 0\n0 0 1 0\n0 0 0 1\n</CompositeTransform>{x("CompositeFlags1")}{x("CompositeFlags2")}{v3("GeometryCenter",g)}{x("UnkFloat1")}{x("UnkFloat2")}{x("Materials")}{x("MaterialColours")}<Vertices>\n{vs}\n</Vertices><Polygons>\n{s}\n</Polygons></Item>'
    n=f'jpont_col_{k}';ce=(LO+HI)/2;R=float(np.linalg.norm(HI-ce))
    t=tp.replace('jpont_susp_g_p50',n);dt=re.search(r'(<VertexBuffer>.*?<Data>\n)(.*?)(\n</Data>)',t,re.S);ln=[l.split() for l in dt[2].splitlines()[:3]]
    for a,l in enumerate(ln):l[:3]=[('0 0 -3','0.01 0 -3','0 0.01 -3')[a].split()[j] for j in range(3)]
    t=t[:dt.start(2)]+'\n'.join(' '.join(l) for l in ln)+t[dt.end(2):]
    t=re.sub(r'(<IndexBuffer><Data>\n).*?(\n</Data>)',r'\g<1>0 1 2\2',t,flags=re.S);t=re.sub(r'<DrawableModelsMedium>.*?</DrawableModelsMedium>','',t,flags=re.S);t=re.sub('<FlagsMed value="\d+" />','<FlagsMed value="0" />',t);t=re.sub('<LodDistHigh value="\d+" />','<LodDistHigh value="9998" />',t)
    t=re.sub(r'<BoundingSphereCenter.*?/>',v3('BoundingSphereCenter',ce),t);t=re.sub(r'<BoundingSphereRadius.*?/>',f'<BoundingSphereRadius value="{R:.4f}" />',t);t=re.sub(r'<BoundingBoxMin x="[^"]*" y="[^"]*" z="[^"]*" />',v3('BoundingBoxMin',LO),t);t=re.sub(r'<BoundingBoxMax x="[^"]*" y="[^"]*" z="[^"]*" />',v3('BoundingBoxMax',HI),t)
    t=re.sub(r'<Bounds type.*?</Bounds>','',t,flags=re.S).replace('<Lights />',f'<Bounds type="Composite">{hd(LO,HI)}<Children>{its}</Children></Bounds><Lights />')
    open(f'{D}/bx/ydr2/{n}.ydr.xml','w',encoding='utf-8').write(t);COL.append(dict(name=n,lo=LO.tolist(),hi=HI.tolist(),r=R,col=True,pos=O.tolist(),tri=1,low=0))
print('blocs',NCH,'polygones',np_,[sum(len(p) for _,_,p in l) for l in CH]);pickle.dump(COL,open('col.pkl','wb'))
# ytyp + ymap + manifest
META=pickle.load(open('meta.pkl','rb'))
def arch(m,lod):
    c=(np.array(m['lo'])+m['hi'])/2
    return f'<Item type="CBaseArchetypeDef"><lodDist value="{lod}" /><flags value="0" /><specialAttribute value="0" />{v3("bbMin",m["lo"])}{v3("bbMax",m["hi"])}{v3("bsCentre",c)}<bsRadius value="{m["r"]:.4f}" /><hdTextureDist value="100" /><name>{m["name"]}</name><textureDictionary>jdev_pont</textureDictionary><clipDictionary /><drawableDictionary /><physicsDictionary>{m["name"] if m["col"] else ""}</physicsDictionary><assetType>ASSET_TYPE_DRAWABLE</assetType><assetName>{m["name"]}</assetName><extensions /></Item>'
open(OUT+'/jdev_pont.ytyp.xml','w').write(H+f'<CMapTypes><extensions /><archetypes>{"".join([arch(m,2000) for m in META]+[arch(m,500) for m in COL])}</archetypes><name>jdev_pont</name><dependencies /><compositeEntityTypes itemType="CCompositeEntityType" /></CMapTypes>')
lo=np.min([np.array(m['pos'])+m['lo'] for m in COL],0);hi=np.max([np.array(m['pos'])+m['hi'] for m in COL],0)
ent=''.join(f'<Item type="CEntityDef"><archetypeName>{m["name"]}</archetypeName><flags value="1572864" /><guid value="{7100+i}" /><position x="{m["pos"][0]}" y="{m["pos"][1]}" z="{m["pos"][2]}" /><rotation x="0" y="0" z="0" w="1" /><scaleXY value="1" /><scaleZ value="1" /><parentIndex value="-1" /><lodDist value="500" /><childLodDist value="0" /><lodLevel>LODTYPES_DEPTH_ORPHANHD</lodLevel><numChildren value="0" /><priorityLevel>PRI_REQUIRED</priorityLevel><extensions /><ambientOcclusionMultiplier value="255" /><artificialAmbientOcclusion value="255" /><tintValue value="0" /></Item>' for i,m in enumerate(COL))
s=open('t.xml',encoding='utf-8').read();s=re.sub(r'<name>.*?</name>','<name>jdev_pont_col</name>',s,1);s=re.sub(r'<entities>.*?</entities>',lambda _:f'<entities>{ent}</entities>',s,flags=re.S);s=re.sub(r'<contentFlags.*?/>','<contentFlags value="1" />',s)
for t,v in(('streamingExtentsMin',lo-600),('streamingExtentsMax',hi+600),('entitiesExtentsMin',lo),('entitiesExtentsMax',hi)):s=re.sub(f'<{t} .*?/>',v3(t,v),s)
open(OUT+'/jdev_pont_col.ymap.xml','w',encoding='utf-8').write(s)
open(OUT+'/_manifest.ymf.xml','w').write(H+'<CPackFileMetaData><MapDataGroups itemType="CMapDataGroup" /><HDTxdBindingArray itemType="CHDTxdAssetBinding" /><imapDependencies itemType="CImapDependency" /><imapDependencies_2 itemType="CImapDependencies"><Item><imapName>jdev_pont_col</imapName><manifestFlags /><itypDepArray><Item>jdev_pont</Item></itypDepArray></Item></imapDependencies_2><itypDependencies_2 itemType="CItypDependencies" /><Interiors itemType="CInteriorBoundsFiles" /></CPackFileMetaData>')