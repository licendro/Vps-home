# Livrées M.C.C.A pour la base NK Police Cruiser : calques RGBA 2048 posés via la carte texel -> 3D.
import sys, os, math, struct, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from paths import WORK, NKXML, CONV, HERE
from sealmod import seal
FS = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'; FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
GOLD = (212, 175, 55); GOLDL = (240, 208, 110); NAVY = (14, 26, 48); WHITE = (236, 240, 246)
d = np.load(WORK + 'posmap.npz'); P = d['P']; NR = d['N']
ok = ~np.isnan(P[..., 0]); X, Y, Z = (np.nan_to_num(P[..., i]) for i in range(3)); Nx, Ny, Nz = (NR[..., i] for i in range(3))
UU, VV = np.meshgrid((np.arange(2048) + .5) / 2048, (np.arange(2048) + .5) / 2048)
side_r = ok & (X > .3) & (np.abs(Nx) > .35); side_l = ok & (X < -.3) & (np.abs(Nx) > .35)

def text_img(lines, w_px):
    """lines = [(texte, police, taille, couleur, écart)] -> image RGBA serrée."""
    imgs = []
    for t, f, s, c, gap in lines:
        F = ImageFont.truetype(f, s); bb = F.getbbox(t)
        im = Image.new('RGBA', (bb[2] - bb[0] + 8, bb[3] - bb[1] + 8 + gap), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((4 - bb[0], 4 - bb[1]), t, font=F, fill=c + (255,))
        imgs.append(im)
    W = max(i.size[0] for i in imgs); H = sum(i.size[1] for i in imgs)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); y = 0
    for i in imgs: out.alpha_composite(i, ((W - i.size[0]) // 2, y)); y += i.size[1]
    return out

def stamp(L, mask, A, B, img, ca, cb, w):
    """Projette img (RGBA) centrée en (ca, cb) de largeur w mètres sur les texels de mask, coordonnées (A, B)."""
    arr = np.asarray(img, dtype=np.float32) / 255; ih, iw = arr.shape[:2]; h = w * ih / iw
    u = (A - (ca - w / 2)) / w; v = ((cb + h / 2) - B) / h
    m = mask & (u >= 0) & (u < 1) & (v >= 0) & (v < 1)
    s = arr[np.clip((v[m] * ih).astype(int), 0, ih - 1), np.clip((u[m] * iw).astype(int), 0, iw - 1)]
    a = s[:, 3:4]; L[m, :3] = s[:, :3] * a + L[m, :3] * (1 - a); L[m, 3:4] = a + L[m, 3:4] * (1 - a)

def band(L, mask, z0, z1, col, feather=.004):
    a = np.clip(np.minimum(Z - z0, z1 - Z) / feather + .5, 0, 1) * mask
    c = np.array(col, np.float32) / 255
    L[..., :3] = c * a[..., None] + L[..., :3] * (1 - a[..., None]); L[..., 3] = a + L[..., 3] * (1 - a)

def build(kind):
    L = np.zeros(P.shape[:2] + (4,), np.float32)
    sides = ((side_r, Y), (side_l, -Y))  # coordonnée horizontale vue de l'extérieur
    body = side_r | side_l
    if kind == 'mcca':
        band(L, body, .05, .105, GOLD); band(L, body, .105, .112, GOLDL); band(L, body, .028, .036, WHITE)
        big = seal(1400, text_top='M.C.C.A', text_bot='SAN ANDREAS')
        ring = Image.new('RGBA', (1520, 1520), (0, 0, 0, 0)); ImageDraw.Draw(ring).ellipse([0, 0, 1519, 1519], fill=NAVY + (255,)); ring.alpha_composite(big, (60, 60))
        title = text_img([('M.C.C.A', FS, 260, GOLD, 10)], 0)
        sub = text_img([('CONTRÔLE & CONFORMITÉ', FB, 90, WHITE, 6), ('DES AFFAIRES', FB, 90, WHITE, 0)], 0)
        gov = text_img([('GOUVERNEMENT', FB, 90, WHITE, 8), ('DE SAN ANDREAS', FB, 90, WHITE, 0)], 0)
        for m, A in sides:
            sgn = 1 if A is Y else -1
            stamp(L, m, A, Z, ring, sgn * .47, .03, .50)                      # porte avant : sceau sur la bande
            stamp(L, m, A, Z, title, sgn * -.56, .235, .78)                   # porte arrière : M.C.C.A
            stamp(L, m, A, Z, sub, sgn * -.56, -.08, .70)                     # sous la bande
            stamp(L, m, A, Z, gov, sgn * 1.62, .24, .42)                      # aile avant
        trunk = ok & (Y < -1.45) & (Nz > .45) & (UU > .79) & (VV > .18) & (VV < .5)
        stamp(L, trunk, X, Y, text_img([('M.C.C.A', FS, 260, GOLD, 0)], 0), 0, -1.95, .62)
        roof = ok & (Z > .7) & (UU > .4) & (UU < .76) & (VV > .2) & (VV < .47)
        stamp(L, roof, X, Y, text_img([('M.C.C.A', FB, 260, GOLD, 0)], 0), 0, -.35, .95)
    else:  # banalisée : un simple filet or et un petit sceau discret sur l'aile arrière
        band(L, body, .088, .096, GOLD)
        small = seal(600)
        for m, A in sides:
            sgn = 1 if A is Y else -1
            stamp(L, m, A, Z, small, sgn * -1.75, .22, .16)
    # bords des îlots : on étend un peu le calque (évite les liserés au mip)
    rgba = Image.fromarray((np.clip(L, 0, 1) * 255).astype(np.uint8), 'RGBA')
    return rgba

if __name__ == '__main__':
    out = sys.argv[1]
    for k in ('mcca', 'banalisee'):
        build(k).save(f'{out}/livery_{k}.png'); print(k, 'ok')
