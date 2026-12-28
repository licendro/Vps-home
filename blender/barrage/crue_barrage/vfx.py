"""Effets : embruns, brume d'impact, débris flottants. Tout part du calcul de la crue."""
import math

import bpy
import numpy as np

from .noeuds import collection, groupe_geo, maillage, materiau, objet


# ---------------------------------------------------------------- animation rapide d'objets
def courbes(ob):
    ac = ob.animation_data.action
    if hasattr(ac, "fcurves"):
        return ac.fcurves
    return ac.layers[0].strips[0].channelbags[0].fcurves            # Blender 5


def animer(ob, debut, pos, rot=None, pas=2, visible=None):
    """Pose des clés tous les « pas » images. debut = numéro d'image de la première valeur."""
    k = np.unique(np.append(np.arange(0, len(pos), pas), len(pos) - 1))
    donnees = [("location", pos)] + ([("rotation_euler", rot)] if rot is not None else [])
    for chemin, _ in donnees:
        ob.keyframe_insert(chemin, frame=debut)
    for fc in courbes(ob):
        v = dict(donnees)[fc.data_path][k, fc.array_index]
        n = len(fc.keyframe_points)
        fc.keyframe_points.add(len(k) - n)
        fc.keyframe_points.foreach_set("co", np.column_stack([debut + k, v]).astype(np.float32).ravel())
        fc.keyframe_points.foreach_set("interpolation", np.ones(len(k), np.int32))     # linéaire
        fc.update()


