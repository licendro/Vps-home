"""Écriture du fragment GTA V (.yft au format XML CodeWalker) de la Sentinelle.

Squelette, ombrages, LOD, articulations, physique (enveloppes convexes calculées ici, disques de roue),
groupes et enfants : tout est dérivé de notre propre géométrie (model.py).
"""
import json, math, os
import numpy as np
import model as M

HERE = os.path.dirname(os.path.abspath(__file__))

# ============================================================================ enveloppe convexe
def hull(points):
    """Enveloppe convexe (Qhull via SciPy), triangles orientés vers l'extérieur, sommets compactés."""
    from scipy.spatial import ConvexHull
    P = np.unique(np.round(np.asarray(points, float), 4), axis=0)
    h = ConvexHull(P, qhull_options='Qt')
    T = h.simplices.copy()
    c = P[h.vertices].mean(0)
    a, b, cc = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
    flip = np.einsum('ij,ij->i', np.cross(b - a, cc - a), a - c) < 0
    T[flip] = T[flip][:, ::-1]
    used = np.unique(T)
    remap = np.full(len(P), -1); remap[used] = np.arange(len(used))
    return P[used], remap[T]


def mesh_props(V, T):
    """Volume, centroïde et inertie par unité de masse (approx. boîte englobante pondérée)."""
    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]
    vol6 = np.einsum('ij,ij->i', a, np.cross(b, c))
    vol = vol6.sum() / 6
    cen = ((a + b + c) * vol6[:, None]).sum(0) / (4 * vol6.sum()) if abs(vol) > 1e-9 else V.mean(0)
    s = V.max(0) - V.min(0)
    I = np.array([s[1] ** 2 + s[2] ** 2, s[0] ** 2 + s[2] ** 2, s[0] ** 2 + s[1] ** 2]) / 12 * 0.85
    return abs(vol), cen, I


# ============================================================================ formatage
def f(v):
    v = float(v)
    if abs(v) < 1e-9: return '0'
    s = f'{v:.7g}'
    return s


def v3(tag, v): return f'<{tag} x="{f(v[0])}" y="{f(v[1])}" z="{f(v[2])}" />'
def v4(tag, v): return f'<{tag} x="{f(v[0])}" y="{f(v[1])}" z="{f(v[2])}" w="{f(v[3])}" />'
def val(tag, v): return f'<{tag} value="{f(v) if isinstance(v, float) else v}" />'


# ============================================================================ ombrages
PARAMS = json.load(open(os.path.join(HERE, 'shader_params.json')))
SH_ORDER = ['vehicle_paint3', 'vehicle_mesh', 'vehicle_vehglass', 'vehicle_vehglass_inner',
            'vehicle_lightsemissive', 'vehicle_licenseplate']


def shader_xml(name, model):
    p = PARAMS[name]
    tex = {
        'vehicle_paint3': {'DiffuseSampler': 'vehicle_generic_smallspecmap', 'DiffuseSampler2': f'{model}_sign_1',
                           'DirtSampler': 'vehicle_genericmud_car', 'SpecSampler': 'vehicle_generic_smallspecmap'},
        'vehicle_mesh': {'DiffuseSampler': f'{model}_detail', 'DirtSampler': 'vehicle_genericmud_car',
                         'BumpSampler': f'{model}_flat_n', 'SpecSampler': 'vehicle_generic_smallspecmap'},
        'vehicle_vehglass': {'DiffuseSampler': 'vehicle_generic_glasswindows2', 'DirtSampler': 'vehicle_generic_glassdirt',
                             'SpecSampler': 'vehicle_generic_smallspecmap'},
        'vehicle_vehglass_inner': {'DiffuseSampler': 'vehicle_generic_glasswindows2', 'DirtSampler': 'vehicle_generic_glassdirt',
                                   'SpecSampler': 'vehicle_generic_smallspecmap'},
        'vehicle_lightsemissive': {'DiffuseSampler': f'{model}_lights', 'DirtSampler': 'vehicle_generic_glassdirt',
                                   'SpecSampler': 'vehicle_generic_smallspecmap'},
        'vehicle_licenseplate': {},
    }[name]
    out = [f'    <Item>', f'     <Name>{name}</Name>', f'     <FileName>{name}.sps</FileName>',
           f'     <RenderBucket value="{p["bucket"]}" />', '     <Parameters>']
    for pn, pt, pv in p['params']:
        if pt == 'Texture':
            t = tex.get(pn, pv)
            out.append(f'      <Item name="{pn}" type="Texture" />' if not t else
                       f'      <Item name="{pn}" type="Texture">\n       <Name>{t}</Name>\n      </Item>')
        elif pt == 'Vector':
            if pn == 'bumpiness' and name == 'vehicle_mesh': pv = [0.2, 0, 0, 0]
            out.append(f'      <Item name="{pn}" type="Vector" x="{f(pv[0])}" y="{f(pv[1])}" z="{f(pv[2])}" w="{f(pv[3])}" />')
        else:
            out.append(f'      <Item name="{pn}" type="Array">')
            out += [f'       <Value x="{f(a[0])}" y="{f(a[1])}" z="{f(a[2])}" w="{f(a[3])}" />' for a in pv]
            out.append('      </Item>')
    out += ['     </Parameters>', '    </Item>']
    return '\n'.join(out)


