"""
Generateur procedural du prop `prop_atm_ncr` (distributeur "Self Service Banking" facon NCR SelfServ).

Toute la geometrie interactive (ecran, 8 boutons lateraux, pave, lecteur de carte, fente recu,
trappe a billets) est lue dans shared/layout.json : le Lua (hitboxes, camera) et le modele
partagent donc EXACTEMENT les memes coordonnees.

Usage (Blender 4.x / 5.x) :
    blender -b -P tools/blender/build_atm_ncr.py -- [--render] [--samples 64]
ou avec le module pip `bpy` (Python 3.11) :
    python tools/blender/build_atm_ncr.py --render

Sorties (tools/blender/out/) :
    prop_atm_ncr.blend        scene complete (objet export + collision + empties slot_cash/slot_receipt)
    prop_atm_ncr.glb          apercu universel
    prop_atm_ncr.ytyp.xml     archetype CodeWalker (a convertir en .ytyp)
    textures/*.png            textures PBR generees (metal brosse, peinture, normal maps)
    render_*.png              rendus Cycles (si --render)
"""
import bpy, bmesh, json, math, os, sys
import numpy as np
from mathutils import Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
RES = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(HERE, 'out')
TEX = os.path.join(OUT, 'textures')
os.makedirs(TEX, exist_ok=True)

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
DO_RENDER = '--render' in argv
SAMPLES = int(argv[argv.index('--samples') + 1]) if '--samples' in argv else 64

with open(os.path.join(RES, 'shared', 'layout.json'), encoding='utf-8') as f:
    L = json.load(f)
NAME = L['model']

FONT_PATHS = [
    '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    'C:/Windows/Fonts/arialbd.ttf',
    '/Library/Fonts/Arial Bold.ttf',
]

# --------------------------------------------------------------------------------------------
# scene
# --------------------------------------------------------------------------------------------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'

COL = bpy.data.collections.new('ATM_build');   scene.collection.children.link(COL)
CUT = bpy.data.collections.new('ATM_cutters'); scene.collection.children.link(CUT)
FIN = bpy.data.collections.new(NAME);          scene.collection.children.link(FIN)
ENV = bpy.data.collections.new('preview_env'); scene.collection.children.link(ENV)

# --------------------------------------------------------------------------------------------
# reperes (identiques a client/input.lua)
# --------------------------------------------------------------------------------------------
PLANES = dict(L['planes'])
PLANES['front'] = {'origin': [0.0, -0.300, 0.0], 'tilt': 0}     # facade basse (trappe a billets)
PLANES['sign'] = {'origin': [0.0, -0.2565, 0.0], 'tilt': 0}      # enseigne lumineuse


def P(plane, u, v, lift=0.0):
    p = PLANES[plane]
    t = math.radians(p['tilt'])
    up = Vector((0, math.sin(t), math.cos(t)))
    n = Vector((0, -math.cos(t), math.sin(t)))
    return Vector(p['origin']) + Vector((u, 0, 0)) + up * v + n * lift


def R(plane):
    return Euler((math.radians(90 - PLANES[plane]['tilt']), 0, 0))


def yz(vec):
    return (vec.y, vec.z)

# --------------------------------------------------------------------------------------------
# textures PBR generees (numpy) -> PNG, exportables telles quelles dans le .ytd
# --------------------------------------------------------------------------------------------
rng = np.random.default_rng(1977)


def blur(a, k, axis):
    if k < 1:
        return a
    pad = [(0, 0), (0, 0)]
    pad[axis] = (k, k)
    c = np.cumsum(np.pad(a, pad, mode='wrap'), axis=axis)
    c = np.insert(c, 0, 0, axis=axis)
    n = a.shape[axis]
    lo = np.take(c, range(0, n), axis=axis)
    hi = np.take(c, range(2 * k + 1, 2 * k + 1 + n), axis=axis)
    return (hi - lo) / (2 * k + 1)


def norm01(a):
    a = a - a.min()
    return a / (a.max() + 1e-9)


def to_normal(h, strength):
    gy, gx = np.gradient(h)
    nx, ny, nz = -gx * strength, -gy * strength, np.ones_like(h)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz)
    return np.stack([nx / ln * .5 + .5, ny / ln * .5 + .5, nz / ln * .5 + .5], -1)


def save_img(name, rgb, non_color=False):
    h, w = rgb.shape[:2]
    rgba = np.concatenate([rgb, np.ones((h, w, 1))], -1).astype(np.float32)
    img = bpy.data.images.new(name, width=w, height=h, alpha=False)
    img.pixels.foreach_set(rgba.ravel())
    if non_color:
        img.colorspace_settings.name = 'Non-Color'
    img.filepath_raw = os.path.join(TEX, name + '.png')
    img.file_format = 'PNG'
    img.save()
    img.pack()
    return img


