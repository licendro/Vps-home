"""Rend la cinématique enregistrée par banc.py, avec les vrais modèles, dans Blender (hors du jeu).

    python filmer.py modeles/ film.json images/ part/parts [images par seconde] [t0,t1,...]
Les particules de GTA et l'éclairage du jeu ne sont pas simulés.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import scene as S

src, film, out, part = sys.argv[1:5]
ips = float(sys.argv[5]) if len(sys.argv) > 5 else 12
k, n = map(int, part.split("/"))
F = [f for f in json.load(open(film)) if f["cam"] and "p" in f["cam"]]
t0 = F[0]["t"]
if len(sys.argv) > 6:
    choix = [min(F, key=lambda f: abs(f["t"] - float(t))) for t in sys.argv[6].split(",")]
else:
    choix, j = [], 0
    for i in range(int((F[-1]["t"] - t0) * ips)):
        while F[j]["t"] < t0 + i / ips:
            j += 1
        choix.append(F[j])
bpy.ops.wm.read_factory_settings(use_empty=True)
M, mats = S.charger(src)
co = S.lumiere(640, 280, 10, 1 if n > 2 else 2)         # la partie visible entre les bandes noires d'un écran 640 x 360
S.canal(pente=.004)
for o in list(bpy.data.objects):
    if o.type == "MESH":
        o.location.z += 30
bois = S.simple("debris", (.16, .10, .06))
me_ = {}


def mesh(nom):
    if nom not in me_:
        if nom in M:
            me_[nom] = S.modele(nom, M[nom], mats)
        else:
            d = (2.2, .9, .6) if "carwreck" in nom else (1.9, .3, .3) if "log" in nom else (.6, .6, .5)
            o = S.boite(nom, [-q for q in d], d, bois)
            me_[nom] = o.data
            bpy.data.objects.remove(o)
    return me_[nom]


pool = []
os.makedirs(out, exist_ok=True)
sc = bpy.context.scene
for i, f in enumerate(choix):
    ch = os.path.join(out, f"v_{i:04d}.png")
    if i * n // len(choix) != k or os.path.exists(ch):
        continue
    for o in pool:
        bpy.data.objects.remove(o)
    pool = []
    for nom, p, r in f["vis"]:
        if nom == "prop_rub_tyre_01" and p[2] < 25:
            continue
        o = S.ajouter(nom, mesh(nom), p)
        o.rotation_mode = "YXZ"
        o.rotation_euler = [math.radians(a) for a in r]
        pool.append(o)
    c = f["cam"]
    S.viser(co, c["p"], c["v"], math.degrees(2 * math.atan(.78 * math.tan(math.radians(c["f"]) / 2))))
    sc.render.filepath = ch
    bpy.ops.render.render(write_still=True)
    print("IMAGE", i, round(f["t"], 2), flush=True)
