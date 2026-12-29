"""Modèles Blender → XML CodeWalker (ydr, ytd, ytyp). export.py <dossier art> <dossier de sortie>
   Les XML se convertissent ensuite avec outil_gta (CodeWalker.Core)."""
import sys, os, io, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np, modeles as M
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image
v3 = lambda t, v, w='': f'<{t} x="{v[0]:.6g}" y="{v[1]:.6g}" z="{v[2]:.6g}"{w} />'

# ---------------------------------------------------------------- textures
tex, out, TXD = [], None, None
def ecrire(nom, im):
    """DDS DXT1 avec toutes ses réductions"""
    im = im.convert('RGB'); w, h = im.size; data, n, tete = b'', 0, None
    while True:
        b = io.BytesIO(); (im if n == 0 else im.resize((max(1, w >> n), max(1, h >> n)), Image.LANCZOS)).save(b, 'DDS', pixel_format='DXT1'); b = b.getvalue()
        if tete is None: tete = bytearray(b[:128])
        data += b[128:]; n += 1
        if min(w >> n, h >> n) < 4: break
    tete[8:12] = (int.from_bytes(tete[8:12], 'little') | 0x20000).to_bytes(4, 'little'); tete[28:32] = n.to_bytes(4, 'little'); tete[108:112] = (0x401008).to_bytes(4, 'little')
    open(f'{out}/{TXD}/{nom}.dds', 'wb').write(bytes(tete) + data); tex.append((nom, w, h, n, 'DXT1'))
def copier(nom, f):
    """texture déjà au format du jeu : recopiée telle quelle, transparence comprise"""
    b = open(f, 'rb').read(); q = b[84:88].decode('latin1')
    if q == '\0' * 4: assert int.from_bytes(b[88:92], 'little') == 32, nom; q = 'A8R8G8B8'
    assert q in ('DXT1', 'DXT5', 'ATI2', 'A8R8G8B8'), (nom, q)
    open(f'{out}/{TXD}/{nom}.dds', 'wb').write(b); tex.append((nom, int.from_bytes(b[16:20], 'little'), int.from_bytes(b[12:16], 'little'), max(1, int.from_bytes(b[28:32], 'little')), q))
def transparente(nom, c, alpha):
    """verre uni : DXT5 16 × 16, une seule couleur et une seule opacité"""
    q = (int(c[0]) >> 3) << 11 | (int(c[1]) >> 2) << 5 | int(c[2]) >> 3
    im = io.BytesIO(); Image.new('RGBA', (16, 16)).save(im, 'DDS', pixel_format='DXT5')
    bloc = bytes([alpha, alpha, 0, 0, 0, 0, 0, 0]) + q.to_bytes(2, 'little') * 2 + bytes(4)
    open(f'{out}/{TXD}/{nom}.dds', 'wb').write(im.getvalue()[:128] + bloc * 16); tex.append((nom, 16, 16, 1, 'DXT5'))
