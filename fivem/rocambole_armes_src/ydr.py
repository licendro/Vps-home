"""Export RAGE : textures DDS (BC1/BC5 + mips), YDR.XML ; la conversion binaire passe par CodeWalker.Core."""
import os, struct
import numpy as np
import etcpak
import materiaux as ma


# ---------------------------------------------------------------- DDS
def _mips(a):
    while True:
        yield a
        h, w = a.shape[:2]
        if min(h, w) <= 4:
            return
        a = a.reshape(h // 2, 2, w // 2, 2, 4).mean((1, 3))


def dds(chemin, a, fmt):
    """a : flottants 0..1 (h, w, 4), déjà encodés pour l'affichage."""
    h, w = a.shape[:2]
    data, n = [], 0
    for m in _mips(a):
        q = np.ascontiguousarray((np.clip(m, 0, 1) * 255 + .5).astype(np.uint8))
        hh, ww = q.shape[:2]
        if fmt == 'ATI2':
            data.append(etcpak.compress_bc5(q.tobytes(), ww, hh))
        elif fmt == 'DXT5':
            data.append(etcpak.compress_bc3(q[..., [2, 1, 0, 3]].tobytes(), ww, hh) if BGR else etcpak.compress_bc3(q.tobytes(), ww, hh))
        else:
            data.append(etcpak.compress_bc1((q[..., [2, 1, 0, 3]] if BGR else q).tobytes(), ww, hh))
        n += 1
    bloc = 8 if fmt == 'DXT1' else 16
    hdr = struct.pack('<4s7I44x', b'DDS ', 124, 0x000A1007, h, w, max(1, w // 4) * max(1, h // 4) * bloc, 0, n)
    hdr += struct.pack('<2I4s5I', 32, 4, fmt.encode(), 0, 0, 0, 0, 0) + struct.pack('<5I', 0x401008, 0, 0, 0, 0)
    open(chemin, 'wb').write(hdr + b''.join(data))
    return n


def _teste_bgr():
    a = np.zeros((4, 4, 4), np.uint8)
    a[..., 0] = 255
    a[..., 3] = 255
    b = etcpak.compress_bc1(a.tobytes(), 4, 4)
    return (struct.unpack('<H', b[:2])[0] >> 11) < 16  # le rouge doit occuper les bits de poids fort


BGR = _teste_bgr()


# ---------------------------------------------------------------- maillage
def tag(nom, idx):
    if idx == 0:
        return 0
    h = 0
    for c in nom.upper():
        x = (h << 4) + ord(c)
        y = x & 0xF0000000
        if y:
            x ^= y >> 24
        h = x & ~y & 0xFFFFFFFF
    return h % 0xFE8F + 0x170


def f(v):
    return f'{v:.6g}'


def xyz(n, v, w=None):
    s = f'<{n} x="{f(v[0])}" y="{f(v[1])}" z="{f(v[2])}"'
    return s + (f' w="{f(w)}"' if w is not None else '') + '/>'


def maillage(ob):
    me = ob.data
    me.calc_loop_triangles()
    me.calc_tangents()
    nl, nt = len(me.loops), len(me.loop_triangles)

    def g(col, at, n, d, ty='f'):
        a = np.empty(n * d, ty)
        col.foreach_get(at, a)
        return a.reshape(n, d) if d > 1 else a
    P = g(me.vertices, 'co', len(me.vertices), 3)
    vi = g(me.loops, 'vertex_index', nl, 1, 'i')
    N = g(me.corner_normals, 'vector', nl, 3)
    Tg = g(me.loops, 'tangent', nl, 3)
    bs = g(me.loops, 'bitangent_sign', nl, 1)
    U = g(me.uv_layers.active.uv, 'vector', nl, 2)
    tl = g(me.loop_triangles, 'loops', nt, 3, 'i')
    pi = g(me.loop_triangles, 'polygon_index', nt, 1, 'i')
    mi = g(me.polygons, 'material_index', len(me.polygons), 1, 'i')[pi]
    bi = g(me.attributes['os'].data, 'value', len(me.polygons), 1, 'i')[pi]
    A = np.concatenate([P[vi], N, U * [1, -1] + [0, 1], Tg, bs[:, None]], 1)
    return A, tl, mi, bi


def genre(nom):
    d = ma.MATS[nom]
    if d['alpha'] < 1:
        return 'v_' + nom
    if d['emis'] and d['tex'] != 'lave':
        return f"e_{d['emis']:g}"
    if d['tex'] == 'lave':
        return 'lave'
    return 'std'


def exporte(a, W, lods, tex, sortie):
    nom = a['nom']
    dos = f'{sortie}/xml/{nom}'
    os.makedirs(dos, exist_ok=True)
    # --- textures : couleur, normale (XY), spéculaire (R intensité, G brillance)
    c, o, n = tex['c'], tex['o'], tex['n']
    rough, metal, ao = o[..., 1], o[..., 2], o[..., 0]
    sp = np.ones_like(o)
    sp[..., 0] = np.clip((.18 + .5 * (1 - rough)) * (1 - metal) + metal * (.55 + .45 * (1 - rough)), 0, 1) * (.4 + .6 * ao)
    sp[..., 1] = np.clip((1 - rough) ** 1.4, .02, 1)
    sp[..., 2] = metal
    T = []

    def ajoute(suf, img, fmt, usage):
        fn = f'{nom}{suf}'
        m = dds(f'{dos}/{fn}.dds', img, fmt)
        T.append(f'<Item><Name>{fn}</Name><Unk32 value="128"/><Usage>{usage}</Usage><UsageFlags>UNK24</UsageFlags><ExtraFlags value="0"/>'
                 f'<Width value="{img.shape[1]}"/><Height value="{img.shape[0]}"/><MipLevels value="{m}"/><Format>D3DFMT_{fmt}</Format><FileName>{fn}.dds</FileName></Item>')
        return fn
    td, tn, ts = ajoute('_d', c, 'DXT1', 'DIFFUSE'), ajoute('_n', n, 'ATI2', 'NORMAL'), ajoute('_s', sp, 'DXT1', 'SPECULAR')
    # --- shaders
    genres = []
    for m in W.mats:
        if genre(m) not in genres:
            genres.append(genre(m))
    genres.sort(key=lambda q: q[0] == 'v')
    sh = []
    vec = lambda n, *v: f'<Item name="{n}" type="Vector" ' + ' '.join(f'{q}="{f(x)}"' for q, x in zip('xyzw', list(v) + [0] * (4 - len(v)))) + '/>'
    smp = lambda n, t: f'<Item name="{n}" type="Texture"><Name>{t}</Name><Unk32 value="128"/></Item>'
    for q in genres:
        if q[0] in 'el' and q != 'lave':
            sh.append(f'<Item><Name>emissive</Name><FileName>emissive.sps</FileName><RenderBucket value="0"/><Parameters>{smp("DiffuseSampler", td)}'
                      + vec('matMaterialColorScale', 1, 0, 0, 1) + vec('HardAlphaBlend', 1) + vec('useTessellation', 0) + vec('emissiveMultiplier', float(q[2:]) * 1.5)
                      + vec('globalAnimUV1', 0, 1, 0) + vec('globalAnimUV0', 1, 0, 0) + '</Parameters></Item>')
            continue
        d, verre = td, q[0] == 'v'
        if verre:
            mm = ma.MATS[q[2:]]
            im = np.ones((16, 16, 4))
            im[..., :3] = [int(mm['c'][i:i + 2], 16) / 255 for i in (0, 2, 4)]
            im[..., 3] = mm['alpha']
            d = ajoute('_' + q, im, 'DXT5', 'DIFFUSE')
        ps = [smp('DiffuseSampler', d), smp('BumpSampler', tn), smp('SpecSampler', ts)]
        if q == 'lave':
            fn = 'normal_spec_emissive'
        fn = 'normal_spec'
        ps += [vec('HardAlphaBlend', 1), vec('useTessellation', 0), vec('wetnessMultiplier', 1), vec('bumpiness', 1), vec('specMapIntMask', 1, 0, 0),
               vec('specularIntensityMult', .8 if verre else .5), vec('specularFalloffMult', 200 if verre else 96), vec('specularFresnel', .9)]
        if q == 'lave':
            sh.append(f'<Item><Name>emissive</Name><FileName>emissive.sps</FileName><RenderBucket value="0"/><Parameters>{smp("DiffuseSampler", td)}'
                      + vec('matMaterialColorScale', 1, 0, 0, 1) + vec('HardAlphaBlend', 1) + vec('useTessellation', 0) + vec('emissiveMultiplier', 5)
                      + vec('globalAnimUV1', 0, 1, 0) + vec('globalAnimUV0', 1, 0, 0) + '</Parameters></Item>')
        else:
            sh.append(f'<Item><Name>{fn}</Name><FileName>{fn}{"_alpha" if verre else ""}.sps</FileName><RenderBucket value="{1 if verre else 0}"/><Parameters>{"".join(ps)}</Parameters></Item>')
    gm = np.array([genres.index(genre(m)) for m in W.mats])
    # --- squelette (repères absolus -> relatifs au parent)
    B = []
    for i, (bn, pa, pos) in enumerate(W.os):
        rel = pos - W.os[pa][2] if pa is not None else pos
        fr = [j for j in range(i + 1, len(W.os)) if W.os[j][1] == pa and pa is not None]
        B.append(f'<Item><Name>{bn}</Name><Tag value="{tag(bn, i)}"/><Index value="{i}"/><ParentIndex value="{-1 if pa is None else pa}"/><SiblingIndex value="{fr[0] if fr else -1}"/>'
                 f'<Flags>RotX, RotY, RotZ, TransX, TransY, TransZ</Flags>{xyz("Translation", rel)}{xyz("Rotation", (0, 0, 0), 1)}{xyz("Scale", (1, 1, 1))}{xyz("TransformUnk", (0, 4, -3), 0)}</Item>')
    # --- géométrie
    nv = 0
    blocs = []
    lo = hi = None
    for li, ob in enumerate(lods):
        A, tl, mi, bi = maillage(ob)
        if li == 0:
            lo, hi = A[:, :3].min(0), A[:, :3].max(0)
        ge = gm[mi]
        mod = []
        for b in np.unique(bi):
            geos = []
            org = np.array(W.os[b][2])
            for q in np.unique(ge[bi == b]):
                t = tl[(bi == b) & (ge == q)]
                for t in np.array_split(t, max(1, -(-len(t) // 21000))):
                    X = A[t.ravel()].copy()
                    X[:, :3] -= org
                    _, k, inv = np.unique(np.round(X * [1e5] * 1 if False else X * np.array([1e5] * 3 + [500] * 3 + [8192] * 2 + [60] * 3 + [1]), 0), axis=0, return_index=True, return_inverse=True)
                    X = X[k]
                    inv = inv.ravel()
                    assert len(X) < 65536
                    em = genres[q][0] in 'el' or genres[q] == 'lave'
                    if li == 0:
                        nv += len(X)
                    lay = '<Position/><Normal/><Colour0/><TexCoord0/>' + ('' if em else '<Tangent/>')
                    if em:
                        rows = ['%.5f %.5f %.5f %.4f %.4f %.4f 255 255 255 255 %.6f %.6f' % tuple(r[:8]) for r in X]
                    else:
                        rows = ['%.5f %.5f %.5f %.4f %.4f %.4f 255 255 255 255 %.6f %.6f %.4f %.4f %.4f %.0f' % tuple(r) for r in X]
                    mn, mx = X[:, :3].min(0), X[:, :3].max(0)
                    geos.append(f'<Item><ShaderIndex value="{q}"/>{xyz("BoundingBoxMin", mn, mn[0])}{xyz("BoundingBoxMax", mx, mx[0])}'
                                f'<VertexBuffer><Flags value="0"/><Layout type="GTAV1">{lay}</Layout><Data>\n' + '\n'.join(rows)
                                + '\n</Data></VertexBuffer><IndexBuffer><Data>' + ' '.join(map(str, inv)) + '</Data></IndexBuffer></Item>')
            mod.append(f'<Item><RenderMask value="255"/><Flags value="0"/><HasSkin value="0"/><BoneIndex value="{b}"/><Unknown1 value="0"/><Geometries>{"".join(geos)}</Geometries></Item>')
        blocs.append(mod)
    ce = (lo + hi) / 2
    ra = float(np.linalg.norm(hi - lo) / 2)
    L = max(1., ra)
    vol = float(np.prod(hi - lo))
    s2 = (hi - lo) ** 2
    ine = [(s2[1] + s2[2]) / 12, (s2[0] + s2[2]) / 12, (s2[0] + s2[1]) / 12]
    nivs = ''.join(f'<DrawableModels{n}>{"".join(m)}</DrawableModels{n}>' for n, m in zip(('High', 'Medium', 'Low'), blocs))
    x = f'''<?xml version="1.0" encoding="UTF-8"?>
<Drawable><Name>{nom}</Name>{xyz("BoundingSphereCenter", ce)}<BoundingSphereRadius value="{f(ra)}"/>{xyz("BoundingBoxMin", lo)}{xyz("BoundingBoxMax", hi)}
<LodDistHigh value="{f(12 * L)}"/><LodDistMed value="{f(35 * L)}"/><LodDistLow value="{f(200 * L)}"/><LodDistVlow value="9998"/>
<FlagsHigh value="{len(blocs[0])}"/><FlagsMed value="{len(blocs[1])}"/><FlagsLow value="{len(blocs[2])}"/><FlagsVlow value="0"/>
<ShaderGroup><Unknown30 value="0"/><TextureDictionary>{"".join(T)}</TextureDictionary><Shaders>{"".join(sh)}</Shaders></ShaderGroup>
<Skeleton><Unknown1C value="16777216"/><Unknown50 value="567032952"/><Unknown54 value="2134582703"/><Unknown58 value="2503907467"/><Bones>{"".join(B)}</Bones></Skeleton>
{nivs}
<Bounds type="Box">{xyz("BoxMin", lo)}{xyz("BoxMax", hi)}{xyz("BoxCenter", ce)}{xyz("SphereCenter", ce)}<SphereRadius value="{f(ra)}"/><Margin value="{f(min(.04, float((hi - lo).min()) * .3))}"/><Volume value="{f(vol)}"/>{xyz("Inertia", ine)}
<MaterialIndex value="{a.get('surface', 55)}"/><MaterialColourIndex value="0"/><ProceduralID value="0"/><RoomID value="0"/><PedDensity value="0"/><UnkFlags value="0"/><PolyFlags value="0"/><UnkType value="1"/></Bounds>
<Lights/></Drawable>'''
    open(f'{sortie}/xml/{nom}.ydr.xml', 'w').write(x)
    return dict(nom=nom, num=a['num'], titre=a['titre'], lo=lo.tolist(), hi=hi.tolist(), centre=ce.tolist(), rayon=ra, sommets=nv, os=[b[0] for b in W.os], lod=200 * L)
