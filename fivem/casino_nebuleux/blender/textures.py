"""Genere les textures tuilables (1024 px) du Nebuleux des Flots -> out/textures/*.png"""
import os, numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'out', 'textures'); os.makedirs(OUT, exist_ok=True)
N = 1024; rng = np.random.default_rng(7)

def noise(scale, oct=5):
    """bruit de valeur tuilable"""
    out = np.zeros((N, N))
    for o in range(oct):
        s = scale * 2 ** o; g = rng.random((s, s))
        x = np.linspace(0, s, N, endpoint=False); i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f)
        a = g[i][:, i]; b = g[(i + 1) % s][:, i]; c = g[i][:, (i + 1) % s]; d = g[(i + 1) % s][:, (i + 1) % s]
        F1 = f[:, None]; F2 = f[None, :]
        out += ((a * (1 - F1) + b * F1) * (1 - F2) + (c * (1 - F1) + d * F1) * F2) / 2 ** o
    return out / out.max()

def save(name, rgb):
    Image.fromarray(np.clip(rgb * 255, 0, 255).astype(np.uint8)).save(os.path.join(OUT, name + '.png')); print(name)

def col(c): return np.array(c)[None, None, :]
y, x = np.mgrid[0:N, 0:N] / N

# bois de teck (lames horizontales, 8 par tuile)
pl = (y * 8).astype(int); tone = rng.uniform(.8, 1.15, 8)[pl]
grain = np.sin((x * 40 + noise(8) * 6 + pl * 3.1) * np.pi) * .5 + .5
w = col((.42, .27, .15)) * (tone * (.85 + .15 * grain))[..., None]
gap = ((y * 8) % 1 < .025) | (((x + pl * .37) % 1) < .004)
w[gap] = (.08, .05, .03); save('bois_teck', w)

# vitrage : teinte bleu nuit + reflet vertical doux
g = col((.08, .13, .19)) + col((.10, .14, .16)) * (noise(2, 3) ** 2)[..., None] + col((.05, .06, .07)) * np.sin(x * np.pi * 2)[..., None] ** 8
save('vitrage', g)

# bardage composite anthracite (panneaux 4 x 2, joints creux)
p = col((.13, .135, .15)) * (.9 + .2 * noise(16, 4))[..., None]
seam = ((x * 4) % 1 < .012) | ((y * 2) % 1 < .012); p[seam] = (.03, .03, .035)
save('bardage', p)

# aluminium brosse (menuiseries)
b = noise(4, 2)[:, :1] * np.ones((1, N)); a = col((.10, .10, .11)) + col((.06, .06, .06)) * (b * .5 + noise(64, 2) * .5)[..., None]
save('alu_brosse', a)

# beton (pilotis)
c = col((.58, .57, .54)) * (.78 + .3 * noise(6))[..., None] - col((.08, .08, .08)) * (noise(32, 3) > .8)[..., None]
save('beton', c)

# dalle beton lisse clair (planchers, nez de dalle)
d = col((.80, .79, .76)) * (.92 + .1 * noise(4, 4))[..., None]; save('beton_lisse', d)

# mosaique du bassin
t = (x * 32).astype(int) + 7 * (y * 32).astype(int); tc = rng.uniform(.85, 1.1, 32 * 32 * 8)[t % (32 * 32 * 8)]
m = col((.10, .48, .60)) * tc[..., None]; m[((x * 32) % 1 < .07) | ((y * 32) % 1 < .07)] = (.85, .88, .86); save('mosaique', m)

# ---- cartes de normales (depuis des hauteurs) + vitrage avec alpha
def nmap(name, h, k=4.0):
    gy, gx = np.gradient(h); n = np.dstack([-gx * k * N / 64, gy * k * N / 64, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True); save(name, n * .5 + .5)
hp = grain * .15 + .85; hp[gap] = 0; nmap('bois_teck_n', hp, 2)
hb = .9 + .05 * noise(16, 4); hb[seam] = 0; nmap('bardage_n', hb, 2)
hc = noise(6) * .6 + noise(32, 3) * .4; nmap('beton_n', hc, 6)
hm = np.ones((N, N)); hm[((x * 32) % 1 < .07) | ((y * 32) % 1 < .07)] = .4; nmap('mosaique_n', hm, 1)
ha = noise(4, 2)[:, :1] * np.ones((1, N)) * .3 + noise(64, 2) * .1; nmap('alu_brosse_n', ha, 3)
Image.fromarray(np.dstack([np.clip(g * 255, 0, 255).astype(np.uint8), np.full((N, N, 1), 150, np.uint8)])).save(os.path.join(OUT, 'vitrage_a.png'))
print('normales + alpha')
