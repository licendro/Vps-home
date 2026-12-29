"""Aperçu hors du jeu : remonte les modèles de la vague dans Blender, dans un faux canal en béton."""
import math
import os
import pickle

import bpy
import numpy as np
from mathutils import Vector


def materiau(nom, dossier):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    t = m.node_tree
    b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    i = t.nodes.new("ShaderNodeTexImage")
    i.image = bpy.data.images.load(os.path.join(dossier, nom + ".png"), check_existing=True)
    t.links.new(i.outputs[0], b.inputs["Base Color"])
    if nom == "vague_embrun":
        t.links.new(i.outputs[1], b.inputs["Alpha"])
        b.inputs["Roughness"].default_value = 1
    else:
        for f, e in (("vague_n", None), ("vague_s", "Roughness")):
            q = t.nodes.new("ShaderNodeTexImage")
            q.image = bpy.data.images.load(os.path.join(dossier, f + ".png"), check_existing=True)
            q.image.colorspace_settings.name = "Non-Color"
            if e:
                inv = t.nodes.new("ShaderNodeMapRange")
                inv.inputs[3].default_value, inv.inputs[4].default_value = .8, .12
                t.links.new(q.outputs[0], inv.inputs[0])
                t.links.new(inv.outputs[0], b.inputs[e])
            else:
                n = t.nodes.new("ShaderNodeNormalMap")
                n.inputs[0].default_value = .35 if nom == "vague_paroi" else 1.0
                t.links.new(q.outputs[0], n.inputs[1])
                t.links.new(n.outputs[0], b.inputs["Normal"])
    return m


def modele(nom, G, mats):
    P = np.concatenate([g[1] for g in G])
    U = np.concatenate([g[3] for g in G])
    d = np.cumsum([0] + [len(g[1]) for g in G])
    I = np.concatenate([g[5] + d[k] for k, g in enumerate(G)])
    if G[-1][0] == "vague_embrun":                      # les voiles sont double face dans le jeu : une seule suffit ici
        n = len(I) - len(G[-1][5])
        e = I[n:]
        I = np.concatenate([I[:n], e[(np.arange(len(e)) % 4) < 2]])
    mi = np.concatenate([np.full(len(g[5]), k) for k, g in enumerate(G)])[:len(I)]
    me = bpy.data.meshes.new(nom)
    me.vertices.add(len(P))
    me.vertices.foreach_set("co", P.astype(np.float32).ravel())
    me.loops.add(I.size)
    me.loops.foreach_set("vertex_index", I.ravel().astype(np.int32))
    me.polygons.add(len(I))
    me.polygons.foreach_set("loop_start", np.arange(0, I.size, 3, dtype=np.int32))
    me.polygons.foreach_set("material_index", mi.astype(np.int32))
    me.polygons.foreach_set("use_smooth", np.ones(len(I), bool))
    me.uv_layers.new(name="UV").data.foreach_set("uv", (U * [1, -1] + [0, 1])[I.ravel()].astype(np.float32).ravel())
    for g in G:
        me.materials.append(mats[g[0]])
    me.update(calc_edges=True)
    return me


