"""Assemble la ressource FiveM : ytyp, catalogue JSON, manifeste.
   python assemble.py DOSSIER_SORTIE DOSSIER_RESSOURCE CONVERTISSEUR.dll"""
import sys, os, json, glob, shutil, subprocess
src, dst, conv = sys.argv[1:4]
os.makedirs(dst + '/stream', exist_ok=True)
from armes import LISTE
if '--partiel' in sys.argv:  # essai : seulement les modèles déjà fabriqués
    LISTE = [a for a in LISTE if os.path.exists(f'{src}/tmp/{a["nom"]}.json')]
infos = [json.load(open(f'{src}/tmp/{a["nom"]}.json')) for a in LISTE]
xyz = lambda n, v: f'<{n} x="{v[0]:.5f}" y="{v[1]:.5f}" z="{v[2]:.5f}"/>'
arch = []
for i in infos:
    cd = i['nom'] if i['clips'] else ''
    arch.append(f'''<Item type="CBaseArchetypeDef"><lodDist value="{max(60, min(400, i['lod'])):.0f}"/><flags value="{512 if cd else 0}"/><specialAttribute value="0"/>
{xyz('bbMin', i['lo'])}{xyz('bbMax', i['hi'])}{xyz('bsCentre', i['centre'])}<bsRadius value="{i['rayon']:.5f}"/><hdTextureDist value="15"/>
<name>{i['nom']}</name><textureDictionary/><clipDictionary>{cd}</clipDictionary><drawableDictionary/><physicsDictionary>{i['nom']}</physicsDictionary>
<assetType>ASSET_TYPE_DRAWABLE</assetType><assetName>{i['nom']}</assetName><extensions/></Item>''')
open(f'{src}/xml/rocambole_armes.ytyp.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<CMapTypes><extensions/><archetypes>' + '\n'.join(arch)
     + '</archetypes><name>rocambole_armes</name><dependencies/><compositeEntityTypes/></CMapTypes>')
r = subprocess.run(['dotnet', conv, src + '/xml', dst + '/stream'], capture_output=True, text=True)
print(r.stdout, r.stderr)
cat = {}
for a, i in zip(LISTE, infos):
    cat.setdefault(str(a['num']), []).append(dict(modele=i['nom'], titre=i['titre'], os=i['os'], clips=i['clips'], triangles=i['tris'], dimensions=i['dim']))
json.dump(cat, open(dst + '/armes.json', 'w'), ensure_ascii=False, indent=1)
open(dst + '/fxmanifest.lua', 'w').write("""fx_version 'cerulean'
game 'gta5'

name 'rocambole_armes'
description 'Armes rocambolesques : modèles, textures, squelettes et animations de tir'
version '1.0.0'

-- Les .ydr et .ycd du dossier stream sont diffusés automatiquement.
files {
    'stream/rocambole_armes.ytyp',
    'armes.json',
}

data_file 'DLC_ITYP_REQUEST' 'stream/rocambole_armes.ytyp'
""")
sys.exit(r.returncode)
