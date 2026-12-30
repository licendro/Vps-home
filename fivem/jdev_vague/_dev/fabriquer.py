"""Fabrique les modèles 3D de la vague pour GTA V : fichiers XML + textures, à convertir ensuite avec convertir/.

    python fabriquer.py dossier_de_sortie
Repère d'un modèle : x = largeur, y = sens de la marche, z = hauteur ; l'origine est au pied de la vague, au sol.
"""
import os
import pickle
import sys

import numpy as np

IMAGES = 32          # modèles par boucle
LARGE = 30.0         # largeur d'une tranche centrale (se répète sans couture)
BORD = 16.0          # largeur d'un bord arrondi
ARRIERE = 70.0       # longueur du corps animé
NAPPE = 60.0         # longueur d'un morceau d'eau derrière la vague
PLAT = 5.0           # hauteur de l'eau derrière la vague
PER = 16.0           # l'écume glisse de PER mètres par boucle, d'où une boucle parfaite
rng = np.random.default_rng(5)


# ------------------------------------------------------------------ bruit répétable
_reseaux = {}


def bruit1(x, y, nx, ny, graine):
    """Bruit lissé, périodique : x et y en périodes (0 à 1 = un tour), nx × ny cases."""
    k = (nx, ny, graine)
    if k not in _reseaux:
        _reseaux[k] = np.random.default_rng(graine * 1009 + nx * 31 + ny).random((nx, ny)) * 2 * np.pi
    A = _reseaux[k]
    x, y = np.asarray(x, float) * nx, np.asarray(y, float) * ny
    i, j = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = x - i, y - j
    s = lambda t: t * t * t * (t * (t * 6 - 15) + 10)

    def g(a, b):
        q = A[(i + a) % nx, (j + b) % ny]
        return np.cos(q) * (fx - a) + np.sin(q) * (fy - b)
    u, v = s(fx), s(fy)
    return 1.5 * ((g(0, 0) * (1 - u) + g(1, 0) * u) * (1 - v) + (g(0, 1) * (1 - u) + g(1, 1) * u) * v)


def fbm(x, y, nx, ny, graine, octaves=4, crete=False):
    """crete=True : bosses rondes séparées de creux, comme de l'écume."""
    s, a = 0, 1.0
    for o in range(octaves):
        b = bruit1(x, y, nx << o, ny << o, graine + o)
        s = s + a * ((2 * np.abs(b)) if crete else b)
        a *= .5
    return s


lisse = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

# ------------------------------------------------------------------ profil de la vague (y vers l'avant, z)
CLES = np.array([(3.4, -.6), (2.4, .35), (.9, 1.0), (-.9, 2.3), (-2.0, 4.0), (-2.1, 5.7), (-1.0, 7.1), (.7, 7.7), (1.9, 7.5), (2.3, 7.95), (1.5, 8.75), (-.8, 9.35), (-4.5, 9.2),
                 (-10, 8.2), (-18, 7.1), (-28, 6.2), (-40, 5.55), (-55, 5.2), (-62, 4.9), (-ARRIERE, 3.4)])


def courbe(P, n):
    """Catmull-Rom, points serrés devant et plus écartés derrière."""
    Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    t = np.linspace(0, len(P) - 1 - 1e-9, 4000)
    i = t.astype(int)
    f = (t - i)[:, None]
    a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]
    C = .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f ** 2 + (3 * b - a - 3 * c + d) * f ** 3)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
    dens = np.interp(s, [0, 16, 30, 60, s[-1]], [2.6, 2.6, 1.5, .8, .5])          # points par mètre
    q = np.concatenate([[0], np.cumsum((dens[1:] + dens[:-1]) / 2 * np.diff(s))])
    r = np.interp(np.linspace(0, q[-1], n), q, s)
    return np.column_stack([np.interp(r, s, C[:, k]) for k in (0, 1)]), r


NV = 84
PROFIL, ARC = courbe(CLES, NV)
i_crete = int(np.argmax(PROFIL[:, 1]))


