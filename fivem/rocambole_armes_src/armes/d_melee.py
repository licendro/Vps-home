"""39-44 : mêlée."""
from modele import *
import formes as fo
from . import arme


@arme(39, 'w_rw_gant_fusee', 'Gant-fusée', vue=(.85, -1, .5), k=.7)
def gant_fusee():
    # origine = main ; poing serré vers +X, réacteurs le long de l'avant-bras
    lathe([(0, .062), (.0, .07), (.015, .074), (.12, .066), (.2, .055), (.21, .05), (.21, .044), (.12, .056), (.0, .062)], (-.27, 0, 0), (1, 0, 0), 'peint_rouge', 48)
    for x, r in ((-.245, .0745), (-.17, .071), (-.095, .062)):
        tube((x - .008, 0, 0), (x + .008, 0, 0), r + .003, r - .008, 'or_', seg=48, b=.002)
        for i in radial(14, (x, 0, 0)):
            rivet((0, 0, r + .0025), (0, 0, 1), .003, 'acier_noir')
    # paume et phalanges blindées
    loft([(-.07, 0, 0), (-.03, 0, .002), (.03, 0, .003), (.062, 0, 0)], [(.045, .04), (.055, .046), (.06, .05), (.054, .046)], 'cuir_noir', 3, 32, 8)
    loft([(-.055, 0, .032), (-.01, 0, .046), (.045, 0, .046)], [(.04, .012), (.05, .014), (.052, .014)], 'peint_rouge', 3, 24, 7)
    for i in range(4):
        y = .043 - i * .0287
        q = 1 - abs(i - 1.3) * .05
        for (a, b), r, m in ((((.045, y, .04), (.088 * q + .005, y, .032)), .0165, 'peint_rouge'), (((.09 * q + .004, y, .026), (.092 * q + .004, y, -.016)), .0155, 'peint_rouge'), (((.085 * q, y, -.024), (.05, y, -.03)), .0145, 'cuir_noir')):
            loft([a, V(a).lerp(V(b), .5), b], [(r * .92, r), (r, r * 1.02), (r * .92, r)], m, 2.7, 18, 4, up=(0, 1, 0))
        # poings d'acier
        lathe([(0, .0145), (.006, .0145), (.012, .011), (.026, .003), (.027, 0)], (.104 * q + .003, y, .012), (1, 0, .05), 'or_', 4)
        cyl((.05, y - .0145, .05), (.05, y + .0145, .05), .009, 'acier', seg=18)
    loft([(-.02, -.045, -.01), (.01, -.066, -.022), (.05, -.05, -.036), (.07, -.02, -.036)], [(.016, .017), (.0175, .018), (.0155, .016), (.012, .012)], 'peint_rouge', 2.6, 18, 7)
    # trois réacteurs
    for i, a in enumerate((0, 118, -118)):
        with at(R('X', a)):
            with at(T(-.17, 0, .1), R('Y', 4)):
                lathe([(-.1, .021), (-.085, .029), (-.06, .032), (.05, .031), (.08, .024), (.1, .01), (.104, 0)], (0, 0, 0), (1, 0, 0), 'chrome', 32)
                lathe([(-.075, .016), (-.1, .021), (-.128, .032), (-.13, .031), (-.105, .018), (-.08, .012), (-.08, 0)], (0, 0, 0), (1, 0, 0), 'acier_bleui', 32)
                with os_(f'flamme_{i + 1}', (-.1, 0, 0)):
                    lathe([(0, 0), (.0, .022), (-.03, .02), (-.075, .0105), (-.12, 0)], (-.112, 0, 0), (1, 0, 0), 'lueur_orange', 22)
                    lathe([(0, 0), (.0, .013), (-.03, .012), (-.055, .005), (-.075, 0)], (-.1115, 0, .0), (1, 0, 0), 'lueur_blanche', 18) if False else None
                tube((-.04, 0, 0), (-.02, 0, 0), .0335, .03, 'peint_jaune', seg=32)
                for q in radial(3, (.0, 0, 0), 'X', 60):
                    extr([(-.07, .03), (-.1, .052), (-.075, .052), (-.02, .031)], .003, 'peint_jaune', b=.0008)
                box((0, 0, -.032), (.09, .02, .016), 'acier_noir', .003)
            tuyau([(-.09, .012, .09), (-.05, .02, .082), (-.045, .018, .062)], .0045, 'caoutchouc', 7, 9) if i == 0 else None
        with at(R('X', a)):
            glisse(f'flamme_{i + 1}', (-.05, 0, 0), duree=.6, t=(0, .08, .2, .3, .45, .6, 1), forme=(-.8, 1.4, .7, 1.3, .6, .9, -.8))
    # cadran de poussée et bouton rouge
    manometre((-.03, 0, .066), (-.45, 0, 1), .019, 'or_', (0, 1, 0), .95)
    texte('K.O.', .03, T(-.132, 0, 0) @ R('X', -62), 'or_', .0015, rayon=.0675)
    point('gun_muzzle', (.13, 0, 0))
    point('gun_gripr', (0, 0, 0))


