"""Boîte à outils de modélisation : tout est en mètres, X = avant (canon), Z = haut, origine = poignée."""
import math, random
import numpy as np
import bpy, bmesh
from contextlib import contextmanager
from mathutils import Matrix, Vector, Quaternion, Euler

V = Vector
pi = math.pi
rad = math.radians


class Arme:
    """Accumule la géométrie d'un modèle."""
    def __init__(s, nom):
        s.nom = nom
        s.v, s.loc, s.col, s.seed = [], [], [], []
        s.f, s.fm, s.fb = [], [], []
        s.n = 0
        s.mats = []
        s.os = [("gun_root", None, V((0, 0, 0)))]
        s.cur_os = 0
        s.M = [Matrix.Identity(4)]
        s.clips = {}


W = None


def nouvelle(nom):
    global W
    W = Arme(nom)
    random.seed(nom)
    return W


def arme():
    return W


# ---------------------------------------------------------------- transformations
def T(x=0, y=0, z=0):
    return Matrix.Translation((x, y, z))


def R(axe, deg):
    return Matrix.Rotation(rad(deg), 4, axe)


def S(x, y=None, z=None):
    if y is None:
        y = z = x
    return Matrix.Diagonal((x, y, z, 1))


@contextmanager
def at(*ms):
    m = W.M[-1].copy()
    for a in ms:
        m = m @ a
    W.M.append(m)
    try:
        yield
    finally:
        W.M.pop()


def radial(n, p=(0, 0, 0), d='X', a0=0, arc=360):
    for i in range(n):
        with at(T(*p), R(d, a0 + arc * i / n)):
            yield i


def mir():
    for s in (1, -1):
        with at(S(1, s, 1)):
            yield s


@contextmanager
def os_(nom, pos=(0, 0, 0), parent=0):
    """Pièce mobile : la géométrie ajoutée est rattachée à cet os."""
    p = W.M[-1] @ V(pos)
    idx = next((i for i, b in enumerate(W.os) if b[0] == nom), None)
    if idx is None:
        W.os.append((nom, W.cur_os, p))
        idx = len(W.os) - 1
    old, W.cur_os = W.cur_os, idx
    try:
        yield
    finally:
        W.cur_os = old


def point(nom, pos):
    with os_(nom, pos):
        pass


# ---------------------------------------------------------------- base
def _m(mat):
    if mat not in W.mats:
        W.mats.append(mat)
    return W.mats.index(mat)


def ajoute(v, f, mat, M=None, loc=None, col=None):
    if not len(v):
        return
    v = np.asarray(v, float)
    m = W.M[-1] @ M if M is not None else W.M[-1]
    a = np.array(m)
    W.v.append(v @ a[:3, :3].T + a[:3, 3])
    W.loc.append(v if loc is None else np.asarray(loc, float))
    W.col.append(np.tile([1., 1, 1, 0], (len(v), 1)) if col is None else np.asarray(col, float))
    W.seed.append(np.full(len(v), random.random()))
    flip = m.to_3x3().determinant() < 0
    n = W.n
    mi = _m(mat)
    for q in f:
        q = [i + n for i in q]
        W.f.append(q[::-1] if flip else q)
    W.fm += [mi] * len(f)
    W.fb += [W.cur_os] * len(f)
    W.n += len(v)


def axe(p, d, up=None):
    """Matrice dont l'axe X local suit d, origine p."""
    d = V(d).normalized()
    up = V(up) if up else (V((0, 0, 1)) if abs(d.z) < .95 else V((0, 1, 0)))
    y = up.cross(d).normalized()
    z = d.cross(y)
    m = Matrix((d, y, z)).transposed().to_4x4()
    m.translation = V(p)
    return m


def _bm(bm, mat, M=None):
    bm.verts.ensure_lookup_table()
    bm.verts.index_update()
    ajoute([v.co[:] for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], mat, M)
    bm.free()