srgb = lambda c: 12.92 * c if c <= .0031308 else 1.055 * c ** (1 / 2.4) - .055
def textures(utiles, images, tailles):
    """images : nom → fichier ; un fichier « nom_n » ou « nom_s » à côté sert de relief et de brillance"""
    rng = np.random.default_rng(3); grain = rng.normal(0, 1, (128, 128)); trait = np.repeat(rng.normal(0, 1, (128, 1)), 128, 1)
    for n in sorted(utiles):
        if n in images:
            for q in (n, n + '_n', n + '_s'):
                if q in images and images[q].endswith('.dds'): copier(q, images[q])
                elif q in images and (q == n or not n.startswith('orl_')): im = Image.open(images[q]).convert('RGB'); ecrire(q, im.resize(tailles(q, im.size), Image.LANCZOS))
        else:
            c, me, r, e = M.MATS[n]; a = np.array([srgb(x) for x in c]) * 255 * np.ones((128, 128, 3))
            a += (trait * 7 + grain * 2 if me else grain * (0 if e else 1.6))[..., None]
            if n in VITRES: transparente('orl_m_' + n, a[0, 0], 40)
            else: ecrire('orl_m_' + n, Image.fromarray(a.clip(0, 255).astype('uint8')))
    for n, s in (('lisse', 120), ('metal', 215), ('mat', 28)): ecrire('orl_s_' + n, Image.new('RGB', (16, 16), (s, s, s)))
    ecrire('orl_n', Image.new('RGB', (16, 16), (128, 128, 255)))
    open(f'{out}/{TXD}.ytd.xml', 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<TextureDictionary>' + ''.join(
        f'<Item><Name>{n}</Name><Unk32 value="0" /><Usage>UNKNOWN</Usage><UsageFlags>0</UsageFlags><ExtraFlags value="0" /><Width value="{w}" /><Height value="{h}" /><MipLevels value="{k}" /><Format>D3DFMT_{q}</Format><FileName>{n}.dds</FileName></Item>' for n, w, h, k, q in tex) + '</TextureDictionary>')

# ---------------------------------------------------------------- matériaux : mêmes shaders que le mapping jx_mcca (normal_spec, emissive)
def verre(m):
    """paramètres recopiés du verre de jx_mcca"""
    return open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'verre.xml')).read().replace('@@', m)
LUMINEUX, NOMS = {'mcca_led_blanc', 'mcca_led_froid', 'mcca_led_rouge'}, set()
VITRES = {'cristal', 'mcca_vitre', 'mcca_garde_verre', 'mcca_vitre_fumee'}
def shader(m):
    e = m.startswith('orl_ecran') or m in LUMINEUX or m in M.MATS and M.MATS[m][3] > 0
    T = lambda s, n: f'<Item name="{s}" type="Texture"><Name>{n}</Name></Item>'
    V = lambda n, x, y=0, z=0, w=0: f'<Item name="{n}" type="Vector" x="{x}" y="{y}" z="{z}" w="{w}" />'
    d = 'orl_m_' + m if m in M.MATS else m
    if e:
        return ('<Item><Name>hash_8F245469</Name><FileName>hash_9D183303</FileName><RenderBucket value="0" /><Parameters>' + T('DiffuseSampler', d) + V('matMaterialColorScale', 1, 0, 0, 1) + V('HardAlphaBlend', 1) + V('useTessellation', 0)
            + V('emissiveMultiplier', M.MATS[m][3] * .7 if m in M.MATS else 1) + V('globalAnimUV1', 0, 1) + V('globalAnimUV0', 1) + '</Parameters></Item>')
    if m in VITRES: return verre('orl_m_' + m if m in M.MATS else m)
    me, r = (M.MATS[m][1], M.MATS[m][2]) if m in M.MATS else (0, .4)
    return ('<Item><Name>hash_38DD00DF</Name><FileName>hash_14A780FD</FileName><RenderBucket value="0" /><Parameters>' + T('DiffuseSampler', d) + T('BumpSampler', m + '_n' if m + '_n' in NOMS else 'orl_n') + T('SpecSampler', m + '_s' if m + '_s' in NOMS else 'orl_s_metal' if me else 'orl_s_mat' if r > .7 else 'orl_s_lisse')
            + V('HardAlphaBlend', 1) + V('useTessellation', 0) + V('wetnessMultiplier', 1) + V('bumpiness', .1) + V('specMapIntMask', 1) + V('specularIntensityMult', .8 if me else .35) + V('specularFalloffMult', 70 if me else 30) + V('specularFresnel', .75) + '</Parameters></Item>')

