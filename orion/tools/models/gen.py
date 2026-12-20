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

# ----------------------------------------------------------------------------- DDS (A8R8G8B8 + mips)
def write_dds(img, path):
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
tex('screen', scr)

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

# Badge : écusson doré (bouclier) avec sceau émaillé
bd = Image.new('RGB', (512, 640), (0, 0, 0))
b = ImageDraw.Draw(bd)
grad = np.zeros((640, 512, 3))
for y in range(640):
    t = y / 640
    grad[y, :, :] = np.array(GOLD) * (1.12 - .35 * t) + np.array([20, 10, 0]) * t
bd = Image.fromarray(np.clip(grad + rng.normal(0, 5, grad.shape), 0, 255).astype(np.uint8), 'RGB')
b = ImageDraw.Draw(bd)
b.rectangle([12, 12, 499, 627], outline=(120, 90, 30), width=10)
b.rectangle([30, 30, 481, 609], outline=(250, 225, 140), width=4)
s6 = seal(300, ring=(250, 226, 150), bg=(14, 28, 54)); bd.paste(s6, (106, 118), s6)
b.rounded_rectangle([60, 40, 452, 104], 10, fill=(14, 28, 54))
b.text((256, 72), 'AGENT FÉDÉRAL', font=ImageFont.truetype(FONTS, 34), fill=(250, 226, 150), anchor='mm')
b.rounded_rectangle([96, 428, 416, 500], 10, fill=(14, 28, 54))
b.text((256, 452), 'M.C.C.A', font=ImageFont.truetype(FONTS, 38), fill=(250, 226, 150), anchor='mm')
b.text((256, 487), 'PÔLE FINANCE', font=ImageFont.truetype(FONTB, 16), fill=(220, 200, 140), anchor='mm')
b.text((256, 540), '★  SAN ANDREAS  ★', font=ImageFont.truetype(FONTB, 18), fill=(110, 80, 25), anchor='mm')
tex('orion_badge', bd)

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

# ============================================================ PC M.C.C.A (moniteur + clavier + souris + tapis)
def build_pc():
    m = Mesh()
    # Moniteur 27" : dalle 0.60 x 0.34, cadre fin, dos bombé, origine = centre du pied au sol.
    W, H, Z0 = .62, .37, .17
    m.bevel_box('orion_navy', (-W / 2, -.015, Z0), (W / 2, .025, Z0 + H), .008)
    sw, sh_ = .596, .335
    m.quad('screen', (-sw / 2, -.0162, Z0 + .022), (sw / 2, -.0162, Z0 + .022), (sw / 2, -.0162, Z0 + .022 + sh_), (-sw / 2, -.0162, Z0 + .022 + sh_))
    m.box('orion_logo', (-.07, -.0165, Z0 + .004), (.07, -.0163, Z0 + .0165), faces=('front',))
    m.box('orion_gold', (-W / 2 + .004, -.0164, Z0 + .0005), (W / 2 - .004, -.0161, Z0 + .002), faces=('front',))
    m.bevel_box('orion_slate', (-.2, .025, Z0 + .05), (.2, .065, Z0 + H - .05), .012)            # dos (électronique)
    m.bevel_box('orion_slate', (-.035, .03, .035), (.035, .055, Z0 + .14), .008)                  # colonne
    m.bevel_box('orion_steel', (-.12, -.09, 0), (.12, .1, .012), .004)                            # pied
    m.cyl('orion_gold', (0, .04), .006, Z0 + .03, Z0 + .034, 12)                                  # voyant
    # Clavier AZERTY : plaque + 6 rangées de touches (chaque touche = un relief avec libellé)
    ky = -.24
    m.bevel_box('orion_black', (-.22, ky - .07, 0), (.22, ky + .07, .018), .004)
    m.box('orion_gold', (-.215, ky - .0705, .006), (.215, ky - .07, .009), faces=('front',))
    rows = [(0, 13, .028), (13, 14, .019), (27, 13, .019), (40, 13, .019), (53, 11, .019)]
    kidx = 0
    for r, (start, count, kw) in enumerate(rows):
        y = ky + .052 - r * .023
        width = .40
        step = width / count
        for k in range(count):
            x = -width / 2 + k * step
            i = start + k
            m.box('orion_keys', (x + .002, y - .009, .018), (x + step - .002, y + .009, .026), faces=('front', 'left', 'right', 'back'), uvs={'front': key_uv(i)})
            m.quad('orion_keys', (x + .002, y - .009, .026), (x + step - .002, y - .009, .026), (x + step - .002, y + .009, .026), (x + .002, y + .009, .026), uv=key_uv(i))
    # barre d'espace
    m.box('orion_keys', (-.09, ky - .066, .018), (.09, ky - .048, .025))
    # Souris
    m.bevel_box('orion_black', (.27, ky - .05, 0), (.33, ky + .045, .022), .009)
    m.box('orion_gold', (.2985, ky + .008, .022), (.3015, ky + .035, .0235))
    # Tapis au sceau
    m.box('orion_mat', (-.36, ky - .11, 0), (.40, ky + .12, .002), faces=('top',), uvs={'top': ((0, 1), (1, 1), (1, 0), (0, 0))})
    return m, ((-.4, -.37, 0), (.4, .1, Z0 + H))