# ---------------------------------------------------------------- primitives
def box(c, s, mat, b=.0015, rot=None, tx=1, tz=1, seg=2):
    """Pavé biseauté. tx/tz : rétrécissement de la face avant (+X) en Y/Z."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        if v.co.x > 0:
            v.co.y *= tx
            v.co.z *= tz
        v.co = V((v.co.x * s[0], v.co.y * s[1], v.co.z * s[2]))
    b = min(b, min(s) * .45)
    if b > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, affect='EDGES', profile=.5)
    _bm(bm, mat, T(*c) @ (rot if rot else Matrix.Identity(4)))


def lathe(prof, p, d, mat, seg=32, ferme=False):
    """Révolution d'un profil [(x, r), ...] autour de l'axe d partant de p."""
    v, f, rows = [], [], []
    for x, r in prof:
        if r < 1e-6:
            rows.append([len(v)])
            v.append((x, 0, 0))
        else:
            o = len(v)
            rows.append(list(range(o, o + seg)))
            v += [(x, r * math.cos(2 * pi * i / seg), r * math.sin(2 * pi * i / seg)) for i in range(seg)]
    pairs = list(zip(rows, rows[1:])) + ([(rows[-1], rows[0])] if ferme else [])
    for a, b in pairs:
        if len(a) == 1 and len(b) == 1:
            continue
        for i in range(seg):
            j = (i + 1) % seg
            if len(a) == 1:
                f.append((a[0], b[j], b[i]))
            elif len(b) == 1:
                f.append((a[i], a[j], b[0]))
            else:
                f.append((a[i], a[j], b[j], b[i]))
    ajoute(v, f, mat, axe(p, d))


def cyl(p0, p1, r, mat, r1=None, seg=24, b=.001):
    p0, p1 = V(p0), V(p1)
    L = (p1 - p0).length
    r1 = r if r1 is None else r1
    b = min(b, L * .4, r * .4, r1 * .4 if r1 > 1e-5 else 1)
    prof = [(0, 0), (0, r - b), (b, r)] + ([(L - b, r1), (L, r1 - b), (L, 0)] if r1 > 1e-5 else [(L, 0)])
    lathe(prof, p0, p1 - p0, mat, seg)


def tube(p0, p1, r, ri, mat, r1=None, ri1=None, seg=32, b=.0012):
    p0, p1 = V(p0), V(p1)
    L = (p1 - p0).length
    r1 = r if r1 is None else r1
    ri1 = ri if ri1 is None else ri1
    b = min(b, (r - ri) * .4, (r1 - ri1) * .4, L * .3)
    lathe([(0, ri + b), (0, r - b), (b, r), (L - b, r1), (L, r1 - b), (L, ri1 + b), (L - b, ri1), (b, ri)], p0, p1 - p0, mat, seg, True)


def sph(c, r, mat, seg=20, M=None):
    if not hasattr(r, '__len__'):
        r = (r, r, r)
    n = seg // 2
    v, f = [], []
    for i in range(1, n):
        t = pi * i / n
        v += [(-math.cos(t) * r[0], math.sin(t) * math.cos(2 * pi * j / seg) * r[1], math.sin(t) * math.sin(2 * pi * j / seg) * r[2]) for j in range(seg)]
    a, b = len(v), len(v) + 1
    v += [(-r[0], 0, 0), (r[0], 0, 0)]
    for i in range(n - 2):
        for j in range(seg):
            k = (j + 1) % seg
            f.append((i * seg + j, i * seg + k, (i + 1) * seg + k, (i + 1) * seg + j))
    for j in range(seg):
        k = (j + 1) % seg
        f.append((a, k, j))
        f.append((b, (n - 2) * seg + j, (n - 2) * seg + k))
    ajoute(v, f, mat, T(*c) @ (M if M else Matrix.Identity(4)))


def tore(c, d, Rr, r, mat, seg=32, s2=10, arc=360, a0=0):
    full = arc >= 360
    n = seg if full else seg + 1
    v = []
    for i in range(n):
        a = rad(a0 + arc * i / seg)
        for j in range(s2):
            t = 2 * pi * j / s2
            q = Rr + r * math.cos(t)
            v.append((r * math.sin(t), q * math.cos(a), q * math.sin(a)))
    f = []
    for i in range(seg):
        k = (i + 1) % n
        for j in range(s2):
            l = (j + 1) % s2
            f.append((i * s2 + l, i * s2 + j, k * s2 + j, k * s2 + l))
    if not full:
        f.append(tuple(range(s2)))
        f.append(tuple(range((n - 1) * s2, n * s2))[::-1])
    f = [q[::-1] for q in f]
    ajoute(v, f, mat, axe(c, d))


def conge(pts, r, n=4):
    """Arrondit les coins d'un polygone. Un point (x, z, r) impose son propre rayon."""
    out = []
    N = len(pts)
    for i, p in enumerate(pts):
        q = V(p[:2])
        rr = p[2] if len(p) > 2 else r
        a, b = V(pts[i - 1][:2]) - q, V(pts[(i + 1) % N][:2]) - q
        la, lb = a.length, b.length
        if rr <= 0 or la < 1e-6 or lb < 1e-6:
            out.append(q)
            continue
        a, b = a / la, b / lb
        ang = math.acos(max(-1, min(1, a.dot(b))))
        if ang > pi - .05:
            out.append(q)
            continue
        t = min(rr / math.tan(ang / 2), la * .48, lb * .48)
        A, B = q + a * t, q + b * t
        for k in range(n + 1):
            u = k / n
            out.append(A * (1 - u) ** 2 + q * 2 * u * (1 - u) + B * u * u)
    return out


