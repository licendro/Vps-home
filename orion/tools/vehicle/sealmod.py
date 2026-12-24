import math
from PIL import Image, ImageDraw, ImageFont
FONTS='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
NAVY, GOLD = (11, 22, 40), (212, 175, 55)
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
