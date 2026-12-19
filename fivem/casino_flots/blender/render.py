"""Perspective du Casino-Vaisseau des Flots (Cycles, coucher de soleil). python render.py [samples] [res_x]"""
import bpy, math, os, sys, random
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, ROOT)
from shape import outline, LEVELS, DECK, ROOF_Z, LA, LB, base
from shapely.geometry import Point, box
from shapely import affinity
SAMPLES = int(sys.argv[1]) if len(sys.argv) > 1 else 64
RX = int(sys.argv[2]) if len(sys.argv) > 2 else 1600
random.seed(2)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; COL = sc.collection

def mat(name, col, rough=.5, metal=0., trans=0., emit=None, es=0., ior=1.45):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal; b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = ior
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = es
    return m
M = dict(white=mat('white', (.78, .76, .72), .45), metal=mat('metal', (.62, .62, .64), .28, .9),
         seam=mat('seam', (.20, .20, .22), .4, .8), win=mat('win', (.015, .02, .025), .06, .7, 0, (1., .5, .2), .12),
         glass=mat('glass', (.9, .95, 1), .02, 0, 1.), deck=mat('deck', (.42, .30, .20), .6), conc=mat('conc', (.66, .64, .60), .7),
         pool=mat('pool', (.05, .45, .55), .02, 0, .9, ior=1.33), fall=mat('fall', (.9, .95, 1), .15, 0, .3, (.85, .9, 1), .6),
         sand=mat('sand', (.62, .50, .36), .95), green=mat('green', (.07, .18, .06), .8), trunk=mat('trunk', (.22, .16, .1), .9),
         cable=mat('cable', (.15, .15, .15), .3, 1), person=mat('person', (.06, .06, .07), .8), lamp=mat('lamp', (1, .8, .5), .5, 0, 0, (1, .75, .45), 15))
w = mat('sea', (.015, .07, .09), .16, 0, 0, ior=1.333); nt = w.node_tree
nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .6; nz.inputs['Detail'].default_value = 10
bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35
nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], nt.nodes['Principled BSDF'].inputs['Normal']); M['sea'] = w

def mesh(name, V, F, m, smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.update()
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(name, me); COL.objects.link(o); o.data.materials.append(m); return o

def ring_pts(g, n=None):
    c = list(g.exterior.coords)[:-1]
    if g.exterior.is_ccw is False: c = c[::-1]
    return c

def prism(name, g, z0, z1, m, cap=True, smooth=False):
    pts = ring_pts(g); n = len(pts)
    V = [(x, y, z0) for x, y in pts] + [(x, y, z1) for x, y in pts]
    F = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    if cap: F += [tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    return mesh(name, V, F, m, smooth)

def cyl(p, r, h, m, z0=None):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=16, location=(p[0], p[1], (z0 if z0 is not None else 0) + h / 2))
    o = bpy.context.object; o.data.materials.append(m); return o

def curve(name, pts, r, m, res=8):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.resolution_u = res
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 1)
    o = bpy.data.objects.new(name, cu); COL.objects.link(o); o.data.materials.append(m); return o

# ---- plateforme sur pilotis
dk = outline(DECK['d']).simplify(.2)
prism('plateforme', dk, DECK['z'] - 1.2, DECK['z'], M['white'])
prism('platelage', outline(DECK['d'] + .3).simplify(.2), DECK['z'], DECK['z'] + .05, M['deck'])
prism('garde_corps', outline(DECK['d'] + .4).simplify(.2), DECK['z'], DECK['z'] + 1.1, M['glass'], False)
for x in range(-14, 186, 11):
    for y in range(-42, 43, 11):
        if dk.buffer(-2).contains(Point(x, y)): cyl((x, y), 1.0, DECK['z'] + 7, M['conc'], -8)
# lampadaires
for x, y in ring_pts(outline(DECK['d'] + 1.2).simplify(.5))[::6]:
    cyl((x, y), .08, 3.2, M['cable'], DECK['z']); bpy.ops.mesh.primitive_uv_sphere_add(radius=.25, location=(x, y, DECK['z'] + 3.3)); bpy.context.object.data.materials.append(M['lamp'])

