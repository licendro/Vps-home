import bpy,json,sys,re,math,numpy as np
from mathutils import Quaternion,Vector,Matrix
a=sys.argv[sys.argv.index('--')+1:];ts=[float(x) for x in a[0].split(',')]
bpy.data.batch_remove(list(bpy.data.objects));D=json.load(open('data.json'));sc=bpy.context.scene
def mat(n,c,r=.8):
    m=bpy.data.materials.get(n) or bpy.data.materials.new(n);m.use_nodes=True;b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED');b.inputs['Base Color'].default_value=c+(1,);b.inputs['Roughness'].default_value=r;return m
G=mat('fer',(.16,.27,.19));C=mat('beton',(.42,.40,.37));Rd=mat('route',(.07,.07,.075));RO=mat('rouille',(.25,.11,.05));O=[]
for p in D['pieces']:
    s=open(f"bx/ydr/{p['m']}.ydr.xml",encoding='utf-8').read();V=[];F=[];M=[];sh=[(re.search(r'DiffuseSampler.*?<Name>(.*?)</Name>',x,re.S) or [0,''])[1].lower() for x in s.split('<ShaderGroup>')[1].split('</ShaderGroup>')[0].split('<FileName>')[1:]]
    s=s.split('<DrawableModelsHigh>')[1].split('</DrawableModelsHigh>')[0]
    for g in s.split('<ShaderIndex value="')[1:]:
        i=int(g.split('"')[0]);n=sh[i];d=g.split('<Data>\n');v=[[float(x) for x in l.split()[:3]] for l in d[1].split('\n</Data>')[0].split('\n')];ix=list(map(int,d[2].split('\n</Data>')[0].split()));o=len(V);V+=v;k=len(ix)//3
        if 'marking' in n or 'blend' in n or 'decal' in n:continue
        F+=[[o+ix[3*q],o+ix[3*q+1],o+ix[3*q+2]] for q in range(k)];M+=[2 if 'road' in n else 1 if 'concrete' in n or 'base' in n or 'barrier0' in n or 'edge' in n else 3 if 'rust' in n else 0]*k
    me=bpy.data.meshes.new('m');me.from_pydata(V,[],F);[me.materials.append(m) for m in(G,C,Rd,RO)];me.polygons.foreach_set('material_index',M);ob=bpy.data.objects.new(p['m'],me);sc.collection.objects.link(ob);O.append(ob)
w=bpy.data.meshes.new('w');w.from_pydata([(-3000,-5000,0),(3000,-5000,0),(3000,1000,0),(-3000,1000,0)],[],[(0,1,2,3)]);w.materials.append(mat('eau',(.02,.07,.09),.12));sc.collection.objects.link(bpy.data.objects.new('w',w))
W=bpy.data.worlds.new('W');sc.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=(.5,.65,.85,1)
l=bpy.data.lights.new('s','SUN');l.energy=3.5;lo=bpy.data.objects.new('s',l);lo.rotation_euler=(.8,.2,2.4);sc.collection.objects.link(lo)
cm=bpy.data.cameras.new('c');cm.clip_end=5000;co=bpy.data.objects.new('c',cm);sc.collection.objects.link(co);sc.camera=co
sc.render.engine='BLENDER_WORKBENCH' if 0 else 'BLENDER_EEVEE_NEXT';sc.eevee.taa_render_samples=8;sc.render.resolution_x,sc.render.resolution_y=1100,520;sc.view_settings.view_transform='Standard'
AX=Vector((.81857,-.57441,0));LT=Vector((.57441,.81857,0));P0=Vector((-548,-2231,0));wp=lambda s,t,z:P0+AX*s+LT*t+Vector((0,0,z))
VW={'l':((120,-430,70),(165,0,45),30),'p':((-45,-3,60),(200,0,50),24),'d':((420,-190,30),(300,0,40),26)}
for spec in a[1].split(','):
    p,q,le=VW[spec];co.location=wp(*p);co.rotation_euler=(wp(*q)-co.location).to_track_quat('-Z','Y').to_euler();cm.lens=le
    for t in ts:
        ms=t*1000
        for ob,p in zip(O,D['pieces']):
            T=p['t'];i=max(j for j,x in enumerate(T) if x<=ms);j=min(i+1,len(T)-1);u=(ms-T[i])/(T[j]-T[i]) if j>i else 0
            A=Vector(p['p'][3*i:3*i+3])/100;B=Vector(p['p'][3*j:3*j+3])/100;f=lambda k:Quaternion([p['q'][4*k+3]/1e4]+[x/1e4 for x in p['q'][4*k:4*k+3]])
            ob.matrix_world=Matrix.LocRotScale(A.lerp(B,u),f(i).slerp(f(j),u).normalized(),None);ob.hide_render=bool(p.get('h') and ms>p['h'])
        sc.render.filepath=f'{__import__("os").getcwd()}/ctl_{spec}_{t}.png';bpy.ops.render.render(write_still=True)
