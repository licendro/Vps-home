"""Tous les réglages, au même endroit. Un fichier JSON peut en remplacer une partie (voir exemple_reglages.json)."""
import copy
import json

DEFAUT = {
    "graine": 7,
    "images_par_seconde": 24,
    "duree": 44.0,                      # secondes d'animation

    # --- Zone (mètres, repère Blender) -------------------------------------------------
    "zone": {
        "x": [0.0, 480.0],              # x croissant = vers l'aval
        "y": [-160.0, 160.0],
        "maille": 1.5,                  # finesse du calcul d'eau : 1.5 rapide, 1.0 fin, 0.75 très fin
        "objets_terrain": [],           # noms d'objets de TA scène ; vide = vallée de démonstration
        "objets_obstacles": [],         # bâtiments, piles de pont... que l'eau doit contourner
        "objets_masque": [],            # l'eau n'entre jamais sous ces objets (masque « interdit »)
    },

    # --- Crue --------------------------------------------------------------------------
    "crue": {
        "hauteur_lac": 24.0,            # niveau de l'eau derrière le barrage (m) : hauteur de la vague
        "niveau_max_aval": 6.6,         # niveau final (m) dans la zone aval et les canaux
        "niveau_initial": 1.1,          # eau déjà présente dans la rivière et les canaux
        # 1 = vitesse physique ; 0.6 = plus majestueux ; 1.5 = plus brutal.
        # Un nombre, ou une courbe [seconde, vitesse] : ici la montée finale est accélérée.
        "vitesse": [[0, 1.0], [21, 1.0], [30, 2.0], [44, 3.6]],
        "debut_rupture": 5.0,           # seconde où le barrage cède
        "duree_rupture": 2.2,           # temps d'ouverture complète de la brèche
        "largeur_breche": 50.0,
        # courbe d'inondation : [seconde après la rupture, part de la hauteur du lac]
        "courbe": [[0, 1.0], [8, 0.92], [18, 0.68], [28, 0.52], [40, 0.42]],
        "rugosite": 0.032,              # Manning : 0.025 béton, 0.05 végétation dense
    },

    # --- Barrage (vallée de démonstration) ----------------------------------------------
    "barrage": {"x": 40.0, "epaisseur": 9.0, "crete": 27.0, "pied": 1.0},

    # --- Écume et effets -----------------------------------------------------------------
    "ecume": {"duree_vie": 3.2, "intensite": 1.0},
    "vfx": {
        "embruns": 60000,               # gouttes (aperçu) ; 400000 et plus pour le rendu final
        "brume": 2600,                  # bouffées de brouillard d'impact
        "debris": 170,                  # planches, branches, troncs, caisses
        "force_embruns": 1.0,
    },

    # --- Zone fluide 3D locale (facultative) ---------------------------------------------
    "flip": {
        "actif": False,                 # crée le domaine Mantaflow au pied du barrage
        "resolution": 256,              # 128 pour un essai, 256 à 400 pour le final
        "boite": [[44, -48, -1], [128, 48, 24]],
        "images": [5.0, 13.0],          # secondes de début et de fin
    },

    # --- Rendu ---------------------------------------------------------------------------
    "rendu": {
        "largeur": 3840, "hauteur": 1608,   # format 2.39:1
        "echantillons": 256,
        "flou_mouvement": 0.5,          # obturateur : 0.5 = 180 degrés
        "maille_eau": 0.5,              # finesse de la surface affichée (m)
        "sortie": "//rendu/",
    },
}


def fusion(base, ajout):
    for k, v in ajout.items():
        if k not in base:
            raise KeyError(f"réglage inconnu : {k}")
        if isinstance(v, dict) and isinstance(base[k], dict):
            fusion(base[k], v)
        else:
            base[k] = v
    return base


def charger(chemin=None, ajout=None):
    p = copy.deepcopy(DEFAUT)
    if chemin:
        with open(chemin, encoding="utf-8") as f:
            fusion(p, json.load(f))
    return fusion(p, ajout or {})


def nb_images(p):
    return int(round(p["duree"] * p["images_par_seconde"]))
