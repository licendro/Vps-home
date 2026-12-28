"""Calcul de la crue : équations de Saint-Venant (volumes finis HLL, fond et rives gérés proprement).

L'eau est décrite par une hauteur et une vitesse par case. Le volume est conservé : la vague ralentit,
contourne les bâtiments, entre dans les canaux et les remplit d'elle-même.
"""
import time

import numpy as np

G = 9.81
SEC = 0.02      # en dessous de 2 cm, la case est considérée sèche


def _flux(hl, ul, vl, bl, hr, ur, vr, br):
    """Flux HLL entre deux cases, avec reconstruction hydrostatique (Audusse)."""
    bm = np.maximum(bl, br)
    a = np.maximum(0, hl + bl - bm)
    b = np.maximum(0, hr + br - bm)
    ca, cb = np.sqrt(G * a), np.sqrt(G * b)
    sl = np.minimum(np.minimum(ul - ca, ur - cb), 0)
    sr = np.maximum(np.maximum(ul + ca, ur + cb), 0)
    d = np.maximum(sr - sl, 1e-6)
    qa, qb = a * ul, b * ur
    fh = (sr * qa - sl * qb + sl * sr * (b - a)) / d
    fu = (sr * (qa * ul + .5 * G * a * a) - sl * (qb * ur + .5 * G * b * b) + sl * sr * (qb - qa)) / d
    fv = np.where(fh > 0, fh * vl, fh * vr)
    return fh, fu + .5 * G * (hl * hl - a * a), fu + .5 * G * (hr * hr - b * b), fv


def _bord(c, cote, val=None):
    """Ajoute une case fantôme de chaque côté selon l'axe des x."""
    g = c[:, :1] if val is None else np.full_like(c[:, :1], val)
    d = c[:, -1:] if cote is None else np.full_like(c[:, -1:], cote)
    return np.concatenate([g, c, d], 1)


def breche(p, g, t):
    """Altitude du barrage à l'instant t (s) : la brèche s'ouvre du centre vers les bords."""
    b, c = p["barrage"], p["crue"]
    u = np.clip((t - c["debut_rupture"]) / c["duree_rupture"], 0, 1)
    demi = c["largeur_breche"] / 2
    e = np.abs(g.Y) / demi                                      # 0 au centre, 1 au bord
    local = np.clip((u * 1.6 - e * 0.6), 0, 1) ** 1.4 * (e < 1)
    return np.where(g.barrage, b["crete"] + (np.maximum(g.nu, b["pied"]) - b["crete"]) * local, g.sol)


def niveau_lac(p, t):
    c = p["crue"]
    q = np.array(c["courbe"], float)
    return c["hauteur_lac"] * np.interp(t - c["debut_rupture"], q[:, 0], q[:, 1])


def pas_de_temps(h, u, v, dx):
    s = (np.maximum(np.abs(u), np.abs(v)) + np.sqrt(G * h)).max()
    return 0.42 * dx / max(s, 1.0)


def avancer(p, g, e, dt, t):
    """Un pas de calcul. e = [h, hu, hv]."""
    h, hu, hv = e
    b = breche(p, g, t)
    m = h > SEC
    u = np.where(m, hu / np.maximum(h, SEC), 0)
    v = np.where(m, hv / np.maximum(h, SEC), 0)
    k = dt / g.dx
    seuil = p["crue"]["niveau_max_aval"]
    # sens x : mur en amont, déversoir en aval (retient l'eau jusqu'au niveau final voulu)
    H, U, V, B = _bord(h, 0.0), _bord(u, None, 0), _bord(v, None), _bord(b, None)
    B[:, -1] = np.maximum(B[:, -1], seuil)
    H[:, 0] = h[:, 0]
    fh, fl, fr, fv = _flux(H[:, :-1], U[:, :-1], V[:, :-1], B[:, :-1], H[:, 1:], U[:, 1:], V[:, 1:], B[:, 1:])
    fh[:, 0] = 0
    dh = -(fh[:, 1:] - fh[:, :-1])
    du = -(fl[:, 1:] - fr[:, :-1])
    dv = -(fv[:, 1:] - fv[:, :-1])
    # sens y : versants
    hy, uy, vy, by = (np.pad(c, ((1, 1), (0, 0)), "edge") for c in (h, u, v, b))
    gh, gl, gr, gu = _flux(hy[:-1], vy[:-1], uy[:-1], by[:-1], hy[1:], vy[1:], uy[1:], by[1:])
    gh[0] = gh[-1] = 0
    dh -= gh[1:] - gh[:-1]
    dv -= gl[1:] - gr[:-1]
    du -= gu[1:] - gu[:-1]
    h2 = np.maximum(h + k * dh, 0)
    hu2, hv2 = hu + k * du, hv + k * dv
    # frottement du fond, implicite donc toujours stable
    q = np.maximum(h2, SEC)
    vit = np.sqrt((hu2 / q) ** 2 + (hv2 / q) ** 2)
    fr = 1 + dt * G * p["crue"]["rugosite"] ** 2 * vit / q ** (4 / 3)
    sec = h2 < SEC
    hu2, hv2 = np.where(sec, 0, hu2 / fr), np.where(sec, 0, hv2 / fr)
    # niveau du lac imposé par la courbe d'inondation
    lac = np.maximum(niveau_lac(p, t) - b, 0)
    amont = g.lac & (g.X < p["barrage"]["x"] - 16)
    h2 = np.where(amont, lac, h2)
    return [h2, hu2, hv2], b