def corps(k, partie):
    """Forme de la vague à l'image k. partie : c (centre), g (bord gauche, x < 0), d (bord droit)."""
    t = k / IMAGES
    larg, nu = (LARGE, 46) if partie == "c" else (BORD, 24)
    xs = np.linspace(-larg / 2, larg / 2, nu + 1)
    X, S = np.meshgrid(xs, ARC, indexing="ij")
    # coordonnée de bruit continue d'une tranche à l'autre
    xb = {"c": X, "g": X - LARGE / 2 - BORD / 2, "d": X + LARGE / 2 + BORD / 2}[partie] / LARGE
    f = 1.0 if partie == "c" else np.sqrt(np.clip(1 - np.clip({"g": -X, "d": X}[partie] / BORD + .5, 0, 1) ** 2.2, 0, 1))
    Y, Z = np.broadcast_to(PROFIL[:, 0], X.shape).copy(), np.broadcast_to(PROFIL[:, 1], X.shape).copy()
    # la lèvre avance et recule, la crête monte et descend selon la largeur et le temps
    ond = bruit1(xb, t, 5, 2, 41) + .6 * bruit1(xb, t * 1.0, 9, 3, 42)
    lev = np.exp(-((S - ARC[i_crete] + 3.2) / 3.0) ** 2)
    Y += lev * (1.1 * ond - .35)
    Z += (.95 * bruit1(xb, t, 4, 2, 43) + .5 * bruit1(xb, t, 9, 2, 44)) * lisse(3, ARC[i_crete], S) * (1 - lisse(ARC[i_crete] + 6, ARC[i_crete] + 34, S))
    Y += 1.3 * bruit1(xb, t, 6, 2, 45) * (1 - lisse(0, 7, S))                      # pied irrégulier
    # normale du profil, pour pousser le bouillonnement vers l'extérieur
    d = np.gradient(PROFIL, axis=0)
    n = np.column_stack([-d[:, 1], d[:, 0]])
    n /= np.linalg.norm(n, axis=1)[:, None]
    n *= np.sign((n * (PROFIL - np.array([-6, 3]))).sum(1))[:, None]
    n[PROFIL[:, 0] < -6] = (0, 1)
    glisse, glisse2 = S / PER - t, S / PER - 2 * t
    bou = .6 * fbm(xb, glisse, 10, 6, 7, 3, True) + .5 * fbm(xb, glisse2, 7, 4, 17, 3, True) - .55
    amp = np.interp(ARC, [0, 2, 6, ARC[i_crete], ARC[i_crete] + 12, ARC[i_crete] + 40, ARC[-1]], [.5, 1.25, .55, 1.15, .85, .35, .22])
    Y += n[:, 0] * bou * amp
    Z += n[:, 1] * bou * amp
    # écume : totale devant, en plaques derrière
    base = np.interp(ARC, [0, ARC[i_crete], ARC[i_crete] + 7, ARC[i_crete] + 22, ARC[i_crete] + 48, ARC[-1]], [1.02, 1.0, .92, .66, .42, .34])
    E = base + .26 * fbm(xb, glisse, 6, 3, 27, 3) + .22 * (bou + .1)
    creux = np.exp(-((S - ARC[i_crete] + 8.0) / 2.0) ** 2)                          # sous la lèvre : eau sombre visible
    E -= .30 * creux
    paroi = lisse(ARC[i_crete] - 11.5, ARC[i_crete] - 9.5, S) * (1 - lisse(ARC[i_crete] - 7.6, ARC[i_crete] - 6.0, S))
    E = np.where(paroi + .35 * fbm(xb, glisse, 11, 5, 37, 2) > .55, -1, E)          # -1 : paroi d'eau striée
    if partie != "c":
        Z = np.where(Z > -.6, (Z + .6) * f - .6, Z)
        Y = Y - (1 - f) * 11.0 * (1 - lisse(ARC[i_crete], ARC[-1], S))
    U, V = xb * LARGE / 7.5, glisse * PER / 8.0
    return np.stack([X, Y, Z], -1), np.stack([U, V], -1), E


