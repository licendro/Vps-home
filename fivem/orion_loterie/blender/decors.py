"""Rendu 3D des titres et objets des tickets (fond transparent). decors.py <jeu> <dossier> [échantillons]"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,math,random; from mathutils import Vector,Matrix
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'polices/'); jeu,SORTIE=sys.argv[1],sys.argv[2]; R=random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
def mat(n,c,m=0,r=.25,e=0,coat=0,trans=0):
    x=bpy.data.materials.new(n); x.use_nodes=True; p=x.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*c,1); p.inputs['Metallic'].default_value=m; p.inputs['Roughness'].default_value=r; p.inputs['Coat Weight'].default_value=coat; p.inputs['Transmission Weight'].default_value=trans
    if e: p.inputs['Emission Color'].default_value=(*c,1); p.inputs['Emission Strength'].default_value=e
    return x
OR=mat('or',(1,.62,.12),1,.16); ORC=mat('orc',(1,.78,.3),1,.12); BL=mat('blanc',(.95,.95,.95),0,.2,0,1); RO=mat('rouge',(.8,.01,.03),0,.2,0,1); NO=mat('noir',(.006,.006,.008),0,.5,0,.15); AC=mat('acier',(.72,.74,.8),1,.2); VI=mat('violet',(.2,.03,.5),0,.2,0,1); CY=mat('cyan',(0,.55,.75),0,.2,0,1); JA=mat('jaune',(1,.62,0),0,.2,0,1); VE=mat('vert',(.02,.4,.1),0,.35,0,.4); VC=mat('vertc',(.12,.62,.12),0,.35,0,.4); BO=mat('bois',(.32,.15,.05),0,.5); OG=mat('orange',(1,.25,.01),0,.2,0,1); BI=mat('billet',(.35,.55,.3),0,.6); FO=mat('fonce',(.05,.02,.12),0,.3,0,1)
def obj(me,m,loc=(0,0,0),rot=(0,0,0),bev=0,lisse=True):
    o=bpy.data.objects.new('o',me); S.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; me.materials.append(m)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'; b.harden_normals=False
    for p in me.polygons: p.use_smooth=lisse
    return o
import bmesh
def prim(f,m,loc=(0,0,0),rot=(0,0,0),bev=0,**k):
    b=bmesh.new(); getattr(bmesh.ops,'create_'+f)(b,**k); me=bpy.data.meshes.new('m'); b.to_mesh(me); b.free(); o=obj(me,m,loc,rot,bev); me.set_sharp_from_angle(angle=.6); return o
def boite(m,d,loc,rot=(0,0,0),bev=.02):
    o=prim('cube',m,loc,rot,bev,size=1); o.scale=(1,1,1); o.data.transform(Matrix.Diagonal((*d,1))); return o
def cyl(m,r,h,loc,rot=(0,0,0),bev=.02,n=64,r2=None): return prim('cone',m,loc,rot,bev,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h)
def texte(t,f,taille,loc,face,cote,ep=.12,rot=(0,0,0),contour=None,arc=0,larg=1):
    """lettres en relief ; contour = matière d'un second texte plus gros derrière"""
    out=[]; taille*={'vespucci':.86}.get(jeu,.82)
    for k,(m,off,e,dz) in enumerate([(face,0,ep,0)]+([(contour,.055*taille,ep*.8,-ep*.9)] if contour else [])):
        c=bpy.data.curves.new('t','FONT'); c.body=t; c.font=bpy.data.fonts.load(D+f+'.ttf'); c.size=taille; c.extrude=e; c.bevel_depth=.022*taille; c.bevel_resolution=4; c.offset=off; c.align_x='CENTER'; c.resolution_u=12
        o=bpy.data.objects.new('t',c); S.collection.objects.link(o); o.location=(loc[0],loc[1],loc[2]+dz); o.rotation_euler=rot; o.scale.x=larg
        c.materials.append(m); c.materials.append(cote)
        if arc:
            d=bpy.data.objects.new('d',None)
            bpy.context.view_layer.update(); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); o=obj(me,m,(loc[0],loc[1],loc[2]+dz),rot,0,False) if False else bpy.data.objects.new('t',me); 
            S.collection.objects.link(o) if o.name not in S.collection.objects else 0; o.location=(loc[0],loc[1],loc[2]+dz); o.rotation_euler=rot; o.scale.x=larg
            for v in me.vertices: v.co.y-=arc*v.co.x**2
        out.append(o)
    return out
