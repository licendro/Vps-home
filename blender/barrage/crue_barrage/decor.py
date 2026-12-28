"""Vallée de démonstration : terrain, barrage découpé en blocs, bâtiments, pont, quais, végétation.

Tout est remplaçable : dès que zone.objets_terrain est rempli, seuls le terrain et les objets de TA scène servent.
"""
import math

import bpy
import numpy as np

from . import crue, terrain
from .noeuds import collection, maillage, materiau, objet


# ---------------------------------------------------------------- matériaux
def mat_beton(nom="MAT_beton", teinte=(0.33, 0.32, 0.30), joints=2.6):
    m, a, fin = materiau(nom)
    pos = a.n("ShaderNodeNewGeometry", sortie="Position")
    x, y, z = a.sep(pos)
    grand = a.bruit(pos, 0.09, 6.0, 0.6)
    fin_ = a.bruit(pos, 1.7, 8.0, 0.65)
    coul = a.bruit(a.xyz(a.m("MULTIPLY", x, .9), a.m("MULTIPLY", y, 0.9), a.m("MULTIPLY", z, 0.045)), 1.0, 5.0, 0.6)     # coulures
    c = a.melange(a.plage(grand, .3, .7), [t * .62 for t in teinte], [t * 1.18 for t in teinte])
    c = a.melange(a.m("MULTIPLY", a.plage(coul, .5, .72), .62), c, (0.075, 0.07, 0.06))
    c = a.melange(a.m("MULTIPLY", a.plage(fin_, .35, .7), .3), c, (0.16, 0.155, 0.14))
    h = a.m("MULTIPLY", fin_, 0.5)
    if joints:
        for q in (y, z):
            d = a.m("ABSOLUTE", a.m("SUBTRACT", a.m("FRACT", a.m("DIVIDE", q, joints)), .5))
            j = a.plage(d, 0.0, 0.016)
            h = a.m("ADD", h, j)
            c = a.melange(j, (0.07, 0.066, 0.06), c)
    b = a.n("ShaderNodeBump", {"Strength": .55, "Distance": .08, "Height": h})
    a.t.links.new(a.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": .86, "Normal": b}), fin.inputs["Surface"])
    return m


def mat_terrain(arrivee=None, zone=None):
    """Herbe, terre et roche selon la pente ; quais en béton au bord des canaux ; sol mouillé dès l'arrivée de l'eau."""
    m, a, fin = materiau("MAT_terrain")
    geo = a.n("ShaderNodeNewGeometry", sortie=None)
    pos, nor = geo.outputs["Position"], geo.outputs["Normal"]
    x, y, z = a.sep(pos)
    pente = a.sep(nor)[2]
    b1, b2, b3 = a.bruit(pos, .035, 6.0, .6), a.bruit(pos, .5, 8.0, .65), a.bruit(pos, 5.0, 5.0, .7)
    herbe = a.melange(b2, (0.055, 0.072, 0.024), (0.19, 0.17, 0.075))
    terre = a.melange(b2, (0.115, 0.083, 0.054), (0.29, 0.23, 0.16))
    roche = a.melange(b2, (0.085, 0.078, 0.068), (0.27, 0.25, 0.22))
    c = a.melange(a.plage(a.m("ADD", b1, a.m("MULTIPLY", b2, .4)), .58, .82), herbe, terre)
    c = a.melange(a.plage(a.m("ADD", pente, a.m("MULTIPLY", b2, .22)), .72, .92, 1, 0), c, roche)
    c = a.melange(a.plage(z, 1.6, 3.4, 1, 0), c, terre)
    q = a.n("ShaderNodeAttribute", sortie="Fac", attribute_name="quai")
    beton = a.melange(b2, (0.15, 0.145, 0.135), (0.34, 0.33, 0.31))
    c = a.melange(q, c, beton)
    rug = 0.92
    if arrivee:
        im = bpy.data.images.load(arrivee, check_existing=True)
        im.colorspace_settings.name = "Non-Color"
        uv = a.xyz(a.m("DIVIDE", a.m("SUBTRACT", x, zone["x"][0]), zone["x"][1] - zone["x"][0]),
                   a.m("DIVIDE", a.m("SUBTRACT", y, zone["y"][0]), zone["y"][1] - zone["y"][0]))
        t = a.n("ShaderNodeTexImage", {"Vector": uv}, "Color", image=im, interpolation="Linear", extension="CLIP")
        date, haut, _ = a.sep(t)
        tps = a.n("ShaderNodeValue", sortie=None)
        d = tps.outputs[0].driver_add("default_value").driver
        d.expression = f"frame/{bpy.context.scene.render.fps}"
        mouille = a.m("MULTIPLY", a.plage(a.m("SUBTRACT", tps.outputs[0], date), 0.0, .4),
                      a.plage(a.m("SUBTRACT", a.m("ADD", haut, .5), z), 0.0, .5))
        c = a.melange(a.m("MULTIPLY", mouille, .62), c, (0.018, 0.014, 0.010))
        rug = a.m("SUBTRACT", .92, a.m("MULTIPLY", mouille, .62))
    h = a.m("ADD", a.m("MULTIPLY", b2, 1.0), a.m("MULTIPLY", b3, .22))
    b = a.n("ShaderNodeBump", {"Strength": .8, "Distance": .5, "Height": h})
    a.t.links.new(a.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": rug, "Normal": b}), fin.inputs["Surface"])
    return m


def mat_facade(nom, murs, metal=False):
    m, a, fin = materiau(nom)
    uv = a.n("ShaderNodeUVMap", uv_map="UV")
    pos = a.n("ShaderNodeNewGeometry", sortie="Position")
    u, v, _ = a.sep(uv)
    teinte = a.n("ShaderNodeAttribute", sortie="Fac", attribute_name="teinte")
    sale = a.bruit(a.v("MULTIPLY", pos, (1, 1, .22)), .55, 7.0, .62)
    c = a.melange(teinte, murs[0], murs[1])
    c = a.melange(a.m("MULTIPLY", a.plage(sale, .42, .75), .6), c, (0.06, 0.05, 0.04))
    if metal:
        o = a.m("SINE", a.m("MULTIPLY", u, 18.0))
        b = a.n("ShaderNodeBump", {"Strength": .8, "Distance": .05, "Height": o})
    else:
        b = a.n("ShaderNodeBump", {"Strength": .4, "Distance": .03, "Height": a.bruit(pos, 6.0, 6.0)})
    mur = a.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": .45 if metal else .85, "Metallic": .25 if metal else 0.0, "Normal": b})
    # fenêtres : une par travée de 3 m et par étage de 3.2 m
    px, py = (5.0, 5.4) if metal else (2.9, 3.2)
    fu, fv = a.m("FRACT", a.m("DIVIDE", u, px)), a.m("FRACT", a.m("DIVIDE", v, py))
    dans = a.m("MULTIPLY", a.m("COMPARE", fu, .5, .30), a.m("COMPARE", fv, .58, .15 if metal else .25))
    dans = a.m("MULTIPLY", dans, a.m("GREATER_THAN", v, .5))
    croix = a.m("MULTIPLY", a.m("GREATER_THAN", a.m("ABSOLUTE", a.m("SUBTRACT", fu, .5)), .018), a.m("LESS_THAN", a.m("ABSOLUTE", a.m("SUBTRACT", fu, .5)), .275))
    piece = a.n("ShaderNodeTexWhiteNoise", {0: a.xyz(a.m("FLOOR", a.m("DIVIDE", u, px)), a.m("FLOOR", a.m("DIVIDE", v, py)), teinte)}, "Value")
    verre = a.n("ShaderNodeBsdfPrincipled", {"Base Color": (0.018, 0.024, 0.03, 1), "Roughness": .07, "Emission Color": (1.0, .55, .20, 1),
                                             "Emission Strength": a.m("MULTIPLY", a.m("GREATER_THAN", piece, .84), 1.0)})
    cadre = a.n("ShaderNodeBsdfPrincipled", {"Base Color": (0.09, 0.085, 0.08, 1), "Roughness": .6})
    fen = a.n("ShaderNodeMixShader", {0: croix, 1: cadre, 2: verre})
    a.t.links.new(a.n("ShaderNodeMixShader", {0: dans, 1: mur, 2: fen}), fin.inputs["Surface"])
    return m


def mat_simple(nom, couleur, rug=.8, metal=0.0, bruite=.5, feuille=False):
    m, a, fin = materiau(nom)
    pos = a.n("ShaderNodeNewGeometry", sortie="Position")
    alea = a.n("ShaderNodeObjectInfo", sortie="Random")
    c = a.melange(a.m("MULTIPLY", a.m("ADD", a.bruit(pos, 2.2, 5.0), alea), .5), [q * (1 - bruite) for q in couleur], [q * (1 + bruite) for q in couleur])
    s = a.n("ShaderNodeBsdfPrincipled", {"Base Color": c, "Roughness": rug, "Metallic": metal})
    if feuille:
        s = a.n("ShaderNodeMixShader", {0: .4, 1: s, 2: a.n("ShaderNodeBsdfTranslucent", {"Color": a.melange(.5, c, (0.16, 0.19, 0.03))})})
    a.t.links.new(s, fin.inputs["Surface"])
    return m


# ---------------------------------------------------------------- terrain
def grille(x0, x1, y0, y1, pas):
    nx, ny = int(round((x1 - x0) / pas)) + 1, int(round((y1 - y0) / pas)) + 1
    X, Y = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny))
    i = (np.arange(ny - 1)[:, None] * nx + np.arange(nx - 1)[None]).ravel()
    return X, Y, np.column_stack([i, i + 1, i + nx + 1, i + nx])