def nappe(partie, queue):
    """Eau derrière la vague. queue : dernier morceau, qui descend jusqu'au sol."""
    larg, nu = (LARGE, 30) if partie == "c" else (BORD, 16)
    x, y = np.linspace(-larg / 2, larg / 2, nu + 1), np.linspace(0, -NAPPE, 49)
    X, Y = np.meshgrid(x, y, indexing="ij")
    xb = {"c": X, "g": X - LARGE / 2 - BORD / 2, "d": X + LARGE / 2 + BORD / 2}[partie] / LARGE
    h = fbm(xb, Y / NAPPE, 6, 12, 60, 4) * .3 + bruit1(xb, Y / NAPPE, 3, 5, 66) * .5
    h = h * lisse(0, 5, -Y) * lisse(0, 5, NAPPE + Y)              # bords plats : les morceaux se raccordent exactement
    Z = PLAT - .35 + h
    if partie != "c":
        Z = (Z + .6) * np.sqrt(np.clip(1 - np.clip({"g": -X, "d": X}[partie] / BORD + .5, 0, 1) ** 2.2, 0, 1)) - .6
    if queue:
        Z = (Z + .6) * (1 - lisse(0, NAPPE, -Y)) - .6
    E = .30 + .42 * fbm(xb, Y / NAPPE, 2, 4, 70, 4) + .10 * h
    return np.stack([X, Y, Z], -1), np.stack([xb * LARGE / 7.5, Y / 7.5], -1), E


# ------------------------------------------------------------------ maillage
def normales(P):
    a, b = np.gradient(P, axis=0), np.gradient(P, axis=1)
    n = np.cross(a, b)
    n /= np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9)
    return n * (1 if n[..., 2].mean() > 0 else -1), a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)


NIV = 5


def morceaux(P, UV, E, NT=None):
    """Range les faces par niveau d'écume : un matériau par niveau, tous tirés du même motif, donc sans couture visible."""
    nu, nv = P.shape[:2]
    N, T = NT or normales(P)
    ii = np.arange(nu * nv).reshape(nu, nv)
    q = np.stack([ii[:-1, :-1], ii[1:, :-1], ii[1:, 1:], ii[:-1, 1:]], -1).reshape(-1, 4)
    p, n = P.reshape(-1, 3), N.reshape(-1, 3)
    g = np.cross(p[q[:, 1]] - p[q[:, 0]], p[q[:, 2]] - p[q[:, 0]])
    if (g * n[q[:, 0]]).sum() < 0:
        q = q[:, ::-1]
    bord = np.linalg.norm(np.cross(p[q[:, 2]] - p[q[:, 0]], p[q[:, 3]] - p[q[:, 1]]), axis=1) > 1e-4
    q = q[bord]
    e = E.reshape(-1)[q].mean(1)
    niv = np.clip(np.digitize(e, [.36, .56, .76, .94]), 0, NIV - 1)
    niv[(E.reshape(-1)[q] < 0).sum(1) >= 2] = NIV
    r = []
    for k in range(NIV + 1):
        f = q[niv == k]
        if not len(f):
            continue
        tri = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])
        u, inv = np.unique(tri, return_inverse=True)
        t = np.column_stack([T.reshape(-1, 3)[u], np.ones(len(u))])
        r.append((f"vague_ecume{k}" if k < NIV else "vague_paroi", p[u], n[u], UV.reshape(-1, 2)[u], t, inv.reshape(-1, 3)))
    return r