@arme(40, 'w_rw_tronco_double', 'Tronçonneuse double lame', vue=(.4, -1, .4))
def tronco_double():
    # manche central avec deux moteurs opposés
    cyl((-.13, 0, 0), (.13, 0, 0), .019, 'acier_noir', seg=26)
    for i in range(12):
        tore((-.09 + i * .0164, 0, 0), (1, 0, 0), .0195, .0045, 'cuir_rouge', 24, 8)
    tuyau([(-.13, 0, .05), (-.1, 0, .1), (0, 0, .125), (.1, 0, .1), (.13, 0, .05)], .0125, 'caoutchouc', 9, 14)
    for k, r in enumerate((0, 180)):
        with at(R('Z', r)):
            # moteur
            extr([(.12, -.055), (.11, .0), (.125, .06), (.23, .07), (.28, .045), (.285, -.03), (.25, -.06)], .1, ('peint_orange', 'peint_noir')[k], r=.016, b=.01, seg=2)
            for s in mir():
                cyl((.185, .05, .005), (.185, .057, .005), .036, 'acier_noir', seg=36)
                for i in radial(10, (.185, .0575, .005), 'Y'):
                    box((.021, 0, 0), (.019, .003, .004), 'alu', .001)
                cyl((.185, .057, .005), (.185, .063, .005), .008, 'laiton')
            for i in range(6):
                box((.145 + i * .018, 0, .072), (.007, .07, .02), 'alu', .001)
            # pot d'échappement qui crache
            for s in mir():
                tuyau([(.14, .05, -.03), (.12, .075, -.03), (.12, .08, .02), (.105, .085, .06)], .0095, 'chrome', 7, 14)
                sph((.104, .0852, .062), (.006, .006, .004), 'lueur_orange', 12)
            for i, a in enumerate((.03, 0, -.03)):  # griffes d'appui
                lathe([(0, .008), (.02, .005), (.03, 0)], (.284, .02 if i != 1 else -.02, a), (1, 0, 0), 'chrome', 10)
            # lame maison plus large
            fo.lame_chaine(.28, .82, 0, 0, .056, f'chaine_{k + 1}')
            texte(('AÏE', 'OUILLE')[k], .036, T(.7, -.0028, 0), ('peint_rouge', 'peint_orange')[k], .0012)
            texte(('AÏE', 'OUILLE')[k], .036, T(.7, .0028, 0) @ R('Z', 180), ('peint_rouge', 'peint_orange')[k], .0012)
            with os_(f'lanceur_{k + 1}', (.21, -.06, .06)):
                box((.23, 0, .075), (.03, .03, .012), 'peint_rouge', .004)
            vibre(f'lanceur_{k + 1}', .003, duree=.3, n=9)
    # disque-garde
    for x in (-.115, .115):
        cyl((x - .004, 0, 0), (x + .004, 0, 0), .045, 'danger', seg=36, b=.002)
    point('gun_muzzle', (.82, 0, 0))
    point('gun_muzzle_2', (-.82, 0, 0))
    point('gun_gripr', (0, 0, 0))


