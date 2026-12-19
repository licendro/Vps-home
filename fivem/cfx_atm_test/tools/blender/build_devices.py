"""
Modeles proceduraux des appareils (meme pipeline que l'ATM) :
  prop_cfx_safe + prop_cfx_safe_door + prop_cfx_safe_wheel   coffre-fort, porte qui pivote, volant qui tourne
  prop_cfx_keypad                                             digicode mural pour portes
  prop_cfx_vend + prop_cfx_vend_flap                          distributeur vitre, trappe de livraison
  prop_cfx_rack + prop_cfx_rack_door                          armoire d'armurerie, porte vitree
  prop_cfx_key_<label>                                        touches physiques gravees (une par symbole)
Toute la geometrie interactive (pieces, ecrans, touches) vient de shared/devices.json, lu aussi par le Lua.

Usage : python tools/blender/build_devices.py [--render] [--samples 48]   (module pip bpy) ou blender -b -P ... --
Sorties : tools/blender/out/cfx_devices.blend, cfx_devices.ytyp.xml, render_dev_*.png
"""
import bpy, bmesh, json, math, os, sys
import numpy as np
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
RES = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(HERE, 'out')
TEX = os.path.join(OUT, 'textures_dev')
os.makedirs(TEX, exist_ok=True)
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
DO_RENDER = '--render' in argv
SAMPLES = int(argv[argv.index('--samples') + 1]) if '--samples' in argv else 48
DEV = json.load(open(os.path.join(RES, 'shared', 'devices.json'), encoding='utf-8'))
TXD = DEV['txd']

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
BUILD = bpy.data.collections.new('build'); scene.collection.children.link(BUILD)
EXPORT = bpy.data.collections.new('EXPORT'); scene.collection.children.link(EXPORT)
COLS = bpy.data.collections.new('COLLISIONS'); scene.collection.children.link(COLS)
ENV = bpy.data.collections.new('preview_env'); scene.collection.children.link(ENV)
rng = np.random.default_rng(4242)
FONT = next((f for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
                         '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'] if os.path.exists(f)), None)


def font(sz):
    return ImageFont.truetype(FONT, sz) if FONT else ImageFont.load_default()

# ---------------------------------------------------------------------------------------------
# textures
# ---------------------------------------------------------------------------------------------

def blur(a, k, axis):
    if k < 1:
        return a
    pad = [(0, 0), (0, 0)]; pad[axis] = (k, k)
    c = np.cumsum(np.pad(a, pad, mode='wrap'), axis=axis)
    c = np.insert(c, 0, 0, axis=axis)
    n = a.shape[axis]
    return (np.take(c, range(2 * k + 1, 2 * k + 1 + n), axis=axis) - np.take(c, range(0, n), axis=axis)) / (2 * k + 1)


def norm01(a):
    a = a - a.min(); return a / (a.max() + 1e-9)


def to_normal(h, s):
    gy, gx = np.gradient(h)
    nx, ny, nz = -gx * s, -gy * s, np.ones_like(h)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz)
    return np.stack([nx / ln * .5 + .5, ny / ln * .5 + .5, nz / ln * .5 + .5], -1)


def img_from_array(name, rgb, non_color=False, alpha=None):
    h, w = rgb.shape[:2]
    a = np.ones((h, w, 1)) if alpha is None else np.full((h, w, 1), alpha)
    rgba = np.concatenate([rgb, a], -1)[::-1].astype(np.float32)   # numpy haut->bas, Blender bas->haut
    img = bpy.data.images.new(name, width=w, height=h, alpha=alpha is not None)
    img.pixels.foreach_set(rgba.ravel())
    if non_color:
        img.colorspace_settings.name = 'Non-Color'
    img.filepath_raw = os.path.join(TEX, name + '.png'); img.file_format = 'PNG'; img.save(); img.pack()
    return img


def img_from_pil(name, pil):
    path = os.path.join(TEX, name + '.png'); pil.convert('RGB').save(path)
    img = bpy.data.images.load(path); img.name = name; img.pack()
    return img


S = 512
streak = norm01(blur(blur(rng.random((S, S)), 60, 1), 1, 0)) * .6 + norm01(blur(rng.random((S, S)), 8, 1)) * .4
v = .55 + (streak - .5) * .12
IMG = {}
IMG['steel'] = img_from_array('cfx_steel_d', np.stack([v * .96, v * .975, v], -1).clip(0, 1))
IMG['steel_n'] = img_from_array('cfx_steel_n', to_normal(streak, 1.6), True)
peel = norm01(blur(blur(rng.random((S, S)), 5, 0), 5, 1))
flake = rng.random((S, S)) ** 20
IMG['paint_n'] = img_from_array('cfx_paint_n', to_normal(peel, 1.0), True)


def paint(name, rgb):
    c = np.array(rgb)[None, None, :] * (1 + (peel[..., None] - .5) * .12) + flake[..., None] * .04
    return img_from_array(name, (c ** (1 / 2.2)).clip(0, 1))


