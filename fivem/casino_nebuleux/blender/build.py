"""Le Nebuleux des Flots - architecture seule (enveloppe vitree facettee, dalles, plateforme, pilotis, passerelle).
Interieur laisse vide, aucune texture. Usage : python build.py   -> out/nebuleux.blend, out/nebuleux.glb, out/apercu_*.png"""
import bpy, bmesh, math, os
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(os.path.dirname(HERE), 'out')
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; COL = sc.collection

TEX = os.path.join(OUT, 'textures')
def mat(n, c, rough=.5, metal=0, alpha=1., tex=None, tile=4.0):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if alpha < 1: b.inputs['Alpha'].default_value = alpha; m.surface_render_method = 'BLENDED'
    if tex:
        im = nt.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(TEX, tex + '.png'))
        nt.links.new(im.outputs['Color'], b.inputs['Base Color'])
        npath = os.path.join(TEX, tex + '_n.png')
        if os.path.exists(npath):
            ni = nt.nodes.new('ShaderNodeTexImage'); ni.image = bpy.data.images.load(npath); ni.image.colorspace_settings.name = 'Non-Color'
            nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(ni.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
            m['sz_normal'] = ni.image.name
        rpath = os.path.join(TEX, tex + '_r.png')
        if os.path.exists(rpath):
            ri = nt.nodes.new('ShaderNodeTexImage'); ri.image = bpy.data.images.load(rpath); ri.image.colorspace_settings.name = 'Non-Color'
            nt.links.new(ri.outputs['Color'], b.inputs['Roughness'])
        if os.path.exists(os.path.join(TEX, tex + '_s.png')): m['sz_spec'] = tex + '_s.png'
        m['sz_diffuse'] = im.image.name
        m['sz_shader'] = 'normal_spec.sps' if os.path.exists(npath) else 'spec.sps'
    if alpha < 1: m['sz_shader'] = 'glass_env.sps'
    m['tile'] = tile; m.diffuse_color = (*c, alpha); return m
M = dict(glass=mat('Vitrage', (.10, .16, .22), .04, .3, .5, 'vitrage_a', 6), frame=mat('Menuiserie', (.08, .08, .09), .35, .7, 1, 'alu_brosse', 1.5),
         slab=mat('Dalle', (.80, .80, .78), .6, 0, 1, 'beton_lisse', 4), fascia=mat('Bardage', (.14, .14, .16), .3, .4, 1, 'bardage', 2.5),
         conc=mat('Beton', (.65, .64, .62), .85, 0, 1, 'beton', 3), deck=mat('Teck', (.72, .70, .66), .6, 0, 1, 'bois_teck', 3),
         pool=mat('Bassin', (.2, .45, .55), .1, 0, 1, 'mosaique', 2))

def obj(name, bm, m):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); COL.objects.link(o); o.data.materials.append(m); return o

def poly_prism(name, pts, z0, z1, m):
    if sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts))) < 0: pts = pts[::-1]
    bm = bmesh.new(); lo = [bm.verts.new((x, y, z0)) for x, y in pts]; hi = [bm.verts.new((x, y, z1)) for x, y in pts]
    n = len(pts); bm.faces.new(lo[::-1]); bm.faces.new(hi)
    for i in range(n): bm.faces.new((lo[i], lo[(i + 1) % n], hi[(i + 1) % n], hi[i]))
    return obj(name, bm, m)