@arme(41, 'w_rw_marteau_reaction', 'Marteau à réaction', vue=(.9, -1, .3))
def marteau_reaction():
    # manche vertical, tête vers +X, réacteur à l'arrière
    cyl((0, 0, -.32), (0, 0, .5), .0165, 'carbone', seg=28)
    lathe([(0, .017), (.004, .023), (.03, .024), (.036, .018)], (0, 0, .36), (0, 0, 1), 'peint_jaune', 28)
    loft([(0, 0, -.3), (0, 0, -.2), (0, 0, -.1), (0, 0, .02)], [(.021, .021), (.0225, .0225), (.021, .021), (.0225, .0225)], 'caoutchouc', 2, 26, 6)
    for i in range(16):
        tore((0, 0, -.285 + i * .0185), (0, 0, 1), .0222, .0022, 'peint_jaune' if i % 4 == 0 else 'caoutchouc', 24, 6)
    lathe([(0, .02), (.01, .032), (.03, .032), (.045, .015), (.047, 0)], (0, 0, -.31), (0, 0, -1), 'alu', 28)
    # manette des gaz
    with os_('gun_trigger', (.02, 0, .06)):
        loft([(.02, 0, .07), (.045, 0, .05), (.05, 0, .0), (.045, 0, -.04)], [(.006, .004), (.008, .004), (.007, .004), (.004, .002)], 'peint_rouge', 3, 14, 6, up=(0, 1, 0))
    pivote('gun_trigger', 'Y', 14, duree=.8, t=(0, .05, .6, 1), forme=(0, 1, 1, 0))
    with at(T(0, 0, .56)):
        # tête de frappe
        lathe([(.0, .085), (.02, .092), (.05, .092), (.07, .088), (.13, .088), (.14, .098), (.18, .1), (.188, .094), (.19, 0)], (.04, 0, 0), (1, 0, 0), 'acier', 8)
        for q, r in ((.231, .072), (.231, .042)):
            tore((q, 0, 0), (1, 0, 0), r, .0045, 'peint_rouge', 8, 8)
        tube((.105, 0, 0), (.165, 0, 0), .0905, .08, 'danger', seg=8, b=.002)
        # nacelle du réacteur
        lathe([(.06, .06), (.055, .082), (.0, .092), (-.1, .094), (-.2, .082), (-.26, .066), (-.262, .06), (-.2, .07), (-.1, .08), (.0, .08)], (0, 0, 0), (1, 0, 0), 'peint_bleu', 52)
        for x, r in ((-.0, .0935), (-.15, .0905)):
            tube((x - .007, 0, 0), (x + .007, 0, 0), r + .002, r - .008, 'chrome', seg=52, b=.0015)
        for s in mir():  # entrées d'air
            extr([(-.09, -.03), (-.09, .03), (.035, .03), (.05, .0), (.035, -.03)], .03, 'peint_bleu', .1, r=.012, b=.007, seg=2)
            box((.04, .105, 0), (.012, .016, .042), 'noir_mat', .003)
            with at(T(-.13, .088, 0)):
                loft([(-.05, 0, 0), (-.05, .06, 0), (-.075, .1, 0)], [(.065, .005), (.04, .0035), (.02, .002)], 'peint_jaune', 2.6, 16, 6, up=(0, 0, 1))
        extr([(-.2, .08), (-.27, .185), (-.225, .185), (-.07, .09)], .007, 'peint_jaune', b=.002, r=.004)
        with os_('turbine', (-.2, 0, 0)):
            for i in radial(16, (-.215, 0, 0)):
                loft([(0, 0, .018), (0, 0, .04), (.0, 0, .064)], [(.002, .012)] * 3, 'alu', 2.4, 8, 2, up=(1, 1, 0))
            lathe([(.03, .02), (0, .019), (-.05, .008), (-.075, 0)], (-.22, 0, 0), (1, 0, 0), 'acier_noir', 26)
        tourne('turbine', 'X', 5, duree=.8)
        cyl((-.17, 0, 0), (-.175, 0, 0), .072, 'lueur_orange', seg=36)
        with os_('flamme', (-.25, 0, 0)):
            lathe([(0, .056), (-.05, .052), (-.13, .03), (-.21, .012), (-.26, 0)], (-.262, 0, 0), (1, 0, 0), 'lueur_orange', 30)
            for i in range(3):  # anneaux de Mach
                lathe([(-.01, 0), (0, .03 - i * .008), (.01, 0)], (-.3 - i * .055, 0, 0), (1, 0, 0), 'lueur_blanche', 20)
        glisse('flamme', (.23, 0, 0), duree=.8, t=(0, .06, .12, .2, .3, .4, .5, .62, 1), forme=(1, 0, -.12, .08, -.15, .02, -.12, .1, 1))
        # colonne de liaison, durites
        lathe([(0, .055), (.02, .05), (.06, .03), (.1, .026)], (0, 0, -.075), (0, 0, -1), 'acier_noir', 32)
        for s in mir():
            tuyau([(-.06, .07, -.07), (-.05, .05, -.13), (-.02, .025, -.17), (0, .019, -.22)], .006, 'chrome', 8, 10)
        manometre((-.03, -.0, .108), (-.35, 0, 1), .02, 'chrome', (0, 1, 0), .9)
        texte('MACH 2', .034, T(-.075, 0, 0) @ R('X', -42), 'peint_blanc', .0016, rayon=.0935)
    point('gun_muzzle', (.24, 0, .56))
    point('reacteur', (-.27, 0, .56))
    point('gun_gripr', (0, 0, 0))


