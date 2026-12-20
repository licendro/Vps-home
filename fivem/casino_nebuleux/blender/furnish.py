# Mobilier et equipements du Nebuleux des Flots (execute dans build.py apres interior.py).
# Props low-poly (boites + cylindres a 8-16 cotes), un maillage partage par modele, instancie par piece.
# Ne pose AUCUN outil de jeu (machines a sous, tables de jeu, roulette, roue) : ces zones restent vides.
import random as _r
from PIL import Image as _Im
_r.seed(11)
def _solid(name, rgb, var=.06):
    p = os.path.join(TEX, name + '.png')
    a = np.clip(np.array(rgb)[None, None, :] * (1 + var * (np.random.default_rng(3).random((128, 128, 1)) - .5)), 0, 1)
    _Im.fromarray((a * 255).astype(np.uint8)).save(p)
import numpy as np
_solid('chrome', (.75, .76, .78)); _solid('feuillage', (.16, .34, .10), .4); _solid('literie', (.93, .92, .89), .03)
_solid('verre_bouteille', (.45, .28, .10), .5); _solid('noir_mat', (.05, .05, .055), .05); _solid('ceramique', (.95, .95, .95), .02)
# ecran : faux affichage (cotes / interface) pour les PC, murs d'ecrans, TV
_e = np.zeros((256, 256, 3)); _e[...] = (.02, .05, .12)
for k in range(9): _e[20 + k * 25:30 + k * 25, 20:20 + int(np.random.default_rng(k).integers(60, 220))] = (.1, .45, .8) if k % 3 else (.9, .7, .2)
_Im.fromarray((_e * 255).astype(np.uint8)).save(os.path.join(TEX, 'ecran.png'))
M.update(cuir=mat('Cuir', (.3, .18, .1), .45, 0, 1, 'cuir', 1.5), tissu=mat('Tissu', (.7, .66, .6), .9, 0, 1, 'tissu', 1.5),
         velours=mat('Velours', (.35, .08, .12), .8, 0, 1, 'velours', 1.5), noyer=mat('Noyer', (.4, .25, .15), .4, 0, 1, 'noyer', 1.5),
         chrome=mat('Chrome', (.8, .8, .8), .15, .9, 1, 'chrome', 1), feuille=mat('Feuillage', (.2, .4, .1), .7, 0, 1, 'feuillage', 1),
         literie=mat('Literie', (.95, .94, .9), .9, 0, 1, 'literie', 1), bouteille=mat('Bouteilles', (.5, .3, .1), .1, 0, 1, 'verre_bouteille', 1),
         noir=mat('Noir_mat', (.05, .05, .05), .5, 0, 1, 'noir_mat', 1), ceram=mat('Ceramique', (.95, .95, .95), .15, 0, 1, 'ceramique', 1),
         ecran=mat('Ecran', (.1, .3, .6), .2, 0, 1, 'ecran', 1))
_eb = M['ecran'].node_tree.nodes['Principled BSDF']; _eb.inputs['Emission Strength'].default_value = 2.0
M['ecran'].node_tree.links.new(M['ecran'].node_tree.nodes['Image Texture'].outputs['Color'], _eb.inputs['Emission Color']); M['ecran']['sz_shader'] = 'emissive.sps'

