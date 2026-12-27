"""Matériaux procéduraux (usure d'arêtes, crasse, grain) évalués par Cycles puis cuits en textures."""
import bpy

BASE = dict(c='808080', c2=None, metal=0., rough=.5, usure=0., cu='b8b4ac', cum=1., crasse=.35, cc='14100b',
            tex='uni', bump=.25, ech=1., emis=0., alpha=1.)


def _d(**k):
    d = dict(BASE)
    d.update(k)
    return d


MATS = dict(
    # métaux
    acier=_d(c='8f9196', metal=1, rough=.32, tex='brosse', usure=.5, cu='d8d8d8'),
    acier_noir=_d(c='26282c', c2='33363b', metal=1, rough=.4, tex='brosse', usure=.85, cu='a9a9a8'),
    acier_bleui=_d(c='1c2233', c2='2c3044', metal=1, rough=.25, tex='brosse', usure=.7, cu='a5a7ad'),
    chrome=_d(c='e2e4e8', metal=1, rough=.09, tex='uni', bump=.05, usure=.2, cu='ffffff', crasse=.25),
    fonte=_d(c='2b2a2a', c2='3a3633', metal=.85, rough=.62, tex='fonte', usure=.75, cu='8d8a86', bump=.6),
    fonte_rouille=_d(c='35302d', c2='7a3d1c', metal=.6, rough=.7, tex='rouille', usure=.55, cu='8d8a86', bump=.7),
    rouille=_d(c='7a3d1c', c2='3c241a', metal=.3, rough=.85, tex='rouille', usure=.2, bump=.8),
    laiton=_d(c='c79a45', c2='a97c33', metal=1, rough=.24, tex='brosse', usure=.6, cu='f5d58c', crasse=.55, cc='2a1c08'),
    cuivre=_d(c='c06a42', c2='8d4a2e', metal=1, rough=.28, tex='patine', usure=.6, cu='f5ab80', crasse=.6, cc='1d3b33'),
    bronze=_d(c='8f6a35', c2='5a4a2c', metal=1, rough=.36, tex='patine', usure=.75, cu='dcb068', crasse=.6, cc='1e2f28'),
    or_=_d(c='f0bd4e', metal=1, rough=.17, tex='uni', bump=.1, usure=.3, cu='ffe9a8', crasse=.55, cc='3a2306'),
    alu=_d(c='b7bbc0', metal=1, rough=.38, tex='brosse', usure=.4, cu='eeeeee'),
    martele=_d(c='7d7f84', c2='5c5e63', metal=1, rough=.34, tex='martele', usure=.6, cu='dcdcdc', bump=.9),
    # peintures écaillées
    peint_olive=_d(c='4a5130', c2='3c4328', rough=.55, tex='peinture', usure=.9),
    peint_rouge=_d(c='a81a12', c2='8c130d', rough=.34, tex='peinture', usure=.85),
    peint_jaune=_d(c='e3a90e', c2='cf9508', rough=.38, tex='peinture', usure=.9),
    peint_bleu=_d(c='1c4d8f', c2='173f78', rough=.36, tex='peinture', usure=.85),
    peint_vert=_d(c='1f7a3d', c2='1a6632', rough=.36, tex='peinture', usure=.85),
    peint_turquoise=_d(c='2fa39a', c2='268a82', rough=.33, tex='peinture', usure=.8),
    peint_orange=_d(c='e2620f', c2='c9540b', rough=.36, tex='peinture', usure=.85),
    peint_creme=_d(c='e6d9b8', c2='d8c9a4', rough=.4, tex='peinture', usure=.8),
    peint_blanc=_d(c='dcdedd', c2='cdd0cf', rough=.34, tex='peinture', usure=.7),
    peint_rose=_d(c='e2558f', c2='cf447d', rough=.33, tex='peinture', usure=.7),
    peint_violet=_d(c='5a2a8c', c2='4b2177', rough=.33, tex='peinture', usure=.7),
    peint_noir=_d(c='17181a', c2='1f2022', rough=.36, tex='peinture', usure=.8),
    peint_gris=_d(c='5e6468', c2='535a5e', rough=.45, tex='peinture', usure=.85),
    peint_sable=_d(c='b39a6b', c2='a48b5d', rough=.55, tex='peinture', usure=.85),
    danger=_d(c='e8b00c', c2='15140f', rough=.42, tex='danger', usure=.8),
    rayures_cirque=_d(c='c9201c', c2='f1e7d3', rough=.38, tex='rayures', usure=.6),
    email_blanc=_d(c='f0ece0', rough=.25, bump=.03, crasse=.2),
    rouge_vif=_d(c='d3140c', rough=.35, bump=.05, crasse=.1),
    noir_mat=_d(c='101010', rough=.7, bump=.1, crasse=.1),
    laque_noire=_d(c='060607', rough=.05, bump=.01, crasse=.1, usure=.12, cu='4a3626', cum=0),
    ivoire=_d(c='efe6cf', c2='e2d4b2', rough=.22, tex='uni', bump=.03, crasse=.5, cc='5a4324'),
    # bois, cuir, tissus
    noyer=_d(c='5a2f17', c2='2e160a', rough=.36, tex='bois', usure=.55, cu='a06a3c', cum=0, bump=.35),
    chene=_d(c='9a6b3a', c2='6a431f', rough=.5, tex='bois', usure=.5, cu='cfa56f', cum=0, bump=.5),
    bois_clair=_d(c='cfa368', c2='a97a43', rough=.5, tex='bois', usure=.4, cu='ecd2a4', cum=0, bump=.4),
    bois_flotte=_d(c='75624c', c2='45382b', rough=.75, tex='bois', usure=.7, cu='ad977b', cum=0, bump=.9),
    acajou=_d(c='6e2114', c2='3c0f0a', rough=.2, tex='bois', usure=.4, cu='b0643f', cum=0, bump=.15),
    cuir=_d(c='5b321a', c2='40210f', rough=.55, tex='cuir', usure=.6, cu='a8764a', cum=0, bump=.6),
    cuir_noir=_d(c='1c1917', c2='282320', rough=.48, tex='cuir', usure=.55, cu='6b5f55', cum=0, bump=.6),
    cuir_rouge=_d(c='7c1712', c2='5d0f0c', rough=.45, tex='cuir', usure=.5, cu='c05a4a', cum=0, bump=.5),
    toile=_d(c='6d6748', c2='5b563b', rough=.9, tex='tissu', usure=.3, cu='a39c78', cum=0, bump=.7),
    toile_noire=_d(c='1d1e20', c2='27282b', rough=.92, tex='tissu', bump=.7),
    toile_rouge=_d(c='a3171a', c2='86100f', rough=.85, tex='tissu', bump=.6),
    chanvre=_d(c='b08a52', c2='86632f', rough=.92, tex='fibre', bump=.8, crasse=.7, cc='3a2610'),
    caoutchouc=_d(c='161617', c2='1e1e1f', rough=.72, tex='fonte', bump=.25, usure=.2, cu='4c4c4c', cum=0),
    plastique_noir=_d(c='1b1c1e', rough=.5, tex='fonte', bump=.2, usure=.3, cu='55575b', cum=0),
    plastique_jaune=_d(c='f2c20c', rough=.3, tex='uni', bump=.06, usure=.2, cu='fff0a0', cum=0),
    plastique_rose=_d(c='ff5fa8', rough=.25, tex='uni', bump=.05),
    plastique_bleu=_d(c='1f8fe0', rough=.25, tex='uni', bump=.05),
    plastique_rouge=_d(c='e0261c', rough=.25, tex='uni', bump=.05),
    plastique_vert=_d(c='35b23c', rough=.25, tex='uni', bump=.05),
    plastique_blanc=_d(c='eceef0', rough=.28, tex='uni', bump=.05),
    carbone=_d(c='15161a', c2='2a2c31', rough=.22, tex='carbone', bump=.1),
    # minéral, naturel
    pierre=_d(c='7b766e', c2='57524b', rough=.88, tex='pierre', bump=1., usure=.5, cu='a8a297', cum=0),
    basalte=_d(c='2a2523', c2='171413', rough=.85, tex='pierre', bump=1., usure=.4, cu='5a504a', cum=0),
    obsidienne=_d(c='0d0b10', c2='1b1722', rough=.1, tex='uni', bump=.2, usure=.5, cu='5a5468', cum=0),
    gres=_d(c='c9a063', c2='a87d45', rough=.92, tex='gres', bump=.8, usure=.4, cu='e6c78f', cum=0),
    glace=_d(c='9fd4ee', c2='e9f8ff', rough=.12, tex='glace', bump=.5, usure=.6, cu='ffffff', cum=0, crasse=.4, cc='2f78a8'),
    givre=_d(c='e8f4fa', c2='c4e2f0', rough=.75, tex='gres', bump=.8, crasse=.25, cc='6fa9c8'),
    corail=_d(c='d9614a', c2='f09a7c', rough=.7, tex='pierre', bump=.8, crasse=.5, cc='5a1a14'),
    croute=_d(c='d28a35', c2='8a4512', rough=.62, tex='croute', bump=.9, usure=.5, cu='efc479', cum=0, crasse=.5, cc='5a2a08'),
    mie=_d(c='f3e2b8', c2='e6cd92', rough=.9, tex='gres', bump=.8, crasse=.4, cc='a8712e'),
    pasteque=_d(c='2f7a2a', c2='0e3a14', rough=.28, tex='pasteque', bump=.08, crasse=.2),
    chair_pasteque=_d(c='e0303a', c2='c81f2c', rough=.35, tex='gres', bump=.5, crasse=.2, cc='7a0a10'),
    zeste=_d(c='e2efc0', c2='cfe3a5', rough=.5, bump=.1, crasse=.2),
    feuille=_d(c='3f7d2c', c2='2a5a1e', rough=.55, tex='uni', bump=.3),
    os=_d(c='ddd0b0', c2='b8a57c', rough=.55, tex='uni', bump=.35, usure=.3, cu='f7efdc', cum=0, crasse=.8, cc='4a3318'),
    # organiques colorés par sommet
    plumes=_d(tex='plumes', rough=.75, bump=.9, crasse=.35),
    pelage=_d(tex='pelage', rough=.8, bump=.5, crasse=.35),
    pelage_vache=_d(tex='vache', rough=.8, bump=.4, crasse=.35),
    peau=_d(tex='vcol', rough=.5, bump=.25, crasse=.35),
    peint_vcol=_d(tex='vcol', rough=.3, bump=.05, usure=.35, crasse=.45, cum=0, cu='f0e6d8'),
    metal_vcol=_d(tex='vcol', rough=.3, metal=1, bump=.1, usure=.7, crasse=.8, cu='ffe9a8', cc='2a1a08'),
    # lumineux
    lave=_d(c='ff4a04', c2='140b08', rough=.7, tex='lave', bump=1., emis=1.5, crasse=0),
    lueur_orange=_d(c='ff6a08', emis=1.35, bump=0, crasse=0),
    lueur_rouge=_d(c='ff2008', emis=1.6, bump=0, crasse=0),
    lueur_bleue=_d(c='1c86ff', emis=1.4, bump=0, crasse=0),
    lueur_cyan=_d(c='22dcff', emis=1.4, bump=0, crasse=0),
    lueur_verte=_d(c='6dff1a', emis=1.5, bump=0, crasse=0),
    lueur_blanche=_d(c='ffe2ae', emis=2., bump=0, crasse=0),
    acide=_d(c='9cff1f', c2='4fb80a', emis=1.6, tex='gres', bump=.2, crasse=0, rough=.1),
    foudre=_d(c='c9f1ff', c2='4aa8ff', emis=2., tex='glace', bump=0, crasse=0),
    # translucides
    verre=_d(c='dfeef2', rough=.04, alpha=.16, bump=0, crasse=0),
    verre_rouge=_d(c='a01010', rough=.04, alpha=.6, bump=0, crasse=0),
    verre_bleu=_d(c='4fb4e8', rough=.04, alpha=.35, bump=0, crasse=0),
    verre_vert=_d(c='8fe02a', rough=.04, alpha=.38, bump=0, crasse=0),
    verre_ambre=_d(c='e8960e', rough=.05, alpha=.5, bump=0, crasse=0),
    glace_claire=_d(c='bfe9fb', rough=.08, alpha=.55, bump=0, crasse=0),
    aile=_d(c='d9e4ea', rough=.15, alpha=.4, bump=0, crasse=0),
    bulle=_d(c='bfe2ff', rough=.02, alpha=.22, bump=0, crasse=0),
)
for _n, _c in dict(rouge='e0281c', bleu='2470dc', jaune='f6c61a', vert='36b04a', rose='ff66ad', violet='8a3fd0', orange='ff7d16').items():
    MATS['ballon_' + _n] = _d(c=_c, rough=.13, bump=0, crasse=.3, cc='000000')
    MATS['confetti_' + _n] = _d(c=_c, rough=.6, bump=.05, crasse=.1)