def piece(x,y,z,r=.2,rot=None): 
    rot=rot or (R.uniform(-.9,.9),R.uniform(-.9,.9),R.uniform(0,6)); cyl(OR,r,r*.18,(x,y,z),rot,.012); a=cyl(ORC,r*.76,r*.21,(x,y,z),rot,.01); 
    c=bpy.data.curves.new('s','FONT'); c.body='$'; c.font=bpy.data.fonts.load(D+'rubik9.ttf'); c.size=r*1.35; c.extrude=r*.13; c.bevel_depth=.006; c.align_x='CENTER'; c.align_y='CENTER'; o=bpy.data.objects.new('s',c); S.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=rot; c.materials.append(OR)
def lingot(x,y,z,rz=0,m=OR,k=1,rx=0):
    b=bmesh.new(); L,W,Hh=1.0*k,.42*k,.26*k; t=.78
    v=[b.verts.new(p) for p in [(-L/2,-W/2,0),(L/2,-W/2,0),(L/2,W/2,0),(-L/2,W/2,0),(-L/2*.88,-W/2*t,Hh),(L/2*.88,-W/2*t,Hh),(L/2*.88,W/2*t,Hh),(-L/2*.88,W/2*t,Hh)]]
    for f in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]: b.faces.new([v[i] for i in f])
    me=bpy.data.meshes.new('l'); b.to_mesh(me); b.free(); return obj(me,m,(x,y,z),(rx,0,rz),.03*k)
S.render.film_transparent=True; S.render.engine='CYCLES'; S.cycles.samples=int((sys.argv[3:] or [40])[0]); S.cycles.use_denoising=True; S.view_settings.view_transform='Standard'; S.render.image_settings.color_mode='RGBA'
# monde : bandes claires pour des reflets de métal bien nets
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; T=w.node_tree; g=T.nodes.new('ShaderNodeTexGradient'); r=T.nodes.new('ShaderNodeValToRGB'); tc=T.nodes.new('ShaderNodeTexCoord'); mp=T.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,math.radians(90),0); mp.inputs['Location'].default_value=(.5,0,0); mp.inputs['Scale'].default_value=(.5,.5,.5)
T.links.new(tc.outputs['Generated'],mp.inputs[0]); T.links.new(mp.outputs[0],g.inputs[0]); T.links.new(g.outputs['Color'],r.inputs[0]); T.links.new(r.outputs[0],T.nodes['Background'].inputs[0])
e=r.color_ramp.elements; e[0].color=(1.2,1.2,1.25,1); e[1].color=(1.5,1.4,1.3,1)
for p,c in ((.3,.55),(.42,.12),(.5,.05),(.56,.9),(.7,1.1)): q=e.new(p); q.color=(c,c,c*1.03,1)
def lum(loc,en,t,c=(1,1,1)):
    l=bpy.data.lights.new('l','AREA'); l.energy=en; l.size=t; l.color=c; o=bpy.data.objects.new('l',l); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler()