LAYOUT = {
    'vehicle_paint3': ['Position', 'BlendWeights', 'BlendIndices', 'Normal', 'Colour0', 'TexCoord0', 'TexCoord1'],
    'vehicle_mesh': ['Position', 'BlendWeights', 'BlendIndices', 'Normal', 'Colour0', 'TexCoord0', 'TexCoord1', 'Tangent'],
    'vehicle_vehglass': ['Position', 'BlendWeights', 'BlendIndices', 'Normal', 'Colour0', 'TexCoord0', 'TexCoord1', 'TexCoord2'],
    'vehicle_vehglass_inner': ['Position', 'BlendWeights', 'BlendIndices', 'Normal', 'Colour0', 'TexCoord0', 'TexCoord1'],
    'vehicle_lightsemissive': ['Position', 'BlendWeights', 'BlendIndices', 'Normal', 'Colour0', 'TexCoord0', 'TexCoord1'],
    'vehicle_licenseplate': ['Position', 'BlendWeights', 'BlendIndices', 'Normal', 'Colour0', 'TexCoord0', 'TexCoord1', 'Tangent'],
}
LIGHT_ID = {'headlight_l': 1, 'headlight_r': 2, 'taillight_l': 3, 'taillight_r': 4, 'indicator_lf': 5, 'indicator_rf': 6,
            'indicator_lr': 7, 'indicator_rr': 8, 'brakelight_l': 9, 'brakelight_r': 10, 'brakelight_m': 11,
            'reversinglight_l': 12, 'reversinglight_r': 13}


def colour_for(shader, bone):
    if shader == 'vehicle_lightsemissive':
        if bone.startswith('siren'): return (255, 20, 0, 0)
        return (255, 255, 0, LIGHT_ID.get(bone, 0))
    if shader in ('vehicle_vehglass', 'vehicle_vehglass_inner'): return (250, 12, 255, 0)
    if shader == 'vehicle_licenseplate': return (255, 255, 0, 255)
    return (255, 255, 255, 255)


def tangents(N):
    t = np.cross(N, [0, 0, 1.0])
    bad = np.linalg.norm(t, axis=1) < 0.2
    t[bad] = np.cross(N[bad], [0, 1.0, 0])
    t /= np.linalg.norm(t, axis=1, keepdims=True)
    return np.hstack([t, np.ones((len(t), 1))])


def geometry_xml(shader, sidx, P, N, U0, U1, B, T, skinned=True):
    lay = LAYOUT[shader] if skinned else ['Position', 'Normal', 'Colour0', 'TexCoord0', 'TexCoord1', 'Tangent']
    Tg = tangents(N)
    lines = []
    for i in range(len(P)):
        parts = []
        for e in lay:
            if e == 'Position': parts.append(f'{f(P[i,0])} {f(P[i,1])} {f(P[i,2])}')
            elif e == 'BlendWeights': parts.append('0 0 255 0')
            elif e == 'BlendIndices': parts.append(f'0 0 {B[i][0]} 0')
            elif e == 'Normal': parts.append(f'{f(N[i,0])} {f(N[i,1])} {f(N[i,2])}')
            elif e == 'Colour0': parts.append(' '.join(str(int(c)) for c in B[i][1]))
            elif e == 'TexCoord0': parts.append(f'{f(U0[i,0])} {f(U0[i,1])}')
            elif e == 'TexCoord1': parts.append(f'{f(U1[i,0])} {f(U1[i,1])}')
            elif e == 'TexCoord2': parts.append(f'{f(U0[i,0])} {f(U0[i,1])}')
            elif e == 'Tangent': parts.append(f'{f(Tg[i,0])} {f(Tg[i,1])} {f(Tg[i,2])} 1')
        lines.append('   '.join(parts))
    idx = T.ravel()
    ib = '\n'.join(' '.join(str(int(x)) for x in idx[k:k + 24]) for k in range(0, len(idx), 24))
    mn, mx = P.min(0), P.max(0)
    return '\n'.join([
        '         <Item>', f'          <ShaderIndex value="{sidx}" />',
        f'          <BoundingBoxMin x="{f(mn[0])}" y="{f(mn[1])}" z="{f(mn[2])}" w="{f(mn[0])}" />',
        f'          <BoundingBoxMax x="{f(mx[0])}" y="{f(mx[1])}" z="{f(mx[2])}" w="{f(mx[0])}" />',
        '          <VertexBuffer>', '           <Flags value="0" />', f'           <Layout type="GTAV1">',
        *[f'            <{e} />' for e in lay], '           </Layout>', '           <Data>',
        *[f'            {l}' for l in lines], '           </Data>', '          </VertexBuffer>',
        '          <IndexBuffer>', '           <Data>', ib, '           </Data>', '          </IndexBuffer>', '         </Item>'])


