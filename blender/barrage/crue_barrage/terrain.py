"""Relief de la zone : vallée de démonstration, ou relief lu sur les objets de la scène."""
import numpy as np


def lisse(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- tracé de la démonstration
def axe_riviere(x):
    return 12 * np.sin((np.asarray(x) - 40) / 62.0)


CANAUX = [  # points du tracé, demi-largeur
    ([(150, None), (150, 78), (500, 78)], 5.5),
    ([(222, None), (222, -84), (500, -84)], 5.5),
    ([(330, 78), (330, -84)], 4.0),
    ([(420, 78), (420, None)], 4.0),
]
PONT_X = 275.0                  # pont routier au-dessus de la rivière
PILES_Y = (-9.0, 0.0, 9.0)      # piles, autour de l'axe de la rivière


def segments():
    for pts, larg in CANAUX:
        q = [(x, float(axe_riviere(x)) if y is None else y) for x, y in pts]
        for a, b in zip(q[:-1], q[1:]):
            yield a, b, larg


def dist_seg(x, y, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = np.clip(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1)
    return np.hypot(x - a[0] - t * dx, y - a[1] - t * dy)


def dist_canal(x, y):
    """Distance au bord du canal le plus proche (négative à l'intérieur)."""
    d = np.full(np.broadcast(x, y).shape, 1e9)
    for a, b, l in segments():
        d = np.minimum(d, dist_seg(x, y, a, b) - l)
    return d


def bruit(x, y, e, graine=0):
    """Bruit doux, périodique, sans dépendance."""
    r = np.random.default_rng(graine)
    s = np.zeros(np.broadcast(x, y).shape)
    for k in range(14):
        a, f, p = r.uniform(0, 6.28), (1.9 ** (k // 4)) / e, r.uniform(0, 6.28)
        s = s + np.sin((x * np.cos(a) + y * np.sin(a)) * f * 6.28 + p) / (1.9 ** (k // 4))
    return s / 5.0


def demi_vallee(x):
    return 50 + 72 * lisse(45, 175, x)


def relief(x, y, canaux=True):
    """Altitude du sol nu (sans barrage ni bâtiments) en tout point."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    plaine = 4.8 - 0.0032 * (x - 40) + 0.18 * bruit(x, y, 90, 1)
    w = demi_vallee(x)
    hors = np.maximum(np.abs(y) - w, 0)
    versant = 0.95 * hors ** 1.13 * (1 + 0.22 * bruit(x, y, 55, 2)) + 1.3 * bruit(x, y, 16, 3) * lisse(2, 14, hors)
    z = plaine + versant
    r = np.abs(y - axe_riviere(x))
    lit = 0.35 * bruit(x, y, 26, 4)
    z = np.where(r < 24, np.minimum(z, lit + (z - lit) * lisse(11, 21, r)), z)
    if canaux:
        d = dist_canal(x, y)
        fond = 0.9 + 0.1 * bruit(x, y, 20, 5)
        dans = (d < 0.35) & (z > fond)
        z = np.where(dans, fond + (z - fond) * lisse(-0.15, 0.35, d), z)
    return z


def batiments(p):
    """Emprises (x, y, demi-largeur x, demi-largeur y, hauteur, type) hors eau et hors routes."""
    r = np.random.default_rng(p["graine"])
    sortie = []
    for _ in range(1500):
        x, y = r.uniform(125, 462), r.uniform(-116, 116)
        ex, ey, h = r.uniform(6, 13), r.uniform(5, 9), r.choice([6.5, 8, 10, 13], p=[.35, .35, .2, .1])
        cx = np.linspace(x - ex, x + ex, 5)[:, None]
        cy = np.linspace(y - ey, y + ey, 5)[None]
        if dist_canal(cx, cy).min() < 5.5 or np.abs(cy - axe_riviere(cx)).min() < 28:
            continue
        if np.abs(cx - PONT_X).min() < 8 or (np.abs(cy) - demi_vallee(cx)).max() > -4:
            continue
        if any(abs(x - b[0]) < ex + b[2] + 5 and abs(y - b[1]) < ey + b[3] + 5 for b in sortie):
            continue
        sortie.append((x, y, ex, ey, float(h), int(r.integers(3))))
        if len(sortie) >= 46:
            break
    return sortie


# ---------------------------------------------------------------- grille de calcul
class Grille:
    """Cartes 2D [ligne y, colonne x], valeurs au centre des cases."""

    def __init__(self, p):
        z = p["zone"]
        self.dx = float(z["maille"])
        self.x0, self.y0 = z["x"][0], z["y"][0]
        self.nx = int(round((z["x"][1] - z["x"][0]) / self.dx))
        self.ny = int(round((z["y"][1] - z["y"][0]) / self.dx))
        self.x = self.x0 + (np.arange(self.nx) + 0.5) * self.dx
        self.y = self.y0 + (np.arange(self.ny) + 0.5) * self.dx
        self.X, self.Y = np.meshgrid(self.x, self.y)
        self.sol = None             # altitude vue par l'eau, obstacles compris
        self.nu = None              # altitude du sol, sans obstacles
        self.obstacle = np.zeros((self.ny, self.nx), bool)

    def lire(self, carte, x, y):
        """Valeur interpolée d'une carte en des points quelconques."""
        i = np.clip((np.asarray(x) - self.x0) / self.dx - 0.5, 0, self.nx - 1.001)
        j = np.clip((np.asarray(y) - self.y0) / self.dx - 0.5, 0, self.ny - 1.001)
        a, b = i.astype(int), j.astype(int)
        u, v = i - a, j - b
        c = carte
        return (c[b, a] * (1 - u) + c[b, a + 1] * u) * (1 - v) + (c[b + 1, a] * (1 - u) + c[b + 1, a + 1] * u) * v


def _hauteur_objets(noms, g, defaut):
    """Altitude la plus haute d'un groupe d'objets, par lancer de rayons vertical."""
    import bpy
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get()
    z = np.full(g.X.shape, defaut, float)
    for nom in noms:
        ob = bpy.data.objects.get(nom)
        if ob is None:
            raise ValueError(f"objet introuvable dans la scène : {nom}")
        me = ob.evaluated_get(dg).to_mesh()
        me.transform(ob.matrix_world)
        bvh = BVHTree.FromPolygons([v.co[:] for v in me.vertices], [q.vertices[:] for q in me.polygons])
        c = np.array([v.co[:] for v in me.vertices])
        lo, hi = c.min(0) - g.dx, c.max(0) + g.dx
        for j in np.nonzero((g.y > lo[1]) & (g.y < hi[1]))[0]:
            for i in np.nonzero((g.x > lo[0]) & (g.x < hi[0]))[0]:
                t = bvh.ray_cast(Vector((g.x[i], g.y[j], hi[2] + 10)), Vector((0, 0, -1)))[0]
                if t is not None:
                    z[j, i] = max(z[j, i], t.z)
        ob.evaluated_get(dg).to_mesh_clear()
    return z


def preparer(p):
    g = Grille(p)
    zone = p["zone"]
    g.demo = not zone["objets_terrain"]
    if g.demo:
        # moyenne de 9 points par case : les bords de canaux restent nets
        o = (np.arange(3) - 1) * g.dx / 3
        g.nu = np.mean([relief(g.X + a, g.Y + b) for a in o for b in o], axis=0)
        g.sol = g.nu.copy()
        for x, y, ex, ey, h, _ in batiments(p):
            m = (np.abs(g.X - x) < ex) & (np.abs(g.Y - y) < ey)
            g.sol[m] += h
            g.obstacle |= m
        for dy in PILES_Y:
            m = np.hypot(g.X - PONT_X, (g.Y - axe_riviere(PONT_X) - dy)) < max(1.5, g.dx)
            g.sol[m] = 14
            g.obstacle |= m
    else:
        g.nu = _hauteur_objets(zone["objets_terrain"], g, -50.0)
        g.sol = g.nu.copy()
    for noms, haut in ((zone["objets_obstacles"], False), (zone["objets_masque"], True)):
        if noms:
            z = _hauteur_objets(noms, g, -1e3)
            m = z > g.nu + 0.2
            g.sol[m] = 200.0 if haut else np.maximum(g.sol, z)[m]
            g.obstacle |= m
    b = p["barrage"]
    g.barrage = np.abs(g.X - b["x"]) <= max(b["epaisseur"] / 2, g.dx)
    g.lac = g.X < b["x"] - b["epaisseur"] / 2
    if g.demo:
        g.nu[g.lac] = np.minimum(g.nu, np.maximum(3.0, g.nu))[g.lac]
    return g