def sol(p, coll, mat):
    z = p["zone"]
    (x0, x1), (y0, y1) = z["x"], z["y"]
    for nom, pas, b in (("DECOR_terrain", .75, (x0, x1, y0, y1)), ("DECOR_terrain_lointain", 4.0, (x0 - 400, x1 + 360, y0 - 320, y1 + 320))):
        X, Y, F = grille(*b, pas)
        Z = terrain.relief(X, Y)
        if "lointain" in nom:
            d = (X > x0 + 4) & (X < x1 - 4) & (Y > y0 + 4) & (Y < y1 - 4)
            F = F[~d.ravel()[F].all(1)]
            Z = Z - np.where((X >= x0 - 1) & (X <= x1 + 1) & (Y >= y0 - 1) & (Y <= y1 + 1), 1.0, 0)
        me = maillage(nom, np.column_stack([X.ravel(), Y.ravel(), Z.ravel()]), F)
        d = terrain.dist_canal(X, Y)
        q = (1 - terrain.lisse(2.2, 2.8, d)) * (np.abs(Y - terrain.axe_riviere(X)) > 17)
        rue = np.zeros_like(X)
        for yr in (-46.0, 46.0):
            rue = np.maximum(rue, (np.abs(Y - yr) < 3.4) & (X > 128))
        rue = np.maximum(rue, (np.abs(X - terrain.PONT_X) < 4.2) & (np.abs(Y) < 112))
        me.attributes.new("quai", "FLOAT", "POINT").data.foreach_set("value", np.maximum(q, rue * .75).astype(np.float32).ravel())
        me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
        objet(nom, me, coll, [mat])


