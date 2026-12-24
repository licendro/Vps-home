"""Sentinelle M.C.C.A — modèle 3D 100 % original, généré par code.

Rien n'est importé d'un autre véhicule : la caisse est une surface paramétrique (plan en super-ellipse,
sections en super-ellipse, pavillon en lissage), découpée en éléments (portes, capot, coffre, ailes,
pare-chocs) avec leurs joints, puis habillée (vitrage, intérieur, optiques, roue).

Repère GTA : x vers la droite (côté passager), y vers l'avant, z vers le haut. Côté conducteur = x < 0.
Chaque pièce est générée côté droit puis symétrisée.
"""
import math
import numpy as np

# ============================================================================ dimensions (m)
YF, YR = 2.54, -2.53                    # avant / arrière (longueur 5,07 m, berline de direction)
W = 0.945                               # demi-largeur
AXF, AXR = 1.62, -1.56                  # essieux (empattement 3,18 m)
WX, WZ, WR, TW = 0.81, -0.255, 0.355, 0.245  # roue : voie/2, hauteur moyeu, rayon, largeur pneu
AR = 0.42                               # rayon de passage de roue
Y_WS, Y_RF, Y_RRF, Y_RW = 0.84, 0.02, -0.88, -1.50   # pied de pare-brise, pavillon av/ar, pied de lunette
ROOF_Z = 0.86
TH_SILL, TH_BELT, TH_SHOULDER = -38.0, 46.7, 60.0
DOOR_F, DOOR_R = (-0.17, 0.82), (-1.10, -0.17)
GLASS_F, GLASS_R = (-0.13, 0.74), (-0.98, -0.21)
HOOD, TRUNK = (0.88, 2.38), (-2.42, -1.54)
BUMP_F, BUMP_R = 2.16, -2.16
Z_BUMP_F, Z_BUMP_R = -0.02, 0.02
S_WIN0, S_WIN1, S_FRAME, S_PILLAR = 0.035, 0.285, 0.33, 0.37
GAP_Y, GAP_TH, GAP_S = 0.0035, 0.75, 0.004


def sstep(t):
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3 - 2 * t)


# ============================================================================ profils de la caisse
def half_width(y):
    y = np.asarray(y, float)
    t = np.where(y >= 0, y / YF, y / -YR)
    p = np.where(y >= 0, 6.0, 8.0)
    taper = 1 - 0.035 * np.clip(np.abs(t), 0, 1) ** 2
    return W * taper * np.clip(1 - np.abs(t) ** p, 0, 1) ** (1 / p)


def z_top(y):
    y = np.asarray(y, float)
    t = np.clip((YF - y) / (YF - Y_WS), 0, 1)
    hood = 0.31 + 0.07 * t - 0.11 * (1 - np.minimum(t / 0.13, 1)) ** 2
    belt = 0.40 + 0.05 * sstep((Y_WS - y) / (Y_WS - Y_RW))
    u = np.clip((Y_RW - y) / (Y_RW - YR), 0, 1)
    deck = 0.45 - 0.008 * u - 0.05 * (1 - np.minimum((1 - u) / 0.06, 1)) ** 2
    return np.where(y > Y_WS, hood, np.where(y > Y_RW, belt, deck))


def z_bot(y):
    y = np.asarray(y, float)
    f = -0.43 + 0.15 * sstep((y - 1.95) / (YF - 1.95))
    r = -0.43 + 0.15 * sstep((-1.98 - y) / (-1.98 - YR))
    return np.where(y > 0, f, r)


def section(y, th):
    """Section basse côté droit ; th en degrés de -90 (dessous) à +90 (dessus)."""
    th = np.radians(th)
    c, s = np.cos(th), np.sin(th)
    zb, zt = z_bot(y), z_top(y)
    zc, h = (zt + zb) / 2, (zt - zb) / 2
    x = half_width(y) * np.abs(c) ** 0.4
    z = zc + h * np.sign(s) * np.abs(s) ** 0.4
    return x, z


def th_of_z(y, z):
    zb, zt = z_bot(y), z_top(y)
    zc, h = (zt + zb) / 2, (zt - zb) / 2
    q = np.clip((z - zc) / h, -1, 1)
    return np.degrees(np.arcsin(np.sign(q) * np.abs(q) ** 2.5))


def lower(y, th):
    x, z = section(y, th)
    return np.stack([x, np.broadcast_to(y, np.shape(x)), z], -1)


def roof_lift(y):
    y = np.asarray(y, float)
    b = z_top(y)
    # pare-brise quasi plan (léger bombé), pavillon plat, lunette tendue : profil trois volumes classique
    ws = np.clip((Y_WS - y) / (Y_WS - Y_RF), 0, 1)
    ws = 1 - (1 - ws) ** 1.18
    rw = np.clip((y - Y_RW) / (Y_RRF - Y_RW), 0, 1)
    rw = 1 - (1 - rw) ** 1.15
    k = np.where(y > Y_RF, ws, np.where(y > Y_RRF, 1.0, rw))
    crown = 0.010 * np.sin(np.clip((Y_RF - y) / (Y_RF - Y_RRF), 0, 1) * math.pi)
    return np.where((y < Y_WS) & (y > Y_RW), (ROOF_Z + crown - b) * k, 0.0)


def green(y, s):
    """Pavillon : s de 0 (ceinture) à 1 (axe). Coïncide avec la caisse basse là où la levée est nulle."""
    s = np.asarray(s, float)
    th = TH_BELT + s * (90 - TH_BELT)
    x, z = section(y, th)
    f = 1 - (1 - np.minimum(s / S_FRAME, 1)) ** 2
    z = z + roof_lift(y) * f
    return np.stack([x, np.broadcast_to(y, np.shape(x)), z], -1)


def arch_z(y):
    """Hauteur du bord du passage de roue (None hors passage)."""
    y = np.asarray(y, float)
    out = np.full(y.shape, -9.0)
    for ax in (AXF, AXR):
        d = np.abs(y - ax)
        m = d < AR
        out = np.where(m, np.maximum(out, WZ + np.sqrt(np.maximum(AR * AR - d * d, 0))), out)
    return out


# ============================================================================ maillages
class Mesh:
    """Géométrie d'un matériau sur un os : positions, normales, uv0, uv1, couleurs, triangles."""

    def __init__(self):
        self.P, self.N, self.U0, self.U1, self.T = [], [], [], [], []
        self.n = 0

    def add(self, P, T, N=None, U0=None, U1=None):
        P = np.asarray(P, float).reshape(-1, 3)
        T = np.asarray(T, int).reshape(-1, 3)
        if len(T) == 0: return
        if N is None: N = normals(P, T)
        k = len(P)
        self.P.append(P); self.N.append(np.asarray(N, float).reshape(-1, 3))
        self.U0.append(np.full((k, 2), 0.5) if U0 is None else np.asarray(U0, float).reshape(-1, 2))
        self.U1.append(np.full((k, 2), 0.999) if U1 is None else np.asarray(U1, float).reshape(-1, 2))
        self.T.append(T + self.n); self.n += k

    def merged(self):
        if not self.P: return None
        return [np.vstack(a) for a in (self.P, self.N, self.U0, self.U1)] + [np.vstack(self.T)]


def normals(P, T):
    N = np.zeros_like(P)
    f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for i in range(3): np.add.at(N, T[:, i], f)
    l = np.linalg.norm(N, axis=1, keepdims=True)
    N = np.where(l > 1e-12, N / np.maximum(l, 1e-12), [0, 0, 1])
    return N


def grid_tris(nu, nv, flip=False):
    i, j = np.meshgrid(np.arange(nu - 1), np.arange(nv - 1), indexing='ij')
    a = (i * nv + j).ravel(); b = a + nv; c = b + 1; d = a + 1
    T = np.concatenate([np.stack([a, b, c], 1), np.stack([a, c, d], 1)])
    T = T[np.lexsort((T[:, 0],))]
    return T[:, ::-1] if flip else T


def drop_degenerate(P, T, eps=1e-9):
    a = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1)
    return T[a > eps]


# ---------------------------------------------------------------------------- stations en y
_YT = YR + (YF - YR) * (1 - np.cos(np.linspace(0, math.pi, 40001))) / 2
# l'avant et l'arrière tournent vite en plan : on échantillonne en abscisse curviligne du contour en plan
_ARC = np.concatenate([[0], np.cumsum(np.hypot(np.diff(_YT), np.diff(half_width(_YT))) + 0.25 * np.abs(np.diff(z_top(_YT))))])


