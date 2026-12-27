"""Déclare les 40 armes comme vraies armes GTA et comme objets ox_inventory.
   python armes_natives.py DOSSIER_SORTIE CONVERTISSEUR.dll MODELES_DE_META
   MODELES_DE_META : dossier templates/weapons du dépôt public Cruz-FiveM-Addon-Weapon-Toolkit
   Produit rocambole_armes/{meta,stream/wa_*} et rocambole_script/ox_inventory/*.lua"""
import sys, os, re, json, copy, struct, subprocess, shutil
from concurrent.futures import ThreadPoolExecutor
import xml.etree.ElementTree as ET
src, conv, tpl = sys.argv[1:4]
ICI = os.path.dirname(os.path.abspath(__file__))
RES, SCR = ICI + '/../rocambole_armes', ICI + '/../rocambole_script'
cat = json.loads(subprocess.run(['lua5.4', 'catalogue.lua'], cwd=ICI, capture_output=True, text=True, check=True).stdout)
armes = sorted(cat['armes'].values(), key=lambda a: a['id'])
natif = lambda a: 'wa_' + a['modele'][2:]

# --- modèle : le même, un niveau de détail plus léger, textures dans un .ytd (disposition des armes du jeu)
tmp = src + '/natives'
shutil.rmtree(tmp, ignore_errors=True)
os.makedirs(tmp)


