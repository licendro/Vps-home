"""Travelling le long de la chaîne, papier à la vitesse du jeu (0,5 m/s). film.py <fichier .blend> <dossier> <images> [premier] [pas]
   Les images se montent ensuite à 15 par seconde."""
import sys, bpy, math
from mathutils import Vector
f, d, n = sys.argv[1], sys.argv[2], int(sys.argv[3]); un, pas = int((sys.argv[4:] or [0])[0]), int((sys.argv[5:] or [1])[0])
bpy.ops.wm.open_mainfile(filepath=f); s = bpy.context.scene; L = 22.6
s.render.resolution_x, s.render.resolution_y, s.cycles.samples, s.render.use_persistent_data = 960, 540, 8, True
c = bpy.data.objects.new('Travelling', bpy.data.cameras.new('Travelling')); c.data.lens = 24; s.collection.objects.link(c); s.camera = c
for o in s.objects:                       # le pupitre et le lecteur cachent la vue
    if o.name.startswith(('orl_pupitre', 'orl_lecteur')): o.hide_render = True
for i in range(un, n, pas):
    t = i / (n - 1); t = t * .8 + .2 * t * t * (3 - 2 * t); y = -.6 + (L + .2) * t
    c.location = (2.75, y - .9, 1.95 + .25 * math.sin(t * math.pi)); c.rotation_euler = (Vector((0, y + .9, 1.0)) - c.location).to_track_quat('-Z', 'Y').to_euler()
    x = 1 + i / 45 * 100 % 100; s.frame_set(int(x), subframe=x % 1)
    s.render.image_settings.file_format = 'JPEG'; s.render.image_settings.quality = 93; s.render.filepath = f'{d}/{i:04d}.jpg'; bpy.ops.render.render(write_still=True)
