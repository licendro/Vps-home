"""Construit, cuit les textures, exporte et rend une arme.
   python fabrique.py [--apercu] [--sortie DIR] numéro|nom ..."""
import sys, os, json, math, time, struct, subprocess, importlib, argparse
import numpy as np
import bpy
from mathutils import Matrix, Vector
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import modele as mo
import materiaux as ma
import ydr
import anim


def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.render.threads_mode = 'AUTO'
    return s


def pose(ob, ms):
    ob.data.materials.clear()
    for m in ms:
        ob.data.materials.append(m)
    idx = np.zeros(len(ob.data.polygons), 'i')
    ob.data.attributes['mi'].data.foreach_get('value', idx)
    ob.data.polygons.foreach_set('material_index', idx)


def matieres(ob, noms, geo, k):
    ms = [ma.cree(n, geo, k) for n in noms]
    pose(ob, ms)
    return ms


def uv(ob, marge):
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0, area_weight=0.)
    bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=marge, shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')


def cuire(ob, mats, img, passe, spp, ty='EMIT'):
    s = bpy.context.scene
    s.cycles.samples = spp
    s.cycles.use_denoising = False
    s.render.bake.margin = max(4, img.size[0] // 256)
    s.render.bake.margin_type = 'EXTEND'
    for m in mats:
        ma.sortie(m, passe)
        t = m.node_tree
        n = t.nodes.get('CIBLE') or t.nodes.new('ShaderNodeTexImage')
        n.name = 'CIBLE'
        n.image = img
        for q in t.nodes:
            q.select = False
        n.select = True
        t.nodes.active = n
    bpy.ops.object.bake(type=ty)


def pixels(img):
    a = np.empty(len(img.pixels), 'f')
    img.pixels.foreach_get(a)
    return a.reshape(img.size[1], img.size[0], 4)[::-1]


def image(nom, t, noncol=True, flot=False):
    i = bpy.data.images.new(nom, t, t, float_buffer=flot)
    i.colorspace_settings.name = 'Non-Color' if noncol else 'sRGB'
    return i


def studio(obs, res=(1600, 900), spp=64, vue=(.6, -1, .34), k=None, fond=(.016, .018, .023), cadre=1.):
    """Éclairage studio à trois boîtes à lumière + cadrage automatique."""
    s = bpy.context.scene
    pts = []
    for o in obs:
        n = len(o.data.vertices)
        a = np.empty(n * 3, 'f')
        o.data.vertices.foreach_get('co', a)
        pts.append(a.reshape(-1, 3) @ np.array(o.matrix_world.to_3x3()).T + np.array(o.matrix_world.translation))
    P = np.concatenate(pts)
    lo, hi = P.min(0), P.max(0)
    D = float(np.linalg.norm(hi - lo))
    d = -Vector(vue).normalized()
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    s.collection.objects.link(cam)
    cam.data.lens = 70
    cam.data.clip_end = 1000
    cam.data.clip_start = D * .01
    q = d.to_track_quat('-Z', 'Y')
    Rm = np.array(q.to_matrix())
    # cadrage exact : on cherche la distance qui contient tous les points
    c = (lo + hi) / 2
    for _ in range(12):
        L = (P - c) @ Rm
        tx = 18 / 70
        ty = tx * res[1] / res[0]
        dist = max((np.abs(L[:, 0]) / tx + L[:, 2]).max(), (np.abs(L[:, 1]) / ty + L[:, 2]).max()) * 1.09 / cadre
        pr = L[:, :2] / (dist - L[:, 2])[:, None]
        dec = (pr.max(0) + pr.min(0)) / 2 * dist
        c = c + Rm[:, 0] * dec[0] + Rm[:, 1] * dec[1]
    cam.location = Vector(c) - d * dist
    cam.rotation_mode = 'QUATERNION'
    cam.rotation_quaternion = q
    s.camera = cam
    droite, haut = Vector(Rm[:, 0]), Vector((0, 0, 1))
    av = -d

    def lum(dirn, taille, w, coul):
        l = bpy.data.lights.new('l', 'AREA')
        l.shape = 'RECTANGLE'
        l.size, l.size_y = taille[0] * D, taille[1] * D
        l.energy = w * D * D
        l.color = coul
        o = bpy.data.objects.new('l', l)
        o.location = Vector(c) + dirn.normalized() * D * 1.6
        o.rotation_euler = (-dirn).to_track_quat('-Z', 'Y').to_euler()
        s.collection.objects.link(o)
        o.visible_camera = False
    lum(av * .8 - droite * 1. + haut * 1.2, (1.3, .7), 42, (1, .95, .88))
    lum(av * .5 + droite * 1.4 + haut * .35, (.45, 1.4), 20, (.78, .88, 1))
    lum(-av * 1. + droite * .5 + haut * 1.0, (1.6, .35), 55, (.72, .85, 1))
    lum(-av * .9 - droite * 1.2 + haut * .2, (.3, 1.2), 26, (1, .72, .5))
    lum(-haut + av * .4, (1.4, .6), 5, (1, 1, 1))
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    t = w.node_tree
    t.nodes.clear()
    N = ma.Noeuds(w)
    tc = N.n('ShaderNodeTexCoord')
    lp = N.n('ShaderNodeLightPath')
    # reflets : dégradé ; caméra : fond sombre avec halo
    z = N.sep(tc.outputs['Generated'])[2]
    env = N.mix(N.pas(z, -.3, .8), (.09, .09, .1, 1), (.42, .46, .52, 1))
    x = N.sep(tc.outputs['Window'])
    r = N.m('SQRT', N.m('ADD', N.m('POWER', N.m('SUBTRACT', x[0], .5), 2), N.m('POWER', N.m('SUBTRACT', x[1], .47), 2)))
    halo = N.mix(N.pas(r, 0, .72), (fond[0] * 5, fond[1] * 5, fond[2] * 5, 1), (fond[0] * .35, fond[1] * .35, fond[2] * .35, 1))
    bg = N.n('ShaderNodeBackground')
    N.l(N.mix(lp.outputs['Is Camera Ray'], env, halo), bg.inputs[0])
    o = N.n('ShaderNodeOutputWorld')
    N.l(bg.outputs[0], o.inputs[0])
    s.render.resolution_x, s.render.resolution_y = res
    s.cycles.samples = spp
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = .03
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 6
    s.cycles.transparent_max_bounces = 16
    s.view_settings.view_transform = 'Khronos PBR Neutral'
    s.view_settings.exposure = .45


def rend(chemin):
    s = bpy.context.scene
    s.render.image_settings.file_format = 'JPEG' if chemin.endswith('jpg') else 'PNG'
    s.render.image_settings.quality = 90
    s.render.filepath = chemin
    bpy.ops.render.render(write_still=True)


def fini(noms, imgs):
    """Matériaux légers lisant les textures cuites (rendu final, .blend et LOD)."""
    out = []
    for n in noms:
        d = ma.MATS[n]
        m = bpy.data.materials.new('jeu_' + n)
        m.use_nodes = True
        N = ma.Noeuds(m)
        p = N.n('ShaderNodeBsdfPrincipled')
        i = N.n('ShaderNodeTexImage', image=imgs['c'])
        N.l(i.outputs[0], p.inputs['Base Color'])
        o = N.n('ShaderNodeTexImage', image=imgs['o'])
        x = N.n('ShaderNodeSeparateColor')
        N.l(o.outputs[0], x.inputs[0])
        N.l(x.outputs[1], p.inputs['Roughness'])
        N.l(x.outputs[2], p.inputs['Metallic'])
        q = N.n('ShaderNodeTexImage', image=imgs['n'])
        nm = N.n('ShaderNodeNormalMap')
        N.l(q.outputs[0], nm.inputs['Color'])
        N.l(nm.outputs[0], p.inputs['Normal'])
        if d['alpha'] < 1:
            p.inputs['Alpha'].default_value = d['alpha']
        if d['emis']:
            N.l(i.outputs[0], p.inputs['Emission Color'])
            if d['tex'] == 'lave':
                v = N.n('ShaderNodeRGBToBW')
                N.l(i.outputs[0], v.inputs[0])
                N.l(N.m('MULTIPLY', N.pas(v.outputs[0], .02, .3), d['emis']), p.inputs['Emission Strength'])
            else:
                p.inputs['Emission Strength'].default_value = d['emis']
        s = N.n('ShaderNodeOutputMaterial')
        N.l(p.outputs[0], s.inputs[0])
        out.append(m)
    return out


def fabrique(a, sortie, apercu=False, images=0):
    t0 = time.time()
    s = scene()
    W = mo.nouvelle(a['nom'])
    a['f']()
    ob = mo.construit(a.get('angle', 38))
    k = a.get('k', 1.)
    tris = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    dim = [round(x, 2) for x in ob.dimensions]
    print(f"{a['nom']}: {tris} tris, {len(W.mats)} matières, dim {dim}, os {len(W.os)}", flush=True)
    vue = a.get('vue', (.6, -1, .34))
    if apercu:
        matieres(ob, W.mats, None, k)
        studio([ob], (960, 540), 14, vue)
        if images:  # contrôle visuel du tir
            anim.armature(W, [ob])
            sc = bpy.context.scene
            sc.render.resolution_x, sc.render.resolution_y, sc.cycles.samples = 480, 270, 8
            os.makedirs(f'{sortie}/anim/{a["nom"]}', exist_ok=True)
            for i in range(images):
                sc.frame_set(1 + round((sc.frame_end - 1) * i / images))
                rend(f'{sortie}/anim/{a["nom"]}/{i:03d}.png')
            return
        rend(f'{sortie}/{a["nom"]}.png')
        print(f'  {time.time() - t0:.0f}s', flush=True)
        return
    T = a.get('tex', 2048)
    uv(ob, .0012 if T >= 2048 else .003)
    geo = image('geo', T // 2, flot=True)
    ms = matieres(ob, W.mats, None, k)
    cuire(ob, ms, geo, 'GEO', 14)
    # léger débruitage des masques
    from scipy.ndimage import median_filter
    g = pixels(geo).copy()
    for i in (0, 1):
        g[..., i] = median_filter(g[..., i], 3)
    geo.pixels.foreach_set(g[::-1].astype('f').ravel())
    geo.update()
    ms = matieres(ob, W.mats, geo, k)
    im = dict(c=image(a['nom'] + '_d', T, False), o=image(a['nom'] + '_orm', T // 2), n=image(a['nom'] + '_n', T // 2))
    cuire(ob, ms, im['c'], 'COULEUR', 6)
    cuire(ob, ms, im['o'], 'ORM', 5)
    cuire(ob, ms, im['n'], 'FINAL', 10, 'NORMAL')
    t1 = time.time()
    pose(ob, fini(W.mats, im))
    # LOD
    lods = [ob]
    for r in (.42, .13):
        o = ob.copy()
        o.data = ob.data.copy()
        s.collection.objects.link(o)
        m = o.modifiers.new('d', 'DECIMATE')
        m.ratio = r
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        me.name = f"{a['nom']}_lod{len(lods)}"
        o.modifiers.clear()
        o.data = me
        o.name = me.name
        o.hide_render = True
        o.hide_set(True)
        lods.append(o)
    info = ydr.exporte(a, W, lods, {q: pixels(i) for q, i in im.items()}, sortie)
    if W.clips:
        anim.exporte(a['nom'], W, sortie)
    info.update(clips={c: round(d['duree'], 2) for c, d in W.clips.items()}, tris=tris, dim=dim)
    # textures en JPEG empaquetées dans le .blend
    for q, i in im.items():
        i.file_format = 'JPEG'
        p = f"{sortie}/tmp/{i.name}.jpg"
        i.filepath_raw = p
        i.save(quality=93)
        i.source = 'FILE'
        i.pack()
    os.makedirs(f'{sortie}/blend', exist_ok=True)
    studio([ob], (1600, 900), 48, vue)
    rend(f'{sortie}/rendus/{a["nom"]}.jpg')
    for i in list(bpy.data.images):
        if i.users == 0 or i.name == 'geo':
            bpy.data.images.remove(i)
    bpy.data.orphans_purge(do_recursive=True)
    anim.armature(W, lods)
    bpy.ops.wm.save_as_mainfile(filepath=f'{sortie}/blend/{a["nom"]}.blend', compress=True)
    json.dump(info, open(f'{sortie}/tmp/{a["nom"]}.json', 'w'))
    print(f'  cuisson {t1 - t0:.0f}s, total {time.time() - t0:.0f}s', flush=True)


def catalogue():
    from armes import LISTE
    return LISTE


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('quoi', nargs='*')
    p.add_argument('--apercu', action='store_true')
    p.add_argument('--images', type=int, default=0, help='avec --apercu : images du clip de tir')
    p.add_argument('--sortie', default='/tmp/rw')
    o = p.parse_args()
    for d in ('', '/tmp', '/rendus'):
        os.makedirs(o.sortie + d, exist_ok=True)
    L = catalogue()
    ch = [a for a in L if not o.quoi or str(a['num']) in o.quoi or a['nom'] in o.quoi]
    import traceback
    for a in ch:
        try:
            fabrique(a, o.sortie, o.apercu, o.images)
        except Exception:
            print('ECHEC', a['nom'])
            traceback.print_exc()