def rideaux(P, UV, k, partie):
    """Voiles d'embruns : au-dessus de la crête, au pied de la vague et à la jonction avec le mur d'eau."""
    t = k / IMAGES
    r = []
    jonction = int(np.searchsorted(ARC, ARC[i_crete] - 11.8))                       # cache le passage de l'écume au mur d'eau
    for ligne, haut, recul, g in ((jonction, 2.6, -1.3, 86), (jonction + 2, 2.0, -.9, 87), (i_crete - 7, 3.2, 1.2, 83), (i_crete - 1, 4.8, 4.5, 80), (i_crete + 7, 4.2, 6.0, 81), (i_crete + 14, 3.4, 6.0, 84), (2, 2.6, -1.6, 85), (6, 4.2, .4, 82)):
        L = P[:, ligne]
        xb = UV[:, 0, 0] * 7.5 / LARGE
        fo = np.clip(L[:, 2] / max(L[:, 2].max(), .1), 0, 1) if partie != "c" else np.ones(len(L))
        a = np.clip(.8 + .55 * bruit1(xb, t, 4, 2, g) + .25 * bruit1(xb, t, 7, 3, g + 10), .3, 1.6) * fo * haut
        V, U, I, n = [], [], [], 4
        for j in range(n + 1):
            w = j / n
            V.append(np.column_stack([L[:, 0], L[:, 1] - recul * w ** 1.4 + 0, L[:, 2] - .5 + a * w]))
            U.append(np.column_stack([xb * LARGE / 10 + g * .37, np.full(len(L), .985 - .97 * w)]))
        V, U = np.array(V), np.array(U)
        nl = len(L)
        for j in range(n):
            for i in range(nl - 1):
                A, B, C, D = j * nl + i, j * nl + i + 1, (j + 1) * nl + i + 1, (j + 1) * nl + i
                I += [(A, B, C), (A, C, D), (A, C, B), (A, D, C)]
        r.append(("vague_embrun", V.reshape(-1, 3), np.tile([0, .35, .94], (V.shape[0] * nl, 1)), U.reshape(-1, 2), None, np.array(I)))
    P_ = np.concatenate([q[1] for q in r])
    dec = np.cumsum([0] + [len(q[1]) for q in r])
    return [("vague_embrun", P_, np.concatenate([q[2] for q in r]), np.concatenate([q[3] for q in r]), None, np.concatenate([q[5] + dec[i] for i, q in enumerate(r)]))]


def jupes(P, UV, E, partie, bouts):
    """Prolonge les bords extérieurs de 12 m sous terre : sur un sol en pente, on ne voit jamais sous l'eau. bouts : 0 = pied, -1 = fin."""
    N, T = normales(P)                      # lumière calculée sans les prolongements : aucun trait aux raccords

    def coller(axe, i):
        nonlocal P, UV, E, N, T
        N, T = (np.concatenate([np.take(q, [i], axe), q] if i == 0 else [q, np.take(q, [i], axe)], axe) for q in (N, T))
        p, u, e = (np.take(q, [i], axe).copy() for q in (P, UV, E))
        p[..., 2] -= 12.0
        u[..., 1 - (1 - axe)] += 12.0 / 7.5 * (1 if i else -1)
        o = [0, 1] if i == 0 else [1, 0]
        P, UV, E = (np.concatenate([(a, b)[k] for k in o], axe) for a, b in ((p, P), (u, UV), (e, E)))
    for i in bouts:
        coller(1, i)
    if partie != "c":
        coller(0, 0 if partie == "g" else -1)
    return P, UV, E, (N, T)


def derouler(P, UV, partie):
    """Texture non étirée sur les bords arrondis : on suit la longueur réelle au lieu de la largeur à plat."""
    if partie == "c":
        return UV
    d = np.diff(P, axis=0)
    a = np.concatenate([[0], np.cumsum(np.hypot(d[..., 0], d[..., 2]).mean(1))]) / 7.5
    U = UV.copy()
    U[..., 0] = (UV[0, 0, 0] + a if partie == "d" else UV[-1, 0, 0] - a[-1] + a)[:, None]
    return U


def tous():
    M = {}
    for p in "cgd":
        for k in range(IMAGES):
            P, UV, E = corps(k, p)
            if k == 0:
                U0 = derouler(P, UV, p)[..., 0]
            UD = np.stack([U0, UV[..., 1]], -1)
            M[f"jvague_{p}{k:02d}"] = morceaux(*jupes(P, UD, E, p, (0, -1))) + rideaux(P, UV, k, p)
        for q in (0, 1):
            N = nappe(p, q)
            M[f"jvague_{'queue' if q else 'nappe'}_{p}"] = morceaux(*jupes(N[0], derouler(N[0], N[1], p), N[2], p, (0, -1)))
    return M


