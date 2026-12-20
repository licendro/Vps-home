import sys, re, numpy as np
from PIL import Image
def load(path, folder):
    s = open(path).read()
    shaders = re.findall(r'<Name>(\w+)</Name></Item>', s)
    geos = re.findall(r'<ShaderIndex value="(\d+)" />.*?<Data>(.*?)</Data>.*?<IndexBuffer>\s*<Data>(.*?)</Data>', s, re.S)
    return [(np.asarray(Image.open(f'{folder}/_preview/{shaders[int(si)]}.png').convert('RGB'), dtype=float),
             np.array([[float(x) for x in l.split()] for l in vd.strip().split('\n')]),
             np.array([int(x) for x in idd.split()]).reshape(-1, 3)) for si, vd, idd in geos]
def render(parts, yaw, pitch, out, size=1000):
    cy, sy, cp, sp = np.cos(yaw), np.sin(yaw), np.cos(pitch), np.sin(pitch)
    R = np.array([[cy, -sy, 0], [sy * cp, cy * cp, -sp], [sy * sp, cy * sp, cp]])
    allp = np.vstack([p[1][:, :3] for p in parts]); c = (allp.max(0) + allp.min(0)) / 2
    sc = size * .8 / np.ptp((allp - c) @ R.T, 0)[[0, 2]].max()
    img = np.full((size, size, 3), (236, 239, 244), float); zb = np.full((size, size), np.inf)
    L = np.array([.35, -.75, .55]); L /= np.linalg.norm(L)
    for tex, V, I in parts:
        th, tw = tex.shape[:2]
        P = (V[:, :3] - c) @ R.T
        X = size / 2 + P[:, 0] * sc; Y = size / 2 - P[:, 2] * sc; Z = P[:, 1]
        for t in I:
            x, y, z = X[t], Y[t], Z[t]
            if (x[1] - x[0]) * (y[2] - y[0]) - (x[2] - x[0]) * (y[1] - y[0]) >= 0: continue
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
            sub = zb[y0:y1, x0:x1]; m &= zz < sub
            if not m.any(): continue
            u = w0 * V[t[0], 10] + w1 * V[t[1], 10] + w2 * V[t[2], 10]; v = w0 * V[t[0], 11] + w1 * V[t[1], 11] + w2 * V[t[2], 11]
            col = tex[np.clip((v * th).astype(int), 0, th - 1), np.clip((u * tw).astype(int), 0, tw - 1)]
            n = V[t, 3:6].mean(0); n /= np.linalg.norm(n) or 1
            shade = .42 + .58 * max(0, n @ L)
            reg = img[y0:y1, x0:x1]; reg[m] = col[m] * shade; sub[m] = zz[m]
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).resize((size // 2 * 2 // 1, size), Image.LANCZOS).save(out)
render(load(sys.argv[1], sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5])
