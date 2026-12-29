"""Planches de 8 tickets (2 x 4) et papier vierge perforé, à partir des PNG de tickets.js. planches.py <dossier>"""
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