LIB = {}
class Prop:
    def __init__(s, name): s.name = name; s.bm = bmesh.new(); s.mats = []
    def mi(s, m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def box(s, x0, x1, y0, y1, z0, z1, m):
        v = [s.bm.verts.new(p) for p in ((x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1))]
        i = s.mi(m)
        for f in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
            s.bm.faces.new([v[k] for k in f]).material_index = i
        return s
    def cyl(s, cx, cy, r, z0, z1, m, seg=12, r1=None):
        r1 = r if r1 is None else r1; i = s.mi(m)
        lo = [s.bm.verts.new((cx + r * math.cos(2 * math.pi * k / seg), cy + r * math.sin(2 * math.pi * k / seg), z0)) for k in range(seg)]
        hi = [s.bm.verts.new((cx + r1 * math.cos(2 * math.pi * k / seg), cy + r1 * math.sin(2 * math.pi * k / seg), z1)) for k in range(seg)]
        s.bm.faces.new(lo[::-1]).material_index = i
        if r1 > 1e-3: s.bm.faces.new(hi).material_index = i
        for k in range(seg): s.bm.faces.new((lo[k], lo[(k + 1) % seg], hi[(k + 1) % seg], hi[k])).material_index = i
        return s
    def blob(s, cx, cy, cz, rx, ry, rz, m):
        i = s.mi(m); t = bmesh.ops.create_icosphere(s.bm, subdivisions=1, radius=1)
        for v in t['verts']: v.co = Vector((cx + v.co.x * rx * _r.uniform(.85, 1.15), cy + v.co.y * ry * _r.uniform(.85, 1.15), cz + v.co.z * rz))
        for f in {f for v in t['verts'] for f in v.link_faces}: f.material_index = i
        return s
    def done(s):
        me = bpy.data.meshes.new('LIB_' + s.name); s.bm.normal_update(); s.bm.to_mesh(me); s.bm.free()
        for m in s.mats: me.materials.append(m)
        o = bpy.data.objects.new('LIB_' + s.name, me); COL.objects.link(o)      # UV puis retire
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.cube_project(cube_size=1.0, scale_to_bounds=False, correct_aspect=False); bpy.ops.object.mode_set(mode='OBJECT')
        bpy.data.objects.remove(o); LIB[s.name] = me
# ------------------------------------------------------------------ bibliotheque (face avant vers -y)
def legs(p, w, d, h, m, t=.04):
    for sx in (-1, 1):
        for sy in (-1, 1): p.box(sx * w / 2 - t / 2 * (sx + 1), sx * w / 2 - t / 2 * (sx - 1), sy * d / 2 - t / 2 * (sy + 1), sy * d / 2 - t / 2 * (sy - 1), 0, h, m)
p = Prop('chaise'); legs(p, .44, .44, .45, M['chrome'], .03); p.box(-.23, .23, -.23, .23, .45, .5, M['cuir']).box(-.23, .23, .19, .23, .5, .92, M['cuir']); p.done()
p = Prop('chaise_bureau'); p.cyl(0, 0, .03, .08, .45, M['chrome'], 8)
for a in range(5): p.box(-.03, .03, 0, .32, .04, .08, M['noir']) if False else None
p.box(-.32, .32, -.03, .03, .04, .08, M['noir']).box(-.03, .03, -.32, .32, .04, .08, M['noir'])
p.box(-.25, .25, -.24, .24, .45, .53, M['noir']).box(-.23, .23, .2, .26, .55, 1.05, M['noir']).box(-.3, -.25, -.12, .12, .6, .65, M['noir']).box(.25, .3, -.12, .12, .6, .65, M['noir']); p.done()
p = Prop('tabouret'); p.cyl(0, 0, .22, 0, .03, M['chrome'], 12).cyl(0, 0, .03, .03, .74, M['chrome'], 8).cyl(0, 0, .2, .74, .8, M['cuir'], 12).cyl(0, 0, .17, .3, .32, M['chrome'], 12); p.done()
def sofa(name, w, m):
    p = Prop(name); p.box(-w / 2, w / 2, -.45, .45, .05, .42, m).box(-w / 2, w / 2, .25, .45, .42, .85, m)
    p.box(-w / 2, -w / 2 + .18, -.45, .45, .42, .62, m).box(w / 2 - .18, w / 2, -.45, .45, .42, .62, m)
    n = max(1, round((w - .36) / .65)); cw = (w - .36) / n
    for k in range(n): p.box(-w / 2 + .18 + k * cw + .01, -w / 2 + .18 + (k + 1) * cw - .01, -.43, .25, .42, .52, m)
    p.box(-w / 2 + .05, w / 2 - .05, -.4, .4, 0, .05, M['noir']); p.done()
sofa('canape', 2.2, M['tissu']); sofa('canape_cuir', 2.2, M['cuir']); sofa('canape_velours', 2.4, M['velours']); sofa('fauteuil', .95, M['tissu']); sofa('fauteuil_cuir', .95, M['cuir'])
p = Prop('table_basse'); p.box(-.6, .6, -.35, .35, .36, .4, M['noyer']).box(-.5, .5, -.25, .25, 0, .36, M['noir']); p.done()
p = Prop('table_ronde'); p.cyl(0, 0, .6, .72, .76, M['noyer'], 16).cyl(0, 0, .05, 0, .72, M['chrome'], 8).cyl(0, 0, .3, 0, .03, M['chrome'], 12); p.done()
p = Prop('table_bistro'); p.cyl(0, 0, .35, .72, .75, M['marbre'], 12).cyl(0, 0, .04, 0, .72, M['noir'], 8).cyl(0, 0, .22, 0, .02, M['noir'], 10); p.done()
def screen(p, x, y, z, w, h, d=.03):
    p.box(x - w / 2 - .02, x + w / 2 + .02, y, y + d, z - .02, z + h + .02, M['noir']).box(x - w / 2, x + w / 2, y - .005, y, z, z + h, M['ecran'])
p = Prop('bureau'); p.box(-.8, .8, -.4, .4, .72, .75, M['noyer']).box(-.8, -.76, -.38, .38, 0, .72, M['noyer']).box(.76, .8, -.38, .38, 0, .72, M['noyer']).box(-.76, .76, .3, .33, .3, .72, M['noyer'])
p.box(-.05, .05, .15, .2, .75, .95, M['noir']).box(-.12, .12, .12, .24, .75, .76, M['noir']); screen(p, 0, .12, .95, .58, .34)
p.box(-.22, .22, -.18, -.05, .75, .77, M['noir']); p.done()
p = Prop('poste_pc'); p.box(-.6, .6, -.3, .3, .72, .75, M['noyer']).box(-.6, -.57, -.28, .28, 0, .72, M['noir']).box(.57, .6, -.28, .28, 0, .72, M['noir'])
p.box(-.04, .04, .14, .18, .75, .92, M['noir']); screen(p, 0, .1, .92, .5, .3); p.box(-.2, .2, -.15, -.04, .75, .77, M['noir']); p.box(-.58, .58, .28, .3, .75, 1.15, M['velours']); p.done()
p = Prop('mur_video'); 
for k in range(3): screen(p, (k - 1) * 2.05, 0, 1.4, 2.0, 1.15, .08)
p.box(-.08, .08, .02, .2, 0, 1.4, M['noir']).box(-3.2, 3.2, 0, .3, 0, .05, M['noir']); p.done()
p = Prop('tv_mur'); screen(p, 0, 0, 1.2, 1.6, .9, .05); p.done()
p = Prop('lit_double'); p.box(-.9, .9, -1.05, 1.05, .1, .35, M['noyer']).box(-.86, .86, -1.0, 1.0, .35, .58, M['literie']).box(-.95, .95, 1.0, 1.1, 0, 1.15, M['velours'])
p.box(-.78, -.08, .55, .95, .58, .7, M['literie']).box(.08, .78, .55, .95, .58, .7, M['literie']).box(-.88, .88, -1.02, .35, .58, .64, M['tissu']); p.done()
p = Prop('chevet'); p.box(-.25, .25, -.2, .2, 0, .5, M['noyer']).cyl(0, 0, .07, .5, .7, M['ceram'], 8).cyl(0, 0, .16, .7, .92, M['literie'], 10, .1); p.done()
p = Prop('armoire'); p.box(-.6, .6, -.3, .3, 0, 2.2, M['noyer']).box(-.01, .01, -.31, -.3, .1, 2.1, M['noir']).box(-.12, -.1, -.33, -.31, 1, 1.3, M['chrome']).box(.1, .12, -.33, -.31, 1, 1.3, M['chrome']); p.done()
p = Prop('etagere'); p.box(-.9, .9, -.2, .2, 0, .03, M['noyer'])
for z in (.5, 1.0, 1.5, 2.0): p.box(-.9, .9, -.2, .2, z, z + .03, M['noyer'])
p.box(-.92, -.9, -.2, .2, 0, 2.03, M['noyer']).box(.9, .92, -.2, .2, 0, 2.03, M['noyer'])
for z in (.53, 1.03, 1.53):
    for k in range(6): p.box(-.85 + k * .28, -.85 + k * .28 + _r.uniform(.12, .22), -.15, .12, z, z + _r.uniform(.25, .4), M['velours'] if k % 2 else M['cuir'])
p.done()
p = Prop('wc'); p.box(-.18, .18, -.05, .2, 0, .4, M['ceram']).cyl(0, -.2, .2, .3, .42, M['ceram'], 10).box(-.2, .2, .18, .32, .4, .8, M['ceram']); p.done()
p = Prop('lavabo'); p.box(-.5, .5, -.25, .25, .55, .85, M['noyer']).cyl(0, -.02, .18, .85, .9, M['ceram'], 10).box(-.02, .02, .15, .2, .9, 1.1, M['chrome']).box(-.5, .5, .23, .25, 1.1, 1.9, M['ecran'] if False else M['chrome']); p.done()
p = Prop('douche'); p.box(-.45, .45, -.45, .45, 0, .05, M['ceram']).box(-.45, .45, -.47, -.45, .05, 2.0, M['vint']).box(-.47, -.45, -.45, .45, .05, 2.0, M['vint']).cyl(.3, .35, .1, 1.95, 2.0, M['chrome'], 8); p.done()
p = Prop('cabine_wc'); p.box(-.6, .6, -.75, .75, 0, .02, M['ceram']).box(-.62, -.6, -.75, .75, .1, 2.0, M['noyer']).box(.6, .62, -.75, .75, .1, 2.0, M['noyer']).box(-.6, .2, -.77, -.75, .1, 2.0, M['noyer'])
p.box(-.18, .18, .25, .5, 0, .4, M['ceram']).cyl(0, .05, .2, .3, .42, M['ceram'], 10); p.done()
p = Prop('lits_superposes'); legs(p, 1.0, 2.0, 1.9, M['chrome'], .05)
for z in (.35, 1.35): p.box(-.5, .5, -1, 1, z, z + .05, M['chrome']).box(-.47, .47, -.97, .97, z + .05, z + .22, M['literie']).box(-.45, .45, .6, .95, z + .22, z + .32, M['literie'])
p.box(.5, .53, -.9, -.86, .2, 1.8, M['chrome']).box(.5, .53, -.6, -.56, .2, 1.8, M['chrome']); p.done()
p = Prop('casiers'); 
for k in range(6): p.box(-1.2 + k * .4 + .01, -1.2 + (k + 1) * .4 - .01, -.25, .25, 0, 1.9, M['fascia']).box(-1.2 + k * .4 + .28, -1.2 + k * .4 + .32, -.27, -.25, 1.0, 1.2, M['chrome'])
p.done()
p = Prop('plan_travail'); p.box(-1.5, 1.5, -.35, .35, 0, .86, M['chrome']).box(-1.52, 1.52, -.37, .37, .86, .9, M['chrome']).cyl(-.8, 0, .2, .9, .95, M['noir'], 10).cyl(.8, 0, .2, .9, .95, M['noir'], 10); p.done()
p = Prop('piano_cuisine'); p.box(-1.0, 1.0, -.45, .45, 0, .9, M['chrome'])
for x in (-.6, -.2, .2, .6): p.cyl(x, 0, .15, .9, .93, M['noir'], 10)
p.box(-1.1, 1.1, -.5, .5, 2.0, 2.2, M['chrome']).box(-.6, .6, -.3, .3, 2.2, 2.6, M['chrome']); p.done()
p = Prop('frigo'); p.box(-.45, .45, -.38, .38, 0, 2.0, M['chrome']).box(-.4, -.37, -.41, -.38, .9, 1.7, M['noir']); p.done()
p = Prop('arriere_bar'); p.box(-2, 2, -.25, .25, 0, 1.0, M['noyer']).box(-2, 2, .15, .25, 1.0, 2.6, M['chrome'])
for z in (1.35, 1.85): p.box(-2, 2, -.1, .25, z, z + .03, M['vint'])
for z in (1.0, 1.38, 1.88):
    for k in range(14): x = -1.85 + k * .27; p.cyl(x, .05, .04, z, z + _r.uniform(.24, .32), M['bouteille'], 6, .015)
p.done()
p = Prop('comptoir_bar'); p.box(-2.5, 2.5, -.4, .4, 0, 1.05, M['noyer']).box(-2.6, 2.6, -.5, .5, 1.05, 1.1, M['marbre']).box(-2.5, 2.5, -.45, -.4, .15, .2, M['chrome']); p.done()
p = Prop('plante'); p.cyl(0, 0, .25, 0, .5, M['fascia'], 10, .3).blob(0, 0, 1.1, .45, .45, .7, M['feuille']).cyl(0, 0, .03, .5, .6, M['noyer'], 6); p.done()
p = Prop('palmier_pot'); p.cyl(0, 0, .3, 0, .6, M['fascia'], 10, .35).cyl(0, 0, .06, .6, 2.2, M['noyer'], 6, .04)
for a in range(6): p.blob(.6 * math.cos(a), .6 * math.sin(a), 2.15, .7, .7, .15, M['feuille'])
p.done()
p = Prop('lampadaire'); p.cyl(0, 0, .16, 0, .03, M['noir'], 10).cyl(0, 0, .015, .03, 1.5, M['chrome'], 6).cyl(0, 0, .22, 1.45, 1.75, M['literie'], 12, .16); p.done()
p = Prop('table_reunion'); p.box(-2.5, 2.5, -.7, .7, .72, .76, M['noyer']).box(-1.8, -1.6, -.3, .3, 0, .72, M['noir']).box(1.6, 1.8, -.3, .3, 0, .72, M['noir']); p.done()
p = Prop('console_secu'); p.box(-1.6, 1.6, -.4, .4, 0, .78, M['noir']).box(-1.65, 1.65, -.45, .45, .78, .82, M['noyer'])
for k in range(4): screen(p, -1.2 + k * .8, .15, .85, .7, .4)
p.done()
p = Prop('mur_ecrans'); 
for i in range(4):
    for j in range(3): screen(p, -1.5 + i * 1.0, 0, .9 + j * .6, .95, .55, .05)
p.done()
p = Prop('baie_serveur'); p.box(-.3, .3, -.5, .5, 0, 2.0, M['noir'])
for z in range(10): p.box(-.25, .25, -.51, -.5, .15 + z * .18, .2 + z * .18, M['ecran'])
p.done()
p = Prop('porte_coffre'); p.cyl(0, 0, 1.0, 0, .35, M['chrome'], 20); p.cyl(0, 0, .3, .35, .45, M['fascia'], 10)
for a in range(3): p.box(-.03, .03, -.55, .55, .45, .5, M['chrome']) if a == 0 else None
p.done()
p = Prop('compteuse'); p.box(-.17, .17, -.15, .15, 0, .22, M['noir']).box(-.12, .12, -.1, .02, .22, .24, M['ecran']); p.done()
p = Prop('vitre_guichet'); p.box(-.7, .7, -.01, .01, 0, .8, M['vint']).box(-.72, .72, -.02, .02, .8, .84, M['chrome']).box(-.72, -.69, -.02, .02, 0, .8, M['chrome']).box(.69, .72, -.02, .02, 0, .8, M['chrome']); p.done()
p = Prop('transat'); p.box(-.35, .35, -.9, .5, .25, .32, M['noyer']).box(-.35, .35, .5, 1.0, .3, .8, M['noyer']).box(-.33, .33, -.85, .95, .32, .38, M['literie'])
legs(p, .66, 1.7, .25, M['noyer'], .05); p.done()
p = Prop('parasol'); p.cyl(0, 0, .25, 0, .08, M['fascia'], 10).cyl(0, 0, .03, .08, 2.5, M['chrome'], 6).cyl(0, 0, 1.4, 2.2, 2.6, M['literie'], 8, .05); p.done()
p = Prop('jardiniere'); p.box(-1.2, 1.2, -.35, .35, 0, .55, M['fascia'])
for k in range(4): p.blob(-.9 + k * .6, 0, .8, .35, .3, .35, M['feuille'])
p.done()
p = Prop('borne_lumineuse'); p.cyl(0, 0, .09, 0, .8, M['noir'], 8).cyl(0, 0, .085, .6, .78, M['ecran'], 8); p.done()
p = Prop('banque_hotel'); p.box(-1.2, 1.2, -.35, .35, 0, 1.1, M['noyer']).box(-1.25, 1.25, -.4, .4, 1.1, 1.14, M['marbre']); p.done()

PLACED = []
def put(lib, x, y, lv, rot=0, dz=0):
    z = (LVZ[lv][0] if lv else ZP) + .07 + dz
    o = bpy.data.objects.new(f'MOB{lv}_{lib}', LIB[lib]); COL.objects.link(o)
    o.location = (x, y, z); o.rotation_euler = (0, 0, math.radians(rot)); PLACED.append(o); return o
def chairs_around(x, y, lv, r=.95, n=4, a0=45, lib='chaise'):
    for k in range(n):
        a = math.radians(a0 + 360 * k / n); put(lib, x + r * math.cos(a), y + r * math.sin(a), lv, math.degrees(a) - 90)
def lounge(x, y, lv, rot=0, sofa_='canape', arm='fauteuil'):
    c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot)); R2 = lambda u, v: (x + u * c - v * s, y + u * s + v * c)
    put(sofa_, *R2(0, -1.0), lv, rot + 0); put('table_basse', *R2(0, 0), lv, rot)
    put(arm, *R2(-1.3, .3), lv, rot - 90); put(arm, *R2(1.3, .3), lv, rot + 90)

