"""Étalonnage : relit les EXR rendus, ajoute brume de distance, lueur et vignette, écrit des images PNG 16 bits.

    blender -b -P etalonner.py -- --exr D:/crue/exr --sortie D:/crue/png
Réglages en ligne de commande : --lueur 0.12 --brume 0.35 --vignette 0.25 --ecume 0.0 --exposition 0.0
Fait en numpy, donc identique sur Blender 4.2 à 5.x (le compositeur a changé de fonctionnement en version 5).
"""
import argparse
import glob
import os
import sys

import bpy
import numpy as np


def flou_large(a, niveaux=6):
    """Lueur : somme de versions de plus en plus floues (réductions successives)."""
    H, W = a.shape[:2]
    som, q = np.zeros_like(a), a
    for _ in range(niveaux):
        h, w = q.shape[0] // 2, q.shape[1] // 2
        if min(h, w) < 4:
            break
        q = q[:h * 2, :w * 2].reshape(h, 2, w, 2, -1).mean((1, 3))
        y, x = np.linspace(0, h - 1, H), np.linspace(0, w - 1, W)
        y0, x0 = np.minimum(y.astype(int), h - 2), np.minimum(x.astype(int), w - 2)
        fy, fx = (y - y0)[:, None, None], (x - x0)[None, :, None]
        som += (q[y0][:, x0] * (1 - fx) + q[y0][:, x0 + 1] * fx) * (1 - fy) + (q[y0 + 1][:, x0] * (1 - fx) + q[y0 + 1][:, x0 + 1] * fx) * fy
    return som / niveaux


def lire_passes(chemin):
    """Lit un EXR multicouche avec OpenImageIO, fourni avec Blender. Renvoie {nom de canal: image}."""
    try:
        import OpenImageIO as oiio
    except ImportError:
        raise SystemExit("Module OpenImageIO absent : utiliser le Blender officiel, ou « pip install OpenImageIO » dans son Python.")
    f = oiio.ImageInput.open(chemin)
    if not f:
        raise OSError(oiio.geterror())
    d = {}
    k = 0
    while f.seek_subimage(k, 0):
        s = f.spec()
        px = f.read_image(k, 0, 0, s.nchannels, "float")
        for i, n in enumerate(s.channelnames):
            d[n] = px[..., i]
        k += 1
    f.close()
    return d


def canal(d, fin, calque="Principal"):
    for k, v in d.items():
        if k.startswith(calque + ".") and k.endswith(fin):
            return v
    return None


def etalonner(d, a):
    im = np.stack([canal(d, f"Combined.{c}") for c in "RGB"], -1)
    mist = canal(d, "Mist.Z")
    if mist is None:
        mist = canal(d, "Mist.V")
    if mist is not None and a.brume:
        m = (np.clip(mist, 0, 1) ** 1.3 * a.brume)[..., None]
        im = im * (1 - m) + np.array([.74, .70, .64]) * m
    ec = canal(d, "ecume.V")
    if ec is None:
        ec = canal(d, "ecume.X")
    if ec is not None and a.ecume:
        im = im * (1 + a.ecume * np.clip(ec, 0, 1)[..., None])
    im = im * (1 - a.lueur) + flou_large(np.minimum(im, 30)) * a.lueur
    H, W = im.shape[:2]
    y, x = np.mgrid[-1:1:H * 1j, -1:1:W * 1j]
    return im * (1 - a.vignette * np.clip((x * x * .8 + y * y * .5), 0, 1.3) ** 1.5)[..., None] * 2 ** a.exposition


def main():
    q = argparse.ArgumentParser()
    q.add_argument("--exr", required=True)
    q.add_argument("--sortie", required=True)
    for n, v in (("lueur", .12), ("brume", .35), ("vignette", .25), ("ecume", 0.0), ("exposition", 0.0)):
        q.add_argument("--" + n, type=float, default=v)
    a = q.parse_args(sys.argv[sys.argv.index("--") + 1:])
    os.makedirs(a.sortie, exist_ok=True)
    sc = bpy.context.scene
    sc.view_settings.view_transform = "AgX"
    try:
        sc.view_settings.look = "AgX - Medium High Contrast"
    except TypeError:
        pass
    sc.view_settings.exposure = .35
    f = sc.render.image_settings
    if hasattr(f, "media_type"):
        f.media_type = "IMAGE"
    f.file_format, f.color_mode, f.color_depth = "PNG", "RGB", "16"
    for ch in sorted(glob.glob(os.path.join(a.exr, "*.exr"))):
        im = etalonner(lire_passes(ch), a)
        h, w = im.shape[:2]
        b = bpy.data.images.new("_e", w, h, float_buffer=True, alpha=False)
        px = np.ones((h, w, 4), np.float32)
        px[..., :3] = im[::-1]
        b.pixels.foreach_set(px.ravel())
        b.save_render(os.path.join(a.sortie, os.path.splitext(os.path.basename(ch))[0] + ".png"), scene=sc)
        bpy.data.images.remove(b)
        print(ch)


main()