def outline(W, D, prow, chamf, twist=0., wing=0.):
    """Rectangle W x D avec ailes pointues aux 4 angles et proues au milieu des facades."""
    w, d = W / 2, D / 2; P = []
    for sx, sy in ((1, -1), (1, 1), (-1, 1), (-1, -1)):
        # cote facade avant le coin, aile en pointe diagonale, cote apres
        if sx * sy < 0:
            P += [(sx * (w - chamf), sy * d), (sx * (w + wing), sy * (d + wing * .45)), (sx * w, sy * (d - chamf))]
            P += [(sx * (w + prow[1 if sx > 0 else 3]), 0)] if sy < 0 else []
        else:
            P += [(sx * w, sy * (d - chamf)), (sx * (w + wing), sy * (d + wing * .45)), (sx * (w - chamf), sy * d)]
            P += [(sx * w * .35 + twist, sy * (d + prow[2 if sy > 0 else 0] * .5)), (twist, sy * (d + prow[2 if sy > 0 else 0])),
                  (-sx * w * .35 + twist, sy * (d + prow[2 if sy > 0 else 0] * .5))]
    # remise en ordre angulaire (contour simple)
    c = (sum(x for x, _ in P) / len(P), sum(y for _, y in P) / len(P))
    return sorted(P, key=lambda q: math.atan2(q[1] - c[1], q[0] - c[0]))

def facet_band(name, Pb, Pt, z0, z1):
    """Enveloppe vitree facettee entre deux contours (triangles alternes) + menuiseries."""
    n = len(Pb); bm = bmesh.new()
    lo = [bm.verts.new((x, y, z0)) for x, y in Pb]
    hi = [bm.verts.new(((Pt[i][0] + Pt[(i + 1) % n][0]) / 2, (Pt[i][1] + Pt[(i + 1) % n][1]) / 2, z1)) for i in range(n)]
    for i in range(n):
        bm.faces.new((lo[i], lo[(i + 1) % n], hi[i])); bm.faces.new((lo[(i + 1) % n], hi[(i + 1) % n], hi[i]))
    lim = max(abs(x) for x, _ in Pb) * .80
    for f in bm.faces:
        cx = f.calc_center_median().x; f.material_index = 1 if abs(cx) > lim and (f.index % 3) else 0
    o = obj(name, bm, M['glass']); o.data.materials.append(M['fascia'])
    fr = o.copy(); fr.data = o.data.copy(); fr.data.materials.clear(); fr.data.materials.append(M['frame']); fr.name = name + '_menuiserie'
    COL.objects.link(fr); md = fr.modifiers.new('w', 'WIREFRAME'); md.thickness = .18; md.use_replace = True
    return o

# ---------------- plateforme sur pilotis (z = 5)
ZP = 5.0
deck = outline(118, 66, (8, 6, 4, 6), 10)
poly_prism('Plateforme', deck, ZP - 1.2, ZP, M['deck'])
for x in range(-54, 56, 12):
    for y in range(-30, 31, 12):
        bpy.ops.mesh.primitive_cylinder_add(radius=.9, depth=ZP + 9, vertices=20, location=(x, y, (ZP - 1.2 - 9) / 2 + 0))
        o = bpy.context.object; o.name = 'Pilotis'; o.data.materials.append(M['conc'])
# garde-corps vitre de la plateforme
bm = bmesh.new(); n = len(deck); lo = [bm.verts.new((x * .995, y * .99, ZP)) for x, y in deck]; hi = [bm.verts.new((x * .995, y * .99, ZP + 1.1)) for x, y in deck]
for i in range(n): bm.faces.new((lo[i], lo[(i + 1) % n], hi[(i + 1) % n], hi[i]))
obj('GardeCorps_plateforme', bm, M['glass'])
# bassin a debordement en facade sud
poly_prism('Bassin_bord', [(-40, -27), (-8, -27), (-8, -36), (-40, -36)], ZP - 1.5, ZP - .3, M['conc'])
poly_prism('Bassin', [(-39.5, -27.5), (-8.5, -27.5), (-8.5, -35.5), (-39.5, -35.5)], ZP - .35, ZP - .3, M['pool'])

