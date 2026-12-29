"""Planches de 8 tickets (2 x 4) et papier vierge perforé, à partir des PNG de tickets.js, et images de l'interface (web/img). planches.py <dossier>"""
import sys, glob, os
from PIL import Image, ImageDraw
d = sys.argv[1]
def trous(im):
    g = ImageDraw.Draw(im)
    for y in range(32, 1024, 64):
        for x in (12, 1012): g.ellipse((x - 7, y - 7, x + 7, y + 7), fill=(70, 66, 78))
    return im
for f in glob.glob(d + '/ticket_*.png'):
    t, p = Image.open(f).convert('RGB').resize((486, 246), Image.LANCZOS), Image.new('RGB', (1024, 1024), (240, 240, 236))
    for i in range(2):
        for j in range(4): p.paste(t, (25 + i * 488, 5 + j * 256))
    trous(p).save(d + '/planche_' + os.path.basename(f)[7:])
trous(Image.new('RGB', (1024, 1024), (240, 240, 236))).save(d + '/planche_blanc.png')
web = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/img/')
for f in glob.glob(d + '/ticket_*.png') + [d + '/grand_vide.png']:       # le grand tirage a besoin d'une version sans numéro
    n = {'ticket_grand.png': 'ticket_grand_couvert.png', 'grand_vide.png': 'ticket_grand.png'}.get(os.path.basename(f), os.path.basename(f))
    Image.open(f).convert('RGB').resize((1050, 600), Image.LANCZOS).quantize(256, Image.MEDIANCUT, dither=Image.FLOYDSTEINBERG).save(web + n, optimize=True)