# ============================================================ Écran visiteur sur pied (55")
def build_screen():
    m = Mesh()
    W, H, Z0 = 1.25, .72, 1.0
    m.bevel_box('orion_frame', (-W / 2, -.02, Z0), (W / 2, .035, Z0 + H), .012)
    sw, sh_ = 1.21, .68
    m.quad('screen', (-sw / 2, -.0212, Z0 + .02), (sw / 2, -.0212, Z0 + .02), (sw / 2, -.0212, Z0 + .02 + sh_), (-sw / 2, -.0212, Z0 + .02 + sh_))
    m.box('orion_gold', (-W / 2 + .01, -.0214, Z0 + .004), (W / 2 - .01, -.021, Z0 + .01), faces=('front',))
    m.box('orion_logo', (-.11, -.0215, Z0 - .002), (.11, -.0211, Z0 + .016), faces=('front',))
    # Pied : deux montants + traverse + socle
    for x in (-.3, .3):
        m.bevel_box('orion_steel', (x - .03, .03, .06), (x + .03, .07, Z0 + .3), .01)
        m.bevel_box('orion_slate', (x - .05, -.28, 0), (x + .05, .32, .06), .012)
    m.bevel_box('orion_steel', (-.33, .035, .45), (.33, .065, .52), .008)
    # Plaque M.C.C.A sous l'écran
    m.box('orion_logo', (-.16, .0335, .458), (.16, .0345, .512), faces=('front',))
    return m, ((-.68, -.3, 0), (.68, .35, Z0 + H))

# ============================================================ Badge (porte-badge cuir + écusson + carte)
def build_badge():
    m = Mesh()
    # Origine : centre du porte-badge ; face avant vers -Y ; hauteur 10 cm, largeur 7 cm, épaisseur 1,2 cm
    w, h, t = .035, .05, .006
    m.bevel_box('orion_leather', (-w, -t, -h), (w, t, h), .003)
    # Écusson (bouclier) en relief, extrudé sur la face avant (plan XZ -> on construit en XY puis on tourne)
    shield = [(0, .042), (.018, .04), (.03, .036), (.03, -.012), (.024, -.026), (.012, -.036), (0, -.042), (-.012, -.036), (-.024, -.026), (-.03, -.012), (-.03, .036), (-.018, .04)]
    sub = Mesh()
    sub.extrude('orion_gold', shield, 0, .003, sh_top='orion_badge', uvbox=((-.03, -.042), (.03, .042)))
    for sh, (verts, idx) in sub.parts.items():
        v, ix = m._p(sh); b0 = len(v)
        for (p, n, c, uv) in verts:   # (x, y, z) -> (x, -z - t, y)
            v.append(((p[0], -p[2] - t, p[1]), (n[0], -n[2], n[1]), c, uv))
        ix += [b0 + i for i in idx]
    # Carte d'identification au dos
    m.quad('orion_idcard', (w - .003, t + .0003, -h + .003), (-w + .003, t + .0003, -h + .003), (-w + .003, t + .0003, h - .003), (w - .003, t + .0003, h - .003))
    # Clip ceinture
    m.box('orion_steel', (-.012, t, .015), (.012, t + .004, .052))
    return m, ((-w, -t - .003, -h), (w, t + .004, h + .002))