# ---- niveaux : dalle blanche + vitrage eclaire + meneaux
for i, lv in enumerate(LEVELS):
    g = outline(lv['d']).simplify(.15); z = lv['z']
    if i: prism(lv['id'] + '_dalle', outline(lv['d'] - 2.2).simplify(.15), z - .8, z, M['white'])
    if i: prism(lv['id'] + '_gc', outline(lv['d'] - 2.0).simplify(.2), z, z + 1.05, M['glass'], False)
    prism(lv['id'] + '_vitrage', g, z, z + lv['h'] - .8, M['win'], False)
    for x, y in ring_pts(g)[::3]:
        bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + (lv['h'] - .8) / 2)); o = bpy.context.object
        o.scale = (.22, .22, lv['h'] - .8); o.data.materials.append(M['white'])
top = LEVELS[-1]; prism('toit', outline(top['d'] - 1.5).simplify(.15), ROOF_Z - .8, ROOF_Z, M['white'])

# ---- coques metalliques (une par lobe) en gores
def shell(name, c, rx, ry, z0, H, peak=(0, 0), nu=48, nv=22, lift=0):
    V = []; F = []
    for j in range(nv + 1):
        t = j / nv
        for i in range(nu):
            a = 2 * math.pi * i / nu; r = math.sqrt(1 - t * t) if t < 1 else 0
            x = c[0] + rx * r * math.cos(a) + peak[0] * t; y = c[1] + ry * r * math.sin(a) + peak[1] * t
            z = z0 + H * t ** .8 + lift * (r * math.cos(a))
            V.append((x, y, z))
    for j in range(nv):
        for i in range(nu):
            F.append((j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i))
    o = mesh(name, V, F, M['metal'], True)
    s = mesh(name + '_joints', V, F, M['seam']); md = s.modifiers.new('w', 'WIREFRAME'); md.thickness = .12; md.use_replace = True
    return o
shell('coque_ouest', (38, 0), 36, 21, ROOF_Z - 1, 9, (6, 0), lift=1.2)
shell('coque_est', (130, 0), 40, 25, ROOF_Z - 7, 19, (-10, 0), lift=-1.5)
# bandeau vitre sous la coque est (porte-a-faux)
prism('vitrage_haut_est', affinity.scale(Point(130, 0).buffer(1, 64), 33, 19), ROOF_Z - 7, ROOF_Z, M['win'], False)

# ---- mat central + haubans
mx, my = 86, 0; curve('mat', [(mx, my, ROOF_Z - 1), (mx, my, 62)], .6, M['white'])
for tx, ty, tz in [(30, 14, 38), (30, -14, 38), (55, 18, 34), (55, -18, 34), (130, 18, 42), (130, -18, 42), (150, 10, 40), (150, -10, 40), (112, 0, 45)]:
    curve('hauban', [(mx, my, 61), (tx, ty, tz)], .06, M['cable'], 1)

# ---- bassin + cascades (cote sud du lobe ouest)
pool = affinity.scale(Point(40, -37).buffer(1, 64), 18, 4.5)
prism('bassin_bord', pool.buffer(.6), DECK['z'] - 2.2, DECK['z'] - .9, M['white'])
prism('bassin_eau', pool, DECK['z'] - 1.1, DECK['z'] - 1.0, M['pool'])
for x0, x1 in ((28, 36), (44, 52)):
    V = []; F = []
    for k in range(13):
        t = k / 12; xx = x0 + (x1 - x0) * t; yy = -41.6 - .4 * math.sin(math.pi * t)
        V += [(xx, yy, DECK['z'] - 1.1), (xx, yy - 1.2, 0)]
        if k: F.append((2 * k - 2, 2 * k, 2 * k + 1, 2 * k - 1))
    mesh('cascade', V, F, M['fall'], True)
    for _ in range(25):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=random.uniform(.4, 1.0), location=(random.uniform(x0, x1), -43 + random.uniform(-1, 1), .1))
        bpy.context.object.data.materials.append(M['fall'])
# escalier vers le bassin
bpy.ops.mesh.primitive_cube_add(size=1, location=(62, -38, DECK['z'] - .6)); o = bpy.context.object; o.scale = (4, 8, 1.2); o.rotation_euler.x = .15; o.data.materials.append(M['white'])

