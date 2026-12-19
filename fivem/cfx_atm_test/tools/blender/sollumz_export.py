"""Conversion Sollumz headless : prop_atm_ncr.blend -> XML CodeWalker (.ydr.xml + .ytd.xml + textures .dds).
Usage : blender -b -P tools/blender/sollumz_export.py -- <dossier_sortie>
        (ou python avec le module bpy). Prerequis : addon Sollumz installe sous le nom 'sollumz', `pip install szio`,
        ImageMagick (`convert`) pour les DDS.
Ensuite : tools/build_stream.sh convertit les XML en binaires dans stream/ (CodeWalker.Core, sans PyMateria)."""
import bpy, sys, os, subprocess, tempfile, addon_utils

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = os.path.abspath(argv[0] if argv else 'sollumz_out'); os.makedirs(OUT, exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__))
NAME = 'prop_atm_ncr'
if bpy.data.filepath == '':
    bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, 'out', NAME + '.blend'))
addon_utils.enable('sollumz', default_set=True)
from sollumz.ydr.operators.materials import MaterialConverter          # noqa: E402
from sollumz.ybn.collision_materials import collisionmats, create_collision_material_from_index  # noqa: E402
from sollumz.sollumz_properties import LODLevel                         # noqa: E402

ctx = bpy.context
scene = ctx.scene
high = bpy.data.objects[NAME]
med = bpy.data.objects[NAME + '_med']
low = bpy.data.objects[NAME + '_low']
col = bpy.data.objects[NAME + '_col']
lod_objs = (high, med, low)

# attributs attendus par les shaders Sollumz
for ob in lod_objs:
    ob.hide_set(False)
    me = ob.data
    if me.uv_layers:
        me.uv_layers[0].name = 'UVMap 0'
    for nm in ('Color 0', 'Color 1'):
        if nm not in me.color_attributes:
            ca = me.color_attributes.new(nm, 'BYTE_COLOR', 'CORNER')
            ca.data.foreach_set('color', [1.0] * (4 * len(ca.data)))

# materiaux -> shaders GTA (une seule conversion, partagee par les 3 LOD)
EMISSIVE = {'atm_screen_txd', 'atm_green_glow', 'atm_led_green', 'atm_sign_backlit'}
mapping = {}
for mat in list(high.data.materials):
    diffuse = mat.get('sz_diffuse')
    conv = MaterialConverter(high, mat)
    new = conv.convert('emissive.sps') if mat.name.split('.')[0] in EMISSIVE else conv.auto_convert()
    if diffuse:   # image reliee seulement a l'emission : on la remet dans DiffuseSampler
        new.node_tree.nodes['DiffuseSampler'].image = bpy.data.images[diffuse]
    mapping[mat.name] = new
    print('[sz] material', mat.name, '->', new.shader_properties.filename)
for ob in (med, low):
    for i, m in enumerate(ob.data.materials):
        if m is not None and m.name in mapping:
            ob.data.materials[i] = mapping[m.name]


def sel(objs):
    for o in ctx.view_layer.objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    ctx.view_layer.objects.active = objs[0]


scene.auto_create_embedded_col = False
scene.center_drawable_to_selection = False
empties = [o for o in bpy.data.objects if o.type == 'EMPTY']
for e in empties:
    e.parent = None
sel([high]); bpy.ops.sollumz.converttodrawable()
drawable = next(o for o in bpy.data.objects if o.sollum_type == 'sollumz_drawable')
drawable.name = NAME
model = next(o for o in bpy.data.objects if o.sollum_type == 'sollumz_drawable_model')

# niveaux de detail : High (modele) -> Med -> Low, distances de bascule
model.sz_lods.get_lod(LODLevel.MEDIUM).mesh = med.data
model.sz_lods.get_lod(LODLevel.LOW).mesh = low.data
model.sz_lods.get_lod(LODLevel.HIGH).mesh = model.data
dp = drawable.drawable_properties
dp.lod_dist_high, dp.lod_dist_med, dp.lod_dist_low = 12.0, 35.0, 90.0
model.sz_lods.set_highest_lod_active()
for ob in (med, low):
    bpy.data.objects.remove(ob, do_unlink=True)
print('[sz] LODs', {lv.name: (model.sz_lods.get_lod(lv).mesh.name if model.sz_lods.get_lod(lv).mesh else None)
                     for lv in (LODLevel.HIGH, LODLevel.MEDIUM, LODLevel.LOW)})

# collision
idx = next((i for i, m in enumerate(collisionmats) if 'METAL_SOLID_MEDIUM' in m.name.upper()), 0)
col.data.materials.clear()
col.data.materials.append(create_collision_material_from_index(idx))
sel([col]); bpy.ops.sollumz.converttocomposite()
comp = next(o for o in bpy.data.objects if o.sollum_type == 'sollumz_bound_composite')
comp.parent = drawable
for e in empties:
    e.parent = drawable

# textures -> DDS (ImageMagick, DXT1 / DXT5 pour les normal maps, mipmaps) puis dictionnaire .ytd
DDS = os.path.join(OUT, '_dds'); os.makedirs(DDS, exist_ok=True)
imgs = {n.image for m in mapping.values() for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image}
for img in imgs:
    src = os.path.join(tempfile.gettempdir(), img.name + '.png')
    if img.packed_file:
        open(src, 'wb').write(img.packed_file.data)
    else:
        img.save(filepath=src)
    fmt = 'dxt5' if img.name.endswith('_n') else 'dxt1'
    dst = os.path.join(DDS, img.name + '.dds')
    mips = '8' if max(img.size) > 8 else '0'
    subprocess.run(['convert', src, '-define', f'dds:compression={fmt}', '-define', f'dds:mipmaps={mips}', dst], check=True)
    if img.packed_file:
        img.unpack(method='REMOVE')
    img.filepath = dst
    img.reload()
txd = scene.sz_txds.new_texture_dictionary(NAME)
for img in sorted(imgs, key=lambda i: i.name):
    txd.new_texture(img)
print('[sz]', len(imgs), 'textures DDS')

sel([drawable])
print('[sz] ydr', bpy.ops.sollumz.export_assets(directory=OUT, direct_export=True))
print('[sz] ytd', bpy.ops.sollumz.export_ytd(directory=OUT, direct_export=True))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'out', NAME + '_sollumz.blend'), compress=True)
