"""Rendu 'concept' de L'Arche Marine (Blender/bpy, Cycles). Usage: python hero.py [samples] [res_x]"""
import bpy, bmesh, math, json, os, sys, random
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
D = json.load(open(os.path.join(ROOT, 'layout.json')))
LV = {l['id']: l for l in D['levels']}
SAMPLES = int(sys.argv[1]) if len(sys.argv) > 1 else 96
RX = int(sys.argv[2]) if len(sys.argv) > 2 else 1800
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------------------------------------------------------------- materials
def mat(name, col, rough=.5, metal=0, trans=0, ior=1.45, emis=None, alpha=1):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = ior
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    return m

def wood(name, c1, c2, scale=1.0, along='X'):
    m = mat(name, c1, .42); nt = m.node_tree; N = nt.nodes; Lk = nt.links
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (.05 * scale, 1.2 * scale, 1.2 * scale) if along == 'X' else (1.2 * scale, .05 * scale, 1.2 * scale)
    Lk.new(tc.outputs['Object'], mp.inputs['Vector'])
    wv = N.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'Y' if along == 'X' else 'X'
    wv.inputs['Scale'].default_value = 1.0; wv.inputs['Distortion'].default_value = 3; wv.inputs['Detail'].default_value = 3
    Lk.new(mp.outputs['Vector'], wv.inputs['Vector'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3
    Lk.new(mp.outputs['Vector'], nz.inputs['Vector'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'FLOAT'; mx.inputs['Factor'].default_value = .4
    Lk.new(wv.outputs['Fac'], mx.inputs['A']); Lk.new(nz.outputs['Fac'], mx.inputs['B'])
    cr = N.new('ShaderNodeValToRGB')
    cr.color_ramp.elements[0].color = (*c1, 1); cr.color_ramp.elements[1].color = (*c2, 1)
    Lk.new(mx.outputs['Result'], cr.inputs['Fac'])
    Lk.new(cr.outputs['Color'], N['Principled BSDF'].inputs['Base Color'])
    return m

M = dict(
    hull=wood('hull', (.16, .07, .025), (.42, .20, .07), 1.0),
    deck=wood('deck', (.30, .16, .06), (.55, .32, .14), 2.0),
    rib=wood('rib', (.20, .09, .03), (.42, .20, .07), 2.0, 'Y'),
    win=mat('win', (.05, .09, .12), .04, .3),
    glass=mat('glass', (.85, .95, 1.0), .02, 0, 1.0, 1.45),
    frame=mat('frame', (.55, .55, .55), .35),
    white=mat('white', (.62, .58, .52), .5),
    rail=mat('rail', (.80, .92, .95), .02, 0, 1.0),
    green=mat('green', (.10, .32, .07), .8),
    green2=mat('green2', (.18, .42, .10), .8),
    trunk=mat('trunk', (.33, .25, .16), .9),
    sand=mat('sand', (.62, .50, .32), .95),
    pile=wood('pile', (.20, .10, .04), (.38, .20, .09), 3, 'Y'),
)
# eau
w = mat('water', (.0, .35, .42), .02, 0, 1.0, 1.333); nt = w.node_tree
nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .35; nz.inputs['Detail'].default_value = 8
bm_ = nt.nodes.new('ShaderNodeBump'); bm_.inputs['Strength'].default_value = .12
nt.links.new(nz.outputs['Fac'], bm_.inputs['Height']); nt.links.new(bm_.outputs['Normal'], nt.nodes['Principled BSDF'].inputs['Normal'])
M['water'] = w
# fond marin : turquoise loin du sable, sable pres de la plage
sb = mat('seabed', (.75, .72, .55), .9); nt = sb.node_tree
M['seabed'] = sb

def obj(name, me, m):
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    if isinstance(m, list):
        for mm in m: o.data.materials.append(mm)
    else:
        o.data.materials.append(m)
    return o

def mesh_from(name, verts, faces, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return obj(name, me, m)

def curve(name, pts, r, m, closed=False, res=6):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = r; cu.bevel_resolution = 3; cu.resolution_u = res; cu.use_fill_caps = True
    sp = cu.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    sp.order_u = min(4, len(pts)); sp.use_endpoint_u = True; sp.use_cyclic_u = closed
    return obj(name, cu, m)

# ---------------------------------------------------------------- coque
X0, X1, B = 0.0, 160.0, 22.0
def hw(x):
    if x < 14: return max(.4, B * math.sqrt(max(0, 1 - ((14 - x) / 14) ** 2)))
    if x > 100: return max(.3, B * (1 - ((x - 100) / 60) ** 1.7))
    return B
def zdeck(x): return 13 + 7 * max(0, (x - 95) / 65) ** 2 + 1.5 * max(0, (16 - x) / 16) ** 2
def zbot(x): return 3.0 + 7 * max(0, (x - 115) / 45) ** 2 + 1.0 * max(0, (12 - x) / 12) ** 2
def sect(x, a):
    w_, zd, zb = hw(x), zdeck(x), zbot(x); s, c = math.sin(a), math.cos(a)
    return (x, w_ * s * (.62 + .38 * abs(s)), zd - (zd - zb) * c ** .55)

xs = [X0 + (X1 - X0) * (1 - math.cos(math.pi * i / 150)) / 2 for i in range(151)]
NA = 40
angs = [-math.pi / 2 + math.pi * j / NA for j in range(NA + 1)]
V = [sect(x, a) for x in xs for a in angs]
F = [(i * (NA + 1) + j, i * (NA + 1) + j + 1, (i + 1) * (NA + 1) + j + 1, (i + 1) * (NA + 1) + j) for i in range(len(xs) - 1) for j in range(NA)]
hull = mesh_from('hull', V, F, M['hull'])
# pont principal (bordage)
V = []; F = []
for i, x in enumerate(xs):
    V += [(x, -hw(x) + .05, zdeck(x) - .05), (x, hw(x) - .05, zdeck(x) - .05)]
    if i: F.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
mesh_from('deck', V, F, M['deck'], False)
# bandeau vitre N1 + hublots, plinthe bois clair
def band(z0, z1, xa, xb, m, off=.06, name='band'):
    V = []; F = []; xx = [x for x in xs if xa <= x <= xb]
    for side in (-1, 1):
        base = len(V)
        for i, x in enumerate(xx):
            for z in (z0, z1):
                zd, zb = zdeck(x), zbot(x); c = max(0, min(1, (zd - z) / (zd - zb))) ** (1 / .55)
                a = math.acos(c) * side; p = sect(x, a)
                n = Vector((0, p[1], 0)).normalized() if abs(p[1]) > 1e-3 else Vector((0, side, 0))
                V.append((p[0], p[1] + n.y * off, p[2]))
            if i: F.append((base + 2 * i - 2, base + 2 * i, base + 2 * i + 1, base + 2 * i - 1)[::side])
    return mesh_from(name, V, F, m)
band(8.4, 11.6, 6, 118, M['win'], name='vitrage_N1')
band(11.9, 12.4, 4, 125, M['white'], .09, name='liseret')
for x in range(10, 128, 6):                                      # hublots
    for side in (-1, 1):
        zd, zb = zdeck(x), zbot(x); z = 5.6; c = ((zd - z) / (zd - zb)) ** (1 / .55)
        p = sect(x, math.acos(c) * side)
        bpy.ops.mesh.primitive_cylinder_add(radius=.7, depth=.4, location=(p[0], p[1], p[2]), rotation=(math.pi / 2, 0, 0))
        o = bpy.context.object; o.data.materials.append(M['win'])

# ---------------------------------------------------------------- etages en gradins
def outline(lv, buf=0.0, n=70):
    x0, x1, Bb = lv['x0'] - buf, lv['x1'] + buf, lv['B'] + buf
    r = Bb * .55; bow = .30 * (x1 - x0); xb = x1 - bow; pts = []
    for k in range(n + 1):                      # tribord de la poupe a la proue
        x = x0 + (x1 - x0) * k / n
        if x < x0 + r: y = Bb * math.sqrt(max(0, 1 - ((x0 + r - x) / r) ** 2))
        elif x < xb: y = Bb
        else: y = Bb * (1 - ((x - xb) / bow) ** 1.8)
        pts.append((x, max(y, .05)))
    return pts + [(x, -y) for x, y in pts[::-1]][1:-1]

def prism(name, poly, z0, z1, m, cap=True):
    n = len(poly); V = [(x, y, z0) for x, y in poly] + [(x, y, z1) for x, y in poly]
    F = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    if cap: F += [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    return mesh_from(name, V, F, m, False)

def edge_ring(poly, z, r, m, name):
    curve(name, [(x, y, z) for x, y in poly], r, m, closed=True, res=2)

tiers = [('N2', 1.5), ('N3', 1.5), ('N4', 1.5), ('N5', 1.0)]
for lid, ov in tiers:
    lv = LV[lid]; z = lv['z']
    slab = outline(lv, ov)
    prism(lid + '_dalle', slab, z - .7, z, M['white'])
    prism(lid + '_platelage', outline(lv, ov - .05), z, z + .04, M['deck'], True)
    edge_ring(slab, z - .35, .38, M['rib'], lid + '_nez')
    if lid != 'N5':
        inn = outline(lv, -lv['inset'] + .5)
        prism(lid + '_vitrage', inn, z, z + lv['h'] - .7, M['win'], False)
        for k, (x, y) in enumerate(inn[::2]):                           # meneaux
            bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + (lv['h'] - .7) / 2))
            o = bpy.context.object; o.scale = (.18, .18, lv['h'] - .7); o.data.materials.append(M['frame'])
    # garde-corps verre + main courante bois
    rail = outline(lv, ov - .15)
    prism(lid + '_gc', rail, z, z + 1.05, M['rail'], False)
    edge_ring(rail, z + 1.1, .09, M['rib'], lid + '_mc')
    # jardinieres
    for x, y in rail[::3]:
        if random.random() < .55:
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=random.uniform(.6, 1.1), location=(x * .995, y * .93, z + .6))
            o = bpy.context.object; o.scale.z = .6; o.data.materials.append(random.choice([M['green'], M['green2']]))
# garde-corps sur le pont principal
rail = [(x, hw(x) - .3, zdeck(x)) for x in xs[4:-6:2]]
for side in (1, -1):
    pts = [(x, y * side, z + 1.1) for x, y, z in rail]
    curve('mc_pont%d' % side, pts, .1, M['rib'], res=1)
    V = []; F = []
    for i, (x, y, z) in enumerate(rail):
        V += [(x, y * side, z), (x, y * side, z + 1.05)]
        if i: F.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
    mesh_from('gc_pont%d' % side, V, F, M['rail'], False)

# ---------------------------------------------------------------- voiles de verre (verriere de l'atrium)
def sail(name, xa, xb, W, H, zb, lean=.25, nu=28, nv=14):
    V = []; F = []
    for i in range(nu + 1):
        u = i / nu; s = math.sin(math.pi * u) ** .55
        for j in range(nv + 1):
            v = -1 + 2 * j / nv
            x = xa + (xb - xa) * u
            prof = (u ** 1.6) * (1 - u) ** .25 / ((1.6 / 1.85) ** 1.6 * (.25 / 1.85) ** .25)
            z = zb + H * prof * (1 - abs(v)) ** .7
            V.append((x - 6 * (1 - abs(v)) * u ** 2, W * v * s, z))
    for i in range(nu):
        for j in range(nv):
            a = i * (nv + 1) + j; F.append((a, a + 1, a + nv + 2, a + nv + 1))
    g = mesh_from(name, V, F, M['glass'])
    fr = mesh_from(name + '_cadre', V, F, M['frame'])
    md = fr.modifiers.new('w', 'WIREFRAME'); md.thickness = .22; md.use_replace = True
    # arcs bois sur la voile
    for j in (0, nv // 2, nv):
        pass
    return g
sail('voile_principale', 50, 122, 16, 30, 31)
sail('voile_arriere', 26, 70, 12, 18, 31)
sail('voile_mid', 40, 96, 10, 22, 31)
sail('voile_avant', 104, 140, 8, 13, 25)

# ---------------------------------------------------------------- membrures (cotes bois qui montent sur la superstructure)
for x in range(18, 118, 11):
    for side in (-1, 1):
        w0 = hw(x); zd = zdeck(x)
        pts = [(x - 1, side * (w0 * .97), zd - 7), (x, side * (w0 + .8), zd - 1),
               (x + 2.5, side * (w0 * .95 + .4), zd + 7), (x + 6, side * w0 * .72, zd + 15),
               (x + 9, side * w0 * .42, zd + 20)]
        curve('cote_%d_%d' % (x, side), pts, .5, M['rib'])

# ---------------------------------------------------------------- pilotis en Y
def zhull_bottom(x, y):
    w_ = hw(x)
    best = None
    for j in range(NA + 1):
        p = sect(x, angs[j])
        if best is None or abs(p[1] - y) < abs(best[1] - y): best = p
    return best[2]
for x in range(14, 146, 13):
    for y in (-11, 0, 11):
        if abs(y) > hw(x) * .7: continue
        zf = -0.3
        curve('pile_%d_%d' % (x, y), [(x, y, -8), (x, y, -3), (x, y, zf)], 1.0, M['pile'])
        for dx, dy in ((-3.5, y * .25), (3.5, y * .25)):
            zt = zhull_bottom(x + dx, y + dy) + .3
            curve('br_%d_%d_%d' % (x, y, dx), [(x, y, zf - .5), (x + dx * .3, y + dy * .3, zf + 1.5), (x + dx, y + dy, zt)], .6, M['pile'])

# ---------------------------------------------------------------- pont sur pilotis vers la plage
br = D['site']['bridge']; xa, xb_ = br['x0'], 0.0
def zbr(x): return br['z_beach'] + (br['z_ship'] - br['z_beach']) * (x - xa) / (xb_ - xa)
N = 90; V = []; F = []
for i in range(N + 1):
    x = xa + (xb_ - xa) * i / N; V += [(x, -4, zbr(x)), (x, 4, zbr(x)), (x, 4, zbr(x) - .6), (x, -4, zbr(x) - .6)]
    if i:
        a = 4 * (i - 1); b = 4 * i
        F += [(a, b, b + 1, a + 1), (a + 1, b + 1, b + 2, a + 2), (a + 3, a + 2, b + 2, b + 3), (a, a + 3, b + 3, b)]
mesh_from('pont_tablier', V, F, M['deck'], False)
for side in (-1, 1):
    curve('pont_mc%d' % side, [(xa + (xb_ - xa) * i / 30, side * 3.9, zbr(xa + (xb_ - xa) * i / 30) + 1.1) for i in range(31)], .09, M['rib'], res=1)
    for x in range(int(xa), 0, 3):
        bpy.ops.mesh.primitive_cylinder_add(radius=.07, depth=1.1, location=(x, side * 3.9, zbr(x) + .55))
        bpy.context.object.data.materials.append(M['rib'])
for x in range(int(xa) + 6, -2, 12):
    for y in (-3.4, 3.4):
        curve('bp_%d_%d' % (x, y), [(x, y, -9), (x, y, zbr(x) - .6)], .45, M['pile'], res=1)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, 0, zbr(x) - .9)); o = bpy.context.object
    o.scale = (.6, 8.5, .5); o.data.materials.append(M['pile'])
# passerelle couverte d'entree a la poupe
bpy.ops.mesh.primitive_cube_add(size=1, location=(-3, 0, 8.6)); o = bpy.context.object; o.scale = (8, 9, 3.2); o.data.materials.append(M['win'])
bpy.ops.mesh.primitive_cube_add(size=1, location=(-3, 0, 10.4)); o = bpy.context.object; o.scale = (9, 10, .4); o.data.materials.append(M['white'])

# ---------------------------------------------------------------- mer, fond, plage, palmiers
bpy.ops.mesh.primitive_plane_add(size=4000, location=(0, 0, 0)); o = bpy.context.object; o.data.materials.append(M['water'])
beach = D['site']['beach_x']
def zg(x, y):
    t = (x - beach)                      # >0 : mer
    base = -9 * (1 - math.exp(-t / 45)) if t > 0 else 1.8 * (1 - math.exp(t / 12)) + .015 * -t
    return base + .4 * math.sin(y * .02 + x * .01)
NXg, NYg = 160, 120; V = []; F = []
for i in range(NXg + 1):
    x = -900 + 1700 * i / NXg
    for j in range(NYg + 1):
        y = -1000 + 2000 * j / NYg; V.append((x, y, zg(x, y)))
for i in range(NXg):
    for j in range(NYg):
        a = i * (NYg + 1) + j; F.append((a, a + NYg + 1, a + NYg + 2, a + 1))
mesh_from('terrain', V, F, M['sand'])
def palm(x, y):
    z = zg(x, y); h = random.uniform(12, 19); lean = random.uniform(-2, 2)
    top = (x + lean, y + random.uniform(-1.5, 1.5), z + h)
    curve('tronc', [(x, y, z - .3), (x + lean * .3, y, z + h * .5), top], .28, M['trunk'], res=3)
    for k in range(8):
        a = k / 8 * 2 * math.pi + random.random() * .3; L = random.uniform(6, 8); V = []; F = []
        for s in range(7):
            t = s / 6; r = L * t; w_ = 1.3 * math.sin(math.pi * min(1, t * 1.1))
            c = Vector((top[0] + r * math.cos(a), top[1] + r * math.sin(a), top[2] + 1.2 * t - 3.2 * t * t))
            pp = Vector((-math.sin(a), math.cos(a), 0)) * w_
            V += [tuple(c - pp), tuple(c + pp)]
            if s: F.append((2 * s - 2, 2 * s - 1, 2 * s + 1, 2 * s))
        mesh_from('palme', V, F, random.choice([M['green'], M['green2']]))
for _ in range(220):
    x = random.uniform(beach - 260, beach - 12); y = random.uniform(-350, 450)
    if abs(y) < 12 and x > beach - 120: continue
    palm(x, y)
for _ in range(120):                                   # buissons
    x = random.uniform(beach - 400, beach - 90); y = random.uniform(-600, 700)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=random.uniform(2, 5), location=(x, y, zg(x, y)))
    o = bpy.context.object; o.scale.z = .5; o.data.materials.append(random.choice([M['green'], M['green2']]))
# pavillon de plage
pv = D['site']['pavilion']['r']
bpy.ops.mesh.primitive_cube_add(size=1, location=((pv[0] + pv[1]) / 2, 0, zg(pv[0], 0) + 2.5)); o = bpy.context.object
o.scale = (pv[1] - pv[0], pv[3] - pv[2], 5); o.data.materials.append(M['win'])
bpy.ops.mesh.primitive_cube_add(size=1, location=((pv[0] + pv[1]) / 2, 0, zg(pv[0], 0) + 5.2)); o = bpy.context.object
o.scale = (pv[1] - pv[0] + 4, pv[3] - pv[2] + 4, .6); o.data.materials.append(M['deck'])

# ---------------------------------------------------------------- lumiere, ciel, camera
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
bg = world.node_tree.nodes['Background']
try:
    sky = world.node_tree.nodes.new('ShaderNodeTexSky')
    for t in ('MULTIPLE_SCATTERING', 'NISHITA', 'SINGLE_SCATTERING'):
        try: sky.sky_type = t; break
        except Exception: pass
    sky.sun_elevation = math.radians(38); sky.sun_rotation = math.radians(200)
    world.node_tree.links.new(sky.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = .22
except Exception as e:
    print('sky', e); bg.inputs['Color'].default_value = (.6, .75, .95, 1)
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.0; sun.angle = math.radians(1.5)
so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = (math.radians(50), 0, math.radians(200))
cam = bpy.data.cameras.new('cam'); cam.lens = 26; cam.clip_end = 5000
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
co.location = (235, 185, 62)
tgt = Vector((10, -40, 10)); co.rotation_euler = (tgt - co.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 8; sc.cycles.transmission_bounces = 8
sc.render.resolution_x = RX; sc.render.resolution_y = int(RX * .34)
sc.view_settings.view_transform = 'AgX'; sc.view_settings.exposure = -.6; sc.view_settings.look = 'AgX - Medium High Contrast' if 'AgX - Medium High Contrast' in [i.identifier for i in sc.view_settings.bl_rna.properties['look'].enum_items] else 'None'
out = os.path.join(ROOT, 'plans', 'concept_render.png'); sc.render.filepath = out
bpy.ops.render.render(write_still=True); print('OK', out)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'arche_marine.blend'))