S = 1024
# acier brosse : stries horizontales longues + micro-rayures
n0 = rng.random((S, S))
streak = norm01(blur(blur(n0, 90, 1), 1, 0))
fine = norm01(blur(rng.random((S, S)), 12, 1))
scratch = np.zeros((S, S))
for _ in range(140):
    y = rng.integers(0, S); x0 = rng.integers(0, S); ln = rng.integers(40, 400)
    scratch[y, x0:x0 + ln] = rng.random() * .8
scratch = blur(scratch, 1, 0)
steel_h = streak * .6 + fine * .4
v = .58 + (steel_h - .5) * .10 + scratch * .05
IMG_STEEL_D = save_img('atm_steel_d', np.stack([v * .96, v * .975, v * 1.0], -1).clip(0, 1))
IMG_STEEL_R = save_img('atm_steel_r', np.repeat((.24 + (1 - steel_h) * .14 - scratch * .05)[..., None], 3, -1).clip(0, 1), True)
IMG_STEEL_N = save_img('atm_steel_n', to_normal(steel_h * 1.2 + scratch, 2.0), True)

# peinture graphite metallisee : peau d'orange + paillettes
peel = norm01(blur(blur(rng.random((S, S)), 7, 0), 7, 1))
flake = rng.random((S, S)) ** 18
base = np.array([.052, .058, .064])
paint = base[None, None, :] * (1 + (peel[..., None] - .5) * .10) + flake[..., None] * .05
IMG_PAINT_D = save_img('atm_paint_d', paint.clip(0, 1))
IMG_PAINT_N = save_img('atm_paint_n', to_normal(peel, 1.2), True)
dirt = norm01(blur(blur(rng.random((S, S)), 40, 0), 40, 1))
IMG_PAINT_R = save_img('atm_paint_r', np.repeat((.30 + dirt * .16 + flake * .1)[..., None], 3, -1).clip(0, 1), True)

# plastique noir grene (bezel, pave)
grain = norm01(blur(blur(rng.random((S, S)), 2, 0), 2, 1))
IMG_PLAST_N = save_img('atm_plastic_n', to_normal(grain, 1.5), True)

# ecran : capture du DUI (tools/screenshot_screens.js) sinon fond vert uni
screen_png = os.path.join(RES, 'tools', 'previews', 'screen_welcome.png')
if os.path.exists(screen_png):
    IMG_SCREEN = bpy.data.images.load(screen_png)
    IMG_SCREEN.name = 'atm_screen_txd'
    IMG_SCREEN.pack()
else:
    IMG_SCREEN = save_img('atm_screen_txd', np.tile(np.array([.06, .42, .23]), (512, 1024, 1)))

# --------------------------------------------------------------------------------------------
# materiaux (Principled BSDF -> convertibles en shaders GTA avec Sollumz)
# --------------------------------------------------------------------------------------------

def _set(node, names, value):
    for n in names:
        if n in node.inputs:
            node.inputs[n].default_value = value
            return


def material(name, color=(.5, .5, .5), metal=0.0, rough=.5, coat=0.0, aniso=0.0,
             emit=None, emit_strength=0.0, d=None, r=None, nrm=None, nrm_strength=.6):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    b = nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(b.outputs[0], out.inputs['Surface'])
    _set(b, ['Base Color'], (*color, 1))
    _set(b, ['Metallic'], metal)
    _set(b, ['Roughness'], rough)
    _set(b, ['Coat Weight', 'Clearcoat'], coat)
    _set(b, ['Coat Roughness', 'Clearcoat Roughness'], .06)
    _set(b, ['Anisotropic'], aniso)
    if emit is not None:
        _set(b, ['Emission Color', 'Emission'], (*emit, 1))
        _set(b, ['Emission Strength'], emit_strength)

    def tex(img):
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = img
        return t
    if d is None:
        # texture unie : les shaders GTA (default/normal/emissive) prennent la couleur dans la texture
        c = emit if emit is not None else color
        srgb = np.array([ch ** (1 / 2.2) for ch in c])
        d = save_img(name + '_d', np.tile(srgb, (8, 8, 1)))
    if d is not None:
        nt.links.new(tex(d).outputs['Color'], b.inputs['Base Color'])
    if r is not None:
        nt.links.new(tex(r).outputs['Color'], b.inputs['Roughness'])
    if nrm is not None:
        nm = nt.nodes.new('ShaderNodeNormalMap')
        nm.inputs['Strength'].default_value = nrm_strength
        nt.links.new(tex(nrm).outputs['Color'], nm.inputs['Color'])
        nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m


