"""Telecharge des textures PBR CC0 (Poly Haven, 2k) et prepare out/textures/<nom>(.png|_n.png|_r.png|_s.png).
Le vitrage reste genere par textures.py. Usage : python fetch_textures.py"""
import os, json, urllib.request, numpy as np
from PIL import Image, ImageEnhance
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'out', 'textures_src'); DST = os.path.join(ROOT, 'out', 'textures'); os.makedirs(SRC, exist_ok=True)
# nom local -> (asset Poly Haven, teinte multiplicative RGB, luminosite)
MAP = {'bois_teck': ('brown_planks_05', (.95, .68, .46), .78),
       'beton': ('concrete_wall_008', (1, 1, 1), 1.0),
       'beton_lisse': ('brushed_concrete', (1, 1, 1), 1.05),
       'bardage': ('metal_plate', (.62, .64, .70), .75),
       'alu_brosse': ('metal_plate_02', (.7, .7, .73), .8),
       'mosaique': ('blue_floor_tiles_01', (1, 1, 1), 1.0),
       'platre': ('white_plaster_02', (1, 1, 1), 1.0),
       'marbre': ('marble_tiles', (1, 1, 1), 1.0),
       'parquet': ('herringbone_parquet', (1, 1, 1), .9),
       'dallage': ('granite_tile', (1, 1, 1), 1.0),
       'cuir': ('brown_leather', (1, 1, 1), 1.0),
       'tissu': ('rough_linen', (1, 1, 1), 1.0),
       'velours': ('velour_velvet', (1, 1, 1), 1.0),
       'noyer': ('american_walnut_veneer', (1, 1, 1), 1.0)}
_op = urllib.request.build_opener(); _op.addheaders = [('User-Agent', 'texture-fetch/1.0')]; urllib.request.install_opener(_op)
def get(url, path):
    if not os.path.exists(path):
        urllib.request.urlretrieve(url, path)
    return Image.open(path)
for name, (aid, tint, bright) in MAP.items():
    f = json.load(urllib.request.urlopen(f'https://api.polyhaven.com/files/{aid}'))
    d = get(f['Diffuse']['2k']['jpg']['url'], os.path.join(SRC, aid + '_diff.jpg')).convert('RGB')
    n = get(f['nor_gl']['2k']['jpg']['url'], os.path.join(SRC, aid + '_nor.jpg')).convert('RGB')
    r = get(f['Rough']['2k']['jpg']['url'], os.path.join(SRC, aid + '_rough.jpg')).convert('L')
    a = np.asarray(d).astype(float) / 255 * np.array(tint) * bright
    Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS).save(os.path.join(DST, name + '.png'))
    n.resize((1024, 1024), Image.LANCZOS).save(os.path.join(DST, name + '_n.png'))
    r.resize((1024, 1024), Image.LANCZOS).save(os.path.join(DST, name + '_r.png'))
    # carte speculaire GTA (normal_spec) : brillance = inverse de la rugosite
    s = 255 - np.asarray(r.resize((512, 512), Image.LANCZOS)).astype(int)
    Image.fromarray(np.dstack([s, s, s]).astype(np.uint8)).save(os.path.join(DST, name + '_s.png'))
    print('ok', name, '<-', aid)
open(os.path.join(ROOT, 'out', 'textures', 'CREDITS.txt'), 'w').write(
    'Textures CC0 de Poly Haven (polyhaven.com) : ' + ', '.join(v[0] for v in MAP.values()) + '\n')
