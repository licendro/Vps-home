"""Rendu logiciel de contrôle (aperçus PNG) directement depuis nos maillages et nos textures."""
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import model as M  # noqa: E402
import frag  # noqa: E402

PAINT = np.array([22, 36, 64.])
GLASS = np.array([28, 36, 46.])


def rotate_about(P, c, axis, ang):
    c = np.asarray(c, float); k = {'x': 0, 'y': 1, 'z': 2}[axis]
    ca, sa = math.cos(ang), math.sin(ang)
    R = np.eye(3)
    i, j = [a for a in range(3) if a != k]
    R[i, i], R[i, j], R[j, i], R[j, j] = ca, -sa, sa, ca
    return (P - c) @ R.T + c


def collect(sk, parts, wheels, open_parts=False):
    """-> liste de (P, N, U0, U1, T, kind)"""
    out = []
    root = {}
    for i, b in enumerate(sk.bones):
        n, p = b['name'], b['parent']
        while p > 0 and sk.bones[p]['name'] not in frag.JOINTS: p = sk.bones[p]['parent']
        root[n] = n if n in frag.JOINTS else (sk.bones[p]['name'] if p > 0 else None)
    for (sh, mat, bone), mesh in parts.items():
        m = mesh.merged()
        if m is None: continue
        P, N, U0, U1, T = m
        if bone in ('extra_2',): continue
        j = root.get(bone)
        if open_parts and j:
            ax, lo, hi = frag.JOINTS[j]
            ang = hi if abs(hi) > abs(lo) else lo
            c = sk.bones[sk.idx[j]]['world']
            P = rotate_about(P, c, ax, ang); N = rotate_about(N, (0, 0, 0), ax, ang)
        kind = {'vehicle_paint3': 'paint', 'vehicle_vehglass': 'glass', 'vehicle_vehglass_inner': 'glass',
                'vehicle_lightsemissive': 'light', 'vehicle_licenseplate': 'plate'}.get(sh, 'mesh')
        out.append((P, N, U0, U1, T, kind))
    for k, sx in (('wheel_lf', -1), ('wheel_rf', 1), ('wheel_lr', -1), ('wheel_rr', 1)):
        pos = sk.bones[sk.idx[k]]['world']
        for key, mesh in wheels.items():
            P, N, U0, U1, T = mesh.merged()
            if sx > 0: P = P * [-1, 1, 1]; N = N * [-1, 1, 1]; T = T[:, ::-1]
            out.append((P + pos, N, U0, U1, T, 'mesh'))
    return out