M = {
    'body':   material('atm_body', (.055, .06, .066), metal=.15, rough=.45, coat=.18, d=IMG_PAINT_D, r=IMG_PAINT_R, nrm=IMG_PAINT_N, nrm_strength=.25),
    'steel':  material('atm_steel', (.6, .6, .62), metal=1.0, rough=.28, aniso=.55, d=IMG_STEEL_D, r=IMG_STEEL_R, nrm=IMG_STEEL_N, nrm_strength=.35),
    'chrome': material('atm_chrome', (.8, .8, .82), metal=1.0, rough=.12),
    'green':  material('atm_green_paint', (.02, .36, .17), metal=.3, rough=.3, coat=.8),
    'black':  material('atm_black_plastic', (.018, .019, .021), rough=.55, nrm=IMG_PLAST_N, nrm_strength=.35),
    'gloss':  material('atm_gloss_black', (.006, .006, .007), rough=.06, coat=1.0),
    'slot':   material('atm_slot_dark', (.003, .003, .003), rough=.9),
    'key':    material('atm_key_steel', (.72, .72, .74), metal=1.0, rough=.22, d=IMG_STEEL_D, r=IMG_STEEL_R),
    'red':    material('atm_key_red', (.62, .04, .03), rough=.28, coat=.6),
    'yellow': material('atm_key_yellow', (.85, .58, .03), rough=.28, coat=.6),
    'kgreen': material('atm_key_green', (.03, .42, .15), rough=.28, coat=.6),
    'label':  material('atm_label_white', (.9, .9, .88), rough=.4),
    'labelk': material('atm_label_black', (.02, .02, .02), rough=.4),
    'glow':   material('atm_green_glow', (.13, .77, .37), rough=.3, emit=(.13, .77, .37), emit_strength=9.0),
    'led':    material('atm_led_green', (.2, 1, .45), emit=(.2, 1, .45), emit_strength=14.0),
    'sign':   material('atm_sign_backlit', (.95, .97, .96), rough=.25, emit=(.93, 1, .95), emit_strength=3.5),
    'rubber': material('atm_rubber', (.01, .01, .01), rough=.85),
}
IMG_ATLAS = bpy.data.images.load(os.path.join(HERE, 'assets', 'atm_labels.png'))
IMG_ATLAS.name = 'atm_labels'
IMG_ATLAS.pack()
with open(os.path.join(HERE, 'assets', 'atm_labels.json')) as f:
    CELLS = json.load(f)
M['atlas'] = material('atm_atlas', (1, 1, 1), metal=.35, rough=.35, d=IMG_ATLAS)


def emissive_tex(name, img, strength):
    """materiau a emission pure (couleurs fideles a l'image) ; 'sz_diffuse' indique a l'export Sollumz quelle image mettre dans DiffuseSampler"""
    if name in bpy.data.materials:          # remplace la version unie creee dans M
        bpy.data.materials.remove(bpy.data.materials[name])
    m = material(name, (1, 1, 1), rough=.05, emit=(1, 1, 1), emit_strength=strength, d=img)
    nt = m.node_tree
    tn = [n for n in nt.nodes if n.type == 'TEX_IMAGE'][0]
    b = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
    for lk in [lk for lk in nt.links if lk.to_socket == b.inputs['Base Color']]:
        nt.links.remove(lk)
    b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    nt.links.new(tn.outputs['Color'], b.inputs['Emission Color'] if 'Emission Color' in b.inputs else b.inputs['Emission'])
    m['sz_diffuse'] = img.name
    return m, tn


# ecran : nom exact attendu par AddReplaceTexture (Config.ScreenTxn = 'atm_screen_txd')
M['screen'], tex_node = emissive_tex('atm_screen_txd', IMG_SCREEN, 1.0)
M['sign'], _ = emissive_tex('atm_sign_backlit', IMG_ATLAS, 2.2)

# --------------------------------------------------------------------------------------------
# helpers geometrie
# --------------------------------------------------------------------------------------------

def link(ob, col=COL):
    col.objects.link(ob)
    return ob


def mesh_obj(name, bm, mat, col=COL):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    ob = link(bpy.data.objects.new(name, me), col)
    if mat is not None:
        me.materials.append(mat)
    return ob


LOD = 0   # niveau en cours de construction (0 = High, 1 = Med, 2 = Low)


def bevel(ob, w, segs=3, angle=30):
    if LOD > 0 or segs <= 0 or w <= 0:
        return ob
    segs = min(segs, 2)
    m = ob.modifiers.new('Bevel', 'BEVEL')
    m.width = w
    m.segments = segs
    m.limit_method = 'ANGLE'
    m.angle_limit = math.radians(angle)
    m.harden_normals = True
    m.miter_outer = 'MITER_ARC'
    return ob