def cercle(x, z, r, n=20):
    return [(x + r * math.cos(2 * pi * i / n), z + r * math.sin(2 * pi * i / n), 0) for i in range(n)]


def extr(pts, w, mat, y=0, b=.002, r=0, trous=(), M=None, seg=1):
    """Silhouette latérale (x, z) extrudée sur la largeur w, chants biseautés, trous possibles."""
    cu = bpy.data.curves.new('c', 'CURVE')
    cu.dimensions = '2D'
    cu.fill_mode = 'BOTH'
    b = min(b, w * .45)
    cu.extrude = max(w / 2 - b, 0)
    cu.bevel_depth = b
    cu.bevel_resolution = seg - 1
    cu.offset = -b
    for poly in [conge(pts, r)] + [conge(h, r) for h in trous]:
        sp = cu.splines.new('POLY')
        sp.points.add(len(poly) - 1)
        for q, p in zip(sp.points, poly):
            q.co = (p[0], p[1], 0, 1)
        sp.use_cyclic_u = True
    _courbe(cu, mat, T(0, y, 0) @ (M if M else Matrix.Identity(4)) @ R('X', 90))


def _courbe(cu, mat, M, rayon=None):
    ob = bpy.data.objects.new('c', cu)
    me = bpy.data.meshes.new_from_object(ob)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if rayon:
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
        for v in bm.verts:
            a, r = v.co.y / rayon, rayon + v.co.z
            v.co = V((v.co.x, -r * math.cos(a), r * math.sin(a)))
    _bm(bm, mat, M)
    bpy.data.objects.remove(ob)
    bpy.data.meshes.remove(me)
    bpy.data.curves.remove(cu) if cu.users == 0 else None


def texte(s, taille, M, mat, ep=.001, align='CENTER', rayon=None):
    """Lettrage en relief ; lisible depuis -Y par défaut. rayon : épouse un cylindre d'axe X centré sur M."""
    cu = bpy.data.curves.new('t', 'FONT')
    cu.body = s
    cu.size = taille
    cu.extrude = ep
    cu.align_x = align
    cu.align_y = 'CENTER'
    cu.resolution_u = 3
    if (W.M[-1] @ M).to_3x3().determinant() < 0:
        M = M @ S(-1, 1, 1)
    _courbe(cu, mat, M @ R('X', 90) if rayon is None else M, rayon)


# ---------------------------------------------------------------- balayages
def lisse(pts, n=8, boucle=False):
    P = [V(p) for p in pts]
    if len(P) < 3:
        return P
    out = []
    N = len(P)
    for i in range(N if boucle else N - 1):
        if boucle:
            a, b, c, d = P[i - 1], P[i], P[(i + 1) % N], P[(i + 2) % N]
        else:
            b, c = P[i], P[i + 1]
            a = P[i - 1] if i else b * 2 - c
            d = P[i + 2] if i + 2 < N else c * 2 - b
        for k in range(n):
            t = k / n
            out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not boucle:
        out.append(P[-1])
    return out


def reperes(P, up=None, boucle=False):
    N = len(P)
    tg = []
    for i in range(N):
        a = P[i - 1] if (i or boucle) else P[0]
        b = P[(i + 1) % N] if (i < N - 1 or boucle) else P[-1]
        tg.append((b - a).normalized())
    if up is None:
        up = V((0, 0, 1)) if abs(tg[0].z) < .9 else V((0, 1, 0))
    z = V(up)
    out = []
    for t in tg:
        z = (z - t * z.dot(t)).normalized()
        out.append((t, z.cross(t).normalized(), z.copy()))
    return out


