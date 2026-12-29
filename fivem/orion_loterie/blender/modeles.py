"""Imprimerie de tickets : tous les modèles. Repère : +Y = sens du papier, X = largeur, Z = haut, origine au sol.
   La bande passe à Z = H. Chaque fonction décorée crée un objet Blender séparé."""
import bpy, bmesh, math, random
from mathutils import Matrix, Vector

H, PAS, LT = 0.95, 0.5, 0.6            # hauteur de bande, longueur d'une feuille, largeur du tapis
JEUX = ['coffre', 'vespucci', 'lingot', 'grand']
# nom : (couleur, métal, rugosité, lumière)
MATS = {
    'blanc': ((.86, .86, .88), 0, .45, 0), 'violet': ((.17, .07, .28), 0, .35, 0), 'jaune': ((1, .62, .02), 0, .4, 0),
    'acier': ((.62, .64, .68), 1, .28, 0), 'fonte': ((.12, .12, .14), .6, .5, 0), 'caoutchouc': ((.035, .035, .04), 0, .8, 0),
    'rouge': ((.75, .02, .05), 0, .35, 0), 'papier': ((.93, .93, .91), 0, .9, 0), 'carton': ((.5, .32, .17), 0, .9, 0),
    'cyan': ((.0, .42, .75), 0, .25, 0), 'magenta': ((.75, .0, .32), 0, .25, 0), 'encrejaune': ((.98, .75, .0), 0, .25, 0), 'encrenoire': ((.02, .02, .025), 0, .2, 0),
    'argent': ((.7, .7, .74), 1, .2, 0), 'verre': ((.05, .07, .1), 0, .08, 0),
    'lampe': ((1, .55, .2), 0, .5, 4), 'vert': ((.1, 1, .3), 0, .5, 4), 'laser': ((1, .05, .1), 0, .5, 8), 'uv': ((.55, .3, 1), 0, .5, 5),
    'laiton': ((.62, .42, .16), 1, .3, 0), 'marbre': ((.03, .03, .035), 0, .12, 0), 'cristal': ((.8, .93, .95), 0, .05, 0),
}
MODELES, BOITES = {}, {}               # nom → objet, nom → collisions [(min, max)]


class B:
    """Constructeur : ajoute des volumes à un seul maillage, un matériau par volume."""
    def __init__(s): s.bm, s.mats, s.libre = bmesh.new(), [], []; s.uv = s.bm.loops.layers.uv.new('uv')
    def mat(s, m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def _fin(s, faces, m):
        i = s.mat(m)
        for f in faces: f.material_index = i
    def boite(s, m, x0, x1, y0, y1, z0, z1, b=.008, rot=None):
        g = bmesh.ops.create_cube(s.bm, size=1)
        c = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
        M = Matrix.Translation(c) @ (rot or Matrix()) @ Matrix.Diagonal((abs(x1 - x0), abs(y1 - y0), abs(z1 - z0), 1))
        bmesh.ops.transform(s.bm, matrix=M, verts=g['verts'])
        faces = {f for v in g['verts'] for f in v.link_faces}
        s._fin(faces, m)
        b = min(b, abs(x1 - x0) / 3, abs(y1 - y0) / 3, abs(z1 - z0) / 3)
        if b > .001:
            r = bmesh.ops.bevel(s.bm, geom=list({e for f in faces for e in f.edges}), offset=b, segments=2, profile=.6, affect='EDGES', clamp_overlap=True)
            s._fin(r['faces'], m)
        return s
    def cyl(s, m, a, b, r, n=24, r2=None, bout=True):
        a, b = Vector(a), Vector(b); d = b - a
        g = bmesh.ops.create_cone(s.bm, cap_ends=bout, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=d.length)
        bmesh.ops.transform(s.bm, matrix=Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=g['verts'])
        s._fin({f for v in g['verts'] for f in v.link_faces}, m)
        return s
    def tube(s, m, pts, r, n=10):
        for p, q in zip(pts, pts[1:]): s.cyl(m, p, q, r, n)
        for p in pts[1:-1]:
            g = bmesh.ops.create_uvsphere(s.bm, u_segments=n, v_segments=6, radius=r * 1.04)
            bmesh.ops.translate(s.bm, verts=g['verts'], vec=p); s._fin({f for v in g['verts'] for f in v.link_faces}, m)
        return s
    def feuille(s, m, pts, uv=((0, 0), (1, 0), (1, 1), (0, 1))):
        """quadrilatère avec sa propre image (pts dans le sens inverse des aiguilles, vu de face)"""
        f = s.bm.faces.new([s.bm.verts.new(p) for p in pts]); f.material_index = s.mat(m)
        for l, t in zip(f.loops, uv): l[s.uv].uv = t
        s.libre.append(f)
        return s
    def fini(s, nom, boites=()):
        s.bm.normal_update()
        libres = set(s.libre)
        for f in s.bm.faces:                       # projection par le plus grand axe, 1 m = 1 image
            if f in libres: continue
            n = f.normal; k = max(range(3), key=lambda i: abs(n[i]))
            for l in f.loops:
                c = l.vert.co
                l[s.uv].uv = (c.y, c.z) if k == 0 else (c.x, c.z) if k == 1 else (c.x, c.y)
        me = bpy.data.meshes.new(nom); s.bm.to_mesh(me); s.bm.free()
        for m in s.mats: me.materials.append(materiau(m))
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=math.radians(35))
        o = bpy.data.objects.new(nom, me); MODELES[nom] = o; BOITES[nom] = list(boites)
        return o