def model_xml(geoms, nbones, skinned=True):
    return '\n'.join(['       <Item>', '        <RenderMask value="255" />',
                      f'        <Flags value="{1 if skinned else 0}" />', f'        <HasSkin value="{1 if skinned else 0}" />',
                      '        <BoneIndex value="0" />', f'        <Unknown1 value="{nbones if skinned else 0}" />',
                      '        <Geometries>', *geoms, '        </Geometries>', '       </Item>'])


def lod_geoms(sk, parts):
    """Regroupe toutes les pièces par ombrage ; découpe à 60 000 sommets."""
    out = []
    for sidx, shader in enumerate(SH_ORDER):
        chunks = []
        for (sh, mat, bone), mesh in parts.items():
            if sh != shader: continue
            m = mesh.merged()
            if m is None: continue
            chunks.append((m, sk.idx[bone], colour_for(sh, bone)))
        acc, nv = [], 0
        def flush(acc):
            if not acc: return
            P = np.vstack([c[0][0] for c in acc]); N = np.vstack([c[0][1] for c in acc])
            U0 = np.vstack([c[0][2] for c in acc]); U1 = np.vstack([c[0][3] for c in acc])
            B, T, o = [], [], 0
            for (Pm, Nm, U0m, U1m, Tm), bi, col in acc:
                B += [(bi, col)] * len(Pm); T.append(Tm + o); o += len(Pm)
            out.append(geometry_xml(shader, sidx, P, N, U0, U1, B, np.vstack(T)))
        for ch in chunks:
            if nv + len(ch[0][0]) > 60000:
                flush(acc); acc, nv = [], 0
            acc.append(ch); nv += len(ch[0][0])
        flush(acc)
    return out


# ============================================================================ squelette
def skeleton_xml(sk):
    nb = len(sk.bones)
    sib = [-1] * nb
    last = {}
    for i, b in enumerate(sk.bones):
        p = b['parent']
        if p in last: sib[last[p]] = i
        last[p] = i
    out = ['  <Skeleton>', '   <Unknown1C value="16777216" />', '   <Unknown50 value="0" />',
           '   <Unknown54 value="0" />', '   <Unknown58 value="0" />', '   <Bones>']
    for i, b in enumerate(sk.bones):
        t = sk.local(i); r = b['rot']
        out += ['    <Item>', f'     <Name>{b["name"]}</Name>', f'     <Tag value="{M.bone_tag(b["name"])}" />',
                f'     <Index value="{i}" />', f'     <ParentIndex value="{b["parent"]}" />',
                f'     <SiblingIndex value="{sib[i]}" />', f'     <Flags>{b["flags"]}</Flags>',
                '     ' + v3('Translation', t), '     ' + v4('Rotation', r), '     <Scale x="1" y="1" z="1" />',
                '     <TransformUnk x="0" y="4" z="-3" w="0" />', '    </Item>']
    out += ['   </Bones>', '  </Skeleton>']
    return '\n'.join(out)


JOINTS = {'door_dside_f': ('z', -1.10, 0), 'door_dside_r': ('z', -1.10, 0), 'door_pside_f': ('z', 0, 1.10),
          'door_pside_r': ('z', 0, 1.10), 'bonnet': ('x', 0, 0.95), 'boot': ('x', -1.15, 0)}


def joints_xml():
    out = ['  <Joints>', '   <RotationLimits>']
    for name, (ax, lo, hi) in JOINTS.items():
        mn = {'x': 0, 'y': 0, 'z': 0}; mx = dict(mn); mn[ax] = lo; mx[ax] = hi
        out += ['    <Item>', f'     <BoneId value="{M.bone_tag(name)}" />', '     <UnknownA value="0" />',
                f'     <Min x="{f(mn["x"])}" y="{f(mn["y"])}" z="{f(mn["z"])}" />',
                f'     <Max x="{f(mx["x"])}" y="{f(mx["y"])}" z="{f(mx["z"])}" />', '    </Item>']
    out += ['   </RotationLimits>', '  </Joints>']
    return '\n'.join(out)