def loft(pts, ray, mat, n=2., seg=20, sub=6, up=None, bout=True, boucle=False):
    """Volume balayé : ray = [(demi-largeur, demi-hauteur)] à chaque point, n = exposant (2 rond, 4 carré arrondi)."""
    ray = [(r, r) if not hasattr(r, '__len__') else r for r in ray]
    P = lisse(pts, sub, boucle)
    Q = lisse([(a, b, 0) for a, b in ray], sub, boucle) if len(pts) > 2 else [V((a, b, 0)) for a, b in ray]
    fr = reperes(P, up, boucle)
    v, loc = [], []
    s = 0
    for i, (p, q, (t, y, z)) in enumerate(zip(P, Q, fr)):
        if i:
            s += (p - P[i - 1]).length
        for j in range(seg):
            a = 2 * pi * j / seg
            c, d = math.cos(a), math.sin(a)
            cy = math.copysign(abs(c) ** (2 / n), c) * max(q.x, 1e-5)
            cz = math.copysign(abs(d) ** (2 / n), d) * max(q.y, 1e-5)
            v.append(p + y * cy + z * cz)
            loc.append((s, cy, cz))
    f = []
    N = len(P)
    for i in range(N if boucle else N - 1):
        k = (i + 1) % N
        for j in range(seg):
            l = (j + 1) % seg
            f.append((i * seg + j, i * seg + l, k * seg + l, k * seg + j))
    if bout and not boucle:
        for i, sg in ((0, -1), (N - 1, 1)):
            c = len(v)
            rr = min(Q[i].x, Q[i].y)
            v.append(P[i] + fr[i][0] * sg * rr * .25)
            loc.append((0 if sg < 0 else s, 0, 0))
            for j in range(seg):
                l = (j + 1) % seg
                f.append((c, i * seg + l, i * seg + j) if sg < 0 else (c, i * seg + j, i * seg + l))
    ajoute(v, f, mat, None, loc)


def tuyau(pts, r, mat, sub=8, seg=10, boucle=False, up=None, bout=True):
    loft(pts, [r] * len(pts) if not hasattr(r, '__len__') else list(r), mat, 2., seg, sub, up, bout, boucle)


def ressort(p0, p1, Rr, r, tours, mat, seg=6, pas=14):
    M = axe(p0, V(p1) - V(p0))
    L = (V(p1) - V(p0)).length
    n = int(tours * pas)
    with at(M):
        loft([(L * i / n, Rr * math.cos(2 * pi * i / pas), Rr * math.sin(2 * pi * i / pas)) for i in range(n + 1)], [r] * (n + 1), mat, 2, seg, 1, up=(1, 0, 0))


def corde(pts, r, mat, sub=10, pas=None, brins=3, seg=5):
    P = lisse(pts, sub)
    pas = pas or r * 7
    out = [P[0]]
    st = pas / 6
    for a, b in zip(P, P[1:]):  # rééchantillonnage régulier
        n = max(1, round((b - a).length / st))
        out += [a.lerp(b, (k + 1) / n) for k in range(n)]
    fr = reperes(out)
    s = [0]
    for a, b in zip(out, out[1:]):
        s.append(s[-1] + (b - a).length)
    for k in range(brins):
        q = [p + (y * math.cos(2 * pi * (l / pas + k / brins)) + z * math.sin(2 * pi * (l / pas + k / brins))) * r * .52 for p, l, (t, y, z) in zip(out, s, fr)]
        loft(q, [r * .5] * len(q), mat, 2, seg, 1)


def le_long(pts, n, sub=12, up=None, fin=True):
    """n matrices réparties régulièrement le long d'une courbe (X = tangente)."""
    P = lisse(pts, sub)
    fr = reperes(P, up)
    s = [0]
    for a, b in zip(P, P[1:]):
        s.append(s[-1] + (b - a).length)
    for i in range(n):
        d = s[-1] * i / max(1, n - 1 if fin else n)
        k = min(np.searchsorted(s, d, 'right') - 1, len(P) - 2)
        t = (d - s[k]) / max(1e-9, s[k + 1] - s[k])
        p = P[k].lerp(P[k + 1], t)
        m = Matrix((fr[k][0], fr[k][1], fr[k][2])).transposed().to_4x4()
        m.translation = p
        yield i, m


