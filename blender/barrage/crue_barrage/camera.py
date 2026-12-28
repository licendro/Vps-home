"""Découpage : sept plans calés sur la position réelle du front de vague."""
import math

import bpy
import numpy as np

from . import terrain
from .noeuds import collection
from .vfx import animer


def front(p, g, R):
    """Abscisse du front dans la rivière, image par image."""
    nb = len(R["u"])
    y = terrain.axe_riviere(g.x) if g.demo else np.full(g.nx, 0.0)
    x = np.zeros(nb)
    for f in range(nb):
        s = np.hypot(g.lire(R["u"][f], g.x, y), g.lire(R["v"][f], g.x, y))
        k = np.nonzero((s > 2.5) & (g.x > p["barrage"]["x"]))[0]
        x[f] = g.x[k[-1]] if len(k) else p["barrage"]["x"]
    x = np.maximum.accumulate(x)
    n = p["images_par_seconde"]
    return np.convolve(np.pad(x, n, "edge"), np.ones(2 * n + 1) / (2 * n + 1), "valid")


def doux(u):
    return u * u * (3 - 2 * u)


def plans(p, g, R):
    """Chaque plan : nom, début, fin (s), focale, ouverture, fonction(u, secondes) -> (position, cible), force du tremblement."""
    xf, ips = front(p, g, R), p["images_par_seconde"]
    ax = lambda x: float(terrain.axe_riviere(x)) if g.demo else 0.0
    b, d = p["barrage"]["x"], p["crue"]["debut_rupture"]
    F = lambda t: float(np.interp(t * ips, np.arange(len(xf)), xf))
    m = lambda a, c, u: tuple(np.array(a, float) * (1 - u) + np.array(c, float) * u)
    fin = p["duree"]
    # date où le front atteint le pont, pour y être au bon moment
    pont = float(np.argmax(xf > terrain.PONT_X - 6) / ips) if (xf > terrain.PONT_X).any() else d + 17
    return [
        ("01_calme_pied_du_barrage", 0, d + .1, 24, 4.0,
         lambda u, t: (m((b + 74, ax(b + 74) - 7, 3.2), (b + 62, ax(b + 62) - 4, 2.7), doux(u)), m((b, 2, 15), (b, 0, 19), u)), .15),
        ("02_rupture", d + .1, d + 3.6, 32, 2.8,
         lambda u, t: (m((b + 91, -45, 14), (b + 85, -46, 17.5), u), m((b + 4, -2, 14), (b + 18, 0, 10), doux(u))), 1.0),
        ("03_face_au_front", d + 3.6, d + 8.6, 22, 2.8,
         lambda u, t: ((F(t) + 40 - 13 * u, ax(F(t) + 40 - 13 * u) + 3.5, 6.2 + 1.6 * u), (F(t) - 14, ax(F(t) - 14), 7.0)), .9),
        ("04_suivi_aerien", d + 8.6, pont - 1.3, 30, 4.0,
         lambda u, t: ((F(t) + 26 + 16 * u, -78 + 22 * u, 40 - 8 * u), (F(t) - 14, ax(F(t)) + 4, 4)), .3),
        ("05_choc_sur_le_pont", pont - 1.3, pont + 3.7, 35, 2.0,
         lambda u, t: (m((terrain.PONT_X + 47, ax(terrain.PONT_X) + 15, 9.0), (terrain.PONT_X + 40, ax(terrain.PONT_X) + 17, 11.0), doux(u)),
                       m((terrain.PONT_X - 6, ax(terrain.PONT_X), 6), (terrain.PONT_X, ax(terrain.PONT_X), 7.5), u)), .9),
        ("06_entree_des_canaux", pont + 3.7, pont + 9.7, 28, 2.8,
         lambda u, t: (m((392, 79, 9.5), (372, 80, 13.0), doux(u)), m((300, 77, 3.0), (296, 70, 3.5), u)), .35),
        ("07_vallee_engloutie", pont + 9.7, fin, 26, 5.6,
         lambda u, t: (m((452, -22, 40), (500, -80, 112), doux(u)), m((300, -10, 4), (215, 6, 2), doux(u))), .12),
    ]


def secousse(n, ips, force, graine):
    r = np.random.default_rng(graine)
    t = np.arange(n) / ips
    s = np.zeros((n, 3))
    for k in range(3):
        for f, a in ((.35, .5), (.9, .28), (2.3, .12), (6.5, .05), (11, .025)):
            s[:, k] += a * (force if f > 2 else min(force, .5)) * np.sin(6.283 * f * t * r.uniform(.85, 1.15) + r.uniform(0, 6.28))
    return s


def installer(p, g, R):
    sc, ips, c = bpy.context.scene, p["images_par_seconde"], collection("CAMERAS")
    nb = len(R["u"])
    eau = np.where(R["hauteur"] > .05, R["surface"], -1e3)
    repere = bpy.data.objects.new("REPERE_camera", None)            # suit la caméra active : la brume lui fait face
    c.objects.link(repere)
    rep = np.zeros((nb, 3))
    infos = []
    for k, (nom, t0, t1, focale, ouv, fn, trem) in enumerate(plans(p, g, R)):
        a, z = int(round(t0 * ips)), min(int(round(t1 * ips)), nb)
        if z - a < 2:
            continue
        n = z - a
        P, V = np.zeros((n, 3)), np.zeros((n, 3))
        for i in range(n):
            P[i], V[i] = fn(i / (n - 1), (a + i) / ips)
        # jamais sous l'eau ni dans le sol
        for i in range(n):
            f = a + i
            bas = max(float(g.lire(g.nu, P[i, 0], P[i, 1])), float(max(g.lire(eau[f], P[i, 0] + q, P[i, 1] + w) for q in (-3, 0, 3) for w in (-3, 0, 3))))
            P[i, 2] = max(P[i, 2], bas + 2.0)
        q = np.pad(P[:, 2], 8, "edge")
        P[:, 2] = np.maximum(P[:, 2], np.convolve(q, np.ones(17) / 17, "valid"))
        s = secousse(n, ips, trem, p["graine"] + k)
        P += s * .22
        V += s[:, ::-1] * .035 * np.linalg.norm(V - P, axis=1)[:, None] * min(trem + .1, 1)
        cam = bpy.data.cameras.new(nom)
        cam.lens, cam.sensor_width, cam.clip_end = focale, 36, 4000
        cam.clip_start = .1
        cam.dof.use_dof = True
        cam.dof.aperture_fstop = ouv
        ob = bpy.data.objects.new(f"CAM_{nom}", cam)
        c.objects.link(ob)
        cible = bpy.data.objects.new(f"CIBLE_{nom}", None)
        c.objects.link(cible)
        cam.dof.focus_object = cible
        d = V - P
        rot = np.column_stack([np.arctan2(np.hypot(d[:, 0], d[:, 1]), -d[:, 2]), s[:, 0] * .02 * trem, np.unwrap(np.arctan2(d[:, 1], d[:, 0])) - math.pi / 2])
        animer(ob, a + 1, P, rot, 1)
        animer(cible, a + 1, V, None, 2)
        mk = sc.timeline_markers.new(nom, frame=a + 1)
        mk.camera = ob
        rep[a:z] = P
        infos.append(dict(nom=nom, debut=a + 1, fin=z, focale=focale, ouverture=ouv, position=P[n // 2].round(1).tolist()))
        if k == 0:
            sc.camera = ob
    animer(repere, 1, rep, None, 1)
    return repere, infos