# ============================================================================ physique
def bound_common(mn, mx, cen, rad, margin, vol, inertia, tr=(0, 0, 0)):
    return [v3('BoxMin', mn), v3('BoxMax', mx), v3('BoxCenter', (np.array(mn) + mx) / 2), v3('SphereCenter', cen),
            val('SphereRadius', float(rad)), val('Margin', float(margin)), val('Volume', float(vol)), v3('Inertia', inertia),
            '<MaterialIndex value="0" />', '<MaterialColourIndex value="0" />', '<ProceduralID value="0" />',
            '<RoomID value="0" />', '<PedDensity value="0" />', '<UnkFlags value="0" />', '<PolyFlags value="0" />',
            '<UnkType value="2" />',
            f'<CompositeTransform>\n1 0 0 0\n0 1 0 0\n0 0 1 0\n{f(tr[0])} {f(tr[1])} {f(tr[2])} 1\n</CompositeTransform>']


MAT_FLAGS = {116: 'NONE', 142: 'FLAG_SEE_THROUGH, FLAG_SHOOT_THROUGH'}


def geom_bound(hulls, margin=0.04):
    """hulls : [(V, T, matType)] -> (xml, volume, centroïde, inertie)."""
    V = np.vstack([h[0] for h in hulls])
    mn, mx = V.min(0), V.max(0); gc = (mn + mx) / 2
    hulls = [(h[0], h[1], np.full(len(h[1]), h[2]) if np.isscalar(h[2]) else np.asarray(h[2])) for h in hulls]
    mats = sorted({int(m) for h in hulls for m in h[2]})
    vol = 0; cen = np.zeros(3)
    for h in hulls:
        v, c, _ = mesh_props(h[0], h[1]); vol += v; cen += c * v
    cen = cen / max(vol, 1e-9)
    s = mx - mn
    inertia = np.array([s[1] ** 2 + s[2] ** 2, s[0] ** 2 + s[2] ** 2, s[0] ** 2 + s[1] ** 2]) / 12 * 0.85
    rad = np.linalg.norm(V - cen, axis=1).max()
    out = ['<Item type="Geometry">', *bound_common(mn, mx, cen, rad, margin, vol, inertia), v3('GeometryCenter', gc),
           '<UnkFloat1 value="0" />', '<UnkFloat2 value="0.02" />', '<Materials>']
    for m in mats:
        out += ['<Item>', f'<Type value="{m}" />', '<ProceduralID value="0" />', '<RoomID value="0" />',
                '<PedDensity value="0" />', f'<Flags>{MAT_FLAGS[m]}</Flags>', '<MaterialColourIndex value="0" />',
                '<Unk value="0" />', '</Item>']
    out.append('</Materials>')
    verts, polys, off = [], [], 0
    for Vh, Th, m in hulls:
        verts += [f'{f(p[0])}, {f(p[1])}, {f(p[2])}' for p in (Vh - gc)]
        polys += [f'<Triangle m="{mats.index(int(mm))}" v1="{t[0] + off}" v2="{t[1] + off}" v3="{t[2] + off}" f1="0" f2="0" f3="0" />'
                  for t, mm in zip(Th, m)]
        off += len(Vh)
    out += ['<Vertices>', *verts, '</Vertices>', '<Polygons>', *polys, '</Polygons>', '</Item>']
    return '\n'.join(out), vol, cen, inertia


def box_bound(mn, mx):
    mn, mx = np.array(mn, float), np.array(mx, float); s = mx - mn
    inertia = np.array([s[1] ** 2 + s[2] ** 2, s[0] ** 2 + s[2] ** 2, s[0] ** 2 + s[1] ** 2]) / 12
    c = (mn + mx) / 2
    vol = float(np.prod(s))
    out = ['<Item type="Box">', *bound_common(-s / 2, s / 2, (0, 0, 0), np.linalg.norm(s) / 2, 0.04, vol, inertia, tr=c)]
    out[-2] = '<UnkType value="2" />'
    out.append('</Item>')
    return '\n'.join(out).replace('<MaterialIndex value="0" />', '<MaterialIndex value="116" />'), vol, c, inertia


