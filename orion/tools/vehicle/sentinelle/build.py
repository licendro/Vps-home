"""Construit la Sentinelle de A à Z : maillages -> XML CodeWalker -> .yft / .ytd binaires du jeu.

Usage : python3 build.py [dossier_de_travail]
Variable ORION_VEH_CONV : chemin du convertisseur (orion/tools/models, CodeWalker.Core).
"""
import os, shutil, subprocess, sys, time
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import model as M  # noqa: E402
import frag  # noqa: E402
import textures as TX  # noqa: E402

MODEL = 'mccasentinelle'
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
STREAM = os.path.join(ROOT, 'fivem', 'orion_vehicle', 'stream')
WORK = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('ORION_VEH_WORK', '/tmp/orion_sentinelle')
CONV = os.environ.get('ORION_VEH_CONV', '')


def run(*a):
    r = subprocess.run([CONV, *a], capture_output=True, text=True)
    print('  conv', a[0], '->', (r.stdout.strip() or r.stderr.strip())[-400:])
    if r.returncode: raise SystemExit('échec conv ' + a[0])


def main():
    t0 = time.time()
    os.makedirs(WORK, exist_ok=True)
    # ------------------------------------------------------------------ géométrie (4 LOD)
    lods = {}
    for lod, res in (('high', 1.0), ('med', 0.55), ('low', 0.3), ('vlow', 0.16)):
        lods[lod] = M.build(res, lod)
        n = sum(len(m.merged()[4]) for m in lods[lod][1].values() if m.merged() is not None)
        print(f'LOD {lod:5s} {n:7d} triangles')
    wheels = {'high': M.wheel(1.0), 'med': M.wheel(0.5), 'low': M.wheel(0.3)}
    d = os.path.join(WORK, 'yft'); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    xml = os.path.join(d, f'{MODEL}.yft.xml')
    frag.write(MODEL, lods, wheels, xml)
    print('XML', os.path.getsize(xml) // 1024, 'Kio')
    # ------------------------------------------------------------------ textures
    t = os.path.join(WORK, 'ytd'); shutil.rmtree(t, ignore_errors=True); os.makedirs(t)
    tex = {
        f'{MODEL}_detail': (TX.detail_atlas(), 'DXT1'),
        f'{MODEL}_lights': (TX.lights_atlas(), 'DXT1'),
        f'{MODEL}_flat_n': (Image.new('RGBA', (16, 16), (128, 128, 255, 255)), 'DXT1'),
        f'{MODEL}_sign_1': (TX.bleed(TX.livery_mcca()), 'DXT5'),
        f'{MODEL}_sign_2': (TX.livery_blank(), 'DXT5'),
    }
    items = []
    for name, (img, fmt) in tex.items():
        img.save(os.path.join(WORK, name + '.png'))
        mips = TX.write_dds(img, os.path.join(t, name + '.dds'), fmt)
        items.append(f''' <Item>
  <Name>{name}</Name>
  <Unk32 value="128" />
  <Usage>DEFAULT</Usage>
  <UsageFlags>UNK24</UsageFlags>
  <ExtraFlags value="0" />
  <Width value="{img.size[0]}" />
  <Height value="{img.size[1]}" />
  <MipLevels value="{mips}" />
  <Format>D3DFMT_{fmt}</Format>
  <FileName>{name}.dds</FileName>
 </Item>''')
    open(os.path.join(t, f'{MODEL}.ytd.xml'), 'w').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<TextureDictionary>\n' + '\n'.join(items) + '\n</TextureDictionary>\n')
    # ------------------------------------------------------------------ binaires
    if CONV:
        os.makedirs(STREAM, exist_ok=True)
        run('yft', xml, os.path.join(STREAM, f'{MODEL}.yft'))
        run('ytd', os.path.join(t, f'{MODEL}.ytd.xml'), os.path.join(STREAM, f'{MODEL}.ytd'))
        # contrôle aller-retour : relecture du binaire en XML
        rt = os.path.join(WORK, 'roundtrip'); shutil.rmtree(rt, ignore_errors=True)
        run('yft2xml', os.path.join(STREAM, f'{MODEL}.yft'), rt)
    print(f'terminé en {time.time() - t0:.0f} s')


if __name__ == '__main__':
    main()