lum((-4,3,7),130,3); lum((5,-2,6),60,2,(1,.85,.7)); lum((0,6,4),60,4); T.nodes['Background'].inputs[1].default_value=.62
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); S.collection.objects.link(o); S.camera=o; c.type='PERSP'; c.lens=70; o.location=(0,-1.2,15.5); o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
# repère : image 1050×600 → x ±4.0 , y ±2.28 au plan z=0
X=lambda px:(px-525)/131.2; Y=lambda py:(300-py)/131.2
if jeu=='coffre':
    texte("LE COFFRE",'titan',.8,(X(236),Y(84),.3),ORC,OR,.13,(0,0,.035),NO)
    texte("D'ÉTAT",'titan',1.08,(X(236),Y(188),.3),BL,AC,.13,(0,0,.035),NO)
    cx,cy=X(262),Y(392)
    cyl(FO,1.18,.2,(cx,cy,-.75)); 
    b=prim('cone',AC,(cx,cy,-.45),(0,0,0),.05,cap_ends=False,segments=96,radius1=1.3,radius2=1.3,depth=.4); so=b.modifiers.new('s','SOLIDIFY'); so.thickness=.24
    for i in range(16): a=i*math.tau/16; cyl(OR,.055,.1,(cx+1.19*math.cos(a),cy+1.19*math.sin(a),-.22))
    # porte entrouverte vers la gauche
    q=Matrix.Translation((cx-1.15,cy,-.1))@Matrix.Rotation(math.radians(-58),4,'Y')@Matrix.Translation((1.05,0,0))
    def P(o): o.matrix_world=q@Matrix.Translation(o.location)@o.rotation_euler.to_matrix().to_4x4()
    for f in [cyl(AC,1.05,.26,(0,0,.1),bev=.05),cyl(RO,.82,.08,(0,0,.25),bev=.02),cyl(OR,.2,.24,(0,0,.33),bev=.03)]+[cyl(ORC,.045,1.05,(0,0,.42),(math.pi/2,0,a)) for a in (0,1.047,2.094)]+[prim('uvsphere',OR,(.52*math.cos(a),.52*math.sin(a),.42),u_segments=24,v_segments=12,radius=.085) for a in [i*1.047+math.pi/2 for i in range(6)]]: P(f)
    for x,y,z,a in ((.05,-.55,-.5,.1),(.5,-.5,-.45,-.2),(.28,-.28,-.3,.05)): lingot(cx+x,cy+y,z+.1,a,k=.8,rx=.5)
    for i in range(70): a,rr=R.uniform(0,6.28),R.uniform(0,.95); x,y=cx+.35+rr*math.cos(a)*1.25,cy-.75+rr*math.sin(a)*.5; piece(min(x,X(425)),y,.15+R.uniform(0,.5)-rr*.2,R.uniform(.15,.2))
    for x,y,s in ((395,300,.17),(420,250,.14),(60,250,.16),(35,330,.14),(425,350,.15)): piece(X(x),Y(y),1,s)
elif jeu=='vespucci':
    texte("SOLEIL DE",'luckiest',.66,(X(214),Y(76),.3),BL,CY,.1,(0,0,.05),VI)
    texte("VESPUCCI",'luckiest',1.05,(X(236),Y(172),.35),JA,OG,.14,(0,0,.05),VI)
    def palme(x,y,h,k,inc):
        for i in range(12): t=i/11; cyl(BO,.1*k*(1.25-t*.5),h/9,(x+inc*t*t,y+h*t,-.5),(math.pi/2,0,0),.01,20,r2=.085*k*(1.3-t*.5)) if False else prim('cone',BO,(x+inc*t*t,y+h*t,-.4),(-math.pi/2,0,0),.008,cap_ends=True,segments=20,radius1=.09*k*(1.4-t*.5),radius2=.12*k*(1.4-t*.5),depth=h/10)
        for a in [i*math.tau/9+.2 for i in range(9)]:
            b=bmesh.new(); n=12; L=1.25*k; pr=None
            for i in range(n+1):
                t=i/n; w_=.2*k*math.sin(math.pi*min(1,t*.92+.08))**.7*(1 if i%2 else .72); px=L*t; pz=.35*k*math.sin(t*2.6)*.6; py=-.55*k*t*t*(1.1 if math.sin(a)<.3 else .8)
                row=[b.verts.new((px*math.cos(a)-w_*math.sin(a)*s, px*math.sin(a)*.75+w_*math.cos(a)*s+py, pz-abs(s)*.06)) for s in (-1,0,1)]
                if pr:
                    for j in (0,1): b.faces.new((pr[j],row[j],row[j+1],pr[j+1]))
                pr=row
            me=bpy.data.meshes.new('p'); b.to_mesh(me); b.free(); o=obj(me,VE if int(a*3)%2 else VC,(x+inc,y+h,-.3)); o.modifiers.new('s','SOLIDIFY').thickness=.02
        for a in (0,2,4): prim('uvsphere',BO,(x+inc+.1*k*math.cos(a),y+h-.1*k,-.1+.08*math.sin(a)),u_segments=24,v_segments=16,radius=.12*k)
    palme(X(98),Y(590),1.6,.8,-.05); 
    # ballon de plage
    bx,by=X(372),Y(505); o=prim('uvsphere',BL,(bx,by,.25),(.5,.35,.3),u_segments=48,v_segments=32,radius=.56)
    for m in (RO,JA,CY): o.data.materials.append(m)
    for p in o.data.polygons: a=math.atan2(p.center.y,p.center.x); k=int((a+math.pi)/math.tau*6)%6; p.material_index=[0,1,0,2,0,3][k] if abs(p.center.z)<.53 else 0
    # noix de coco et paille
    q=(X(232),Y(470),.1); prim('uvsphere',BO,q,u_segments=48,v_segments=32,radius=.6); cyl(BL,.5,.12,(q[0],q[1]+.36,q[2]+.28),(-.95,0,0),.03); cyl(mat('lait',(.98,.95,.85),0,.2),.43,.13,(q[0],q[1]+.37,q[2]+.29),(-.95,0,0),.02)
    for i in range(7): cyl(RO if i%2 else BL,.05,.14,(q[0]+.17+i*.045,q[1]+.52+i*.115,q[2]+.45),(-math.pi/2,0,-.37),.005)
    cyl(OG,.3,.05,(q[0]-.3,q[1]+.62,q[2]+.5),(.2,.3,0),.02); cyl(JA,.24,.056,(q[0]-.3,q[1]+.62,q[2]+.5),(.2,.3,0),.01)
    for x,y,s in ((420,420,.17),(290,570,.18),(150,570,.17),(425,560,.19),(395,300,.15),(110,330,.14)): piece(X(x),Y(y),.8,s)