def simple(nom, c, r=.85):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    t = m.node_tree
    b = next(n for n in t.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Roughness"].default_value = r
    no = t.nodes.new("ShaderNodeTexNoise")
    no.inputs["Scale"].default_value = .35
    no.inputs["Detail"].default_value = 9
    ge = t.nodes.new("ShaderNodeNewGeometry")
    t.links.new(ge.outputs["Position"], no.inputs["Vector"])
    x = t.nodes.new("ShaderNodeMapRange")
    x.inputs[3].default_value, x.inputs[4].default_value = .55, 1.3
    t.links.new(no.outputs[0], x.inputs[0])
    v = t.nodes.new("ShaderNodeVectorMath")
    v.operation = "SCALE"
    v.inputs[0].default_value = c
    t.links.new(x.outputs[0], v.inputs["Scale"])
    t.links.new(v.outputs[0], b.inputs["Base Color"])
    return m


def ajouter(nom, me, lieu=(0, 0, 0)):
    o = bpy.data.objects.new(nom, me)
    o.location = lieu
    bpy.context.scene.collection.objects.link(o)
    return o


def boite(nom, a, b, m):
    v = [(x, y, z) for z in (a[2], b[2]) for x, y in ((a[0], a[1]), (b[0], a[1]), (b[0], b[1]), (a[0], b[1]))]
    me = bpy.data.meshes.new(nom)
    me.from_pydata(v, [], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    me.materials.append(m)
    return ajouter(nom, me)


def canal(y0=-700, y1=700, fond=20.0, haut=13.0, talus=16.0, pente=0.0):
    be, gr, bat = simple("beton", (.36, .345, .315)), simple("terre", (.21, .19, .12)), simple("mur", (.30, .26, .22))
    X = [-400, -fond - talus - 6, -fond - talus, -fond, fond, fond + talus, fond + talus + 6, 400]
    Z = [haut, haut, haut, 0, 0, haut, haut, haut]
    me = bpy.data.meshes.new("canal")
    me.from_pydata([(x, y, z + pente * y) for y in (y0, y1) for x, z in zip(X, Z)], [], [(i, i + 1, i + 9, i + 8) for i in range(7)])
    me.materials.append(be)
    me.materials.append(gr)
    for i, p in enumerate(me.polygons):
        p.material_index = 1 if i in (0, 6) else 0
    ajouter("canal", me)
    r = np.random.default_rng(3)
    for k in range(70):
        s = r.choice([-1, 1])
        x, y, w, h = s * (fond + talus + r.uniform(46, 150)), r.uniform(y0, y1), r.uniform(7, 16), r.uniform(6, 26)
        boite(f"bat{k}", (x - w, y - w, haut), (x + w, y + w * 1.2, haut + h), bat)
    for y in (-60, 190):                                 # ponts
        boite(f"pont{y}", (-60, y - 6, haut + .2), (60, y + 6, haut + 1.6), be)
        for x in (-11, 11):
            boite(f"pile{y}{x}", (x - 1, y - 5, 0), (x + 1, y + 5, haut + .3), be)


def lumiere(largeur=960, hauteur=402, ech=24, fils=4):
    sc = bpy.context.scene
    w = bpy.data.worlds.new("ciel")
    sc.world = w
    w.use_nodes = True
    t = w.node_tree
    b = next(n for n in t.nodes if n.type == "BACKGROUND")
    s = t.nodes.new("ShaderNodeTexSky")
    try:
        s.sky_type = "NISHITA"
    except TypeError:
        s.sky_type = "MULTIPLE_SCATTERING"
    s.sun_disc = False
    s.sun_elevation, s.sun_rotation = math.radians(38), math.radians(215)
    t.links.new(s.outputs[0], b.inputs[0])
    b.inputs[1].default_value = .22
    l = bpy.data.lights.new("soleil", "SUN")
    l.energy, l.angle, l.color = 4.2, .01, (1, .93, .82)
    o = bpy.data.objects.new("soleil", l)
    o.rotation_euler = (math.radians(50), 0, math.radians(140))
    sc.collection.objects.link(o)
    sc.render.engine = "CYCLES"
    sc.cycles.samples, sc.cycles.use_denoising, sc.cycles.max_bounces, sc.cycles.transparent_max_bounces = ech, True, 3, 16
    sc.render.resolution_x, sc.render.resolution_y = largeur, hauteur
    sc.render.threads_mode, sc.render.threads = "FIXED", fils
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    c = bpy.data.cameras.new("cam")
    c.clip_end = 3000
    co = bpy.data.objects.new("cam", c)
    sc.collection.objects.link(co)
    sc.camera = co
    return co


def viser(co, p, v, fov):
    """fov vertical en degrés, comme dans GTA."""
    co.location = p
    co.rotation_euler = (Vector(v) - Vector(p)).to_track_quat("-Z", "Y").to_euler()
    r = bpy.context.scene.render
    co.data.sensor_fit = "VERTICAL"
    co.data.angle = math.radians(fov)


def charger(dossier):
    M = pickle.load(open(os.path.join(dossier, "modeles.pkl"), "rb"))
    mats = {n: materiau(n, os.path.join(dossier, "jdev_vague")) for n in [f"vague_ecume{k}" for k in range(5)] + ["vague_paroi", "vague_embrun"]}
    return M, mats
