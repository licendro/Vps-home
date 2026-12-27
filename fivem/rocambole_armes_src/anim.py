"""Clips d'animation : échantillonnage 30 i/s, export YCD.XML, armature Blender animée."""
import os, math
import numpy as np
import bpy
from mathutils import Vector, Quaternion
from ydr import tag, f

FPS = 30


def valeur(cles, t):
    """Interpolation : linéaire pour les pistes denses (rotations continues), adoucie sinon."""
    if t <= cles[0][0]:
        return cles[0][1], cles[0][2]
    for a, b in zip(cles, cles[1:]):
        if t <= b[0]:
            u = (t - a[0]) / max(1e-9, b[0] - a[0])
            if len(cles) < 9:
                u = u * u * (3 - 2 * u)
            qb = b[2] if a[2].dot(b[2]) >= 0 else -b[2]
            q = Quaternion([x * (1 - u) + y * u for x, y in zip(a[2], qb)])
            q.normalize()
            return a[1].lerp(b[1], u), q
    return cles[-1][1], cles[-1][2]


def echantillons(clip):
    n = max(3, round(clip['duree'] * FPS) + 1)
    out = {}
    for os_, cles in clip['os'].items():
        L, prec = [], None
        for i in range(n):
            v, q = valeur(cles, i / (n - 1))
            if prec is not None and prec.dot(q) < 0:
                q = -q
            prec = q
            L.append((v, q))
        out[os_] = L
    return n, out


def _canal(vals):
    lo, hi = min(vals), max(vals)
    if hi - lo < 1e-5:
        return f'<Item><Type value="StaticFloat"/><Value value="{f(lo)}"/></Item>'
    # Pas plancher et décalage sous le minimum : sinon l'arrondi float32 peut donner un quantum
    # négatif, qui devient un entier énorme (la pièce saute à des dizaines de mètres).
    q = max((hi - lo) / 65000, 1e-5)
    lo -= 2 * q
    return f'<Item><Type value="QuantizeFloat"/><Quantum value="{q:.9g}"/><Offset value="{lo:.9g}"/><Values>' + ' '.join(f'{v:.9g}' for v in vals) + '</Values></Item>'


def joaat(s):
    h = 0
    for c in s.lower().encode():
        h = (h + c) & 0xFFFFFFFF
        h = (h + (h << 10)) & 0xFFFFFFFF
        h ^= h >> 6
    h = (h + (h << 3)) & 0xFFFFFFFF
    h ^= h >> 11
    return (h + (h << 15)) & 0xFFFFFFFF


def exporte(nom, W, sortie):
    idx = {b[0]: i for i, b in enumerate(W.os)}
    clips, anims = [], []
    for cn, c in W.clips.items():
        n, pistes = echantillons(c)
        rows = []
        for os_, L in pistes.items():
            i = idx[os_]
            pa = W.os[i][1]
            repos = W.os[i][2] - W.os[pa][2]
            P = [repos + v for v, _ in L]
            rows.append((tag(os_, i), 0, 0, ''.join(_canal([p[k] for p in P]) for k in range(3))))
            rows.append((tag(os_, i), 1, 1, ''.join(_canal([getattr(q, k) for _, q in L]) for k in 'xyzw')))
        rows.sort(key=lambda r: r[0] | r[1] << 16)
        d = (n - 1) / FPS
        an = f'{nom}_{cn}'
        clips.append(f'<Item><Hash>{cn}</Hash><Name>pack:/{cn}.clip</Name><Type value="Animation"/><Unknown30 value="0"/><Tags/><Properties/>'
                     f'<AnimationHash>{an}</AnimationHash><StartTime value="0"/><EndTime value="{f(d)}"/><Rate value="1"/></Item>')
        anims.append(f'<Item><Hash>{an}</Hash><Unknown10 value="0"/><FrameCount value="{n}"/><SequenceFrameLimit value="{n + 30}"/><Duration value="{f(d)}"/><Unknown1C>hash_{(joaat(an) + 1) & 0xFFFFFFFF:08X}</Unknown1C>'
                     f'<BoneIds>' + ''.join(f'<Item><BoneId value="{r[0]}"/><Track value="{r[1]}"/><Unk0 value="{r[2]}"/></Item>' for r in rows) + '</BoneIds>'
                     f'<Sequences><Item><Hash>hash_00000000</Hash><FrameCount value="{n}"/><SequenceData>' + ''.join(f'<Item><Channels>{r[3]}</Channels></Item>' for r in rows) + '</SequenceData></Item></Sequences></Item>')
    os.makedirs(f'{sortie}/xml', exist_ok=True)
    open(f'{sortie}/xml/{nom}.ycd.xml', 'w').write(f'<?xml version="1.0" encoding="UTF-8"?>\n<ClipDictionary><Clips>{"".join(clips)}</Clips><Animations>{"".join(anims)}</Animations></ClipDictionary>')


def armature(W, obs):
    """Squelette Blender + une action par clip ; chaque face suit rigidement son os."""
    s = bpy.context.scene
    s.render.fps = FPS
    ar = bpy.data.armatures.new(W.nom + '_os')
    oa = bpy.data.objects.new(W.nom + '_os', ar)
    s.collection.objects.link(oa)
    bpy.context.view_layer.objects.active = oa
    bpy.ops.object.mode_set(mode='EDIT')
    eb = []
    for nom, pa, p in W.os:
        b = ar.edit_bones.new(nom)
        b.head = p
        b.tail = p + Vector((0, .03, 0))  # repère local = repère du modèle
        b.roll = 0
        if pa is not None:
            b.parent = eb[pa]
        eb.append(b)
    bpy.ops.object.mode_set(mode='OBJECT')
    for ob in obs:
        me = ob.data
        bi = np.empty(len(me.polygons), 'i')
        me.attributes['os'].data.foreach_get('value', bi)
        lt = np.empty(len(me.polygons), 'i')
        me.polygons.foreach_get('loop_total', lt)
        vi = np.empty(len(me.loops), 'i')
        me.loops.foreach_get('vertex_index', vi)
        lb = np.repeat(bi, lt)
        for i, b in enumerate(W.os):
            g = ob.vertex_groups.new(name=b[0])
            v = np.unique(vi[lb == i])
            if len(v):
                g.add(v.tolist(), 1, 'REPLACE')
        m = ob.modifiers.new('squelette', 'ARMATURE')
        m.object = oa
        ob.parent = oa
    oa.animation_data_create()
    fin = 1
    for cn, c in W.clips.items():
        act = bpy.data.actions.new(f'{W.nom}_{cn}')
        act.use_fake_user = True
        oa.animation_data.action = act
        n, pistes = echantillons(c)
        for os_, L in pistes.items():
            pb = oa.pose.bones[os_]
            pb.rotation_mode = 'QUATERNION'
            for i, (v, q) in enumerate(L):
                pb.location = v
                pb.rotation_quaternion = q
                pb.keyframe_insert('location', frame=i + 1)
                pb.keyframe_insert('rotation_quaternion', frame=i + 1)
        if cn == 'tir':
            fin = n
    if 'tir' in W.clips:
        oa.animation_data.action = bpy.data.actions[f'{W.nom}_tir']
    elif W.clips:
        fin = echantillons(next(iter(W.clips.values())))[0]
    s.frame_start, s.frame_end = 1, max(2, fin)
    s.frame_set(1)
    return oa