def disc_bound(pos):
    r, w = M.WR, M.TW / 2 + 0.005
    inertia = np.array([r * r / 4 + (2 * w) ** 2 / 12, r * r / 2, r * r / 4 + (2 * w) ** 2 / 12])
    vol = math.pi * r * r * 2 * w
    out = ['<Item type="Disc">', *bound_common((-w, -r, -r), (w, r, r), (0, 0, 0), r, w, vol, inertia, tr=pos), '</Item>']
    return '\n'.join(out), vol, np.array(pos, float), inertia


GROUP_DEFAULTS = [('GlassWindowIndex', '0'), ('GlassFlags', '0'), ('Strength', '100'), ('ForceTransmissionScaleUp', '0.25'),
                  ('ForceTransmissionScaleDown', '0.25'), ('JointStiffness', '0'), ('MinSoftAngle1', '-1'),
                  ('MaxSoftAngle1', '1'), ('MaxSoftAngle2', '1'), ('MaxSoftAngle3', '1'), ('RotationSpeed', '0'),
                  ('RotationStrength', '0'), ('RestoringStrength', '0'), ('RestoringMaxTorque', '0'), ('LatchStrength', '0')]


def group_xml(name, parent, mass, a8='1'):
    out = ['<Item>', f'<Name>{name}</Name>', f'<ParentIndex value="{parent}" />']
    out += [f'<{k} value="{v}" />' for k, v in GROUP_DEFAULTS]
    out += [val('Mass', float(mass)), '<MinDamageForce value="100" />', '<DamageHealth value="1000" />', '<UnkFloat5C value="0" />']
    out += [f'<{k} value="1" />' for k in ('UnkFloat60', 'UnkFloat64', 'UnkFloat68', 'UnkFloat6C', 'UnkFloat70', 'UnkFloat74', 'UnkFloat78')]
    out += [f'<UnkFloatA8 value="{a8}" />', '</Item>']
    return '\n'.join(out)


EMPTY_DRAWABLE = '''<Drawable>
<Name />
<Matrix>
1 0 0
0 1 0
0 0 1
0 0 0
</Matrix>
<BoundingSphereCenter x="0" y="0" z="0" />
<BoundingSphereRadius value="0" />
<BoundingBoxMin x="0" y="0" z="0" />
<BoundingBoxMax x="0" y="0" z="0" />
<LodDistHigh value="0" />
<LodDistMed value="0" />
<LodDistLow value="0" />
<LodDistVlow value="0" />
<FlagsHigh value="0" />
<FlagsMed value="0" />
<FlagsLow value="0" />
<FlagsVlow value="0" />
</Drawable>'''


def wheel_drawable(wheels, pos):
    """wheels : {lod: {(shader, mat): Mesh}} en repère local de la roue."""
    sidx = SH_ORDER.index('vehicle_mesh')
    blocks = {}
    allP = []
    for lod, meshes in wheels.items():
        geoms = []
        P_, N_, U0_, U1_, T_, nv = [], [], [], [], [], 0
        for (sh, mat), m in meshes.items():
            P, N, U0, U1, T = m.merged()
            P_.append(P); N_.append(N); U0_.append(U0); U1_.append(U1); T_.append(T + nv); nv += len(P)
        P, N, U0, U1, T = (np.vstack(x) for x in (P_, N_, U0_, U1_, T_))
        allP.append(P)
        B = [(0, (255, 255, 255, 255))] * len(P)
        geoms.append(geometry_xml('vehicle_mesh', sidx, P, N, U0, U1, B, T, skinned=False))
        blocks[lod] = model_xml(geoms, 0, skinned=False)
    P = np.vstack(allP) + pos
    mn, mx = P.min(0), P.max(0); c = np.array(pos, float); r = np.linalg.norm(P - c, axis=1).max()
    tags = {'high': 'DrawableModelsHigh', 'med': 'DrawableModelsMedium', 'low': 'DrawableModelsLow'}
    out = ['<Drawable>', '<Name />', '<Matrix>\n1 0 0\n0 1 0\n0 0 1\n0 0 0\n</Matrix>', v3('BoundingSphereCenter', c),
           val('BoundingSphereRadius', float(r)), v3('BoundingBoxMin', mn), v3('BoundingBoxMax', mx)]
    out += [f'<LodDist{k} value="9998" />' for k in ('High', 'Med', 'Low', 'Vlow')]
    out += [f'<Flags{k} value="{1 if l in blocks else 0}" />' for k, l in (('High', 'high'), ('Med', 'med'), ('Low', 'low'), ('Vlow', 'vlow'))]
    for l, t in tags.items():
        if l in blocks: out += [f'<{t}>', blocks[l], f'</{t}>']
    out.append('</Drawable>')
    return '\n'.join(out)