def chaine(pts, mat, L=.03, r=.004, larg=.6, sub=12):
    P = lisse(pts, sub)
    tot = sum((b - a).length for a, b in zip(P, P[1:]))
    n = max(2, round(tot / (L * .72)))
    for i, m in le_long(pts, n, sub):
        with at(m, R('X', 90 * (i % 2) + 20)):
            h = L * larg / 2 - r
            q = L / 2 - r
            tuyau([(-q + h, -h, 0), (q - h, -h, 0), (q, 0, 0), (q - h, h, 0), (-q + h, h, 0), (-q, 0, 0)], r, mat, 3, 6, True, up=(0, 0, 1))


# ---------------------------------------------------------------- quincaillerie
def boulon(p, d, r, mat, h=None):
    h = h or r * .7
    lathe([(0, 0), (0, r * 1.35), (h * .25, r * 1.35), (h * .3, r * 1.3), (h * .3, r)], p, d, mat, 16)
    lathe([(h * .25, r), (h * .9, r), (h, r * .85), (h, 0)], p, d, mat, 6)


def rivet(p, d, r, mat):
    lathe([(-r * .1, r), (r * .3, r * .85), (r * .6, r * .5), (r * .7, 0)], p, d, mat, 10)


def vis(p, d, r, mat):
    lathe([(0, r), (r * .35, r * .92), (r * .35, r * .55), (r * .1, r * .5), (r * .1, 0)], p, d, mat, 12)


def engrenage(c, d, r, n, ep, mat, dent=None, trou=.25, rayons=0):
    dent = dent or r * .16
    pts = []
    for i in range(n):
        a = 2 * pi * i / n
        w = 2 * pi / n
        for t, q in ((-.27, r - dent), (-.13, r), (.13, r), (.27, r - dent)):
            pts.append((q * math.cos(a + t * w), q * math.sin(a + t * w)))
    tr = [cercle(0, 0, r * trou, 16)]
    for i in range(rayons):
        a = 2 * pi * (i + .5) / rayons
        q = r * .58
        tr.append(cercle(q * math.cos(a), q * math.sin(a), r * .16, 12))
    extr(pts, ep, mat, 0, min(.001, ep * .2), 0, tr, axe(c, d) @ R('Z', 90))


def rail(x0, x1, z, mat, w=.021, y=0, pas=.01):
    box(((x0 + x1) / 2, y, z + .002), (x1 - x0, w * .75, .004), mat, .0005)
    n = int((x1 - x0) / pas)
    for i in range(n):
        x = x0 + (x1 - x0) * (i + .5) / n
        extr([(-w / 2, .0), (w / 2, 0), (w * .36, .0032), (-w * .36, .0032)], pas * .52, mat, 0, .0003, 0, (), T(x, y, z + .0038) @ R('Z', 90))


def poignee(mat, mat2=None, h=.105, inc=18, w=.0155, p=(0, 0, 0), stries=True):
    """Poignée pistolet ergonomique, sommet en p."""
    a = math.tan(rad(inc))
    with at(T(*p)):
        q = [(0, 0, .012), (-.004 - a * .02, 0, -.012), (-a * h * .5, 0, -h * .5), (-a * h * .82, 0, -h * .82), (-a * h - .003, 0, -h)]
        loft(q, [(w * .95, .021), (w, .0195), (w * 1.12, .0225), (w * 1.02, .0205), (w * 1.12, .0235)], mat, 2.6, 24, 6, up=(1, 0, 0))
        if stries and mat2:
            for s in mir():
                for i in range(6):
                    z = -h * (.27 + .09 * i)
                    box((a * z, w * 1.07, z), (.027, .004, .0035), mat2, .0012, R('Y', -8))


