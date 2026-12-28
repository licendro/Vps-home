"""Surface de l'eau : une grille déformée par les cartes (Geometry Nodes) et son shader."""
import os

import bpy

from .noeuds import groupe_geo, materiau, objet


def sequence(chemin1, nb):
    im = bpy.data.images.load(chemin1, check_existing=True)
    im.source = "SEQUENCE"
    im.colorspace_settings.name = "Non-Color"
    return im


def nappe(p, dossier, nb, coll):
    """Grille haute définition placée image par image d'après les cartes."""
    z = p["zone"]
    lx, ly = z["x"][1] - z["x"][0], z["y"][1] - z["y"][0]
    pas = p["rendu"]["maille_eau"]
    ob = objet("EAU_nappe", bpy.data.meshes.new("EAU_nappe"), coll)
    a, _, finir = groupe_geo(ob, "GN_nappe_eau")
    grille = a.n("GeometryNodeMeshGrid", {"Size X": lx, "Size Y": ly, "Vertices X": int(lx / pas) + 1, "Vertices Y": int(ly / pas) + 1}, None)
    geo, uv = grille.outputs[0], grille.outputs[1]
    tps = a.n("GeometryNodeInputSceneTime", sortie=None)
    sec, img = tps.outputs[0], tps.outputs[1]

    def carte(nom):
        im = sequence(os.path.join(dossier, nom, f"{nom}_0001.exr"), nb)
        t = a.n("GeometryNodeImageTexture", {"Image": im, "Vector": uv, "Frame": img}, interpolation="Cubic", extension="EXTEND")
        return a.sep(t)
    surf, prof, ecume = carte("eau")
    u, v, front = carte("vit")
    vit = a.xyz(u, v, 0.0)
    force = a.v("LENGTH", vit)
    pos = a.v("ADD", a.n("GeometryNodeInputPosition"), ((z["x"][0] + z["x"][1]) / 2, (z["y"][0] + z["y"][1]) / 2, 0))
    # clapot : relief animé dont la hauteur dépend de la vitesse et de la profondeur
    der = a.v("SUBTRACT", pos, a.xyz(a.m("MULTIPLY", sec, 5.0), 0.0, 0.0))
    houle = a.bruit(der, 0.10, 5.0, 0.58, w=a.m("MULTIPLY", sec, 0.55))
    fin = a.bruit(der, 0.45, 3.0, 0.6, w=a.m("MULTIPLY", sec, 1.6))
    fond = a.plage(prof, 0.05, 2.2)
    agite = a.plage(force, 1.0, 14.0)
    amp1 = a.m("MULTIPLY", a.m("MULTIPLY_ADD", agite, 2.6, 0.05), fond)
    amp2 = a.m("MULTIPLY", a.m("MULTIPLY_ADD", a.m("MAXIMUM", agite, ecume), 1.0, 0.03), fond)
    dz = a.m("ADD", a.m("MULTIPLY", a.m("SUBTRACT", houle, 0.5), amp1), a.m("MULTIPLY", a.m("SUBTRACT", fin, 0.5), amp2))
    # bouillonnement : crêtes pointues, seulement dans l'écume et sur le front
    crete = a.m("ABSOLUTE", a.m("SUBTRACT", a.bruit(der, 0.62, 5.0, 0.62, w=a.m("MULTIPLY", sec, 2.2)), 0.5))
    crete = a.m("SUBTRACT", 0.12, crete)
    dz = a.m("ADD", dz, a.m("MULTIPLY", crete, a.m("MULTIPLY", fond, a.m("MULTIPLY_ADD", a.m("MAXIMUM", front, a.m("MULTIPLY", ecume, 0.6)), 4.2, 0.0))))
    # la crête du front est projetée vers l'avant
    jet = a.v("SCALE", vit, echelle=a.m("MULTIPLY", front, a.m("MULTIPLY", houle, 0.22)))
    px, py, _ = a.sep(a.v("ADD", pos, jet))
    geo = a.n("GeometryNodeSetPosition", {"Geometry": geo, "Position": a.xyz(px, py, a.m("ADD", surf, dz))})
    # motif d'écume entraîné par le courant : deux phases qui se relaient
    periode = 1.6
    ph1 = a.m("FRACT", a.m("DIVIDE", sec, periode))
    ph2 = a.m("FRACT", a.m("ADD", a.m("DIVIDE", sec, periode), 0.5))

    def flux(ph):
        return a.v("SUBTRACT", pos, a.v("SCALE", vit, echelle=a.m("MULTIPLY", a.m("SUBTRACT", ph, 0.5), periode)))
    relais = a.m("ABSOLUTE", a.m("MULTIPLY_ADD", ph1, 2.0, -1.0))
    for nom, type_, val in (("profondeur", "FLOAT", prof), ("ecume", "FLOAT", ecume), ("front", "FLOAT", front),
                            ("allure", "FLOAT", force), ("velocity", "FLOAT_VECTOR", vit), ("flux1", "FLOAT_VECTOR", flux(ph1)),
                            ("flux2", "FLOAT_VECTOR", flux(ph2)), ("relais", "FLOAT", relais)):
        geo = a.n("GeometryNodeStoreNamedAttribute", {"Geometry": geo, "Name": nom, "Value": val}, data_type=type_, domain="POINT")
    geo = a.n("GeometryNodeSetShadeSmooth", {0: geo})
    geo = a.n("GeometryNodeSetMaterial", {"Geometry": geo, "Material": shader()})
    finir(geo)
    return ob