def sample_patch_points(pa):
    G = pa.P
    i = np.unique(np.linspace(0, G.shape[0] - 1, min(G.shape[0], 9)).astype(int))
    j = np.unique(np.linspace(0, G.shape[1] - 1, min(G.shape[1], 6)).astype(int))
    return G[np.ix_(i, j)].reshape(-1, 3)


def physics_parts():
    """Enveloppes de collision par élément (côté droit + miroir), toutes issues de nos surfaces."""
    st = 0.12
    mir = lambda P: P * [-1, 1, 1]
    def solid(P, d):
        # épaisseur : on ajoute la copie décalée vers l'axe du véhicule
        Q = P.copy(); Q[:, 0] = np.sign(Q[:, 0]) * np.maximum(np.abs(Q[:, 0]) - d, 0); Q[:, 2] -= d * 0.3
        return np.vstack([P, Q])
    body = []
    for y in np.linspace(M.YR + 0.02, M.YF - 0.02, 16):
        for th in (-82, -60, -30, 0, 25, 46.7, 60, 75, 90):
            body.append(M.lower(y, th))
    body = np.array(body); body = np.vstack([body, mir(body)])
    cab = []
    for y in np.linspace(M.Y_RW, M.Y_WS, 12):
        for s in (0.0, 0.2, 0.33, 0.6, 1.0):
            cab.append(M.green(y, s))
    cab = np.array(cab); cab = np.vstack([cab, mir(cab)])
    parts = {'chassis': [(body, 116), (cab, 'cab')]}
    for pos, (y0, y1), (g0, g1) in (('f', M.DOOR_F, M.GLASS_F), ('r', M.DOOR_R, M.GLASS_R)):
        P = sample_patch_points(M.lower_patch(y0, y1, M.TH_SILL, M.TH_BELT, st))
        P = solid(P, 0.07)
        Gp = sample_patch_points(M.green_patch(g0, g1, M.S_WIN0, M.S_WIN1, st, gap=False))
        Gp = solid(Gp, 0.012)
        parts[f'door_pside_{pos}'] = [(P, 116)]; parts[f'door_dside_{pos}'] = [(mir(P), 116)]
        parts[f'window_r{pos}'] = [(Gp, 142)]; parts[f'window_l{pos}'] = [(mir(Gp), 142)]
    P = sample_patch_points(M.lower_patch(M.HOOD[0], M.HOOD[1], M.TH_SHOULDER, 90, st, arch=False))
    P = np.vstack([P, mir(P)]); parts['bonnet'] = [(np.vstack([P, P - [0, 0, 0.05]]), 116)]
    P = sample_patch_points(M.lower_patch(M.TRUNK[0], M.TRUNK[1], M.TH_SHOULDER, 90, st, arch=False))
    P = np.vstack([P, mir(P)]); parts['boot'] = [(np.vstack([P, P - [0, 0, 0.05]]), 116)]
    P = sample_patch_points(M.lower_patch(M.DOOR_F[1], M.HOOD[1], -60, M.TH_SHOULDER, st, arch=False))
    P = solid(P, 0.08); parts['wing_rf'] = [(P, 116)]; parts['wing_lf'] = [(mir(P), 116)]
    for name, (y0, y1), zt in (('bumper_f', (M.BUMP_F, M.YF), M.Z_BUMP_F), ('bumper_r', (M.YR, M.BUMP_R), M.Z_BUMP_R)):
        P = sample_patch_points(M.lower_patch(y0, y1, -82, lambda y, zt=zt: float(M.th_of_z(y, zt)), st, arch=False))
        P = np.vstack([P, mir(P)]); P = np.vstack([P, P * [0.92, 1, 1] - [0, np.sign(y0 + y1) * 0.10, 0]])
        parts[name] = [(P, 116)]
    for name, (y0, y1) in (('windscreen', (M.Y_RF, M.Y_WS)), ('windscreen_r', (M.Y_RW, M.Y_RRF))):
        P = sample_patch_points(M.green_patch(y0, y1, M.S_PILLAR, 1.0, st, gap=False))
        P = np.vstack([P, mir(P)]); parts[name] = [(np.vstack([P, P - [0, 0, 0.02]]), 142)]
    return parts