@arme(42, 'w_rw_fouet', 'Fouet électrique', vue=(.35, -1, .55))
def fouet():
    # manche gainé, bobine Tesla en garde, lanière segmentée qui serpente
    loft([(-.17, 0, 0), (-.12, 0, 0), (-.05, 0, 0), (.03, 0, 0), (.07, 0, 0)], [(.021, .021), (.0175, .0175), (.0195, .0195), (.017, .017), (.02, .02)], 'cuir_noir', 2, 26, 8)
    corde([(-.15 + .2 * t, .0185 * math.cos(t * 50), .0185 * math.sin(t * 50)) for t in np.linspace(0, 1, 90)], .0028, 'cuivre', 1, brins=2)
    lathe([(0, .019), (.008, .029), (.022, .031), (.04, .024), (.05, .012), (.062, .014), (.075, 0)], (-.165, 0, 0), (-1, 0, 0), 'laiton', 30)
    sph((-.243, 0, 0), .014, 'lueur_cyan', 20)
    for s in (0, 120, 240):
        with at(R('X', s)):
            tuyau([(-.21, 0, .024), (-.24, 0, .024), (-.262, 0, .008)], [.004, .0035, .0015], 'laiton', 6, 8)
    lathe([(0, .02), (.004, .034), (.012, .035), (.016, .022), (.05, .02), (.055, .032), (.062, .033), (.068, .02), (.075, .012)], (.065, 0, 0), (1, 0, 0), 'laiton', 34)
    ressort((.08, 0, 0), (.118, 0, 0), .024, .003, 6, 'cuivre', 8, 18)
    with os_('gun_trigger', (-.0, 0, .02)):
        cyl((-.0, 0, .018), (-.0, 0, .025), .009, 'peint_rouge', seg=20)
    pivote('gun_trigger', 'Y', 6, duree=.8, t=(0, .05, .5, 1), forme=(0, 1, 1, 0))
    # lanière : 12 segments articulés en chaîne d'os
    pts = lisse([(.135, 0, 0), (.24, .01, .06), (.38, -.03, .05), (.5, .0, -.06), (.46, .06, -.17), (.3, .05, -.18), (.24, -.02, -.1), (.36, -.09, -.04), (.56, -.08, -.02), (.72, 0, .03), (.86, .04, .0), (.95, .02, -.06)], 8)
    n = len(pts)
    seg = 12
    ctx = []
    for k in range(seg):
        a, b = k * (n - 1) // seg, (k + 1) * (n - 1) // seg
        c = os_(f'laniere_{k + 1:02d}', pts[a])
        c.__enter__()
        ctx.append(c)
        P = pts[a:b + 1]
        r0, r1 = .0105 * (1 - k / seg * .72), .0105 * (1 - (k + 1) / seg * .72)
        corde(P, r0 * 1.02, 'cuir_noir', 2, brins=4, pas=.05)
        fr = reperes(P)
        for j in range(0, len(P), 2):
            tore(P[j], fr[j][0], r0 * .98, r0 * .3, 'laiton' if j % 4 == 0 else 'lueur_cyan', 18, 7)
        forme = math.sin(k * .9)
        _ax = (0, 0, 1) if k % 3 else (0, 1, 0)
        pivote(f'laniere_{k + 1:02d}', _ax, 30 + 10 * abs(forme), duree=.8, t=(0, .06 + k * .035, .16 + k * .035, .3 + k * .035, .9, 1), forme=(0, -.8, 1, -.45, .08, 0))
    # dard : pince électrique
    fin, d = pts[-1], (pts[-1] - pts[-2]).normalized()
    with at(axe(fin, d)):
        sph((.012, 0, 0), .011, 'laiton', 18)
        for i in radial(3, (0, 0, 0)):
            loft([(.012, 0, .006), (.03, 0, .022), (.055, 0, .018), (.07, 0, .003)], [(.0035, .004), (.004, .005), (.003, .004), (.0005, .0005)], 'acier', 3, 10, 6)
        sph((.045, 0, 0), .008, 'foudre', 14)
        rng = random.Random(42)
        for i in range(5):
            a = i * 1.257
            q = [V((.045 + t * .04, math.cos(a) * t * .05 + rng.uniform(-.008, .008), math.sin(a) * t * .05 + rng.uniform(-.008, .008))) for t in (0, .35, .7, 1)]
            tuyau(q, [.0018, .0015, .001, .0004], 'foudre', 1, 5)
    for c in reversed(ctx):
        c.__exit__(None, None, None)
    # arcs sur la garde
    rng = random.Random(1)
    for i in radial(4, (.1, 0, 0), 'X', 20):
        tuyau([(-.028, 0, .034), (-.012, rng.uniform(-.006, .006), .045), (.004, rng.uniform(-.006, .006), .039), (.026, 0, .033)], .0014, 'foudre', 1, 5)
    point('gun_muzzle', (1.0, 0, -.1))
    point('gun_gripr', (-.05, 0, 0))


