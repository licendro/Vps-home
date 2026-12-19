"""Conversion Sollumz headless : prop_atm_ncr.blend -> CodeWalker XML (.ydr.xml + textures).
Usage : blender -b tools/blender/out/prop_atm_ncr.blend -P tools/blender/sollumz_export.py -- <dossier_sortie>
(addon Sollumz installe sous le nom 'sollumz' + paquet pip 'szio')."""
import bpy, sys, os, addon_utils
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = os.path.abspath(argv[0] if argv else 'sollumz_out'); os.makedirs(OUT, exist_ok=True)
if bpy.data.filepath == '':
    bpy.ops.wm.open_mainfile(filepath=os.path.join(os.path.dirname(__file__), 'out', 'prop_atm_ncr.blend'))
addon_utils.enable('sollumz', default_set=True)
mod = sys.modules['sollumz']
from sollumz.ydr.operators.materials import MaterialConverter  # noqa
NAME = 'prop_atm_ncr'
ctx = bpy.context
atm = bpy.data.objects[NAME]; col = bpy.data.objects[NAME + '_col']

me = atm.data
if me.uv_layers: me.uv_layers[0].name = 'UVMap 0'
for i, nm in enumerate(('Color 0', 'Color 1')):
    if nm not in me.color_attributes:
        ca = me.color_attributes.new(nm, 'BYTE_COLOR', 'CORNER')
        ca.data.foreach_set('color', [1.0] * (4 * len(ca.data)))

EMISSIVE = {'atm_screen_txd', 'atm_green_glow', 'atm_led_green', 'atm_sign_backlit'}
for mat in list(atm.data.materials):
    shader = 'emissive.sps' if mat.name in EMISSIVE else None
    conv = MaterialConverter(atm, mat)
    new = conv.convert(shader) if shader else conv.auto_convert()
    print('[sz] material', mat.name, '->', getattr(new, 'shader_properties', None) and new.shader_properties.filename)

# l'ecran n'etait relie qu'a l'emission : on remet l'image dans le DiffuseSampler du shader emissive
scr_img = bpy.data.images['atm_screen_txd']
for m in atm.data.materials:
    if m and m.name.startswith('atm_screen_txd'):
        m.node_tree.nodes['DiffuseSampler'].image = scr_img
        print('[sz] ecran ->', m.name, scr_img.name)

def sel(objs):
    for o in ctx.view_layer.objects: o.select_set(False)
    for o in objs: o.select_set(True)
    ctx.view_layer.objects.active = objs[0]

scene = ctx.scene
scene.auto_create_embedded_col = False
scene.center_drawable_to_selection = False
empties = [o for o in bpy.data.objects if o.type == 'EMPTY']
for e in empties: e.parent = None
sel([atm]); bpy.ops.sollumz.converttodrawable()
drawable = next(o for o in bpy.data.objects if o.sollum_type == 'sollumz_drawable')
drawable.name = NAME
from sollumz.ybn.collision_materials import collisionmats
from sollumz.ybn.collision_materials import create_collision_material_from_index
idx = next((i for i, m in enumerate(collisionmats) if 'METAL_SOLID' in m.name.upper()), 0)
col.data.materials.clear(); col.data.materials.append(create_collision_material_from_index(idx))
sel([col]); bpy.ops.sollumz.converttocomposite()
comp = next(o for o in bpy.data.objects if o.sollum_type == 'sollumz_bound_composite')
comp.parent = drawable
for e in empties: e.parent = drawable
# textures -> DDS (ImageMagick, mipmaps) puis dictionnaire de textures prop_atm_ncr (.ytd)
import subprocess, tempfile
DDS = os.path.join(OUT, '_dds'); os.makedirs(DDS, exist_ok=True)
imgs = {n.image for m in atm.data.materials if m and m.node_tree for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image}
for img in imgs:
    src = os.path.join(tempfile.gettempdir(), img.name + '.png')
    img.save(filepath=src) if img.packed_file is None else open(src, 'wb').write(img.packed_file.data)
    fmt = 'dxt5' if img.name.endswith('_n') else 'dxt1'
    dst = os.path.join(DDS, img.name + '.dds')
    big = max(img.size) > 8
    subprocess.run(['convert', src, '-define', f'dds:compression={fmt}', '-define', f'dds:mipmaps={"8" if big else "0"}', dst], check=True)
    if img.packed_file: img.unpack(method='REMOVE')
    img.filepath = dst; img.reload()
    print('[sz] dds', img.name, fmt)
txd = scene.sz_txds.new_texture_dictionary(NAME)
for img in sorted(imgs, key=lambda i: i.name):
    txd.new_texture(img)
sel([drawable])
r = bpy.ops.sollumz.export_assets(directory=OUT, direct_export=True)
print('[sz] ytd', bpy.ops.sollumz.export_ytd(directory=OUT, direct_export=True))
print('[sz] export', r, sorted(os.listdir(OUT)))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(__file__), 'out', NAME + '_sollumz.blend'), compress=True)