IMG['safe_paint'] = paint('cfx_safe_paint_d', (.030, .040, .036))
IMG['vend_paint'] = paint('cfx_vend_paint_d', (.42, .015, .02))
IMG['rack_paint'] = paint('cfx_rack_paint_d', (.045, .048, .045))
dimp = np.zeros((S, S))
yy, xx = np.mgrid[0:S, 0:S]
dimp = np.cos(xx / S * 2 * np.pi * 24) * np.cos(yy / S * 2 * np.pi * 24)
IMG['foam'] = img_from_array('cfx_foam_d', np.repeat((.05 + norm01(dimp) * .035)[..., None], 3, -1))
IMG['foam_n'] = img_from_array('cfx_foam_n', to_normal(dimp, 2.5), True)
felt = norm01(blur(blur(rng.random((S, S)), 1, 0), 1, 1))
IMG['felt'] = img_from_array('cfx_felt_d', np.stack([.30 + felt * .06, .025 + felt * .01, .03 + felt * .01], -1))
IMG['glass'] = img_from_array('cfx_glass_a', np.tile(np.array([.80, .88, .90]), (16, 16, 1)), alpha=.16)

# atlas des touches : symbole grave noir sur capuchon inox
LABELS = list(DEV['keyModels'].keys())
CELL, NCOL = 128, 5
NROW = math.ceil(len(LABELS) / NCOL) + 1          # derniere ligne : capuchon vierge
atlas = Image.new('RGB', (CELL * NCOL, CELL * NROW))
dr = ImageDraw.Draw(atlas)
CELLS = {}
for i, lab in enumerate(LABELS + ['_blank']):
    cx, cy = (i % NCOL) * CELL, (i // NCOL) * CELL
    for y in range(CELL):                      # degrade inox
        g = int(205 - y * .35 + (y % 3) * 2)
        dr.line([(cx, cy + y), (cx + CELL - 1, cy + y)], fill=(g, g, min(255, g + 4)))
    if lab != '_blank':
        f = font(70 if len(lab) == 1 else 40)
        dr.text((cx + CELL / 2, cy + CELL / 2 + 2), lab, font=f, fill=(18, 18, 20), anchor='mm')
    CELLS[lab] = ((cx + 4) / atlas.width, 1 - (cy + CELL - 4) / atlas.height,
                  (cx + CELL - 4) / atlas.width, 1 - (cy + 4) / atlas.height)
IMG['keys'] = img_from_pil('cfx_keys_atlas', atlas)


def banner(name, size, bg, text, fg, fsz, stripes=False, italic_shift=0):
    im = Image.new('RGB', size, bg); d = ImageDraw.Draw(im)
    if stripes:
        for x in range(-size[1], size[0], 40):
            d.polygon([(x, size[1]), (x + 20, size[1]), (x + 20 + size[1], 0), (x + size[1], 0)], fill=(20, 20, 20))
        d.rectangle([size[0] * .18, 6, size[0] * .82, size[1] - 6], fill=bg)
    else:
        for y in range(size[1]):
            k = 1 - abs(y / size[1] - .5) * .5
            d.line([(0, y), (size[0], y)], fill=tuple(int(c * k) for c in bg))
    d.text((size[0] / 2 + italic_shift, size[1] / 2), text, font=font(fsz), fill=fg, anchor='mm')
    return img_from_pil(name, im)


IMG['vend_sign'] = banner('cfx_vend_sign', (1024, 112), (205, 18, 24), 'BOISSONS FRAICHES  *  ICE COLD', (255, 255, 255), 44)
IMG['safe_plate'] = banner('cfx_safe_plate', (512, 112), (176, 140, 62), 'CFX SECURITY  -  CLASS III', (60, 42, 12), 36)
IMG['rack_stripe'] = banner('cfx_rack_stripe', (512, 96), (240, 190, 20), 'ARMURERIE', (20, 20, 20), 46, stripes=True)
CAN_LABELS = [('AQUA', (40, 120, 210)), ('SPRUNK', (20, 150, 60)), ('BURGER', (220, 120, 20)), ('MUSTARD', (230, 200, 30))]
for i, (t, c) in enumerate(CAN_LABELS):
    im = Image.new('RGB', (256, 128), c); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 255, 14], fill=(200, 200, 205)); d.rectangle([0, 113, 255, 127], fill=(200, 200, 205))
    d.ellipse([150, 30, 250, 100], fill=tuple(min(255, k + 60) for k in c))
    d.text((70, 64), t, font=font(28), fill=(255, 255, 255), anchor='mm')
    IMG[f'can{i}'] = img_from_pil(f'cfx_can{i}_d', im)
for t in ('safe', 'keypad', 'vend', 'rack'):          # capture DUI = texture par defaut de l'ecran
    p = os.path.join(RES, 'tools', 'previews', f'dev_{t}.png')
    im = bpy.data.images.load(p); im.name = DEV[t]['screen']['txn']; im.pack(); IMG['scr_' + t] = im

# ---------------------------------------------------------------------------------------------
# materiaux
# ---------------------------------------------------------------------------------------------

def _set(node, names, value):
    for n in names:
        if n in node.inputs:
            node.inputs[n].default_value = value; return