def shader():
    """Eau de crue : claire et réfractante en eau mince, brune et opaque en profondeur, écume entraînée par le courant."""
    m, a, fin = materiau("MAT_eau_crue")

    def att(nom, k="Fac"):
        return a.n("ShaderNodeAttribute", sortie=k, attribute_name=nom)
    prof, ecume, allure, front, relais = (att(k) for k in ("profondeur", "ecume", "allure", "front", "relais"))
    f1, f2 = att("flux1", "Vector"), att("flux2", "Vector")

    def anime(fab):
        """Mélange le même motif lu à deux phases du courant."""
        return a.melange(relais, fab(f1), fab(f2), "FLOAT")
    # --- écume : dentelle de bulles, trouée quand elle vieillit
    def dentelle(v):
        gros = a.bruit(v, 0.42, 6.0, 0.62, deform=0.6)
        cell = a.n("ShaderNodeTexVoronoi", {"Vector": a.v("ADD", v, a.v("SCALE", a.bruit(v, 0.9, 2.0, sortie="Color"), echelle=1.6)), "Scale": 1.15},
                   "Distance", feature="DISTANCE_TO_EDGE")
        fils = a.plage(cell, 0.02, 0.26, 1.0, 0.0)
        return a.m("ADD", a.m("MULTIPLY", gros, 0.92), a.m("MULTIPLY", fils, 0.16))
    motif = anime(dentelle)
    # mousse de bordure : eau très mince qui bouge
    bord = a.m("MULTIPLY", a.plage(prof, 0.05, 0.45, 1.0, 0.0), a.plage(allure, 0.4, 2.5))
    charge = a.m("MAXIMUM", a.m("MAXIMUM", ecume, a.m("MULTIPLY", bord, 0.55)), a.m("MULTIPLY", front, 0.86))
    seuil = a.m("SUBTRACT", 0.80, a.m("MULTIPLY", charge, 0.62))
    mousse = a.n("ShaderNodeMapRange", {"Value": motif, "From Min": seuil, "From Max": a.m("ADD", seuil, 0.30)}, interpolation_type="SMOOTHSTEP")
    mousse = a.m("MULTIPLY", mousse, a.plage(charge, 0.04, 0.22))
    # --- relief fin
    rides = anime(lambda v: a.bruit(v, 1.3, 7.0, 0.62))
    bosse = a.n("ShaderNodeBump", {"Strength": a.m("MULTIPLY_ADD", a.plage(allure, 0.3, 9.0), 0.55, 0.10), "Distance": 0.35, "Height": rides})
    bosse2 = a.n("ShaderNodeBump", {"Strength": 0.7, "Distance": 0.16, "Height": a.m("ADD", motif, a.m("MULTIPLY", rides, 0.6)), "Normal": bosse})
    # --- eau : absorption selon la profondeur, limon remué par la vitesse
    trouble = a.m("MULTIPLY_ADD", a.plage(allure, 0.5, 7.0), 1.6, 0.55)
    transp = a.m("EXPONENT", a.m("MULTIPLY", a.m("MULTIPLY", prof, trouble), -1.0))
    limon = a.melange(a.plage(allure, 0.2, 9.0), (0.020, 0.030, 0.024), (0.092, 0.066, 0.040))
    limon = a.melange(a.plage(prof, 0.0, 5.0), a.melange(0.35, limon, (0.16, 0.13, 0.085)), limon)
    rug = a.m("MULTIPLY_ADD", a.plage(allure, 0.5, 12.0), 0.16, 0.035)
    eau = a.n("ShaderNodeBsdfPrincipled", {"Base Color": limon, "Roughness": rug, "IOR": 1.333, "Transmission Weight": transp, "Normal": bosse})
    sale = anime(lambda v: a.bruit(v, 0.55, 8.0, 0.68, deform=0.8))
    blanc = a.melange(a.plage(sale, 0.34, 0.62), (0.24, 0.185, 0.125), (0.84, 0.82, 0.77))
    ecu = a.n("ShaderNodeBsdfPrincipled", {"Base Color": blanc, "Roughness": 0.75, "Subsurface Weight": 0.25, "Subsurface Scale": 0.3, "Normal": bosse2})
    a.t.links.new(a.n("ShaderNodeMixShader", {0: mousse, 1: eau, 2: ecu}), fin.inputs["Surface"])
    # --- passes de rendu séparées pour l'étalonnage
    for nom, val in (("ecume", mousse), ("profondeur_eau", prof), ("vitesse_eau", allure), ("front", front)):
        a.n("ShaderNodeOutputAOV", {"Value": val}, None, aov_name=nom)
    return m