def render(items, tex, yaw, pitch, out, size=1000, title=None, bg=(232, 236, 242)):
    det, lig, liv = (np.asarray(tex[k].convert('RGBA'), float) / 255 for k in ('detail', 'lights', 'sign'))
    cy, sy, cp, sp = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch)
    Rz = np.array([[cy, -sy, 0], [sy, cy, 0], [0, 0, 1]])
    Rx = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]])
    R = Rx @ Rz                               # caméra : x écran, y profondeur, z haut
    allp = np.vstack([it[0] for it in items if it[5] == 'paint'])
    c = (allp.max(0) + allp.min(0)) / 2
    Q = (allp - c) @ R.T
    sc = size * 0.86 / max(np.ptp(Q[:, 0]), np.ptp(Q[:, 2]) * 1.6)
    img = np.empty((size, size, 3)); img[:] = bg
    zb = np.full((size, size), np.inf)
    Ld = np.array([0.35, -0.55, 0.76]); Ld /= np.linalg.norm(Ld)
    view = R.T @ np.array([0, 1.0, 0])         # direction de visée (monde)
    passes = [[it for it in items if it[5] != 'glass'], [it for it in items if it[5] == 'glass']]
    for pi, group in enumerate(passes):
        for P, N, U0, U1, T, kind in group:
            S = (P - c) @ R.T
            X = size / 2 + S[:, 0] * sc; Y = size * 0.55 - S[:, 2] * sc; Z = S[:, 1]
            fn = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
            keep = (fn @ view) < 0                   # élimination des faces arrière
            for t in T[keep]:
                x, y, z = X[t], Y[t], Z[t]
                x0, x1 = int(max(0, x.min())), int(min(size - 1, x.max()) + 1)
                y0, y1 = int(max(0, y.min())), int(min(size - 1, y.max()) + 1)
                if x1 <= x0 or y1 <= y0: continue
                d = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
                if abs(d) < 1e-9: continue
                gx, gy = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
                w0 = ((y[1] - y[2]) * (gx - x[2]) + (x[2] - x[1]) * (gy - y[2])) / d
                w1 = ((y[2] - y[0]) * (gx - x[2]) + (x[0] - x[2]) * (gy - y[2])) / d
                w2 = 1 - w0 - w1
                m = (w0 >= -1e-3) & (w1 >= -1e-3) & (w2 >= -1e-3)
                zz = w0 * z[0] + w1 * z[1] + w2 * z[2]
                sub = zb[y0:y1, x0:x1]; m &= zz < sub - 1e-5
                if not m.any(): continue
                n = (w0[..., None] * N[t[0]] + w1[..., None] * N[t[1]] + w2[..., None] * N[t[2]])
                n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9
                dif = np.clip(n @ Ld, 0, 1)[..., None]
                refl = n - 2 * (n @ view)[..., None] * view
                spec = np.clip(refl @ Ld, 0, 1)[..., None] ** 24
                uv = lambda U: (w0[..., None] * U[t[0]] + w1[..., None] * U[t[1]] + w2[..., None] * U[t[2]])
                def samp(A, u):
                    h, w = A.shape[:2]
                    return A[np.clip((u[..., 1] % 1 * h).astype(int), 0, h - 1), np.clip((u[..., 0] % 1 * w).astype(int), 0, w - 1)]
                if kind == 'paint':
                    base = np.broadcast_to(PAINT, m.shape + (3,)).copy()
                    s = samp(liv, uv(U1)); base = s[..., :3] * 255 * s[..., 3:4] + base * (1 - s[..., 3:4])
                    col = base * (0.32 + 0.75 * dif) + spec * 150 + 18 * (1 - abs(n @ Ld)[..., None])
                elif kind == 'glass':
                    behind = img[y0:y1, x0:x1]
                    col = behind * 0.30 + GLASS * (0.55 + 0.4 * dif) + spec * 200
                elif kind == 'light':
                    col = samp(lig, uv(U0))[..., :3] * 255 * (0.65 + 0.4 * dif) + spec * 120
                elif kind == 'plate':
                    col = np.broadcast_to(np.array([226, 230, 236.]), m.shape + (3,)) * (0.5 + 0.5 * dif)
                else:
                    col = samp(det, uv(U0))[..., :3] * 255 * (0.4 + 0.75 * dif) + spec * 60
                reg = img[y0:y1, x0:x1]; reg[m] = col[m]
                if pi == 0: sub[m] = zz[m]
    im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    if title:
        d = ImageDraw.Draw(im)
        d.text((24, 20), title, font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26), fill=(20, 30, 50))
    im.save(out)
    return im


if __name__ == '__main__':
    work = sys.argv[1]
    lod = sys.argv[2] if len(sys.argv) > 2 else 'med'
    res = {'high': 1.0, 'med': 0.55, 'low': 0.3}[lod]
    sk, parts = M.build(res, lod)
    wheels = M.wheel(res)
    tex = {'detail': Image.open(f'{work}/mccasentinelle_detail.png'), 'lights': Image.open(f'{work}/mccasentinelle_lights.png'),
           'sign': Image.open(f'{work}/mccasentinelle_sign_1.png')}
    views = [('trois_quarts_avant', math.radians(-38), math.radians(14), False),
             ('trois_quarts_arriere', math.radians(140), math.radians(16), False),
             ('profil', math.radians(-90), math.radians(2), False),
             ('ouvrants', math.radians(-50), math.radians(22), True)]
    sel = sys.argv[3].split(',') if len(sys.argv) > 3 else [v[0] for v in views]
    for name, yaw, pitch, op in views:
        if name not in sel: continue
        render(collect(sk, parts, wheels, op), tex, yaw, pitch, f'{work}/render_{name}.png', size=int(os.environ.get('SIZE', 900)))
        print('ok', name)
