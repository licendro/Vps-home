"""Construit toute la séquence d'inondation et enregistre un fichier .blend prêt à rendre.

Dans un terminal :
    blender -b -P construire_scene.py -- --dossier D:/crue --qualite final
    blender -b -P construire_scene.py -- --reglages mes_reglages.json --dossier D:/crue
Dans Blender : onglet Scripting, ouvrir ce fichier, lancer. Le résultat va dans le dossier « sortie » à côté.
"""
import argparse
import hashlib
import json
import os
import sys
import time

import bpy
import numpy as np


def _ici():
    """Dossier de ce fichier, en ligne de commande comme depuis l'éditeur de texte de Blender."""
    choix = [os.path.dirname(os.path.abspath(__file__))] if "__file__" in globals() else []
    choix += [os.path.dirname(bpy.path.abspath(t.filepath)) for t in bpy.data.texts if t.filepath]
    for d in choix:
        if os.path.isdir(os.path.join(d, "crue_barrage")):
            return d
    raise SystemExit("Garde construire_scene.py à côté du dossier crue_barrage.")


ICI = _ici()
sys.path.insert(0, ICI)

from crue_barrage import camera, cartes, crue, decor, eau, flip, noeuds, parametres, rendu, terrain, vfx


def calcul(p, g, nb, dossier):
    """Calcule la crue, ou relit le résultat si les réglages de l'eau n'ont pas changé."""
    code = "".join(open(os.path.join(ICI, "crue_barrage", f + ".py"), encoding="utf-8").read() for f in ("crue", "terrain", "cartes"))
    cle = hashlib.md5((json.dumps([p[k] for k in ("zone", "crue", "barrage", "ecume", "duree", "images_par_seconde", "graine")]) + code
                       + ("" if g.demo else hashlib.md5(g.sol.tobytes()).hexdigest())).encode()).hexdigest()
    ch = os.path.join(dossier, "calcul.npz")
    if os.path.exists(ch):
        with np.load(ch) as d:
            if str(d["cle"]) == cle:
                print("  calcul déjà fait, relu")
                return {k: d[k].astype(np.float32) for k in d.files if k != "cle"}
    R = crue.calculer(p, g, nb)
    cartes.lisser_chocs(p, g, R)
    if g.demo:
        y = float(terrain.axe_riviere(terrain.PONT_X))
        cartes.tourbillons(p, g, R, [(terrain.PONT_X, y + d, 1.6) for d in terrain.PILES_Y])
    cartes.ecrire(p, g, R, dossier)
    n = cartes.niveaux_jeu(p, g, R, os.path.join(dossier, "niveaux_jeu.json"))
    print(f"  {n} zones écrites dans niveaux_jeu.json")
    np.savez(ch, cle=cle, **{k: v.astype(np.float16) if k in ("u", "v", "ecume", "front") else v for k, v in R.items()})
    return R


def construire(p, dossier, qualite="final", couches=True):
    t0 = time.time()
    dossier = os.path.abspath(dossier)
    cart = os.path.join(dossier, "cartes")
    os.makedirs(cart, exist_ok=True)
    demo = not p["zone"]["objets_terrain"]
    if demo:
        bpy.ops.wm.read_factory_settings(use_empty=True)
    sc, nb = bpy.context.scene, parametres.nb_images(p)
    sc.render.fps = p["images_par_seconde"]
    print("1/6 relief")
    g = terrain.preparer(p)
    print("2/6 calcul de la crue")
    R = calcul(p, g, nb, cart)
    print("3/6 surface d'eau")
    c = noeuds.collection("EAU")
    nappe = eau.nappe(p, cart, nb, c)
    print("4/6 décor")
    if demo:
        n, a = decor.construire(p, g, R, cart)
        decor.lac(p, c, bpy.data.materials["MAT_eau_crue"])
        print(f"  {n} blocs de barrage, {a} arbres")
    print("5/6 caméras et effets")
    repere, infos = camera.installer(p, g, R)
    if demo:
        vfx.rupture(p, g, noeuds.collection("VFX"), repere)
        print(f"  {decor.degager(p, camera.plans(p, g, R), R)} arbres retirés du champ")
    n = vfx.construire(p, g, R, repere)
    print(f"  {n} débris, {len(infos)} plans")
    if p["flip"]["actif"]:
        flip.installer(p, g, R, os.path.join(dossier, "flip"))
    print("6/6 lumière et rendu")
    rendu.lumiere(sc)
    rendu.reglages(p, nb, qualite, couches)
    with open(os.path.join(dossier, "plans.json"), "w", encoding="utf-8") as f:
        json.dump(infos, f, indent=1, ensure_ascii=False)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(dossier, "crue_barrage.blend"), relative_remap=True)
    print(f"terminé en {time.time() - t0:.0f} s : {dossier}/crue_barrage.blend")
    return g, R, infos


if __name__ == "__main__":
    q = argparse.ArgumentParser()
    q.add_argument("--reglages", help="fichier JSON qui remplace une partie des réglages")
    q.add_argument("--dossier", default=os.path.join(ICI, "sortie"))
    q.add_argument("--qualite", choices=("apercu", "moyen", "final"), default="final")
    q.add_argument("--sans-couches", action="store_true", help="un seul calque de rendu, deux fois plus rapide")
    a = q.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    construire(parametres.charger(a.reglages), a.dossier, a.qualite, not a.sans_couches)
