"""Planche-contact : python planche.py sortie.png colonnes image..."""
import sys
from PIL import Image
o, n, f = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
I = [Image.open(x).convert('RGB') for x in f]
w = int(1920 / n); h = w * I[0].height // I[0].width
S = Image.new('RGB', (w * n, h * -(-len(I) // n)))
for i, m in enumerate(I):
    S.paste(m.resize((w, h), Image.LANCZOS), (i % n * w, i // n * h))
S.save(o)
