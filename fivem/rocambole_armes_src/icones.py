"""Icônes d'inventaire (PNG transparents) à partir des .blend.   python icones.py [i/n]"""
import sys, os, json, subprocess
import bpy
import fabrique as fa
import modele as mo
import formes as fo
ICI = os.path.dirname(os.path.abspath(__file__))
D = ICI + '/../rocambole_script/html/items'
os.makedirs(D, exist_ok=True)
cat = json.loads(subprocess.run(['lua5.4', 'catalogue.lua'], cwd=ICI, capture_output=True, text=True, check=True).stdout)
liste = [(a['arme'], a['modele'], None) for a in cat['armes'].values()] + [(n, m.get('image'), m.get('bidon')) for n, m in cat['munitions'].items()]
liste.sort()
i, n = map(int, (sys.argv[1] if len(sys.argv) > 1 else '0/1').split('/'))


def matiere(nom, c, rough, metal=0., emis=0.):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    v = [((int(c[k:k + 2], 16) / 255) ** 2.2) for k in (0, 2, 4)] + [1]
    p.inputs['Base Color'].default_value = v
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    p.inputs['Emission Color'].default_value = v
    p.inputs['Emission Strength'].default_value = emis
    return m


def bidon(c):
    """Cartouche sous pression : corps coloré, fonds et valve en acier."""
    def tour(profil, m):
        import math
        N, v, f = 64, [], []
        for r, z in profil:
            v += [(r * math.cos(2 * math.pi * k / N), r * math.sin(2 * math.pi * k / N), z) for k in range(N)]
        for a in range(len(profil) - 1):
            f += [(a * N + k, a * N + (k + 1) % N, (a + 1) * N + (k + 1) % N, (a + 1) * N + k) for k in range(N)]
        me = bpy.data.meshes.new('b')
        me.from_pydata(v, [], f)
        me.shade_auto_smooth(angle=.6) if hasattr(me, 'shade_auto_smooth') else me.shade_smooth()
        o = bpy.data.objects.new('b', me)
        o.data.materials.append(m)
        bpy.context.scene.collection.objects.link(o)
        return o
    acier, noir = matiere('acier', 'b9bdc4', .25, 1.), matiere('noir', '17181b', .5)
    corps = matiere('corps', c, .22, 0, .25)
    return [tour([(0, 0), (.3, 0), (.34, .03), (.34, .12), (.32, .14)], acier), tour([(.32, .13), (.32, .86)], corps),
            tour([(.325, .34), (.333, .345), (.333, .4), (.325, .405)], noir), tour([(.325, .6), (.333, .605), (.333, .66), (.325, .665)], noir),
            tour([(.32, .85), (.34, .87), (.34, .95), (.3, 1.02), (.12, 1.08), (.1, 1.1), (.1, 1.16)], acier),
            tour([(0, 1.17), (.15, 1.17), (.17, 1.19), (.17, 1.27), (.15, 1.29), (0, 1.29)], noir)]


for nom, mod, coul in liste[i::n]:
    if mod:
        bpy.ops.wm.open_mainfile(filepath=f'{ICI}/blend/{mod}.blend')
        s = bpy.context.scene
        # seulement le modèle détaillé, au repos
        obs = [o for o in s.objects if o.type == 'MESH' and not o.hide_render]
        for o in list(s.objects):
            if o.type in ('CAMERA', 'LIGHT'):
                bpy.data.objects.remove(o)
        s.frame_set(1)
        s.render.engine = 'CYCLES'
    else:
        fa.scene()
        obs = bidon(coul)
    fa.studio(obs, (256, 256), 40, (.45, -1, .3) if mod else (.5, -1, .5), cadre=1.0)
    s = bpy.context.scene
    s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.render.threads_mode = 'FIXED'
    s.render.threads = 1
    fa.rend(f'{D}/{nom}.png')
    print('ICONE', nom, len(obs), flush=True)