def material(name, color=(.5, .5, .5), metal=0.0, rough=.5, coat=0.0, d=None, nrm=None, nrm_s=.4,
             emit=0.0, alpha=False, emit_only=False):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(b.outputs[0], out.inputs['Surface'])
    _set(b, ['Base Color'], (*color, 1)); _set(b, ['Metallic'], metal); _set(b, ['Roughness'], rough)
    _set(b, ['Coat Weight', 'Clearcoat'], coat)
    if d is None:
        d = img_from_array(name + '_d', np.tile(np.array([c ** (1 / 2.2) for c in color]), (8, 8, 1)))
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = d
    if emit_only:
        b.inputs['Base Color'].default_value = (0, 0, 0, 1)
        nt.links.new(t.outputs['Color'], b.inputs['Emission Color'] if 'Emission Color' in b.inputs else b.inputs['Emission'])
        _set(b, ['Emission Strength'], emit)
        m['sz_diffuse'] = d.name
    else:
        nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
        if emit:
            nt.links.new(t.outputs['Color'], b.inputs['Emission Color'] if 'Emission Color' in b.inputs else b.inputs['Emission'])
            _set(b, ['Emission Strength'], emit)
    if alpha:
        nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
        _set(b, ['Transmission Weight', 'Transmission'], 0.0)
        try:
            m.surface_render_method = 'BLENDED'
        except Exception:
            pass
    if nrm is not None:
        tn = nt.nodes.new('ShaderNodeTexImage'); tn.image = nrm
        nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = nrm_s
        nt.links.new(tn.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    m['sz_shader'] = 'glass_env.sps' if alpha else ('emissive.sps' if (emit or emit_only) else '')
    return m


M = {
    'steel':   material('cfx_steel', (.6, .6, .62), metal=1, rough=.3, d=IMG['steel'], nrm=IMG['steel_n'], nrm_s=.3),
    'chrome':  material('cfx_chrome', (.85, .85, .87), metal=1, rough=.1),
    'brass':   material('cfx_brass', (.72, .55, .22), metal=1, rough=.3),
    'black':   material('cfx_black_plastic', (.02, .02, .022), rough=.55),
    'gloss':   material('cfx_gloss_black', (.008, .008, .009), rough=.08, coat=1),
    'dark':    material('cfx_cavity', (.004, .004, .004), rough=.9),
    'rubber':  material('cfx_rubber', (.012, .012, .012), rough=.85),
    'safe':    material('cfx_safe_paint', (.03, .04, .036), metal=.25, rough=.35, coat=.4, d=IMG['safe_paint'], nrm=IMG['paint_n'], nrm_s=.2),
    'vend':    material('cfx_vend_paint', (.42, .015, .02), metal=.1, rough=.25, coat=.8, d=IMG['vend_paint'], nrm=IMG['paint_n'], nrm_s=.15),
    'rackp':   material('cfx_rack_paint', (.045, .048, .045), metal=.2, rough=.5, d=IMG['rack_paint'], nrm=IMG['paint_n'], nrm_s=.3),
    'felt':    material('cfx_felt', (.3, .025, .03), rough=.95, d=IMG['felt']),
    'foam':    material('cfx_foam', (.05, .05, .05), rough=.95, d=IMG['foam'], nrm=IMG['foam_n'], nrm_s=.8),
    'glass':   material('cfx_glass', (.8, .88, .9), rough=.02, d=IMG['glass'], alpha=True),
    'white':   material('cfx_white_plastic', (.85, .85, .83), rough=.4),
    'keys':    material('cfx_keys', (1, 1, 1), metal=.6, rough=.3, d=IMG['keys']),
    'plate':   material('cfx_safe_plate', (1, 1, 1), metal=.8, rough=.3, d=IMG['safe_plate']),
    'stripe':  material('cfx_rack_stripe', (1, 1, 1), rough=.4, d=IMG['rack_stripe']),
    'sign':    material('cfx_vend_sign', (1, 1, 1), d=IMG['vend_sign'], emit=2.5, emit_only=True),
    'light':   material('cfx_inner_light', (1, .98, .92), emit=6.0, emit_only=True),
    'led_g':   material('cfx_led_green', (.2, 1, .4), emit=10.0, emit_only=True),
    'led_r':   material('cfx_led_red', (1, .1, .05), emit=10.0, emit_only=True),
}
for i in range(len(CAN_LABELS)):
    M[f'can{i}'] = material(f'cfx_can{i}', (1, 1, 1), metal=.7, rough=.25, d=IMG[f'can{i}'])
for t in ('safe', 'keypad', 'vend', 'rack'):          # nom du materiau / de la texture = txn du DUI
    M['scr_' + t] = material(DEV[t]['screen']['txn'], (1, 1, 1), d=IMG['scr_' + t], emit=1.0, emit_only=True)

# ---------------------------------------------------------------------------------------------
# geometrie
# ---------------------------------------------------------------------------------------------

def mesh_obj(name, bm, mat):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); BUILD.objects.link(ob)
    if mat is not None:
        me.materials.append(mat)
    return ob


def bevel(ob, w, segs=2, angle=35):
    if w > 0:
        m = ob.modifiers.new('Bevel', 'BEVEL'); m.width = w; m.segments = segs
        m.limit_method = 'ANGLE'; m.angle_limit = math.radians(angle); m.harden_normals = True
    return ob