def box(name, size, loc, rot=None, mat=None, bev=0.0, segs=3, col=COL):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    ob = mesh_obj(name, bm, mat, col)
    ob.location = loc
    if rot is not None:
        ob.rotation_euler = rot
    if bev > 0:
        bevel(ob, bev, segs)
    return ob


def pbox(name, plane, u, v, w, h, d, lift=0.0, mat=None, bev=0.0, segs=3, col=COL):
    """boite posee sur un plan : w (le long de X), h (le long du 'haut' du plan), d (epaisseur, normale)"""
    return box(name, (w, h, d), P(plane, u, v, lift + d / 2), R(plane), mat, bev, segs, col)


def cyl(name, r, depth, loc, rot=None, mat=None, verts=32, bev=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=depth)
    ob = mesh_obj(name, bm, mat)
    ob.location = loc
    if rot is not None:
        ob.rotation_euler = rot
    if bev:
        bevel(ob, bev, 2)
    return ob


def sphere(name, r, loc, mat, scale=(1, 1, 1)):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=r)
    ob = mesh_obj(name, bm, mat)
    ob.location = loc
    ob.scale = scale
    return ob


def extrude_profile(name, pts, x0, x1, mat, bev=0.0):
    """profil (y, z) extrude le long de X entre x0 et x1"""
    bm = bmesh.new()
    a = [bm.verts.new((x0, y, z)) for y, z in pts]
    b = [bm.verts.new((x1, y, z)) for y, z in pts]
    bm.faces.new(a)
    bm.faces.new(list(reversed(b)))
    n = len(pts)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = mesh_obj(name, bm, mat)
    if bev:
        bevel(ob, bev, 3)
    return ob


_font = None
for fp in FONT_PATHS:
    if os.path.exists(fp):
        _font = bpy.data.fonts.load(fp)
        break


def text(name, body, size, plane, u, v, lift, mat, extrude=0.0004, align='CENTER'):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.size = size
    cu.align_x = align
    cu.align_y = 'CENTER'
    cu.extrude = extrude
    if _font:
        cu.font = _font
    cu.materials.append(mat)
    ob = link(bpy.data.objects.new(name, cu))
    ob.location = P(plane, u, v, lift + extrude)
    ob.rotation_euler = R(plane)
    return ob


def plane_quad(name, plane, u, v, w, h, lift, mat, rect=(0, 0, 1, 1)):
    """quad avec UV = rect (u0, v0, u1, v1) : ecran, enseigne, decalques de l'atlas"""
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new('UVMap')
    u0, v0, u1, v1 = rect
    corners = [(-w / 2, -h / 2, (u0, v0)), (w / 2, -h / 2, (u1, v0)), (w / 2, h / 2, (u1, v1)), (-w / 2, h / 2, (u0, v1))]
    vs = [bm.verts.new((x, y, 0)) for x, y, _ in corners]
    f = bm.faces.new(vs)
    for loop, (_, _, uv) in zip(f.loops, corners):
        loop[uvl].uv = uv
    ob = mesh_obj(name, bm, mat)
    ob.location = P(plane, u, v, lift)
    ob.rotation_euler = R(plane)
    ob['keep_uv'] = True
    return ob

def abox(name, plane, u, v, w, h, d, lift, cell, bev=0.0, segs=1, mat=None):
    """boite posee sur un plan dont la face avant prend une case de l'atlas ; les cotes prennent le bord de la case"""
    ob = pbox(name, plane, u, v, w, h, d, lift, mat or M['atlas'])
    me = ob.data
    uvl = me.uv_layers.new(name='UVMap').data
    u0, v0, u1, v1 = CELLS[cell]
    edge = (u0 + (u1 - u0) * .02, v0 + (v1 - v0) * .02)
    for poly in me.polygons:
        top = poly.normal.z > .9
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            uvl[li].uv = (u0 + (co.x / w + .5) * (u1 - u0), v0 + (co.y / h + .5) * (v1 - v0)) if top else edge
    ob['keep_uv'] = True
    bevel(ob, bev, segs)
    return ob


# --------------------------------------------------------------------------------------------
# MODELE
# --------------------------------------------------------------------------------------------
W = 0.76                      # largeur caisson
X0, X1 = -W / 2, W / 2
scr_def = L['screen']
BEZ = 0.015                   # epaisseur du cadre devant la dalle (dalle en retrait de 15 mm)
KEY_CELL = {'BLANK1': 'key_blank', 'BLANK2': 'key_blank', 'BLANK3': 'key_fn_blank'}