def detente(mat, garde=None, p=(.045, 0, -.012), l=.062, h=.036):
    x, y, z = p
    with os_("gun_trigger", (x - .004, y, z)):
        loft([(x - .002, y, z + .008), (x - .002, y, z - .006), (x + .002, y, z - .016), (x + .007, y, z - .024)], [(.0035, .004), (.0038, .0042), (.0036, .003), (.003, .0016)], mat, 3, 12, 4, up=(1, 0, 0))
    pivote("gun_trigger", 'Y', 16, t=(0, .06, .5, .7, 1), forme=(0, 1, 1, 0, 0))
    if garde:
        loft([(x - .034, y, z + .002), (x - .03, y, z - .02), (x - .012, y, z - h + .002), (x + .012, y, z - h), (x + l - .036, y, z - h * .72), (x + l - .034, y, z + .006)], [(.0055, .0022)] * 6, garde, 4, 12, 6, up=(1, 0, 0))


def manometre(p, d, r, cadre, up=None, val=.7, rouge='rouge_vif'):
    """Manomètre lisible : cadran, graduations, zone rouge, aiguille, verre."""
    with at(axe(p, d, up)):
        lathe([(-r * .5, 0), (-r * .5, r * .75), (-r * .3, r), (r * .22, r * 1.08), (r * .32, r * 1.02), (r * .32, r * .9), (r * .06, r * .88)], (0, 0, 0), (1, 0, 0), cadre, 32)
        lathe([(r * .06, r * .9), (r * .06, 0)], (0, 0, 0), (1, 0, 0), 'email_blanc', 32)
        for i in range(11):
            a = 220 - 26 * i
            with at(R('X', a)):
                box((r * .075, r * .72, 0), (r * .03, r * (.2 if i % 5 == 0 else .12), r * .035), rouge if i > 7 else 'noir_mat', 0)
        with at(R('X', 220 - 260 * val)):
            box((r * .12, r * .26, 0), (r * .025, r * .78, r * .045), rouge, 0)
        lathe([(r * .06, r * .1), (r * .16, r * .08), (r * .16, 0)], (0, 0, 0), (1, 0, 0), cadre, 12)
        lathe([(r * .24, r * .9), (r * .3, r * .55), (r * .32, 0)], (0, 0, 0), (1, 0, 0), 'verre', 24)


def bande(p0, p1, r, mat, ep=.002, n=1, b=.0006, seg=28):
    """Colliers autour d'un cylindre, répartis entre p0 et p1."""
    p0, p1 = V(p0), V(p1)


def collier(x, r, mat, L=.012, ep=.003, y=0, z=0, seg=32, vis_=True, d=(1, 0, 0)):
    tube((x - L / 2, y, z), (x + L / 2, y, z), r + ep, r * .97, mat, seg=seg, b=ep * .3)
    if vis_:
        boulon((x, y, z + r + ep * .8), (0, 0, 1), min(L * .28, .005), mat)


def cartouche(L, r, douille='laiton', balle='cuivre'):
    """Munition le long de X, culot à l'origine."""
    lathe([(0, 0), (0, r), (L * .03, r * 1.04), (L * .05, r * .88), (L * .07, r), (L * .58, r * .97), (L * .66, r * .68), (L * .73, r * .68)], (0, 0, 0), (1, 0, 0), douille, 14)
    lathe([(L * .72, r * .62), (L * .82, r * .58), (L * .92, r * .36), (L, 0)], (0, 0, 0), (1, 0, 0), balle, 14)


def bande_munitions(pts, n, L=.055, r=.0065, maille='acier_noir', up=None):
    for i, m in le_long(pts, n, up=up):
        with at(m, R('Z', 90), T(-L * .45, 0, 0)):
            cartouche(L, r)
            for x in (.16, .42):
                tube((L * x, 0, 0), (L * (x + .1), 0, 0), r * 1.22, r * .99, maille, seg=12, b=.0002)