def box(mn, mx, mat, bev=0.0, segs=2, name='box'):
    """boite entre deux coins (x, y, z)"""
    mn, mx = Vector(mn), Vector(mx)
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=mx - mn, verts=bm.verts)
    bmesh.ops.translate(bm, vec=(mn + mx) / 2, verts=bm.verts)
    return bevel(mesh_obj(name, bm, mat), bev, segs)


def cyl(center, r, depth, axis, mat, verts=24, r2=None, bev=0.0, uv=False, name='cyl'):
    bm = bmesh.new()
    if uv:
        bm.loops.layers.uv.new('UVMap')
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r if r2 is None else r2,
                          depth=depth, calc_uvs=uv)
    rot = {'x': Matrix.Rotation(math.pi / 2, 4, 'Y'), 'y': Matrix.Rotation(math.pi / 2, 4, 'X'), 'z': Matrix.Identity(4)}[axis]
    bmesh.ops.transform(bm, matrix=Matrix.Translation(Vector(center)) @ rot, verts=bm.verts)
    ob = bevel(mesh_obj(name, bm, mat), bev)
    if uv:
        ob['keep_uv'] = True
    return ob


def sphere(center, r, mat, name='sph'):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=r)
    bmesh.ops.translate(bm, vec=Vector(center), verts=bm.verts)
    return mesh_obj(name, bm, mat)


def quad(x0, z0, x1, z1, y, mat, uv=(0, 0, 1, 1), name='quad', axis='y'):
    """quad vertical face a -Y (vers le joueur) avec UV explicites ; axis='x' : quad sur le cote"""
    me = bpy.data.meshes.new(name)
    if axis == 'y':
        vs = [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)]
    else:
        vs = [(y, x0, z0), (y, x1, z0), (y, x1, z1), (y, x0, z1)]
    me.from_pydata(vs, [], [(0, 1, 2, 3)])
    lay = me.uv_layers.new(name='UVMap')
    u0, v0, u1, v1 = uv
    for li, (uu, vv) in zip(range(4), [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]):
        lay.data[li].uv = (uu, vv)
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me); BUILD.objects.link(ob); ob['keep_uv'] = True
    return ob


def ring(x0, z0, x1, z1, y0, y1, w, mat, bev=0.0):
    """cadre rectangulaire (4 barres) dans le plan XZ"""
    return [box((x0, y0, z0), (x1, y1, z0 + w), mat, bev), box((x0, y0, z1 - w), (x1, y1, z1), mat, bev),
            box((x0, y0, z0 + w), (x0 + w, y1, z1 - w), mat, bev), box((x1 - w, y0, z0 + w), (x1, y1, z1 - w), mat, bev)]


def box_uv(me, scale=2.0):
    if not me.uv_layers:
        me.uv_layers.new(name='UVMap')
    uv = me.uv_layers.active.data
    for p in me.polygons:
        ax = max(range(3), key=lambda i: abs(p.normal[i]))
        for li in p.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            a, b = ((co.y, co.z), (co.x, co.z), (co.x, co.y))[ax]
            uv[li].uv = (a * scale, b * scale)