# ---- passerelle courbe vers la plage (a l'est)
def bez(t, P):
    a, b, c, d = map(Vector, P); return (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d
P = [(170, 6, DECK['z']), (230, 10, DECK['z']), (290, 60, 4.5), (360, 70, 3.5)]
N = 100; V = []; F = []; rail = {1: [], -1: []}
for k in range(N + 1):
    t = k / N; p = bez(t, P); q = bez(min(1, t + .01), P) - bez(max(0, t - .01), P); n = Vector((-q.y, q.x, 0)).normalized()
    for s in (1, -1):
        V.append(tuple(p + n * 4.5 * s)); rail[s].append(tuple(p + n * 4.4 * s + Vector((0, 0, 1.1))))
    if k: F.append((2 * k - 2, 2 * k - 1, 2 * k + 1, 2 * k))
    if k % 6 == 0:
        for s in (1, -1): cyl(tuple(p + n * 3.5 * s), .7, p.z + 8, M['conc'], -8)
mesh('passerelle', V, F, M['deck']); prism  # noqa
for s in rail: curve('main_courante', rail[s], .08, M['white'], 1)
# epaisseur de la passerelle
V2 = [(x, y, z - .8) for x, y, z in V]; mesh('passerelle_dessous', V2, [f[::-1] for f in F], M['white'])

# ---- mer, plage, pins
bpy.ops.mesh.primitive_plane_add(size=6000); bpy.context.object.data.materials.append(M['sea'])
V = []; F = []; NXg, NYg = 120, 80
def zg(x, y):
    t = x - (340 + 40 * math.sin(y / 120)); return -9 * (1 - math.exp(-(-t) / 40)) if t < 0 else 1.5 * (1 - math.exp(-t / 15)) + .02 * t
for i in range(NXg + 1):
    for j in range(NYg + 1):
        x = -200 + 1000 * i / NXg; y = -800 + 1600 * j / NYg; V.append((x, y, zg(x, y)))
for i in range(NXg):
    for j in range(NYg):
        a = i * (NYg + 1) + j; F.append((a, a + NYg + 1, a + NYg + 2, a + 1))
mesh('terrain', V, F, M['sand'], True)
for _ in range(260):
    x = random.uniform(360, 620); y = random.uniform(-300, 600)
    if zg(x, y) < 1: continue
    h = random.uniform(9, 16); curve('tronc', [(x, y, zg(x, y)), (x + random.uniform(-1, 1), y, zg(x, y) + h)], .35, M['trunk'], 1)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=random.uniform(4, 7), location=(x, y, zg(x, y) + h + 1))
    o = bpy.context.object; o.scale.z = .45; o.data.materials.append(M['green'])

# ---- silhouettes humaines
def person(x, y, z):
    h = random.uniform(1.6, 1.85)
    bpy.ops.mesh.primitive_cylinder_add(radius=.22, depth=h - .3, vertices=8, location=(x, y, z + (h - .3) / 2)); bpy.context.object.data.materials.append(M['person'])
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.13, segments=8, ring_count=6, location=(x, y, z + h - .15)); bpy.context.object.data.materials.append(M['person'])
deckband = outline(DECK['d']).buffer(-1).difference(outline(LEVELS[0]['d']).buffer(1.5))
b = deckband.bounds; n = 0
while n < 160:
    x, y = random.uniform(b[0], b[2]), random.uniform(b[1], b[3])
    if deckband.contains(Point(x, y)): person(x, y, DECK['z']); n += 1
for _ in range(70):
    t = random.random(); p = bez(t, P); person(p.x + random.uniform(-2, 2), p.y + random.uniform(-3, 3), p.z)

# ---- ciel couchant, soleil, camera
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True; bg = world.node_tree.nodes['Background']
sky = world.node_tree.nodes.new('ShaderNodeTexSky')
for t in ('MULTIPLE_SCATTERING', 'NISHITA', 'SINGLE_SCATTERING'):
    try: sky.sky_type = t; break
    except Exception: pass
sky.sun_elevation = math.radians(3.5); sky.sun_rotation = math.radians(25)
try: sky.air_density = 2.5; sky.aerosol_density = 3.0
except Exception: pass
world.node_tree.links.new(sky.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = .5
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 2.2; sun.color = (1, .55, .3); sun.angle = math.radians(2)
so = bpy.data.objects.new('sun', sun); COL.objects.link(so); so.rotation_euler = (math.radians(86.5), 0, math.radians(25 + 90))
cam = bpy.data.cameras.new('cam'); cam.lens = 24; cam.clip_end = 6000
co = bpy.data.objects.new('cam', cam); COL.objects.link(co); sc.camera = co
co.location = (10, -250, 38); tgt = Vector((120, 0, 22)); co.rotation_euler = (tgt - co.location).to_track_quat('-Z', 'Y').to_euler()
sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.render.resolution_x = RX; sc.render.resolution_y = int(RX * .27)
sc.view_settings.view_transform = 'AgX'
out = os.path.join(ROOT, 'plans', 'render.png'); sc.render.filepath = out
bpy.ops.render.render(write_still=True); print('OK', out)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'casino_flots.blend'))