# ---------------------------------------------------------------- ombrage doux des creux, par sommet
DIRS = [Vector((math.sqrt(1 - z * z) * math.cos(i * 2.39996), math.sqrt(1 - z * z) * math.sin(i * 2.39996), z)) for i in range(40) for z in [(i + .5) / 40]]
def ombre(bvh, p, n, memo):
    k = (round(p.x, 3), round(p.y, 3), round(p.z, 3), round(n.x, 1), round(n.y, 1), round(n.z, 1))
    if k not in memo:
        q = n.to_track_quat('Z', 'Y'); o = p + n * .004
        t = sum(1 - min(1, h[3] / .5) if (h := bvh.ray_cast(o, q @ d, .5))[0] else 0 for d in DIRS) / len(DIRS)
        memo[k] = int(255 * max(.35, 1 - .8 * t))
    return memo[k]

FLAGS2 = 'MAP_WEAPON, MAP_DYNAMIC, MAP_ANIMAL, MAP_COVER, MAP_VEHICLE, VEHICLE_NOT_BVH, VEHICLE_BVH, PED, RAGDOLL, ANIMAL, ANIMAL_RAGDOLL, OBJECT, PLANT, PROJECTILE, EXPLOSION, FORKLIFT_FORKS, TEST_WEAPON, TEST_CAMERA, TEST_AI, TEST_SCRIPT, TEST_VEHICLE_WHEEL, GLASS'
def boite(t, a, b, marge, enfants='', mat=0, item=''):
    a, b = Vector(a), Vector(b); c = (a + b) / 2; d = b - a
    x = f'<{t} type="{"Box" if item else "Composite"}">' + v3('BoxMin', a) + v3('BoxMax', b) + v3('BoxCenter', c) + v3('SphereCenter', c) + f'<SphereRadius value="{d.length / 2:.6g}" /><Margin value="{marge}" /><Volume value="{d.x * d.y * d.z:.6g}" /><Inertia x="1" y="1" z="1" /><MaterialIndex value="{mat}" />'
    x += ''.join(f'<{k} value="0" />' for k in ('MaterialColourIndex', 'ProceduralID', 'RoomID', 'PedDensity', 'UnkFlags', 'PolyFlags', 'UnkType'))
    return x + (f'<CompositeTransform>1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1</CompositeTransform><CompositeFlags1>OBJECT</CompositeFlags1><CompositeFlags2>{FLAGS2}</CompositeFlags2>' if item else f'<Children>{enfants}</Children>') + f'</{t}>'

