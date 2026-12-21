#!/usr/bin/env python3
"""Génère les modèles Orion (PC M.C.C.A, écran visiteur, badge) au format XML CodeWalker + textures DDS."""
import math, os, struct, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FONTB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FONTS = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
NAVY, SLATE, GOLD, GOLD2, WHITE = (11, 22, 40), (22, 34, 56), (212, 175, 55), (197, 160, 89), (241, 245, 249)
rng = np.random.default_rng(7)

# ----------------------------------------------------------------------------- DDS DXT1 (BC1) compressé + mips
def bc1(a):
    """Encode un tableau HxWx3 (uint8, H,W multiples de 4) en BC1. Extrémités = axe principal du bloc."""
    h, w = a.shape[:2]
    b = a.reshape(h // 4, 4, w // 4, 4, 3).transpose(0, 2, 1, 3, 4).reshape(-1, 16, 3).astype(np.float32)
    mean = b.mean(1, keepdims=True); c = b - mean
    cov = np.einsum('nki,nkj->nij', c, c)
    v = np.ones((len(b), 3), np.float32)
    for _ in range(6): v = np.einsum('nij,nj->ni', cov, v); v /= (np.linalg.norm(v, axis=1, keepdims=True) + 1e-6)
    proj = np.einsum('nki,ni->nk', c, v)
    lo = mean[:, 0] + v * proj.min(1, keepdims=True); hi = mean[:, 0] + v * proj.max(1, keepdims=True)
    def to565(x):
        x = np.clip(np.round(x), 0, 255).astype(np.int32)
        return ((x[:, 0] * 31 + 127) // 255 << 11) | ((x[:, 1] * 63 + 127) // 255 << 5) | ((x[:, 2] * 31 + 127) // 255)
    def from565(q):
        return np.stack([((q >> 11) & 31) * 255 / 31, ((q >> 5) & 63) * 255 / 63, (q & 31) * 255 / 31], 1).astype(np.float32)
    c0, c1 = to565(hi), to565(lo)
    sw = c0 < c1; c0[sw], c1[sw] = c1[sw], c0[sw]
    eq = c0 == c1; c0[eq & (c0 < 65535)] += 0; 
    p0, p1 = from565(c0), from565(c1)
    pal = np.stack([p0, p1, (2 * p0 + p1) / 3, (p0 + 2 * p1) / 3], 1)          # n,4,3
    d = ((b[:, :, None, :] - pal[:, None, :, :]) ** 2).sum(-1)                  # n,16,4
    idx = d.argmin(-1).astype(np.uint32)
    idx[eq] = 0
    bits = (idx << (2 * np.arange(16, dtype=np.uint32))).sum(1, dtype=np.uint64).astype(np.uint32)
    out = np.zeros(len(b), dtype=[('c0', '<u2'), ('c1', '<u2'), ('bits', '<u4')])
    out['c0'], out['c1'], out['bits'] = c0, c1, bits
    return out.tobytes()

def write_dds(img, path):
    img = img.convert('RGB')
    w, h = img.size
    mips, levels, cur = [], 0, img
    while True:
        mips.append(bc1(np.asarray(cur, dtype=np.uint8)))
        levels += 1
        nw, nh = cur.size[0] // 2, cur.size[1] // 2
        if nw < 4 or nh < 4 or nw % 4 or nh % 4: break   # chaîne de mips arrêtée au dernier niveau divisible en blocs 4x4
        cur = cur.resize((nw, nh), Image.LANCZOS)
    hdr = struct.pack('<4sI', b'DDS ', 124)
    flags = 0x1 | 0x2 | 0x4 | 0x1000 | 0x20000 | 0x80000
    hdr += struct.pack('<IIIIII', flags, h, w, len(mips[0]), 0, levels) + b'\0' * 44
    hdr += struct.pack('<II4sIIIII', 32, 0x4, b'DXT1', 0, 0, 0, 0, 0)
    hdr += struct.pack('<IIIII', 0x1000 | 0x8 | 0x400000, 0, 0, 0, 0)
    with open(path, 'wb') as f:
        f.write(hdr)
        for m in mips: f.write(m)
    return levels

def _write_dds_argb(img, path):  # ancien format non compressé (inutilisé)
    img = img.convert('RGBA')
    w, h = img.size
    mips, levels = [], 0
    cur = img
    while True:
        a = np.asarray(cur, dtype=np.uint8)
        mips.append(a[:, :, [2, 1, 0, 3]].tobytes())  # BGRA
        levels += 1
        if cur.size[0] <= 4 or cur.size[1] <= 4: break
        cur = cur.resize((max(1, cur.size[0] // 2), max(1, cur.size[1] // 2)), Image.LANCZOS)
    hdr = struct.pack('<4sI', b'DDS ', 124)
    flags = 0x1 | 0x2 | 0x4 | 0x8 | 0x1000 | 0x20000
    hdr += struct.pack('<IIIIII', flags, h, w, w * 4, 0, levels) + b'\0' * 44
    hdr += struct.pack('<II4sIIIII', 32, 0x41, b'\0\0\0\0', 32, 0x00FF0000, 0x0000FF00, 0x000000FF, 0xFF000000)
    hdr += struct.pack('<IIIII', 0x1000 | 0x8 | 0x400000, 0, 0, 0, 0)
    with open(path, 'wb') as f:
        f.write(hdr)
        for m in mips: f.write(m)
    return levels

def noise_tex(size, base, amp=6, streak=False):
    n = rng.normal(0, amp, (size, size, 1))
    if streak:  # métal brossé
        n = np.repeat(rng.normal(0, amp, (1, size, 1)), size, axis=0) * 0.7 + n * 0.3
    a = np.clip(np.array(base, dtype=float)[None, None, :] + n, 0, 255).astype(np.uint8)
    return Image.fromarray(a, 'RGB')

def seal(size, ring=GOLD, bg=NAVY, text_top='M.C.C.A', text_bot='SAN ANDREAS'):
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    s = size
    d.ellipse([2, 2, s - 3, s - 3], fill=ring)
    d.ellipse([s * .05, s * .05, s * .95, s * .95], fill=bg)
    d.ellipse([s * .08, s * .08, s * .92, s * .92], outline=ring, width=max(2, s // 90))
    d.ellipse([s * .25, s * .25, s * .75, s * .75], outline=ring, width=max(2, s // 120))
    # étoile centrale
    cx = cy = s / 2; R = s * .2; r = R * .42
    pts = [(cx + (R if i % 2 == 0 else r) * math.sin(i * math.pi / 5), cy - (R if i % 2 == 0 else r) * math.cos(i * math.pi / 5)) for i in range(10)]
    d.polygon(pts, fill=ring)
    f = ImageFont.truetype(FONTS, int(s * .085))
    for txt, ang0, sign in ((text_top, -90, 1), (text_bot, 90, -1)):
        n = len(txt); span = min(150, 13 * n)
        for i, ch in enumerate(txt):
            ang = math.radians(ang0 + sign * (-span / 2 + span * (i + .5) / n))
            rr = s * .375
            x, y = cx + rr * math.cos(ang), cy + rr * math.sin(ang)
            g = Image.new('RGBA', (int(s * .12), int(s * .12)), (0, 0, 0, 0))
            ImageDraw.Draw(g).text((g.size[0] / 2, g.size[1] / 2), ch, font=f, fill=ring, anchor='mm')
            g = g.rotate(-math.degrees(ang) - 90 * sign, resample=Image.BICUBIC)
            im.alpha_composite(g, (int(x - g.size[0] / 2), int(y - g.size[1] / 2)))
    return im

TEX = {}
def tex(name, img):
    TEX[name] = img

# ---- textures communes
tex('orion_navy', noise_tex(256, NAVY, 4))
tex('orion_slate', noise_tex(256, SLATE, 5))
tex('orion_black', noise_tex(256, (14, 15, 18), 3))
tex('orion_gold', noise_tex(256, GOLD, 10, streak=True))
tex('orion_steel', noise_tex(256, (120, 126, 136), 9, streak=True))
tex('orion_rubber', noise_tex(128, (26, 27, 30), 6))
tex('orion_leather', noise_tex(256, (24, 20, 18), 9).filter(ImageFilter.GaussianBlur(.6)))

# Écran (remplacé en jeu par Orion OS via DUI) : noir, sceau discret.
scr = Image.new('RGB', (1024, 576), (4, 6, 10))
sl = seal(300).resize((300, 300))
fade = Image.new('RGBA', sl.size, (0, 0, 0, 0)); fade = Image.blend(fade, sl, .18)
scr.paste(fade, (362, 120), fade)
ImageDraw.Draw(scr).text((512, 470), 'ORION OS', font=ImageFont.truetype(FONTB, 28), fill=(40, 52, 72), anchor='mm')
tex('screen', scr.resize((256, 144), Image.LANCZOS))

# Logo face avant moniteur
logo = Image.new('RGB', (512, 64), SLATE)
dl = ImageDraw.Draw(logo)
dl.text((256, 32), 'M.C.C.A  ·  ORION', font=ImageFont.truetype(FONTB, 30), fill=GOLD, anchor='mm')
tex('orion_logo', logo)

# Clavier : atlas de touches (8x8 cases), chaque case = une touche avec son libellé.
LABELS = list('ESC F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ` 1 2 3 4 5 6 7 8 9 0 - = ⌫ ⇥ A Z E R T Y U I O P ^ $ ⇪ Q S D F G H J K L M % ⏎ ⇧ W X C V B N , ; : !'.split(' '))
LABELS[1:1] = []
ATLAS_N = 8
cap = Image.new('RGB', (1024, 1024), (30, 33, 40))
dc = ImageDraw.Draw(cap)
fk = ImageFont.truetype(FONTB, 44)
for i in range(ATLAS_N * ATLAS_N):
    cx, cy = (i % ATLAS_N) * 128, (i // ATLAS_N) * 128
    dc.rounded_rectangle([cx + 4, cy + 4, cx + 123, cy + 123], 14, fill=(34, 38, 46), outline=(52, 58, 70), width=3)
    lab = LABELS[i] if i < len(LABELS) else ''
    if lab: dc.text((cx + 64, cy + 64), lab, font=fk if len(lab) < 3 else ImageFont.truetype(FONTB, 30), fill=(225, 230, 238), anchor='mm')
tex('orion_keys', cap)

# Tapis de bureau au sceau
mat = noise_tex(1024, (16, 24, 40), 3)
md = ImageDraw.Draw(mat)
md.rectangle([14, 14, 1009, 1009], outline=GOLD2, width=6)
s5 = seal(420); mat.paste(s5, (302, 230), s5)
md.text((512, 760), 'MINISTÈRE DU CONTRÔLE ET DE LA CONFORMITÉ DES AFFAIRES', font=ImageFont.truetype(FONTB, 26), fill=GOLD2, anchor='mm')
md.text((512, 805), 'GOUVERNEMENT DE SAN ANDREAS', font=ImageFont.truetype(FONT, 24), fill=(150, 160, 180), anchor='mm')
tex('orion_mat', mat)

# Badge v2 : écusson doré embossé (relief cuit dans la texture), émail marine, sceau, ruban
SHIELD = [(0, .046), (.008, .040), (.020, .041), (.030, .036), (.031, .010), (.028, -.010), (.021, -.026), (.011, -.037), (0, -.044),
          (-.011, -.037), (-.021, -.026), (-.028, -.010), (-.031, .010), (-.030, .036), (-.020, .041), (-.008, .040)]
SH_BOX = ((-.031, -.044), (.031, .046))

def emboss(col, height, k=5.0, spec=.55):
    """Éclaire une couleur selon une carte de hauteur (lumière haut-gauche) : relief + reflet métallique."""
    hgt = np.asarray(height, float) / 255
    gy, gx = np.gradient(hgt)
    nx, ny = -gx * k * 40, -gy * k * 40
    n = np.stack([nx, ny, np.ones_like(nx)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    L = np.array([-.5, -.6, .62]); L /= np.linalg.norm(L)
    dif = np.clip(n @ L, 0, 1)
    H = L + np.array([0, 0, 1]); H /= np.linalg.norm(H)
    sp = np.clip(n @ H, 0, 1) ** 40 * spec
    c = np.asarray(col, float) * (.35 + .85 * dif)[..., None] + 255 * sp[..., None]
    return Image.fromarray(np.clip(c, 0, 255).astype(np.uint8), 'RGB')

def gold_grad(w, h, hi=(255, 226, 130), lo=(150, 104, 28)):
    t = (np.linspace(0, 1, h)[:, None] * .7 + np.linspace(0, 1, w)[None, :] * .3)[..., None]
    g = np.array(hi) * (1 - t) + np.array(lo) * t
    g += np.repeat(rng.normal(0, 4, (1, w, 1)), h, 0) + rng.normal(0, 2.5, (h, w, 1))
    return np.clip(g, 0, 255)

BW, BH = 512, 752
def sh_px(pts, inset=0):
    (x0, y0), (x1, y1) = SH_BOX
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    out = []
    for x, y in pts:
        if inset:
            dx, dy = x - cx, y - cy; d = math.hypot(dx, dy) or 1; x, y = x - dx / d * inset, y - dy / d * inset
        out.append(((x - x0) / (x1 - x0) * BW, (1 - (y - y0) / (y1 - y0)) * BH))
    return out

hm = Image.new('L', (BW, BH), 0); hd = ImageDraw.Draw(hm)
colr = gold_grad(BW, BH)
emask = Image.new('L', (BW, BH), 0); ed = ImageDraw.Draw(emask)
hd.polygon(sh_px(SHIELD), fill=150)               # corps
hd.polygon(sh_px(SHIELD, .0018), fill=210)        # bourrelet extérieur
hd.polygon(sh_px(SHIELD, .0030), fill=120)        # gorge
hd.polygon(sh_px(SHIELD, .0040), fill=170)        # filet intérieur
hd.polygon(sh_px(SHIELD, .0050), fill=90)         # champ émaillé (en creux)
ed.polygon(sh_px(SHIELD, .0050), fill=255)
# perles décoratives sur le filet
P = sh_px(SHIELD, .0035); per = []
for i in range(len(P)):
    (xa, ya), (xb, yb) = P[i], P[(i + 1) % len(P)]
    L_ = math.hypot(xb - xa, yb - ya)
    for k in range(int(L_ // 16)):
        t = (k + .5) / max(1, int(L_ // 16)); per.append((xa + (xb - xa) * t, ya + (yb - ya) * t))
for x, y in per: hd.ellipse([x - 3.5, y - 3.5, x + 3.5, y + 3.5], fill=235)
# sceau central en relief
SC = 270; sx, sy = (BW - SC) // 2, 200
sm = seal(SC, ring=(255, 255, 255), bg=(0, 0, 0))
sa = np.asarray(sm)
lum = sa[..., :3].mean(-1) * (sa[..., 3] / 255)
hseal = Image.fromarray((lum * .55 + 110).astype(np.uint8)); hm.paste(hseal, (sx, sy), Image.fromarray(sa[..., 3]))
# bandeaux de texte en relief (haut) et cartouche bas
tm = Image.new('L', (BW, BH), 0); td = ImageDraw.Draw(tm)
hd.rounded_rectangle([86, 118, 426, 176], 12, fill=200); ed.rounded_rectangle([86, 118, 426, 176], 12, fill=0)
hd.rounded_rectangle([94, 125, 418, 169], 9, fill=150)
td.text((256, 148), 'AGENT FÉDÉRAL', font=ImageFont.truetype(FONTS, 32), fill=255, anchor='mm')
td.text((256, 488), 'PÔLE FINANCE', font=ImageFont.truetype(FONTB, 22), fill=255, anchor='mm')
for i, ang in enumerate(range(-50, 51, 25)):     # rayons étoilés au-dessus du sceau
    pass
for k, x in enumerate((140, 198, 256, 314, 372)):
    R_, r_ = (13, 5.5)
    cy_ = 526
    pts = [(x + (R_ if j % 2 == 0 else r_) * math.sin(j * math.pi / 5), cy_ - (R_ if j % 2 == 0 else r_) * math.cos(j * math.pi / 5)) for j in range(10)]
    td.polygon(pts, fill=255)
tmb = tm.filter(ImageFilter.GaussianBlur(1.2))
hm = Image.fromarray(np.clip(np.asarray(hm, float) + np.asarray(tmb, float) * .45, 0, 255).astype(np.uint8))
hm = hm.filter(ImageFilter.GaussianBlur(1.6))
# couleurs : émail marine profond dans le champ, sceau émaillé, or partout ailleurs
navy = np.zeros((BH, BW, 3)); yy = np.linspace(0, 1, BH)[:, None]
navy[...] = (np.array([22, 44, 84]) * (1 - yy) + np.array([8, 16, 34]) * yy)[:, None, :][:, 0][:, None, :]
navy += rng.normal(0, 2, navy.shape)
em = np.asarray(emask.filter(ImageFilter.GaussianBlur(1)), float)[..., None] / 255
sealmask = np.zeros((BH, BW)); sealmask[sy:sy + SC, sx:sx + SC] = np.clip((lum - 60) / 80, 0, 1) * (sa[..., 3] / 255)
em = em * (1 - (np.asarray(tmb, float)[..., None] / 255)) * (1 - sealmask[..., None])
gold_layer = colr
col = gold_layer * (1 - em) + navy * em
bd = emboss(col, hm, k=3.2)
# vernis de l'émail : léger reflet uniforme
ba = np.asarray(bd, float); ba += em * np.array([10, 14, 22]); bd = Image.fromarray(np.clip(ba, 0, 255).astype(np.uint8))
tex('orion_badge', bd)

# Ruban « M.C.C.A » (bandeau émaillé bordé d'or)
rb = Image.new('RGB', (512, 128)); rh = Image.new('L', (512, 128), 0); rd = ImageDraw.Draw(rh)
rc = gold_grad(512, 128)
rd.rounded_rectangle([0, 0, 511, 127], 20, fill=200); rd.rounded_rectangle([10, 10, 501, 117], 14, fill=110)
rmask = Image.new('L', (512, 128), 0); ImageDraw.Draw(rmask).rounded_rectangle([12, 12, 499, 115], 13, fill=255)
rt = Image.new('L', (512, 128), 0); ImageDraw.Draw(rt).text((256, 66), 'M · C · C · A', font=ImageFont.truetype(FONTS, 62), fill=255, anchor='mm')
rtb = rt.filter(ImageFilter.GaussianBlur(1))
rh = Image.fromarray(np.clip(np.asarray(rh, float) + np.asarray(rtb, float) * .5, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
m_ = np.asarray(rmask, float)[..., None] / 255 * (1 - np.asarray(rtb, float)[..., None] / 255)
red = np.array([120, 18, 28]) + rng.normal(0, 2, (128, 512, 3))
tex('orion_badge_ribbon', emboss(rc * (1 - m_) + red * m_, rh, k=3))

# Cuir du porte-badge : grain, bord teinté, surpiqûre dorée
lw, lh = 512, 704
lg = rng.normal(0, 1, (lh // 4, lw // 4)); lgi = Image.fromarray(((lg - lg.min()) / (lg.max() - lg.min()) * 255).astype(np.uint8)).resize((lw, lh), Image.BICUBIC)
lc = np.zeros((lh, lw, 3)) + np.array([30, 24, 20]) + rng.normal(0, 3, (lh, lw, 3))
lhm = Image.fromarray((np.asarray(lgi, float) * .35 + 100).astype(np.uint8)); ld = ImageDraw.Draw(lhm)
ld.rounded_rectangle([4, 4, lw - 5, lh - 5], 26, outline=70, width=8)       # rebord roulé
lcol = Image.fromarray(np.clip(lc, 0, 255).astype(np.uint8)); lcd = ImageDraw.Draw(lcol)
for (x0, y0, x1, y1) in ((26, 26, lw - 27, 26), (lw - 27, 26, lw - 27, lh - 27), (lw - 27, lh - 27, 26, lh - 27), (26, lh - 27, 26, 26)):
    L_ = math.hypot(x1 - x0, y1 - y0); n_ = int(L_ // 14)
    for k in range(n_):
        t0, t1 = k / n_, (k + .55) / n_
        a_ = (x0 + (x1 - x0) * t0, y0 + (y1 - y0) * t0); b_ = (x0 + (x1 - x0) * t1, y0 + (y1 - y0) * t1)
        lcd.line([a_, b_], fill=(176, 140, 70), width=4); ld.line([a_, b_], fill=150, width=4)
tex('orion_leather_badge', emboss(np.asarray(lcol, float), lhm.filter(ImageFilter.GaussianBlur(1)), k=2.2, spec=.25))

# Carte d'identification (face intérieure du porte-badge)
idc = Image.new('RGB', (512, 640), WHITE)
di = ImageDraw.Draw(idc)
di.rectangle([0, 0, 512, 110], fill=NAVY)
di.text((256, 40), 'GOUVERNEMENT DE SAN ANDREAS', font=ImageFont.truetype(FONTB, 26), fill=GOLD, anchor='mm')
di.text((256, 80), 'M.C.C.A — CARTE PROFESSIONNELLE', font=ImageFont.truetype(FONT, 22), fill=WHITE, anchor='mm')
di.rectangle([40, 150, 210, 360], fill=(200, 206, 216), outline=NAVY, width=4)
di.ellipse([90, 175, 160, 245], fill=(150, 158, 172)); di.rounded_rectangle([70, 250, 180, 350], 30, fill=(150, 158, 172))
for i, (k, v) in enumerate((('NOM', '________________'), ('GRADE', '________________'), ('MATRICULE', 'MCCA-____'), ('VALIDITÉ', '____ / ____'))):
    di.text((240, 160 + i * 52), k, font=ImageFont.truetype(FONTB, 20), fill=NAVY)
    di.text((240, 184 + i * 52), v, font=ImageFont.truetype(FONT, 22), fill=(60, 70, 90))
s7 = seal(150); idc.paste(s7, (330, 450), s7)
di.text((40, 600), 'Document officiel — toute contrefaçon est passible de poursuites.', font=ImageFont.truetype(FONT, 15), fill=(90, 100, 120))
tex('orion_idcard', idc)

# Écran visiteur : cadre
tex('orion_frame', noise_tex(256, (18, 26, 42), 4))

# ----------------------------------------------------------------------------- géométrie
class Mesh:
    def __init__(self): self.parts = {}  # shader -> (verts, idx)
    def _p(self, sh):
        return self.parts.setdefault(sh, ([], []))
    def quad(self, sh, p0, p1, p2, p3, uv=((0, 1), (1, 1), (1, 0), (0, 0)), col=(255, 255, 255, 255)):
        v, ix = self._p(sh)
        a, b_, c = np.array(p0), np.array(p1), np.array(p3)
        n = np.cross(b_ - a, c - a); n = n / (np.linalg.norm(n) or 1)
        base = len(v)
        for p, t in zip((p0, p1, p2, p3), uv): v.append((p, tuple(n), col, t))
        ix += [base, base + 1, base + 2, base, base + 2, base + 3]
    def box(self, sh, mn, mx, uvs=None, faces='all', sh_front=None, front_uv=None, col=(255, 255, 255, 255)):
        x0, y0, z0 = mn; x1, y1, z1 = mx
        def U(k): return (uvs or {}).get(k, ((0, 1), (1, 1), (1, 0), (0, 0)))
        F = {
            'front': ((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)),   # -Y = face avant
            'back':  ((x1, y1, z0), (x0, y1, z0), (x0, y1, z1), (x1, y1, z1)),
            'left':  ((x0, y1, z0), (x0, y0, z0), (x0, y0, z1), (x0, y1, z1)),
            'right': ((x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)),
            'top':   ((x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)),
            'bottom': ((x0, y1, z0), (x1, y1, z0), (x1, y0, z0), (x0, y0, z0)),
        }
        for k, q in F.items():
            if faces != 'all' and k not in faces: continue
            if k == 'front' and sh_front: self.quad(sh_front, *q, uv=front_uv or U(k), col=col)
            elif k == 'top' and sh_front == 'TOP': pass
            else: self.quad(sh, *q, uv=U(k), col=col)
    def bevel_box(self, sh, mn, mx, r, **kw):
        """Boîte chanfreinée : coeur + chanfreins sur les 12 arêtes (silhouette adoucie)."""
        x0, y0, z0 = mn; x1, y1, z1 = mx
        self.box(sh, (x0 + r, y0, z0 + r), (x1 - r, y1, z1 - r), faces=('front', 'back'), **kw)
        self.box(sh, (x0, y0 + r, z0 + r), (x1, y1 - r, z1 - r), faces=('left', 'right'))
        self.box(sh, (x0 + r, y0 + r, z0), (x1 - r, y1 - r, z1), faces=('top', 'bottom'))
        # chanfreins (quads inclinés)
        q = self.quad
        q(sh, (x0 + r, y0, z1 - r), (x1 - r, y0, z1 - r), (x1 - r, y0 + r, z1), (x0 + r, y0 + r, z1))
        q(sh, (x1 - r, y1, z1 - r), (x0 + r, y1, z1 - r), (x0 + r, y1 - r, z1), (x1 - r, y1 - r, z1))
        q(sh, (x0 + r, y0 + r, z0), (x1 - r, y0 + r, z0), (x1 - r, y0, z0 + r), (x0 + r, y0, z0 + r))
        q(sh, (x1 - r, y1 - r, z0), (x0 + r, y1 - r, z0), (x0 + r, y1, z0 + r), (x1 - r, y1, z0 + r))
        q(sh, (x0, y0 + r, z1 - r), (x0, y0 + r, z0 + r), (x0 + r, y0, z0 + r), (x0 + r, y0, z1 - r))
        q(sh, (x1 - r, y0, z1 - r), (x1 - r, y0, z0 + r), (x1, y0 + r, z0 + r), (x1, y0 + r, z1 - r))
        q(sh, (x0 + r, y1, z1 - r), (x0 + r, y1, z0 + r), (x0, y1 - r, z0 + r), (x0, y1 - r, z1 - r))
        q(sh, (x1, y1 - r, z1 - r), (x1, y1 - r, z0 + r), (x1 - r, y1, z0 + r), (x1 - r, y1, z1 - r))
        q(sh, (x0, y0 + r, z1 - r), (x0 + r, y0 + r, z1), (x0 + r, y1 - r, z1), (x0, y1 - r, z1 - r))
        q(sh, (x1 - r, y0 + r, z1), (x1, y0 + r, z1 - r), (x1, y1 - r, z1 - r), (x1 - r, y1 - r, z1))
        q(sh, (x0 + r, y0 + r, z0), (x0, y0 + r, z0 + r), (x0, y1 - r, z0 + r), (x0 + r, y1 - r, z0))
        q(sh, (x1, y0 + r, z0 + r), (x1 - r, y0 + r, z0), (x1 - r, y1 - r, z0), (x1, y1 - r, z0 + r))
    def cyl(self, sh, c, r, z0, z1, seg=24, caps=True):
        cx, cy = c
        for i in range(seg):
            a0, a1 = 2 * math.pi * i / seg, 2 * math.pi * (i + 1) / seg
            p = lambda a, z: (cx + r * math.cos(a), cy + r * math.sin(a), z)
            self.quad(sh, p(a1, z0), p(a0, z0), p(a0, z1), p(a1, z1), uv=((i / seg, 1), ((i + 1) / seg, 1), ((i + 1) / seg, 0), (i / seg, 0)))
            if caps:
                v, ix = self._p(sh); b0 = len(v)
                for (z, nz, order) in ((z1, 1, (0, 1, 2)), (z0, -1, (0, 2, 1))):
                    pts = [(cx, cy, z), p(a0, z), p(a1, z)]
                    b0 = len(v)
                    for pt in pts: v.append((pt, (0, 0, nz), (255, 255, 255, 255), (.5 + (pt[0] - cx) / (2 * r), .5 + (pt[1] - cy) / (2 * r))))
                    ix += [b0 + order[0], b0 + order[1], b0 + order[2]]
    def extrude(self, sh, poly, z0, z1, sh_top=None, uvbox=None, side_sh=None):
        """Prisme à partir d'un polygone convexe/étoilé (x,y), dessus texturé selon la boîte uvbox."""
        v, ix = self._p(sh_top or sh)
        (ux0, uy0), (ux1, uy1) = uvbox or ((min(p[0] for p in poly), min(p[1] for p in poly)), (max(p[0] for p in poly), max(p[1] for p in poly)))
        cx = sum(p[0] for p in poly) / len(poly); cy = sum(p[1] for p in poly) / len(poly)
        uv = lambda x, y: ((x - ux0) / (ux1 - ux0), 1 - (y - uy0) / (uy1 - uy0))
        b0 = len(v); v.append(((cx, cy, z1), (0, 0, 1), (255, 255, 255, 255), uv(cx, cy)))
        for (x, y) in poly: v.append(((x, y, z1), (0, 0, 1), (255, 255, 255, 255), uv(x, y)))
        n = len(poly)
        for i in range(n): ix += [b0, b0 + 1 + i, b0 + 1 + (i + 1) % n]
        for i in range(n):
            (xa, ya), (xb, yb) = poly[i], poly[(i + 1) % n]
            self.quad(side_sh or sh, (xb, yb, z0), (xa, ya, z0), (xa, ya, z1), (xb, yb, z1))
        v2, ix2 = self._p(side_sh or sh)
        b1 = len(v2); v2.append(((cx, cy, z0), (0, 0, -1), (255, 255, 255, 255), (.5, .5)))
        for (x, y) in poly: v2.append(((x, y, z0), (0, 0, -1), (255, 255, 255, 255), (.5, .5)))
        for i in range(n): ix2 += [b1, b1 + 1 + (i + 1) % n, b1 + 1 + i]

def key_uv(i):
    cx, cy = (i % ATLAS_N) / ATLAS_N, (i // ATLAS_N) / ATLAS_N
    e, s = .004, 1 / ATLAS_N
    return ((cx + e, cy + s - e), (cx + s - e, cy + s - e), (cx + s - e, cy + e), (cx + e, cy + e))

# ============================================================ v2 : textures détaillées (tour, moniteur, écran de bureau)
def vent_tex(w, h, base, hole=(4, 6, 10), step=18, r=6, frame=None):
    im = noise_tex(max(w, h), base, 4).crop((0, 0, w, h)); d = ImageDraw.Draw(im)
    for j, y in enumerate(range(step, h - step // 2, int(step * .87))):
        off = step // 2 if j % 2 else 0
        for x in range(step + off, w - step // 2, step):
            pts = [(x + r * math.cos(math.radians(60 * k + 30)), y + r * math.sin(math.radians(60 * k + 30))) for k in range(6)]
            d.polygon(pts, fill=hole)
    if frame: d.rectangle([3, 3, w - 4, h - 4], outline=frame, width=6)
    return im

# Façade de la tour : aluminium marine brossé, grille hexagonale, bandeau LED or, bouton, ports, logo
tf = noise_tex(1024, (16, 27, 48), 5, streak=True).resize((512, 1024))
dt = ImageDraw.Draw(tf)
vent = vent_tex(300, 520, (16, 27, 48), step=20, r=7)
tf.paste(vent, (106, 330))
dt.rectangle([40, 40, 52, 984], fill=(240, 200, 90)); dt.rectangle([36, 36, 56, 988], outline=(120, 90, 30), width=2)   # LED or
dt.rectangle([460, 40, 472, 984], fill=(240, 200, 90)); dt.rectangle([456, 36, 476, 988], outline=(120, 90, 30), width=2)
dt.ellipse([216, 80, 296, 160], fill=(10, 14, 24), outline=GOLD, width=6); dt.arc([236, 100, 276, 140], 300, 240, fill=(250, 220, 120), width=5)
dt.line([256, 96, 256, 120], fill=(250, 220, 120), width=5)
for i, x in enumerate((150, 196, 316, 362)):
    dt.rounded_rectangle([x, 190, x + 30, 206], 3, fill=(6, 8, 12), outline=(80, 90, 110), width=2)       # USB
dt.ellipse([248, 186, 264, 202], fill=(6, 8, 12), outline=(80, 90, 110), width=2)                       # jack
s8 = seal(170); tf.paste(s8, (171, 870 - 170), s8)
dt.text((256, 905), 'ORION', font=ImageFont.truetype(FONTS, 44), fill=GOLD, anchor='mm')
dt.text((256, 950), 'GOV-NET WORKSTATION', font=ImageFont.truetype(FONTB, 18), fill=(150, 160, 180), anchor='mm')
tex('orion_tower_front', tf)

# Panneau vitré fumé : intérieur (carte mère, ventirad, carte graphique, ventilateurs à anneaux dorés)
tg = Image.new('RGB', (1024, 1024), (8, 10, 16)); dg = ImageDraw.Draw(tg)
dg.rectangle([120, 90, 900, 760], fill=(18, 24, 34), outline=(40, 52, 70), width=4)                     # carte mère
for i in range(4): dg.rectangle([560 + i * 34, 140, 580 + i * 34, 420], fill=(30, 36, 50), outline=(212, 175, 55), width=2)  # RAM
dg.rectangle([280, 180, 480, 380], fill=(28, 32, 44), outline=(80, 90, 110), width=3)                  # ventirad
for k in range(9): dg.line([290, 195 + k * 20, 470, 195 + k * 20], fill=(70, 78, 96), width=3)
dg.ellipse([330, 230, 430, 330], outline=(240, 200, 90), width=6)
dg.rectangle([150, 470, 860, 600], fill=(20, 24, 32), outline=(60, 70, 90), width=3)                   # GPU
for cx in (300, 500, 700):
    dg.ellipse([cx - 55, 480, cx + 55, 590], fill=(10, 12, 18), outline=(240, 200, 90), width=4)
    for a in range(0, 360, 40): dg.line([cx, 535, cx + 48 * math.cos(math.radians(a)), 535 + 48 * math.sin(math.radians(a))], fill=(40, 46, 60), width=6)
dg.text((505, 620), 'ORION · RTX', font=ImageFont.truetype(FONTB, 30), fill=(212, 175, 55), anchor='mm')
for cy in (160, 380, 600):                                                                              # ventilateurs façade (vus de côté)
    dg.rectangle([940, cy - 90, 990, cy + 90], fill=(14, 16, 22)); dg.rectangle([952, cy - 80, 960, cy + 80], fill=(240, 200, 90))
dg.rectangle([120, 800, 900, 960], fill=(14, 18, 26), outline=(50, 60, 80), width=3)                   # cache alimentation
dg.text((510, 880), 'M.C.C.A', font=ImageFont.truetype(FONTS, 60), fill=(212, 175, 55), anchor='mm')
glow = tg.filter(ImageFilter.GaussianBlur(10)); tg = Image.blend(tg, glow, .35)
tg = Image.blend(tg, Image.new('RGB', tg.size, (10, 16, 30)), .25)                                      # verre fumé
dg = ImageDraw.Draw(tg); dg.rectangle([0, 0, 1023, 1023], outline=(30, 40, 58), width=14)
dg.line([60, 40, 260, 980], fill=(60, 72, 96), width=3)                                                 # reflet
tex('orion_tower_glass', tg)
tex('orion_tower_top', vent_tex(512, 512, (16, 27, 48), step=22, r=8, frame=(30, 44, 70)))
# Arrière de la tour : ports E/S, grille, alimentation
tb = noise_tex(512, (14, 22, 38), 4).resize((512, 1024)); db = ImageDraw.Draw(tb)
db.rectangle([60, 60, 220, 420], fill=(8, 10, 14), outline=(90, 100, 120), width=3)
for i in range(12): db.rounded_rectangle([75 + (i % 3) * 48, 80 + (i // 3) * 80, 110 + (i % 3) * 48, 110 + (i // 3) * 80], 4, fill=(30, 36, 48), outline=(140, 150, 170), width=2)
tb.paste(vent_tex(200, 200, (14, 22, 38), step=18, r=6), (270, 80))
for i in range(7): db.rectangle([60, 470 + i * 46, 450, 500 + i * 46], fill=(8, 10, 14), outline=(70, 80, 100), width=2)
db.rectangle([100, 820, 410, 970], fill=(10, 12, 16), outline=(90, 100, 120), width=3)
db.ellipse([290, 850, 390, 950], outline=(70, 80, 100), width=4)
tex('orion_tower_back', tb)

# Dos du moniteur : grille d'aération + sceau en relief
mb = noise_tex(1024, (16, 27, 48), 4).resize((1024, 640)); dm = ImageDraw.Draw(mb)
mb.paste(vent_tex(700, 90, (16, 27, 48), step=16, r=5), (162, 40))
s9 = seal(260, ring=(150, 125, 50), bg=(18, 30, 52)); mb.paste(s9, (382, 220), s9)
dm.text((512, 540), 'ORION · M.C.C.A', font=ImageFont.truetype(FONTB, 26), fill=(150, 125, 50), anchor='mm')
tex('orion_monitor_back', mb)

# Bordure dorée fine + cadre d'écran noir brillant
tex('orion_bezel', noise_tex(256, (8, 9, 12), 2))
# Plaque de bureau (porte-nom)
npl = Image.new('RGB', (1024, 256), (14, 24, 44)); dn = ImageDraw.Draw(npl)
dn.rectangle([10, 10, 1013, 245], outline=GOLD, width=8)
s10 = seal(190); npl.paste(s10, (34, 33), s10)
dn.text((610, 95), 'M.C.C.A', font=ImageFont.truetype(FONTS, 78), fill=GOLD, anchor='mm')
dn.text((610, 180), 'POSTE ORION — PÔLE FINANCE', font=ImageFont.truetype(FONTB, 34), fill=(220, 225, 235), anchor='mm')
tex('orion_nameplate', npl)
# Cadre du clavier (aluminium marine)
tex('orion_kbframe', noise_tex(512, (24, 36, 60), 6, streak=True))
# Écran de bureau visiteur : bandeau « ESPACE ACCUEIL »
acc = Image.new('RGB', (1024, 160), (14, 24, 44)); da = ImageDraw.Draw(acc)
da.rectangle([6, 6, 1017, 153], outline=GOLD, width=6)
s11 = seal(130); acc.paste(s11, (24, 15), s11)
da.text((580, 62), 'ESPACE ACCUEIL', font=ImageFont.truetype(FONTS, 52), fill=GOLD, anchor='mm')
da.text((580, 120), 'M.C.C.A · GOUVERNEMENT DE SAN ANDREAS', font=ImageFont.truetype(FONTB, 26), fill=(220, 225, 235), anchor='mm')
tex('orion_welcome', acc)

# ---------------------------------------------------------------- outils géométriques supplémentaires
def place(dst, src, R=np.eye(3), t=(0, 0, 0)):
    """Copie un sous-maillage avec rotation R et translation t (normales tournées aussi)."""
    R = np.asarray(R, float); t = np.asarray(t, float)
    for sh, (verts, idx) in src.parts.items():
        v, ix = dst._p(sh); b0 = len(v)
        for (p, n, c, uv) in verts: v.append((tuple(R @ np.array(p) + t), tuple(R @ np.array(n)), c, uv))
        ix += [b0 + i for i in idx]

def rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])

def rrect(w, h, r, seg=6):
    """Rectangle arrondi (x,y) centré, sens trigonométrique."""
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for k in range(seg + 1):
            a = math.radians(a0 + 90 * k / seg); pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def slab(m, sh_face, sh_side, w, h, d, r, R=np.eye(3), t=(0, 0, 0), seg=6, sh_back=None):
    """Plaque à coins arrondis : face avant texturée (vers -Y), tranche, dos. Construite en XY puis basculée."""
    sub = Mesh()
    poly = rrect(w, h, r, seg)
    sub.extrude(sh_side, poly, -d / 2, d / 2, sh_top=sh_face, uvbox=((-w / 2, -h / 2), (w / 2, h / 2)), side_sh=sh_side)
    if sh_back:  # le dos (z0) prend sa propre texture : on retexture la face arrière
        pass
    place(m, sub, np.asarray(R) @ rx(math.pi / 2) @ np.diag([1, 1, -1]) @ np.diag([1, 1, -1]) @ rx(math.pi), t)

def face_quad(m, sh, cx, y, cz, w, h, R=np.eye(3), t=(0, 0, 0), uv=((0, 1), (1, 1), (1, 0), (0, 0))):
    """Quad texturé vertical face à -Y, centré (cx, y, cz)."""
    sub = Mesh()
    sub.quad(sh, (cx - w / 2, y, cz - h / 2), (cx + w / 2, y, cz - h / 2), (cx + w / 2, y, cz + h / 2), (cx - w / 2, y, cz + h / 2), uv=uv)
    place(m, sub, R, t)

# ============================================================ Poste M.C.C.A v2 : tour + moniteur 27" + clavier + souris + porte-nom + tapis
def build_pc():
    m = Mesh()
    # ---------- Moniteur 27" (dalle 0.60 x 0.34), coins arrondis, dos bombé, pied réglable
    Z0, W, H = .16, .624, .372
    mon = Mesh()
    slab(mon, 'orion_bezel', 'orion_navy', W, H, .018, .012)
    face_quad(mon, 'screen', 0, -.0091, .006, .600, .338)
    face_quad(mon, 'orion_gold', 0, -.0092, -H / 2 + .0035, W - .03, .0025)
    # coque arrière bombée (2 étages) + grille + sceau
    slab(mon, 'orion_navy', 'orion_navy', .52, .30, .03, .03, t=(0, .022, -.01))
    slab(mon, 'orion_navy', 'orion_navy', .30, .20, .028, .04, t=(0, .048, -.02))
    sub = Mesh(); sub.quad('orion_monitor_back', (.26, .0371, -.16), (-.26, .0371, -.16), (-.26, .0371, .14), (.26, .0371, .14),
                           uv=((0, 1), (1, 1), (1, 0), (0, 0))); place(mon, sub)
    # logo sous l'écran
    face_quad(mon, 'orion_logo', 0, -.0093, -H / 2 + .0105, .12, .013)
    tilt = rx(math.radians(-4))
    place(m, mon, tilt, (0, 0, Z0 + H / 2))
    # pied : colonne en alu + collier or + socle elliptique
    m.bevel_box('orion_steel', (-.032, .06, .02), (.032, .085, Z0 + .2), .01)
    m.bevel_box('orion_gold', (-.034, .058, Z0 + .02), (.034, .087, Z0 + .03), .003)
    m.bevel_box('orion_navy', (-.03, .03, Z0 + .13), (.03, .07, Z0 + .19), .008)        # rotule
    base = Mesh(); base.extrude('orion_steel', [(.13 * math.cos(a), .085 * math.sin(a) + .03) for a in np.linspace(0, 2 * math.pi, 40, endpoint=False)], 0, .012)
    place(m, base)
    ring = Mesh(); ring.extrude('orion_gold', [(.132 * math.cos(a), .087 * math.sin(a) + .03) for a in np.linspace(0, 2 * math.pi, 40, endpoint=False)], 0, .004)
    place(m, ring)
    m.cyl('orion_black', (0, .09), .006, .012, Z0 + .05, 10)                                   # câble

    # ---------- Tour (moyen tour) à droite : 0.21 x 0.45 x 0.46 — façade alu, vitre fumée côté gauche, grille dessus
    tx, ty = .52, .02
    TW, TD, TH = .21, .45, .46
    x0, x1, y0, y1 = tx - TW / 2, tx + TW / 2, ty - TD / 2, ty + TD / 2
    m.bevel_box('orion_navy', (x0, y0, .02), (x1, y1, .02 + TH), .012)
    # façade (face -Y) : panneau rapporté
    m.quad('orion_tower_front', (x0 + .008, y0 - .004, .03), (x1 - .008, y0 - .004, .03), (x1 - .008, y0 - .004, .02 + TH - .01), (x0 + .008, y0 - .004, .02 + TH - .01))
    m.box('orion_navy', (x0 + .008, y0 - .004, .03), (x1 - .008, y0, .02 + TH - .01), faces=('left', 'right', 'top', 'bottom'))
    # vitre fumée côté gauche (face -X), cadre
    m.quad('orion_tower_glass', (x0 - .003, y1 - .02, .04), (x0 - .003, y0 + .02, .04), (x0 - .003, y0 + .02, .02 + TH - .02), (x0 - .003, y1 - .02, .02 + TH - .02))
    m.box('orion_navy', (x0 - .003, y0 + .02, .04), (x0, y1 - .02, .02 + TH - .02), faces=('front', 'back', 'top', 'bottom'))
    # dessus : grille + arrière : ports
    m.quad('orion_tower_top', (x0 + .015, y0 + .03, .02 + TH + .0015), (x1 - .015, y0 + .03, .02 + TH + .0015), (x1 - .015, y1 - .03, .02 + TH + .0015), (x0 + .015, y1 - .03, .02 + TH + .0015))
    m.quad('orion_tower_back', (x1 - .01, y1 + .0015, .03), (x0 + .01, y1 + .0015, .03), (x0 + .01, y1 + .0015, .02 + TH - .01), (x1 - .01, y1 + .0015, .02 + TH - .01))
    # pieds caoutchouc + liseré or bas de façade
    for fx in (x0 + .03, x1 - .03):
        for fy in (y0 + .04, y1 - .04): m.cyl('orion_rubber', (fx, fy), .016, 0, .02, 14)
    m.box('orion_gold', (x0 + .01, y0 - .0045, .033), (x1 - .01, y0 - .004, .036), faces=('front',))

    # ---------- Clavier : cadre alu biseauté incliné + touches libellées + pavé de navigation
    ky = -.25
    kb = Mesh()
    kb.bevel_box('orion_kbframe', (-.225, -.075, 0), (.225, .075, .016), .005)
    kb.box('orion_gold', (-.218, -.0755, .004), (.218, -.075, .007), faces=('front',))
    rows = [(0, 13), (13, 14), (27, 13), (40, 13), (53, 11)]
    width = .38
    for r, (start, count) in enumerate(rows):
        y = .05 - r * .022
        step = width / count
        for k in range(count):
            x = -.2 + k * step
            i = start + k
            kb.box('orion_keys', (x + .0018, y - .0085, .016), (x + step - .0018, y + .0085, .023), faces=('front', 'left', 'right', 'back'))
            kb.quad('orion_keys', (x + .0025, y - .008, .0235), (x + step - .0025, y - .008, .0235), (x + step - .0025, y + .008, .0235), (x + .0025, y + .008, .0235), uv=key_uv(i))
    kb.box('orion_keys', (-.11, -.067, .016), (.08, -.05, .022))                                       # espace
    for i, (dx, dy) in enumerate(((0, 0), (-.019, -.019), (0, -.019), (.019, -.019))):                   # flèches
        kb.box('orion_black', (.19 + dx - .008, -.045 + dy - .008, .016), (.19 + dx + .008, -.045 + dy + .008, .022))
    kb.cyl('orion_gold', (.205, .062), .0025, .016, .0175, 8)                                           # voyant
    place(m, kb, rx(math.radians(4)), (0, ky, .004))
    # ---------- Souris ergonomique (ellipsoïde approché) + molette
    ms = Mesh()
    prof = [(0, -.058), (.022, -.05), (.031, -.02), (.031, .02), (.024, .045), (0, .052), (-.024, .045), (-.031, .02), (-.031, -.02), (-.022, -.05)]
    ms.extrude('orion_black', prof, 0, .02, side_sh='orion_black')
    ms.extrude('orion_black', [(x * .8, y * .85) for x, y in prof], .02, .032, side_sh='orion_black')
    ms.box('orion_gold', (-.0035, .005, .032), (.0035, .028, .036))
    place(m, ms, rz(math.radians(-8)), (.33, ky + .01, .002))
    # ---------- Tapis au sceau + porte-nom incliné
    m.quad('orion_mat', (-.36, ky - .12, .002), (.42, ky - .12, .002), (.42, ky + .125, .002), (-.36, ky + .125, .002))
    npm = Mesh()
    npm.box('orion_navy', (-.11, -.02, 0), (.11, .02, .008))
    npm.quad('orion_nameplate', (-.105, -.012, .008), (.105, -.012, .008), (.105, .006, .052), (-.105, .006, .052))
    npm.quad('orion_navy', (.105, .02, .008), (-.105, .02, .008), (-.105, .006, .052), (.105, .006, .052))
    for sx in (-1, 1): npm.quad('orion_navy', (sx * .105, -.012 if sx < 0 else .02, .008), (sx * .105, .02 if sx < 0 else -.012, .008), (sx * .105, .006, .052), (sx * .105, .006, .052))
    place(m, npm, rz(math.radians(10)), (-.42, -.22, 0))
    return m, ((-.56, -.39, 0), (.64, .25, Z0 + H + .02))

# ============================================================ Écran visiteur de bureau 32" (tourné vers le visiteur)
def build_screen():
    m = Mesh()
    Z0, W, H = .2, .74, .43
    mon = Mesh()
    slab(mon, 'orion_bezel', 'orion_navy', W, H, .02, .014)
    face_quad(mon, 'screen', 0, -.0101, .008, .716, .402)
    face_quad(mon, 'orion_gold', 0, -.0102, -H / 2 + .004, W - .03, .003)
    slab(mon, 'orion_navy', 'orion_navy', .62, .34, .03, .035, t=(0, .024, -.01))
    sub = Mesh(); sub.quad('orion_monitor_back', (.3, .0396, -.18), (-.3, .0396, -.18), (-.3, .0396, .16), (.3, .0396, .16)); place(mon, sub)
    place(m, mon, rx(math.radians(-6)), (0, 0, Z0 + H / 2))
    # Pied en « V » inversé : bras alu incliné + socle large avec bandeau « ESPACE ACCUEIL »
    arm = Mesh(); arm.bevel_box('orion_steel', (-.045, -.012, 0), (.045, .012, .23), .008)
    place(m, arm, rx(math.radians(18)), (0, .1, .02))
    m.bevel_box('orion_navy', (-.2, -.06, 0), (.2, .16, .022), .008)
    m.bevel_box('orion_gold', (-.202, -.062, .0), (.202, .162, .004), .002)
    # plaque inclinée devant le socle
    pl = Mesh()
    pl.quad('orion_welcome', (-.18, -.03, 0), (.18, -.03, 0), (.18, 0, .045), (-.18, 0, .045))
    pl.quad('orion_navy', (.18, .01, 0), (-.18, .01, 0), (-.18, 0, .045), (.18, 0, .045))
    place(m, pl, np.eye(3), (0, -.03, .022))
    return m, ((-.4, -.12, 0), (.4, .2, Z0 + H + .04))

# ============================================================ Versions allégées (vue de loin)
def lod_pc():
    m = Mesh()
    Z0, W, H = .16, .624, .372
    m.box('orion_navy', (-W / 2, -.009, Z0), (W / 2, .06, Z0 + H), faces=('back', 'left', 'right', 'top'))
    m.quad('screen', (-W / 2, -.009, Z0), (W / 2, -.009, Z0), (W / 2, -.009, Z0 + H), (-W / 2, -.009, Z0 + H))
    m.box('orion_steel', (-.03, .06, 0), (.03, .085, Z0), faces=('front', 'left', 'right'))
    m.box('orion_steel', (-.13, -.05, 0), (.13, .115, .012), faces=('top', 'front'))
    tx, ty, TW, TD, TH = .52, .02, .21, .45, .46
    m.box('orion_navy', (tx - TW / 2, ty - TD / 2, 0), (tx + TW / 2, ty + TD / 2, .02 + TH), faces=('back', 'right', 'top'), sh_front=None)
    m.quad('orion_tower_front', (tx - TW / 2, ty - TD / 2, 0), (tx + TW / 2, ty - TD / 2, 0), (tx + TW / 2, ty - TD / 2, .02 + TH), (tx - TW / 2, ty - TD / 2, .02 + TH))
    m.quad('orion_tower_glass', (tx - TW / 2, ty + TD / 2, 0), (tx - TW / 2, ty - TD / 2, 0), (tx - TW / 2, ty - TD / 2, .02 + TH), (tx - TW / 2, ty + TD / 2, .02 + TH))
    m.box('orion_kbframe', (-.225, -.325, 0), (.225, -.175, .025), faces=('top', 'front'))
    return m

def lod_screen():
    m = Mesh()
    Z0, W, H = .2, .74, .43
    m.box('orion_navy', (-W / 2, -.01, Z0), (W / 2, .05, Z0 + H), faces=('back', 'left', 'right', 'top'))
    m.quad('screen', (-W / 2, -.01, Z0), (W / 2, -.01, Z0), (W / 2, -.01, Z0 + H), (-W / 2, -.01, Z0 + H))
    m.box('orion_steel', (-.045, .08, 0), (.045, .11, Z0), faces=('front', 'left', 'right'))
    m.box('orion_navy', (-.2, -.06, 0), (.2, .16, .022), faces=('top', 'front'))
    return m

# ============================================================ Badge (porte-badge cuir + écusson + carte)
def build_badge():
    m = Mesh()
    # Origine : centre du porte-badge ; face avant vers -Y ; 7 x 11 cm, épaisseur 1,2 cm
    w, h, t = .036, .055, .006
    m.bevel_box('orion_leather', (-w, -t, -h), (w, t, h), .0035, sh_front='orion_leather_badge')

    def stick(sub, dy=0.0):
        """Construit en XY (z = relief vers l'avant) puis plaque sur la face avant du cuir."""
        for sh, (verts, idx) in sub.parts.items():
            v, ix = m._p(sh); b0 = len(v)
            for (p, n, c, uv) in verts:   # (x, y, z) -> (x, -z - t, y + dy)
                v.append(((p[0], -p[2] - t, p[1] + dy), (n[0], -n[2], n[1]), c, uv))
            ix += [b0 + i for i in idx]
    sub = Mesh()
    # Écusson : socle biseauté (tranche dorée) + face embossée
    sub.extrude('orion_gold', SHIELD, 0, .0032, sh_top='orion_badge', uvbox=SH_BOX)
    # Étoile de crête
    R_, r_ = .0085, .0036
    star = [((R_ if j % 2 == 0 else r_) * math.sin(j * math.pi / 5), .049 + (R_ if j % 2 == 0 else r_) * math.cos(j * math.pi / 5)) for j in range(10)]
    sub.extrude('orion_gold', star, .0005, .0042)
    # Ruban « M.C.C.A » en saillie, légèrement cintré (3 pans)
    for (xa, xb, z0, z1) in ((-.034, -.024, .0030, .0052), (-.024, .024, .0034, .0058), (.024, .034, .0030, .0052)):
        poly = [(xa, -.0335), (xb, -.0335), (xb, -.0205), (xa, -.0205)]
        u0, u1 = (xa + .034) / .068, (xb + .034) / .068
        sub.extrude('orion_gold', poly, z0, z1, sh_top='orion_badge_ribbon', uvbox=((-.034, -.0335), (.034, -.0205)))
    # Rivets de fixation
    for (x, y) in ((-.0235, .033), (.0235, .033), (-.018, -.012), (.018, -.012)):
        sub.cyl('orion_gold', (x, y), .0014, .0030, .0040, seg=10)
    stick(sub)
    # Carte d'identification au dos, sous fenêtre
    m.quad('orion_idcard', (w - .004, t + .0003, -h + .004), (-w + .004, t + .0003, -h + .004), (-w + .004, t + .0003, h - .004), (w - .004, t + .0003, h - .004))
    # Clip ceinture (lame repliée + pied)
    m.bevel_box('orion_steel', (-.012, t, .010), (.012, t + .0025, .057), .0008)
    m.box('orion_steel', (-.012, t, .052), (.012, t + .006, .057), faces=('top', 'left', 'right', 'back'))
    return m, ((-w, -t - .006, -h), (w, t + .006, .058))

# ----------------------------------------------------------------------------- écriture XML
def f(x): return f'{x:.6f}'.rstrip('0').rstrip('.') if abs(x) > 1e-9 else '0'

SHADER = {'screen': 'emissive.sps'}

def models_xml(tag, mesh, shaders):
    out = [f'  <{tag}>', '    <Item>',
           '      <RenderMask value="255" />', '      <Flags value="0" />', '      <HasSkin value="0" />', '      <BoneIndex value="0" />', '      <Unknown1 value="0" />',
           '      <Geometries>']
    for s in mesh.parts:
        si = shaders.index(s)
        verts, idx = mesh.parts[s]
        # Orientation : chaque triangle tourne dans le sens de sa normale (sinon invisible en jeu, faces arrière masquées)
        fixed = []
        for t in range(0, len(idx), 3):
            a, b_, c_ = idx[t:t + 3]
            pa, pb, pc = (np.array(verts[k][0]) for k in (a, b_, c_))
            g = np.cross(pb - pa, pc - pa); n = np.array(verts[a][1]) + np.array(verts[b_][1]) + np.array(verts[c_][1])
            fixed += [a, c_, b_] if g @ n < 0 else [a, b_, c_]
        idx = fixed
        P = np.array([v[0] for v in verts])
        mn, mx = P.min(0), P.max(0)
        out += ['        <Item>', f'          <ShaderIndex value="{si}" />',
                f'          <BoundingBoxMin x="{f(mn[0])}" y="{f(mn[1])}" z="{f(mn[2])}" w="0" />', f'          <BoundingBoxMax x="{f(mx[0])}" y="{f(mx[1])}" z="{f(mx[2])}" w="0" />',
                '          <VertexBuffer>', '            <Flags value="0" />', '            <Layout type="GTAV1">', '              <Position />', '              <Normal />', '              <Colour0 />', '              <TexCoord0 />', '            </Layout>', '            <Data>']
        for (p, n, col, uv) in verts:
            out.append(f'              {f(p[0])} {f(p[1])} {f(p[2])}   {f(n[0])} {f(n[1])} {f(n[2])}   {col[0]} {col[1]} {col[2]} {col[3]}   {f(uv[0])} {f(uv[1])}')
        out += ['            </Data>', '          </VertexBuffer>', '          <IndexBuffer>', '            <Data>']
        for i in range(0, len(idx), 24): out.append('              ' + ' '.join(map(str, idx[i:i + 24])))
        out += ['            </Data>', '          </IndexBuffer>', '        </Item>']
    out += ['      </Geometries>', '    </Item>', f'  </{tag}>']
    return out

def drawable_xml(name, mesh, bb, collide=True, lod=60.0, med=None, med_dist=None):
    """Modèle détaillé jusqu'à `lod` m ; au-delà, version allégée `med` jusqu'à `med_dist` m (si fournie)."""
    (x0, y0, z0), (x1, y1, z1) = bb
    c = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    rad = math.dist(c, (x1, y1, z1))
    shaders = list(mesh.parts.keys()) + [s for s in (med.parts if med else {}) if s not in mesh.parts]
    out = ['<?xml version="1.0" encoding="UTF-8"?>', '<Drawable>', f'  <Name>{name}</Name>',
           f'  <BoundingSphereCenter x="{f(c[0])}" y="{f(c[1])}" z="{f(c[2])}" />', f'  <BoundingSphereRadius value="{f(rad)}" />',
           f'  <BoundingBoxMin x="{f(x0)}" y="{f(y0)}" z="{f(z0)}" />', f'  <BoundingBoxMax x="{f(x1)}" y="{f(y1)}" z="{f(z1)}" />',
           f'  <LodDistHigh value="{lod}" />', f'  <LodDistMed value="{med_dist if med else 9998}" />', '  <LodDistLow value="9998" />', '  <LodDistVlow value="9998" />',
           '  <FlagsHigh value="1" />', f'  <FlagsMed value="{1 if med else 0}" />', '  <FlagsLow value="0" />', '  <FlagsVlow value="0" />',
           '  <ShaderGroup>', '    <Shaders>']
    for s in shaders:
        sps = SHADER.get(s, 'default.sps')
        out += ['      <Item>', f'        <Name>{sps[:-4]}</Name>', f'        <FileName>{sps}</FileName>', '        <RenderBucket value="0" />', '        <Parameters>',
                f'          <Item name="DiffuseSampler" type="Texture"><Name>{s}</Name></Item>']
        if sps == 'emissive.sps':
            out += ['          <Item name="emissiveMultiplier" type="Vector" x="1" y="0" z="0" w="0" />']
        out += ['        </Parameters>', '      </Item>']
    out += ['    </Shaders>', '  </ShaderGroup>']
    out += models_xml('DrawableModelsHigh', mesh, shaders)
    if med: out += models_xml('DrawableModelsMedium', med, shaders)
    if collide:
        vol = (x1 - x0) * (y1 - y0) * (z1 - z0)
        out += ['  <Bounds type="Composite">', f'    <BoxMin x="{f(x0)}" y="{f(y0)}" z="{f(z0)}" />', f'    <BoxMax x="{f(x1)}" y="{f(y1)}" z="{f(z1)}" />',
                f'    <BoxCenter x="{f(c[0])}" y="{f(c[1])}" z="{f(c[2])}" />', f'    <SphereCenter x="{f(c[0])}" y="{f(c[1])}" z="{f(c[2])}" />', f'    <SphereRadius value="{f(rad)}" />',
                '    <Margin value="0.04" />', f'    <Volume value="{f(vol)}" />', '    <Inertia x="1" y="1" z="1" />',
                '    <MaterialIndex value="0" />', '    <MaterialColourIndex value="0" />', '    <ProceduralID value="0" />', '    <RoomID value="0" />', '    <PedDensity value="0" />', '    <UnkFlags value="0" />', '    <PolyFlags value="0" />', '    <UnkType value="0" />',
                '    <Children>', '      <Item type="Box">',
                f'        <BoxMin x="{f(x0)}" y="{f(y0)}" z="{f(z0)}" />', f'        <BoxMax x="{f(x1)}" y="{f(y1)}" z="{f(z1)}" />',
                f'        <BoxCenter x="{f(c[0])}" y="{f(c[1])}" z="{f(c[2])}" />', f'        <SphereCenter x="{f(c[0])}" y="{f(c[1])}" z="{f(c[2])}" />', f'        <SphereRadius value="{f(rad)}" />',
                '        <Margin value="0.005" />', f'        <Volume value="{f(vol)}" />', '        <Inertia x="1" y="1" z="1" />',
                '        <MaterialIndex value="47" />', '        <MaterialColourIndex value="0" />', '        <ProceduralID value="0" />', '        <RoomID value="0" />', '        <PedDensity value="0" />', '        <UnkFlags value="0" />', '        <PolyFlags value="0" />', '        <UnkType value="0" />',
                '        <CompositeTransform>1 0 0 0\n0 1 0 0\n0 0 1 0\n0 0 0 1</CompositeTransform>',
                '        <CompositeFlags1>OBJECT</CompositeFlags1>',
                '        <CompositeFlags2>MAP_WEAPON, MAP_DYNAMIC, MAP_ANIMAL, MAP_COVER, MAP_VEHICLE, VEHICLE_NOT_BVH, VEHICLE_BVH, PED, RAGDOLL, ANIMAL, ANIMAL_RAGDOLL, OBJECT, PLANT, PROJECTILE, EXPLOSION, FORKLIFT_FORKS, TEST_WEAPON, TEST_CAMERA, TEST_AI, TEST_SCRIPT, TEST_VEHICLE_WHEEL, GLASS</CompositeFlags2>',
                '      </Item>', '    </Children>', '  </Bounds>']
    out.append('</Drawable>')
    return '\n'.join(out)

def ytd_xml(names, folder):
    out = ['<?xml version="1.0" encoding="UTF-8"?>', '<TextureDictionary>']
    for n in names:
        im = TEX[n]
        lv = write_dds(im, os.path.join(folder, n + '.dds'))
        out += ['  <Item>', f'    <Name>{n}</Name>', '    <Unk32 value="0" />', '    <Usage>DEFAULT</Usage>', '    <UsageFlags>UNK24</UsageFlags>', '    <ExtraFlags value="0" />',
                f'    <Width value="{im.size[0]}" />', f'    <Height value="{im.size[1]}" />', f'    <MipLevels value="{lv}" />', '    <Format>D3DFMT_DXT1</Format>', f'    <FileName>{n}.dds</FileName>', '  </Item>']
    out.append('</TextureDictionary>')
    return '\n'.join(out)

# nom : (construction, collision, distance du modèle détaillé, version allégée, distance max)
MODELS = {
    'orion_mcca_pc': (build_pc, True, 20.0, lod_pc, 80.0),
    'orion_mcca_screen': (build_screen, True, 20.0, lod_screen, 80.0),
    'orion_mcca_badge': (build_badge, False, 25.0, None, None),
}
arch = []
for name, (fn, collide, lod, lodfn, lodmax) in MODELS.items():
    d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
    mesh, bb = fn()
    med = lodfn() if lodfn else None
    open(os.path.join(d, name + '.ydr.xml'), 'w').write(drawable_xml(name, mesh, bb, collide, lod, med, lodmax))
    open(os.path.join(d, name + '.ytd.xml'), 'w').write(ytd_xml(list(mesh.parts.keys()), d))
    nt = sum(len(p[1]) // 3 for p in mesh.parts.values())
    print(f'{name}: {nt} triangles, {len(mesh.parts)} matériaux')
    if med: print(f'  version allégée : {sum(len(p[1]) // 3 for p in med.parts.values())} triangles au-delà de {lod:g} m')
    arch.append((name, bb, lodmax or lod, collide))

# ytyp : déclaration des archétypes (un seul fichier pour les 3 modèles)
y = ['<?xml version="1.0" encoding="UTF-8"?>', '<CMapTypes>', '  <extensions />', '  <archetypes>']
for name, bb, lod, collide in arch:
    (x0, y0, z0), (x1, y1, z1) = bb
    c = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); rad = math.dist(c, (x1, y1, z1))
    y += ['    <Item type="CBaseArchetypeDef">', f'      <lodDist value="{lod}" />', '      <flags value="32" />', '      <specialAttribute value="0" />',
          f'      <bbMin x="{f(x0)}" y="{f(y0)}" z="{f(z0)}" />', f'      <bbMax x="{f(x1)}" y="{f(y1)}" z="{f(z1)}" />',
          f'      <bsCentre x="{f(c[0])}" y="{f(c[1])}" z="{f(c[2])}" />', f'      <bsRadius value="{f(rad)}" />', '      <hdTextureDist value="15" />',
          f'      <name>{name}</name>', f'      <textureDictionary>{name}</textureDictionary>', '      <clipDictionary />', '      <drawableDictionary />',
          f'      <physicsDictionary />' if not collide else f'      <physicsDictionary />', '      <assetType>ASSET_TYPE_DRAWABLE</assetType>', f'      <assetName>{name}</assetName>', '      <extensions />', '    </Item>']
y += ['  </archetypes>', '  <name>orion_irs</name>', '  <dependencies />', '  <compositeEntityTypes />', '</CMapTypes>']
open(os.path.join(OUT, 'orion_irs.ytyp.xml'), 'w').write('\n'.join(y))

# Aperçus des textures (contrôle visuel)
prev = os.path.join(OUT, '_preview'); os.makedirs(prev, exist_ok=True)
for n, im in TEX.items(): im.convert('RGB').save(os.path.join(prev, n + '.png'))