def ystations(y0, y1, step, extra=()):
    a0, a1 = np.interp([y0, y1], _YT, _ARC)
    n = max(2, int(math.ceil(abs(a1 - a0) / step)) + 1)
    ys = list(np.interp(np.linspace(a0, a1, n), _ARC, _YT))
    for ax in (AXF, AXR):                                   # bords de passage de roue
        for phi in np.linspace(0, math.pi, max(5, int(AR * math.pi / step) + 1)):
            yy = ax + AR * math.cos(phi)
            if y0 < yy < y1: ys.append(yy)
        for yy in (ax - AR - 0.002, ax + AR + 0.002, ax - AR + 0.0005, ax + AR - 0.0005):
            if y0 < yy < y1: ys.append(yy)
    ys += [e for e in extra if y0 < e < y1]
    ys = np.unique(np.round(ys, 7))
    arc = np.interp(ys, _YT, _ARC)
    keep, ka = [ys[0]], arc[0]
    for v, a in zip(ys[1:-1], arc[1:-1]):
        if a - ka > step * 0.18: keep.append(v); ka = a
    keep.append(ys[-1])
    return np.array(keep)


# ---------------------------------------------------------------------------- éléments de caisse
class Patch:
    """Grille (ny x nt) d'une surface de caisse, côté droit."""

    def __init__(self, P, kind):
        self.P, self.kind = P, kind          # P : (ny, nt, 3)

    def mesh(self, flip=False):
        ny, nt = self.P.shape[:2]
        P = self.P.reshape(-1, 3)
        T = drop_degenerate(P, grid_tris(ny, nt, flip))
        return P, T

    def border(self):
        G = self.P
        loop = np.concatenate([G[:, 0], G[-1, 1:], G[-2::-1, -1], G[0, -2:0:-1]])
        return loop


def lower_patch(y0, y1, lo, hi, step, gap=True, arch=True, extra=()):
    """Bande de caisse basse ; colonnes échantillonnées en abscisse curviligne, jeux de 3,5 mm."""
    gy = GAP_Y if gap else 0
    ys = ystations(y0 + (gy if y0 > YR else 0), y1 - (gy if y1 < YF else 0), step, extra)
    lo_v = np.array([lo(y) if callable(lo) else lo for y in ys], float)
    hi_v = np.array([hi(y) if callable(hi) else hi for y in ys], float)
    arch_cut = np.zeros(len(ys), bool)
    if arch:
        az = arch_z(ys)
        tha = np.where(az > -9, th_of_z(ys, az), -90)
        arch_cut = tha > lo_v
        lo_v = np.maximum(lo_v, tha)
    hi_v = np.maximum(hi_v, lo_v)
    g = GAP_Y if gap else 0.0
    span = []
    for y, l, h in zip(ys, lo_v, hi_v):
        th = np.linspace(l, h, 240)
        x, z = section(y, th)
        arc = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(z)))])
        a0 = g if (l > -80 or not gap) and gap else 0.0
        a1 = arc[-1] - (g if (h < 89.9 and gap) else 0.0)
        span.append((th, arc, a0, max(a1, a0)))
    L = max(s[3] - s[2] for s in span)
    nt = max(2, int(math.ceil(L / (step * 0.8))) + 1)
    t = np.linspace(0, 1, nt)
    TH = np.array([np.interp(a0 + (a1 - a0) * t, arc, th) for th, arc, a0, a1 in span])
    P = lower(ys[:, None], TH)
    return Patch(P, 'lower')


def green_patch(y0, y1, s0, s1, step, gap=True, inset=0.0):
    gy = GAP_Y if gap else 0
    gs = GAP_S if gap else 0
    ys = ystations(y0 + gy, y1 - gy, step)
    s0 = s0 + (gs if s0 > 0 else 0); s1 = s1 - (gs if s1 < 1 else 0)
    ns = max(2, int(math.ceil((s1 - s0) / (step * 1.1))) + 1)
    S = np.linspace(s0, s1, ns)
    P = green(ys[:, None], S[None, :])
    if inset:
        Pa = Patch(P, 'green'); M, T = Pa.mesh(); N = normals(M, T).reshape(P.shape)
        P = P - N * inset
    return Patch(P, 'green')


def offset_patch(pa, d):
    M, T = pa.mesh()
    N = normals(M, T).reshape(pa.P.shape)
    return Patch(pa.P - N * d, pa.kind)


def flange(pa, depth, closed_inner=None):
    """Bande de retour sur le pourtour (épaisseur visible dans les joints / à l'ouverture)."""
    M, T = pa.mesh()
    N = normals(M, T).reshape(pa.P.shape)
    G, NN = pa.P, N
    loop = np.concatenate([G[:, 0], G[-1, 1:], G[-2::-1, -1], G[0, -2:0:-1]])
    nl = np.concatenate([NN[:, 0], NN[-1, 1:], NN[-2::-1, -1], NN[0, -2:0:-1]])
    inner = loop - nl * depth if closed_inner is None else closed_inner
    k = len(loop)
    P = np.vstack([loop, inner])
    T = []
    for i in range(k):
        j = (i + 1) % k
        T += [(i, j, k + j), (i, k + j, k + i)]
    T = np.array(T)
    # orientation : normale vers l'extérieur du panneau (s'éloigne du centre)
    c = loop.mean(0)
    f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    mid = P[T].mean(1)
    if np.sum(np.einsum('ij,ij->i', f, mid - c)) < 0: T = T[:, ::-1]
    return P, drop_degenerate(P, T)


# ============================================================================ textures : cases d'atlas
# atlas « detail » 8x8 cases (512 px) — indices de case utilisés par les matériaux
SW = {'trim': 0, 'plastic': 1, 'fabric': 2, 'carpet': 3, 'chrome': 4, 'grille': 5, 'rubber': 6, 'dash': 7,
      'headliner': 8, 'rim': 9, 'rimdark': 10, 'leather': 11, 'cluster': 12, 'disc': 13, 'cowl': 14, 'under': 15,
      'tan': 20, 'wood': 21, 'speaker': 22, 'mat': 23, 'engine': 32,
      'mirror': 16, 'screen': 17, 'caliper': 18, 'badge': 19}
# atlas « lights » 4x4 cases
LT = {'head': 0, 'tail': 1, 'amber': 2, 'reverse': 3, 'red': 4, 'blue': 5, 'brake3': 6, 'housing': 7,
      'fog': 8, 'plate_lamp': 9}


def cell_uv(idx, n, u, v, pad=0.12):
    """u, v dans [0,1] -> coordonnées dans la case idx d'un atlas n x n (marge pour éviter les fuites)."""
    cx, cy = idx % n, idx // n
    u = pad + (1 - 2 * pad) * np.clip(u, 0, 1)
    v = pad + (1 - 2 * pad) * np.clip(v, 0, 1)
    return np.stack([(cx + u) / n, (cy + v) / n], -1)


def swatch_uv(name, k, n=8):
    idx = SW[name] if n == 8 else LT[name]
    return np.tile(cell_uv(idx, n, 0.5, 0.5), (k, 1))


def planar_uv(name, P, axes=(1, 2), scale=1.0, n=8):
    idx = SW[name] if n == 8 else LT[name]
    a, b = P[:, axes[0]] * scale, P[:, axes[1]] * scale
    u = (a - a.min()) / max(np.ptp(a), 1e-6); v = 1 - (b - b.min()) / max(np.ptp(b), 1e-6)
    return cell_uv(idx, n, u, v)


# ============================================================================ livrée : projection uv1
LIV = {'left': (0.0, 0.32), 'right': (0.32, 0.64), 'top': (0.64, 1.0)}
Z_LIV = (-0.45, 0.95)


def livery_uv(P, region):
    L = YF - YR
    if region == 'top':
        v0, v1 = LIV['top']
        u = (YF - P[:, 1]) / L
        v = v0 + (v1 - v0) * (1.0 - P[:, 0]) / 2.0
    else:
        v0, v1 = LIV[region]
        u = (YF - P[:, 1]) / L if region == 'left' else (P[:, 1] - YR) / L
        v = v0 + (v1 - v0) * (Z_LIV[1] - P[:, 2]) / (Z_LIV[1] - Z_LIV[0])
    return np.stack([np.clip(u, 0.001, 0.999), np.clip(v, 0.001, 0.999)], -1)


# ============================================================================ squelette
def elf(s):
    h = 0
    for ch in s.upper().encode():
        h = ((h << 4) + ch) & 0xFFFFFFFF
        x = h & 0xF0000000
        if x: h ^= (x >> 24)
        h &= ~x & 0xFFFFFFFF
    return h


def bone_tag(name):
    return 0 if name == 'chassis' else elf(name) % 0xFE8F + 0x170


class Skeleton:
    def __init__(self):
        self.bones = []          # dict(name, parent, world, flags, rot)
        self.idx = {}

    def add(self, name, world=(0, 0, 0), parent='chassis', flags='RotX, RotY, RotZ', rot=(0, 0, 0, 1)):
        p = -1 if name == 'chassis' else self.idx[parent]
        self.idx[name] = len(self.bones)
        self.bones.append(dict(name=name, parent=p, world=np.array(world, float), flags=flags, rot=rot))
        return self.idx[name]

    def local(self, i):
        b = self.bones[i]
        if b['parent'] < 0: return b['world']
        return b['world'] - self.bones[b['parent']]['world']