# ------------------------------------------------------------------ N1 : accueil / caisses / racebook
put('banque_hotel', 24.6, -2, 1, 90); put('banque_hotel', 24.6, 2, 1, 90)
put('chaise_bureau', 23.5, -2, 1, -90); put('chaise_bureau', 23.5, 2, 1, -90)
lounge(29.5, 10, 1, 180, 'canape_cuir', 'fauteuil_cuir'); lounge(29.5, -5.5, 1, 0, 'canape_cuir', 'fauteuil_cuir')
for x, y in ((19, 14.8), (31.3, 14.8), (19, -7.8), (31.3, 1.8), (31.3, -1.8)): put('palmier_pot', x, y, 1)
for k in range(8): x = 7.2 + k * 1.45; put('vitre_guichet', x, 9.35, 1, 0, 1.08); put('chaise_bureau', x, 10.5, 1, 180); put('compteuse', x + .35, 9.45, 1, 0, 1.08)
put('casiers', 9.5, 15.1, 1, 180); put('casiers', 14.5, 15.1, 1, 180)
put('porte_coffre', 11.3, -8.75, 1, 0)                      # porte ronde ouverte contre la facade nord du coffre
o = PLACED[-1]; o.rotation_euler = (math.radians(90), 0, math.radians(20)); o.location.z += 1.0
for y in (-15.1, -12.5): put('casiers', 7.6, y, 1, 90) if y > -15 else put('casiers', 9.5, -15.1, 1, 0)
put('casiers', 11.5, -15.1, 1, 0); put('casiers', 7.6, -12.0, 1, 90)
put('table_reunion', 15.5, -12.8, 1, 90); o = PLACED[-1]; o.scale = (.45, 1, 1)
for y in (-14.2, -12.8, -11.4): put('chaise', 14.4, y, 1, -90); put('chaise', 16.6, y, 1, 90)
for y in (-13.5, -12.1): put('compteuse', 15.5, y, 1, 90, .69)
for row, y in enumerate((1.0, 3.3, 5.6)):
    for k in range(9): x = -30.2 + k * 1.5; put('poste_pc', x, y, 1, 180); put('chaise_bureau', x, y - .75, 1, 180 * 0)
