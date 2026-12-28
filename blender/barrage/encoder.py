"""Transforme les images étalonnées en vidéos. Demande ffmpeg.

    python encoder.py D:/crue/png --ips 24 --son ambiance.wav
Sorties : crue_master.mov (ProRes 422 HQ, montage), crue.mp4 (partage), crue.webm (VP9, lisible dans FiveM/CEF)
"""
import argparse
import glob
import os
import re
import subprocess

q = argparse.ArgumentParser()
q.add_argument("dossier")
q.add_argument("--ips", type=float, default=24)
q.add_argument("--son")
q.add_argument("--formats", nargs="+", default=["mov", "mp4", "webm"])
a = q.parse_args()
images = sorted(glob.glob(os.path.join(a.dossier, "*.png")))
if not images:
    raise SystemExit("aucune image PNG dans " + a.dossier)
num = [int(re.search(r"(\d+)\.png$", f).group(1)) for f in images]
manque = sorted(set(range(num[0], num[-1] + 1)) - set(num))
if manque:
    raise SystemExit(f"{len(manque)} images manquantes, à rendre d'abord : {manque[:20]}")
motif = re.sub(r"\d+\.png$", lambda m: f"%0{len(m.group()) - 4}d.png", images[0])
base = ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(a.ips), "-start_number", str(num[0]), "-i", motif] + (["-i", a.son, "-shortest"] if a.son else [])
pair = ["-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709"]
code = {"mov": ["-c:v", "prores_ks", "-profile:v", "3", "-pix_fmt", "yuv422p10le"] + (["-c:a", "pcm_s16le"] if a.son else []),
        "mp4": ["-c:v", "libx264", "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart"] + (["-c:a", "aac", "-b:a", "256k"] if a.son else []),
        "webm": ["-c:v", "libvpx-vp9", "-crf", "26", "-b:v", "0", "-row-mt", "1", "-pix_fmt", "yuv420p"] + (["-c:a", "libopus", "-b:a", "160k"] if a.son else [])}
parent = os.path.dirname(os.path.abspath(a.dossier))
for f in a.formats:
    s = os.path.join(parent, ("crue_master." if f == "mov" else "crue.") + f)
    subprocess.run(base + pair + ["-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709"] + code[f] + [s], check=True)
    print(s, f"{os.path.getsize(s) / 1e6:.1f} Mo")
