"""Assemble la ressource orion_vehicle à partir du mod « NK Police Cruiser » (version FiveM/Addon).

    python3 orion/tools/vehicle/assemble.py "<dossier>/NK Police Cruiser/FiveM/Addon/nkcruiser"

Copie et renomme les modèles (nkcruiser -> mccacruiser, sans toucher aux binaires : squelette, portes,
physique et dégâts d'origine), et réécrit les .meta (identifiants de kit et de sirènes propres, extras,
couleurs, nom). Les livrées M.C.C.A (stream/mods/mccacruiser_livery1/2.yft) sont les nôtres et ne sont
pas écrasées. Les fichiers du mod NK ne sont pas versionnés (dépôt public) : voir .gitignore.
"""
import os, re, shutil, sys

KIT = 4207                      # identifiant du kit et des sirènes (unique sur le serveur)
SRC = sys.argv[1] if len(sys.argv) > 1 else None
if not SRC or not os.path.isfile(os.path.join(SRC, 'vehicles.meta')):
    sys.exit(__doc__)
DST = os.path.join(os.path.dirname(__file__), '..', '..', 'fivem', 'orion_vehicle')
OURS = {'mccacruiser_livery1.yft', 'mccacruiser_livery2.yft'}

def rename(name):
    return name.replace('nkcruiser', 'mccacruiser').replace('nkantennas', 'mccaantennas').replace('nkk9', 'mccak9')

# 1. Modèles et textures
n = 0
for root, _, files in os.walk(os.path.join(SRC, 'stream')):
    rel = os.path.relpath(root, os.path.join(SRC, 'stream'))
    for f in files:
        out = rename(f)
        if out in OURS: continue
        d = os.path.join(DST, 'stream', rel); os.makedirs(d, exist_ok=True)
        shutil.copyfile(os.path.join(root, f), os.path.join(d, out)); n += 1

# 2. Fichiers de configuration
def meta(name, fn):
    s = open(os.path.join(SRC, name), encoding='utf-8').read()
    s = fn(rename(s).replace('NKCRUISER', 'MCCACRUISER').replace('1335', str(KIT)))
    os.makedirs(os.path.join(DST, 'data'), exist_ok=True)
    open(os.path.join(DST, 'data', name), 'w', encoding='utf-8').write(s)

def vehicles(s):
    s = re.sub(r'<vehicleMakeName>[^<]*</vehicleMakeName>', '<vehicleMakeName>MCCA</vehicleMakeName>', s)
    # extras pilotés par le script (pas de tirage au hasard) ; feux de calandre / pare-brise / lunette par défaut
    s = s.replace('FLAG_EXTRAS_REQUIRE ', '')
    s = s.replace('<requiredExtras />', '<requiredExtras>EXTRA_2 EXTRA_3 EXTRA_4</requiredExtras>')
    s = re.sub(r'<maxNum value="\d+" />', '<maxNum value="4" />', s)
    return s

def variations(s):
    # couleur d'usine : bleu nuit métallisé (62) / noir, en secours si le script n'applique pas la peinture
    s = re.sub(r'(<indices content="char_array">)\s*0\s*0\s*0\s*0\s*0\s*0\s*(</indices>)',
               r'\1\n            62\n            0\n            62\n            0\n            0\n            0\n          \2', s, count=1)
    return s

def handling(s):
    return s.replace('NK Police Cruiser', 'Sentinelle M.C.C.A (base NK Police Cruiser)')

meta('vehicles.meta', vehicles)
meta('carvariations.meta', variations)
meta('carcols.meta', lambda s: s)
meta('handling.meta', handling)
names = open(os.path.join(SRC, 'vehicle_names.lua'), encoding='utf-8').read()
names = names.replace("'Police')   -- NK_LIVERY1", "'Livrée M.C.C.A')   -- NK_LIVERY1").replace("'Police K9')   -- NK_LIVERY2", "'Livrée banalisée')   -- NK_LIVERY2")
names = names.replace('Citizen.CreateThread(function()', "Citizen.CreateThread(function()\n    AddTextEntry('MCCACRUISER', 'Sentinelle M.C.C.A')\n    AddTextEntry('MCCA', 'M.C.C.A')", 1)
open(os.path.join(DST, 'data', 'vehicle_names.lua'), 'w', encoding='utf-8').write(names)
print(f'{n} fichiers copiés dans {os.path.normpath(DST)}/stream, .meta réécrits (kit / sirènes {KIT})')