def lunette(x, z, mat, L=.2, r=.017, y=0, verre='verre_rouge', pied=True):
    with at(T(x, y, z)):
        lathe([(0, r * .8), (0, r * 1.2), (L * .18, r * 1.2), (L * .25, r * .85), (L * .62, r * .85), (L * .74, r * 1.5), (L, r * 1.5), (L, r * 1.3), (L * .97, r * 1.25), (L * .8, r * 1.2), (L * .2, r * .7)], (0, 0, 0), (1, 0, 0), mat, 28, True)
        lathe([(L * .955, r * 1.27), (L * .975, 0)], (0, 0, 0), (1, 0, 0), verre, 24)
        lathe([(L * .012, 0), (L * .03, r * .82)], (0, 0, 0), (1, 0, 0), verre, 24)
        for a, d in ((0, (0, 0, 1)), (0, (0, -1, 0))):
            c = V((L * .43, 0, 0))
            lathe([(0, r * .62), (r * 1.15, r * .62), (r * 1.2, r * .55), (r * 1.45, r * .55), (r * 1.5, r * .48), (r * 1.5, 0)], c, d, mat, 18)
        if pied:
            for q in (.3, .56):
                tube((L * q - .006, 0, 0), (L * q + .006, 0, 0), r * 1.08, r * .84, mat, seg=24)
                box((L * q, 0, -r * 1.25), (.014, r * 1.1, r * .8), mat, .001)


# ---------------------------------------------------------------- organique (champs de distance)
def E(c, r, col, rot=None, k=None, moins=False):
    r = (r, r, r) if not hasattr(r, '__len__') else r
    return ('e', V(c), r, col, rot, k, moins)


def C(a, b, ra, rb, col, k=None, moins=False):
    return ('c', V(a), V(b), ra, rb, col, k, moins)


def organique(prims, mat, vox=.004, k=.012, tris=5000, lissage=1):
    """Union douce d'ellipsoïdes/capsules -> peau continue, couleur par sommet (alpha = 1)."""
    from skimage.measure import marching_cubes
    lo, hi = np.full(3, 1e9), np.full(3, -1e9)
    for p in prims:
        if p[0] == 'e':
            m = max(p[2]) if p[4] else 0
            q = np.array(p[2]) if not p[4] else np.full(3, m)
            lo, hi = np.minimum(lo, np.array(p[1]) - q), np.maximum(hi, np.array(p[1]) + q)
        else:
            for c, r in ((p[1], p[3]), (p[2], p[4])):
                lo, hi = np.minimum(lo, np.array(c) - r), np.maximum(hi, np.array(c) + r)
    lo -= k + vox * 3
    hi += k + vox * 3
    n = np.ceil((hi - lo) / vox).astype(int) + 1
    ax = [lo[i] + vox * np.arange(n[i]) for i in range(3)]

    def champ(P):
        d = np.full(len(P), 1e3)
        col = np.zeros((len(P), 3))
        for p in prims:
            if p[0] == 'e':
                q = P - np.array(p[1])
                if p[4]:
                    q = q @ np.array(p[4].to_3x3())
                rr = np.array(p[2])
                k0 = np.linalg.norm(q / rr, axis=1)
                k1 = np.linalg.norm(q / rr ** 2, axis=1) + 1e-9
                e = k0 * (k0 - 1) / k1
                e = np.where(k0 < 1e-6, -rr.min(), e)
                c, kk, neg = p[3], p[5], p[6]
            else:
                a, b = np.array(p[1]), np.array(p[2])
                ba = b - a
                h = np.clip(((P - a) @ ba) / max(ba @ ba, 1e-12), 0, 1)
                e = np.linalg.norm(P - a - h[:, None] * ba, axis=1) - (p[3] + (p[4] - p[3]) * h)
                c, kk, neg = p[5], p[6], p[7]
            kk = kk or k
            if neg:
                h = np.clip(.5 - .5 * (d + e) / kk, 0, 1)
                d = d * (1 - h) - e * h + kk * h * (1 - h)
                h2 = h
            else:
                h = np.clip(.5 + .5 * (d - e) / kk, 0, 1)
                d = d * (1 - h) + e * h - kk * h * (1 - h)
                h2 = np.clip((h - .5) * 3 + .5, 0, 1)
            col = col * (1 - h2[:, None]) + np.array(c)[None] * h2[:, None]
        return d, col

    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    d = np.concatenate([champ(G[i:i + 400000])[0] for i in range(0, len(G), 400000)]).reshape(n)
    v, f, _, _ = marching_cubes(d, 0, spacing=(vox,) * 3)
    v += lo
    me = bpy.data.meshes.new('o')
    me.from_pydata(v.tolist(), [], f.tolist())
    ob = bpy.data.objects.new('o', me)
    bpy.context.scene.collection.objects.link(ob)
    if lissage:
        m = ob.modifiers.new('s', 'SMOOTH')
        m.iterations = lissage
    if len(f) > tris:
        m = ob.modifiers.new('d', 'DECIMATE')
        m.ratio = tris / len(f)
    me2 = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bm = bmesh.new()
    bm.from_mesh(me2)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.verts.index_update()
    v = np.array([q.co[:] for q in bm.verts])
    f = [[q.index for q in g.verts] for g in bm.faces]
    bm.free()
    bpy.data.objects.remove(ob)
    c = champ(v)[1]
    ajoute(v, f, mat, None, None, np.concatenate([c, np.ones((len(c), 1))], 1))


