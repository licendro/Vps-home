import sys, os, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paths import WORK, NKXML, CONV, HERE
from yft import geos, shaders
SRC = NKXML + ''
s = open(SRC + 'nkcruiser_hi/nkcruiser_hi.yft.xml').read()
SH = shaders(s); G = geos(s)
PAINT = np.array([18, 30, 54], float)
def avg_tex(name):
    for d in ('nkcruiser', 'nkcruiser+hi', 'nkcruiser_hi'):
        f = f'{SRC}{d}/{name}.dds'
        if os.path.exists(f):
            try: return np.asarray(Image.open(f).convert('RGB').resize((64, 64)), float)
            except Exception: pass
    return None
def material(si):
    f, t = SH[si]
    d = t.get('DiffuseSampler', '')
    if si <= 2: return 'paint', None
    if 'glass' in d or f in ('hash_2315A09A',): return 'glass', np.array([20, 26, 34.])
    if 'tyre' in d: return 'solid', np.array([22, 22, 24.])
    if 'lights' in d: return 'solid', np.array([150, 150, 160.])
    tx = avg_tex(d)
    if tx is not None: return 'tex', tx
    return 'solid', np.array([60, 62, 68.])
import re
NAMES = re.findall(r'<Name>(\w+)</Name>\s*<Tag value', re.search(r'<Skeleton>(.*?)</Skeleton>', s, re.S).group(1))
TR = {n: np.array([float(a) for a in t]) for n, *t in re.findall(r'<Name>(\w+)</Name>\s*<Tag value="\d+" />\s*<Index value="\d+" />\s*<ParentIndex value="-?\d+" />.*?<Translation x="([^"]+)" y="([^"]+)" z="([^"]+)" />', re.search(r'<Skeleton>(.*?)</Skeleton>', s, re.S).group(1), re.S)}
HIDE = {'extra_1','siren1','siren2','siren3','siren4','siren5','siren6','siren_glass1','siren_glass2','siren_glass3','extra_5','extra_6','extralight_1','extralight_2','extra_9'}
def render(livery, yaw, pitch, out, size=1100, extras_off=()):
    lv = np.asarray(livery.convert('RGBA'), float) / 255; lh, lw = lv.shape[:2]
    cy, sy, cp, sp = np.cos(yaw), np.sin(yaw), np.cos(pitch), np.sin(pitch)
    R = np.array([[cy, -sy, 0], [sy * cp, cy * cp, -sp], [sy * sp, cy * sp, cp]])
    allp = np.vstack([g[2][:, :3] for g in G if g[0] <= 2]); c = (allp.max(0) + allp.min(0)) / 2
    sc = size * .82 / np.ptp((allp - c) @ R.T, 0)[[0, 2]].max()
    img = np.full((size, size, 3), (232, 236, 242), float); zb = np.full((size, size), np.inf)
    Ld = np.array([.4, -.6, .7]); Ld /= np.linalg.norm(Ld)
    GG = []
    for si, off, V, I in G:
        if 'BlendIndices' in off:
            b = V[:, off['BlendIndices'] + 2].astype(int); hid = np.array([NAMES[k] in HIDE for k in range(len(NAMES))])[b]
            I = I[~hid[I].any(1)]
            GG.append((si, off, V, I))
        else:  # roue (modèle à l'origine) : copiée sur les 4 moyeux
            for w in ('wheel_lf', 'wheel_rf', 'wheel_lr', 'wheel_rr'):
                V2 = V.copy(); pos = TR[w]
                if pos[0] > 0: V2[:, 0] *= -1; V2[:, off['Normal']] *= -1; I2 = I[:, ::-1]
                else: I2 = I
                V2[:, :3] += pos; GG.append((si, off, V2, I2))
    for si, off, V, I in GG:
        kind, base = material(si)
        if 'BlendIndices' not in off:
            kind = 'solid'; base = np.array([24, 24, 26.])
        P = (V[:, :3] - c) @ R.T
        Xs = size / 2 + P[:, 0] * sc; Ys = size / 2 - P[:, 2] * sc; Zs = P[:, 1]
        Nn = V[:, off['Normal']:off['Normal'] + 3]
        uv1 = V[:, off['TexCoord1']:off['TexCoord1'] + 2] if 'TexCoord1' in off else None
        uv0 = V[:, off['TexCoord0']:off['TexCoord0'] + 2] if 'TexCoord0' in off else None
        for t in I:
            x, y, z = Xs[t], Ys[t], Zs[t]
            x0, x1 = int(max(0, x.min())), int(min(size - 1, x.max()) + 1); y0, y1 = int(max(0, y.min())), int(min(size - 1, y.max()) + 1)
            if x1 <= x0 or y1 <= y0: continue
            gx, gy = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
            d = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
            if abs(d) < 1e-9: continue
            w0 = ((y[1] - y[2]) * (gx - x[2]) + (x[2] - x[1]) * (gy - y[2])) / d
            w1 = ((y[2] - y[0]) * (gx - x[2]) + (x[0] - x[2]) * (gy - y[2])) / d
            w2 = 1 - w0 - w1
            m = (w0 >= -1e-4) & (w1 >= -1e-4) & (w2 >= -1e-4)
            zz = w0 * z[0] + w1 * z[1] + w2 * z[2]
            sub = zb[y0:y1, x0:x1]; m &= zz < sub - 1e-4
            if not m.any(): continue
            n = (Nn[t] @ R.T).mean(0); n /= np.linalg.norm(n) or 1
            nw = Nn[t].mean(0); nw /= np.linalg.norm(nw) or 1
            shade = .38 + .62 * max(0, nw @ Ld)
            if kind == 'paint':
                col = np.broadcast_to(PAINT, m.shape + (3,)).copy()
                if uv1 is not None and uv1[t].max() > 0:
                    u = w0 * uv1[t[0], 0] + w1 * uv1[t[1], 0] + w2 * uv1[t[2], 0]; v = w0 * uv1[t[0], 1] + w1 * uv1[t[1], 1] + w2 * uv1[t[2], 1]
                    s_ = lv[np.clip((v * lh).astype(int), 0, lh - 1), np.clip((u * lw).astype(int), 0, lw - 1)]
                    col = s_[..., :3] * 255 * s_[..., 3:4] + col * (1 - s_[..., 3:4])
                spec = max(0, -n[1]) ** 18 * 70
                col = col * shade + spec
            elif kind == 'tex' and uv0 is not None:
                u = w0 * uv0[t[0], 0] + w1 * uv0[t[1], 0] + w2 * uv0[t[2], 0]; v = w0 * uv0[t[0], 1] + w1 * uv0[t[1], 1] + w2 * uv0[t[2], 1]
                th, tw = base.shape[:2]
                col = base[np.clip((v % 1 * th).astype(int), 0, th - 1), np.clip((u % 1 * tw).astype(int), 0, tw - 1)] * shade
            else:
                col = np.broadcast_to(base * shade + (25 if kind == 'glass' else 0), m.shape + (3,))
            reg = img[y0:y1, x0:x1]; reg[m] = col[m]; sub[m] = zz[m]
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(out)
if __name__ == '__main__':
    lv = Image.open(sys.argv[1]); render(lv, float(sys.argv[2]), float(sys.argv[3]), sys.argv[4])