def _manche_parapluie():
    # crosse en J, corps d'arme à verrou
    loft([(-.02, 0, -.0), (-.1, 0, -.0), (-.155, 0, -.018), (-.18, 0, -.06), (-.16, 0, -.1), (-.115, 0, -.108), (-.09, 0, -.085)], [(.0165, .0165)] * 6 + [(.0175, .0175)], 'acajou', 2, 24, 9)
    lathe([(0, .0165), (.0, .0195), (.008, .0205), (.012, .017), (.012, 0)], (-.092, 0, -.087), (.6, 0, .8), 'or_', 24)
    for x in (-.03, .13):
        tube((x - .01, 0, 0), (x + .01, 0, 0), .0215, .014, 'or_', seg=32, b=.002)
    extr([(-.03, -.02), (-.03, .018), (-.01, .026), (.1, .026), (.125, .018), (.125, -.02), (.08, -.028), (.0, -.028)], .036, 'acier_noir', r=.007, b=.005, seg=2)
    texte('SAVILE Rd', .014, T(.048, -.0182, .002), 'or_', .0006)
    with os_('gun_bolt', (.05, 0, .02)):
        cyl((.0, 0, .022), (.085, 0, .022), .0095, 'chrome', seg=22)
        cyl((.05, -.0, .022), (.05, -.04, .012), .0042, 'chrome', seg=12)
        sph((.05, -.042, .0115), .0085, 'acajou', 18)
    glisse('gun_bolt', (-.05, 0, 0), duree=.8, t=(0, .25, .45, .6, .8, 1), forme=(0, 0, 1, 1, 0, 0))
    detente('or_', 'or_', (.03, 0, -.022), .058, .03)
    loft([(.05, 0, -.03), (.052, 0, -.06), (.06, 0, -.09)], [(.011, .017), (.011, .017), (.012, .018)], 'acier_noir', 4, 16, 3, up=(1, 0, 0))
    lunette(-.02, .055, 'acier_noir', .13, .0115, verre='verre_bleu', pied=False)
    for x in (.02, .055):
        box((x, 0, .034), (.009, .012, .018), 'acier_noir', .0015)