def transporter(c, u, v, dt, dx):
    """Déplace une carte (écume) avec le courant."""
    ny, nx = c.shape
    j, i = np.mgrid[0:ny, 0:nx].astype(np.float32)
    i = np.clip(i - u * dt / dx, 0, nx - 1.001)
    j = np.clip(j - v * dt / dx, 0, ny - 1.001)
    a, b = i.astype(int), j.astype(int)
    s, r = i - a, j - b
    return (c[b, a] * (1 - s) + c[b, a + 1] * s) * (1 - r) + (c[b + 1, a] * (1 - s) + c[b + 1, a + 1] * s) * r


def flou(c, n=1):
    for _ in range(n):
        q = np.pad(c, 1, "edge")
        c = (4 * c + q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:]) / 8
    return c


def calculer(p, g, nb, journal=print):
    """Renvoie les cartes image par image : surface, hauteur, u, v, ecume, front."""
    ips, c = p["images_par_seconde"], p["crue"]
    # « vitesse » étire le temps du calcul ; la rupture et la courbe restent aux dates de l'animation
    img = np.arange(nb) / ips
    v = c["vitesse"]
    v = np.interp(img, *np.array(v, float).T) if isinstance(v, (list, tuple)) else np.full(nb, float(v))
    reel = np.concatenate([[0], np.cumsum((v[1:] + v[:-1]) / 2 / ips)])
    b = breche(p, g, 0)
    h = np.maximum(c["niveau_initial"] - g.sol, 0)
    h = np.where(g.lac, np.maximum(c["hauteur_lac"] - b, 0), h)
    h[g.barrage] = 0
    e = [h, np.zeros_like(h), np.zeros_like(h)]
    ecume = np.zeros_like(h)
    noms = ("surface", "hauteur", "u", "v", "ecume", "front")
    R = {k: np.zeros((nb,) + h.shape, np.float32) for k in noms}
    t, t0, pas = 0.0, time.time(), 0
    horloge = lambda s: np.interp(s, reel, img)
    for f in range(nb):
        cible = reel[f]
        avant = e[0].copy()
        debut = t
        while t < cible - 1e-9:
            m = e[0] > SEC
            u = np.where(m, e[1] / np.maximum(e[0], SEC), 0)
            v = np.where(m, e[2] / np.maximum(e[0], SEC), 0)
            dt = min(pas_de_temps(e[0], u, v, g.dx), cible - t)
            t += dt
            e, b = avancer(p, g, e, dt, horloge(t))
            pas += 1
        h = e[0]
        m = h > SEC
        q = np.maximum(h, 0.15)
        u, v = np.where(m, e[1] / q, 0), np.where(m, e[2] / q, 0)
        s = np.hypot(u, v)
        ds = max(t - debut, 1e-6)
        # front : l'eau monte vite et avance vite
        montee = np.maximum(h - avant, 0) / ds
        front = np.clip(montee / 2.2, 0, 1) * np.clip(s / 5, 0, 1)
        # écume : front, ressauts (pente de surface), cisaillement autour des obstacles
        z = h + b
        zy, zx = np.gradient(np.where(m, z, np.nan), g.dx)
        pente = np.nan_to_num(np.hypot(zx, zy))
        uy, _ = np.gradient(u, g.dx)
        _, vx = np.gradient(v, g.dx)
        tour = np.abs(vx - uy)
        source = 1.7 * front + 1.0 * np.clip(pente - .16, 0, .8) * np.clip((s - 2) / 5, 0, 1) + .35 * np.clip(tour - .9, 0, 1.5) * np.clip((s - 1) / 4, 0, 1)
        ecume = transporter(ecume, u, v, ds, g.dx) if f else ecume
        ecume = np.clip(ecume * np.exp(-ds / p["ecume"]["duree_vie"]) + source * ds * 2.0 * p["ecume"]["intensite"], 0, 1) * m
        for k, a in zip(noms, (z, h, u, v, ecume, front)):
            R[k][f] = a
        if f % 48 == 0:
            journal(f"  crue : image {f}/{nb}, {pas} pas, {time.time() - t0:.0f} s, vitesse max {s.max():.1f} m/s")
    R["temps_reel"] = reel.astype(np.float32)
    R["sol"] = np.where(g.barrage, breche(p, g, 1e9), g.sol).astype(np.float32)
    return R