# profil lateral du caisson : facade basse, console inclinee, contremarche, bezel incline, toit
PROFILE = [
    (0.330, 0.060),
    (-0.300, 0.060),
    (-0.300, 0.905),
    (-0.468, 0.936),
    (-0.506, 0.966),
    yz(P('console', 0, -0.110)),
    yz(P('console', 0, 0.090)),
    yz(P('screen', 0, -0.175, BEZ)),
    yz(P('screen', 0, 0.175, BEZ)),
    (-0.236, 1.600),
    (0.330, 1.600),
]


def build_model(lod):
    """lod 0 = High (~4k tri, chanfreins), 1 = Med (~1.5k, aretes vives, details conserves), 2 = Low (~400, volumes + decalques)"""
    global LOD
    LOD = lod

    # 1) caisson
    body = extrude_profile('body', PROFILE, X0, X1, M['body'])
    if lod < 2:
        cutter = pbox('cut_screen', 'screen', 0, 0, scr_def['w'] + 0.016, scr_def['h'] + 0.016, 0.06, col=CUT)
        cutter.hide_render = True
        bo = body.modifiers.new('ScreenRecess', 'BOOLEAN')
        bo.operation = 'DIFFERENCE'
        bo.object = cutter
        try:
            bo.solver = 'EXACT'
        except Exception:
            pass
    bevel(body, 0.004, 1, 35)
    box('plinth', (0.80, 0.70, 0.06), (0, 0.015, 0.03), mat=M['black'], bev=0.005, segs=1)
    if lod < 2:
        for sx in (-1, 1):
            box(f'stripe_{sx}', (0.004, 0.035, 1.42), (sx * (W / 2 + 0.002), -0.255, 0.80), mat=M['green'])

    # 2) capot de confidentialite
    b0 = P('screen', 0, -0.175, BEZ)
    t0 = P('screen', 0, 0.205, BEZ)
    for sx in (-1, 1):
        wing = [yz(b0 + Vector((0, 0.010, 0))), yz(t0 + Vector((0, 0.010, 0))),
                (t0.y - 0.115, t0.z + 0.004), (b0.y - 0.070, b0.z - 0.010)]
        extrude_profile(f'hood_wing_{sx}', wing, sx * (W / 2) - (0.022 if sx > 0 else 0),
                        sx * (W / 2) + (0.0 if sx > 0 else 0.022), M['body'], bev=0.003)
    cap = [(t0.y + 0.012, t0.z - 0.006), (t0.y + 0.010, t0.z + 0.018), (t0.y - 0.118, t0.z + 0.018), (t0.y - 0.118, t0.z + 0.002)]
    extrude_profile('hood_cap', cap, X0, X1, M['body'], bev=0.003)
    if lod < 2:
        box('hood_led', (W - 0.06, 0.004, 0.004), (0, t0.y - 0.112, t0.z), mat=M['glow'])

    # 3) dalle (UV 0..1 : cible du DUI) + cadre noir brillant
    ow, oh = scr_def['w'] + 0.016, scr_def['h'] + 0.016
    fw, fh = scr_def['w'] + 0.13, scr_def['h'] + 0.05
    if lod < 2:
        plane_quad('screen_glass_frame', 'screen', 0, 0, ow, oh, 0.0002, M['gloss'])
        plane_quad('screen', 'screen', scr_def['u'], scr_def['v'], scr_def['w'], scr_def['h'], 0.0008, M['screen'])
        sw, th = (fw - ow) / 2, (fh - oh) / 2
        for nm, u, v, w, h in [('l', -(ow + sw) / 2, 0, sw, fh), ('r', (ow + sw) / 2, 0, sw, fh),
                               ('t', 0, (oh + th) / 2, ow, th), ('b', 0, -(oh + th) / 2, ow, th)]:
            pbox(f'bezel_{nm}', 'screen', u, v, w, h, 0.003, lift=BEZ, mat=M['gloss'])
    else:
        plane_quad('bezel', 'screen', 0, 0, fw, fh, BEZ + 0.0005, M['gloss'])
        plane_quad('screen', 'screen', scr_def['u'], scr_def['v'], scr_def['w'], scr_def['h'], BEZ + 0.0012, M['screen'])
    if lod == 0:
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=6, radius=0.011)
        dome = mesh_obj('cam_dome', bm, M['gloss'])
        dome.location = P('screen', 0, 0.135, BEZ + 0.003)
        dome.scale = (1, 1, .6)

    # 4) boutons lateraux
    if lod < 2:
        for b in L['buttons']:
            if b['kind'] == 'side':
                abox(f"side_{b['id']}", b['plane'], b['u'], b['v'], b['w'], b['h'], 0.007, BEZ + 0.003, 'side', bev=0.0015)

    # 5) pave numerique (touches separees en High/Med, decalque plat en Low)
    if lod < 2:
        pbox('keypad_plate', 'console', -0.040, 0.0, 0.222, 0.190, 0.004, mat=M['steel'], bev=0.002, segs=1)
        pbox('keypad_shield_l', 'console', -0.155, 0.0, 0.006, 0.19, 0.030, lift=0.004, mat=M['black'])
        pbox('keypad_shield_r', 'console', 0.075, 0.0, 0.006, 0.19, 0.030, lift=0.004, mat=M['black'])
        pbox('keypad_shield_t', 'console', -0.040, 0.098, 0.236, 0.006, 0.034, lift=0.004, mat=M['black'])
        for b in L['buttons']:
            if b['plane'] == 'console' and b['kind'] in ('digit', 'fn', 'blank'):
                cellname = KEY_CELL.get(b['id'], f"key_{b['id']}")
                abox(f"key_{b['id']}", 'console', b['u'], b['v'], b['w'], b['h'], 0.009, 0.004, cellname, bev=0.0025)
    else:
        plane_quad('keypad', 'console', -0.040, 0.0, 0.222, 0.190, 0.002, M['atlas'], CELLS['keypad'])

    # 6) lecteur de carte (face superieure = case 'card' de l'atlas : anneau vert, fente, LED)
    card = next(b for b in L['buttons'] if b['kind'] == 'card')
    abox('card_reader', 'console', card['u'], card['v'], card['w'], card['h'], 0.030, 0.0, 'card', bev=0.005, segs=2)

    # 7) ticket, haut-parleur
    rc = L['receipt']
    if lod < 2:
        abox('receipt', 'console', rc['u'], rc['v'], rc['w'], rc['h'], 0.004, 0.0, 'receipt')
        abox('speaker', 'console', -0.235, -0.060, 0.06, 0.04, 0.002, 0.0, 'speaker')
    else:
        plane_quad('receipt', 'console', rc['u'], rc['v'], rc['w'], rc['h'], 0.001, M['atlas'], CELLS['receipt'])

    # 8) trappe a billets, porte de service, logo
    abox('cash', 'front', 0.0, 0.845, 0.36, 0.115, 0.010, 0.0, 'cash', bev=0.003)
    if lod < 2:
        pbox('service_door', 'front', 0.0, 0.42, 0.66, 0.66, 0.004, mat=M['body'], bev=0.002, segs=1)
        abox('logo', 'front', 0.0, 0.62, 0.30, 0.05, 0.002, 0.004, 'logo')
    if lod == 0:
        cyl('service_lock', 0.011, 0.006, P('front', 0.27, 0.62, 0.005), R('front'), M['chrome'], verts=12)

    # 9) enseigne retroeclairee (decalque de l'atlas, emissive)
    box('topper', (W, 0.56, 0.17), (0, 0.025, 1.685), mat=M['body'], bev=0.004, segs=1)
    plane_quad('sign_panel', 'sign', 0.0, 1.690, W - 0.03, 0.125, 0.0, M['sign'], CELLS['sign'])

    # 10) empties (trappe a billets / ticket) : une seule fois
    if lod == 0:
        for bone, pos in L['bones'].items():
            e = bpy.data.objects.new(bone, None)
            e.empty_display_type = 'ARROWS'
            e.empty_display_size = 0.05
            e.location = Vector(pos)
            FIN.objects.link(e)