# ============================================================================ construction
SIDES = (('p', 'r', 1), ('d', 'l', -1))   # (pside/dside, right/left, signe x)


def build(res=1.0, lod='high'):
    """Retourne (skeleton, parts) ; parts = {(shader, materiau, os): Mesh}."""
    step = 0.055 / res
    full = lod in ('high', 'med')
    sk = Skeleton()
    sk.add('chassis', flags='RotX, RotY, RotZ, TransX, TransY, TransZ')
    sk.add('bodyshell')
    # ---------------------------------------------------------------- os des ouvrants
    zf_hinge = float(lower(DOOR_F[1], 10.0)[2])
    for side, lr, sx in SIDES:
        for pos, (y0, y1) in (('f', DOOR_F), ('r', DOOR_R)):
            xh = float(lower(y1, 5.0)[0])
            sk.add(f'door_{side}side_{pos}', (sx * xh, y1 - GAP_Y, zf_hinge), flags='RotX, RotY, RotZ, LimitRotation')
    for side, lr, sx in SIDES:
        for pos, (g0, g1) in (('f', GLASS_F), ('r', GLASS_R)):
            yc = (g0 + g1) / 2
            c = green(yc, (S_WIN0 + S_WIN1) / 2)
            sk.add(f'window_{lr}{pos}', (sx * float(c[0]), yc, float(c[2])), parent=f'door_{side}side_{pos}')
    for side, lr, sx in SIDES:
        for pos, (y0, y1) in (('f', DOOR_F), ('r', DOOR_R)):
            yh = y0 + 0.17
            c = lower(yh, TH_BELT - 9)
            sk.add(f'handle_{side}side_{pos}', (sx * (float(c[0]) + 0.012), yh, float(c[2])), parent=f'door_{side}side_{pos}')
    sk.add('bonnet', (0, HOOD[0] + GAP_Y, float(z_top(HOOD[0]))), flags='RotX, RotY, RotZ, LimitRotation')
    sk.add('boot', (0, TRUNK[1] - GAP_Y, float(z_top(TRUNK[1]))), flags='RotX, RotY, RotZ, LimitRotation')
    sk.add('windscreen', (0, (Y_WS + Y_RF) / 2, float(green((Y_WS + Y_RF) / 2, 1.0)[2])))
    sk.add('windscreen_r', (0, (Y_RW + Y_RRF) / 2, float(green((Y_RW + Y_RRF) / 2, 1.0)[2])))
    sk.add('bumper_f', (0, 2.30, -0.20))
    sk.add('bumper_r', (0, -2.36, -0.18))
    sk.add('wing_lf', (-0.85, 1.60, 0.20))
    sk.add('wing_rf', (0.85, 1.60, 0.20))
    for k, (ax, sx) in {'lf': (AXF, -1), 'rf': (AXF, 1), 'lr': (AXR, -1), 'rr': (AXR, 1)}.items():
        sk.add(f'wheel_{k}', (sx * WX, ax, WZ), flags='RotX, RotY, RotZ, TransX, TransY, TransZ')
    for k, (ax, sx) in {'lf': (AXF, -1), 'rf': (AXF, 1), 'lr': (AXR, -1), 'rr': (AXR, 1)}.items():
        sk.add(f'hub_{k}', (sx * WX, ax, WZ))
    for k, (ax, sx) in {'lf': (AXF, -1), 'rf': (AXF, 1), 'lr': (AXR, -1), 'rr': (AXR, 1)}.items():
        sk.add(f'suspension_{k}', (sx * 0.45, ax, WZ - 0.04))
    SEAT_F, SEAT_R, SEAT_Z = 0.02, -0.98, -0.08
    sk.add('seat_dside_f', (-0.40, SEAT_F, SEAT_Z)); sk.add('seat_pside_f', (0.40, SEAT_F, SEAT_Z))
    sk.add('seat_dside_r', (-0.40, SEAT_R, SEAT_Z)); sk.add('seat_pside_r', (0.40, SEAT_R, SEAT_Z))
    a = math.radians(-22) / 2
    STEER = np.array([-0.40, 0.42, 0.24])
    sk.add('steeringwheel', STEER, rot=(math.sin(a), 0, 0, math.cos(a)))
    sk.add('dials', (-0.40, 0.66, 0.33))
    sk.add('engine', (0, 1.75, 0.0))
    sk.add('exhaust', (0.52, YR + 0.02, -0.36))
    sk.add('interiorlight', (0, -0.20, 0.84))
    sk.add('petrolcap', (0.92, -2.02, 0.30))
    sk.add('chassis_dummy')
    sk.add('chassis_lowlod')
    sk.add('extra_1', (0, Y_RRF + 0.10, float(green(Y_RRF + 0.10, 1.0)[2])))
    sk.add('extra_2', (0, -1.40, 0.48))
    # optiques (positions finales recalées plus bas)
    LIGHTS = {}
    def light_bone(name, pos):
        LIGHTS[name] = sk.add(name, pos)

    # ---------------------------------------------------------------- pièces
    parts = {}

    def part(shader, mat, bone):
        key = (shader, mat, bone)
        if key not in parts: parts[key] = Mesh()
        return parts[key]

    def emit(P, T, shader, mat, bone_r, bone_l=None, uv0=None, liv=None, both=True, n8=8):
        """Ajoute une géométrie côté droit et son symétrique côté gauche (os éventuellement différents)."""
        P = np.asarray(P, float); T = np.asarray(T, int)
        if len(T) == 0: return
        for sx, bone in ((1, bone_r), (-1, bone_l if bone_l else bone_r)) if both else ((1, bone_r),):
            Q = P * [sx, 1, 1]
            TT = T if sx > 0 else T[:, ::-1]
            U0 = uv0(Q) if callable(uv0) else (swatch_uv(mat, len(Q), n8) if uv0 is None else uv0)
            U1 = livery_uv(Q, liv if liv == 'top' else ('right' if sx > 0 else 'left')) if liv else None
            part(shader, mat, bone).add(Q, TT, None, U0, U1)

    def body_panel(pa, bone_r, bone_l=None, liv='side', mat='paint', inner=0.022, shut='plastic',
                   inner_mat='plastic', fl=0.025):
        P, T = pa.mesh()
        emit(P, T, 'vehicle_paint3' if mat == 'paint' else 'vehicle_mesh', mat, bone_r, bone_l,
             uv0=(lambda Q: np.tile([0.5, 0.5], (len(Q), 1))) if mat == 'paint' else None, liv=liv if mat == 'paint' else None)
        if not full: return
        if fl:
            FP, FT = flange(pa, fl)
            emit(FP, FT, 'vehicle_mesh', shut, bone_r, bone_l)
        if inner:
            ip = offset_patch(pa, inner)
            P2, T2 = ip.mesh(flip=True)
            emit(P2, T2, 'vehicle_mesh', inner_mat, bone_r, bone_l)

    # caisse basse -------------------------------------------------
    thzF = lambda y: float(th_of_z(y, Z_BUMP_F))
    thzR = lambda y: float(th_of_z(y, Z_BUMP_R))
    # pare-chocs
    body_panel(lower_patch(BUMP_F, YF, -82, thzF, step), 'bumper_f', inner=0, fl=0.03)
    body_panel(lower_patch(YR, BUMP_R, -82, thzR, step), 'bumper_r', inner=0, fl=0.03)
    # face avant / arrière (au-dessus des pare-chocs)
    body_panel(lower_patch(HOOD[1], YF, thzF, 90, step), 'bodyshell', liv='side', inner=0, fl=0.02)
    body_panel(lower_patch(YR, TRUNK[0], thzR, 90, step), 'bodyshell', liv='side', inner=0, fl=0.02)
    # ailes avant (du bas de caisse à l'épaule)
    body_panel(lower_patch(DOOR_F[1], HOOD[1], lambda y: -82 if y < BUMP_F else thzF(y), TH_SHOULDER, step),
               'wing_rf', 'wing_lf', inner=0, fl=0.03)
    # bas de caisse sous les portes
    body_panel(lower_patch(DOOR_R[0], DOOR_F[1], -82, TH_SILL, step), 'bodyshell', inner=0, fl=0.02)
    # custodes arrière
    body_panel(lower_patch(TRUNK[0], DOOR_R[0], lambda y: -82 if y > BUMP_R else thzR(y), TH_BELT, step),
               'bodyshell', inner=0.02, fl=0.02)
    body_panel(lower_patch(TRUNK[0], Y_RW, TH_BELT, TH_SHOULDER, step, gap=False, arch=False), 'bodyshell', inner=0, fl=0)
    body_panel(lower_patch(TRUNK[1], Y_RW, TH_SHOULDER, 90, step, arch=False), 'bodyshell', liv='top', inner=0, fl=0.02)
    # capot, coffre, auvent
    body_panel(lower_patch(HOOD[0], HOOD[1], TH_SHOULDER, 90, step, arch=False), 'bonnet', liv='top', inner=0.035,
               inner_mat='under', fl=0.035)
    body_panel(lower_patch(TRUNK[0], TRUNK[1], TH_SHOULDER, 90, step, arch=False), 'boot', liv='top', inner=0.035,
               inner_mat='under', fl=0.035)
    cw = lower_patch(Y_WS, HOOD[0], TH_SHOULDER, 90, step, gap=False, arch=False)
    P, T = cw.mesh(); emit(P, T, 'vehicle_mesh', 'cowl', 'bodyshell')
    # portes : peau, encadrement noir, vitre
    for pos, (y0, y1), (g0, g1) in (('f', DOOR_F, GLASS_F), ('r', DOOR_R, GLASS_R)):
        bR, bL = f'door_pside_{pos}', f'door_dside_{pos}'
        body_panel(lower_patch(y0, y1, TH_SILL, TH_BELT, step), bR, bL, inner=0.06, inner_mat='tan', fl=0.06)
        # cadre de vitre (noir brillant), en 4 bandes autour de la vitre
        frames = [green_patch(y0, y1, 0.0, S_WIN0, step), green_patch(y0, y1, S_WIN1, S_FRAME, step),
                  green_patch(y0, g0, S_WIN0, S_WIN1, step), green_patch(g1, y1, S_WIN0, S_WIN1, step)]
        for k_, fp in enumerate(frames):
            if fp.P.shape[0] < 2: continue
            P, T = fp.mesh(); emit(P, T, 'vehicle_mesh', 'chrome' if k_ < 2 else 'trim', bR, bL)
            if full:
                FP, FT = flange(fp, 0.03); emit(FP, FT, 'vehicle_mesh', 'trim', bR, bL)
                ip = offset_patch(fp, 0.03); P2, T2 = ip.mesh(flip=True); emit(P2, T2, 'vehicle_mesh', 'plastic', bR, bL)
        gp = green_patch(g0, g1, S_WIN0, S_WIN1, step, gap=False, inset=0.012)
        P, T = gp.mesh()
        emit(P, T, 'vehicle_vehglass', 'glass', f'window_r{pos}', f'window_l{pos}', uv0=lambda Q: glass_uv(Q))
        P2, T2 = offset_patch(gp, 0.004).mesh(flip=True)
        emit(P2, T2, 'vehicle_vehglass_inner', 'glass', f'window_r{pos}', f'window_l{pos}', uv0=lambda Q: glass_uv(Q))
    # pavillon : pare-brise, montants, toit, lunette
    def gpanel(y0, y1, s0, s1, bone, liv='side', gap=True):
        pa = green_patch(y0, y1, s0, s1, step, gap=gap)
        body_panel(pa, bone, liv=liv, inner=0.025, inner_mat='headliner', fl=0.02 if gap else 0)
    gpanel(Y_RF, Y_WS, S_FRAME, S_PILLAR, 'bodyshell')                      # montant A
    gpanel(DOOR_F[1], Y_WS, 0.0, S_FRAME, 'bodyshell', gap=False)            # pied de montant A
    gpanel(Y_RRF, Y_RF, S_FRAME, 1.0, 'bodyshell', liv='top', gap=False)     # toit
    gpanel(Y_RW, Y_RRF, S_FRAME, S_PILLAR, 'bodyshell')                      # montant C (haut)
    gpanel(Y_RW, DOOR_R[0], 0.0, S_FRAME, 'bodyshell')                        # montant C (custode)
    for (y0, y1, bone, mat) in ((Y_RF, Y_WS, 'windscreen', 'glass'), (Y_RW, Y_RRF, 'windscreen_r', 'glass')):
        gp = green_patch(y0, y1, S_PILLAR, 1.0, step, gap=False, inset=0.006)
        P, T = gp.mesh(); emit(P, T, 'vehicle_vehglass', 'glass', bone, uv0=lambda Q: glass_uv(Q))
        P2, T2 = offset_patch(gp, 0.004).mesh(flip=True)
        emit(P2, T2, 'vehicle_vehglass_inner', 'glass', bone, uv0=lambda Q: glass_uv(Q))
    # passages de roue (coques noires) et soubassement
    for ax in (AXF, AXR):
        ph = np.linspace(0, math.pi, int(28 * res) + 2)
        ys_ = ax + (AR + 0.004) * np.cos(ph); zs_ = WZ + (AR + 0.004) * np.sin(ph)
        xo = np.array([float(section(y, float(th_of_z(y, z)))[0]) for y, z in zip(ys_, zs_)]) - 0.01
        xi = np.full_like(xo, 0.50)
        P = np.stack([np.stack([xi, ys_, zs_], -1), np.stack([xo, ys_, zs_], -1)], 1).reshape(-1, 3)
        T = grid_tris(len(ph), 2, flip=True)
        emit(P, T, 'vehicle_mesh', 'under', 'bodyshell')
        # flasques verticaux
        for yy in (ax - AR - 0.004, ax + AR + 0.004):
            zb_ = float(z_bot(yy))
            P = np.array([[0.50, yy, zb_], [0.50, yy, WZ], [xo[0] if yy > ax else xo[-1], yy, WZ], [0.9, yy, zb_]])
            emit(P, [(0, 2, 1), (0, 3, 2), (0, 1, 2), (0, 2, 3)], 'vehicle_mesh', 'under', 'bodyshell')
    ys = ystations(YR + 0.15, YF - 0.15, step * 2)
    P = np.array([[x, y, float(z_bot(y)) + 0.015] for y in ys for x in (0, 0.62)])
    emit(P, grid_tris(len(ys), 2), 'vehicle_mesh', 'under', 'chassis')
    # ---------------------------------------------------------------- intérieur
    if full or lod == 'low':
        interior(emit, sk, SEAT_F, SEAT_R, SEAT_Z, STEER, res)
    # ---------------------------------------------------------------- optiques, sirènes, plaques, rétros
    lamps(emit, light_bone, res)
    details(emit, sk, res, full)
    return sk, parts


