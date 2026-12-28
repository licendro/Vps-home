import bpy,pickle,os,numpy as np,math
D=os.path.dirname(os.path.abspath(__file__))
A=np.array([-548.,-2231.]);B=np.array([-270.4,-2425.8]);AX=(B-A)/np.linalg.norm(B-A);SPAN=float(np.linalg.norm(B-A));LT=np.array([-AX[1],AX[0]])
def to_local(P): d=P[:,:2]-A; return np.column_stack([d@AX,d@LT,P[:,2]])
def rot_local(N): return np.column_stack([N[:,:2]@AX,N[:,:2]@LT,N[:,2]])
def qrot(q,P):
    x,y,z,w=-q[0],-q[1],-q[2],q[3]; u=np.array([x,y,z]); return P+2*np.cross(u,np.cross(u,P)+w*P)
E_,M_=pickle.load(open(D+'/bridge.pkl','rb')); TEX=pickle.load(open(D+'/tex.pkl','rb'))
_m={}
def clear():
    bpy.data.batch_remove(list(bpy.data.objects)); bpy.data.batch_remove(list(bpy.data.meshes))
def material(sh):
    t=sh['tex'];d=t.get('DiffuseSampler') or '';n=t.get('BumpSampler') or '';f=sh['name'];key=(d,n,f)
    if key in _m: return _m[key]
    m=bpy.data.materials.new((d or 'x')[:50]);m.use_nodes=True;nt=m.node_tree
    b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Roughness'].default_value=.65;b.inputs['Metallic'].default_value=0
    def img(name,nc=False):
        i=bpy.data.images.load(os.path.abspath(D+'/'+TEX[name]),check_existing=True)
        if nc:i.colorspace_settings.name='Non-Color'
        x=nt.nodes.new('ShaderNodeTexImage');x.image=i;return x
    if d in TEX:
        i=img(d);nt.links.new(i.outputs['Color'],b.inputs['Base Color'])
        if any(k in f for k in('cutout','alpha','decal','trees','cable','emissive')) or sh['bucket']!='0':
            nt.links.new(i.outputs['Alpha'],b.inputs['Alpha'])
    else: b.inputs['Base Color'].default_value=(.12,.12,.12,1) if 'road' in d else (.1,.1,.1,1)
    if n in TEX:
        i=img(n,True);nm=nt.nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=.6
        nt.links.new(i.outputs['Color'],nm.inputs['Color']);nt.links.new(nm.outputs['Normal'],b.inputs['Normal'])
    _m[key]=m;return m
def soup(e):
    """liste (shader dict, P local, N, UV, I) d'une entite"""
    n,pos,q,sc,*_=e;o=[]
    for g in M_[n]['geoms']:
        P=to_local(qrot(q,g['Position']*np.array([sc,sc,1]))+np.array(pos));N=rot_local(qrot(q,g['Normal'])) if 'Normal' in g else np.zeros_like(P)
        uv=g.get('TexCoord0');uv=np.zeros((len(P),2)) if uv is None else uv.copy();uv[:,1]=1-uv[:,1]
        o.append((M_[n]['shaders'][g['shader']],P,N,uv,g['I']))
    return o
def mesh_obj(name,geoms,origin=(0,0,0),coll=None):
    """geoms: [(shader,P,N,UV,I)] -> objet"""
    geoms=[g for g in geoms if len(g[4])]
    P=np.concatenate([g[1] for g in geoms])-np.array(origin);N=np.concatenate([g[2] for g in geoms]);U=np.concatenate([g[3] for g in geoms])
    I=[];o=0;mi=[]
    mats=[]
    for g in geoms:
        I.append(g[4]+o);o+=len(g[1]);m=material(g[0])
        if m not in mats:mats.append(m)
        mi.append(np.full(len(g[4]),mats.index(m)))
    I=np.concatenate(I);mi=np.concatenate(mi)
    me=bpy.data.meshes.new(name);me.vertices.add(len(P));me.vertices.foreach_set('co',P.astype(np.float32).ravel())
    me.loops.add(I.size);me.loops.foreach_set('vertex_index',I.ravel().astype(np.int32));me.polygons.add(len(I))
    me.polygons.foreach_set('loop_start',np.arange(0,I.size,3,dtype=np.int32));me.polygons.foreach_set('material_index',mi.astype(np.int32))
    for m in mats:me.materials.append(m)
    me.uv_layers.new(name='UV').data.foreach_set('uv',U[I.ravel()].astype(np.float32).ravel())
    me.update()
    me.polygons.foreach_set('use_smooth',np.ones(len(I),bool))
    NN=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6);me.normals_split_custom_set_from_vertices(NN.tolist())
    ob=bpy.data.objects.new(name,me);ob.location=origin;(coll or bpy.context.scene.collection).objects.link(ob);return ob
SKIP=('light_master','ebox')
def bridge_entities():
    r=[];seen=set()
    for e in E_:
        n=e[0]
        if e[4] in('LOD','SLOD1','SLOD2','SLOD3') or n not in M_ or not M_[n]['geoms']:continue
        if not any(k in n for k in('_brig','bridge','brsup','test_wire','cablemesh','hdrails')):continue
        k=(n,tuple(e[1]))
        if k in seen:continue
        seen.add(k);r.append(e)
    return r
def sky(sun=(50,0,35),strength=3.2,bg=.9):
    sc=bpy.context.scene;w=sc.world or bpy.data.worlds.new('W');sc.world=w;w.use_nodes=True;nt=w.node_tree
    for n in list(nt.nodes):nt.nodes.remove(n)
    o=nt.nodes.new('ShaderNodeOutputWorld');b=nt.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=(.45,.62,.85,1);b.inputs[1].default_value=bg;nt.links.new(b.outputs[0],o.inputs[0])
    l=bpy.data.lights.new('sun','SUN');l.energy=strength;l.angle=.01;ob=bpy.data.objects.new('sun',l);ob.rotation_euler=[math.radians(a) for a in sun];sc.collection.objects.link(ob)
def cam(loc,tgt,lens=35):
    from mathutils import Vector
    c=bpy.data.cameras.new('c');c.lens=lens;c.clip_end=5000;o=bpy.data.objects.new('c',c);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.collection.objects.link(o);bpy.context.scene.camera=o;return o
def setup(w=1280,h=720,samples=16):
    s=bpy.context.scene;s.render.engine='BLENDER_EEVEE_NEXT';s.eevee.taa_render_samples=samples;s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='AgX';s.render.image_settings.file_format='PNG';return s
def shot(p): bpy.context.scene.render.filepath=p;bpy.ops.render.render(write_still=True)