def _toile_parapluie(ouvert, x0, x1):
    """x0 : bague, x1 : sommet."""
    n = 8
    if ouvert:
        Rr, sub = .5, 8
        v, f, col = [], [], []
        A = n * sub
        prof = 9
        for j in range(prof + 1):
            t = j / prof
            for i in range(A):
                a = 2 * pi * i / A
                u = (i % sub) / sub
                creux = 1 - .11 * math.sin(pi * u) * t ** 1.5
                q = Rr * math.sin(t * 1.25) / math.sin(1.25) * creux
                xx = x1 - .2 * (1 - math.cos(t * 1.25)) / (1 - math.cos(1.25)) - .012 * math.sin(pi * u) * t * (1 - t) * 4
                v.append((xx, q * math.cos(a), q * math.sin(a)))
        nv = len(v)
        ep = .006
        v += [(a - ep, b * .995, c * .995) for a, b, c in v]
        for m, par in (('toile_noire', 0), ('cuir_rouge', 1)):
            f = []
            for j in range(prof):
                for i in range(A):
                    if (i // sub) % 2 != par:
                        continue
                    k = (i + 1) % A
                    q = (j * A + i, j * A + k, (j + 1) * A + k, (j + 1) * A + i)
                    f += [q, tuple(z + nv for z in q)[::-1]]
                    if j == prof - 1:
                        f.append(((j + 1) * A + i, (j + 1) * A + k, (j + 1) * A + k + nv, (j + 1) * A + i + nv))
            us = sorted({z for q in f for z in q})
            mp = {z: i for i, z in enumerate(us)}
            ajoute([v[z] for z in us], [tuple(mp[z] for z in q) for q in f], m)
        # plaques de blindage + baleines
        for i in radial(n, (0, 0, 0), 'X', 0):
            P = [(x1 - .2 * (1 - math.cos(t * 1.25)) / (1 - math.cos(1.25)) - .009, 0, Rr * math.sin(t * 1.25) / math.sin(1.25)) for t in np.linspace(0, 1.02, 9)]
            tuyau(P, .0042, 'acier', 2, 8)
            cyl((x0 + .1, 0, .02), P[4], .0035, 'acier', seg=10)
            sph(P[-1], .0085, 'or_', 14)
        for i in radial(n, (0, 0, 0), 'X', 22.5):
            for t, w, h in ((.36, .1, .08), (.68, .19, .1)):
                c = V((x1 - .2 * (1 - math.cos(t * 1.25)) / (1 - math.cos(1.25)) + .001, 0, Rr * math.sin(t * 1.25) / math.sin(1.25) * .965))
                pente = math.degrees(math.atan2(.2 * math.sin(t * 1.25) / (1 - math.cos(1.25)), Rr * math.cos(t * 1.25) / math.sin(1.25)))
                with at(T(*c), R('Y', -pente)):
                    extr([(-w * .36, -h * .5), (-w * .5, h * .5), (w * .5, h * .5), (w * .36, -h * .5)], .006, 'acier_noir', b=.0018, r=.012, M=R('Z', 90))
                    for s in mir():
                        for z in (-h * .3, h * .32):
                            rivet((.003, w * .34, z), (1, 0, 0), .0045, 'laiton')
        # impacts de balles
        rng = random.Random(43)
        cyl((x0 + .09, 0, 0), (x0 + .12, 0, 0), .024, 'or_', seg=28)
    else:
        A, prof = n * 6, 12
        v, f = [], []
        for j in range(prof + 1):
            t = j / prof
            r = .013 + .032 * math.sin(pi * min(1, t * 1.05 + .08)) ** .8 * (1 - t * .35)
            for i in range(A):
                a = 2 * pi * i / A + t * 1.1
                u = (i % 6) / 6
                q = r * (1 + .3 * abs(math.sin(pi * u)) - .1)
                v.append((x0 + (x1 - x0) * t, q * math.cos(a), q * math.sin(a)))
        for m, par in (('toile_noire', 0), ('cuir_rouge', 1)):
            f = [(j * A + i, j * A + (i + 1) % A, (j + 1) * A + (i + 1) % A, (j + 1) * A + i) for j in range(prof) for i in range(A) if (i // 6) % 2 == par]
            us = sorted({z for q in f for z in q})
            mp = {z: i for i, z in enumerate(us)}
            ajoute([v[z] for z in us], [tuple(mp[z] for z in q) for q in f], m)
        with at(T(x0 + (x1 - x0) * .42, 0, 0)):
            tube((-.012, 0, 0), (.012, 0, 0), .0465, .038, 'cuir', seg=32, b=.002)
            box((0, -.047, 0), (.018, .006, .02), 'or_', .002)
        for i in radial(n, (x0, 0, 0), 'X', 0):
            sph((-.004, 0, .021), .0055, 'or_', 12)


@arme(43, 'w_rw_parapluie', 'Parapluie blindé (fusil)', vue=(.5, -1, .3))
def parapluie():
    _manche_parapluie()
    tube((.12, 0, 0), (.78, 0, 0), .0115, .0075, 'acier_bleui', seg=24)
    with os_('gun_barrels', (.12, 0, 0)):  # la toile et l'embout coulissent au recul
        _toile_parapluie(False, .19, .7)
        lathe([(0, .012), (.0, .018), (.012, .019), (.02, .015), (.1, .0135), (.105, .0165), (.118, .0165), (.118, .0078), (.05, .0078)], (.69, 0, 0), (1, 0, 0), 'or_', 28)
    glisse('gun_barrels', (-.05, 0, 0), t=(0, .08, .25, .7, .85, 1), forme=(0, 1, .8, 0, -.08, 0))
    point('gun_muzzle', (.81, 0, 0))
    point('gun_gripr', (-.0, 0, -.02))


@arme(43, 'w_rw_parapluie_ouvert', 'Parapluie blindé (bouclier)', vue=(.8, -1, .3))
def parapluie_ouvert():
    _manche_parapluie()
    tube((.12, 0, 0), (.62, 0, 0), .0115, .0075, 'acier_bleui', seg=24)
    with os_('toile', (.3, 0, 0)):
        _toile_parapluie(True, .3, .56)
    vibre('toile', .004, 'impact', .35)
    tourne('toile', 'X', 1, 'tir', 1.)
    lathe([(0, .012), (.0, .02), (.012, .021), (.02, .015), (.1, .0135), (.105, .0165), (.118, .0165), (.118, .0078), (.05, .0078)], (.55, 0, 0), (1, 0, 0), 'or_', 28)
    point('gun_muzzle', (.68, 0, 0))
    point('gun_gripr', (-.0, 0, -.02))


@arme(44, 'w_rw_guitare', 'Guitare lance-flammes', vue=(.45, -1, .35))
def guitare():
    # guitare métal en flammes ; manche = canon (vers +X), origine sous la caisse
    corps = [(-.3, .0, .02), (-.36, .13, .03), (-.3, .205, .02), (-.19, .15, .04), (-.06, .13, .04), (.05, .2, .012), (.075, .185, .01), (.045, .08, .02), (.07, .045, .005), (.07, -.045, .005), (.045, -.075, .02), (.1, -.175, .01), (.078, -.195, .012), (-.05, -.125, .04), (-.18, -.15, .04), (-.3, -.215, .02), (-.36, -.14, .03)]
    corps = [(x, z, r) for x, z, r in corps]
    extr(corps, .042, 'peint_noir', b=.006, seg=2, r=.02)
    ins = [(-.17 + (x + .17) * .9, z * .88, r) for x, z, r in corps]
    extr(ins, .0445, 'peint_rouge', b=.002, r=.02)
    ins2 = [(-.17 + (x + .17) * .8, z * .74, r) for x, z, r in corps]
    # flammes peintes en relief
    for s in (-1, 1):
        with at(T(0, s * .0215, 0)):
            for i in range(9):
                a = -.3 + i * .038
                h = (.1, .13, .08, .06, .055, .05, .055, .07, .09)[i]
                for u in (1, -1):
                    extr([(a, u * .02), (a + .02, u * h * .55), (a - .012, u * h * 1.05), (a + .042, u * h * .6), (a + .05, u * .02)][::u], .003, 'peint_orange' if i % 2 else 'peint_jaune', b=.0008, r=.006)
    # chevalet, micros crâne, boutons
    F = -.0235
    extr([(-.235, -.045), (-.235, .045), (-.205, .045), (-.205, -.045)], .01, 'chrome', F, r=.004, b=.002)
    for x in (-.14, -.04):
        extr([(x - .017, -.046), (x - .017, .046), (x + .017, .046), (x + .017, -.046)], .012, 'plastique_noir', F, r=.006, b=.002)
        for i in range(6):
            cyl((x, F - .006, -.0325 + i * .013), (x, F - .0075, -.0325 + i * .013), .0035, 'chrome', seg=12)
    for i, (x, z, m) in enumerate(((-.27, -.105, 'chrome'), (-.225, -.1, 'chrome'), (-.18, -.094, 'peint_rouge'))):
        lathe([(0, .013), (.004, .013), (.006, .011), (.014, .0095), (.015, 0)], (x, F + .002, z), (0, -1, 0), m, 24)
    with os_('vibrato', (-.215, -.03, .04)):
        tuyau([(-.21, -.03, .035), (-.2, -.045, .05), (-.13, -.055, .062), (-.08, -.052, .055)], .003, 'chrome', 7, 10)
        cyl((-.095, -.0525, .058), (-.075, -.0518, .054), .0052, 'peint_blanc', seg=16)
    pivote('vibrato', 'X', 24, duree=.6, t=(0, .15, .3, .45, .6, 1), forme=(0, 1, -.6, .8, -.3, 0))
    # manche-canon
    loft([(.03, .004, 0), (.3, .003, 0), (.62, .003, 0)], [(.029, .015), (.027, .013), (.024, .012)], 'acajou', 2.6, 22, 5, up=(0, -1, 0))
    box((.33, -.0135, 0), (.62, .007, .054), 'laque_noire', .0015, None, .86 if False else 1, 1)
    for i in range(19):
        x = .62 - .58 * (1 - 2 ** (-i / 12)) / (1 - 2 ** (-18 / 12)) if i else .62
        box((x, -.0175, 0), (.0018, .0025, .052), 'chrome', .0005)
        if i in (3, 5, 7, 9, 12, 15, 17):
            with at(T(x + .012, -.0172, 0), R('Y', 45)):
                box((0, 0, 0), (.0095, .0016, .0095), 'lueur_orange' if i == 12 else 'ivoire', .0003)
    with os_('cordes', (-.2, -.026, 0)):
        for i in range(6):
            z = -.022 + i * .0088
            cyl((-.215, -.0305, z * 1.25), (.655, -.0215, z * .92), .0007 + i * .00016, 'laiton' if i > 2 else 'acier', seg=6, b=0)
    vibre('cordes', .003, duree=.6)
    # tête = gueule de dragon en flammes
    with at(T(.7, -.0, 0)):
        extr([(-.06, -.026), (-.06, .026), (-.02, .045), (.06, .05), (.1, .035), (.07, .02), (.13, .008), (.13, -.008), (.07, -.02), (.1, -.035), (.06, -.05), (-.02, -.045)], .028, 'peint_noir', 0, .005, .006, seg=2)
        for i in range(3):
            for s in (1, -1):
                x = -.02 + i * .034
                cyl((x, 0, s * .04), (x, 0, s * .062), .0035, 'chrome', seg=12)
                sph((x, 0, s * .068), (.0095, .005, .008), 'chrome', 14)
                cyl((x, -.012, s * .024), (x, -.022, s * .024), .0042, 'chrome', seg=14)
    for s in mir():
        tube((.55, .028, 0), (.84, .028, 0), .0135, .0095, 'acier_bleui', seg=22)
        lathe([(0, .0135), (.01, .02), (.05, .024), (.06, .022), (.06, .017), (.01, .009)], (.82, .028, 0), (1, 0, 0), 'cuivre', 26, True)
        for q in radial(6, (.855, .028, 0)):
            cyl((0, 0, .0235), (0, 0, .025), .003, 'noir_mat', seg=8)
    with os_('flamme', (.87, 0, 0)):
        for s in mir():
            lathe([(0, 0), (0, .009), (.02, .012), (.045, .006), (.07, 0)], (.865, .028, 0), (1, 0, 0), 'lueur_orange', 18)
    glisse('flamme', (.06, 0, 0), duree=.6, t=(0, .1, .3, .5, .7, 1), forme=(0, 1, .4, 1, .5, 0))
    # bonbonnes de carburant derrière la caisse
    for z in (-.055, .055):
        with at(T(-.15, .052, z)):
            lathe([(-.11, 0), (-.108, .02), (-.09, .032), (.09, .032), (.105, .022), (.115, .01), (.13, .01), (.13, 0)], (0, 0, 0), (1, 0, 0), 'peint_rouge' if z > 0 else 'peint_jaune', 32)
            for x in (-.06, .055):
                tube((x - .008, 0, 0), (x + .008, 0, 0), .035, .031, 'chrome', seg=32)
        tuyau([(-.02, .052, z), (.05, .06, z * .8), (.2, .045, z * .5), (.4, .034, z * .35), (.56, .03, 0)], .0055, 'caoutchouc', 9, 10)
    manometre((-.15, .088, .0), (0, 1, .1), .02, 'chrome', (0, 0, 1), .85)
    # sangle cloutée
    loft([(-.35, .01, .13), (-.36, .1, .22), (-.15, .17, .3), (.05, .1, .27), (.06, .015, .19)], [(.024, .003)] * 5, 'cuir_noir', 4, 12, 9, up=(1, 0, 0))
    for i, m in le_long([(-.35, .01, .13), (-.36, .1, .22), (-.15, .17, .3), (.05, .1, .27), (.06, .015, .19)], 18, up=(1, 0, 0)):
        with at(m):
            for z in (-1, 1):
                lathe([(0, .005), (.009, 0)], (0, 0, 0), (0, z, 0), 'chrome', 8) if False else None
    with os_('gun_trigger', (-.16, -.045, 0)):
        with at(T(-.09, -.04, -.0), R('Y', 20)):  # médiator
            extr([(-.014, .012), (.014, .012), (0, -.018)], .002, 'plastique_jaune', r=.007, b=.0006)
    glisse('gun_trigger', (0, 0, -.06), duree=.6, t=(0, .1, .25, .4, .55, .7, 1), forme=(0, 1, -.3, 1, -.3, 1, 0))
    point('gun_muzzle', (.89, 0, 0))
    point('gun_gripr', (-.1, 0, 0))