def glass_uv(Q):
    u = (Q[:, 1] - YR) / (YF - YR); v = 1 - (Q[:, 2] + 0.5) / 1.5
    return np.stack([u, v], -1)


# ============================================================================ intérieur
def interior(emit, sk, SEAT_F, SEAT_R, SEAT_Z, STEER, res):
    seg = max(2, int(3 * res))
    # plancher (moquette épaisse)
    FL = -0.28
    ys = np.linspace(-1.42, 0.88, 8)
    P = np.array([[x, y, FL] for y in ys for x in (0.0, 0.80)])
    emit(P, grid_tris(len(ys), 2, flip=True), 'vehicle_mesh', 'carpet', 'chassis')
    for (y0, y1) in ((-1.42, DOOR_R[0] + 0.01), (DOOR_F[1] - 0.01, 0.92)):
        P = np.array([[0.80, y, z] for y in (y0, y1) for z in (FL, 0.40)])
        emit(P, [(0, 3, 2), (0, 1, 3)], 'vehicle_mesh', 'tan', 'bodyshell')
    # planche de bord : partie haute cuir sombre surpiqué, bandeau bois sur toute la largeur
    P, T = rbox((0.0, 0.72, 0.22), (0.80, 0.19, 0.11), seg)
    emit(P, T, 'vehicle_mesh', 'leather', 'bodyshell', both=False)
    P, T = rbox((0.0, 0.56, 0.17), (0.78, 0.03, 0.035), seg)
    emit(P, T, 'vehicle_mesh', 'wood', 'bodyshell', both=False)
    P, T = rbox((0.0, 0.84, -0.04), (0.78, 0.08, 0.24), seg)        # cloison pare-feu
    emit(P, T, 'vehicle_mesh', 'tan', 'bodyshell', both=False)
    # combiné d'instruments numérique sous casquette
    P, T = rbox((-0.40, 0.62, 0.31), (0.18, 0.05, 0.05), seg)
    emit(P, T, 'vehicle_mesh', 'leather', 'dials', both=False)
    P = np.array([[-0.56, 0.575, 0.265], [-0.24, 0.575, 0.265], [-0.24, 0.575, 0.355], [-0.56, 0.575, 0.355]])
    emit(P, [(0, 1, 2), (0, 2, 3)], 'vehicle_mesh', 'cluster', 'dials', both=False,
         uv0=lambda Q: cell_uv(SW['cluster'], 8, (Q[:, 0] + 0.56) / 0.32, 1 - (Q[:, 2] - 0.265) / 0.09))
    # console centrale haute : cuir, dessus bois, accoudoir capitonné, aérateurs chromés
    P, T = rbox((0.0, 0.10, -0.12), (0.13, 0.52, 0.16), seg)
    emit(P, T, 'vehicle_mesh', 'leather', 'bodyshell', both=False)
    P, T = rbox((0.0, 0.22, 0.045), (0.11, 0.30, 0.012), seg)
    emit(P, T, 'vehicle_mesh', 'wood', 'bodyshell', both=False)
    P, T = rbox((0.0, -0.30, 0.07), (0.12, 0.17, 0.045), seg)
    emit(P, T, 'vehicle_mesh', 'tan', 'bodyshell', both=False)
    for x in (-0.07, 0.07):
        P, T = rbox((x, 0.575, 0.08), (0.05, 0.012, 0.025), 1)
        emit(P, T, 'vehicle_mesh', 'chrome', 'bodyshell', both=False)
    # tablette M.C.C.A sur bras articulé, au centre, orientée vers le conducteur
    yaw = math.radians(-12); tilt = math.radians(-14)
    Rz = np.array([[math.cos(yaw), -math.sin(yaw), 0], [math.sin(yaw), math.cos(yaw), 0], [0, 0, 1]])
    Rx = np.array([[1, 0, 0], [0, math.cos(tilt), -math.sin(tilt)], [0, math.sin(tilt), math.cos(tilt)]])
    Rt = Rz @ Rx; TC = np.array([0.0, 0.50, 0.40])
    P, T = rbox((0, 0, 0), (0.145, 0.009, 0.10), 1)                  # coque
    emit(P @ Rt.T + TC, T, 'vehicle_mesh', 'trim', 'bodyshell', both=False)
    sc = np.array([[-0.135, -0.0095, -0.09], [0.135, -0.0095, -0.09], [0.135, -0.0095, 0.09], [-0.135, -0.0095, 0.09]])
    emit(sc @ Rt.T + TC, [(0, 1, 2), (0, 2, 3)], 'vehicle_mesh', 'screen', 'bodyshell', both=False,
         uv0=cell_uv(SW['screen'], 8, np.array([0, 1, 1, 0.]), np.array([1, 1, 0, 0.])))
    P, T = cyl(TC + Rt @ [0, 0.01, -0.03], (0.0, 0.60, 0.31), 0.013, 8)  # bras
    emit(P, T, 'vehicle_mesh', 'chrome', 'bodyshell', both=False)
    P, T = rbox((0.0, 0.61, 0.31), (0.035, 0.03, 0.02), 1)
    emit(P, T, 'vehicle_mesh', 'trim', 'bodyshell', both=False)
    # sièges avant enveloppants : cuir caramel, bourrelets, appuie-tête séparés
    for sx, bone in ((1, 'seat_pside_f'), (-1, 'seat_dside_f')):
        x = 0.40 * sx
        parts_ = [((x, SEAT_F, SEAT_Z - 0.06), (0.24, 0.27, 0.075), 0, 'tan'),
                  ((x, SEAT_F - 0.31, SEAT_Z + 0.25), (0.23, 0.075, 0.31), -0.20, 'tan'),
                  ((x, SEAT_F - 0.38, SEAT_Z + 0.66), (0.12, 0.06, 0.085), -0.20, 'tan'),
                  ((x - 0.20, SEAT_F - 0.27, SEAT_Z + 0.20), (0.045, 0.09, 0.24), -0.20, 'leather'),
                  ((x + 0.20, SEAT_F - 0.27, SEAT_Z + 0.20), (0.045, 0.09, 0.24), -0.20, 'leather'),
                  ((x - 0.20, SEAT_F + 0.02, SEAT_Z - 0.03), (0.045, 0.24, 0.07), 0, 'leather'),
                  ((x + 0.20, SEAT_F + 0.02, SEAT_Z - 0.03), (0.045, 0.24, 0.07), 0, 'leather')]
        for c, s_, rx, mat in parts_:
            P, T = rbox(c, s_, seg, rx)
            emit(P, T, 'vehicle_mesh', mat, bone, both=False)
        P, T = rbox((x, SEAT_F - 0.05, SEAT_Z - 0.17), (0.20, 0.22, 0.05), seg)
        emit(P, T, 'vehicle_mesh', 'trim', bone, both=False)
    # banquette arrière « salon » : deux places, accoudoir central bois/cuir
    for sx, bone in ((1, 'seat_pside_r'), (-1, 'seat_dside_r')):
        x = 0.40 * sx
        for c, s_, rx in (((x, SEAT_R + 0.02, SEAT_Z - 0.07), (0.30, 0.28, 0.085), 0),
                          ((x, SEAT_R - 0.31, SEAT_Z + 0.22), (0.30, 0.09, 0.30), -0.26),
                          ((x, SEAT_R - 0.37, SEAT_Z + 0.60), (0.12, 0.06, 0.085), -0.26)):
            P, T = rbox(c, s_, seg, rx)
            emit(P, T, 'vehicle_mesh', 'tan', bone, both=False)
    P, T = rbox((0.0, SEAT_R - 0.05, SEAT_Z + 0.06), (0.09, 0.26, 0.05), seg)
    emit(P, T, 'vehicle_mesh', 'leather', 'bodyshell', both=False)
    P, T = rbox((0.0, SEAT_R - 0.05, SEAT_Z + 0.115), (0.08, 0.22, 0.008), seg)
    emit(P, T, 'vehicle_mesh', 'wood', 'bodyshell', both=False)
    P, T = rbox((0.0, -0.53, -0.02), (0.16, 0.05, 0.16), seg)          # console arrière
    emit(P, T, 'vehicle_mesh', 'wood', 'bodyshell', both=False)
    P, T = rbox((0.0, -1.32, 0.43), (0.82, 0.17, 0.03), seg)          # plage arrière
    emit(P, T, 'vehicle_mesh', 'leather', 'bodyshell', both=False)
    P, T = rbox((0.0, -1.47, 0.10), (0.80, 0.04, 0.34), seg)          # cloison coffre
    emit(P, T, 'vehicle_mesh', 'carpet', 'bodyshell', both=False)
    # compartiment moteur : bac, passages de roue intérieurs, traverse de radiateur, bloc moteur
    def wall(P, T, mat, bone='bodyshell'):
        emit(np.array(P, float), np.array(T), 'vehicle_mesh', mat, bone)
    BZ = -0.16
    wall([[0, 0.93, BZ], [0, 2.30, BZ], [0.70, 2.30, BZ], [0.70, 0.93, BZ]], [(0, 2, 1), (0, 3, 2)], 'under')
    wall([[0.70, 0.93, BZ], [0.70, 2.30, BZ], [0.70, 2.30, 0.30], [0.70, 0.93, 0.30]], [(0, 2, 1), (0, 3, 2)], 'plastic')
    wall([[0, 2.30, BZ], [0.72, 2.30, BZ], [0.72, 2.30, 0.20], [0, 2.30, 0.20]], [(0, 1, 2), (0, 2, 3)], 'trim')
    wall([[0, 0.93, BZ], [0.72, 0.93, BZ], [0.72, 0.93, 0.34], [0, 0.93, 0.34]], [(0, 2, 1), (0, 3, 2)], 'under')
    # moteur : un seul plan texturé (vue de dessus peinte), aucune géométrie inutile
    P = np.array([[-0.69, 2.28, 0.17], [0.69, 2.28, 0.17], [0.69, 0.95, 0.17], [-0.69, 0.95, 0.17]])
    emit(P, [(0, 2, 1), (0, 3, 2)], 'vehicle_mesh', 'engine', 'engine', both=False,
         uv0=lambda Q: np.stack([(0.01 + 1.98 * (Q[:, 0] + 0.69) / 1.38) / 8,
                                 (4.01 + 1.98 * (2.28 - Q[:, 1]) / 1.33) / 8], -1))
    # coffre : plancher moquetté et joues
    TZ = -0.12
    wall([[0, -2.36, TZ], [0, -1.50, TZ], [0.78, -1.50, TZ], [0.78, -2.36, TZ]], [(0, 2, 1), (0, 3, 2)], 'carpet')
    wall([[0.78, -2.36, TZ], [0.78, -1.50, TZ], [0.78, -1.50, 0.42], [0.78, -2.36, 0.42]], [(0, 2, 1), (0, 3, 2)], 'carpet')
    wall([[0, -2.36, TZ], [0.80, -2.36, TZ], [0.80, -2.30, 0.38], [0, -2.36, 0.38]], [(0, 2, 1), (0, 3, 2)], 'carpet')
    # ciel de toit
    ys = np.linspace(Y_RRF - 0.05, Y_RF + 0.05, 6)
    P = np.array([[x, y, ROOF_Z - 0.035] for y in ys for x in (0.0, 0.66)])
    emit(P, grid_tris(len(ys), 2), 'vehicle_mesh', 'headliner', 'bodyshell')
    P, T = rbox((0.0, -0.20, ROOF_Z - 0.045), (0.10, 0.06, 0.012), seg)   # plafonnier
    emit(P, T, 'vehicle_mesh', 'chrome', 'interiorlight', both=False)
    # contre-portes : bandeau bois, accoudoir cuir, tirette chromée, grille de haut-parleur
    for side, lr, sx in SIDES:
        for pos, (y0, y1) in (('f', DOOR_F), ('r', DOOR_R)):
            bone = f'door_{side}side_{pos}'; yc = (y0 + y1) / 2; L_ = (y1 - y0) / 2 - 0.08
            for c, sz, mat in (((sx * 0.775, yc, 0.30), (0.012, L_, 0.022), 'wood'),
                               ((sx * 0.755, yc - 0.04, 0.15), (0.035, L_ * 0.7, 0.025), 'leather'),
                               ((sx * 0.775, yc + L_ * 0.55, 0.24), (0.01, 0.07, 0.012), 'chrome'),
                               ((sx * 0.778, yc, 0.05), (0.008, L_ * 0.9, 0.09), 'tan'),
                               ((sx * 0.772, yc + L_ * 0.45, -0.12), (0.01, 0.09, 0.07), 'speaker')):
                P, T = rbox(c, sz, 1)
                emit(P, T, 'vehicle_mesh', mat, bone, both=False)
    # pédalier alu, sélecteur de boîte, commandes de console
    for x in (-0.52, -0.40):
        P, T = rbox((x, 0.66, -0.20), (0.035 if x < -0.45 else 0.06, 0.01, 0.045), 1, -0.5)
        emit(P, T, 'vehicle_mesh', 'chrome', 'bodyshell', both=False)
    P, T = rbox((0.0, 0.26, 0.085), (0.022, 0.035, 0.04), 1)
    emit(P, T, 'vehicle_mesh', 'tan', 'bodyshell', both=False)
    P, T = rbox((0.0, 0.26, 0.128), (0.024, 0.037, 0.006), 1)
    emit(P, T, 'vehicle_mesh', 'chrome', 'bodyshell', both=False)
    P, T = cyl((0.0, 0.14, 0.058), (0.0, 0.14, 0.075), 0.03, 16)        # molette multimédia
    emit(P, T, 'vehicle_mesh', 'chrome', 'bodyshell', both=False)
    # aérateurs latéraux et horloge analogique au centre
    for x in (-0.68, 0.68):
        P, T = rbox((x, 0.535, 0.21), (0.06, 0.01, 0.03), 1)
        emit(P, T, 'vehicle_mesh', 'chrome', 'bodyshell', both=False)
    P, T = cyl((0.0, 0.54, 0.255), (0.0, 0.53, 0.255), 0.035, 20)
    emit(P, T, 'vehicle_mesh', 'chrome', 'bodyshell', both=False)
    # pare-soleil, rétroviseur intérieur, poignées de maintien
    for x in (-0.38, 0.38):
        P, T = rbox((x, Y_RF + 0.02, ROOF_Z - 0.06), (0.17, 0.08, 0.008), 1, 0.3)
        emit(P, T, 'vehicle_mesh', 'headliner', 'bodyshell', both=False)
    P, T = rbox((0.0, Y_RF + 0.03, ROOF_Z - 0.10), (0.11, 0.012, 0.03), 1)
    emit(P, T, 'vehicle_mesh', 'trim', 'bodyshell', both=False)
    P = np.array([[-0.10, Y_RF + 0.017, ROOF_Z - 0.125], [0.10, Y_RF + 0.017, ROOF_Z - 0.125],
                  [0.10, Y_RF + 0.017, ROOF_Z - 0.075], [-0.10, Y_RF + 0.017, ROOF_Z - 0.075]])
    emit(P, [(0, 2, 1), (0, 3, 2)], 'vehicle_mesh', 'mirror', 'bodyshell', both=False)
    P, T = cyl((0.0, Y_RF + 0.05, ROOF_Z - 0.04), (0.0, Y_RF + 0.03, ROOF_Z - 0.085), 0.008, 6)
    emit(P, T, 'vehicle_mesh', 'chrome', 'bodyshell', both=False)
    for sx in (1, -1):
        for y in (0.30, -0.65):
            P, T = rbox((sx * 0.62, y, ROOF_Z - 0.09), (0.012, 0.08, 0.012), 1)
            emit(P, T, 'vehicle_mesh', 'tan', 'bodyshell', both=False)
    # écrans arrière au dos des appuie-tête avant (passagers de direction)
    for sx, bone in ((1, 'seat_pside_f'), (-1, 'seat_dside_f')):
        x = 0.40 * sx; y = SEAT_F - 0.44; z = SEAT_Z + 0.66
        P = np.array([[x + 0.09, y, z - 0.055], [x - 0.09, y, z - 0.055], [x - 0.09, y, z + 0.055], [x + 0.09, y, z + 0.055]])
        emit(P, [(0, 2, 1), (0, 3, 2)], 'vehicle_mesh', 'screen', bone, both=False,
             uv0=cell_uv(SW['screen'], 8, np.array([1, 0, 0, 1.]), np.array([1, 1, 0, 0.])))
    # tapis de sol bordés
    for x, y in ((-0.40, 0.40), (0.40, 0.40), (-0.40, -0.55), (0.40, -0.55)):
        P, T = rbox((x, y, -0.272), (0.22, 0.20, 0.006), 1)
        emit(P, T, 'vehicle_mesh', 'mat', 'chassis', both=False)
    # volant (jante en tore, 3 branches) dans le plan normal à la colonne
    ax = np.array([0, math.cos(math.radians(-22)), math.sin(math.radians(-22))])
    e1 = np.array([1.0, 0, 0]); e2 = np.cross(ax, e1)
    n1, n2 = max(16, int(28 * res)), 8
    P = []
    for i in range(n1 + 1):
        a = 2 * math.pi * i / n1
        for j in range(n2 + 1):
            b = 2 * math.pi * j / n2
            r = 0.185 + 0.016 * math.cos(b)
            P.append(STEER + r * (math.cos(a) * e1 + math.sin(a) * e2) + 0.016 * math.sin(b) * ax)
    P = np.array(P); T = grid_tris(n1 + 1, n2 + 1)
    m = P[T].mean(1) - STEER; m = m - np.outer(m @ ax, ax)
    cl = STEER + 0.185 * m / np.linalg.norm(m, axis=1, keepdims=True)
    f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    if np.sum(np.einsum('ij,ij->i', f, P[T].mean(1) - cl)) < 0: T = T[:, ::-1]
    emit(P, T, 'vehicle_mesh', 'wood', 'steeringwheel', both=False)
    for ang in (0, 180, 270):
        a = math.radians(ang)
        d = math.cos(a) * e1 + math.sin(a) * e2
        c = STEER + d * 0.10 + ax * 0.01
        P, T = rbox((0, 0, 0), (0.085, 0.018, 0.010), 1)
        R = np.stack([d, ax, np.cross(d, ax)], 1)
        emit(P @ R.T + c, T, 'vehicle_mesh', 'plastic', 'steeringwheel', both=False)
    P, T = rbox((0, 0, 0), (0.05, 0.03, 0.05), 1)
    R = np.stack([e1, ax, e2], 1)
    emit(P @ R.T + STEER + ax * 0.02, T, 'vehicle_mesh', 'badge', 'steeringwheel', both=False)
    # colonne de direction (fixe)
    P, T = cyl(STEER + ax * 0.03, STEER + ax * 0.26, 0.035, 10)
    emit(P, T, 'vehicle_mesh', 'plastic', 'bodyshell', both=False)