put('mur_video', -24, 8.2, 1, 180)
for x in (-31, -29.3, -27.6): put('chaise_bureau', x, -.3, 1, 180)
for k in range(4): put('cabine_wc', -31.4 + k * 1.25, -14.7, 1, 0)
for k in range(3): put('lavabo', -24.6, -13.8 + k * 1.1, 1, 90)
for k in range(4): put('baie_serveur', -22.8 + k * .7, -15.0, 1, 0)
put('arriere_bar', -9, -11.0, 1, 0); 
for k in range(6): put('tabouret', -12.5 + k * 1.4, -7.9, 1)
for x, y in ((-9, 7), (9.5, 7.2), (-9.2, -7), (9.5, -7.2)): put('plante', x, y, 1)

# ------------------------------------------------------------------ N2 : administration / restaurant
put('bureau', 21.5, 11.5, 2, 180); put('chaise_bureau', 21.5, 12.4, 2, 0); put('chaise', 21.0, 10.3, 2, 180); put('chaise', 22.0, 10.3, 2, 180)
lounge(21.5, 5.2, 2, 0, 'canape_cuir', 'fauteuil_cuir'); put('etagere', 24.5, 12.5, 2, 90); put('plante', 18.8, 14.8, 2)
for x in (27, 30): put('bureau', x, 11.5, 2, 180); put('chaise_bureau', x, 12.4, 2, 0)
put('etagere', 28.5, 3.0, 2, 0); put('armoire', 31.2, 6.5, 2, 90)
put('table_reunion', 27, -5.3, 2, 0)
for k in range(4): x = 25.2 + k * 1.2; put('chaise', x, -6.4, 2, 0); put('chaise', x, -4.2, 2, 180)
put('tv_mur', 27, -8.3, 2, 180); put('plante', 31.3, -2.6, 2)
put('mur_ecrans', 21.75, -8.8, 2, 90); put('console_secu', 20.2, -8.8, 2, 90)
for y in (-10, -7.6): put('chaise_bureau', 19.0, y, 2, 90)
put('baie_serveur', 18.6, -14.8, 2, 0); put('baie_serveur', 19.3, -14.8, 2, 0)
for k in range(3): put('plan_travail', -29.5 + k * 3.1, -15.0, 2, 0)
put('piano_cuisine', -27, -10.5, 2, 0); put('frigo', -31.4, -8.0, 2, 90); put('frigo', -31.4, -9.0, 2, 90); put('plan_travail', -23.0, -9.5, 2, 90)
for x in (-30, -26.5, -23):
    for y in (-3.5, 0, 3.5, 7, 10.5, 14):
        put('table_ronde', x, y, 2); chairs_around(x, y, 2)