# ---------------- niveaux : dalle + bandeau facette + enveloppe vitree facettee
LEV = [  # z0, hauteur, largeur, profondeur, proues (S,E,N,O), pan coupe, vrillage, aile, evasement haut
    (ZP, 6.0, 70, 34, (3, 2, 3, 2), 6, 0, 2, 1.00),
    (11.0, 6.0, 78, 38, (7, 6, 6, 6), 8, 4, 10, 1.10),
    (17.0, 6.0, 84, 40, (9, 8, 8, 8), 9, -4, 16, 1.06),
    (23.0, 5.0, 72, 34, (5, 5, 5, 5), 7, 2, 9, .92),
]
prev = None
for k, (z, h, W, D, prow, ch, tw, wg, ev) in enumerate(LEV):
    P = outline(W, D, prow, ch, tw, wg)
    # dalle de plancher debordante, bandeau sombre a aretes vives
    S = [(x * 1.06, y * 1.10) for x, y in P]
    if k: poly_prism(f'Dalle_N{k + 1}', S, z - .9, z, M['fascia'])
    # enveloppe : bas = contour courant, haut = contour du dessus decale -> facettes triangulaires
    Pt = outline(W * ev, D * ev, tuple(p * .8 for p in prow), ch, -tw, wg * ev * 1.15)
    facet_band(f'Facade_N{k + 1}', [(x * .97, y * .95) for x, y in P], Pt, z, z + h - .9)
    # garde-corps vitre des terrasses (debord de dalle)
    if k:
        bm = bmesh.new(); n = len(S); lo = [bm.verts.new((x * .995, y * .995, z)) for x, y in S]; hi = [bm.verts.new((x * .995, y * .995, z + 1.1)) for x, y in S]
        for i in range(n): bm.faces.new((lo[i], lo[(i + 1) % n], hi[(i + 1) % n], hi[i]))
        obj(f'GardeCorps_N{k + 1}', bm, M['glass'])
    # plafond/dalle interieure (interieur laisse vide)
    poly_prism(f'Plancher_N{k + 1}', [(x * .95, y * .93) for x, y in P], z, z + .05, M['slab'])
# toiture
ZR = 28.0
roof = [(x * 1.02, y * 1.06) for x, y in outline(74, 36, (6, 6, 6, 6), 7, 0, 11)]
poly_prism('Toiture', roof, ZR - .9, ZR, M['fascia'])
# verriere facettee sombre en toiture (aretes vives, hauteurs alternees)
bm = bmesh.new(); n = len(roof)
ring = [bm.verts.new((x, y, ZR)) for x, y in roof]
mid = [bm.verts.new((x * .6, y * .6, ZR + (4.5 if i % 2 else 2.2))) for i, (x, y) in enumerate(roof)]
for i in range(n):
    j = (i + 1) % n; bm.faces.new((ring[i], ring[j], mid[i])); bm.faces.new((ring[j], mid[j], mid[i]))
inner = bm.faces.new(mid); obj('Toiture_facettee', bm, M['fascia'])
# couronne circulaire (sky bar) : tambour vitre + disque en porte-a-faux
bpy.ops.mesh.primitive_cylinder_add(radius=10, depth=3.2, vertices=48, location=(0, 0, ZR + 4.6)); o = bpy.context.object; o.name = 'Couronne_vitrage'; o.data.materials.append(M['glass'])
fr = o.copy(); fr.data = o.data.copy(); fr.data.materials.clear(); fr.data.materials.append(M['frame']); COL.objects.link(fr); fr.name = 'Couronne_menuiserie'
md = fr.modifiers.new('w', 'WIREFRAME'); md.thickness = .15; md.use_replace = True
bpy.ops.mesh.primitive_cylinder_add(radius=14, depth=.8, vertices=64, location=(0, 0, ZR + 6.6)); o = bpy.context.object; o.name = 'Couronne_disque'; o.data.materials.append(M['fascia'])
bpy.ops.mesh.primitive_cylinder_add(radius=6, depth=1.6, vertices=48, location=(0, 0, ZR + 7.8)); bpy.context.object.name = 'Couronne_lanterneau'; bpy.context.object.data.materials.append(M['fascia'])

exec(open(os.path.join(HERE, 'interior.py')).read())
exec(open(os.path.join(HERE, 'furnish.py')).read())
exec(open(os.path.join(HERE, 'signage.py')).read())
exec(open(os.path.join(HERE, 'realisme.py')).read())

