"""Zone fluide 3D locale (Mantaflow) au pied du barrage, à raccorder à la nappe d'eau.

Seule cette boîte est simulée en 3D. La vitesse d'entrée vient du calcul de la crue, donc les deux se suivent.
Avec l'extension payante FLIP Fluids : garder les mêmes objets (FLIP_*) et leur donner les rôles équivalents.
"""
import bpy
import numpy as np

from . import terrain
from .noeuds import collection, maillage, materiau, objet


def _boite(nom, a, b, coll):
    v = [(x, y, z) for z in (a[2], b[2]) for x, y in ((a[0], a[1]), (b[0], a[1]), (b[0], b[1]), (a[0], b[1]))]
    return objet(nom, maillage(nom, v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]), coll)


def _fluide(ob, type_):
    m = ob.modifiers.new("Fluide", "FLUID")
    m.fluid_type = type_
    return {"DOMAIN": lambda: m.domain_settings, "FLOW": lambda: m.flow_settings, "EFFECTOR": lambda: m.effector_settings}[type_]()


def installer(p, g, R, dossier):
    q, ips, c = p["flip"], p["images_par_seconde"], collection("FLIP")
    a, b = q["boite"]
    f0, f1 = (int(s * ips) + 1 for s in q["images"])
    dom = _boite("FLIP_domaine", a, b, c)
    d = _fluide(dom, "DOMAIN")
    d.domain_type = "LIQUID"
    d.resolution_max = q["resolution"]
    d.cache_directory = dossier
    d.cache_type = "ALL"
    d.cache_frame_start, d.cache_frame_end = f0, f1
    d.use_mesh = True
    d.use_adaptive_timesteps, d.cfl_condition, d.timesteps_max, d.timesteps_min = True, 4.0, 8, 2
    d.use_spray_particles = d.use_foam_particles = d.use_bubble_particles = True
    d.use_collision_border_front = d.use_collision_border_back = d.use_collision_border_left = d.use_collision_border_right = False
    d.use_collision_border_top = False
    # sol fermé, dans l'emprise de la boîte
    n = 60
    X, Y = np.meshgrid(np.linspace(a[0] - 4, b[0] + 4, n), np.linspace(a[1] - 4, b[1] + 4, n))
    Z = terrain.relief(X, Y) if g.demo else g.lire(g.nu, X, Y)
    i = (np.arange(n - 1)[:, None] * n + np.arange(n - 1)[None]).ravel()
    haut = np.column_stack([i, i + 1, i + n + 1, i + n])
    N = n * n
    tour = np.concatenate([np.arange(n - 1), np.arange(n - 1) * n + n - 1, N - 1 - np.arange(n - 1), (N - n) - np.arange(n - 1) * n])
    cote = np.column_stack([tour, np.roll(tour, -1), np.roll(tour, -1) + N, tour + N])[:, ::-1]
    V = np.concatenate([np.column_stack([X.ravel(), Y.ravel(), Z.ravel()]), np.column_stack([X.ravel(), Y.ravel(), 0 * X.ravel() + a[2] - 8])])
    sol = objet("FLIP_sol", maillage("FLIP_sol", V, np.concatenate([haut, haut[:, ::-1] + N, cote])), c)
    _fluide(sol, "EFFECTOR").effector_type = "COLLISION"
    sol.hide_render = True
    # entrée d'eau dans la brèche : épaisseur et vitesse lues dans le calcul
    x = a[0] + 3
    demi = p["crue"]["largeur_breche"] / 2 - 2
    k = min(int((p["crue"]["debut_rupture"] + p["crue"]["duree_rupture"] + 1) * ips), len(R["u"]) - 1)
    y = np.linspace(-demi, demi, 9)
    vit, z = float(np.mean(g.lire(R["u"][k], x, y))), float(np.mean(g.lire(R["surface"][k], x, y)))
    ent = _boite("FLIP_entree", (a[0] + 1, -demi, p["barrage"]["pied"] + .5), (a[0] + 5, demi, max(z, p["barrage"]["pied"] + 4)), c)
    s = _fluide(ent, "FLOW")
    s.flow_type, s.flow_behavior = "LIQUID", "INFLOW"
    s.use_initial_velocity = True
    s.velocity_coord = (max(vit, 6), 0, 0)
    ent.hide_render = True
    ent.hide_viewport = False
    s.use_inflow = False
    ent.keyframe_insert(f'modifiers["Fluide"].flow_settings.use_inflow', frame=f0)
    s.use_inflow = True
    ent.keyframe_insert(f'modifiers["Fluide"].flow_settings.use_inflow', frame=f0 + int(.4 * ips))
    m, t, fin = materiau("MAT_eau_flip")
    pos = t.n("ShaderNodeNewGeometry", sortie="Position")
    mousse = t.plage(t.bruit(pos, .5, 8.0, .65), .42, .62)
    c1 = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (.07, .055, .035, 1), "Roughness": .12, "IOR": 1.333, "Transmission Weight": .25})
    c2 = t.n("ShaderNodeBsdfPrincipled", {"Base Color": (.78, .76, .71, 1), "Roughness": .75})
    t.t.links.new(t.n("ShaderNodeMixShader", {0: mousse, 1: c1, 2: c2}), fin.inputs["Surface"])
    dom.data.materials.append(m)
    return dom


def calculer(dom):
    bpy.context.view_layer.objects.active = dom
    with bpy.context.temp_override(object=dom, active_object=dom, selected_objects=[dom]):
        bpy.ops.fluid.bake_all()
