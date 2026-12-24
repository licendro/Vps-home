"""Textures originales de la Sentinelle : atlas de matières, atlas d'optiques, livrées (calques _sign_N).

Tout est dessiné ici (formes, dégradés, bruit, polices DejaVu du système). Les seules textures
non fournies sont celles du jeu de base référencées par nom (vehshare), jamais copiées.
"""
import io, math, os, struct, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from sealmod import seal  # noqa: E402  (sceau M.C.C.A dessiné par nos soins)
import model as M  # noqa: E402

FS = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FC = FB
GOLD, GOLDL, NAVY, WHITE = (212, 175, 55), (240, 208, 110), (14, 26, 48), (236, 240, 246)
RNG = np.random.default_rng(1729)


def noise(h, w, amp, blur=0.0):
    n = RNG.normal(0, 1, (h, w)).astype(np.float32)
    if blur:
        im = Image.fromarray(np.clip(n * 40 + 128, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(blur))
        n = (np.asarray(im, np.float32) - 128) / 40
    return n * amp


# ============================================================================ atlas « detail » (1024, 8x8)
def detail_atlas(cell=128):
    n = 8
    A = np.zeros((cell * n, cell * n, 4), np.float32); A[..., 3] = 255

    def put(name, rgb):
        i = M.SW[name]; cx, cy = i % n, i // n
        A[cy * cell:(cy + 1) * cell, cx * cell:(cx + 1) * cell, :3] = np.clip(rgb, 0, 255)

    def flat(c, amp=0.0, blur=0.0):
        base = np.ones((cell, cell, 1), np.float32) * np.array(c, np.float32)
        return base + (noise(cell, cell, amp, blur)[..., None] if amp else 0)

    yy, xx = np.mgrid[0:cell, 0:cell] / cell
    put('trim', flat((16, 17, 19), 1.5))
    put('plastic', flat((44, 45, 48), 4, 0.6))
    weave = (np.sin(xx * cell * 1.6) * np.sin(yy * cell * 1.6))[..., None] * 6
    put('fabric', flat((50, 52, 58), 5, 0.5) + weave)
    put('carpet', flat((34, 34, 37), 9, 0.4))
    put('chrome', np.stack([170 + 70 * (1 - yy) ** 2] * 3, -1) + noise(cell, cell, 2)[..., None])
    slats = ((yy * 5) % 1 < 0.55).astype(np.float32)[..., None]
    put('grille', slats * np.array([48, 50, 54.]) + (1 - slats) * np.array([8, 8, 9.]))
    put('rubber', flat((24, 24, 26), 2))
    put('dash', flat((30, 31, 34), 3, 0.8))
    put('headliner', flat((146, 144, 139), 4, 0.6))
    put('rim', np.stack([150 + 60 * (1 - yy)] * 3, -1) * np.array([1, 1.01, 1.04]))
    put('rimdark', flat((58, 60, 64), 2))
    put('leather', flat((27, 27, 29), 3, 1.2))
    put('disc', flat((96, 96, 100), 6, 0.3))
    put('cowl', flat((20, 20, 22), 2))
    put('under', flat((22, 22, 24), 4, 1.0))
    put('mirror', np.stack([120 + 80 * yy, 130 + 80 * yy, 150 + 70 * yy], -1))
    put('caliper', flat((180, 142, 48), 3))
    # combiné d'instruments : deux cadrans
    im = Image.new('RGB', (cell * 2, cell * 2), (12, 13, 16)); d = ImageDraw.Draw(im)
    for cx in (0.27, 0.73):
        c = (cx * cell * 2, cell * 1.05); r = cell * 0.48
        d.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], outline=(200, 204, 210), width=4)
        for k in range(11):
            a = math.radians(225 - k * 27)
            p0 = (c[0] + math.cos(a) * r * 0.78, c[1] - math.sin(a) * r * 0.78)
            p1 = (c[0] + math.cos(a) * r * 0.94, c[1] - math.sin(a) * r * 0.94)
            d.line([p0, p1], fill=(230, 232, 236), width=3)
        a = math.radians(160)
        d.line([c, (c[0] + math.cos(a) * r * 0.85, c[1] - math.sin(a) * r * 0.85)], fill=(230, 120, 40), width=4)
    d.text((cell, cell * 1.8), 'SENTINELLE', font=ImageFont.truetype(FC, 18), fill=(120, 140, 170), anchor='mm')
    i = M.SW['cluster']; A[(i // n) * cell:(i // n + 1) * cell, (i % n) * cell:(i % n + 1) * cell, :3] = np.asarray(im.resize((cell, cell), Image.LANCZOS), np.float32)
    # écran du terminal M.C.C.A
    im = Image.new('RGB', (cell * 2, cell * 2), NAVY); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, cell * 2, 34], fill=(22, 40, 70))
    d.text((cell, 17), 'M.C.C.A', font=ImageFont.truetype(FS, 24), fill=GOLD, anchor='mm')
    for k, t in enumerate(('DOSSIERS', 'MANDATS', 'AMENDES', 'AGENDA')):
        y = 52 + k * 46
        d.rounded_rectangle([18, y, cell * 2 - 18, y + 34], 6, fill=(28, 48, 82))
        d.text((32, y + 17), t, font=ImageFont.truetype(FB, 18), fill=WHITE, anchor='lm')
    i = M.SW['screen']; A[(i // n) * cell:(i // n + 1) * cell, (i % n) * cell:(i % n + 1) * cell, :3] = np.asarray(im.resize((cell, cell), Image.LANCZOS), np.float32)
    # badge de volant
    b = seal(cell).convert('RGBA')
    bg = Image.new('RGBA', (cell, cell), (27, 27, 29, 255)); bg.alpha_composite(b)
    i = M.SW['badge']; A[(i // n) * cell:(i // n + 1) * cell, (i % n) * cell:(i % n + 1) * cell, :3] = np.asarray(bg.convert('RGB'), np.float32)
    return Image.fromarray(A.astype(np.uint8), 'RGBA')


# ============================================================================ atlas « lights » (512, 4x4)
def lights_atlas(cell=128):
    n = 4
    im = Image.new('RGBA', (cell * n, cell * n), (0, 0, 0, 255))

    def cell_img(name):
        i = M.LT[name]; return (i % n) * cell, (i // n) * cell

    def paste(name, img):
        im.paste(img.resize((cell, cell), Image.LANCZOS), cell_img(name))

    S = cell * 2
    # projecteur : boîtier sombre chromé, deux modules ronds, filet LED
    g = Image.new('RGB', (S, S), (40, 42, 46)); d = ImageDraw.Draw(g)
    for k in range(S):
        d.line([(0, k), (S, k)], fill=(int(60 + 40 * k / S),) * 3)
    for cx in (0.30, 0.68):
        r = S * 0.20
        d.ellipse([cx * S - r, S * 0.55 - r, cx * S + r, S * 0.55 + r], fill=(210, 214, 222), outline=(90, 92, 98), width=6)
        d.ellipse([cx * S - r * 0.45, S * 0.55 - r * 0.45, cx * S + r * 0.45, S * 0.55 + r * 0.45], fill=(250, 250, 255))
    d.rectangle([S * 0.06, S * 0.12, S * 0.94, S * 0.22], fill=(245, 248, 255))
    paste('head', g)
    for name, base, hi in (('tail', (120, 8, 12), (255, 40, 40)), ('amber', (150, 80, 0), (255, 170, 30)),
                           ('reverse', (180, 184, 190), (255, 255, 255)), ('brake3', (130, 10, 14), (255, 50, 50)),
                           ('red', (150, 0, 10), (255, 40, 50)), ('blue', (0, 30, 150), (60, 120, 255)),
                           ('fog', (190, 190, 170), (255, 255, 230)), ('plate_lamp', (200, 200, 200), (255, 255, 255))):
        g = Image.new('RGB', (S, S), base); d = ImageDraw.Draw(g)
        if name in ('red', 'blue'):
            for k in range(0, S, 16):  # lentille de Fresnel striée
                d.line([(k, 0), (k, S)], fill=hi, width=7)
        else:
            for k in range(S // 12, S, S // 6):
                d.line([(0, k), (S, k)], fill=hi, width=S // 14)
        paste(name, g)
    paste('housing', Image.new('RGB', (S, S), (14, 14, 16)))
    return im


# ============================================================================ livrées
class Canvas:
    """Calque RGBA de livrée, avec projection monde -> pixels pour chaque région (cf. model.livery_uv)."""

    def __init__(self, size=2048):
        self.size = size
        self.im = Image.new('RGBA', (size, size), (0, 0, 0, 0))

    def px(self, region, x=0.0, y=0.0, z=0.0):
        P = np.array([[x, y, z]], float)
        u, v = M.livery_uv(P, region)[0]
        return u * self.size, v * self.size

    def ppm(self, region):
        """pixels par mètre (horizontal, vertical) dans une région."""
        L = M.YF - M.YR
        if region == 'top':
            v0, v1 = M.LIV['top']; return self.size / L, self.size * (v1 - v0) / 2.0
        v0, v1 = M.LIV[region]; return self.size / L, self.size * (v1 - v0) / (M.Z_LIV[1] - M.Z_LIV[0])

    def stamp(self, region, img, y, z_or_x, width, rotate=0):
        sx, sy = self.ppm(region)
        if rotate: img = img.rotate(rotate, expand=True, resample=Image.BICUBIC)
        wpx = width * sx
        ratio = (sy / sx)
        h = img.size[1] / img.size[0] * wpx * ratio
        img = img.resize((max(1, int(wpx)), max(1, int(h))), Image.LANCZOS)
        if region == 'top': cx, cy = self.px('top', z_or_x, y, 0)
        else:
            x = -1 if region == 'left' else 1
            cx, cy = self.px(region, x, y, z_or_x)
        self.im.alpha_composite(img, (int(cx - img.size[0] / 2), int(cy - img.size[1] / 2)))

    def band(self, region, z0, z1, y0, y1, col):
        a = self.px(region, 0, y0, z1); b = self.px(region, 0, y1, z0)
        d = ImageDraw.Draw(self.im)
        d.rectangle([min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1])], fill=col + (255,))


def text_img(lines):
    imgs = []
    for t, f, s, c, gap in lines:
        F = ImageFont.truetype(f, s); bb = F.getbbox(t)
        im = Image.new('RGBA', (bb[2] - bb[0] + 8, bb[3] - bb[1] + 8 + gap), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((4 - bb[0], 4 - bb[1]), t, font=F, fill=c + (255,))
        imgs.append(im)
    W = max(i.size[0] for i in imgs); H = sum(i.size[1] for i in imgs)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); y = 0
    for i in imgs:
        out.alpha_composite(i, ((W - i.size[0]) // 2, y)); y += i.size[1]
    return out


def livery_mcca(size=2048):
    C = Canvas(size)
    ring = Image.new('RGBA', (1100, 1100), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse([0, 0, 1099, 1099], fill=NAVY + (255,))
    ring.alpha_composite(seal(1040, text_top='M.C.C.A', text_bot='SAN ANDREAS'), (30, 30))
    title = text_img([('M.C.C.A', FS, 240, GOLD, 0)])
    sub = text_img([('CONTRÔLE & CONFORMITÉ', FB, 80, WHITE, 6), ('DES AFFAIRES', FB, 80, WHITE, 0)])
    gov = text_img([('GOUVERNEMENT', FB, 80, WHITE, 6), ('DE SAN ANDREAS', FB, 80, WHITE, 0)])
    for region in ('left', 'right'):
        # double filet or le long de la caisse, sous la ligne de ceinture, + filet blanc
        C.band(region, 0.045, 0.105, M.YR + 0.05, M.YF - 0.05, GOLD)
        C.band(region, 0.108, 0.116, M.YR + 0.05, M.YF - 0.05, GOLDL)
        C.band(region, 0.025, 0.033, M.YR + 0.05, M.YF - 0.05, WHITE)
        C.stamp(region, title, 0.42, 0.245, 0.82)              # porte avant : M.C.C.A
        C.stamp(region, sub, 0.42, -0.08, 0.72)                # sous le filet
        C.stamp(region, ring, -0.64, 0.075, 0.46)              # porte arrière : sceau sur le filet
        C.stamp(region, gov, 1.68, 0.22, 0.44)                 # aile avant
    # dessus : sceau sur le capot, M.C.C.A sur le toit et le coffre (lisibles de l'arrière)
    C.stamp('top', seal(900, text_top='M.C.C.A', text_bot='SAN ANDREAS'), 1.72, 0.0, 0.62)
    C.stamp('top', text_img([('M.C.C.A', FB, 240, GOLD, 0)]), -0.36, 0.0, 0.26, rotate=90)
    C.stamp('top', text_img([('M.C.C.A', FS, 200, GOLD, 0)]), -2.02, 0.0, 0.18, rotate=90)
    return C.im


def livery_blank(size=64):
    return Image.new('RGBA', (size, size), (0, 0, 0, 0))


# ============================================================================ DDS
def bleed(img):
    """Étend la couleur sous les zones transparentes (pas de liseré sombre au filtrage)."""
    a = np.asarray(img, np.float32) / 255; rgb, al = a[..., :3], a[..., 3:4]
    if al.min() > 0.99: return img
    out = rgb.copy(); acc = rgb * al
    for r in (2, 6, 18, 48):
        Ab = np.asarray(Image.fromarray((np.clip(acc, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
        Wt = np.asarray(Image.fromarray((al[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32)[..., None] / 255
        fill = (al == 0) & (Wt > 1e-3) & (out.sum(-1, keepdims=True) == 0)
        out = np.where(fill, Ab / np.maximum(Wt, 1e-3), out)
    out = np.where(al > 0, rgb, out)
    return Image.fromarray((np.clip(np.concatenate([out, al], -1), 0, 1) * 255).astype(np.uint8), 'RGBA')


def write_dds(img, path, fmt='DXT5'):
    """DDS compressé (DXT1/DXT5 via Pillow) avec chaîne de mips complète jusqu'à 4x4."""
    img = img.convert('RGBA'); w, h = img.size
    blobs, cur = [], img
    while True:
        b = io.BytesIO(); cur.save(b, 'DDS', pixel_format=fmt)
        blobs.append(b.getvalue()[128:])
        if cur.size[0] <= 4 or cur.size[1] <= 4: break
        cur = cur.resize((max(4, cur.size[0] // 2), max(4, cur.size[1] // 2)), Image.LANCZOS)
    bs = 8 if fmt == 'DXT1' else 16
    linear = max(1, (w + 3) // 4) * max(1, (h + 3) // 4) * bs
    hdr = struct.pack('<4sI', b'DDS ', 124)
    hdr += struct.pack('<IIIIII', 0x1 | 0x2 | 0x4 | 0x1000 | 0x20000 | 0x80000, h, w, linear, 0, len(blobs)) + b'\0' * 44
    hdr += struct.pack('<II4sIIIII', 32, 0x4, fmt.encode(), 0, 0, 0, 0, 0)
    hdr += struct.pack('<IIIII', 0x1000 | 0x8 | 0x400000, 0, 0, 0, 0)
    open(path, 'wb').write(hdr + b''.join(blobs))
    return len(blobs)