def finalize(name, coll=EXPORT):
    dg = bpy.context.evaluated_depsgraph_get()
    parts = []
    for ob in list(BUILD.objects):
        me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
        if not ob.get('keep_uv') or not me.uv_layers:
            box_uv(me)
        nob = bpy.data.objects.new(ob.name, me); nob.matrix_world = ob.matrix_world.copy()
        coll.objects.link(nob); parts.append(nob)
    for ob in list(BUILD.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for p in parts:                                 # un seul calque UV nomme pareil partout avant la fusion
        for lay in list(p.data.uv_layers)[1:]:
            p.data.uv_layers.remove(lay)
        p.data.uv_layers[0].name = 'UVMap'
    with bpy.context.temp_override(active_object=parts[0], selected_editable_objects=parts, selected_objects=parts):
        bpy.ops.object.join()
    ob = parts[0]; ob.name = name; ob.data.name = name
    for p in ob.data.polygons:
        p.use_smooth = True
    tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    print(f'[dev] {name}: {tris} triangles')
    return ob


def collision(name, boxes):
    for mn, mx in boxes:
        box(mn, mx, None)
    ob = finalize(name + '_col', COLS)
    ob.hide_render = True
    return ob


def key_positions(d):
    kp = d['keypad']; out = []
    for r, row in enumerate(kp['rows']):
        for c, lab in enumerate(row):
            out.append((lab, kp['x'] + (c - 1) * kp['pitch'], kp['y'], kp['z'] - r * kp['pitch']))
    return out


def screen(d, mat, y=None):
    x, z, w, h = d['screen']['rect']; y = d['screen']['y'] if y is None else y
    quad(x - w / 2, z - h / 2, x + w / 2, z + h / 2, y - 0.0004, mat, name='screen')


def keypad_bezel(d, y_front, depth, pad=0.012):
    """platine noire sous les touches + ecran"""
    keys = key_positions(d); x, z, w, h = d['screen']['rect']; ks = DEV['key']['size']
    xs = [k[1] for k in keys]; zs = [k[3] for k in keys]
    x0 = min(min(xs) - ks / 2, x - w / 2) - pad; x1 = max(max(xs) + ks / 2, x + w / 2) + pad
    z0 = min(zs) - ks / 2 - pad; z1 = z + h / 2 + pad
    box((x0, y_front, z0), (x1, y_front + depth, z1), M['black'], .003)
    ring(x - w / 2 - .006, z - h / 2 - .006, x + w / 2 + .006, z + h / 2 + .006, y_front - .003, y_front, .006, M['gloss'])
    return x0, x1, z0, z1

# ---------------------------------------------------------------------------------------------
# COFFRE-FORT
# ---------------------------------------------------------------------------------------------
sd = DEV['safe']
# caisse : parois epaisses, cavite doublee de feutre, etagere, tiroir
box((-.35, -.31, .03), (-.29, .31, 1.05), M['safe'], .012)
box((.29, -.31, .03), (.35, .31, 1.05), M['safe'], .012)
box((-.29, -.31, .99), (.29, .31, 1.05), M['safe'], .012)
box((-.29, -.31, .03), (.29, .31, .06), M['safe'], .006)
box((-.29, .25, .06), (.29, .31, .99), M['safe'], .006)
box((-.34, -.30, 0), (.34, .30, .03), M['rubber'], .004)                      # socle
for x in (-.30, .30):
    for y in (-.27, .27):
        box((x - .03, y - .03, -.0), (x + .03, y + .03, .012), M['rubber'])
box((-.288, -.30, .062), (-.284, .248, .988), M['felt']); box((.284, -.30, .062), (.288, .248, .988), M['felt'])
box((-.288, .244, .062), (.288, .248, .988), M['felt']); box((-.288, -.30, .984), (.288, .248, .988), M['felt'])
box((-.288, -.30, .062), (.288, .248, .066), M['felt'])
box((-.284, -.28, .45), (.284, .244, .465), M['steel'], .002)                 # etagere
box((-.284, -.28, .066), (.284, .24, .20), M['safe'], .003)                   # tiroir interne
box((-.06, -.295, .12), (.06, -.28, .14), M['chrome'], .003)
ring(-.29, .06, .29, .99, -.316, -.31, .012, M['steel'], .002)                 # jonc d'encadrement
for z in (.23, .76):                                                          # charnieres exterieures
    cyl((-.29, -.315, z), .019, .14, 'z', M['chrome'], 16, bev=.002)
    box((-.31, -.33, z - .07), (-.29, -.31, z + .07), M['safe'], .003)
safe = finalize(sd['body'])
collision(sd['body'], [((-.35, -.31, 0), (.35, .31, 1.05))])

# porte (origine = axe de la charniere, face avant a y=0, epaisseur vers +Y)
box((.005, 0, .005), (.575, .085, .925), M['safe'], .012, 3)
box((.04, -.006, .05), (.54, 0, .88), M['safe'], .004)                        # panneau en relief
kx0, kx1, kz0, kz1 = keypad_bezel(sd, -.010, .004)
screen(sd, M['scr_safe'])
quad(.15, .135, .45, .215, -.0092, M['plate'], name='plate')                   # plaque laiton
box((.145, -.009, .13), (.455, -.006, .22), M['brass'], .002)
cyl((.20, -.008, .47), .058, .006, 'y', M['chrome'], 32, bev=.001)            # rosace du volant
cyl((.43, -.008, .47), .022, .006, 'y', M['chrome'], 20)                      # barillet de cle de secours
cyl((.43, -.0115, .47), .006, .004, 'y', M['dark'], 8)
quad(.484, .80, .492, .808, -.0103, M['led_r'], name='led')
for i in range(7):                                                            # rivets
    for x in (.03, .55):
        cyl((x, -.002, .06 + i * .135), .008, .006, 'y', M['chrome'], 10)
for z in (.20, .47, .74):                                                     # pennes cote serrure + arriere
    cyl((.59, .045, z), .016, .05, 'x', M['chrome'], 14)
box((.06, .085, .08), (.52, .095, .85), M['steel'], .004)                     # capot interieur
door = finalize(sd['parts']['door']['model'])
collision(sd['parts']['door']['model'], [((.005, 0, .005), (.575, .085, .925))])

# volant 3 branches
cyl((0, -.020, 0), .034, .028, 'y', M['chrome'], 24, bev=.003)
cyl((0, -.036, 0), .022, .006, 'y', M['steel'], 20)
for a in (90, 210, 330):
    r = math.radians(a)
    sp = cyl((0, 0, 0), .009, .12, 'x', M['chrome'], 12)
    sp.location = (math.cos(r) * .06, -.026, math.sin(r) * .06); sp.rotation_euler = (0, -r, 0)
    sphere((math.cos(r) * .125, -.026, math.sin(r) * .125), .018, M['black'])
finalize(sd['parts']['wheel']['model'])

# ---------------------------------------------------------------------------------------------
# DIGICODE MURAL
# ---------------------------------------------------------------------------------------------
kd = DEV['keypad']
box((-.07, -.03, 0), (.07, 0, .22), M['steel'], .006, 3)
box((-.062, -.036, .012), (.062, -.03, .208), M['black'], .002)
screen(kd, M['scr_keypad'])
ring(-.056, .154, .056, .202, -.039, -.036, .004, M['gloss'])
quad(.045, .006, .053, .010, -.0301, M['led_g'], name='led')
for x in (-.06, .06):
    for z in (.006, .214):
        cyl((x, -.031, z), .003, .002, 'y', M['chrome'], 8)
finalize(kd['body'])
collision(kd['body'], [((-.07, -.036, 0), (.07, 0, .22))])

# ---------------------------------------------------------------------------------------------
# DISTRIBUTEUR DE BOISSONS
# ---------------------------------------------------------------------------------------------
vd = DEV['vend']
box((-.46, -.40, 0), (-.44, .40, 1.95), M['vend'], .006)
box((.44, -.42, 0), (.46, .40, 1.95), M['vend'], .006)
box((-.44, .38, 0), (.44, .40, 1.95), M['vend'])
box((-.44, -.42, 1.83), (.44, .40, 1.95), M['vend'], .006)                    # fronton
quad(-.42, 1.845, .42, 1.935, -.4205, M['sign'], name='sign')
box((-.44, -.40, 0), (.44, .40, .12), M['black'], .004)                       # socle
box((-.44, -.40, .12), (-.40, -.38, .55), M['vend'])                          # facade basse autour de la baie
box((.10, -.40, .12), (.14, -.38, .55), M['vend'])
box((-.40, -.40, .12), (.10, -.38, .18), M['vend'])
box((-.40, -.40, .40), (.10, -.38, .55), M['vend'])
box((-.40, -.38, .18), (.10, -.18, .182), M['black'])                         # baie de livraison
box((-.40, -.20, .18), (.10, -.18, .40), M['dark']); box((-.40, -.38, .398), (.10, -.18, .40), M['dark'])
box((-.402, -.38, .18), (-.40, -.18, .40), M['dark']); box((.10, -.38, .18), (.102, -.18, .40), M['dark'])
ring(-.405, .175, .105, .405, -.405, -.398, .008, M['chrome'])
for b in ring(-.44, .55, .14, 1.83, -.41, -.38, .028, M['black'], .003):     # cadre de vitrine
    pass
quad(-.414, .578, .114, 1.802, -.395, M['glass'], name='glass')
box((-.44, .30, .55), (.14, .38, 1.83), M['white'])                            # fond eclaire
quad(-.41, 1.79, .11, 1.80, -.30, M['light'], name='inner_light')
box((.14, -.42, .12), (.16, .40, 1.83), M['black'])                           # montant
SH = vd['shelves']
for zi, z in enumerate(SH['z']):
    box((-.44, -.38, z - .012), (.14, .30, z), M['steel'], .002)              # etagere
    box((-.44, -.385, z - .03), (.14, -.375, z), M['white'])                   # reglette prix
    for xi, x in enumerate(SH['x']):
        for y in (SH['y'], SH['y'] + .09, SH['y'] + .18):
            cyl((x, y, z + .062), .032, .12, 'z', M[f'can{zi % 4}'], 12, uv=True)
        for s in (-1, 1):                                                     # spirales
            box((x + s * .045, -.37, z), (x + s * .043, .28, z + .005), M['chrome'])
box((.16, -.42, .12), (.44, -.40, 1.83), M['vend'], .004)                     # panneau de commande
keypad_bezel(vd, -.428, .008)
screen(vd, M['scr_vend'], y=-.428)
box((.24, -.432, .96), (.36, -.428, 1.04), M['chrome'], .003)                # monnayeur
box((.29, -.4335, .975), (.31, -.432, 1.025), M['dark'])
box((.23, -.434, .80), (.37, -.428, .90), M['black'], .003)                  # accepteur de billets
box((.25, -.4345, .845), (.35, -.434, .855), M['dark'])
quad(.25, .815, .35, .823, -.4346, M['led_g'], name='bill_led')
box((.25, -.44, .58), (.35, -.428, .66), M['chrome'], .006)                   # retour monnaie
box((.27, -.441, .60), (.33, -.44, .64), M['dark'])
vend = finalize(vd['body'])
collision(vd['body'], [((-.46, -.42, 0), (.46, .40, 1.95))])

# trappe (origine = charniere haute gauche)
box((0, .002, -.22), (.50, .014, 0), M['gloss'], .003)
box((.20, -.002, -.20), (.30, .002, -.17), M['chrome'], .001)
finalize(vd['parts']['flap']['model'])

# ---------------------------------------------------------------------------------------------
# ARMOIRE D'ARMURERIE
# ---------------------------------------------------------------------------------------------
rd = DEV['rack']
box((-.55, -.25, .06), (-.535, .25, 1.89), M['rackp'], .004)
box((.53, -.258, .06), (.55, .25, 1.89), M['rackp'], .004)
box((-.55, .23, .06), (.55, .25, 1.89), M['rackp'])
box((-.55, -.26, 1.89), (.55, .25, 1.95), M['rackp'], .006)
box((-.55, -.26, 0), (.55, .25, .06), M['black'], .004)
box((.31, -.25, .06), (.33, .23, 1.89), M['rackp'])                            # cloison
box((.33, -.258, .06), (.53, -.24, 1.89), M['rackp'], .004)                   # colonne de controle
box((-.535, .20, .06), (.31, .23, 1.89), M['foam'])                           # mousse du fond
box((-.535, -.20, .06), (.31, .20, .16), M['foam'], .01)                      # repose-crosses
SL = rd['slots']
for i, x in enumerate(SL['x']):
    box((x - .045, -.02, .16), (x - .035, .20, .20), M['foam'])               # separateurs
    box((x + .035, -.02, .16), (x + .045, .20, .20), M['foam'])
    box((x - .05, .10, 1.30), (x - .03, .20, 1.36), M['rubber'], .004)        # pinces hautes
    box((x + .03, .10, 1.30), (x + .05, .20, 1.36), M['rubber'], .004)
    quad(x - .012, .165, x + .012, .195, -.2005, M['keys'], uv=CELLS[str(i + 1)], name='slotnum')
box((-.535, .10, 1.28), (.31, .20, 1.30), M['steel'])                         # rail
box((-.535, -.20, 1.55), (.31, .20, 1.565), M['steel'], .002)                 # etagere munitions
for i, x in enumerate((-.45, -.30, -.10, .12)):
    box((x, .0, 1.565), (x + .12, .16, 1.65), M['rackp' if i % 2 else 'black'], .004)
quad(-.53, 1.80, .30, 1.81, -.20, M['light'], name='inner_light')
keypad_bezel(rd, -.266, .008)
screen(rd, M['scr_rack'], y=-.266)
quad(.345, 1.62, .515, 1.68, -.2585, M['stripe'], name='stripe')
box((.385, -.266, .90), (.465, -.258, 1.02), M['black'], .004)                # lecteur de badge
quad(.395, .995, .455, 1.005, -.2662, M['led_g'], name='badge_led')
rack = finalize(rd['body'])
collision(rd['body'], [((-.55, -.26, 0), (.55, .25, 1.95))])

# porte vitree (origine = charniere)
for b in ring(0, 0, .83, 1.83, 0, .03, .05, M['rackp'], .004):
    pass
box((.05, .008, .90), (.78, .022, .94), M['rackp'])                           # traverse
quad(.05, .05, .78, 1.78, .015, M['glass'], name='glass')
box((.775, -.035, .80), (.79, -.02, 1.05), M['chrome'], .004)                 # poignee
box((.775, -.02, .82), (.79, 0, .835), M['chrome']); box((.775, -.02, 1.015), (.79, 0, 1.03), M['chrome'])
cyl((.80, -.002, 1.10), .012, .006, 'y', M['chrome'], 14)
for z in (.15, .9, 1.68):
    cyl((0, .0, z), .012, .10, 'z', M['chrome'], 12)
finalize(rd['parts']['door']['model'])
collision(rd['parts']['door']['model'], [((0, 0, 0), (.83, .03, 1.83))])

# ---------------------------------------------------------------------------------------------
# TOUCHES (origine = base de la touche, la touche sort vers -Y)
# ---------------------------------------------------------------------------------------------
ks, kd_ = DEV['key']['size'], DEV['key']['depth']
for lab, mname in DEV['keyModels'].items():
    box((-ks / 2, -kd_, -ks / 2), (ks / 2, 0, ks / 2), M['steel'], .0022, 2)
    quad(-ks / 2 + .002, -ks / 2 + .002, ks / 2 - .002, ks / 2 - .002, -kd_ - .0002, M['keys'], uv=CELLS[lab], name='face')
    finalize('prop_cfx_key_' + mname)

# ---------------------------------------------------------------------------------------------
# archetypes (.ytyp)
# ---------------------------------------------------------------------------------------------
items = []
for ob in EXPORT.objects:
    vs = [Vector(c) for c in ob.bound_box]
    mn = Vector((min(v.x for v in vs), min(v.y for v in vs), min(v.z for v in vs)))
    mx = Vector((max(v.x for v in vs), max(v.y for v in vs), max(v.z for v in vs)))
    c = (mn + mx) / 2; r = (mx - mn).length / 2
    small = 'key' in ob.name or 'wheel' in ob.name or 'flap' in ob.name
    items.append(f'''    <Item type="CBaseArchetypeDef">
      <lodDist value="{30.0 if small else 150.0:.8f}"/>
      <flags value="32"/>
      <specialAttribute value="0"/>
      <bbMin x="{mn.x:.6f}" y="{mn.y:.6f}" z="{mn.z:.6f}"/>
      <bbMax x="{mx.x:.6f}" y="{mx.y:.6f}" z="{mx.z:.6f}"/>
      <bsCentre x="{c.x:.6f}" y="{c.y:.6f}" z="{c.z:.6f}"/>
      <bsRadius value="{r:.6f}"/>
      <hdTextureDist value="{5.0 if small else 10.0:.8f}"/>
      <name>{ob.name}</name>
      <textureDictionary>{TXD}</textureDictionary>
      <clipDictionary/>
      <drawableDictionary/>
      <physicsDictionary/>
      <assetType>ASSET_TYPE_DRAWABLE</assetType>
      <assetName>{ob.name}</assetName>
      <extensions/>
    </Item>''')
open(os.path.join(OUT, 'cfx_devices.ytyp.xml'), 'w').write(
    '<?xml version="1.0" encoding="UTF-8"?>\n<CMapTypes>\n  <extensions/>\n  <archetypes>\n' + '\n'.join(items) +
    f'\n  </archetypes>\n  <name>cfx_devices</name>\n  <dependencies/>\n  <compositeEntityTypes/>\n</CMapTypes>\n')
bpy.data.collections.remove(BUILD)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'cfx_devices.blend'), compress=True)
print('[dev]', len(items), 'archetypes')