# ---------------- passerelle vers la plage (190 m, vers l'est)
def bez(t, P):
    a, b, c, d = map(Vector, P); return (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d
BP = [(58, -8, ZP), (110, -8, ZP), (170, -30, 4.2), (240, -55, 3.0)]
bm = bmesh.new(); prevv = None; Nn = 80
for i in range(Nn + 1):
    t = i / Nn; p = bez(t, BP); q = (bez(min(1, t + .01), BP) - bez(max(0, t - .01), BP)).normalized(); nn = Vector((-q.y, q.x, 0))
    vv = [bm.verts.new(p + nn * 4), bm.verts.new(p - nn * 4), bm.verts.new(p - nn * 4 - Vector((0, 0, .7))), bm.verts.new(p + nn * 4 - Vector((0, 0, .7))),
          bm.verts.new(p + nn * 3.95 + Vector((0, 0, 1.1))), bm.verts.new(p - nn * 3.95 + Vector((0, 0, 1.1)))]
    if prevv:
        a, b = prevv, vv
        for f in ((a[0], a[1], b[1], b[0]), (a[1], a[2], b[2], b[1]), (a[2], a[3], b[3], b[2]), (a[3], a[0], b[0], b[3]), (a[0], b[0], b[4], a[4]), (b[1], a[1], a[5], b[5])):
            bm.faces.new(f)
    prevv = vv
    if i % 5 == 2:
        for s in (1, -1):
            bpy.ops.mesh.primitive_cylinder_add(radius=.55, depth=p.z + 8, vertices=16, location=tuple(p + nn * 3 * s - Vector((0, 0, (p.z + 8) / 2 + .7)) + Vector((0, 0, 0))))
            bpy.context.object.data.materials.append(M['conc'])
obj('Passerelle', bm, M['deck'])

# ---------------- export + apercus
for o in COL.objects:
    if o.type == 'MESH':
        for p in o.data.polygons: p.use_smooth = False
os.makedirs(OUT, exist_ok=True)
# UV en projection cubique a l'echelle du monde (tuile = m['tile'] metres), modificateurs appliques
for o in list(COL.objects):
    if o.type != 'MESH' or o.name.startswith(('MOB', 'SIGL_', 'STATUEL_')):
        if o.type == 'MESH' and not o.name.startswith('MOB'):
            bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
            bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
        continue
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    tile = max((m.get('tile', 4.0) for m in o.data.materials if m), default=4.0)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.cube_project(cube_size=tile, scale_to_bounds=False, correct_aspect=False)
    bpy.ops.object.mode_set(mode='OBJECT')

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'nebuleux.blend'))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'nebuleux.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'nebuleux.glb'), export_apply=True, export_image_format='JPEG', export_image_quality=85)
if os.environ.get('NORENDER'): raise SystemExit(0)
# sol/mer neutre pour l'apercu seulement
bpy.ops.mesh.primitive_plane_add(size=3000, location=(0, 0, 0)); bpy.context.object.data.materials.append(mat('Mer_apercu', (.35, .42, .48), .3))
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True; world.node_tree.nodes['Background'].inputs['Color'].default_value = (.75, .8, .88, 1)
world.node_tree.nodes['Background'].inputs['Strength'].default_value = .8
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.5; so = bpy.data.objects.new('sun', sun); COL.objects.link(so); so.rotation_euler = (math.radians(45), 0, math.radians(-35))
cam = bpy.data.cameras.new('cam'); cam.lens = 30; cam.clip_end = 3000; co = bpy.data.objects.new('cam', cam); COL.objects.link(co); sc.camera = co
sc.render.engine = 'CYCLES'; sc.cycles.samples = 64; sc.cycles.use_denoising = True
sc.render.resolution_x = 1800; sc.render.resolution_y = 950; sc.view_settings.view_transform = 'AgX'
for name, loc, tgt in [('apercu_perspective', (-120, -150, 55), (20, 0, 14)), ('apercu_facade', (0, -170, 18), (0, 0, 16)), ('apercu_aerien', (90, -110, 130), (30, -10, 5))]:
    co.location = loc; co.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True); print('OK', name)
