"""Chaîne complète montée et animée. scene.py <dossier art> <fichier .blend> [jeu]
   LIGNE est la même disposition que config.lua : (modèle, longueur)."""
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, modeles as M
from mathutils import Vector
art, sortie, jeu = sys.argv[1], sys.argv[2], (sys.argv[3:] or ['coffre'])[0]
H, PAS, N, F = M.H, M.PAS, 3, 100                 # N feuilles avancées en F images : boucle parfaite
bpy.ops.wm.read_factory_settings(use_empty=True)
mod, sc = M.tout(art), bpy.context.scene
bib = bpy.data.collections.new('Modeles'); sc.collection.children.link(bib)
for i, o in enumerate(mod.values()): bib.objects.link(o); o.location = (4 + (i % 8) * 2, (i // 8) * 3.5, 0); o['origine'] = True
bib.hide_render = True; bpy.context.view_layer.layer_collection.children['Modeles'].hide_viewport = True
col = bpy.data.collections.new('Imprimerie'); sc.collection.children.link(col)
def pose(n, x=0, y=0, z=0):
    o = bpy.data.objects.new(n + '.ligne', mod[n].data); col.objects.link(o); o.location = (x, y, z); return o
TAPIS, y, d = 2, 0, {}
seq = [('derouleur', 2.3), ('presse', 3.2), ('sechoir', 1.8), ('pelliculeuse', 1.8), ('massicot', 1.5), ('sortie', 2.0)]
for i, (n, l) in enumerate(seq):
    if i:
        for _ in range(TAPIS): pose('orl_tapis', 0, y); y += 1
    d[n] = y; pose('orl_' + n, 0, y); y += l
total = y
def lineaire(o):
    for l in o.animation_data.action.layers:
        for s in l.strips:
            for b in s.channelbags:
                for c in b.fcurves:
                    for k in c.keyframe_points: k.interpolation = 'CONSTANT' if 'hide' in c.data_path else 'LINEAR'
def tourne(o, r):                                 # tours entiers : la boucle reste parfaite
    t = max(1, round(N * PAS / (2 * math.pi * abs(r))))
    o.rotation_euler.x = 0; o.keyframe_insert('rotation_euler', frame=1); o.rotation_euler.x = -2 * math.pi * t * (1 if r > 0 else -1); o.keyframe_insert('rotation_euler', frame=F + 1); lineaire(o)
tourne(pose('orl_bobine1', 0, d['derouleur'] + .64, .72), M.RAYONS[0]); pose('orl_nappe1', 0, d['derouleur'])
for i in range(3): pose('orl_bobine1', -1.25, d['derouleur'] + .4 + i * 1, .46)
for i, c in enumerate(('cyan', 'magenta', 'jaune', 'noir')):
    tourne(pose('orl_cyl_' + c, 0, d['presse'] + .92 + i * .5, 1.06), -.1); tourne(pose('orl_cyl_acier', 0, d['presse'] + .92 + i * .5, 1.215), .055)
tourne(pose('orl_cyl_argent', 0, d['pelliculeuse'] + .67, 1.06), -.1); tourne(pose('orl_cyl_acier', 0, d['pelliculeuse'] + .67, 1.215), .055)
def coups(o, haut, bas, n, dec=0):
    for k in range(n):
        for f, z in ((0, haut), (.12, bas), (.3, haut)): o.location.z = z; o.keyframe_insert('location', frame=1 + F * ((k + f + dec) / n))
    o.location.z = haut; o.keyframe_insert('location', frame=F + 1)
coups(pose('orl_lame', 0, d['massicot'] + .64), H + .3, H + .004, N); coups(pose('orl_tampon', 0, d['massicot'] + 1.12), H + .12, H + .012, N * 4)
debut, fin = d['derouleur'] + 1.7, d['sortie'] + .6
def etape(y):
    if y < d['presse'] + 2.92: return 'orl_f_blanc'
    if y < d['pelliculeuse'] + 1.49: return f'orl_f_{jeu}_a'
    return f'orl_f_{jeu}_b' if y < d['massicot'] + .89 else f'orl_f_{jeu}_c'
for k in range(-N, int((fin - debut) / PAS) + 2):
    par = {}
    for f in range(F + 1):
        y = debut + (k + N * f / F) * PAS
        if debut <= y <= fin: par.setdefault(etape(y), []).append(f)
    for m, fs in par.items():
        o = pose(m)
        for f in (0, F): o.location = (0, debut + (k + N * f / F) * PAS, H); o.keyframe_insert('location', frame=f + 1)
        if len(fs) <= F:
            for f, v in ((-1, 1), (fs[0], 0), (fs[-1] + 1, 1)):
                o.hide_render = o.hide_viewport = bool(v); o.keyframe_insert('hide_render', frame=f + 1); o.keyframe_insert('hide_viewport', frame=f + 1)
        lineaire(o)
for i in range(7): pose('orl_c_' + jeu, (i % 3 - 1) * .26, d['sortie'] + 1.2 + (i // 3 % 2) * .2, .86 + (i // 6) * .052)
pose('orl_pupitre', 2.0, d['sechoir'] + .9).rotation_euler.z = math.radians(90)
pose('orl_lecteur', 2.2, d['sortie'] - .6).rotation_euler.z = math.radians(90)
# décor et lumière
def plan(n, pts, c, r):
    me = bpy.data.meshes.new(n); me.from_pydata(pts, [], [(0, 1, 2, 3)]); o = bpy.data.objects.new(n, me); sc.collection.objects.link(o)
    m = bpy.data.materials.new(n); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (*c, 1); p.inputs['Roughness'].default_value = r; me.materials.append(m)
plan('Sol', [(-9, -6, 0), (14, -6, 0), (14, total + 8, 0), (-9, total + 8, 0)], (.34, .33, .37), .35)
plan('Mur', [(-3, -6, 0), (-3, total + 8, 0), (-3, total + 8, 6), (-3, -6, 6)], (.62, .58, .7), .8)
for i in range(5):
    l = bpy.data.lights.new(f'Neon{i}', 'AREA'); l.energy, l.size, l.shape, l.size_y = 230, 3.4, 'RECTANGLE', .5
    o = bpy.data.objects.new(f'Neon{i}', l); sc.collection.objects.link(o); o.location = (1.4, 1 + i * (total - 2) / 4, 4.2); o.rotation_euler.y = math.radians(12)
w = bpy.data.worlds.new('M'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.7, .72, .85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .35
def cam(n, pos, vise, f):
    c = bpy.data.cameras.new(n); c.lens = f; o = bpy.data.objects.new(n, c); sc.collection.objects.link(o); o.location = pos
    o.rotation_euler = (Vector(vise) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); return o
C = {'ensemble': cam('Ensemble', (8.5, -4.5, 5.2), (-.2, total * .3, .5), 26),
     'depart': cam('Depart', (2.7, -1.0, 2.1), (0, 2.4, .85), 26), 'presse': cam('Presse', (2.5, d['presse'] + .3, 2.15), (0, d['presse'] + 2.2, 1.0), 26),
     'coupe': cam('Coupe', (1.7, d['massicot'] + 2.4, 1.9), (0, d['massicot'] + 1.0, .98), 28), 'fin': cam('Fin', (2.4, total + 1.4, 2.1), (0, d['sortie'] + .9, .9), 30),
     'postes': cam('Postes', (4.9, d['sechoir'] + .9, 1.75), (2.0, d['sechoir'] + .9, 1.25), 38), 'lecteur': cam('Lecteur', (4.1, d['sortie'] - 1.2, 1.9), (2.2, d['sortie'] - .6, 1.15), 34)}
sc.camera = C['ensemble']; sc.frame_start, sc.frame_end = 1, F; sc.render.fps = 24
sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.view_settings.view_transform = 'AgX'
sc.render.resolution_x, sc.render.resolution_y = 1280, 720
if __name__ == '__main__':
    bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=sortie, compress=True); print('longueur', total, d)
