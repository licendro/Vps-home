"""Export Sollumz headless des appareils : out/cfx_devices.blend -> XML CodeWalker (un .ydr.xml par modele + cfx_devices.ytd.xml).
Usage : python tools/blender/sollumz_devices.py <dossier_sortie>   (puis tools/build_stream.sh convertit en binaires)"""
import bpy, sys, os, subprocess, tempfile, addon_utils

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = os.path.abspath(argv[0] if argv else 'sollumz_dev_out'); os.makedirs(OUT, exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, 'out', 'cfx_devices.blend'))
addon_utils.enable('sollumz', default_set=True)
from sollumz.ydr.operators.materials import MaterialConverter                         # noqa: E402
from sollumz.ybn.collision_materials import collisionmats, create_collision_material_from_index  # noqa: E402

ctx = bpy.context
scene = ctx.scene
models = sorted(bpy.data.collections['EXPORT'].objects, key=lambda o: o.name)
cols = {o.name[:-4]: o for o in bpy.data.collections['COLLISIONS'].objects}


def sel(objs):
    for o in ctx.view_layer.objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    ctx.view_layer.objects.active = objs[0]


mapping, images = {}, set()
COLMAT = next((i for i, m in enumerate(collisionmats) if 'METAL_SOLID_MEDIUM' in m.name.upper()), 0)
scene.auto_create_embedded_col = False
scene.center_drawable_to_selection = False
drawables = []
for ob in models:
    me = ob.data
    if me.uv_layers:
        me.uv_layers[0].name = 'UVMap 0'
    for nm in ('Color 0', 'Color 1'):
        if nm not in me.color_attributes:
            ca = me.color_attributes.new(nm, 'BYTE_COLOR', 'CORNER')
            ca.data.foreach_set('color', [1.0] * (4 * len(ca.data)))
    for i, mat in enumerate(list(me.materials)):
        if mat.name not in mapping:
            shader = mat.get('sz_shader') or ''
            diffuse = mat.get('sz_diffuse')
            conv = MaterialConverter(ob, mat)
            new = conv.convert(shader) if shader else conv.auto_convert()
            if diffuse:
                new.node_tree.nodes['DiffuseSampler'].image = bpy.data.images[diffuse]
            mapping[mat.name] = new
            print('[sz]', mat.name, '->', new.shader_properties.filename)
        me.materials[i] = mapping[mat.name]
    name = ob.name
    before = set(bpy.data.objects)
    sel([ob]); bpy.ops.sollumz.converttodrawable()
    drw = next(o for o in set(bpy.data.objects) - before if o.sollum_type == 'sollumz_drawable')
    drw.name = name
    dp = drw.drawable_properties
    small = 'key' in name or 'wheel' in name or 'flap' in name
    dp.lod_dist_high = 15.0 if small else 60.0
    if name in cols:
        c = cols[name]
        c.data.materials.clear()
        c.data.materials.append(create_collision_material_from_index(COLMAT))
        b2 = set(bpy.data.objects)
        sel([c]); bpy.ops.sollumz.converttocomposite()
        comp = next(o for o in set(bpy.data.objects) - b2 | {c} if o.sollum_type == 'sollumz_bound_composite')
        comp.parent = drw
    drawables.append(drw)

for m in mapping.values():
    for n in m.node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image:
            images.add(n.image)

DDS = os.path.join(OUT, '_dds'); os.makedirs(DDS, exist_ok=True)
for img in images:
    src = os.path.join(tempfile.gettempdir(), img.name + '.png')
    if img.packed_file:
        open(src, 'wb').write(img.packed_file.data)
    else:
        img.save(filepath=src)
    fmt = 'dxt5' if img.name.endswith(('_n', '_a')) else 'dxt1'
    dst = os.path.join(DDS, img.name + '.dds')
    subprocess.run(['convert', src, '-define', f'dds:compression={fmt}', '-define',
                    f'dds:mipmaps={"8" if max(img.size) > 8 else "0"}', dst], check=True)
    if img.packed_file:
        img.unpack(method='REMOVE')
    img.filepath = dst
    img.reload()
txd = scene.sz_txds.new_texture_dictionary('cfx_devices')
for img in sorted(images, key=lambda i: i.name):
    txd.new_texture(img)
print('[sz]', len(images), 'textures,', len(drawables), 'drawables')
sel(drawables)
print('[sz] ydr', bpy.ops.sollumz.export_assets(directory=OUT, direct_export=True))
print('[sz] ytd', bpy.ops.sollumz.export_ytd(directory=OUT, direct_export=True))