IMAGES = {}                             # matériaux à image : nom → chemin
def materiau(m):
    if m in bpy.data.materials: return bpy.data.materials[m]
    x = bpy.data.materials.new(m); x.use_nodes = True
    p = x.node_tree.nodes['Principled BSDF']
    if m in IMAGES:
        t = x.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(IMAGES[m])
        x.node_tree.links.new(t.outputs['Color'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .45
        if m.startswith('orl_ecran'):
            x.node_tree.links.new(t.outputs['Color'], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = 1.2
    else:
        c, me, r, e = MATS[m]
        p.inputs['Base Color'].default_value = (*c, 1); p.inputs['Metallic'].default_value = me; p.inputs['Roughness'].default_value = r
        if e: p.inputs['Emission Color'].default_value = (*c, 1); p.inputs['Emission Strength'].default_value = e
        if m == 'cristal': p.inputs['Alpha'].default_value = .13
    return x


# ------------------------------------------------------------------ pièces communes
def pieds(b, l, y0, y1, z=.09):
    for x in (-l, l):
        for y in (y0, y1): b.cyl('fonte', (x, y, 0), (x, y, .02), .05, 16).cyl('acier', (x, y, .02), (x, y, z), .018, 12)

def caisson(b, y0, y1, l=.62, bas='violet'):
    """socle plein sous la bande"""
    b.boite(bas, -l, l, y0, y1, .08, H - .16, .012)
    b.boite('fonte', -l + .05, l - .05, y0 + .05, y1 - .05, .02, .1, 0)
    n = max(1, round((y1 - y0) / .75)); d = (y1 - y0) / n
    for i in range(n):                             # portes de visite
        a = y0 + i * d + .05
        for x in (-l, l):
            b.boite('blanc', x - .008, x + .008, a, a + d - .1, .16, H - .26, .004)
            b.boite('fonte', x - .022, x + .022, a + d - .2, a + d - .17, .42, .56, .006)
    pieds(b, l - .08, y0 + .1, y1 - .1)

def capot(b, y0, y1, z1, l=.62, m='blanc', ouvert=.36):
    """carter fermé au-dessus de la bande, avec un tunnel de passage"""
    b.boite(m, -l, -ouvert, y0, y1, H - .16, z1, .014).boite(m, ouvert, l, y0, y1, H - .16, z1, .014)
    b.boite(m, -l + .004, l - .004, y0 + .004, y1 - .004, H + .13, z1 - .004, .012)
    b.boite('fonte', -ouvert, ouvert, y0 + .03, y1 - .03, H - .17, H - .09, 0)
    for y in (y0 + .012, y1 - .012):               # lèvres en caoutchouc : on ne voit pas l'intérieur
        b.boite('caoutchouc', -ouvert, ouvert, y - .006, y + .006, H + .035, H + .14, 0)

def pupitrepetit(b, x, y, z):
    s = 1 if x > 0 else -1
    b.boite('fonte', x, x + s * .05, y - .17, y + .17, z - .13, z + .13, .01)
    b.boite('verre', x + s * .05, x + s * .056, y - .14, y + .03, z - .03, z + .1, .002)
    for i, c in enumerate(('vert', 'jaune', 'blanc')): b.cyl(c, (x + s * .05, y - .11 + i * .06, z - .08), (x + s * .062, y - .11 + i * .06, z - .08), .014, 14)
    b.cyl('jaune', (x + s * .05, y + .1, z - .02), (x + s * .056, y + .1, z - .02), .045, 20).cyl('rouge', (x + s * .056, y + .1, z - .02), (x + s * .09, y + .1, z - .02), .03, 20)

def colonne(b, x, y, z):
    b.cyl('acier', (x, y, z), (x, y, z + .16), .012, 10)
    for i, c in enumerate(('vert', 'lampe', 'rouge')): b.cyl(c, (x, y, z + .16 + i * .065), (x, y, z + .222 + i * .065), .032, 18)
    b.cyl('fonte', (x, y, z + .355), (x, y, z + .37), .034, 18)

def grille(b, x, y0, y1, z0, z1, n=8):
    for i in range(n):
        z = z0 + (z1 - z0) * i / (n - 1); b.boite('fonte', x - .006, x + .006, y0, y1, z - .006, z + .006, 0)


# ------------------------------------------------------------------ machines fixes
def derouleur():                                   # longueur 2.3 : bobine blanche puis entraîneur
    b = B()
    for x in (-.5, .5):
        b.boite('violet', x - .04, x + .04, .12, 1.28, .08, .2, .012)
        b.boite('violet', x - .035, x + .035, .5, .78, .18, .84, .012)
        b.cyl('acier', (x - .055, .64, .72), (x + .055, .64, .72), .07, 24).cyl('jaune', (x - .062, .64, .72), (x + .062, .64, .72), .03, 16)
        b.boite('violet', x - .03, x + .03, 1.12, 1.24, .18, 1.16, .012)
    b.cyl('acier', (-.56, .64, .72), (.56, .64, .72), .032, 20)
    for y in (.2, 1.2): b.boite('fonte', -.5, .5, y - .04, y + .04, .09, .17, .008)
    b.cyl('acier', (-.48, 1.18, 1.09), (.48, 1.18, 1.09), .045, 24)          # rouleau guide
    pieds(b, .5, .2, 1.2)
    caisson(b, 1.4, 2.3); capot(b, 1.4, 2.3, 1.3)
    b.boite('caoutchouc', -.3, .3, 1.385, 1.41, H + .02, H + .15, 0)
    b.boite('jaune', -.624, .624, 1.52, 1.6, 1.2, 1.26, .004)
    pupitrepetit(b, .62, 1.9, 1.12)
    return b.fini('orl_derouleur', [((-.56, .1, 0), (.56, 1.3, 1.2)), ((-.64, 1.38, 0), (.64, 2.3, 1.31))])

def tapis():                                       # module d'un mètre
    b = B()
    for x in (-1, 1):
        b.boite('acier', x * .32, x * .37, 0, 1, H - .12, H + .015, .006)
        b.boite('jaune', x * .371, x * .375, .02, .98, H - .075, H - .045, 0)
        for y in (.2, .8):
            b.boite('violet', x * .3, x * .36, y - .03, y + .03, .03, H - .12, .006).cyl('fonte', (x * .33, y, 0), (x * .33, y, .03), .045, 16)
        b.boite('violet', x * .315, x * .345, .2, .8, .3, .35, .004)
    for y in (.2, .8): b.boite('violet', -.33, .33, y - .02, y + .02, .3, .35, .004)
    b.boite('fonte', -.32, .32, 0, 1, H - .1, H - .075, 0)
    for i in range(5): b.cyl('acier', (-.32, .1 + i * .2, H - .125), (.32, .1 + i * .2, H - .125), .022, 12)
    return b.fini('orl_tapis', [((-.38, 0, 0), (.38, 1, H + .02))])

def presse():                                      # longueur 3.2 : tour d'entrée fermée, 4 couleurs, sortie
    b = B(); caisson(b, 0, 3.2)
    capot(b, 0, .62, 1.62); b.boite('violet', -.625, .625, .1, .52, 1.36, 1.5, .004)
    for i, c in enumerate(('cyan', 'magenta', 'encrejaune', 'encrenoire')):
        y = .92 + i * .5
        for x in (-1, 1):                          # flasques percées : on voit tourner les cylindres
            b.boite('blanc', x * .5, x * .58, y - .17, y + .17, H - .16, 1.62, .012)
            b.cyl('fonte', (x * .57, y, 1.06), (x * .6, y, 1.06), .06, 20).cyl('fonte', (x * .57, y, 1.215), (x * .6, y, 1.215), .045, 20)
        b.boite(c, -.46, .46, y - .13, y + .13, 1.5, 1.66, .02)              # bac d'encre
        b.boite('verre', .58, .586, y - .1, y + .1, 1.48, 1.58, .002)
        b.tube(c, [(-.44, y, 1.66), (-.44, y, 1.8), (-.44, 1.7, 1.86)], .014)
    b.boite('fonte', -.36, .36, .6, 2.7, H - .17, H - .09, 0)
    b.boite('blanc', -.6, .6, .6, 3.2, 1.74, 1.8, .014).boite('lampe', -.02, .02, .7, 2.5, 1.728, 1.742, 0)
    for x in (-.55, .55):
        for y in (.68, 2.55): b.boite('fonte', x - .025, x + .025, y - .02, y + .02, 1.55, 1.76, 0)
    capot(b, 2.64, 3.2, 1.74)
    b.boite('acier', .64, .92, .1, 3.1, .3, .34, .004)                       # marchepied
    for y in (.3, 1.6, 2.9): b.boite('fonte', .6, .9, y - .02, y + .02, .02, .3, 0)
    pupitrepetit(b, .62, 2.92, 1.3); colonne(b, -.5, 2.95, 1.8)
    return b.fini('orl_presse', [((-.63, 0, 0), (.63, 3.2, 1.82)), ((.62, .1, 0), (.92, 3.1, .34))])

def sechoir():                                     # longueur 1.8 : tunnel, lampes derrière les fentes
    b = B(); caisson(b, 0, 1.8); capot(b, 0, 1.8, 1.42, m='violet')
    for x in (-1, 1):
        b.boite('uv', x * .621, x * .625, .25, 1.55, 1.1, 1.3, 0)
        for i in range(14): b.boite('blanc', x * .62, x * .636, .25 + i * .1 - .012, .25 + i * .1 + .012, 1.08, 1.32, .002)
    for y in (.5, 1.3):
        b.cyl('acier', (0, y, 1.41), (0, y, 1.5), .19, 28).cyl('fonte', (0, y, 1.5), (0, y, 1.515), .165, 28)
        for a in range(6): b.boite('acier', -.16, .16, y - .012, y + .012, 1.512, 1.522, 0, Matrix.Rotation(a * math.pi / 6, 4, 'Z'))
    b.tube('acier', [(-.48, .25, 1.4), (-.48, .25, 1.72), (-.48, 1.55, 1.72), (-.48, 1.55, 1.4)], .05, 16)
    return b.fini('orl_sechoir', [((-.63, 0, 0), (.63, 1.8, 1.52))])

def pelliculeuse():                                # longueur 1.8 : cylindre argenté, puis tunnel d'où la feuille sort couverte
    b = B(); caisson(b, 0, 1.8); capot(b, 1.18, 1.8, 1.5)
    b.boite('argent', -.624, .624, 1.3, 1.68, 1.24, 1.38, .004)
    for x in (-1, 1):
        b.boite('blanc', x * .5, x * .6, 0, 1.2, H - .16, H + .1, .012)
        b.boite('blanc', x * .5, x * .57, .4, .94, H + .08, 1.6, .012)
        for z in (1.06, 1.215): b.cyl('fonte', (x * .56, .67, z), (x * .6, .67, z), .05, 20)
    b.boite('fonte', -.36, .36, .03, 1.2, H - .17, H - .09, 0)
    b.boite('blanc', -.5, .5, .42, .92, 1.56, 1.62, .012).boite('lampe', -.3, .3, .385, .4, 1.5, 1.52, 0)
    b.boite('argent', -.42, .42, .5, .84, 1.36, 1.5, .02)
    pupitrepetit(b, .6, .2, 1.16); colonne(b, -.5, 1.5, 1.5)
    return b.fini('orl_pelliculeuse', [((-.63, 0, 0), (.63, 1.8, 1.62))])

def massicot():                                    # longueur 1.5 : coupe à .62, numéroteur à 1.1
    b = B(); caisson(b, 0, 1.5); capot(b, 0, .56, 1.42, m='violet')
    for x in (-1, 1):
        b.boite('blanc', x * .46, x * .6, .56, 1.5, H - .16, H + .1, .012)
        b.boite('blanc', x * .46, x * .56, .5, .78, H + .08, 1.72, .014)
        b.cyl('acier', (x * .41, .64, H), (x * .41, .64, 1.6), .022, 16)
    b.boite('blanc', -.56, .56, .5, .78, 1.56, 1.76, .016).cyl('acier', (0, .64, 1.5), (0, .64, 1.6), .07, 24)
    for i in range(9):                             # bande de danger
        b.boite('jaune' if i % 2 else 'fonte', -.5 + i * .111, -.5 + (i + 1) * .111, .782, .788, 1.6, 1.66, 0)
    b.boite('fonte', -.36, .36, .5, 1.47, H - .17, H - .09, 0)
    b.boite('fonte', -.5, .5, 1.06, 1.18, 1.18, 1.3, .01)                    # portique du numéroteur
    for x in (-.52, .52): b.boite('fonte', x - .03, x + .03, 1.08, 1.16, H + .08, 1.3, .006)
    pupitrepetit(b, .6, .98, 1.16); colonne(b, .5, .28, 1.42)
    return b.fini('orl_massicot', [((-.62, 0, 0), (.62, 1.5, 1.76))])

def sortie():                                      # longueur 2 : empileuse puis table des carnets (plateau à .86)
    b = B(); caisson(b, 0, .9); capot(b, 0, .9, 1.5)
    b.boite('violet', -.624, .624, .1, .8, 1.3, 1.4, .004)
    b.boite('caoutchouc', -.36, .36, .89, .91, .86, 1.09, 0)
    b.boite('acier', -.55, .55, .9, 2, .82, .86, .01)
    for x in (-1, 1):
        b.boite('acier', x * .53, x * .55, .9, 2, .86, .92, .004)
        b.boite('violet', x * .47, x * .53, 1.88, 1.94, .02, .82, .006)
    b.boite('violet', -.5, .5, 1.89, 1.93, .25, .3, .004).boite('acier', -.52, .52, .92, 1.95, .27, .29, .004)
    b.boite('carton', -.42, -.02, 1.1, 1.5, .29, .56, .004).boite('carton', .06, .44, 1.2, 1.62, .29, .52, .004)
    pupitrepetit(b, .62, .45, 1.14); colonne(b, -.5, .2, 1.5)
    return b.fini('orl_sortie', [((-.63, 0, 0), (.63, .9, 1.5)), ((-.55, .9, 0), (.55, 2, .92))])

def pupitre():                                     # écran face à -Y
    b = B()
    b.boite('fonte', -.34, .34, -.2, .26, 0, .05, .012).boite('violet', -.13, .13, .02, .16, .04, 1.02, .02).boite('jaune', -.02, .02, .012, .02, .2, .8, 0)
    r = Matrix.Rotation(math.radians(-24), 4, 'X')
    b.boite('blanc', -.36, .36, -.22, .14, .98, 1.02, .012, Matrix.Rotation(math.radians(14), 4, 'X'))
    b.boite('fonte', -.52, .52, .02, .07, 1.09, 1.72, .012, r)
    n = r @ Vector((0, -1, 0)); c = Vector((0, .045, 1.405)) + n * .0262
    h, d = r @ Vector((0, 0, .281)), Vector((.5, 0, 0))
    b.feuille('orl_ecran_p', [c - d - h, c + d - h, c + d + h, c - d + h])
    b.cyl('rouge', (.27, -.08, 1.02), (.27, -.085, 1.05), .03, 20)
    return b.fini('orl_pupitre', [((-.34, -.2, 0), (.34, .26, 1.1)), ((-.52, -.15, 1.08), (.52, .2, 1.72))])

def lecteur():                                     # machine de contrôle sur meuble, le ticket passe vers +Y à Z = 1.06
    b = B()
    b.boite('violet', -.42, .42, -.3, .3, .06, .92, .016).boite('fonte', -.38, .38, -.26, .26, 0, .08, 0)
    for x in (-.2, .2): b.boite('blanc', x - .19, x + .19, -.312, -.298, .14, .84, .006).boite('acier', x - .07, x + .07, -.33, -.31, .72, .74, .004)
    b.boite('blanc', -.44, .44, -.32, .32, .92, .96, .01)
    b.boite('blanc', -.24, .24, -.3, .3, .96, 1.05, .014).boite('caoutchouc', -.13, .13, -.29, .29, 1.05, 1.054, 0)
    for x in (-1, 1): b.boite('fonte', x * .15, x * .235, -.14, .14, 1.04, 1.2, .012)
    b.boite('fonte', -.235, .235, -.14, .14, 1.2, 1.25, .014).boite('verre', -.14, .14, -.146, -.14, 1.13, 1.2, 0)
    b.boite('violet', -.05, .05, .13, .19, 1.2, 1.36, .008)
    r = Matrix.Rotation(math.radians(-12), 4, 'X')
    b.boite('fonte', -.33, .33, .11, .15, 1.32, 1.7, .01, r)
    n = r @ Vector((0, -1, 0)); c = Vector((0, .13, 1.51)) + n * .0212; h, d = r @ Vector((0, 0, .175)), Vector((.311, 0, 0))
    b.feuille('orl_ecran_s', [c - d - h, c + d - h, c + d + h, c - d + h])
    for i, m in enumerate(('vert', 'rouge')): b.cyl(m, (.3, -.2 + i * .08, .96), (.3, -.2 + i * .08, .985), .02, 16)
    b.boite('acier', .27, .42, .02, .26, .96, .975, .003)
    return b.fini('orl_lecteur', [((-.44, -.32, 0), (.44, .32, .97)), ((-.24, -.3, .96), (.24, .3, 1.25)), ((-.33, .05, 1.3), (.33, .2, 1.7))])


# ------------------------------------------------------------------ pièces mobiles
RAYONS = [.46, .38, .29, .19]
def bobine(i):                                     # axe X, centrée : elle tourne
    b, r = B(), RAYONS[i]
    b.cyl('papier', (-.22, 0, 0), (.22, 0, 0), r, 48).cyl('carton', (-.235, 0, 0), (.235, 0, 0), .075, 24)
    for x in (-.2215, .2215):                      # spires et marques : on voit la rotation
        for k in range(3):
            m = Matrix.Rotation(k * 2.094, 4, 'X'); p = m @ Vector((0, 0, (.1 + r * .92) / 2)); L = r * .92 - .1
            b.boite('carton', x - .001, x + .001, p.y - .004, p.y + .004, p.z - L / 2, p.z + L / 2, 0, m)
    return b.fini(f'orl_bobine{i + 1}')

def nappe(i):                                      # papier tendu de la bobine à l'entraîneur (posée à l'origine du dérouleur)
    b, r = B(), RAYONS[i]
    pts = [(.64 + r * math.sin(math.radians(a)), .72 + r * math.cos(math.radians(a))) for a in (0, 10)]
    pts += [(1.15, 1.128), (1.18, 1.137), (1.21, 1.128), (1.41, H + .012), (1.5, H + .008)]
    for (y0, z0), (y1, z1) in zip(pts, pts[1:]):
        for e in (0, -.0015):
            q = [(-.22, y0, z0 + e), (.22, y0, z0 + e), (.22, y1, z1 + e), (-.22, y1, z1 + e)]
            b.feuille('papier', q if e == 0 else q[::-1])
    return b.fini(f'orl_nappe{i + 1}')

def cylindre(nom, m, r):
    b = B(); b.cyl(m, (-.4, 0, 0), (.4, 0, 0), r, 32).cyl('acier', (-.5, 0, 0), (.5, 0, 0), r * .35, 16)
    for a in range(4):                             # rainures : on voit la rotation
        q = Matrix.Rotation(a * math.pi / 2, 4, 'X'); p = q @ Vector((0, 0, r))
        b.boite('blanc' if m != 'argent' else 'fonte', -.39, .39, p.y - .004, p.y + .004, p.z - .0015, p.z + .0015, 0, q)
    return b.fini(nom)

def lame():
    b = B(); b.boite('acier', -.36, .36, -.012, .012, .03, .2, .003).boite('jaune', -.4, .4, -.03, .03, .2, .3, .01)
    b.feuille('argent', [(-.36, -.0125, .03), (.36, -.0125, .03), (.36, 0, 0), (-.36, 0, 0)][::-1]).feuille('argent', [(-.36, .0125, .03), (.36, .0125, .03), (.36, 0, 0), (-.36, 0, 0)])
    return b.fini('orl_lame')

def tampon():                                      # tête du numéroteur
    b = B()
    for x in (-.11, .11): b.boite('fonte', x - .08, x + .08, -.05, .05, .02, .12, .008).boite('rouge', x - .06, x + .06, -.03, .03, 0, .022, 0).cyl('acier', (x, 0, .12), (x, 0, .26), .02, 14)
    return b.fini('orl_tampon')

def rayon():
    b = B(); b.boite('laser', -.13, .13, -.004, .004, 0, .006, 0); return b.fini('orl_rayon')

def bande(nom, papier=None, coupe=None):
    """une feuille d'un pas : morceau de tapis nervuré + papier. Origine : milieu, à hauteur de bande."""
    b, l, p = B(), LT / 2, PAS / 2
    b.boite('caoutchouc', -l, l, -p, p, -.022, -.004, 0)
    for i in range(5): b.boite('fonte', -l, l, -p + (i + .5) * .1 - .006, -p + (i + .5) * .1 + .006, -.005, -.001, 0)
    if papier: b.feuille(papier, [(-.22, -p, .003), (.22, -p, .003), (.22, p, .003), (-.22, p, .003)])
    if coupe:                                      # 8 tickets détachés, chacun un peu de travers
        g = random.Random(4)
        for i in range(2):
            for j in range(4):
                a = g.uniform(-.06, .06); q = Matrix.Translation(((i - .5) * .22, (j - 1.5) * .125, .004 + g.random() * .002)) @ Matrix.Rotation(a, 4, 'Z')
                b.feuille(coupe, [q @ Vector(v) for v in ((-.1, -.057, 0), (.1, -.057, 0), (.1, .057, 0), (-.1, .057, 0))])
    return b.fini(nom)

def ticket(nom, m, l=.2):
    b, h = B(), l * .5714 / 2
    b.feuille(m, [(-l / 2, -h, .001), (l / 2, -h, .001), (l / 2, h, .001), (-l / 2, h, .001)]).feuille('papier', [(-l / 2, h, 0), (l / 2, h, 0), (l / 2, -h, 0), (-l / 2, -h, 0)])
    return b.fini(nom)

def carnet(nom, m):
    b = B(); b.boite('papier', -.1, .1, -.0571, .0571, 0, .05, .001).boite('violet', -.02, .02, -.0585, .0585, -.001, .052, .001)
    b.feuille(m, [(-.1, -.0571, .0505), (.1, -.0571, .0505), (.1, .0571, .0505), (-.1, .0571, .0505)])
    return b.fini(nom)

# ------------------------------------------------------------------ machine de tirage : public côté -Y
SPHERE = (0, 0, 1.62, .42)                         # centre et rayon ; mêmes cotes que client/sphere.lua
RAIL = (-.3, .12, -.47, 1.065)                     # x de la première boule, écart, y, z (centre des boules)
def sphere():
    b = B(); x, y, z, r = SPHERE
    b.boite('marbre', -.62, .62, -.6, .42, 0, .06, .01).boite('rouge', -.56, .56, -.54, .36, .06, .92, .02).boite('laiton', -.58, .58, -.56, .38, .9, .93, .006).boite('marbre', -.6, .6, -.58, .4, .93, .97, .01)
    for u in (-.5, 0, .5): b.boite('laiton', u - .012, u + .012, -.548, -.538, .12, .86, .002)
    b.cyl('laiton', (0, 0, .97), (0, 0, 1.13), .15, 40, r2=.09).cyl('laiton', (0, 0, 1.13), (0, 0, 1.2), .1, 40, r2=.13)
    for s in (-1, 1):                              # bras et axe
        b.tube('laiton', [(s * .34, 0, .97), (s * .5, 0, 1.2), (s * .5, 0, z)], .022, 14); b.cyl('laiton', (s * .4, 0, z), (s * .56, 0, z), .05, 24)
    n = 64                                         # ceinture
    b.tube('laiton', [((r + .008) * math.cos(2 * math.pi * i / n), (r + .008) * math.sin(2 * math.pi * i / n), z) for i in range(n + 1)], .009, 6)
    b.tube('acier', [(0, -.1, 1.17), (0, -.3, 1.13), (.42, -.4, 1.105), (.5, -.47, 1.09)], .052, 16)       # goulotte
    b.boite('laiton', -.4, .58, -.535, -.405, .97, 1.018, .008)
    for u in (-.4, .56): b.boite('laiton', u, u + .02, -.535, -.405, 1.018, 1.09, .004)
    for i in range(6): u = RAIL[0] + i * RAIL[1]; b.cyl('marbre', (u, RAIL[2], 1.016), (u, RAIL[2], 1.024), .035, 24)
    for s in (-1, 1): b.boite('fonte', s * .86 - .03, s * .86 + .03, .3, .36, 0, 3.02, .006); b.boite('fonte', s * .86 - .16, s * .86 + .16, .12, .54, 0, .03, .006)   # portique et écran
    b.boite('fonte', -.95, .95, .27, .36, 2.12, 3.1, .02).boite('laiton', -.96, .96, .3, .33, 2.11, 3.11, .004)
    b.feuille('orl_ecran_t', [(-.86, .268, 2.13), (.86, .268, 2.13), (.86, .268, 3.0975), (-.86, .268, 3.0975)])
    b.fini('orl_sphere', [((-.62, -.6, 0), (.62, .42, 1.15)), ((-.45, -.45, 1.15), (.45, .45, 2.05)), ((-.95, .27, 2.1), (.95, .36, 3.1))])
    b = B(); g = bmesh.ops.create_uvsphere(b.bm, u_segments=48, v_segments=28, radius=r); bmesh.ops.translate(b.bm, verts=g['verts'], vec=(x, y, z)); b._fin(list(b.bm.faces), 'cristal'); b.fini('orl_sphere_v')
    b = B(); b.cyl('acier', (-.4, 0, 0), (.4, 0, 0), .012, 12)
    for i in range(3):
        a = 2 * math.pi * i / 3; c, d = math.cos(a), math.sin(a); u = (-.18, 0, .18)[i]
        b.cyl('acier', (u, 0, 0), (u, .3 * c, .3 * d), .009, 10); b.boite('acier', u - .07, u + .07, .27, .275, -.03, .03, .001, Matrix.Rotation(0, 4, 'X')) if False else b.cyl('acier', (u - .07, .3 * c, .3 * d), (u + .07, .3 * c, .3 * d), .014, 10)
    b.fini('orl_brasseur')
    for k in range(10):                            # boules : le chiffre fait quatre fois le tour, face à -Y au repos
        b = B(); n, h, q = 20, 12, .04
        P = lambda i, j: (q * math.sin(math.pi * j / h) * math.sin(2 * math.pi * i / n), -q * math.sin(math.pi * j / h) * math.cos(2 * math.pi * i / n), -q * math.cos(math.pi * j / h))
        for i in range(n):
            for j in range(h):
                t = lambda i, j: (i / n + .125, j / h)
                if j == 0: b.feuille(f'orl_b_{k}', [P(i, 0), P(i + 1, 1), P(i, 1)], [t(i, 0), t(i + 1, 1), t(i, 1)])
                elif j == h - 1: b.feuille(f'orl_b_{k}', [P(i, j), P(i + 1, j), P(i, h)], [t(i, j), t(i + 1, j), t(i, h)])
                else: b.feuille(f'orl_b_{k}', [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], [t(i, j), t(i + 1, j), t(i + 1, j + 1), t(i, j + 1)])
        bmesh.ops.remove_doubles(b.bm, verts=b.bm.verts, dist=1e-5); b.fini(f'orl_boule_{k}')

def tout(art):
    for j in JEUX:
        for s in ('', '_couvert'):
            IMAGES['orl_t_' + j + s] = f'{art}/ticket_{j}{s if j != "grand" else ""}.png'; IMAGES['orl_p_' + j + s] = f'{art}/planche_{j}{s if j != "grand" else ""}.png'
    IMAGES['orl_blanc'] = f'{art}/planche_blanc.png'
    IMAGES['orl_ecran_p'] = f'{art}/ecran_p.png'; IMAGES['orl_ecran_s'] = f'{art}/ecran_s.png'; IMAGES['orl_ecran_t'] = f'{art}/ecran_t.png'
    for k in range(10): IMAGES[f'orl_b_{k}'] = f'{art}/orl_b_{k}.png'
    for f in (derouleur, tapis, presse, sechoir, pelliculeuse, massicot, sortie, pupitre, lecteur, lame, tampon, rayon, sphere): f()
    for i in range(4): bobine(i); nappe(i)
    for n, m in (('cyan', 'cyan'), ('magenta', 'magenta'), ('jaune', 'encrejaune'), ('noir', 'encrenoire')): cylindre('orl_cyl_' + n, m, .1)
    cylindre('orl_cyl_argent', 'argent', .1); cylindre('orl_cyl_acier', 'acier', .055)
    bande('orl_f_vide'); bande('orl_f_blanc', 'orl_blanc')
    for j in JEUX:
        c = '_couvert' if j != 'grand' else ''
        bande(f'orl_f_{j}_a', 'orl_p_' + j); bande(f'orl_f_{j}_b', 'orl_p_' + j + c); bande(f'orl_f_{j}_c', None, 'orl_t_' + j + c)
        ticket('orl_t_' + j, 'orl_t_' + j); carnet('orl_c_' + j, 'orl_t_' + j + c)
    return MODELES