def rbox(c, s, seg=2, rx=0.0):
    """Pavé aux arêtes arrondies (super-ellipsoïde), basculé de rx radians autour de x."""
    c, s = np.asarray(c, float), np.asarray(s, float)
    nu, nv = 4 * seg + 1, 2 * seg + 1
    th = np.linspace(-math.pi / 2, math.pi / 2, nv)
    ph = np.linspace(-math.pi, math.pi, nu)
    f = lambda v: np.sign(v) * np.abs(v) ** 0.3
    PH, TH = np.meshgrid(ph, th, indexing='ij')
    P = np.stack([f(np.cos(TH)) * f(np.cos(PH)) * s[0], f(np.cos(TH)) * f(np.sin(PH)) * s[1], f(np.sin(TH)) * s[2]], -1).reshape(-1, 3)
    if rx:
        cr, sr = math.cos(rx), math.sin(rx)
        P = P @ np.array([[1, 0, 0], [0, cr, -sr], [0, sr, cr]]).T
    T = grid_tris(nu, nv)
    Q = P + c
    T = drop_degenerate(Q, T)
    return Q, orient_out(Q, T, c)


def orient_out(P, T, c):
    f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    return T[:, ::-1] if np.sum(np.einsum('ij,ij->i', f, P[T].mean(1) - c)) < 0 else T


