"""Écrit la crue sous forme de cartes : une image par temps, lue par Blender et réutilisable dans un jeu.

  cartes/eau/eau_0001.exr   R = altitude de la surface (m), G = profondeur (m), B = écume (0 à 1)
  cartes/vit/vit_0001.exr   R, G = vitesse x, y (m/s), B = front de vague (0 à 1)
  cartes/arrivee.exr        R = seconde d'arrivée de l'eau, G = altitude maximale, B = altitude du sol
"""
import json
import os

import bpy
import numpy as np

from . import crue, terrain


def ecrire_exr(chemin, canaux):
    ny, nx = canaux[0].shape
    im = bpy.data.images.new("_carte", nx, ny, float_buffer=True, alpha=False, is_data=True)
    q = np.ones((ny, nx, 4), np.float32)
    for k, c in enumerate(canaux):
        q[..., k] = c
    im.pixels.foreach_set(q.ravel())
    im.filepath_raw = chemin
    im.file_format = "OPEN_EXR"
    im.use_half_precision = False           # 32 bits : sinon la surface fait des marches
    im.save()
    bpy.data.images.remove(im)


def prolonger(z, mouille, limite, fond, bloque, tours=5):
    """Prolonge la surface sous les berges et dans les murs : la ligne d'eau suit alors le vrai relief, sans dentelure."""
    s = np.where(mouille, z, 0.0)
    w = mouille.astype(float)
    for _ in range(tours):
        a, b = np.pad(s * (w > 0), 1), np.pad((w > 0).astype(float), 1)
        som = sum(np.roll(np.roll(a, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1))[1:-1, 1:-1]
        nb = sum(np.roll(np.roll(b, i, 0), j, 1) for i in (-1, 0, 1) for j in (-1, 0, 1))[1:-1, 1:-1]
        neuf = (w == 0) & (nb > 0) & ~bloque
        s = np.where(neuf, som / np.maximum(nb, 1), s)
        w = np.where(neuf, 1, w)
    # sol plus bas que l'eau voisine = bord du front : la nappe plonge sous le sol
    return np.where(mouille, z, np.where(w > 0, np.minimum(s, limite), fond))


def lisser_chocs(p, g, R):
    """Rabote les pics d'eau d'une seule case contre les murs et garde l'eau sous le tablier du pont."""
    o = np.pad(g.obstacle & ~g.barrage, 3)
    pres = np.zeros_like(o)
    for i in range(-3, 4):
        for j in range(-3, 4):
            pres |= np.roll(np.roll(o, i, 0), j, 1)
    pres = pres[3:-3, 3:-3]
    dx = np.abs(g.X - terrain.PONT_X)
    y0 = float(terrain.axe_riviere(terrain.PONT_X))
    pont = (dx < 8) & (np.abs(g.Y - y0) < 30)
    dessous = 3.9 + 2.6 * np.clip(np.sin(np.clip((g.Y - y0 + 30) / 60, 0, 1) * np.pi), 0, 1) ** .8 - .15
    for f in range(len(R["surface"])):
        z, m = R["surface"][f], (R["hauteur"][f] > .05).astype(np.float32)
        moy = crue.flou(z * m, 4) / np.maximum(crue.flou(m, 4), 1e-3)
        z = np.where(pres & (m > 0), np.minimum(z, moy + .7), z)
        if g.demo:
            q = pont & (m > 0) & ~g.obstacle
            if q.any():             # si la rivière entière dépasse le tablier, l'eau passe franchement dessus
                z = np.where(q, np.minimum(z, np.maximum(dessous, np.median(z[q]))), z)
        R["surface"][f] = z


def tourbillons(p, g, R, piles):
    """Allée de tourbillons derrière chaque pile : creux en spirale emportés par le courant."""
    ips, nb = p["images_par_seconde"], len(R["surface"])
    rng = np.random.default_rng(p["graine"])
    dt = np.gradient(R["temps_reel"])
    actifs, attente = [], [0.0] * len(piles)
    for f in range(nb):
        for k, (x, y, r) in enumerate(piles):
            u, v = g.lire(R["u"][f], x + 3 * r, y), g.lire(R["v"][f], x + 3 * r, y)
            s = float(np.hypot(u, v))
            attente[k] -= dt[f] * s
            if s > 1.5 and attente[k] <= 0:
                attente[k] = 9 * r
                cote = 1 if len(actifs) % 2 else -1
                actifs.append([x + 2.5 * r, y + cote * r, 0.0, cote, r * rng.uniform(1.6, 2.6)])
        dz, dm = np.zeros_like(g.X), np.zeros_like(g.X)
        for q in actifs:
            q[0] += float(g.lire(R["u"][f], q[0], q[1])) * dt[f] * .75
            q[1] += float(g.lire(R["v"][f], q[0], q[1])) * dt[f] * .75
            q[2] += dt[f]
            force = min(q[2] / .6, 1) * np.exp(-q[2] / 4)
            X, Y = g.X - q[0], g.Y - q[1]
            d = np.hypot(X, Y) / q[4]
            puits = np.exp(-d * d)
            dz -= .75 * force * puits
            dm += force * np.exp(-(d / 1.7) ** 2) * (.5 + .5 * np.cos(2 * np.arctan2(Y, X) - q[3] * 5 * d - q[3] * 4 * q[2]))
        actifs = [q for q in actifs if q[2] < 10 and q[0] < g.x[-1] - 5]
        m = R["hauteur"][f] > 1.0
        R["surface"][f] += np.where(m, dz, 0)
        R["ecume"][f] = np.clip(R["ecume"][f] + np.where(m, .8 * dm, 0), 0, 1)


def ecrire(p, g, R, dossier, journal=print):
    for k in ("eau", "vit"):
        os.makedirs(os.path.join(dossier, k), exist_ok=True)
    nb = len(R["surface"])
    arrivee = np.full(g.X.shape, 1e4, np.float32)
    haut = np.full(g.X.shape, -1e3, np.float32)
    for f in range(nb):
        h = R["hauteur"][f]
        m = h > .05
        arrivee[m & (arrivee > 9e3)] = f / p["images_par_seconde"]
        haut = np.where(m, np.maximum(haut, R["surface"][f]), haut)
        sol = np.where(g.barrage, crue.breche(p, g, f / p["images_par_seconde"]), g.sol)
        # dans un bâtiment la nappe continue droit ; dans le barrage intact elle s'arrête au milieu du mur
        limite = np.where(g.obstacle & ~g.barrage, 1e3, sol - .25)
        coeur = g.barrage & ~m & (g.X > p["barrage"]["x"] - 1) & (sol > p["barrage"]["pied"] + 1)
        z = prolonger(R["surface"][f], m, limite, g.nu - 1.0, coeur)
        ecrire_exr(os.path.join(dossier, "eau", f"eau_{f + 1:04d}.exr"), (z, crue.flou(h, 1), crue.flou(R["ecume"][f], 1)))
        ecrire_exr(os.path.join(dossier, "vit", f"vit_{f + 1:04d}.exr"), (R["u"][f], R["v"][f], crue.flou(R["front"][f], 1)))
        if f % 240 == 0:
            journal(f"  cartes : {f}/{nb}")
    ecrire_exr(os.path.join(dossier, "arrivee.exr"), (arrivee, haut, g.nu.astype(np.float32)))


def niveaux_jeu(p, g, R, chemin, case=40.0):
    """Niveau d'eau par carré de terrain toutes les demi-secondes : de quoi piloter des nappes d'eau dans un jeu."""
    pas = max(1, p["images_par_seconde"] // 2)
    n = max(1, int(round(case / g.dx)))
    zones = []
    for j in range(0, g.ny - n // 2, n):
        for i in range(0, g.nx - n // 2, n):
            h, z = R["hauteur"][::pas, j:j + n, i:i + n], R["surface"][::pas, j:j + n, i:i + n]
            m = h > .1
            if not m.any():
                continue
            nb = m.sum((1, 2))
            q = np.where(nb > 0, (z * m).sum((1, 2)) / np.maximum(nb, 1), -100)
            zones.append({"min": [round(float(g.x0 + i * g.dx), 1), round(float(g.y0 + j * g.dx), 1)],
                          "max": [round(float(g.x0 + min(i + n, g.nx) * g.dx), 1), round(float(g.y0 + min(j + n, g.ny) * g.dx), 1)],
                          "niveaux": [round(float(a), 2) for a in q]})
    with open(chemin, "w", encoding="utf-8") as f:
        json.dump({"pas_secondes": pas / p["images_par_seconde"], "sec": -100, "zones": zones}, f)
    return len(zones)