put('arriere_bar', -17.2, 1, 2, 90)
for k in range(6): put('tabouret', -20.7, -3.2 + k * 1.5, 2)
for x, y in ((-16.6, 14.8), (-16.6, -5.4), (-9, 7), (9.5, 7.2), (-9.2, -7), (9.5, -7.2)): put('palmier_pot' if x < -16 else 'plante', x, y, 2)

# ------------------------------------------------------------------ N3 : VIP
for x0, (ya, yb) in [(x0, yy) for x0 in (-32, -24) for yy in ((4, 15.5), (-15.5, -4))]:
    cx, cy = x0 + 4, (ya + yb) / 2; out = 1 if ya > 0 else -1
    lounge(cx, cy + out * 1.2, 3, 0 if out > 0 else 180, 'canape_velours', 'fauteuil_cuir')
    put('canape_velours', cx, cy - out * 2.0, 3, 180 if out > 0 else 0); put('palmier_pot', x0 + .8, cy + out * 4.6, 3); put('lampadaire', x0 + 7.2, cy + out * 4.6, 3)
    put('tv_mur', cx, ya + .3 if out > 0 else yb - .3, 3, 0 if out > 0 else 180)
for x in (-30, -26, -22, -18): put('plante', x, 0, 3)
put('bureau', 21.5, 11.5, 3, 180); put('chaise_bureau', 21.5, 12.4, 3, 0); put('chaise', 21.0, 10.3, 3, 180); put('chaise', 22.0, 10.3, 3, 180); put('etagere', 24.5, 9, 3, 90)
put('banque_hotel', 28.5, 9, 3, 0); put('chaise_bureau', 28.5, 10, 3, 0); lounge(28.5, 4.5, 3, 0, 'canape_velours', 'fauteuil_cuir')
put('porte_coffre', 19.6, -8.0, 3); o = PLACED[-1]; o.rotation_euler = (math.radians(90), 0, math.radians(-25)); o.location.z += 1.0
for y in (-14.8,): put('casiers', 20, y, 3, 0)
put('casiers', 18.6, -12, 3, 90)
put('arriere_bar', 30.6, -2.5, 3, 90)
for k in range(5): put('tabouret', 26.3, -5.2 + k * 1.4, 3)
lounge(23.8, -5.5, 3, 90, 'canape_cuir', 'fauteuil_cuir'); lounge(23.8, .2, 3, 90, 'canape_cuir', 'fauteuil_cuir')
for x, y in ((-9, 7), (9.5, 7.2), (-9.2, -7), (9.5, -7.2), (31.2, -8), (31.2, 1.6)): put('palmier_pot', x, y, 3)