def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1.]


class Noeuds:
    def __init__(s, mat):
        s.t = mat.node_tree
        s.t.nodes.clear()

    def n(s, ty, **k):
        x = s.t.nodes.new(ty)
        for a, b in k.items():
            setattr(x, a, b)
        return x

    def l(s, a, b):
        if hasattr(a, 'node'):
            s.t.links.new(a, b)
        else:
            b.default_value = a

    def m(s, op, a, b=0., c=0., clamp=False):
        x = s.n('ShaderNodeMath', operation=op, use_clamp=clamp)
        for i, q in enumerate((a, b, c)):
            s.l(q, x.inputs[i])
        return x.outputs[0]

    def vm(s, op, a, b=(0, 0, 0)):
        x = s.n('ShaderNodeVectorMath', operation=op)
        s.l(a, x.inputs[0])
        s.l(b, x.inputs[1])
        return x.outputs['Value' if op in ('DOT_PRODUCT', 'LENGTH') else 'Vector']

    def pas(s, x, a, b):
        """smoothstep"""
        r = s.n('ShaderNodeMapRange', interpolation_type='SMOOTHSTEP')
        s.l(x, r.inputs[0])
        r.inputs[1].default_value, r.inputs[2].default_value = a, b
        return r.outputs[0]

    def mix(s, f, a, b):
        x = s.n('ShaderNodeMix', data_type='RGBA', clamp_factor=True)
        s.l(f, x.inputs[0])
        s.l(a, x.inputs[6])
        s.l(b, x.inputs[7])
        return x.outputs[2]

    def bruit(s, v, ech, det=3., rough=.55, dist=0.):
        x = s.n('ShaderNodeTexNoise')
        s.l(v, x.inputs['Vector'])
        x.inputs['Scale'].default_value = ech
        x.inputs['Detail'].default_value = det
        x.inputs['Roughness'].default_value = rough
        x.inputs['Distortion'].default_value = dist
        return x.outputs[0]

    def voro(s, v, ech, f='F1'):
        x = s.n('ShaderNodeTexVoronoi', feature=f)
        s.l(v, x.inputs['Vector'])
        x.inputs['Scale'].default_value = ech
        return x.outputs['Distance'], (x.outputs['Color'] if f == 'F1' else None)

    def sep(s, v):
        x = s.n('ShaderNodeSeparateXYZ')
        s.l(v, x.inputs[0])
        return x.outputs