def exporter(mod, boites, images, dossier, txd, ytyp, tailles, lods=0):
    global out, TXD
    out, TXD = dossier, txd; tex.clear(); NOMS.clear(); NOMS.update(images)
    os.makedirs(f'{out}/{TXD}', exist_ok=True)
    textures({m.name for o in mod.values() for m in o.data.materials}, images, tailles)
    arch = []
    for nom, o in mod.items():
        me = o.data;
        t = o.modifiers.new('tri', 'TRIANGULATE'); t.keep_custom_normals = True; bpy.context.scene.collection.objects.link(o)
        me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        me.calc_loop_triangles(); me.calc_tangents(uvmap='uv'); uv = me.uv_layers['uv'].data; cn = me.corner_normals
        bvh, memo = BVHTree.FromPolygons([v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons]), {}
        co = np.array([v.co[:] for v in me.vertices]); mn, mx = co.min(0), co.max(0)
        if mx[2] - mn[2] < .002: mx[2] += .002
        geo = ''
        for i, mat in enumerate(me.materials):
            som, idx, vus, li = [], [], {}, []
            for t in me.loop_triangles:
                if t.material_index != i or t.area < 1e-10: continue
                for l in t.loops:
                    p, n, u, tg = me.vertices[me.loops[l].vertex_index].co, cn[l].vector, uv[l].uv, me.loops[l]
                    k = (tuple(round(x, 5) for x in p), tuple(round(x, 3) for x in n), tuple(round(x, 4) for x in u))
                    if k not in vus:
                        vus[k] = len(som); g = ombre(bvh, p, n, memo); T = tg.tangent
                        som.append(f'{p.x:.5g} {p.y:.5g} {p.z:.5g}   {n.x:.4g} {n.y:.4g} {n.z:.4g}   {g} {g} 255 255   {u.x:.5g} {1 - u.y:.5g}   {T.x:.4g} {T.y:.4g} {T.z:.4g} {-tg.bitangent_sign:.0f}'); li.append(p)
                    idx.append(vus[k])
            assert 0 < len(som) < 65535, (nom, mat.name, len(som))
            a, b = np.min(li, 0), np.max(li, 0)
            geo += f'<Item><ShaderIndex value="{i}" />' + v3('BoundingBoxMin', a, ' w="0"') + v3('BoundingBoxMax', b, ' w="0"') + '<VertexBuffer><Flags value="0" /><Layout type="GTAV1"><Position /><Normal /><Colour0 /><TexCoord0 /><Tangent /></Layout><Data>\n' + '\n'.join(som) + '\n</Data></VertexBuffer><IndexBuffer><Data>' + ' '.join(map(str, idx)) + '</Data></IndexBuffer></Item>'
        c, r = (mn + mx) / 2, float(np.linalg.norm(mx - mn) / 2); bs = boites.get(nom)
        x = f'<?xml version="1.0" encoding="UTF-8"?>\n<Drawable><Name>{nom}</Name>' + v3('BoundingSphereCenter', c) + f'<BoundingSphereRadius value="{r:.6g}" />' + v3('BoundingBoxMin', mn) + v3('BoundingBoxMax', mx)
        x += ''.join(f'<LodDist{k} value="9998" />' for k in ('High', 'Med', 'Low', 'Vlow')) + f'<FlagsHigh value="{len(me.materials)}" /><FlagsMed value="0" /><FlagsLow value="0" /><FlagsVlow value="0" /><ShaderGroup><Shaders>' + ''.join(shader(m.name) for m in me.materials) + '</Shaders></ShaderGroup>'
        x += f'<DrawableModelsHigh><Item><RenderMask value="255" /><Flags value="0" /><HasSkin value="0" /><BoneIndex value="0" /><Unknown1 value="0" /><Geometries>{geo}</Geometries></Item></DrawableModelsHigh>'
        if bs: x += boite('Bounds', np.min([b[0] for b in bs], 0), np.max([b[1] for b in bs], 0), .04, ''.join(boite('Item', a, b, .005, mat=55, item='x') for a, b in bs))
        open(f'{out}/{nom}.ydr.xml', 'w').write(x + '<Lights /></Drawable>')
        lod = lods or (90 if bs else 45)
        arch.append(f'<Item type="CBaseArchetypeDef"><lodDist value="{lod}" /><flags value="32" /><specialAttribute value="0" />' + v3('bbMin', mn) + v3('bbMax', mx) + v3('bsCentre', c) + f'<bsRadius value="{r:.6g}" /><hdTextureDist value="20" /><name>{nom}</name><textureDictionary>{TXD}</textureDictionary><clipDictionary /><drawableDictionary /><physicsDictionary>{nom if bs else ""}</physicsDictionary><assetType>ASSET_TYPE_DRAWABLE</assetType><assetName>{nom}</assetName><extensions /></Item>')
    tete = '<?xml version="1.0" encoding="UTF-8"?>\n<CMapTypes><extensions /><archetypes>' + ''.join(arch) + '</archetypes><name>' + ytyp + '</name><dependencies /><compositeEntityTypes /></CMapTypes>'
    open(f'{out}/{ytyp}.ytyp.xml', 'w').write(tete); print(len(arch), 'modèles', len(tex), 'textures')
    return arch

if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    m = M.tout(sys.argv[1])
    exporter(m, M.BOITES, M.IMAGES, sys.argv[2], 'orion_loterie_txd', 'orion_loterie', lambda n, t: (1024, 512) if 'ecran' in n else (512, 256) if '_t_' in n else (1024, 1024))