# ---------------------------------------------------------------- formes simples accumulées dans un seul maillage
class Tas:
    def __init__(self):
        self.v, self.f, self.uv, self.t, self.m = [], [], [], [], []

    def face(self, pts, uv=None, t=0.0, m=0):
        o = len(self.v)
        self.v += [tuple(map(float, q)) for q in pts]
        self.f.append(list(range(o, o + len(pts))))
        self.uv += uv or [(0, 0)] * len(pts)
        self.t.append(t)
        self.m.append(m)

    def boite(self, c, d, t=0.0, m=0, toit=0, angle=0.0):
        """Boîte posée : c = centre du dessous, d = demi-largeurs et hauteur. UV en mètres."""
        ca, sa = math.cos(angle), math.sin(angle)
        P = [(c[0] + sx * d[0] * ca - sy * d[1] * sa, c[1] + sx * d[0] * sa + sy * d[1] * ca, c[2] + h)
             for h in (0, d[2]) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for k in range(4):
            a, b = k, (k + 1) % 4
            l = 2 * d[0 if k % 2 == 0 else 1]
            self.face([P[a], P[b], P[b + 4], P[a + 4]], [(0, 0), (l, 0), (l, d[2]), (0, d[2])], t, m)
        self.face([P[4], P[5], P[6], P[7]], None, t, toit)
        self.face([P[3], P[2], P[1], P[0]], None, t, toit)
        return P

    def cylindre(self, c, r, h, n=12, m=0, r2=None):
        r2 = r if r2 is None else r2
        A = [(c[0] + r * math.cos(k * 6.2832 / n), c[1] + r * math.sin(k * 6.2832 / n), c[2]) for k in range(n)]
        B = [(c[0] + r2 * math.cos(k * 6.2832 / n), c[1] + r2 * math.sin(k * 6.2832 / n), c[2] + h) for k in range(n)]
        for k in range(n):
            self.face([A[k], A[(k + 1) % n], B[(k + 1) % n], B[k]], None, 0, m)
        self.face(B, None, 0, m)

    def objet(self, nom, coll, mats):
        me = maillage(nom, self.v, self.f, self.m)
        me.uv_layers.new(name="UV").data.foreach_set("uv", np.array([c for q in self.f for i in q for c in self.uv[i]], np.float32))
        me.attributes.new("teinte", "FLOAT", "FACE").data.foreach_set("value", np.array(self.t, np.float32))
        return objet(nom, me, coll, mats)


def batir(p, coll, beton):
    r = np.random.default_rng(p["graine"] + 1)
    toit = mat_simple("MAT_toit", (0.075, 0.07, 0.066), .9)
    mats = [mat_facade("MAT_brique", ((0.24, 0.095, 0.06), (0.33, 0.20, 0.13))), mat_facade("MAT_crepi", ((0.42, 0.37, 0.29), (0.55, 0.53, 0.48))),
            mat_facade("MAT_tole", ((0.10, 0.16, 0.19), (0.30, 0.31, 0.31)), True), toit, mat_simple("MAT_metal", (0.13, 0.13, 0.13), .4, .8)]
    T = Tas()
    for x, y, ex, ey, h, ty in terrain.batiments(p):
        z = float(terrain.relief(x, y)) - 1.0
        t = float(r.random())
        P = T.boite((x, y, z), (ex, ey, h + 1), t, ty, 3)
        if ty == 2:                                                     # hangar : toit à deux pentes
            a, b, c, d = P[4:]
            f = 2.6
            e, g = [(q[0] + s[0]) / 2 for q, s in ((a, d), (b, c))], (a[1] + d[1]) / 2
            H, K = (e[0], g, a[2] + f), (e[1], g, a[2] + f)
            T.face([a, b, K, H], None, t, 3)
            T.face([c, d, H, K], None, t, 3)
            T.face([d, a, H], None, t, 2)
            T.face([b, c, K], None, t, 2)
        else:                                                           # acrotère, cheminées, blocs techniques
            zt = z + h + 1
            for q in ((x, y - ey + .15, ex, .15), (x, y + ey - .15, ex, .15), (x - ex + .15, y, .15, ey), (x + ex - .15, y, .15, ey)):
                T.boite((q[0], q[1], zt), (q[2], q[3], .7), t, 3, 3)
            for _ in range(int(r.integers(2, 5))):
                T.boite((x + r.uniform(-.7, .7) * ex, y + r.uniform(-.7, .7) * ey, zt), (r.uniform(.5, 1.6), r.uniform(.5, 1.2), r.uniform(.7, 1.8)), t, 4, 4)
    T.objet("DECOR_batiments", coll, mats)
    # pont routier : tablier bombé, parapets, piles
    T = Tas()
    X, yc = terrain.PONT_X, float(terrain.axe_riviere(terrain.PONT_X))
    ys = np.linspace(yc - 30, yc + 30, 25)
    zs = 4.9 + 2.6 * np.sin((ys - ys[0]) / 60 * math.pi) ** .8
    for a, b, za, zb in zip(ys[:-1], ys[1:], zs[:-1], zs[1:]):
        for x0, x1, h0, h1 in ((-4.6, 4.6, -.9, 0), (-4.6, -4.2, 0, 1.0), (4.2, 4.6, 0, 1.0)):
            q = [(X + x, y, z + h) for h, in ((h0,), (h1,)) for x, y, z in ((x0, a, za), (x1, a, za), (x1, b, zb), (x0, b, zb))]
            for f in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
                T.face([q[i] for i in f])
    for dy in terrain.PILES_Y:
        T.cylindre((X, yc + dy, -1.5), 1.45, 8.2, 20)
        T.boite((X, yc + dy, 5.6), (4.2, .9, 1.0))
    T.objet("DECOR_pont", coll, [beton])
    # lampadaires et garde-corps le long des canaux
    T = Tas()
    for a, b, l in terrain.segments():
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        d = ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
        for cote in (-1, 1):
            n = (-d[1] * cote, d[0] * cote)
            prec = None
            for s in np.arange(8, min(L, 478 - a[0] if d[0] else L) - 6, 2.5):
                x, y = a[0] + d[0] * s + n[0] * (l + .9), a[1] + d[1] * s + n[1] * (l + .9)
                if terrain.dist_canal(x, y) < .6 or abs(y - terrain.axe_riviere(x)) < 24 or abs(x - X) < 5:
                    prec = None
                    continue
                z = float(terrain.relief(x, y))
                T.cylindre((x, y, z - .2), .045, 1.25, 6)
                if prec:
                    for h in (.5, 1.0):
                        T.face([(prec[0], prec[1], prec[2] + h), (x, y, z + h), (x, y, z + h + .07), (prec[0], prec[1], prec[2] + h + .07)])
                prec = (x, y, z)
                if int(s / 2.5) % 10 == 4:
                    T.cylindre((x + n[0], y + n[1], z - .2), .11, 6.8, 8, r2=.06)
                    T.boite((x + n[0] * .3, y + n[1] * .3, z + 6.5), (.45, .45, .16))
    T.objet("DECOR_quais", coll, [mats[4]])


# ---------------------------------------------------------------- barrage
def profil(p, z):
    """Faces amont et aval du barrage à l'altitude z : parement aval incliné."""
    b = p["barrage"]
    haut = np.clip((b["crete"] - 3 - z) / (b["crete"] - b["pied"]), 0, 1)
    return b["x"] - b["epaisseur"] / 2, b["x"] + b["epaisseur"] / 2 - 2 + 8.5 * haut


def date_rupture(p, y, z):
    """Seconde où un point du barrage lâche (inverse de crue.breche)."""
    b, c = p["barrage"], p["crue"]
    e = abs(y) / (c["largeur_breche"] / 2)
    if e >= 1:
        return None
    local = ((b["crete"] - z) / (b["crete"] - b["pied"])) ** (1 / 1.4)
    return c["debut_rupture"] + c["duree_rupture"] * min((max(local, 0) + e * .6) / 1.6, 1)


def barrage(p, g, R, coll, coll_blocs, beton):
    """Barrage en blocs aux arêtes brisées. Ceux de la brèche s'envolent, les autres restent."""
    from .vfx import animer
    r = np.random.default_rng(p["graine"] + 2)
    b, ips = p["barrage"], p["images_par_seconde"]
    ny, nz = 74, 13
    Y = np.linspace(-72, 72, ny + 1)[:, None] + np.pad(r.uniform(-.85, .85, (ny - 1, nz + 1)), ((1, 1), (0, 0)))
    Zb = np.linspace(-3.0, b["crete"], nz + 1)[None] + np.pad(r.uniform(-.8, .8, (ny + 1, nz - 1)), ((0, 0), (1, 1)))
    T, k = Tas(), 0
    dedans = mat_simple("MAT_beton_casse", (0.23, 0.215, 0.195), .95)
    for i in range(ny):
        for j in range(nz):
            q = [(Y[i, j], Zb[i, j]), (Y[i + 1, j], Zb[i + 1, j]), (Y[i + 1, j + 1], Zb[i + 1, j + 1]), (Y[i, j + 1], Zb[i, j + 1])]
            cy, cz = np.mean([a[0] for a in q]), np.mean([a[1] for a in q])
            V = [(float(profil(p, z)[0]), y, z) for y, z in q] + [(float(profil(p, z)[1]), y, z) for y, z in q]
            F = [((0, 3, 2, 1), 0), ((4, 5, 6, 7), 0), ((0, 1, 5, 4), 1), ((1, 2, 6, 5), 1), ((2, 3, 7, 6), 0 if j == nz - 1 else 1), ((3, 0, 4, 7), 1)]
            t = date_rupture(p, cy, cz) if cz > b["pied"] else None
            if t is None:
                for f, m in F:
                    T.face([V[a] for a in f], None, 0, m)
                continue
            # chaque bloc de brèche est coupé en deux dans l'épaisseur
            for part in (0, 1):
                W = np.array(V)
                mil = (W[:4] + W[4:]) / 2 + r.normal(0, .35, 3) * (1, 0, 0)
                W = np.concatenate([W[:4], mil]) if part == 0 else np.concatenate([mil, W[4:]])
                c = W.mean(0)
                me = maillage(f"bloc_{k:03d}", W - c, [f for f, _ in F], [m if not (n == part ^ 1 and n < 2) else 1 for n, (_, m) in enumerate(F)])
                ob = objet(f"BLOC_{k:03d}", me, coll_blocs, [beton, dedans])
                k += 1
                # vol : poussé par l'eau, puis roulé sur le fond et à moitié immergé
                n = int(9 * ips)
                f0 = int((t + r.uniform(0, .18) + (.12 if part == 0 else 0)) * ips)
                pos, rot = np.repeat(c[None], n, 0), np.zeros((n, 3))
                vit = np.array([r.uniform(5, 13), r.normal(0, 2.2) + cy * .06, r.uniform(-1, 5) * (cz / b["crete"])])
                w = r.normal(0, 1.6, 3)
                x = c.copy()
                a = np.zeros(3)
                for s in range(1, n):
                    f = min(f0 + s, len(R["u"]) - 1)
                    zs = float(g.lire(g.nu, x[0], x[1])) + .9
                    if x[2] > zs + .05:
                        vit[2] -= 9.81 / ips
                    else:
                        vit[2] = max(vit[2], 0)
                        fl = np.array([g.lire(R["u"][f], x[0], x[1]), g.lire(R["v"][f], x[0], x[1])]) * .22 * math.exp(-s / ips / 3.5)
                        vit[:2] += (fl - vit[:2]) * .10
                        w *= .965
                    x = x + vit / ips
                    x[2] = max(x[2], zs)
                    a = a + w / ips
                    pos[s], rot[s] = x, a
                animer(ob, f0 + 1, pos, rot, 2)
    # parapets, tours de commande, pilastres
    for y0, y1 in ((-72, -p["crue"]["largeur_breche"] / 2 - 2), (p["crue"]["largeur_breche"] / 2 + 2, 72)):
        for x in (profil(p, 99)[0] + .2, profil(p, 99)[1] - .2):
            T.boite((x, (y0 + y1) / 2, b["crete"] - .1), (.2, (y1 - y0) / 2, 1.2))
    for y in (-36, 36):
        T.boite((b["x"], y, b["crete"] - .2), (3.2, 3.2, 7.5))
        T.boite((b["x"], y, b["crete"] + 7.3), (3.9, 3.9, .6))
    ob = T.objet("DECOR_barrage", coll, [beton, dedans])
    return ob, k


# ---------------------------------------------------------------- végétation
def arbre(nom, graine, ecorce, feuille, coll, h=8.5):
    r = np.random.default_rng(graine)
    V, F, M = [], [], []

    def branche(a, b, ra, rb, n=6):
        d = b - a
        d /= np.linalg.norm(d)
        u = np.cross(d, [.3, .5, .81])
        u /= np.linalg.norm(u)
        w = np.cross(d, u)
        o = len(V)
        for c, q in ((a, ra), (b, rb)):
            V.extend(c + q * (u * math.cos(k * 6.2832 / n) + w * math.sin(k * 6.2832 / n)) for k in range(n))
        for k in range(n):
            F.append((o + k, o + (k + 1) % n, o + n + (k + 1) % n, o + n + k))
            M.append(0)
    bouts = []

    def pousser(a, d, l, ra, niv):
        for _ in range(2):
            b = a + d * l / 2
            branche(a, b, ra, ra * .8)
            a, ra = b, ra * .8
            d = d + r.normal(0, .13, 3)
            d /= np.linalg.norm(d)
        if niv == 0:
            bouts.append(a)
            return
        for _ in range(int(r.integers(3, 5))):
            e = d * .75 + r.normal(0, .62, 3) + [0, 0, .12]
            pousser(a, e / np.linalg.norm(e), l * r.uniform(.6, .82), ra * .62, niv - 1)
    pousser(np.array([0, 0, -.4]), np.array([0, 0, 1.0]), h * .42, .24, 3)
    n = max(8, 5200 // len(bouts))
    C = np.repeat(np.array(bouts), n, 0) + r.normal(0, .42, (n * len(bouts), 3))
    d1, d2 = r.normal(0, 1, C.shape), r.normal(0, 1, C.shape)
    d1 /= np.linalg.norm(d1, axis=1)[:, None]
    d2 -= d1 * (d1 * d2).sum(1)[:, None]
    d2 /= np.linalg.norm(d2, axis=1)[:, None]
    s = r.uniform(.10, .20, (len(C), 1))
    o = len(V)
    V = np.concatenate([np.array(V), np.stack([C - d1 * s, C - d2 * s * .5, C + d1 * s, C + d2 * s * .5], 1).reshape(-1, 3)])
    F = np.concatenate([np.array(F), o + np.arange(len(C) * 4).reshape(-1, 4)])
    me = maillage(nom, V, F, np.concatenate([M, np.ones(len(C))]))
    me.materials.append(ecorce)
    me.materials.append(feuille)
    return me


def vegetation(p, coll):
    r = np.random.default_rng(p["graine"] + 3)
    ec, fe = mat_simple("MAT_ecorce", (0.075, 0.055, 0.04), .95), mat_simple("MAT_feuille", (0.060, 0.085, 0.020), .55, feuille=True)
    modeles = [arbre(f"arbre_{k}", 50 + k, ec, fe, coll, h) for k, h in enumerate((7.5, 9.0, 10.5, 6.0))]
    bat, n = terrain.batiments(p), 0
    for _ in range(9000):
        x, y = r.uniform(52, 640), r.uniform(-250, 250)
        w = float(terrain.demi_vallee(x))
        versant = abs(y) - w
        if versant < 3 and (r.random() > .16 or terrain.dist_canal(x, y) < 3.5 or abs(y - terrain.axe_riviere(x)) < 21 or abs(x - terrain.PONT_X) < 7
                            or abs(abs(y) - 46) < 5 or any(abs(x - b[0]) < b[2] + 2.5 and abs(y - b[1]) < b[3] + 2.5 for b in bat)):
            continue
        if versant > 85 or (versant > 3 and terrain.bruit(x, y, 60, 9) < -.25):
            continue
        ob = bpy.data.objects.new(f"ARBRE_{n:04d}", modeles[int(r.integers(4))])
        ob.location = (x, y, float(terrain.relief(x, y)))
        e = r.uniform(.7, 1.35)
        ob.scale = (e, e, e * r.uniform(.9, 1.15))
        ob.rotation_euler = (r.normal(0, .05), r.normal(0, .05), r.uniform(0, 6.28))
        coll.objects.link(ob)
        n += 1
        if n >= 1500:
            break
    return n


def construire(p, g, R, dossier):
    import os
    racine = collection("DECOR")
    c1, c2, c3, c4 = (collection(n, racine) for n in ("DECOR_sol", "DECOR_bati", "DECOR_blocs_barrage", "DECOR_vegetation"))
    beton = mat_beton()
    sol(p, c1, mat_terrain(os.path.join(dossier, "arrivee.exr"), p["zone"]))
    batir(p, c2, beton)
    _, n = barrage(p, g, R, c2, c3, beton)
    a = vegetation(p, c4)
    return n, a


def degager(p, plans, R):
    """Retire les arbres qui bouchent le champ des caméras."""
    P = [(np.array(fn(u, t0 + (t1 - t0) * u)[0]), np.array(fn(u, t0 + (t1 - t0) * u)[1])) for _, t0, t1, _, _, fn, _ in plans for u in np.linspace(0, 1, 7)]
    n = 0
    for ob in [o for o in bpy.data.objects if o.name.startswith("ARBRE_")]:
        q = np.array(ob.location[:2])
        for c, v in P:
            d = (v - c)[:2]
            k = np.clip((q - c[:2]) @ d / (d @ d), 0, .72)
            if np.linalg.norm(c[:2] + k * d - q) < 6.5 + 14 * k and c[2] + k * (v - c)[2] < ob.location.z + 13:
                bpy.data.objects.remove(ob)
                n += 1
                break
    return n


def lac(p, coll, mat):
    """Prolonge le lac en amont de la zone calculée ; son niveau suit la courbe d'inondation."""
    x0 = p["zone"]["x"][0]
    X, Y, F = grille(x0 - 400, x0 + .5, -330, 330, 12)
    ob = objet("EAU_lac", maillage("EAU_lac", np.column_stack([X.ravel(), Y.ravel(), 0 * X.ravel()]), F), coll, [mat])
    from .vfx import animer
    t = np.arange(0, p["duree"], 1 / p["images_par_seconde"])
    z = np.array([crue.niveau_lac(p, s) for s in t])
    animer(ob, 1, np.column_stack([0 * z, 0 * z, z]), None, 6)
    return ob