# ------------------------------------------------------------------ N4 : hotel & personnel
for rooms, (ya, yb), n in ((RN, (1.5, 15.5), 1), (RS, (-15.5, -1.5), -1)):
    for x0, x1 in rooms:
        cx = (x0 + x1) / 2 + .6; yh = (ya if n > 0 else yb) + n * 5.0      # tete de lit cote couloir, au-dela de la sdb
        put('lit_double', cx, yh + n * 1.1, 4, 180 if n > 0 else 0)
        put('chevet', cx - 1.25, yh + n * .25, 4, 180 if n > 0 else 0); put('chevet', cx + 1.25, yh + n * .25, 4, 180 if n > 0 else 0)
        put('armoire', x1 - .4, yh + n * 2.8, 4, 90 if n > 0 else -90)
        put('fauteuil', x0 + 1.2, yh + n * 7.0, 4, 0 if n > 0 else 180); put('table_bistro', x0 + 2.4, yh + n * 7.3, 4)
        put('tv_mur', cx, yh + n * 4.4, 4, 0 if n > 0 else 180, -.6) if False else None
        put('plante', x1 - .6, yh + n * 8.0, 4)
        ys = (1.5 if n > 0 else -1.5)                                    # salle de bain x0..x0+3, |y| 1.5..4.5
        put('wc', x0 + .5, ys + n * 2.6, 4, 180 if n > 0 else 0); put('lavabo', x0 + 2.65, ys + n * 2.0, 4, -90)
        put('douche', x0 + .55, ys + n * .6 + n * .0, 4) if False else put('douche', x0 + 1.55, ys + n * 2.45, 4)