def reduit(entree, sortie):
    b = bytearray(open(entree, 'rb').read())
    h, l = struct.unpack_from('<II', b, 12)
    n = struct.unpack_from('<I', b, 28)[0]
    if l <= 256 or n < 3:
        open(sortie, 'wb').write(b)
        return l, h, n
    t = h * l // (2 if b[84:88] == b'DXT1' else 1)
    struct.pack_into('<III', b, 12, h // 2, l // 2, t // 4)
    struct.pack_into('<I', b, 28, n - 1)
    open(sortie, 'wb').write(b[:128] + b[128 + t:])
    return l // 2, h // 2, n - 1


def modele(a):
    m, n = a['modele'], natif(a)
    s = open(f'{src}/xml/{m}.ydr.xml').read()
    os.makedirs(f'{tmp}/{n}')
    d = re.search(r'<TextureDictionary>(.*?)</TextureDictionary>', s, re.S).group(1)
    for f in re.findall(r'<FileName>([^<]+\.dds)</FileName>', d):
        l, h, k = reduit(f'{src}/xml/{m}/{f}', f'{tmp}/{n}/{f.replace(m, n)}')
        i = d.rindex('<Item>', 0, d.index(f'<FileName>{f}'))
        j = d.index('</Item>', i)
        it = re.sub(r'<Width value="\d+"/><Height value="\d+"/><MipLevels value="\d+"/>', f'<Width value="{l}"/><Height value="{h}"/><MipLevels value="{k}"/>', d[i:j])
        d = d[:i] + it + d[j:]
    open(f'{tmp}/{n}.ytd.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<TextureDictionary>' + d.replace(m, n) + '</TextureDictionary>')
    s = re.sub(r'<TextureDictionary>.*?</TextureDictionary>', '', s, flags=re.S)
    s = re.sub(r'<DrawableModelsHigh>.*?</DrawableModelsHigh>', '', s, flags=re.S)
    s = s.replace('DrawableModelsMedium', 'DrawableModelsHigh').replace('DrawableModelsLow', 'DrawableModelsMedium')
    s = re.sub(r'<LodDistHigh value="[^"]*"/><LodDistMed value="[^"]*"/>', '<LodDistHigh value="30"/><LodDistMed value="200"/>', s)
    s = s.replace('<FlagsLow value="4"/>', '<FlagsLow value="0"/>')
    if '<Name>gun_gripr</Name>' not in s:       # sac à dos : le jeu exige quand même une poignée
        os_ = re.search(r'<Bones>(.*)</Bones>', s, re.S).group(1)
        k = os_.count('<Item>')
        i = [x.start() for x in re.finditer(r'<ParentIndex value="0"/><SiblingIndex value="-1"/>', os_)][-1]
        neuf = os_[:i] + f'<ParentIndex value="0"/><SiblingIndex value="{k}"/>' + os_[i + len('<ParentIndex value="0"/><SiblingIndex value="-1"/>'):]
        neuf += (f'<Item><Name>gun_gripr</Name><Tag value="18308"/><Index value="{k}"/><ParentIndex value="0"/><SiblingIndex value="-1"/><Flags>RotX, RotY, RotZ, TransX, TransY, TransZ</Flags>'
                 '<Translation x="0" y="0" z="0"/><Rotation x="0" y="0" z="0" w="1"/><Scale x="1" y="1" z="1"/><TransformUnk x="0" y="4" z="-3" w="0"/></Item>')
        s = s.replace(os_, neuf)
    open(f'{tmp}/{n}.ydr.xml', 'w').write(s.replace(m, n))


for a in armes:
    modele(a)
# quatre conversions en parallèle ; le nom complet évite les préfixes communs
def convertit(noms):
    r = subprocess.run(['dotnet', conv, tmp, RES + '/stream', *noms], capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr
lots = [[natif(a) + '.' for a in armes[i::4]] for i in range(4)]
with ThreadPoolExecutor(4) as ex:
    res = list(ex.map(convertit, lots))
print('\n'.join(r[1].strip() for r in res))
assert all(r[0] == 0 for r in res), 'conversion en échec'

# --- metas
os.makedirs(RES + '/meta', exist_ok=True)
lire = lambda a, f: ET.fromstring(open(f'{tpl}/{a["base"]}/{f}.meta', encoding='utf-8-sig').read().strip())


def ecrire(racine, f):
    ET.indent(racine, ' ')
    open(f'{RES}/meta/{f}.meta', 'w', encoding='utf-8').write('<?xml version="1.0" encoding="UTF-8"?>\n\n' + ET.tostring(racine, encoding='unicode') + '\n')


def pose(e, **v):
    for k, x in v.items():
        n = e.find(k)
        assert n is not None, k
        t = n.tag
        n.clear()
        n.tag = t
        if isinstance(x, (int, float)):
            n.set('value', str(x))
        elif x.startswith('@'):
            n.set('ref', x[1:])
        else:
            n.text = x


blob = ET.Element('CWeaponInfoBlob')
slots = ET.SubElement(ET.SubElement(ET.SubElement(blob, 'SlotNavigateOrder'), 'Item'), 'WeaponSlots')
infos = ET.SubElement(ET.SubElement(ET.SubElement(blob, 'Infos'), 'Item'), 'Infos')
ET.SubElement(blob, 'Name').text = 'ROCAMBOLE'
arche = ET.Element('CWeaponModelInfo__InitDataList')
init = ET.SubElement(arche, 'InitDatas')
anims, jeux = ET.Element('CWeaponAnimationsSets'), {}
ens = ET.SubElement(anims, 'WeaponAnimationsSets')
OTER = {'CreateVisibleOrdnance', 'Rpg', 'DelayedFiringAfterAutoSwap', 'PlayOutOfAmmoAnim'}
for a in armes:
    base, nom = a['base'], a['arme']
    it = ET.SubElement(slots, 'Item')
    ET.SubElement(it, 'OrderNumber', value=str(1000 + int(a['id'])))
    ET.SubElement(it, 'Entry').text = 'SLOT_' + nom[7:]
    w = next(x for x in lire(a, 'weapons').iter('Item') if x.get('type') == 'CWeaponInfo')
    pose(w, Name=nom, Model=natif(a), Slot='SLOT_' + nom[7:], HumanNameHash='WT_' + nom[7:], StatName=nom[7:])
    melee = w.find('FireType').text == 'MELEE'
    if not melee:
        # tir, projectile et dégâts viennent du script : l'arme native n'est jamais un lanceur explosif
        pose(w, ClipSize=int(a.get('mun', 1)), DamageType='BULLET', FireType='INSTANT_HIT')
        if base == 'WEAPON_RPG':
            pose(w, AmmoInfo='@AMMO_RIFLE')
        fl = w.find('WeaponFlags')
        fl.text = ' '.join(f for f in fl.text.split() if f not in OTER)
    pts = w.find('AttachPoints')
    if pts is not None:
        t = pts.tag
        pts.clear()
        pts.tag = t         # pas de viseur ni chargeur GTA sur ces armes
    infos.append(w)
    it = ET.SubElement(init, 'Item')
    ET.SubElement(it, 'modelName').text = natif(a)
    ET.SubElement(it, 'txdName').text = natif(a)
    ET.SubElement(it, 'ptfxAssetName').text = 'NULL'
    ET.SubElement(it, 'lodDist', value='200')
    for jeu in lire(a, 'weaponanimations').find('WeaponAnimationsSets'):
        c = jeu.get('key')
        if c not in jeux:
            jeux[c] = ET.SubElement(ens, 'Item', key=c)
            f = jeu.find('Fallback')
            if f is not None:
                jeux[c].append(copy.deepcopy(f))
            ET.SubElement(jeux[c], 'WeaponAnimations')
        for x in jeu.find('WeaponAnimations'):
            if x.get('key') == base:
                x = copy.deepcopy(x)
                x.set('key', nom)
                jeux[c].find('WeaponAnimations').append(x)
ecrire(blob, 'weapons')
ecrire(arche, 'weaponarchetypes')
ecrire(anims, 'weaponanimations')

# --- ox_inventory
IMG = 'nui://rocambole_script/html/items/'
q = lambda t: "'" + t.replace("'", "\\'") + "'"
POIDS = {'WEAPON_PISTOL': 1500, 'WEAPON_MINIGUN': 9000, 'WEAPON_RPG': 7000, 'WEAPON_MUSKET': 4500, 'WEAPON_BAT': 3500, 'WEAPON_KNUCKLE': 1200, 'WEAPON_NIGHTSTICK': 900}
os.makedirs(SCR + '/ox_inventory', exist_ok=True)
L = ["\t\t-- Armes rocambolesques : à coller dans ox_inventory/data/weapons.lua, juste après « Weapons = { »"]
for a in armes:
    L += [f"\t\t[{q(a['arme'])}] = {{", f"\t\t\tlabel = {q(a['nom'])},", f"\t\t\tdescription = {q(a['aide'])},", f"\t\t\tweight = {POIDS[a['base']]},", f"\t\t\tdurability = {a['usure']},"]
    if a.get('munition'):
        L.append(f"\t\t\tammoname = {q(a['munition'])},")
    L += [f"\t\t\tclient = {{ image = {q(IMG + a['arme'] + '.png')} }},", "\t\t},", ""]
open(SCR + '/ox_inventory/armes.lua', 'w').write('\n'.join(L))
L = ["\t\t-- Munitions rocambolesques : à coller dans ox_inventory/data/weapons.lua, juste après « Ammo = { »"]
for n, m in sorted(cat['munitions'].items()):
    L += [f"\t\t[{q(n)}] = {{", f"\t\t\tlabel = {q(m['nom'])},", f"\t\t\tweight = {m['poids']},", f"\t\t\tclient = {{ image = {q(IMG + n + '.png')} }},", "\t\t},", ""]
open(SCR + '/ox_inventory/munitions.lua', 'w').write('\n'.join(L))
print(len(armes), 'armes,', len(cat['munitions']), 'munitions')
