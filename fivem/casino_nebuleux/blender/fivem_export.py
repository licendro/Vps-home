"""Export FiveM (Sollumz headless) : out/nebuleux.blend -> XML CodeWalker (ydr avec collisions embarquees, ytd, ytyp).
Usage : python fivem_export.py <dossier_xml>"""
import bpy, sys, os, subprocess, addon_utils
from mathutils import Vector
OUT = os.path.abspath(sys.argv[-1]); os.makedirs(OUT, exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
TXD = 'nebuleux_casino'
bpy.ops.wm.open_mainfile(filepath=os.path.join(ROOT, 'out', 'nebuleux.blend'))
addon_utils.enable('sollumz', default_set=True)
from sollumz.ydr.operators.materials import MaterialConverter                         # noqa
from sollumz.ybn.collision_materials import collisionmats, create_collision_material_from_index  # noqa
ctx = bpy.context; sc = ctx.scene

def sel(objs):
    for o in ctx.view_layer.objects: o.select_set(False)
    for o in objs: o.select_set(True)
    ctx.view_layer.objects.active = objs[0]

meshes = [o for o in sc.objects if o.type == 'MESH']
for o in sc.objects:
    if o.type != 'MESH': bpy.data.objects.remove(o)
# repartition : batiment (plateforme comprise) / passerelle
def cx(o): return (o.matrix_world @ (sum((Vector(c) for c in o.bound_box), Vector()) / 8)).x
mob = {f'neb_mob_{"ext" if k == 0 else "n%d" % k}': [o for o in meshes if o.name.startswith(f'MOB{k}_') and not o.get('vanilla')] for k in range(5)}
statue = [o for o in meshes if o.name.startswith('STATUE')]
rest = [o for o in meshes if not o.name.startswith(('MOB', 'STATUE'))]
for o in [o for o in meshes if o.get('vanilla')]: bpy.data.objects.remove(o)   # remplaces par les props GTA (props.lua)
# la statue a son origine a la base (socle du toit) : elle est deployee par script
SO = Vector(sc.get('statue_origin', (-24.0, 0.0, 33.2)))
for o in statue: o.location -= SO
groups = {'neb_casino': [o for o in rest if cx(o) < 62], 'neb_passerelle': [o for o in rest if cx(o) >= 62], **{k: v for k, v in mob.items() if v}, 'orion_croupier': statue}
for v in mob.values():
    if v: sel(v); bpy.ops.object.make_single_user(object=True, obdata=True)
COLMAT = {k: next((i for i, m in enumerate(collisionmats) if k in m.name.upper()), 0) for k in ('CONCRETE', 'WOOD_SOLID_MEDIUM', 'GLASS_SHOOT_THROUGH')}
mapping, images, drawables = {}, set(), []
for name, objs in groups.items():
    # collision : toutes les pieces sauf menuiseries filaires
    colsrc = [o for o in objs if not any(m and m.name.startswith('Menuiserie') for m in o.data.materials)]
    dup = []
    for o in colsrc:
        d = o.copy(); d.data = o.data.copy(); sc.collection.objects.link(d); dup.append(d)
    sel(dup); bpy.ops.object.join(); col = ctx.view_layer.objects.active; col.name = name + '_col'
    col.data.materials.clear(); col.data.materials.append(create_collision_material_from_index(COLMAT['CONCRETE']))
    sel(objs); bpy.ops.object.join(); ob = ctx.view_layer.objects.active; ob.name = name
    me = ob.data; me.uv_layers[0].name = 'UVMap 0'
    for nm in ('Color 0', 'Color 1'):
        ca = me.color_attributes.new(nm, 'BYTE_COLOR', 'CORNER'); ca.data.foreach_set('color', [1.0] * (4 * len(ca.data)))
    for i, mat in enumerate(list(me.materials)):
        if mat.name not in mapping:
            conv = MaterialConverter(ob, mat); new = conv.convert(mat['sz_shader'])
            nodes = new.node_tree.nodes
            nodes['DiffuseSampler'].image = bpy.data.images[mat['sz_diffuse']]
            if 'sz_spec' in mat and 'SpecSampler' in nodes:
                si = bpy.data.images.load(os.path.join(ROOT, 'out', 'textures', mat['sz_spec'])); nodes['SpecSampler'].image = si
            if 'sz_normal' in mat and 'BumpSampler' in nodes: nodes['BumpSampler'].image = bpy.data.images[mat['sz_normal']]
            mapping[mat.name] = new; print('[sz]', mat.name, '->', new.shader_properties.filename)
        me.materials[i] = mapping[mat.name]
    before = set(bpy.data.objects); sel([ob]); bpy.ops.sollumz.converttodrawable()
    drw = next(o for o in set(bpy.data.objects) - before if o.sollum_type == 'sollumz_drawable'); drw.name = name
    drw.drawable_properties.lod_dist_high = 150.0 if 'mob' in name else 800.0 if 'croupier' in name else 600.0
    b2 = set(bpy.data.objects); sel([col]); bpy.ops.sollumz.converttocomposite()
    comp = next(o for o in (set(bpy.data.objects) - b2) | {col} if o.sollum_type == 'sollumz_bound_composite'); comp.parent = drw
    drawables.append((drw, ob))
for m in mapping.values():
    for n in m.node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image: images.add(n.image)
DDS = os.path.join(OUT, '_dds'); os.makedirs(DDS, exist_ok=True)
for img in images:
    base = 'neb_' + os.path.splitext(img.name)[0]
    src = bpy.path.abspath(img.filepath); dst = os.path.join(DDS, base + '.dds')
    fmt = 'dxt5' if base.endswith(('_n', '_a')) else 'dxt1'
    subprocess.run(['convert', src, '-resize', '512x512' if base.endswith('_s') else '1024x1024', '-define', f'dds:compression={fmt}', '-define', 'dds:mipmaps=10', dst], check=True)
    img.name = base; img.filepath = dst; img.reload()
txd = sc.sz_txds.new_texture_dictionary(TXD)
for img in sorted(images, key=lambda i: i.name): txd.new_texture(img)
sel([d for d, _ in drawables])
print('[sz] ydr', bpy.ops.sollumz.export_assets(directory=OUT, direct_export=True))
print('[sz] ytd', bpy.ops.sollumz.export_ytd(directory=OUT, direct_export=True))
items = []
for drw, ob in drawables:
    vs = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    mn = Vector([min(v[i] for v in vs) for i in range(3)]); mx = Vector([max(v[i] for v in vs) for i in range(3)]); c = (mn + mx) / 2; r = (mx - mn).length / 2
    items.append(f'''    <Item type="CBaseArchetypeDef">
      <lodDist value="{150.0 if 'mob' in drw.name else 800.0 if 'croupier' in drw.name else 600.0}"/>
      <flags value="0"/>
      <specialAttribute value="0"/>
      <bbMin x="{mn.x:.4f}" y="{mn.y:.4f}" z="{mn.z:.4f}"/>
      <bbMax x="{mx.x:.4f}" y="{mx.y:.4f}" z="{mx.z:.4f}"/>
      <bsCentre x="{c.x:.4f}" y="{c.y:.4f}" z="{c.z:.4f}"/>
      <bsRadius value="{r:.4f}"/>
      <hdTextureDist value="{60.0 if 'mob' in drw.name else 150.0}"/>
      <name>{drw.name}</name>
      <textureDictionary>{TXD}</textureDictionary>
      <clipDictionary/>
      <drawableDictionary/>
      <physicsDictionary/>
      <assetType>ASSET_TYPE_DRAWABLE</assetType>
      <assetName>{drw.name}</assetName>
      <extensions/>
    </Item>''')
open(os.path.join(OUT, TXD + '.ytyp.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<CMapTypes>\n  <extensions/>\n  <archetypes>\n' + '\n'.join(items) +
    f'\n  </archetypes>\n  <name>{TXD}</name>\n  <dependencies/>\n  <compositeEntityTypes/>\n</CMapTypes>\n')
print('[sz] fini')