put('lit_double', 28.5, 13.6, 4, 180); put('chevet', 27.2, 14.6, 4, 180); put('chevet', 29.8, 14.6, 4, 180); put('armoire', 31.4, 8, 4, 90); put('fauteuil', 30.5, 4, 4, 0)
lounge(21.5, 10.5, 4, 180, 'canape_velours', 'fauteuil'); put('table_ronde', 21.5, 4.5, 4); chairs_around(21.5, 4.5, 4); put('palmier_pot', 18.8, 14.8, 4); put('tv_mur', 21.5, 15.2, 4, 180, -.6)
for x0 in (18, 25):
    for k in range(3): put('lits_superposes', x0 + 1.2 + k * 2.2, -5.0, 4)
    put('casiers', x0 + 3.5, -2.0, 4, 180)
put('bureau', 20, -12, 4, 90); put('chaise_bureau', 20.9, -12, 4, -90); put('etagere', 18.4, -14.2, 4, 90)
for x in (-28, -20, -2, 6, 14): put('plante', x, 0, 4)

# ------------------------------------------------------------------ exterieur (rien sur l'emplacement des tables de casino)
put('comptoir_bar', 26, -25.5, 0, 180); put('comptoir_bar', 20.9, -27.4, 0, 90); put('arriere_bar', 26, -29.6, 0, 0)
for k in range(7): put('tabouret', 23 + k * 1.0, -24.3, 0)
for x in (11, 14.5, 36, 39.5, 43):
    for y in (-23, -26.5, -29.5):
        if x < 43 or y > -29: put('table_bistro', x, y, 0); chairs_around(x, y, 0, .7, 3, 90)
for k in range(6): x = -36 + k * 4.5; put('transat', x, -24.5, 0, 0); put('parasol', x + 2.2, -23.4, 0) if k % 2 == 0 else None
for k in range(4):
    for j in range(2): put('transat', 43 + k * 2.5, -10 + j * 4.5 if False else (-8 + j * 16), 0, 90 if j else -90)
for k in range(3): put('parasol', 45 + k * 3.5, 0, 0)
lounge(50, 0, 0, 90, 'canape', 'fauteuil')
deck_pts = outline(118, 66, (8, 6, 4, 6), 10)
for i, (x, y) in enumerate(deck_pts):
    nx, ny = x * .93, y * .9
    if -57 < nx < -37 and abs(ny) < 21: continue                   # emplacement des tables de casino : libre
    put('jardiniere', nx, ny, 0, math.degrees(math.atan2(y, x)) + 90); put('borne_lumineuse', x * .97, y * .95, 0)
print('[mobilier]', len(PLACED), 'objets,', len(LIB), 'modeles')