# --------------------------------------------------------------------------------------------
# finalisation : modificateurs appliques, UV box-mapping, jointure en un seul objet
# --------------------------------------------------------------------------------------------

def box_uv(me, scale=1.6):
    if not me.uv_layers:
        me.uv_layers.new(name='UVMap')
    uv = me.uv_layers.active.data
    for poly in me.polygons:
        nrm = poly.normal
        ax = max(range(3), key=lambda i: abs(nrm[i]))
        for li in poly.loop_indices:
            co = me.vertices[me.loops[li].vertex_index].co
            a, b = ((co.y, co.z), (co.x, co.z), (co.x, co.y))[ax]
            uv[li].uv = (a * scale, b * scale)


def join(objs, name):
    with bpy.context.temp_override(active_object=objs[0], selected_editable_objects=objs, selected_objects=objs):
        bpy.ops.object.join()
    ob = objs[0]
    ob.name = name
    ob.data.name = name
    with bpy.context.temp_override(active_object=ob, selected_editable_objects=[ob], selected_objects=[ob]):
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return ob


def finalize(name):
    dg = bpy.context.evaluated_depsgraph_get()
    parts = []
    for ob in list(COL.objects):
        ev = ob.evaluated_get(dg)
        me = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg)
        if not ob.get('keep_uv'):
            box_uv(me)
        nob = bpy.data.objects.new(ob.name, me)
        nob.matrix_world = ob.matrix_world.copy()
        FIN.objects.link(nob)
        parts.append(nob)
    for ob in list(COL.objects) + list(CUT.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    return join(parts, name)


LODS = {}
for lod, suffix in ((0, ''), (1, '_med'), (2, '_low')):
    build_model(lod)
    LODS[lod] = finalize(NAME + suffix)
    tris = sum(len(p.vertices) - 2 for p in LODS[lod].data.polygons)
    print(f'[atm] LOD{lod} {LODS[lod].name}: {tris} triangles')
bpy.data.collections.remove(COL)
bpy.data.collections.remove(CUT)
atm = LODS[0]
for lod in (1, 2):
    LODS[lod].hide_render = True
    LODS[lod].hide_set(True)

# --------------------------------------------------------------------------------------------
# rendu photo (Cycles)
# --------------------------------------------------------------------------------------------

def env_setup():
    w = bpy.data.worlds.new('world')
    scene.world = w
    try:
        w.use_nodes = True
    except Exception:
        pass
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld')
    bg = nt.nodes.new('ShaderNodeBackground')
    bg.inputs['Strength'].default_value = 0.10
    sky = nt.nodes.new('ShaderNodeTexSky')
    for t in ('MULTIPLE_SCATTERING', 'NISHITA', 'SINGLE_SCATTERING', 'HOSEK_WILKIE'):
        try:
            sky.sky_type = t
            break
        except Exception:
            continue
    try:
        sky.sun_elevation = math.radians(28)
        sky.sun_rotation = math.radians(205)
    except Exception:
        pass
    nt.links.new(sky.outputs[0], bg.inputs['Color'])
    nt.links.new(bg.outputs[0], out.inputs['Surface'])

    # sol beton + mur carrele derriere
    conc = material('env_concrete', (.32, .31, .29), rough=.8)
    ct = conc.node_tree
    nz = ct.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 14; nz.inputs['Detail'].default_value = 12
    ramp = ct.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (.20, .195, .185, 1); ramp.color_ramp.elements[1].color = (.40, .39, .37, 1)
    pb = [n for n in ct.nodes if n.type == 'BSDF_PRINCIPLED'][0]
    ct.links.new(nz.outputs['Fac'], ramp.inputs['Fac']); ct.links.new(ramp.outputs['Color'], pb.inputs['Base Color'])
    bump = ct.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .25
    ct.links.new(nz.outputs['Fac'], bump.inputs['Height']); ct.links.new(bump.outputs['Normal'], pb.inputs['Normal'])
    box('floor', (8, 8, .02), (0, 0, -.01), mat=conc, col=ENV)

    wall = material('env_wall', (.55, .54, .51), rough=.65)
    wt = wall.node_tree
    br = wt.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 3.2
    br.inputs['Color1'].default_value = (.47, .46, .44, 1); br.inputs['Color2'].default_value = (.52, .51, .48, 1)
    br.inputs['Mortar'].default_value = (.25, .25, .24, 1); br.inputs['Mortar Size'].default_value = .006
    pw = [n for n in wt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
    wt.links.new(br.outputs['Color'], pw.inputs['Base Color'])
    box('wall', (6, .1, 3.2), (0, .40, 1.6), mat=wall, col=ENV)

    def area(name, loc, target, energy, size, color=(1, 1, 1)):
        ld = bpy.data.lights.new(name, 'AREA'); ld.energy = energy; ld.size = size; ld.color = color
        lo = bpy.data.objects.new(name, ld); lo.location = loc
        lo.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        ENV.objects.link(lo)
    area('key', (-1.6, -2.0, 2.6), (0, -.2, 1.1), 320, 1.6, (1, .96, .9))
    area('fill', (1.8, -1.6, 1.4), (0, -.2, 1.0), 90, 2.0, (.85, .9, 1))
    area('rim', (1.2, 1.2, 2.4), (0, 0, 1.2), 120, 1.0)


def cam(name, loc, target, lens=None, fov_v=None):
    cd = bpy.data.cameras.new(name)
    if fov_v:
        cd.sensor_fit = 'VERTICAL'
        cd.angle = math.radians(fov_v)
    else:
        cd.lens = lens
    co = bpy.data.objects.new(name, cd)
    co.location = Vector(loc)
    co.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    ENV.objects.link(co)
    return co


def render(camobj, path, rx, ry):
    scene.camera = camobj
    scene.render.resolution_x, scene.render.resolution_y = rx, ry
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print('[atm] rendu', path)


if DO_RENDER:
    env_setup()
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = SAMPLES
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception:
        pass
    try:
        scene.view_settings.view_transform = 'AgX'
        scene.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        pass
    scene.render.film_transparent = False
    scene.render.image_settings.file_format = 'PNG'

    c1 = cam('cam_hero', (-1.15, -1.95, 1.50), (0.02, -0.12, 1.00), lens=50)
    c1.data.dof.use_dof = True; c1.data.dof.focus_distance = 2.1; c1.data.dof.aperture_fstop = 4.0
    render(c1, os.path.join(OUT, 'render_hero.png'), 1100, 1400)

    gc = L['camera']
    c2 = cam('cam_ingame', gc['offset'], gc['target'], fov_v=gc['fov'])
    render(c2, os.path.join(OUT, 'render_ingame_view.png'), 1600, 900)

    surp = os.path.join(RES, 'tools', 'previews', 'screen_surprise.png')
    if os.path.exists(surp):
        img = bpy.data.images.load(surp)
        tex_node.image = img
        sc = L['surpriseCamera']
        c3 = cam('cam_surprise', sc['offset'], sc['target'], fov_v=sc['fov'])
        render(c3, os.path.join(OUT, 'render_maman.png'), 1600, 900)
        tex_node.image = IMG_SCREEN

    # l'environnement n'est pas exporte
    for ob in list(ENV.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
bpy.data.collections.remove(ENV)

# --------------------------------------------------------------------------------------------
# export : un seul mesh + collision + archetype
# --------------------------------------------------------------------------------------------
for e in [o for o in FIN.objects if o.type == 'EMPTY']:
    e.parent = atm

# collision simplifiee (caisson + console + enseigne) pour Sollumz "Convert to Composite"
col_bm = bmesh.new()
for size, loc in [((0.80, 0.70, 1.62), (0, 0.015, 0.81)), ((0.76, 0.24, 0.16), (0, -0.39, 0.99)), ((0.76, 0.56, 0.17), (0, 0.025, 1.685))]:
    tmp = bmesh.ops.create_cube(col_bm, size=1.0)
    bmesh.ops.scale(col_bm, vec=Vector(size), verts=tmp['verts'])
    bmesh.ops.translate(col_bm, vec=Vector(loc), verts=tmp['verts'])
colob = mesh_obj(NAME + '_col', col_bm, None, FIN)
colob.display_type = 'WIRE'
colob.hide_render = True

# bounding box -> ytyp
vs = [atm.matrix_world @ v.co for v in atm.data.vertices]
mn = Vector((min(v.x for v in vs), min(v.y for v in vs), min(v.z for v in vs)))
mx = Vector((max(v.x for v in vs), max(v.y for v in vs), max(v.z for v in vs)))
ctr = (mn + mx) / 2
rad = (mx - mn).length / 2
ytyp = f'''<?xml version="1.0" encoding="UTF-8"?>
<CMapTypes>
  <extensions/>
  <archetypes>
    <Item type="CBaseArchetypeDef">
      <lodDist value="120.00000000"/>
      <flags value="32"/>
      <specialAttribute value="0"/>
      <bbMin x="{mn.x:.6f}" y="{mn.y:.6f}" z="{mn.z:.6f}"/>
      <bbMax x="{mx.x:.6f}" y="{mx.y:.6f}" z="{mx.z:.6f}"/>
      <bsCentre x="{ctr.x:.6f}" y="{ctr.y:.6f}" z="{ctr.z:.6f}"/>
      <bsRadius value="{rad:.6f}"/>
      <hdTextureDist value="8.00000000"/>
      <name>{NAME}</name>
      <textureDictionary>{NAME}</textureDictionary>
      <clipDictionary/>
      <drawableDictionary/>
      <physicsDictionary/>
      <assetType>ASSET_TYPE_DRAWABLE</assetType>
      <assetName>{NAME}</assetName>
      <extensions/>
    </Item>
  </archetypes>
  <name>{NAME}</name>
  <dependencies/>
  <compositeEntityTypes/>
</CMapTypes>
'''
with open(os.path.join(OUT, f'{NAME}.ytyp.xml'), 'w', encoding='utf-8') as f:
    f.write(ytyp)

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f'{NAME}.blend'), compress=True)
try:
    with bpy.context.temp_override(selected_objects=[atm], active_object=atm):
        bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, f'{NAME}.glb'), use_selection=True, export_apply=True)
except Exception as exc:
    print('[atm] export glb ignore :', exc)

tris = sum(len(p.vertices) - 2 for p in atm.data.polygons)
print(f'[atm] OK -> {OUT}  ({tris} triangles, {len(atm.data.materials)} materiaux, bbox {mn[:]} {mx[:]})')