def cyl(a, b, r, n, cap=True):
    a, b = np.asarray(a, float), np.asarray(b, float)
    d = b - a; d /= np.linalg.norm(d)
    e1 = np.cross(d, [0, 0, 1] if abs(d[2]) < 0.9 else [1, 0, 0]); e1 /= np.linalg.norm(e1)
    e2 = np.cross(d, e1)
    P = []
    for i in range(n + 1):
        t = 2 * math.pi * i / n
        o = r * (math.cos(t) * e1 + math.sin(t) * e2)
        P += [a + o, b + o]
    P = np.array(P)
    T = grid_tris(n + 1, 2)
    if cap:
        k = len(P); P = np.vstack([P, a, b])
        T = list(T) + [(k, 2 * ((i + 1) % (n + 1)), 2 * i) for i in range(n)] + [(k + 1, 2 * i + 1, 2 * ((i + 1) % (n + 1)) + 1) for i in range(n)]
        T = np.array(T)
    c = (a + b) / 2
    f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    if np.sum(np.einsum('ij,ij->i', f, P[T].mean(1) - c)) < 0: T = T[:, ::-1]
    return P, T


# ============================================================================ optiques
def project(front, x0, x1, z0, z1, nx, nz, off=0.004, corner=0.0):
    """Grille (x, z) projetée sur la face avant (front=True) ou arrière de la caisse, le long de y."""
    xs = np.linspace(x0, x1, nx); zs = np.linspace(z0, z1, nz)
    P = []
    for x in xs:
        for z in zs:
            lo, hi = (1.6, YF) if front else (YR, -1.6)
            for _ in range(40):                      # dichotomie sur y : largeur de section à la hauteur z
                m = (lo + hi) / 2
                xm = float(section(m, float(th_of_z(m, z)))[0])
                if (xm > x) == front: lo = m
                else: hi = m
            y = (lo + hi) / 2
            P.append((x, y + (off if front else -off), z))
    P = np.array(P)
    if corner:  # arrondi des angles : on rabat les coins vers l'intérieur
        pass
    return P, grid_tris(nx, nz, flip=front)