def cree(nom, geo=None, k=1.):
    """k : échelle de l'objet (≈1 pour une arme d'un mètre). geo : image AO/arêtes déjà cuite."""
    d = MATS[nom]
    mat = bpy.data.materials.new(nom)
    mat.use_nodes = True
    N = Noeuds(mat)
    at = lambda a: N.n('ShaderNodeAttribute', attribute_name=a)
    P = at('loc').outputs['Vector']
    g = at('graine').outputs['Fac']
    off = N.n('ShaderNodeCombineXYZ')
    for i, q in enumerate((3.1, 7.7, 5.3)):
        N.l(N.m('MULTIPLY', g, q), off.inputs[i])
    P1 = N.vm('SCALE', P)
    P1.node.inputs['Scale'].default_value = 1 / k
    Q = N.vm('ADD', P1, off.outputs[0])
    O = N.n('ShaderNodeTexCoord').outputs['Object']
    O1 = N.vm('SCALE', O)
    O1.node.inputs['Scale'].default_value = 1 / k
    O = O1
    vc = at('vcol')

    if geo:
        im = N.n('ShaderNodeTexImage', image=geo)
        x = N.n('ShaderNodeSeparateColor')
        N.l(im.outputs[0], x.inputs[0])
        ao, ar = x.outputs[0], x.outputs[1]
    else:
        a = N.n('ShaderNodeAmbientOcclusion', samples=8)
        a.inputs['Distance'].default_value = .05 * k
        ao = a.outputs['AO']
        bv = N.n('ShaderNodeBevel', samples=6)
        bv.inputs['Radius'].default_value = .0032 * k
        gn = N.n('ShaderNodeNewGeometry').outputs['Normal']
        ar = N.pas(N.m('SUBTRACT', 1, N.vm('DOT_PRODUCT', bv.outputs[0], gn)), .015, .2)

    c, c2 = lin(d['c']), lin(d['c2'] or d['c'])
    e = d['ech']
    gros = N.bruit(O, 14, 4, .6)
    fin = N.bruit(O, 260, 3, .6)
    fac, h = N.pas(gros, .35, .65), fin
    col = None
    metal, rough = d['metal'], N.m('ADD', d['rough'], N.m('MULTIPLY', N.m('SUBTRACT', gros, .5), .35))
    emis = 1.
    t = d['tex']
    ech = lambda x, y, z: N.vm('MULTIPLY', Q, (x * e, y * e, z * e))
    if t == 'brosse':
        b = N.bruit(ech(14, 700, 700), 1, 2)
        h = b
        rough = N.m('ADD', rough, N.m('MULTIPLY', N.m('SUBTRACT', b, .5), .22))
        # micro-rayures
        ry = N.pas(N.bruit(N.vm('MULTIPLY', O, (45, 420, 160)), 1, 1, .5, 1.5), .68, .72)
        fac = N.m('ADD', N.m('MULTIPLY', fac, .7), N.m('MULTIPLY', ry, .3))
        rough = N.m('ADD', rough, N.m('MULTIPLY', ry, .1))
    elif t == 'fonte':
        h = N.bruit(O, 420, 4, .7)
        fac = N.pas(N.bruit(O, 30, 5, .7), .35, .7)
    elif t == 'martele':
        a, _ = N.voro(Q, 85 * e, 'SMOOTH_F1')
        h = a
        fac = N.pas(a, .5, .1)
    elif t == 'patine':
        a = N.bruit(O, 22, 6, .7)
        fac = N.pas(a, .42, .68)
        rough = N.m('ADD', rough, N.m('MULTIPLY', fac, .2))
    elif t == 'rouille':
        a = N.bruit(O, 26, 8, .75)
        fac = N.pas(a, .46, .56)
        h = N.m('ADD', N.bruit(O, 330, 5, .8), N.m('MULTIPLY', fac, .5))
        metal = N.m('MULTIPLY', d['metal'], N.m('SUBTRACT', 1, fac))
        rough = N.m('ADD', d['rough'], N.m('MULTIPLY', fac, .2))
    elif t == 'peinture':
        h = N.m('ADD', N.m('MULTIPLY', N.bruit(O, 120, 2), .5), N.m('MULTIPLY', fin, .15))
    elif t in ('danger', 'rayures'):
        x = N.sep(P1)
        a = N.m('ADD', x[0], N.m('ADD', N.m('MULTIPLY', x[1], .01), x[2])) if t == 'danger' else x[0]
        fac = N.m('GREATER_THAN', N.m('FRACT', N.m('MULTIPLY', a, (28 if t == 'danger' else 21) * e)), .5)
    elif t == 'bois':
        D = N.vm('ADD', ech(5, 60, 60), N.vm('SCALE', Q))
        w = N.bruit(D, 1.1, 5, .6, 2.2)
        an = N.m('FRACT', N.m('MULTIPLY', w, 7))
        an = N.pas(N.m('ABSOLUTE', N.m('SUBTRACT', an, .5)), 0, .5)
        po = N.bruit(ech(30, 900, 900), 1, 2)
        fac = N.m('ADD', N.m('MULTIPLY', an, .7), N.m('MULTIPLY', N.pas(po, .5, .7), .45), clamp=True)
        h = N.m('SUBTRACT', 1, fac)
        rough = N.m('ADD', d['rough'], N.m('MULTIPLY', fac, .15))
    elif t == 'cuir':
        a, _ = N.voro(Q, 330 * e, 'DISTANCE_TO_EDGE')
        h = N.pas(a, 0, .12)
        fac = N.m('ADD', N.m('MULTIPLY', fac, .7), N.m('MULTIPLY', N.m('SUBTRACT', 1, h), .4), clamp=True)
    elif t == 'tissu':
        x = N.sep(Q)
        f = 1900 * e
        a = N.m('SINE', N.m('MULTIPLY', N.m('ADD', x[0], x[1]), f))
        b = N.m('SINE', N.m('MULTIPLY', N.m('SUBTRACT', x[2], x[1]), f))
        h = N.m('ADD', .5, N.m('MULTIPLY', N.m('MULTIPLY', a, b), .5))
        fac = N.m('ADD', N.m('MULTIPLY', fac, .6), N.m('MULTIPLY', h, .4))
    elif t == 'fibre':
        h = N.bruit(ech(60, 900, 900), 1, 3)
        fac = N.pas(h, .35, .65)
    elif t == 'carbone':
        x = N.sep(Q)
        f = 260 * e
        a = N.m('FLOOR', N.m('MULTIPLY', x[0], f))
        b = N.m('FLOOR', N.m('MULTIPLY', N.m('ADD', x[1], x[2]), f))
        fac = N.m('GREATER_THAN', N.m('MODULO', N.m('ABSOLUTE', N.m('ADD', a, b)), 2), .5)
        h = fac
    elif t in ('pierre', 'gres', 'croute'):
        a = N.bruit(O, 40 if t != 'gres' else 150, 8, .7)
        fac = N.pas(a, .35, .65)
        h = N.m('ADD', a, N.m('MULTIPLY', fin, .35))
        if t == 'pierre':
            v, _ = N.voro(N.vm('ADD', O, N.vm('SCALE', Q)), 24, 'DISTANCE_TO_EDGE')
            h = N.m('ADD', h, N.m('MULTIPLY', N.pas(v, 0, .05), .5))
    elif t == 'glace':
        a = N.bruit(O, 18, 5, .6, 1.)
        v, _ = N.voro(O, 26, 'DISTANCE_TO_EDGE')
        cr = N.pas(v, .045, 0)
        fac = N.m('ADD', N.m('MULTIPLY', N.pas(a, .4, .75), .6), cr, clamp=True)
        h = N.m('ADD', a, N.m('MULTIPLY', cr, .3))
        rough = N.m('ADD', d['rough'], N.m('MULTIPLY', fac, .3))
    elif t == 'lave':
        w = N.vm('ADD', O, N.vm('SCALE', O))
        z = N.n('ShaderNodeTexNoise')
        N.l(O, z.inputs['Vector'])
        z.inputs['Scale'].default_value = 30
        z2 = N.vm('SCALE', z.outputs['Color'])
        z2.node.inputs['Scale'].default_value = .035
        v, _ = N.voro(N.vm('ADD', O, z2), 30, 'DISTANCE_TO_EDGE')
        cr = N.pas(v, .13, .02)
        fac = N.m('SUBTRACT', 1, cr)
        coeur = N.mix(N.pas(v, .05, 0), c, lin('ffb01e'))
        col = N.mix(fac, coeur, c2)
        emis = cr
        h = N.m('ADD', fac, N.m('MULTIPLY', fin, .3))
    elif t == 'pasteque':
        x = N.sep(P1)
        an = N.m('ARCTAN2', x[1], x[2])
        z = N.m('ADD', N.m('MULTIPLY', an, 11 / 6.28318), N.m('MULTIPLY', N.m('SUBTRACT', N.bruit(P1, 42, 4, .7), .5), .9))
        fac = N.pas(N.m('ABSOLUTE', N.m('SUBTRACT', N.m('FRACT', z), .5)), .2, .27)
    elif t in ('vcol', 'plumes', 'pelage', 'vache'):
        col = vc.outputs['Color']
        if t == 'plumes':
            a, _ = N.voro(N.vm('MULTIPLY', O, (.7, 1, 1)), 62 * e, 'F1')
            b = N.bruit(O, 200, 3)
            h = N.m('ADD', N.m('SUBTRACT', 1, a), N.m('MULTIPLY', b, .4))
            col = N.mix(N.pas(a, .3, .95), col, N.mix(.45, col, lin('3a2412')))
        elif t in ('pelage', 'vache'):
            h = N.bruit(N.vm('MULTIPLY', O, (120, 700, 220)), 1, 3)
            if t == 'vache':
                a = N.bruit(O, 7.5, 2, .5, .6)
                # l'alpha encode la zone tachetée : couleur presque blanche -> taches
                x = N.n('ShaderNodeSeparateColor')
                N.l(col, x.inputs[0])
                bl = N.pas(N.m('MINIMUM', x.outputs[2], x.outputs[1]), .62, .74)
                col = N.mix(N.m('MULTIPLY', N.pas(a, .5, .515), bl), col, lin('1a1412'))
            col = N.mix(N.m('MULTIPLY', h, .3), col, N.mix(.5, col, lin('20150d')))
    if col is None:
        col = N.mix(fac, c, c2)

    # crasse dans les creux, usure sur les arêtes
    cr = N.m('MULTIPLY', N.pas(ao, .85, .25), N.m('MULTIPLY', d['crasse'], N.m('ADD', .55, N.m('MULTIPLY', gros, .9))), clamp=True)
    us = 0.
    if d['usure'] > 0:
        no = N.bruit(O, 55, 6, .75)
        s = 1 - d['usure']
        us = N.m('MULTIPLY', N.m('MULTIPLY', ar, N.pas(ao, .35, .62)), N.pas(no, .3 + .3 * s, .5 + .25 * s))
        if t in ('peinture', 'danger', 'rayures'):  # éclats francs
            us = N.m('MAXIMUM', N.pas(us, .3, .42), N.m('MULTIPLY', N.pas(N.bruit(O, 38, 7, .8), .685, .695), .9))
            h = N.m('SUBTRACT', h, N.m('MULTIPLY', us, .8))
        col = N.mix(us, col, lin(d['cu']))
        metal = N.m('ADD', N.m('MULTIPLY', metal, N.m('SUBTRACT', 1, us)), N.m('MULTIPLY', us, d['cum']))
        rough = N.m('ADD', N.m('MULTIPLY', rough, N.m('SUBTRACT', 1, us)), N.m('MULTIPLY', us, .34 if d['cum'] else .55))
    if d['crasse']:
        col = N.mix(cr, col, lin(d['cc']))
        rough = N.m('ADD', rough, N.m('MULTIPLY', cr, .4))
        metal = N.m('MULTIPLY', metal, N.m('SUBTRACT', 1, N.m('MULTIPLY', cr, .8)))
    sombre = N.m('ADD', .45, N.m('MULTIPLY', .55, ao)) if not d['emis'] else 1.
    x = N.vm('SCALE', col)
    N.l(sombre, x.node.inputs['Scale'])
    col = x

    # relief
    bv = N.n('ShaderNodeBevel', samples=4)
    bv.inputs['Radius'].default_value = .0011 * k
    nm = bv.outputs[0]
    if d['bump']:
        b = N.n('ShaderNodeBump')
        b.inputs['Strength'].default_value = min(1, d['bump'])
        b.inputs['Distance'].default_value = .0011 * k * (1 + d['bump'])
        N.l(h, b.inputs['Height'])
        N.l(nm, b.inputs['Normal'])
        nm = b.outputs[0]

    out = N.n('ShaderNodeOutputMaterial', name='SORTIE')
    pr = N.n('ShaderNodeBsdfPrincipled', name='FINAL')
    N.l(col, pr.inputs['Base Color'])
    N.l(metal, pr.inputs['Metallic'])
    N.l(rough, pr.inputs['Roughness'])
    N.l(nm, pr.inputs['Normal'])
    pr.inputs['Alpha'].default_value = d['alpha']
    if d['emis']:
        N.l(col, pr.inputs['Emission Color'])
        N.l(N.m('MULTIPLY', d['emis'], emis), pr.inputs['Emission Strength'])
    for nm_, a in (('COULEUR', col), ('ORM', None), ('GEO', None)):
        em = N.n('ShaderNodeEmission', name=nm_)
        if nm_ != 'COULEUR':
            cb = N.n('ShaderNodeCombineColor')
            for i, q in enumerate((ao, rough, metal) if nm_ == 'ORM' else (ao, ar, 0.)):
                N.l(q, cb.inputs[i])
            a = cb.outputs[0]
        N.l(a, em.inputs[0])
    N.l(pr.outputs[0], out.inputs[0])
    return mat


def sortie(mat, nom):
    t = mat.node_tree
    t.links.new(t.nodes[nom].outputs[0], t.nodes['SORTIE'].inputs[0])