# ---------------------------------------------------------------------------------------------
# rendus : instances placees comme en jeu (memes offsets que le Lua)
# ---------------------------------------------------------------------------------------------
if not DO_RENDER:
    sys.exit(0)
OBJ = {o.name: o for o in EXPORT.objects}


def inst(name, mw):
    o = bpy.data.objects.new(name + '_i', OBJ[name].data); o.matrix_world = mw; ENV.objects.link(o); return o


def rot(axis, deg):
    return Matrix.Rotation(math.radians(deg), 4, axis.upper())


def place(t, base, opened):
    d = DEV[t]; mats = {'body': base}
    inst(d['body'], base)
    for pn, p in d['parts'].items():
        m = mats[p['parent']] @ Matrix.Translation(Vector(p['offset'])) @ rot(p['axis'], p['open'] * opened.get(pn, 0))
        mats[pn] = m; inst(p['model'], m)
    part = mats[d['keypad']['part']]
    for lab, x, y, z in key_positions(d):
        inst('prop_cfx_key_' + DEV['keyModels'][lab], part @ Matrix.Translation((x, y, z)))
    return mats


EXPORT.hide_render = True; COLS.hide_render = True
BUILD = bpy.data.collections.new('render_env'); scene.collection.children.link(BUILD)
W = material('env_wall', (.20, .19, .18), rough=.7)
F = material('env_floor', (.22, .21, .2), rough=.55)
box((-6, -6, -.02), (6, 6, 0), F); box((-6, .45, 0), (6, .55, 3.2), W)
P = {'safe': Matrix.Translation((-2.3, .14, 0)), 'keypad': Matrix.Translation((-1.45, .45, 1.15)),
     'vend': Matrix.Translation((0, .05, 0)), 'rack': Matrix.Translation((1.5, .20, 0))}