def physics_xml(sk, wheels):
    pp = physics_parts()
    order = ['chassis', 'door_pside_f', 'window_rf', 'door_pside_r', 'window_rr', 'door_dside_f', 'window_lf',
             'door_dside_r', 'window_lr', 'bonnet', 'boot', 'wing_lf', 'wing_rf', 'bumper_f', 'bumper_r',
             'windscreen_r', 'windscreen', 'wheel_rf', 'wheel_rr', 'wheel_lr', 'wheel_lf', 'chassis_lowlod',
             'extra_1', 'extra_2', 'chassis_dummy']
    mass = {'chassis': 1480.0, 'chassis_lowlod': 1480.0, 'bonnet': 22.0, 'boot': 16.0, 'wing_lf': 9.0, 'wing_rf': 9.0,
            'bumper_f': 14.0, 'bumper_r': 15.0, 'windscreen': 1.2, 'windscreen_r': 1.0, 'extra_1': 0.5, 'extra_2': 9.0}
    for k in order:
        if k.startswith('door'): mass[k] = 32.0 if k.endswith('f') else 27.0
        if k.startswith('window'): mass[k] = 1.6
        if k.startswith('wheel'): mass[k] = 24.0
    parent = {'window_rf': 'door_pside_f', 'window_rr': 'door_pside_r', 'window_lf': 'door_dside_f', 'window_lr': 'door_dside_r'}
    bounds, info = [], {}
    for k in order:
        if k.startswith('wheel'):
            pos = sk.bones[sk.idx[k]]['world']
            xml, vol, cen, ine = disc_bound(pos)
        elif k == 'chassis_dummy':
            xml, vol, cen, ine = box_bound((-M.W - 0.02, M.YR - 0.02, -0.62), (M.W + 0.02, M.YF + 0.02, M.ROOF_Z + 0.02))
        elif k in ('extra_1',):
            yA = M.Y_RRF + 0.10; zA = float(M.green(yA, 1.0)[2]); xml, vol, cen, ine = box_bound((-0.03, yA - 0.09, zA), (0.03, yA + 0.09, zA + 0.07))
        elif k == 'extra_2':
            xml, vol, cen, ine = box_bound((-0.58, -1.70, 0.45), (0.58, -1.62, 0.51))
        else:
            src = pp['chassis'] if k == 'chassis_lowlod' else pp[k]
            hs = []
            for P, m in src:
                if k == 'chassis_lowlod': P = P[::2]
                V, T = hull(P)
                if m == 'cab':
                    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]
                    nz = np.cross(b - a, c - a); nz = np.abs(nz[:, 2]) / np.linalg.norm(nz, axis=1)
                    hs.append((V, T, np.where(nz > 0.7, 116, 142)))
                    continue
                hs.append((V, T, m))
            # un même jeu de sommets peut porter deux matériaux : on duplique proprement
            xml, vol, cen, ine = geom_bound(hs)
        bounds.append(xml); info[k] = (vol, cen, ine)
    tot = sum(mass[k] for k in order if k not in ('chassis_lowlod', 'chassis_dummy'))
    com = sum(info[k][1] * mass[k] for k in order if k not in ('chassis_lowlod', 'chassis_dummy')) / tot
    mass['chassis_dummy'] = tot
    allmn = np.array([-M.W - 0.05, M.YR - 0.05, M.WZ - M.WR]); allmx = np.array([M.W + 0.05, M.YF + 0.15, M.ROOF_Z + 0.35])
    s = allmx - allmn
    It = tot * np.array([s[1] ** 2 + s[2] ** 2, s[0] ** 2 + s[2] ** 2, s[0] ** 2 + s[1] ** 2]) / 12
    tvol = sum(info[k][0] for k in order)
    out = ['<Physics>', '<LOD1>', '<Unknown14 value="1.1" />', '<Unknown18 value="11000" />', '<Unknown1C value="0" />',
           v3('PositionOffset', com), v3('Unknown40', com), '<Unknown50 x="0" y="0" z="0" />',
           '<DampingLinearC x="0.02" y="0.02" z="0.02" />', '<DampingLinearV x="0.02" y="0.02" z="0.02" />',
           '<DampingLinearV2 x="0.01" y="0.01" z="0.01" />', '<DampingAngularC x="0.02" y="0.02" z="0.02" />',
           '<DampingAngularV x="0.02" y="0.02" z="0.02" />', '<DampingAngularV2 x="0.01" y="0.01" z="0.01" />',
           '<Archetype>', '<Name>{MODEL}</Name>', val('Mass', float(tot)), val('MassInv', 1.0 / tot),
           '<Unknown48 value="1" />', '<Unknown4C value="150" />', '<Unknown50 value="6.2831855" />', '<Unknown54 value="1" />',
           v3('InertiaTensor', It), v3('InertiaTensorInv', 1 / It), '<Bounds type="Composite">']
    rb = bound_common(allmn, allmx, com, np.linalg.norm(s) / 2, 0, tvol, (1, 1, 1))[:-1]
    out += rb + ['<Children>', *bounds, '</Children>', '</Bounds>', '</Archetype>', '<Transforms>']
    for k in order:
        bone = 'chassis' if k in ('chassis', 'chassis_dummy') else k
        p = sk.bones[sk.idx[bone]]['world'] - com
        out.append(f'<Item>\n1 0 0 0\n0 1 0 0\n0 0 1 0\n{f(p[0])} {f(p[1])} {f(p[2])} 0\n</Item>')
    out += ['</Transforms>', '<Groups>']
    for k in order:
        par = 255 if k == 'chassis' else order.index(parent.get(k, 'chassis'))
        out.append(group_xml(k, par, mass[k], a8='10000000000' if k == 'chassis_dummy' else '1'))
    out += ['</Groups>', '<Children>']
    for gi, k in enumerate(order):
        vol, cen, ine = info[k]; m = mass[k]
        tag = 0 if k == 'chassis' else M.bone_tag(k)
        out += ['<Item>', f'<GroupIndex value="{gi}" />', f'<BoneTag value="{tag}" />', val('PristineMass', float(m)),
                val('DamagedMass', float(m)), '<UnkFloat value="100" />', '<UnkVec x="0" y="0" z="0" w="0" />',
                v4('InertiaTensor', (*(ine * m), m * vol)), '<EventSet />',
                wheels if k == 'wheel_lf' else EMPTY_DRAWABLE, '</Item>']
    out += ['</Children>', '</LOD1>', '</Physics>']
    return '\n'.join(out)


