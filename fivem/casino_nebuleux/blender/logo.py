"""Logo 'Orion Resort & Casino' (constellation d'Orion + typographie) -> out/textures/logo_*.png, panneau_ouvert.png, out/logo_orion.png"""
import os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TEX = os.path.join(ROOT, 'out', 'textures'); os.makedirs(TEX, exist_ok=True)
SERIF = '/usr/share/fonts/truetype/crosextra/Caladea-Bold.ttf'; SANS = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
NAVY, GOLD, PALE = (9, 18, 40), (232, 190, 105), (255, 236, 190)
# etoiles principales d'Orion (coordonnees normalisees, haut = nord) et traits de la constellation
STARS = {'betelgeuse': (.22, .18, 1.25), 'bellatrix': (.78, .24, 1.0), 'alnitak': (.38, .52, .85), 'alnilam': (.5, .5, .85),
         'mintaka': (.62, .47, .85), 'saiph': (.3, .86, .9), 'rigel': (.82, .82, 1.2), 'meissa': (.52, .06, .6)}
LINES = [('meissa', 'betelgeuse'), ('meissa', 'bellatrix'), ('betelgeuse', 'alnitak'), ('bellatrix', 'mintaka'), ('alnitak', 'alnilam'),
         ('alnilam', 'mintaka'), ('alnitak', 'saiph'), ('mintaka', 'rigel')]

def star(d, x, y, r, col):
    pts = []
    for k in range(8):
        a = math.pi / 4 * k - math.pi / 2; rr = r if k % 2 == 0 else r * .28
        pts.append((x + rr * math.cos(a), y + rr * math.sin(a)))
    d.polygon(pts, fill=col)

def emblem(d, cx, cy, R, col, lw):
    d.ellipse((cx - R, cy - R, cx + R, cy + R), outline=col, width=lw)
    d.ellipse((cx - R * .9, cy - R * .9, cx + R * .9, cy + R * .9), outline=col, width=max(1, lw // 3))
    P = {k: (cx - R * .62 + v[0] * R * 1.24, cy - R * .66 + v[1] * R * 1.32, v[2]) for k, v in STARS.items()}
    for a, b in LINES: d.line((P[a][0], P[a][1], P[b][0], P[b][1]), fill=col, width=max(1, lw // 2))
    for x, y, s in P.values(): star(d, x, y, R * .09 * s, PALE)

def text_c(d, cx, y, s, font, col, spacing=0):
    w = sum(d.textlength(c, font=font) for c in s) + spacing * (len(s) - 1); x = cx - w / 2
    for c in s: d.text((x, y), c, font=font, fill=col); x += d.textlength(c, font=font) + spacing

def glow(img, r=14):
    g = img.filter(ImageFilter.GaussianBlur(r)); return Image.alpha_composite(g, img) if img.mode == 'RGBA' else Image.blend(g, img, .7)

def logo(W, H, bg, out, frame=True):
    im = Image.new('RGBA', (W, H), (*bg, 255) if bg else (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    s = H / 512
    if frame: d.rectangle((10 * s, 10 * s, W - 10 * s, H - 10 * s), outline=GOLD, width=int(6 * s)); d.rectangle((24 * s, 24 * s, W - 24 * s, H - 24 * s), outline=GOLD, width=int(2 * s))
    emblem(d, W * .165, H * .5, H * .33, GOLD, int(10 * s))
    f1 = ImageFont.truetype(SERIF, int(170 * s)); f2 = ImageFont.truetype(SANS, int(44 * s))
    text_c(d, W * .64, H * .16, 'ORION', f1, PALE, int(22 * s))
    d.line((W * .40, H * .6, W * .88, H * .6), fill=GOLD, width=int(4 * s))
    text_c(d, W * .64, H * .66, 'RESORT  &  CASINO', f2, GOLD, int(10 * s))
    im = glow(im, int(8 * s)) if bg else im
    im.save(os.path.join(TEX, out)); return im

logo(2048, 1024, NAVY, 'logo_orion.png')                         # enseignes et plaques (fond bleu nuit)
# medaillon de sol rond
m = Image.new('RGBA', (1024, 1024), (*NAVY, 255)); d = ImageDraw.Draw(m)
emblem(d, 512, 430, 330, GOLD, 18); f = ImageFont.truetype(SERIF, 110); text_c(d, 512, 800, 'ORION', f, GOLD, 18)
d.ellipse((8, 8, 1016, 1016), outline=GOLD, width=14); m.save(os.path.join(TEX, 'logo_medaillon.png'))
# panneau OUVERT tenu par la statue
o = Image.new('RGBA', (2048, 768), (60, 8, 14, 255)); d = ImageDraw.Draw(o)
d.rectangle((16, 16, 2032, 752), outline=GOLD, width=22)
for k in range(48): x = 60 + k * 41; d.ellipse((x - 9, 38, x + 9, 56), fill=PALE); d.ellipse((x - 9, 712, x + 9, 730), fill=PALE)
text_c(d, 1024, 120, 'OUVERT', ImageFont.truetype(SERIF, 420), PALE, 30)
text_c(d, 1024, 590, 'ORION  RESORT  &  CASINO', ImageFont.truetype(SANS, 70), GOLD, 8)
glow(o, 10).save(os.path.join(TEX, 'panneau_ouvert.png'))
# apercu transparent pour l'utilisateur
logo(2048, 1024, None, 'logo_orion_transparent.png', frame=False)
Image.open(os.path.join(TEX, 'logo_orion.png')).save(os.path.join(ROOT, 'out', 'logo_orion.png'))
print('logos ok')