def lamps(emit, light_bone, res):
    n = max(3, int(7 * res))
    L = lambda name: (lambda Q: cell_uv(LT[name], 4, (Q[:, 0] - Q[:, 0].min()) / max(np.ptp(Q[:, 0]), 1e-6),
                                        1 - (Q[:, 2] - Q[:, 2].min()) / max(np.ptp(Q[:, 2]), 1e-6)))
    # avant : projecteurs (bloc horizontal effilé), clignotants dessous
    for sx, lr in ((1, 'r'), (-1, 'l')):
        P, T = project(True, 0.50, 0.86, 0.065, 0.165, n + 2, n)
        light_bone(f'headlight_{lr}', (sx * 0.68, float(P[:, 1].mean()), 0.115))
        emit(P * [sx, 1, 1], T if sx > 0 else T[:, ::-1], 'vehicle_lightsemissive', f'head{lr}', f'headlight_{lr}', both=False,
             uv0=L('head'))
        P, T = project(True, 0.52, 0.84, 0.03, 0.058, n, 2)
        light_bone(f'indicator_{lr}f', (sx * 0.68, float(P[:, 1].mean()), 0.045))
        emit(P * [sx, 1, 1], T if sx > 0 else T[:, ::-1], 'vehicle_lightsemissive', f'ind{lr}f', f'indicator_{lr}f', both=False,
             uv0=L('amber'))
    # calandre chromée à lames verticales + cadre chromé
    P, T = project(True, -0.36, 0.36, 0.0, 0.19, n + 4, n, off=0.003)
    emit(P, T, 'vehicle_mesh', 'grille', 'bodyshell', both=False,
         uv0=lambda Q: cell_uv(SW['grille'], 8, (Q[:, 0] + 0.36) / 0.72, 1 - Q[:, 2] / 0.19))
    for z0, z1 in ((-0.012, 0.0), (0.19, 0.202)):
        P, T = project(True, -0.38, 0.38, z0, z1, n + 4, 2, off=0.005)
        emit(P, T, 'vehicle_mesh', 'chrome', 'bodyshell', both=False)
    for x0 in (-0.38, 0.365):
        P, T = project(True, x0, x0 + 0.015, -0.012, 0.202, 2, n, off=0.005)
        emit(P, T, 'vehicle_mesh', 'chrome', 'bodyshell', both=False)
    # feux à éclats dissimulés : petites LED claires derrière la calandre et dans le bouclier
    sir = [('siren1', -0.22, 0.10), ('siren2', 0.22, 0.10), ('siren3', -0.62, -0.12), ('siren4', 0.62, -0.12)]
    for name, x, z in sir:
        P, T = project(True, x - 0.05, x + 0.05, z - 0.012, z + 0.012, 2, 2, off=0.007)
        light_bone(name, (x, float(P[:, 1].mean()), z))
        emit(P, T, 'vehicle_lightsemissive', 'siren_led', name, both=False, uv0=L('reverse'))
    # arrière : feux (bandeau rouge), recul, clignotants
    for sx, lr in ((1, 'r'), (-1, 'l')):
        P, T = project(False, 0.46, 0.88, 0.335, 0.405, n + 2, max(2, n // 2))
        light_bone(f'taillight_{lr}', (sx * 0.70, float(P[:, 1].mean()), 0.37))
        emit(P * [sx, 1, 1], T if sx > 0 else T[:, ::-1], 'vehicle_lightsemissive', f'tail{lr}', f'taillight_{lr}', both=False, uv0=L('tail'))
        P, T = project(False, 0.46, 0.88, 0.275, 0.33, n + 2, max(2, n // 2))
        light_bone(f'brakelight_{lr}', (sx * 0.70, float(P[:, 1].mean()), 0.30))
        emit(P * [sx, 1, 1], T if sx > 0 else T[:, ::-1], 'vehicle_lightsemissive', f'brake{lr}', f'brakelight_{lr}', both=False, uv0=L('tail'))
        P, T = project(False, 0.46, 0.66, 0.235, 0.27, n, 2)
        light_bone(f'reversinglight_{lr}', (sx * 0.56, float(P[:, 1].mean()), 0.25))
        emit(P * [sx, 1, 1], T if sx > 0 else T[:, ::-1], 'vehicle_lightsemissive', f'rev{lr}', f'reversinglight_{lr}', both=False, uv0=L('reverse'))
        P, T = project(False, 0.68, 0.88, 0.235, 0.27, n, 2)
        light_bone(f'indicator_{lr}r', (sx * 0.78, float(P[:, 1].mean()), 0.25))
        emit(P * [sx, 1, 1], T if sx > 0 else T[:, ::-1], 'vehicle_lightsemissive', f'ind{lr}r', f'indicator_{lr}r', both=False, uv0=L('amber'))
    # bandeau noir entre les feux arrière (signature)
    P, T = project(False, -0.45, 0.45, 0.33, 0.40, n + 4, 2, off=0.002)      # bandeau noir laqué
    emit(P, T, 'vehicle_mesh', 'trim', 'bodyshell', both=False)
    P, T = project(False, -0.45, 0.45, 0.318, 0.33, n + 4, 2, off=0.003)    # filet chromé
    emit(P, T, 'vehicle_mesh', 'chrome', 'bodyshell', both=False)
    # 3e feu stop sous le pavillon, derrière la lunette
    y3 = Y_RRF - 0.08
    z3 = float(green(y3, 1.0)[2]) - 0.05
    P = np.array([[-0.20, y3, z3 - 0.018], [0.20, y3, z3 - 0.018], [0.20, y3, z3 + 0.012], [-0.20, y3, z3 + 0.012]])
    light_bone('brakelight_m', (0, y3, z3))
    emit(P, [(0, 1, 2), (0, 2, 3)], 'vehicle_lightsemissive', 'brakem', 'brakelight_m', both=False, uv0=L('brake3'))
    # rampe à éclats intérieure sur la plage arrière (orientée vers l'arrière)
    for name, x, col in (('siren5', -0.45, 'blue'), ('siren6', -0.15, 'red'), ('siren7', 0.15, 'blue'), ('siren8', 0.45, 'red')):
        y, z = -1.40, 0.48                     # barre LED fine posée sur la plage arrière (extra 2)
        P = np.array([[x + 0.11, y, z - 0.012], [x - 0.11, y, z - 0.012], [x - 0.11, y, z + 0.012], [x + 0.11, y, z + 0.012]])
        light_bone(name, (x, y, z))
        emit(P, [(0, 2, 1), (0, 3, 2)], 'vehicle_lightsemissive', 'siren_led', name, both=False, uv0=L('reverse'))
        Pb, Tb = rbox((x, y + 0.02, z), (0.12, 0.018, 0.02), 1)
        emit(Pb, Tb, 'vehicle_mesh', 'trim', 'extra_2', both=False)


# ============================================================================ détails
def details(emit, sk, res, full):
    # plaques
    yb = float(project(False, 0.0, 0.0, 0.12, 0.12, 1, 1)[0][0, 1]) - 0.004
    P = np.array([[-0.155, yb, 0.11], [0.155, yb, 0.11], [0.155, yb, 0.265], [-0.155, yb, 0.265]])
    emit(P, [(0, 1, 2), (0, 2, 3)], 'vehicle_licenseplate', 'plate', 'bodyshell', both=False,
         uv0=lambda Q: np.stack([(Q[:, 0] + 0.155) / 0.31, 1 - (Q[:, 2] - 0.11) / 0.155], -1))
    yf = float(project(True, 0.0, 0.0, -0.12, -0.12, 1, 1)[0][0, 1]) + 0.006
    P = np.array([[-0.155, yf, -0.195], [0.155, yf, -0.195], [0.155, yf, -0.04], [-0.155, yf, -0.04]])
    emit(P, [(0, 2, 1), (0, 3, 2)], 'vehicle_licenseplate', 'plate', 'bumper_f', both=False,
         uv0=lambda Q: np.stack([(-Q[:, 0] + 0.155) / 0.31, 1 - (Q[:, 2] + 0.195) / 0.155], -1))
    # rétroviseurs (sur les portes avant), générés à droite puis symétrisés
    y = 0.70
    b = green(y, 0.02)
    base = np.array([float(b[0]) + 0.01, y, float(b[2]) + 0.02])
    P, T = rbox(base + [0.09, -0.02, 0.05], (0.09, 0.06, 0.055), 2)
    emit(P, T, 'vehicle_paint3', 'paint', 'door_pside_f', 'door_dside_f', uv0=lambda Q: np.tile([0.5, 0.5], (len(Q), 1)))
    P, T = rbox(base + [0.03, 0.0, 0.02], (0.03, 0.03, 0.02), 1)
    emit(P, T, 'vehicle_mesh', 'trim', 'door_pside_f', 'door_dside_f')
    P = np.array([[0.015, -0.082, 0.0], [0.17, -0.082, 0.0], [0.17, -0.082, 0.095], [0.015, -0.082, 0.095]]) + base + [0, 0, 0.003]
    emit(P, [(0, 1, 2), (0, 2, 3)], 'vehicle_mesh', 'mirror', 'door_pside_f', 'door_dside_f')
    # poignées de porte (noires, encastrées)
    for side, lr, sx in SIDES:
        for pos in ('f', 'r'):
            i = sk.idx[f'handle_{side}side_{pos}']
            c = sk.bones[i]['world']
            P, T = rbox(c + [sx * 0.004, 0, 0], (0.012, 0.075, 0.016), 1)
            emit(P, T, 'vehicle_mesh', 'trim', f'door_{side}side_{pos}', both=False)
    # échappement double (côté droit)
    for dx in (-0.06, 0.06):
        a = np.array([0.52 + dx, YR + 0.35, -0.36]); b = np.array([0.52 + dx, YR + 0.03, -0.36])
        P, T = cyl(a, b, 0.032, 12)
        emit(P, T, 'vehicle_mesh', 'chrome', 'exhaust', both=False)
    # trappe à carburant
    c = sk.bones[sk.idx['petrolcap']]['world']
    P = np.array([[0, -0.07, -0.06], [0, 0.07, -0.06], [0, 0.07, 0.06], [0, -0.07, 0.06]], float)
    yy = c[1] + P[:, 1]; zz = c[2] + P[:, 2]
    xs = np.array([float(section(y, float(th_of_z(y, z)))[0]) + 0.002 for y, z in zip(yy, zz)])
    P = np.stack([xs, yy, zz], -1)
    emit(P, [(0, 1, 2), (0, 2, 3)], 'vehicle_mesh', 'trim', 'petrolcap', both=False)
    # antenne « aileron » sur l'arrière du pavillon (extra_1)
    yA = Y_RRF + 0.10; zA = float(green(yA, 1.0)[2])
    P, T = rbox((0, yA, zA + 0.03), (0.03, 0.09, 0.035), 2)
    P[:, 2] += np.clip((yA - P[:, 1]) / 0.09, 0, 1) * 0.0 + np.clip((P[:, 1] - yA + 0.09) / 0.18, 0, 1) * 0.0
    emit(P, T, 'vehicle_paint3', 'paint', 'extra_1', both=False, uv0=lambda Q: np.tile([0.5, 0.5], (len(Q), 1)))


# ============================================================================ roue (enfant wheel_lf, repère local)
def wheel(res=1.0):
    """Roue gauche en repère local : face extérieure vers -x."""
    seg = max(12, int(40 * res))
    out = {}

    def add(key, P, T, U0):
        m = out.setdefault(key, Mesh()); m.add(P, T, None, U0)

    tyre = [(0.108, 0.252), (0.120, 0.276), (0.124, 0.306), (0.117, 0.336), (0.097, 0.351), (0.0, WR),
            (-0.097, 0.351), (-0.117, 0.336), (-0.124, 0.306), (-0.120, 0.276), (-0.108, 0.252)]
    P, T = revolve(tyre, seg)
    add(('vehicle_mesh', 'rubber'), P, T, swatch_uv('rubber', len(P)))
    # jante : fût, lèvre, voile à 6 doubles branches, moyeu, disque de frein
    barrel = [(-0.100, 0.250), (-0.100, 0.242), (0.103, 0.242), (0.103, 0.252)]
    P, T = revolve(barrel, seg)
    add(('vehicle_mesh', 'rimdark'), P, T, swatch_uv('rimdark', len(P)))
    lip = [(-0.106, 0.257), (-0.110, 0.250), (-0.096, 0.232), (-0.090, 0.226)]
    P, T = revolve(lip, seg)
    add(('vehicle_mesh', 'rim'), P, T, swatch_uv('rim', len(P)))
    hub = [(-0.050, 0.070), (-0.070, 0.062), (-0.074, 0.040), (-0.074, 0.0)]
    P, T = revolve(hub, max(12, seg // 2))
    add(('vehicle_mesh', 'rim'), P, T, swatch_uv('rim', len(P)))
    P, T = revolve([(0.04, 0.0), (0.04, 0.168), (0.02, 0.168), (0.02, 0.0)], max(12, seg // 2))
    add(('vehicle_mesh', 'disc'), P, T, swatch_uv('disc', len(P)))
    for k in range(10):                       # 10 branches fines polies
        for d in (0,):
            a = 2 * math.pi * k / 10
            c, s = math.cos(a), math.sin(a)
            # branche : profil trapézoïdal qui s'affine et recule vers la lèvre
            r0, r1 = 0.062, 0.232
            x0, x1 = -0.072, -0.082
            w0, w1 = 0.015, 0.008
            Q = []
            for r, x, w in ((r0, x0, w0), (r1, x1, w1)):
                for ww, dx in ((-w, 0.0), (w, 0.0), (w, 0.022), (-w, 0.022)):
                    Q.append((x + dx, r * c - ww * s, r * s + ww * c))
            Q = np.array(Q)
            T = [(0, 1, 5), (0, 5, 4), (1, 2, 6), (1, 6, 5), (2, 3, 7), (2, 7, 6), (3, 0, 4), (3, 4, 7)]
            T = np.array(T)
            cc = Q.mean(0)
            f = np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]])
            if np.sum(np.einsum('ij,ij->i', f, Q[T].mean(1) - cc)) < 0: T = T[:, ::-1]
            add(('vehicle_mesh', 'rim'), Q, T, swatch_uv('rim', len(Q)))
    # écrous
    for k in range(5):
        a = 2 * math.pi * k / 5 + 0.3
        c0 = np.array([-0.075, 0.045 * math.cos(a), 0.045 * math.sin(a)])
        P, T = cyl(c0, c0 + [-0.012, 0, 0], 0.008, 6)
        add(('vehicle_mesh', 'chrome'), P, T, swatch_uv('chrome', len(P)))
    return out


def revolve(profile, seg):
    """Révolution autour de x d'un profil [(x, r)] ; normales vers l'extérieur du profil parcouru."""
    prof = np.asarray(profile, float)
    k = len(prof)
    a = np.linspace(0, 2 * math.pi, seg + 1)
    P = np.stack([np.repeat(prof[None, :, 0], seg + 1, 0),
                  prof[None, :, 1] * np.cos(a)[:, None], prof[None, :, 1] * np.sin(a)[:, None]], -1).reshape(-1, 3)
    T = grid_tris(seg + 1, k, flip=True)
    return P, drop_degenerate(P, T)