# ---------------------------------------------------------------- finalisation
def construit(angle=38):
    v = np.concatenate(W.v)
    me = bpy.data.meshes.new(W.nom)
    me.from_pydata(v.tolist(), [], W.f)
    for n, t, d in (('loc', 'FLOAT_VECTOR', np.concatenate(W.loc)), ('vcol', 'FLOAT_COLOR', np.concatenate(W.col))):
        a = me.attributes.new(n, t, 'POINT')
        a.data.foreach_set('vector' if t == 'FLOAT_VECTOR' else 'color', d.astype('f').ravel())
    a = me.attributes.new('graine', 'FLOAT', 'POINT')
    a.data.foreach_set('value', np.concatenate(W.seed).astype('f'))
    for n, d in (('os', W.fb), ('mi', W.fm)):
        a = me.attributes.new(n, 'INT', 'FACE')
        a.data.foreach_set('value', d)
    me.validate()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    bmesh.ops.dissolve_degenerate(bm, edges=bm.edges[:], dist=1e-6)
    # la fusion peut recréer des faces à 5 côtés
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4])
    bm.to_mesh(me)
    bm.free()
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    for _ in W.mats:
        me.materials.append(None)
    mi = np.empty(len(me.polygons), 'i')
    me.attributes['mi'].data.foreach_get('value', mi)
    me.polygons.foreach_set('material_index', mi)
    me.set_sharp_from_angle(angle=rad(angle))
    ob = bpy.data.objects.new(W.nom, me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


# ---------------------------------------------------------------- animation
# W.clips = {clip: {'duree': s, 'os': {nom: [(t 0..1, translation, Quaternion)]}}}
def _axe_monde(a):
    m = W.M[-1].to_3x3()
    v = V({'X': (1, 0, 0), 'Y': (0, 1, 0), 'Z': (0, 0, 1)}.get(a, a) if isinstance(a, str) else a)
    q = (m @ v).normalized()
    return q, (-1 if m.determinant() < 0 else 1)


def _piste(clip, os, cles, duree):
    if not hasattr(W, 'clips'):
        W.clips = {}
    c = W.clips.setdefault(clip, {'duree': duree, 'os': {}})
    c['duree'] = max(c['duree'], duree)
    c['os'][os] = cles


def tourne(os, axe_='X', tours=1, clip='tir', duree=.5):
    """Rotation continue bouclable (canons, manivelles, hélices)."""
    a, s = _axe_monde(axe_)
    n = max(8, int(abs(tours) * 8))
    _piste(clip, os, [(i / n, V((0, 0, 0)), Quaternion(a, s * 2 * pi * tours * i / n)) for i in range(n + 1)], duree)


def pivote(os, axe_='Y', deg=20, clip='tir', duree=.5, t=(0, .12, .3, 1), forme=(0, 1, .9, 0)):
    a, s = _axe_monde(axe_)
    _piste(clip, os, [(u, V((0, 0, 0)), Quaternion(a, s * rad(deg * f))) for u, f in zip(t, forme)], duree)


def glisse(os, d=(-.03, 0, 0), clip='tir', duree=.5, t=(0, .1, .3, .7, 1), forme=(0, 1, .75, .15, 0)):
    v = W.M[-1].to_3x3() @ V(d)
    _piste(clip, os, [(u, v * f, Quaternion()) for u, f in zip(t, forme)], duree)


def vibre(os, amp=.002, clip='tir', duree=.5, n=16):
    rng = random.Random(os)
    k = [(i / n, V([rng.uniform(-1, 1) * amp for _ in range(3)]), Quaternion()) for i in range(1, n)]
    _piste(clip, os, [(0, V((0, 0, 0)), Quaternion())] + k + [(1, V((0, 0, 0)), Quaternion())], duree)