place('safe', P['safe'], {'door': .62, 'wheel': 1})
place('safe', Matrix.Translation((-3.25, .14, 0)), {})
place('keypad', P['keypad'], {})
place('vend', P['vend'], {'flap': .45})
place('rack', P['rack'], {'door': .55})
gun = material('env_gun', (.03, .03, .03), metal=.5, rough=.35)   # armes factices pour le rendu
for x in DEV['rack']['slots']['x'][:4]:
    for g in (box((x - .012, .02, .18), (x + .012, .09, 1.15), gun, .004),
              box((x - .014, -.01, .55), (x + .014, .12, .75), gun, .004)):
        g.matrix_world = P['rack'] @ g.matrix_world
w = bpy.data.worlds.new('w'); scene.world = w
try:
    w.use_nodes = True
except Exception:
    pass
w.node_tree.nodes['Background'].inputs['Strength'].default_value = .04


def area(loc, target, energy, size, color=(1, 1, 1)):
    ld = bpy.data.lights.new('a', 'AREA'); ld.energy = energy; ld.size = size; ld.color = color
    lo = bpy.data.objects.new('a', ld); lo.location = loc
    lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); ENV.objects.link(lo)


area((-1.5, -3, 3), (-.5, 0, 1), 260, 3, (1, .95, .9))
area((2.5, -2.5, 2), (.5, 0, 1), 110, 3, (.85, .9, 1))
area((0, -1, 3.1), (0, 0, 0), 70, 2.5)