# ------------------------------------------------------------------ textures
def dds(chemin, img):
    """Écrit une texture compressée (DXT1 sans transparence, DXT5 avec), avec toutes ses réductions."""
    a = img.shape[2] == 4
    H, W = img.shape[:2]
    corps_, q, niv = b"", img.astype(float), 0
    while True:
        h, w = q.shape[:2]
        b = np.pad(q, ((0, -h % 4), (0, -w % 4), (0, 0)), "edge")
        bh, bw = b.shape[0] // 4, b.shape[1] // 4
        b = b.reshape(bh, 4, bw, 4, -1).transpose(0, 2, 1, 3, 4).reshape(bh * bw, 16, -1)
        c = b[..., :3]
        m = c.mean(1, keepdims=True)
        d = c - m
        cov = np.einsum("nki,nkj->nij", d, d)
        ax = np.ones((len(c), 3))
        for _ in range(6):
            ax = np.einsum("nij,nj->ni", cov, ax) + 1e-6
            ax /= np.linalg.norm(ax, axis=1, keepdims=True)
        pr = np.einsum("nki,ni->nk", d, ax)
        hi, lo = m[:, 0] + ax * pr.max(1, keepdims=True), m[:, 0] + ax * pr.min(1, keepdims=True)

        def c565(v):
            v = np.clip(v, 0, 255)
            return (np.round(v[:, 0] / 255 * 31).astype(np.uint32) << 11) | (np.round(v[:, 1] / 255 * 63).astype(np.uint32) << 5) | np.round(v[:, 2] / 255 * 31).astype(np.uint32)

        def rgb(v):
            return np.stack([(v >> 11) * 255 / 31, ((v >> 5) & 63) * 255 / 63, (v & 31) * 255 / 31], -1)
        c0, c1 = c565(hi), c565(lo)
        c0, c1 = np.maximum(c0, c1), np.minimum(c0, c1)
        eg = c0 == c1
        c0, c1 = np.where(eg & (c0 < 65535), c0 + 1, c0), np.where(eg & (c0 == 65535), c1 - 1, c1)
        A, B = rgb(c0), rgb(c1)
        pal = np.stack([A, B, (2 * A + B) / 3, (A + 2 * B) / 3], 1)
        ix = ((c[:, :, None] - pal[:, None]) ** 2).sum(-1).argmin(-1).astype(np.uint32)
        bits = (ix << (2 * np.arange(16, dtype=np.uint32))).sum(1).astype(np.uint32)
        bloc = np.zeros(len(c), [("c0", "<u2"), ("c1", "<u2"), ("b", "<u4")])
        bloc["c0"], bloc["c1"], bloc["b"] = c0, c1, bits
        if a:
            al = b[..., 3]
            a0, a1 = np.ceil(al.max(1)).astype(int), np.floor(al.min(1)).astype(int)
            a0 = np.where(a0 == a1, np.minimum(a0 + 1, 255), a0)
            a1 = np.where(a0 == a1, a1 - 1, a1)
            pa = np.stack([a0, a1] + [((7 - i) * a0 + i * a1) / 7 for i in range(1, 7)], 1)
            ia = np.abs(al[:, :, None] - pa[:, None]).argmin(-1).astype(np.uint64)
            v = (ia << (3 * np.arange(16, dtype=np.uint64))).sum(1).astype(np.uint64)
            t = np.zeros((len(c), 16), np.uint8)
            t[:, 0], t[:, 1] = a0, a1
            t[:, 2:8] = v.view(np.uint8).reshape(-1, 8)[:, :6]
            t[:, 8:] = np.frombuffer(bloc.tobytes(), np.uint8).reshape(-1, 8)
            corps_ += t.tobytes()
        else:
            corps_ += bloc.tobytes()
        niv += 1
        if h <= 4 or w <= 4:
            break
        q = q.reshape(h // 2, 2, w // 2, 2, -1).mean((1, 3))
    e = np.zeros(32, "<u4")
    e[0], e[1], e[2], e[3], e[4], e[5], e[7] = 0x20534444, 124, 0xA1007, H, W, W * H // (1 if a else 2), niv
    e[19], e[20], e[21], e[27] = 32, 4, int.from_bytes(b"DXT5" if a else b"DXT1", "little"), 0x401008
    open(chemin, "wb").write(e.tobytes() + corps_)
    return W, H, niv, "D3DFMT_DXT5" if a else "D3DFMT_DXT1"


def textures(dossier, n=1024):
    from PIL import Image
    os.makedirs(dossier, exist_ok=True)
    y, x = np.mgrid[0:n, 0:n] / n
    dx, dy = .035 * fbm(x, y, 4, 4, 200, 4), .035 * fbm(x, y, 4, 4, 210, 4)
    # motif : amas de bulles arrondis, tordus, troués
    b1 = fbm(x + dx, y + dy, 7, 7, 100, 5, True)
    b2 = fbm(x - dy, y + dx, 15, 15, 120, 4, True)
    m = .55 * b1 + .30 * b2 + .55 * fbm(x + dy, y - dx, 4, 4, 130, 5)
    etale = lambda q: np.argsort(np.argsort(q.ravel())).reshape(n, n) / (n * n)
    # dentelle : fines veines d'écume reliées entre elles, comme sur une eau brassée
    veines = -np.abs(fbm(x + 1.6 * dx, y + 1.6 * dy, 6, 6, 220, 5)) - .5 * np.abs(fbm(x - 1.6 * dy, y + dx, 13, 13, 230, 4))
    r = etale(.55 * m / m.std() + veines / veines.std())
    grain = fbm(x, y, 56, 56, 140, 3, True)
    relief = lisse(0, 1, etale(.6 * b1 + .4 * b2 + .15 * m)) + .10 * grain
    gx, gy = (np.roll(relief, -1, 1) - np.roll(relief, 1, 1)), (np.roll(relief, -1, 0) - np.roll(relief, 1, 0))
    F = {}
    boue = np.stack([np.full((n, n), v, float) for v in (56, 58, 48)], -1) * (1 + .16 * fbm(x, y, 4, 4, 150, 4)[..., None])
    clair = np.stack([np.full((n, n), v, float) for v in (206, 208, 203)], -1)
    ombre = np.clip(.80 + .20 * lisse(.05, .6, relief) + 2.2 * (gx + gy), .66, 1.04)
    for k, seuil in enumerate((.92, .74, .52, .28, .02)):
        a = lisse(seuil - .26, seuil + .26, r)[..., None] * (.62, .74, .86, .95, 1)[k]
        sale = np.clip(.30 * fbm(x, y, 3, 3, 160, 4) + .08, 0, .3)[..., None]
        ec = (clair * (1 - sale) + np.array([196, 184, 158]) * sale) * ombre[..., None]
        F[f"vague_ecume{k}"] = np.clip(boue * (1 - a) + ec * a, 0, 255)
    st = etale(fbm(x + .8 * dx, y + dy, 26, 4, 190, 5) + .55 * b1 + .35 * fbm(x + dx, y, 7, 3, 195, 4))
    a = (.40 * lisse(.30, 1.0, st) ** 1.3)[..., None]
    eau = np.stack([np.full((n, n), v, float) for v in (88, 88, 70)], -1) * (.85 + .30 * lisse(.0, 1, etale(fbm(x, y, 9, 2, 197, 4))))[..., None]
    F["vague_paroi"] = np.clip(eau * (1 - a) + clair * .94 * a, 0, 255)
    nz = np.stack([-gx * 3, gy * 3, np.ones((n, n))], -1)
    nz /= np.linalg.norm(nz, axis=-1, keepdims=True)
    F["vague_n"] = nz * 127.5 + 127.5
    sp = np.clip(215 - 170 * lisse(.35, .65, r), 0, 255)
    F["vague_s"] = np.stack([sp] * 3, -1)
    # voile d'embruns : dense en bas, gouttes éparses en haut (v = 1 en bas)
    vv = 1 - y
    nua = etale(fbm(x + dx, y + dy, 3, 3, 170, 6) + .35 * fbm(x, y, 5, 5, 180, 5, True))
    voile = lisse(.12, .95, nua * .75 + .78 - 1.25 * vv) * lisse(-.02, .16, vv)
    gou = np.zeros((n, n))
    for _ in range(3800):
        h = int(n * (1 - rng.beta(1.2, 2.2) * .98)) - 1
        c, t = int(rng.integers(n)), rng.choice([1, 1, 2, 2, 3, 4], p=[.3, .2, .2, .15, .1, .05])
        yy, xx = np.mgrid[-t:t + 1, -t:t + 1]
        d = lisse(t + .6, max(t - 1, 0), np.hypot(yy, xx)) if t > 1 else np.ones((2 * t + 1, 2 * t + 1)) * .7
        jj, ii = np.clip(h + yy, 0, n - 1), (c + xx) % n
        gou[jj, ii] = np.maximum(gou[jj, ii], d)
    al = np.clip(voile * .80 + gou * .75, 0, 1) * lisse(1.0, .75, vv)
    F["vague_embrun"] = np.dstack([np.stack([np.full((n, n), v, float) for v in (232, 232, 228)], -1), al * 255])
    infos = {}
    for nom, im in F.items():
        infos[nom] = dds(os.path.join(dossier, nom + ".dds"), im)
        Image.fromarray(im.astype(np.uint8)).save(os.path.join(dossier, nom + ".png"))
    return infos


# ------------------------------------------------------------------ fichiers XML
v3 = lambda n, v: f'<{n} x="{v[0]:.5f}" y="{v[1]:.5f}" z="{v[2]:.5f}" />'


def shader(tex):
    t = lambda n, v: f'<Item name="{n}" type="Texture"><Name>{v}</Name><Unk32 value="128" /></Item>'
    q = lambda n, x, y=0, z=0, w=0: f'<Item name="{n}" type="Vector" x="{x}" y="{y}" z="{z}" w="{w}" />'
    if tex == "vague_embrun":
        return ("<Item><Name>default</Name><FileName>alpha.sps</FileName><RenderBucket value=\"1\" /><Parameters>" + t("DiffuseSampler", tex) + q("matMaterialColorScale", 1, 0, 0, 1)
                + q("HardAlphaBlend", 0) + q("useTessellation", 0) + q("wetnessMultiplier", 0) + q("globalAnimUV1", 0, 1) + q("globalAnimUV0", 1) + "</Parameters></Item>")
    return ("<Item><Name>normal_spec</Name><FileName>normal_spec.sps</FileName><RenderBucket value=\"0\" /><Parameters>" + t("DiffuseSampler", tex) + t("BumpSampler", "vague_n") + t("SpecSampler", "vague_s")
            + q("HardAlphaBlend", 1) + q("useTessellation", 0) + q("wetnessMultiplier", 0) + q("bumpiness", .35 if tex == "vague_paroi" else 1.0) + q("specMapIntMask", 1) + q("specularIntensityMult", .55)
            + q("specularFalloffMult", 90) + q("specularFresnel", .9) + "</Parameters></Item>")


def ydr(nom, G):
    S, H, lo, hi = "", "", np.full(3, 1e9), np.full(3, -1e9)
    for i, (tex, P, N, U, T, I) in enumerate(G):
        S += shader(tex)
        lo, hi = np.minimum(lo, P.min(0)), np.maximum(hi, P.max(0))
        col = np.full((len(P), 4), 255)
        if T is None:
            M, f, lay = np.column_stack([P, N, col, U]), "%.3f %.3f %.3f %.3f %.3f %.3f %d %d %d %d %.4f %.4f", "<Position /><Normal /><Colour0 /><TexCoord0 />"
        else:
            M, f, lay = np.column_stack([P, N, col, U, T]), "%.3f %.3f %.3f %.3f %.3f %.3f %d %d %d %d %.4f %.4f %.3f %.3f %.3f %.0f", "<Position /><Normal /><Colour0 /><TexCoord0 /><Tangent />"
        a, b = P.min(0), P.max(0)
        bb = lambda n, v: f'<{n} x="{v[0]:.4f}" y="{v[1]:.4f}" z="{v[2]:.4f}" w="{v[0]:.4f}" />'
        H += (f'<Item><ShaderIndex value="{i}" />{bb("BoundingBoxMin", a)}{bb("BoundingBoxMax", b)}<VertexBuffer><Flags value="0" /><Layout type="GTAV1">{lay}</Layout><Data>\n'
              + "\n".join(f % tuple(r) for r in M) + "\n</Data></VertexBuffer><IndexBuffer><Data>\n" + " ".join(map(str, I.ravel())) + "\n</Data></IndexBuffer></Item>")
    c, r = (lo + hi) / 2, float(np.linalg.norm(hi - lo) / 2)
    return (f'<?xml version="1.0" encoding="UTF-8"?>\n<Drawable><Name>{nom}.#dr</Name>{v3("BoundingSphereCenter", c)}<BoundingSphereRadius value="{r:.4f}" />{v3("BoundingBoxMin", lo)}{v3("BoundingBoxMax", hi)}'
            '<LodDistHigh value="9998" /><LodDistMed value="9998" /><LodDistLow value="9998" /><LodDistVlow value="9998" /><FlagsHigh value="1" /><FlagsMed value="0" /><FlagsLow value="0" /><FlagsVlow value="0" />'
            f'<ShaderGroup><Shaders>{S}</Shaders></ShaderGroup><DrawableModelsHigh><Item><RenderMask value="255" /><Flags value="0" /><HasSkin value="0" /><BoneIndex value="0" /><Unknown1 value="0" />'
            f'<Geometries>{H}</Geometries></Item></DrawableModelsHigh><Lights /></Drawable>'), (lo, hi, c, r)


def main(out):
    os.makedirs(out, exist_ok=True)
    tex = textures(os.path.join(out, "jdev_vague"))
    M = tous()
    A = ""
    for nom, G in M.items():
        x, (lo, hi, c, r) = ydr(nom, G)
        open(os.path.join(out, nom + ".ydr.xml"), "w").write(x)
        A += (f'<Item type="CBaseArchetypeDef"><lodDist value="1500" /><flags value="0" /><specialAttribute value="0" />{v3("bbMin", lo)}{v3("bbMax", hi)}{v3("bsCentre", c)}<bsRadius value="{r:.4f}" />'
              f'<hdTextureDist value="60" /><name>{nom}</name><textureDictionary>jdev_vague</textureDictionary><clipDictionary /><drawableDictionary /><physicsDictionary /><assetType>ASSET_TYPE_DRAWABLE</assetType>'
              f'<assetName>{nom}</assetName><extensions /></Item>')
    H = '<?xml version="1.0" encoding="UTF-8"?>\n'
    open(os.path.join(out, "jdev_vague.ytyp.xml"), "w").write(H + f'<CMapTypes><extensions /><archetypes>{A}</archetypes><name>jdev_vague</name><dependencies /><compositeEntityTypes itemType="CCompositeEntityType" /></CMapTypes>')
    T = "".join(f'<Item><Name>{n}</Name><Unk32 value="128" /><Usage>{"NORMAL" if n == "vague_n" else "SPECULAR" if n == "vague_s" else "DIFFUSE"}</Usage><UsageFlags>UNK24</UsageFlags><ExtraFlags value="0" />'
                f'<Width value="{w}" /><Height value="{h}" /><MipLevels value="{m}" /><Format>{f}</Format><FileName>{n}.dds</FileName></Item>' for n, (w, h, m, f) in tex.items())
    open(os.path.join(out, "jdev_vague.ytd.xml"), "w").write(H + f"<TextureDictionary>{T}</TextureDictionary>")
    pickle.dump(M, open(os.path.join(out, "modeles.pkl"), "wb"))
    print(len(M), "modeles,", sum(len(g[5]) for G in M.values() for g in G), "triangles, dont affiches a la fois (centre + 2 bords)", sum(len(g[5]) for k in ("c00", "g00", "d00") for g in M["jvague_" + k]))


if __name__ == "__main__":
    main(sys.argv[1])