# ---------------------------------------------------------------- choix des points d'émission
def _tirer(poids_par_image, n, r):
    """Tire n naissances (image, ligne, colonne) selon un poids par case et par image."""
    tot = np.array([w.sum() for w in poids_par_image], float)
    if tot.sum() <= 0:
        return [np.zeros(0, int)] * 3
    tot = np.convolve(np.sqrt(tot), np.ones(5) / 5, "same") * (tot > 0)        # évite que le plus gros choc prenne tout
    nb = r.multinomial(n, tot / tot.sum())
    F, J, I = [], [], []
    for f, q in enumerate(nb):
        if q:
            w = poids_par_image[f].ravel()
            c = r.choice(len(w), q, p=w / w.sum())
            F.append(np.full(q, f))
            J.append(c // poids_par_image[f].shape[1])
            I.append(c % poids_par_image[f].shape[1])
    return [np.concatenate(a) for a in (F, J, I)]


def _chocs(g):
    """Cases d'eau collées à un obstacle : c'est là que l'eau gicle."""
    o = g.obstacle | g.barrage
    q = np.pad(o, 1)
    return (q[:-2, 1:-1] | q[2:, 1:-1] | q[1:-1, :-2] | q[1:-1, 2:]) & ~o


def _poids(p, g, R, brume=False):
    chocs = _chocs(g)
    aval = g.X > p["barrage"]["x"] + (4 if brume else -2)
    for f in range(len(R["u"])):
        s = np.hypot(R["u"][f], R["v"][f])
        front = R["front"][f] * np.minimum(R["hauteur"][f], 3)
        gicle = chocs * np.clip(s - 3, 0, 12) / 12 * (R["hauteur"][f] > .3)
        remous = np.clip(R["ecume"][f] - .55, 0, 1) * np.clip(s - 6, 0, 10) / 10
        yield (front * (1.0 if brume else 1.6) + 1.1 * gicle + (.35 if brume else .12) * remous) * aval


def _points(nom, coll, d):
    """Nuage de points portant ses données de vol ; la position se calcule à chaque image, sans simulation à précalculer."""
    me = bpy.data.meshes.new(nom)
    me.vertices.add(len(d["pos"]))
    me.vertices.foreach_set("co", d["pos"].astype(np.float32).ravel())
    for k, v in d.items():
        if k == "pos":
            continue
        if v.ndim == 2:
            me.attributes.new(k, "FLOAT_VECTOR", "POINT").data.foreach_set("vector", v.astype(np.float32).ravel())
        else:
            me.attributes.new(k, "FLOAT", "POINT").data.foreach_set("value", v.astype(np.float32))
    return objet(nom, me, coll)


def _vol(a, geo, frein, gravite):
    """Position au temps t, formule directe : lancer freiné par l'air. Renvoie (position, âge de 0 à 1, vivant)."""
    def att(n, t="FLOAT"):
        return a.n("GeometryNodeInputNamedAttribute", {"Name": n}, "Attribute", data_type=t)
    sec = a.n("GeometryNodeInputSceneTime", sortie="Seconds")
    age = a.m("SUBTRACT", sec, att("naissance"))
    t = a.m("MAXIMUM", age, 0.0)
    part = a.m("DIVIDE", age, att("vie"))
    k = a.m("DIVIDE", a.m("SUBTRACT", 1.0, a.m("EXPONENT", a.m("MULTIPLY", t, -frein))), frein)
    dep = a.v("SCALE", att("depart", "FLOAT_VECTOR"), echelle=k)
    chute = a.xyz(0.0, 0.0, a.m("MULTIPLY", a.m("MULTIPLY", t, t), -.5 * gravite))
    pos = a.v("ADD", a.v("ADD", a.n("GeometryNodeInputPosition"), dep), chute)
    vivant = a.m("MULTIPLY", a.m("GREATER_THAN", part, 0.0), a.m("LESS_THAN", part, 1.0))
    return pos, part, vivant, att


def embruns(p, g, R, coll):
    n, r = p["vfx"]["embruns"], np.random.default_rng(p["graine"] + 10)
    if not n:
        return None
    F, J, I = _tirer(list(_poids(p, g, R)), n, r)
    n, ips = len(F), p["images_par_seconde"]
    if not n:
        return None
    u, v, h, z = (R[k][F, J, I] for k in ("u", "v", "hauteur", "surface"))
    s = np.hypot(u, v)
    choc = _chocs(g)[J, I]
    pos = np.column_stack([g.x[I] + r.uniform(-.7, .7, n) * g.dx, g.y[J] + r.uniform(-.7, .7, n) * g.dx, z + r.uniform(-.2, .3, n)])
    haut = (np.clip(s, 0, 16) * r.beta(1.3, 3.2, n) * np.where(choc, 1.15, .72) + r.uniform(.3, 1.6, n)) * p["vfx"]["force_embruns"]
    # gerbes : les gouttes voisines partent ensemble, par paquets
    paquet = r.integers(0, max(1, n // 45), n)
    dirx, diry, amp = r.normal(0, 1, (3, max(1, n // 45)))
    avance = r.uniform(.45, 1.15, n) * np.where(choc, .25, 1)
    dep = np.column_stack([u * avance + dirx[paquet] * 1.1 + r.normal(0, .7, n), v * avance + diry[paquet] * 1.1 + r.normal(0, .7, n),
                           haut * np.exp(.28 * amp[paquet])])
    vie = 2 * dep[:, 2] / 9.81 + r.uniform(.08, .35, n)
    taille = np.exp(r.normal(np.log(.030), .55, n)) * (1 + 7 * (r.random(n) < .035))
    ob = _points("VFX_embruns", coll, dict(pos=pos, depart=dep, naissance=F / ips + r.uniform(0, 1 / ips, n), vie=vie, taille=np.clip(taille, .008, .24)))
    a, geo, finir = groupe_geo(ob, "GN_embruns", True)
    P, part, vivant, att = _vol(a, geo, .35, 9.81)
    # les gouttes mortes gardent un rayon nul : nombre de points constant, donc flou de mouvement correct
    P = a.n("GeometryNodeSwitch", {"Switch": a.n("FunctionNodeCompare", {"A": vivant, "B": .5}, operation="GREATER_THAN", data_type="FLOAT"),
                                   "False": (0, 0, -500), "True": P}, input_type="VECTOR")
    ray = a.m("MULTIPLY", a.m("MULTIPLY", att("taille"), vivant), a.plage(part, .75, 1.0, 1.0, .35))
    geo = a.n("GeometryNodeMeshToPoints", {"Mesh": geo, "Position": P, "Radius": ray})
    m, b, fin = materiau("MAT_embruns")
    b.t.links.new(b.n("ShaderNodeMixShader", {0: .45, 1: b.n("ShaderNodeBsdfPrincipled", {"Base Color": (.80, .79, .76, 1), "Roughness": .25}),
                                             2: b.n("ShaderNodeBsdfTranslucent", {"Color": (.92, .90, .86, 1)})}), fin.inputs["Surface"])
    finir(a.n("GeometryNodeSetMaterial", {"Geometry": geo, "Material": m}))
    return ob


def brume(p, g, R, coll, repere):
    """Brouillard d'impact : bouffées qui gonflent, montent et se dissipent. Plans face caméra, comme un PTFX de jeu."""
    n, r = p["vfx"]["brume"], np.random.default_rng(p["graine"] + 11)
    if not n:
        return None
    F, J, I = _tirer(list(_poids(p, g, R, True)), n, r)
    n, ips = len(F), p["images_par_seconde"]
    if not n:
        return None
    u, v, z = (R[k][F, J, I] for k in ("u", "v", "surface"))
    pos = np.column_stack([g.x[I], g.y[J], z + r.uniform(-.3, 1.0, n)]) + r.normal(0, .8, (n, 3)) * (1, 1, 0)
    dep = np.column_stack([u * r.uniform(.3, .95, n), v * r.uniform(.3, .95, n), r.uniform(.6, 3.4, n)])
    s = np.clip(np.hypot(u, v) / 14, .35, 1.2)
    return _bouffees("brume", coll, repere, dict(pos=pos, depart=dep, naissance=F / ips + r.uniform(0, 1 / ips, n), vie=r.uniform(1.8, 4.6, n),
                                       taille=r.uniform(2.6, 7.5, n) * s, graine=r.uniform(0, 100, n)), .62, (.80, .79, .76), (.88, .86, .82))


def _bouffees(nom, coll, repere, d, opacite, clair, travers):
    """Bouffées de brume ou de poussière à partir de points de naissance."""
    ob = _points("VFX_" + nom, coll, d)
    a, geo, finir = groupe_geo(ob, "GN_" + nom, True)
    P, part, vivant, att = _vol(a, geo, .55, -.12)
    geo = a.n("GeometryNodeSetPosition", {"Geometry": geo, "Position": P})
    geo = a.n("GeometryNodeDeleteGeometry", {"Geometry": geo, "Selection": a.n("FunctionNodeCompare", {"A": vivant, "B": .5}, operation="LESS_THAN", data_type="FLOAT")},
              domain="POINT")
    cam = a.n("GeometryNodeObjectInfo", {"Object": repere}, "Location", transform_space="ORIGINAL")
    try:
        rot = a.n("FunctionNodeAlignRotationToVector", {"Vector": a.v("SUBTRACT", cam, a.n("GeometryNodeInputPosition"))}, axis="Z")
    except RuntimeError:
        rot = a.n("FunctionNodeAlignEulerToVector", {"Vector": a.v("SUBTRACT", cam, a.n("GeometryNodeInputPosition"))}, axis="Z")
    ech = a.m("MULTIPLY", att("taille"), a.m("MULTIPLY_ADD", a.m("POWER", a.m("MAXIMUM", part, 0.0), .55), 1.35, .35))
    carre = a.n("GeometryNodeMeshGrid", {"Size X": 2.0, "Size Y": 2.0, "Vertices X": 2, "Vertices Y": 2}, None)
    plan = a.n("GeometryNodeStoreNamedAttribute", {"Geometry": carre.outputs[0], "Name": "uvb", "Value": a.n("GeometryNodeInputPosition")}, data_type="FLOAT_VECTOR", domain="POINT")
    ins = a.n("GeometryNodeInstanceOnPoints", {"Points": geo, "Instance": plan, "Rotation": rot, "Scale": ech})
    for cle, val in (("agep", part), ("grn", att("graine"))):
        ins = a.n("GeometryNodeStoreNamedAttribute", {"Geometry": ins, "Name": cle, "Value": val}, data_type="FLOAT", domain="INSTANCE")
    m, b, fin = materiau("MAT_" + nom)

    def bat(nom, t, k):
        return b.n("ShaderNodeAttribute", sortie=k, attribute_name=nom, attribute_type=t)
    uv, age, gr = bat("uvb", "GEOMETRY", "Vector"), bat("agep", "INSTANCER", "Fac"), bat("grn", "INSTANCER", "Fac")
    q = b.v("ADD", uv, b.xyz(gr, b.m("MULTIPLY", gr, 1.7), b.m("ADD", b.m("MULTIPLY", age, .7), gr)))
    nu = b.bruit(q, 1.15, 6.0, .62, deform=.35)
    d = b.m("ADD", b.v("LENGTH", uv), b.m("MULTIPLY", b.m("SUBTRACT", nu, .5), 1.25))
    al = b.m("MULTIPLY", b.plage(d, .10, .92, 1.0, 0.0), b.plage(nu, .30, .68))
    al = b.m("MULTIPLY", al, b.m("MULTIPLY", b.plage(age, 0.0, .10), b.plage(age, .25, 1.0, 1.0, 0.0)))
    al = b.m("MULTIPLY", al, opacite)
    haut = b.n("ShaderNodeVectorMath", {0: b.v("ADD", b.xyz(0, 0, 1.0), b.v("SCALE", b.bruit(q, 1.6, 3.0, sortie="Color"), echelle=.5))}, "Vector", operation="NORMALIZE")
    lum = b.n("ShaderNodeMixShader", {0: .5, 1: b.n("ShaderNodeBsdfDiffuse", {"Color": clair + (1,), "Normal": haut}), 2: b.n("ShaderNodeBsdfTranslucent", {"Color": travers + (1,)})})
    b.t.links.new(b.n("ShaderNodeMixShader", {0: al, 1: b.n("ShaderNodeBsdfTransparent"), 2: lum}), fin.inputs["Surface"])
    finir(a.n("GeometryNodeSetMaterial", {"Geometry": ins, "Material": m}))
    ob.visible_shadow = False
    return ob


def rupture(p, g, coll, repere):
    """Au moment où le barrage cède : gravats projetés et nuage de poussière de béton."""
    from .decor import date_rupture, mat_simple, profil
    r, c, b = np.random.default_rng(p["graine"] + 13), p["crue"], p["barrage"]

    def naissances(n):
        y, z = r.uniform(-c["largeur_breche"] / 2, c["largeur_breche"] / 2, n) * .98, r.uniform(b["pied"] + 1, b["crete"], n)
        t = np.array([date_rupture(p, q, w) for q, w in zip(y, z)])
        x = np.array([float(profil(p, w)[1]) for w in z])
        return x, y, z, t
    n = int(p["vfx"]["embruns"] * .15)
    x, y, z, t = naissances(n)
    vz = r.uniform(-2, 9, n)
    _gravats(coll, dict(pos=np.column_stack([x - r.uniform(0, 5, n), y, z]), depart=np.column_stack([r.gamma(3, 3.2, n), r.normal(0, 3.2, n), vz]),
                        naissance=t + r.exponential(.12, n), vie=(vz + np.sqrt(vz ** 2 + 19.6 * z)) / 9.81 + .1, taille=np.clip(r.lognormal(-2.1, .75, n), .03, .9), graine=r.uniform(0, 100, n)),
             mat_simple("MAT_gravats", (.25, .235, .21), .95))
    n = int(p["vfx"]["brume"] * .22)
    x, y, z, t = naissances(n)
    _bouffees("poussiere", coll, repere, dict(pos=np.column_stack([x, y, z]), depart=np.column_stack([r.uniform(2, 15, n), r.normal(0, 3, n), r.uniform(-3, 4, n)]),
              naissance=t + r.exponential(.3, n), vie=r.uniform(1.6, 4.2, n), taille=r.uniform(2.0, 5.5, n), graine=r.uniform(0, 100, n)), .50, (.46, .42, .36), (.50, .45, .38))


def _gravats(coll, d, mat):
    ob = _points("VFX_gravats", coll, d)
    a, geo, finir = groupe_geo(ob, "GN_gravats", True)
    P, part, vivant, att = _vol(a, geo, .25, 9.81)
    geo = a.n("GeometryNodeSetPosition", {"Geometry": geo, "Position": P})
    geo = a.n("GeometryNodeDeleteGeometry", {"Geometry": geo, "Selection": a.n("FunctionNodeCompare", {"A": vivant, "B": .5}, operation="LESS_THAN", data_type="FLOAT")}, domain="POINT")
    pierre = a.n("GeometryNodeMeshIcoSphere", {"Radius": .5, "Subdivisions": 2})
    pierre = a.n("GeometryNodeSetPosition", {"Geometry": pierre, "Offset": a.v("SCALE", a.v("SUBTRACT", a.bruit(a.n("GeometryNodeInputPosition"), 2.3, 2.0, sortie="Color"), (.5, .5, .5)), echelle=1.1)})
    pierre = a.n("GeometryNodeSetMaterial", {"Geometry": pierre, "Material": mat})
    g, t = att("graine"), a.m("MULTIPLY", part, 9.0)
    rot = a.xyz(a.m("ADD", g, t), a.m("MULTIPLY_ADD", g, 1.7, a.m("MULTIPLY", t, .6)), a.m("MULTIPLY", g, 2.3))
    ech = a.v("MULTIPLY", a.xyz(att("taille"), att("taille"), att("taille")), (1.25, .95, .75))
    finir(a.n("GeometryNodeInstanceOnPoints", {"Points": geo, "Instance": pierre, "Rotation": rot, "Scale": ech}))
    return ob


# ---------------------------------------------------------------- débris
def _modeles(coll):
    from .decor import Tas, mat_simple
    bois, vieux, tole = mat_simple("MAT_bois", (0.21, 0.135, 0.075), .8), mat_simple("MAT_bois_mort", (0.105, 0.08, 0.055), .95), mat_simple("MAT_tole_debris", (0.21, 0.10, 0.06), .6, .5)
    r = np.random.default_rng(4)
    L = []
    for l, w in ((1.5, .11), (2.2, .16), (1.0, .09)):                   # planches
        T = Tas()
        T.boite((0, 0, -.03), (l, w, .06))
        L.append((T, bois, 5, .05))
    for k in range(3):                                                  # branches et troncs
        T = Tas()
        g = (.09, .15, .32)[k]
        lo = (1.6, 2.6, 4.2)[k]
        T.boite((0, 0, -g), (lo, g, 2 * g))
        T.boite((lo * .85, .2, -g * .6), (lo * .3, g * .6, g * 1.2), angle=.6)
        for _ in range(5 - k):
            x = r.uniform(-.7, .9) * lo
            an = r.uniform(.4, 1.1) * r.choice([-1, 1])
            q = r.uniform(.35, .8)
            T.boite((x + q * math.cos(an), q * math.sin(an), r.uniform(-.1, .25)), (q, g * .3, g * .6), angle=an)
        L.append((T, vieux, 4 - k, g * .5))
    T = Tas()                                                           # caisse, palette, tôle
    T.boite((0, 0, -.5), (.6, .5, 1.0))
    L.append((T, bois, 2, .15))
    T = Tas()
    for y in np.linspace(-.5, .5, 6):
        T.boite((0, y, .02), (.6, .07, .03))
    for x in (-.5, 0, .5):
        T.boite((x, 0, -.10), (.06, .57, .11))
    L.append((T, bois, 3, .03))
    T = Tas()
    T.boite((0, 0, -.01), (1.4, .7, .03))
    L.append((T, tole, 1.5, .02))
    sortie = []
    for k, (T, m, w, flot) in enumerate(L):
        ob = T.objet(f"modele_debris_{k}", coll, [m])
        me = ob.data
        bpy.data.objects.remove(ob)
        sortie.append((me, w, flot))
    return sortie


def debris(p, g, R, coll):
    n, r, ips = p["vfx"]["debris"], np.random.default_rng(p["graine"] + 12), p["images_par_seconde"]
    if not n:
        return 0
    mod = _modeles(coll)
    w = np.array([m[1] for m in mod])
    x0, x1 = p["barrage"]["x"] + 18, g.x[-1] - 60
    # au départ : posés au sol, près de la rivière et des quais, là où le front passera
    X, Y = np.zeros(0), np.zeros(0)
    touche = (R["hauteur"][-1] > .5) & ~g.obstacle & (g.X > x0) & (g.X < x1)
    J, I = np.nonzero(touche)
    pr = np.exp(-(g.X[J, I] - x0) / 130) + .15
    k = r.choice(len(J), n, p=pr / pr.sum())
    X, Y = g.x[I[k]], g.y[J[k]]
    nb = len(R["u"])
    P, A = np.zeros((nb, n, 3)), np.zeros((nb, n, 3))
    vx, vy = np.zeros(n), np.zeros(n)
    ang, spin = r.uniform(0, 6.28, n), np.zeros(n)
    choix = r.choice(len(mod), n, p=w / w.sum())
    flot = np.array([m[2] for m in mod])[choix]
    ph = r.uniform(0, 6.28, (4, n))
    dt = np.gradient(R["temps_reel"])
    inerte = r.uniform(.6, 2.2, n)
    Z = g.lire(g.nu, X, Y) + .08
    bat = g.obstacle.astype(float)
    for f in range(nb):
        h, u, v, z = (g.lire(R[q][f], X, Y) for q in ("hauteur", "u", "v", "surface"))
        nage = h > .30
        q = np.clip(inerte * dt[f], 0, 1)
        vx, vy = np.where(nage, vx + (u * .94 - vx) * q, vx * .8), np.where(nage, vy + (v * .94 - vy) * q, vy * .8)
        nx, ny = X + vx * dt[f], Y + vy * dt[f]
        cogne = g.lire(bat, nx, ny) > .25
        vx, vy = np.where(cogne, -vx * .25, vx), np.where(cogne, -vy * .25 + r.normal(0, 1.2, n), vy)
        X, Y = np.where(cogne, X, nx), np.where(cogne, Y, ny)
        s = np.hypot(vx, vy)
        spin += (np.where(cogne, r.normal(0, 3, n), r.normal(0, .5, n)) * nage - spin * .8) * dt[f]
        ang = ang + spin * dt[f] * nage
        cible = np.where(nage, z + flot, g.lire(g.nu, X, Y) + .08)
        Z = Z + (cible - Z) * np.where(nage, .35, 1.0 * (f == 0) + .2)
        t = f / ips
        rem = np.clip(s / 9, .06, 1) * nage
        P[f] = np.column_stack([X, Y, Z + .22 * rem * np.sin(2.6 * t + ph[0])])
        A[f] = np.column_stack([.55 * rem * np.sin(1.9 * t + ph[1]), .45 * rem * np.sin(2.3 * t + ph[2]), ang])
    for i in range(n):
        ob = bpy.data.objects.new(f"DEBRIS_{i:03d}", mod[choix[i]][0])
        coll.objects.link(ob)
        e = r.uniform(.75, 1.4)
        ob.scale = (e, e, e)
        bouge = np.nonzero(np.abs(np.diff(P[:, i, 0])) + np.abs(np.diff(P[:, i, 1])) > .004)[0]
        d = max(int(bouge[0]) - 2, 0) if len(bouge) else nb - 2
        animer(ob, d + 1, P[d:, i], A[d:, i], 3)
    return n


def construire(p, g, R, repere):
    c = collection("VFX")
    embruns(p, g, R, collection("VFX_embruns", c))
    brume(p, g, R, collection("VFX_brume", c), repere)
    return debris(p, g, R, collection("VFX_debris", c))
