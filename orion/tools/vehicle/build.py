# Construit les livrées (DDS A8R8G8B8 + mips, couleurs étendues sous l'alpha) et les .yft de livrée.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from paths import WORK, NKXML, CONV, HERE
import struct, subprocess, shutil, os, numpy as np
from PIL import Image, ImageFilter
W = WORK; SRC = NKXML + ''
CONV = CONV
def bleed(img):
    a = np.asarray(img, np.float32) / 255; rgb, al = a[..., :3], a[..., 3:4]
    acc = rgb * al; wt = al.copy(); out = rgb.copy()
    for r in (2, 6, 18, 48, 128):
        A = np.asarray(Image.fromarray((np.clip(acc, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255
        Wt = np.asarray(Image.fromarray((wt[..., 0] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32)[..., None] / 255
        fill = (out.sum(-1, keepdims=True) == 0) & (Wt > 1e-3)
        out = np.where(fill & (al == 0), A / np.maximum(Wt, 1e-3), out)
    out = np.where(al > 0, rgb, out)
    return Image.fromarray((np.clip(np.concatenate([out, al], -1), 0, 1) * 255).astype(np.uint8), 'RGBA')
def write_dds(img, path):
    img = img.convert('RGBA'); w, h = img.size; mips = []; cur = img
    while True:
        mips.append(np.asarray(cur, np.uint8)[:, :, [2, 1, 0, 3]].tobytes())
        if cur.size[0] == 1 and cur.size[1] == 1: break
        cur = cur.resize((max(1, cur.size[0] // 2), max(1, cur.size[1] // 2)), Image.LANCZOS)
    hdr = struct.pack('<4sI', b'DDS ', 124) + struct.pack('<IIIIII', 0x1 | 0x2 | 0x4 | 0x8 | 0x1000 | 0x20000, h, w, w * 4, 0, len(mips)) + b'\0' * 44
    hdr += struct.pack('<II4sIIIII', 32, 0x41, b'\0\0\0\0', 32, 0x00FF0000, 0x0000FF00, 0x000000FF, 0xFF000000)
    hdr += struct.pack('<IIIII', 0x1000 | 0x8 | 0x400000, 0, 0, 0, 0)
    open(path, 'wb').write(hdr + b''.join(mips)); return len(mips)
os.makedirs(HERE + '../../fivem/orion_vehicle/stream/mods', exist_ok=True)
for n, kind in ((1, 'mcca'), (2, 'banalisee')):
    d = W + f'yft_livery{n}/'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    x = open(f'{SRC}nkcruiser_livery{n}/nkcruiser_livery{n}.yft.xml').read().replace('nkcruiser', 'mccacruiser')
    lv = write_dds(bleed(Image.open(f'{W}livery_{kind}.png')), f'{d}mccacruiser_template_{n}.dds')
    x = x.replace('<MipLevels value="12" />', f'<MipLevels value="{lv}" />')
    open(f'{d}mccacruiser_livery{n}.yft.xml', 'w').write(x)
    r = subprocess.run([CONV, 'yft', f'{d}mccacruiser_livery{n}.yft.xml', f'{HERE}../../fivem/orion_vehicle/stream/mods/mccacruiser_livery{n}.yft'], capture_output=True, text=True)
    print(kind, r.stdout.strip(), r.stderr.strip()[-300:])
