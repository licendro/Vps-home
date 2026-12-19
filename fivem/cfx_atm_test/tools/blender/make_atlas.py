"""Atlas 1024x1024 des details imprimes (remplace le texte 3D : ~30 000 triangles economises).
Usage : python3 tools/blender/make_atlas.py   (Pillow)
Sortie : tools/blender/assets/atm_labels.png + atm_labels.json (rectangles UV Blender [u0, v0, u1, v1])."""
import json, os, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'assets'); os.makedirs(OUT, exist_ok=True)
S = 1024
img = Image.new('RGB', (S, S), (40, 40, 42))
dr = ImageDraw.Draw(img)
random.seed(7)


def font(px):
    for f in ('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
              '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 'arialbd.ttf'):
        try:
            return ImageFont.truetype(f, px)
        except OSError:
            pass
    return ImageFont.load_default()


cells = {}


def cell(name, x, y, w, h):
    cells[name] = [x / S, 1 - (y + h) / S, (x + w) / S, 1 - y / S]   # UV Blender (v vers le haut)
    return (x, y, x + w, y + h)


def brushed(box, base=(176, 178, 182), amp=10):
    x0, y0, x1, y1 = box
    for yy in range(y0, y1):
        d = random.randint(-amp, amp)
        dr.line([(x0, yy), (x1 - 1, yy)], fill=tuple(max(0, min(255, c + d)) for c in base))


def key(box, bg, label=None, fg=(20, 20, 20), size=60, braille=False, metal=True):
    x0, y0, x1, y1 = box
    if metal:
        brushed(box, bg, 6)
    else:
        dr.rectangle(box, fill=bg)
    # leger biseau peint (lumiere en haut, ombre en bas)
    dr.rectangle([x0, y0, x1 - 1, y0 + 5], fill=tuple(min(255, c + 30) for c in bg))
    dr.rectangle([x0, y1 - 6, x1 - 1, y1 - 1], fill=tuple(max(0, c - 45) for c in bg))
    if label:
        f = font(size)
        dr.text(((x0 + x1) / 2, (y0 + y1) / 2 - (6 if braille else 0)), label, font=f, fill=fg, anchor='mm')
    if braille:
        cx, cy = (x0 + x1) / 2, y1 - 22
        dr.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=fg)


# --- enseigne (aspect 0.71 x 0.125)
b = cell('sign', 0, 0, 1024, 180)
dr.rectangle(b, fill=(246, 250, 247))
dr.rectangle([0, 150, 1024, 180], fill=(16, 128, 70))
dr.text((512, 75), 'Self Service Banking', font=font(92), fill=(12, 110, 58), anchor='mm')

# --- touches chiffres 128x114 (aspect 36x32)
steel = (178, 180, 186)
x, y = 0, 184
for i, d in enumerate(['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'blank']):
    b = cell(f'key_{d}', x, y, 128, 114)
    key(b, steel, None if d == 'blank' else d, size=66, braille=(d == '5'))
    x += 132
    if x + 128 > S:
        x, y = 0, y + 118
# --- touches fonction 200x114 (aspect 56x32)
x, y = 0, 184 + 2 * 118
for nm, bg, fg in [('CANCEL', (190, 28, 24), (255, 255, 255)), ('CLEAR', (230, 170, 20), (30, 30, 30)),
                   ('ENTER', (18, 130, 60), (255, 255, 255)), ('fn_blank', steel, None)]:
    b = cell(f'key_{nm}', x, y, 200, 114)
    key(b, bg, nm if fg else None, fg=fg or (0, 0, 0), size=34, metal=(nm == 'fn_blank'))
    x += 204
# --- bouton lateral 120x86 (aspect 42x30)
b = cell('side', 820, 184 + 2 * 118, 120, 86)
key(b, steel)
dr.rectangle([850, 184 + 2 * 118 + 40, 910, 184 + 2 * 118 + 46], fill=(30, 30, 30))

# --- lecteur de carte, face superieure 300x228 (aspect 105x80)
y0 = 184 + 3 * 118 + 4
b = cell('card', 0, y0, 300, 228)
dr.rectangle(b, fill=(14, 14, 15))
brushed((20, y0 + 20, 280, y0 + 208), (160, 162, 166), 8)
dr.rounded_rectangle([24, y0 + 44, 276, y0 + 110], radius=16, fill=(34, 197, 94))       # anneau vert lumineux
dr.rounded_rectangle([46, y0 + 66, 254, y0 + 88], radius=6, fill=(6, 6, 6))           # fente
dr.text((150, y0 + 156), 'INSERT CARD', font=font(26), fill=(25, 25, 25), anchor='mm')
dr.polygon([(130, y0 + 186), (170, y0 + 186), (150, y0 + 200)], fill=(25, 25, 25))
dr.ellipse([250, y0 + 150, 264, y0 + 164], fill=(60, 255, 120))
# --- recu 300x164 (aspect 110x60)
b = cell('receipt', 304, y0, 300, 164)
brushed(b, (168, 170, 174), 8)
dr.rounded_rectangle([340, y0 + 46, 568, y0 + 60], radius=4, fill=(8, 8, 8))
dr.text((454, y0 + 112), 'RECEIPT', font=font(30), fill=(25, 25, 25), anchor='mm')
# --- haut-parleur 180x120 (aspect 60x40) + prise casque
b = cell('speaker', 608, y0, 180, 120)
dr.rectangle(b, fill=(20, 20, 22))
for i in range(9):
    for j in range(5):
        cx, cy = 624 + i * 17, y0 + 22 + j * 19
        dr.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=(2, 2, 2))
# --- trappe a billets 360x115 (aspect 0.36x0.115)
y1 = y0 + 232
b = cell('cash', 0, y1, 360, 115)
brushed(b, (170, 172, 176), 8)
dr.rounded_rectangle([45, y1 + 26, 315, y1 + 52], radius=5, fill=(6, 6, 6))
dr.rectangle([90, y1 + 70, 270, y1 + 74], fill=(34, 197, 94))
dr.text((180, y1 + 94), 'CASH', font=font(20), fill=(25, 25, 25), anchor='mm')
# --- plaque logo 300x50
b = cell('logo', 364, y1, 300, 50)
dr.rectangle(b, fill=(10, 110, 58))
dr.text((514, y1 + 25), '24/7   ATM', font=font(30), fill=(240, 255, 245), anchor='mm')
# --- pave complet (pour le LOD bas) 222x190
b = cell('keypad', 668, y1, 222, 190)
brushed(b, (150, 152, 156), 6)
for r in range(4):
    for c in range(4):
        w = 36 if c < 3 else 56
        xx = 668 + 12 + c * 45 if c < 3 else 668 + 12 + 3 * 45
        col = steel if c < 3 else [(190, 28, 24), (230, 170, 20), (18, 130, 60), steel][r]
        dr.rectangle([xx, y1 + 14 + r * 42, xx + w, y1 + 14 + r * 42 + 32], fill=col)

img = img.filter(ImageFilter.SMOOTH)
img.save(os.path.join(OUT, 'atm_labels.png'))
with open(os.path.join(OUT, 'atm_labels.json'), 'w') as f:
    json.dump(cells, f, indent=1)
print('atlas OK', len(cells), 'cellules')