# ----------------------------------------------------------------------------- écriture XML
def f(x): return f'{x:.6f}'.rstrip('0').rstrip('.') if abs(x) > 1e-9 else '0'

SHADER = {'screen': 'emissive.sps'}

def drawable_xml(name, mesh, bb, collide=True, lod=60.0):
    (x0, y0, z0), (x1, y1, z1) = bb
    c = ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    rad = math.dist(c, (x1, y1, z1))
    shaders = list(mesh.parts.keys())
    out = ['<?xml version="1.0" encoding="UTF-8"?>', '<Drawable>', f'  <Name>{name}</Name>',
           f'  <BoundingSphereCenter x="{f(c[0])}" y="{f(c[1])}" z="{f(c[2])}" />', f'  <BoundingSphereRadius value="{f(rad)}" />',
           f'  <BoundingBoxMin x="{f(x0)}" y="{f(y0)}" z="{f(z0)}" />', f'  <BoundingBoxMax x="{f(x1)}" y="{f(y1)}" z="{f(z1)}" />',
           f'  <LodDistHigh value="{lod}" />', '  <LodDistMed value="9998" />', '  <LodDistLow value="9998" />', '  <LodDistVlow value="9998" />',
           '  <FlagsHigh value="1" />', '  <FlagsMed value="0" />', '  <FlagsLow value="0" />', '  <FlagsVlow value="0" />',
           '  <ShaderGroup>', '    <Shaders>']
    for s in shaders:
        sps = SHADER.get(s, 'default.sps')
        out += ['      <Item>', f'        <Name>{sps[:-4]}</Name>', f'        <FileName>{sps}</FileName>', '        <RenderBucket value="0" />', '        <Parameters>',
                f'          <Item name="DiffuseSampler" type="Texture"><Name>{s}</Name></Item>']
        if sps == 'emissive.sps':
            out += ['          <Item name="emissiveMultiplier" type="Vector" x="1" y="0" z="0" w="0" />']
        out += ['        </Parameters>', '      </Item>']
    out += ['    </Shaders>', '  </ShaderGroup>', '  <DrawableModelsHigh>', '    <Item>',
            '      <RenderMask value="255" />', '      <Flags value="0" />', '      <HasSkin value="0" />', '      <BoneIndex value="0" />', '      <Unknown1 value="0" />',
            '      <Geometries>']
    for si, s in enumerate(shaders):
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
    out += ['      </Geometries>', '    </Item>', '  </DrawableModelsHigh>']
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
                f'    <Width value="{im.size[0]}" />', f'    <Height value="{im.size[1]}" />', f'    <MipLevels value="{lv}" />', '    <Format>D3DFMT_A8R8G8B8</Format>', f'    <FileName>{n}.dds</FileName>', '  </Item>']
    out.append('</TextureDictionary>')
    return '\n'.join(out)

MODELS = {
    'orion_mcca_pc': (build_pc, True, 80.0),
    'orion_mcca_screen': (build_screen, True, 120.0),
    'orion_mcca_badge': (build_badge, False, 25.0),
}
arch = []
for name, (fn, collide, lod) in MODELS.items():
    d = os.path.join(OUT, name); os.makedirs(d, exist_ok=True)
    mesh, bb = fn()
    open(os.path.join(d, name + '.ydr.xml'), 'w').write(drawable_xml(name, mesh, bb, collide, lod))
    open(os.path.join(d, name + '.ytd.xml'), 'w').write(ytd_xml(list(mesh.parts.keys()), d))
    nt = sum(len(p[1]) // 3 for p in mesh.parts.values())
    print(f'{name}: {nt} triangles, {len(mesh.parts)} matériaux')
    arch.append((name, bb, lod, collide))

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