# ============================================================================ fragment complet
def write(model, lods, wheel_lods, path):
    sk = lods['high'][0]
    for l, (s2, _) in lods.items():
        assert [b['name'] for b in s2.bones] == [b['name'] for b in sk.bones], l
    tags = {'high': 'DrawableModelsHigh', 'med': 'DrawableModelsMedium', 'low': 'DrawableModelsLow', 'vlow': 'DrawableModelsVeryLow'}
    allP = np.vstack([m.merged()[0] for m in lods['high'][1].values() if m.merged() is not None])
    mn, mx = allP.min(0), allP.max(0); c = (mn + mx) / 2; r = float(np.linalg.norm(allP - c, axis=1).max())
    out = ['<?xml version="1.0" encoding="UTF-8"?>', '<Fragment>', f' <Name>pack:/{model}</Name>',
           ' ' + v3('BoundingSphereCenter', c), f' <BoundingSphereRadius value="{f(r)}" />',
           ' <UnknownB0 value="0" />', ' <UnknownB8 value="0" />', ' <UnknownBC value="0" />',
           ' <UnknownC0 value="65280" />', ' <UnknownC4 value="67" />', ' <UnknownCC value="0" />',
           ' <GravityFactor value="1" />', ' <BuoyancyFactor value="1" />',
           ' <Drawable>', '  <Name>skel</Name>', '  <Matrix>\n1 0 0\n0 1 0\n0 0 1\n0 0 0\n  </Matrix>',
           '  ' + v3('BoundingSphereCenter', c), f'  <BoundingSphereRadius value="{f(r)}" />',
           '  ' + v3('BoundingBoxMin', mn), '  ' + v3('BoundingBoxMax', mx)]
    out += [f'  <LodDist{k} value="9998" />' for k in ('High', 'Med', 'Low', 'Vlow')]
    out += [f'  <Flags{k} value="{3 if l in lods else 0}" />' for k, l in (('High', 'high'), ('Med', 'med'), ('Low', 'low'), ('Vlow', 'vlow'))]
    out += ['  <ShaderGroup>', '   <Shaders>', *[shader_xml(s, model) for s in SH_ORDER], '   </Shaders>', '  </ShaderGroup>',
            skeleton_xml(sk), joints_xml()]
    nb = len(sk.bones)
    for l, t in tags.items():
        if l not in lods: continue
        s2, parts = lods[l]
        out += [f'  <{t}>', model_xml(lod_geoms(s2, parts), nb), f'  </{t}>']
    out.append(' </Drawable>')
    out.append(' <BoneTransforms unk="1">')
    out += [' <Item>\n1 0 0 0\n0 1 0 0\n0 0 1 0\n </Item>'] * nb
    out.append(' </BoneTransforms>')
    wpos = sk.bones[sk.idx['wheel_lf']]['world']
    out.append(physics_xml(sk, wheel_drawable(wheel_lods, wpos)).replace('{MODEL}', model))
    out.append('</Fragment>')
    open(path, 'w').write('\n'.join(out))
