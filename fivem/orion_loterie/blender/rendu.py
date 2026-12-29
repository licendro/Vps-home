"""rendu.py <fichier .blend> <dossier> <camera:image ou camera:debut-fin> ... [--taille 1280x720] [--ech 24]"""
import sys, bpy
a = sys.argv[1:]; opt = {k: a[a.index(k) + 1] for k in ('--taille', '--ech') if k in a}
bpy.ops.wm.open_mainfile(filepath=a[0]); s = bpy.context.scene
if '--taille' in opt: s.render.resolution_x, s.render.resolution_y = map(int, opt['--taille'].split('x'))
if '--ech' in opt: s.cycles.samples = int(opt['--ech'])
s.render.use_persistent_data = True
for v in a[2:]:
    if ':' not in v: break
    c, f = v.split(':'); s.camera = bpy.data.objects[c]; f = f.split('-')
    for i in range(int(f[0]), int(f[-1]) + 1):
        s.frame_set(i); s.render.filepath = f'{a[1]}/{c}_{i:03d}.png'; bpy.ops.render.render(write_still=True)