def cam(loc, target, lens):
    cd = bpy.data.cameras.new('c'); cd.lens = lens
    co = bpy.data.objects.new('c', cd); co.location = loc
    co.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); ENV.objects.link(co)
    return co


scene.render.engine = 'CYCLES'; scene.cycles.device = 'CPU'; scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.view_settings.view_transform = 'AgX' if 'AgX' in [i.identifier for i in scene.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Filmic'
SHOTS = [
    ('render_dev_group', (-.85, -5.2, 1.9), (-.8, 0, .95), 30, 1600, 900),
    ('render_dev_safe', (-1.7, -1.55, 1.25), (-2.25, -.1, .55), 40, 1200, 900),
    ('render_dev_safe_keypad', (-3.05, -.70, .98), (-3.12, -.17, .72), 50, 1200, 900),
    ('render_dev_wallpad', (-1.3, -.55, 1.38), (-1.45, .42, 1.27), 70, 1000, 900),
    ('render_dev_vend', (.75, -1.9, 1.35), (0, -.1, .95), 35, 1000, 1200),
    ('render_dev_vend_panel', (.55, -.95, 1.42), (.3, -.4, 1.28), 50, 1200, 900),
    ('render_dev_rack', (2.3, -2.1, 1.3), (1.45, 0, .95), 32, 1000, 1200),
]
for name, loc, tgt, lens, rx, ry in SHOTS:
    scene.camera = cam(loc, tgt, lens)
    scene.render.resolution_x, scene.render.resolution_y = rx, ry
    scene.render.filepath = os.path.join(OUT, name + '.png')
    bpy.ops.render.render(write_still=True)
    print('[dev] rendu', name)