elif jeu=='lingot':
    texte("LINGOT",'rubik9',.92,(X(236),Y(96),.3),ORC,OR,.14,(0,0,0),NO)
    texte("NOIR",'rubik9',1.22,(X(236),Y(206),.3),NO,OR,.14,(0,0,0),ORC)
    for n,(k,y) in enumerate(((4,560),(3,502),(2,445),(1,388))):
        for i in range(k): lingot(X(242)+(i-(k-1)/2)*.79,Y(y),.0-n*.12,0,NO if (n,i) in((0,1),(1,2),(2,0)) else OR,.77,rx=-math.pi/2+.62) 
    for x,y,s in ((52,300,.2),(425,320,.18),(40,420,.16),(428,430,.17),(90,260,.13)): piece(X(x),Y(y),.9,s)
else:
    texte("GRAND",'titan',.88,(X(232),Y(88),.3),BL,AC,.13,(0,0,.03),NO)
    texte("TIRAGE",'titan',1.0,(X(238),Y(190),.35),JA,OG,.14,(0,0,.03),NO)
    for x,y,r_,m,n in ((132,372,.62,RO,'7'),(258,340,.5,JA,'21'),(372,392,.56,CY,'12'),(222,478,.68,OG,'5'),(86,500,.5,VC,'33'),(356,520,.6,VI,'9'),(150,556,.36,CY,'18'),(440,480,.36,RO,'2'),(420,300,.3,JA,'40')):
        p=(X(x),Y(y),R.uniform(0,.3)); o=prim('uvsphere',m,p,u_segments=64,v_segments=60,radius=r_); o.data.materials.append(BL)
        for f in o.data.polygons: f.material_index=int(f.center.z>r_*.83)
        a=R.uniform(-.3,.3); d=Matrix.Rotation(a,3,'Z')
        c=bpy.data.curves.new('n','FONT'); c.body=n; c.font=bpy.data.fonts.load(D+'rubik9.ttf'); c.size=r_*.78; c.extrude=.01; c.align_x='CENTER'; c.align_y='CENTER'; o=bpy.data.objects.new('n',c); S.collection.objects.link(o); o.location=(p[0],p[1],p[2]+r_*1.005); o.rotation_euler=(0,0,a); c.materials.append(NO)
S.render.resolution_x,S.render.resolution_y=1400,800; S.render.filepath=os.path.abspath(os.path.join(SORTIE,f'hero_{jeu}.png')); bpy.ops.render.render(write_still=True)
