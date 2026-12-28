"""Exporte la nappe d'eau animée pour un moteur de jeu.

    blender -b sortie/crue_barrage.blend -P exporter_jeu.py -- --sortie D:/crue/jeu --pas 4 --maille 2
Écrit : eau.abc (Alembic, Unreal/Unity) et hauteurs_####.png (16 bits, une par « pas » images) + hauteurs.json.
Pour FiveM : niveaux_jeu.json et la vidéo webm suffisent (voir PLAN.md).
"""
import argparse
import json
import os
import sys

import bpy
import numpy as np

q = argparse.ArgumentParser()
q.add_argument("--sortie", required=True)
q.add_argument("--pas", type=int, default=4)
q.add_argument("--maille", type=float, default=2.0)
q.add_argument("--debut", type=int)
q.add_argument("--fin", type=int)
a = q.parse_args(sys.argv[sys.argv.index("--") + 1:])
a.sortie = os.path.abspath(a.sortie)
os.makedirs(a.sortie, exist_ok=True)
sc, ob = bpy.context.scene, bpy.data.objects["EAU_nappe"]
deb, fin = a.debut or sc.frame_start, a.fin or sc.frame_end
# maillage allégé
g = ob.modifiers[0].node_group
gr = next(n for n in g.nodes if n.bl_idname == "GeometryNodeMeshGrid")
nx, ny = int(gr.inputs[0].default_value / a.maille) + 1, int(gr.inputs[1].default_value / a.maille) + 1
gr.inputs[2].default_value, gr.inputs[3].default_value = nx, ny
H, bas, haut = [], -5.0, 35.0
for f in range(deb, fin + 1, a.pas):
    sc.frame_set(f)
    me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    co = np.zeros(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get("co", co)
    z = co.reshape(-1, 3)[:, 2].reshape(nx, ny).T              # la grille de Blender range les points colonne par colonne
    v = np.clip((z - bas) / (haut - bas), 0, 1)
    im = bpy.data.images.new("_h", nx, ny, float_buffer=True, alpha=False, is_data=True)
    px = np.ones((ny, nx, 4), np.float32)
    px[..., :3] = v[..., None]
    im.pixels.foreach_set(px.ravel())
    s = bpy.data.scenes.get("_s") or bpy.data.scenes.new("_s")
    s.view_settings.view_transform = "Raw"
    r = s.render.image_settings
    if hasattr(r, "media_type"):
        r.media_type = "IMAGE"
    r.file_format, r.color_mode, r.color_depth = "PNG", "BW", "16"
    im.save_render(os.path.join(a.sortie, f"hauteurs_{f:04d}.png"), scene=s)
    bpy.data.images.remove(im)
json.dump({"altitude_noir": bas, "altitude_blanc": haut, "images": [deb, fin, a.pas], "ips": sc.render.fps, "taille": [nx, ny],
           "largeur_m": gr.inputs[0].default_value, "hauteur_m": gr.inputs[1].default_value}, open(os.path.join(a.sortie, "hauteurs.json"), "w"), indent=1)
bpy.ops.object.select_all(action="DESELECT")
ob.select_set(True)
bpy.context.view_layer.objects.active = ob
bpy.ops.wm.alembic_export(filepath=os.path.join(a.sortie, "eau.abc"), start=deb, end=fin, selected=True, uvs=True, normals=True, packuv=False)
print("écrit dans", a.sortie, os.listdir(a.sortie)[:4])
