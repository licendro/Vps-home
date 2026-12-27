"""29-38 : absurde."""
from modele import *
import formes as fo
from . import arme


def crosse(mat, plaque, x=-.13, z=.06, L=.2, h=.055, w=.022):
    loft([(x, 0, z), (x - L * .42, 0, z - .016), (x - L * .95, 0, z - .038)], [(w * .85, .024), (w * .7, .021), (w, h)], mat, 2.7, 26, 8)
    loft([(x - L * .94, 0, z - .038), (x - L * 1.04, 0, z - .041)], [(w * 1.05, h * 1.04)] * 2, plaque, 2.7, 26, 2)


@arme(29, 'w_rw_lance_poulets', 'Lance-poulets', vue=(.75, -1, .42))
def lance_poulets():
    rng = random.Random(29)
    # nid à l'arrière avec œufs, tube-poulailler grillagé, poulet prêt à partir
    lathe([(0, .02), (.0, .062), (.012, .07), (.03, .07), (.04, .064), (.04, .02)], (-.1, 0, .11), (1, 0, 0), 'peint_rouge', 44)
    for i in radial(14, (-.06, 0, .11)):
        box((.17, 0, .092), (.34, .022, .008), 'peint_creme' if i % 2 else 'bois_clair', .0025)
    for x in (-.045, .1, .27):
        tube((x - .012, 0, .11), (x + .012, 0, .11), .1025, .093, 'peint_rouge', seg=44, b=.002)
        for i in radial(14, (x, 0, .11)):
            rivet((0, 0, .102), (0, 0, 1), .0035, 'laiton')
    # bouche évasée en corolle de planches
    for i in radial(14, (.28, 0, .11)):
        box((.04, 0, .102), (.09, .026, .008), 'peint_rouge' if i % 2 else 'peint_creme', .0025, R('Y', -22))
    tube((.352, 0, .11), (.364, 0, .11), .124, .11, 'laiton', seg=48, b=.003)
    # paille qui dépasse
    for _ in range(70):
        a, q = rng.uniform(0, 6.28), rng.uniform(.06, .1)
        p = V((rng.uniform(.27, .33), q * math.cos(a), .11 + q * math.sin(a)))
        d = V((rng.uniform(.03, .08), math.cos(a) * rng.uniform(.0, .05), math.sin(a) * rng.uniform(.0, .05)))
        tuyau([p, p + d * .6 + V((0, 0, .004)), p + d], .0015, 'or_' if False else 'bois_clair', 2, 5)
    with os_('poulet', (.2, 0, .05)):
        with at(T(.29, 0, -.005), S(.62)):
            fo.poulet(5500, True)
    glisse('poulet', (4, 0, 0), duree=1.2, t=(0, .06, .3, .301, .55, .8, 1), forme=(0, -.008, 1, -.06, -.06, 0, 0))
    # toit de poulailler + œufs au plat
    for s in mir():
        with at(T(.08, 0, .285), R('X', 38)):
            for i in range(4):
                box((0, -.012 - i * .021, -.004 + i * .002), (.26, .024, .006), 'peint_rouge', .0015)
    box((.08, 0, .288), (.27, .014, .01), 'peint_creme', .002)
    for x in (-.03, .19):
        extr([(-.055, 0), (-.055, .02), (0, .062), (.055, .02), (.055, 0)], .008, 'peint_creme', 0, .001, 0, [cercle(0, .024, .013)], T(x, 0, .215) @ R('Z', 90))
        cyl((x, 0, .2), (x, 0, .23), .012, 'chene')
    # girouette coq
    with os_('girouette', (.08, 0, .29)):
        cyl((.08, 0, .29), (.08, 0, .35), .0025, 'fonte')
        with at(T(.08, 0, .35)):
            extr([(-.045, 0), (-.03, .022), (-.05, .045), (-.028, .05), (-.012, .026), (.008, .028), (.012, .045), (.018, .052), (.026, .048), (.036, .042), (.027, .038), (.024, .02), (.01, .002), (.004, -.006), (-.01, -.004)], .004, 'fonte', r=.003, b=.001)
    tourne('girouette', 'Z', 1, duree=1.2)
    # pondoir : barillet d'œufs
    with os_('gun_magazine', (.03, 0, .0)):
        cyl((-.0, 0, -.005), (.06, 0, -.005), .012, 'laiton')
        for i in radial(6, (.03, 0, -.005)):
            tore((0, 0, .034), (1, 0, 0), .017, .0032, 'laiton', 20, 6)
            sph((0, 0, .034), (.024, .0165, .0165), 'mie' if i % 2 else 'ivoire', 20)
    pivote('gun_magazine', 'X', 60, duree=1.2, t=(0, .3, .55, 1), forme=(0, 0, 1, 1))
    box((.185, -.104, .105), (.13, .008, .05), 'peint_creme', .003)
    for x in (.13, .24):
        rivet((x, -.108, .105), (0, -1, 0), .004, 'laiton')
    texte('COT-COT', .025, T(.185, -.1085, .105), 'peint_rouge', .002)
    poignee('chene', 'laiton', .105, 14, .0165, (-.05, 0, .045))
    detente('laiton', 'laiton', (-.004, 0, .034))
    lathe([(0, .013), (.01, .018), (.08, .016), (.09, 0)], (.2, 0, .02), (.12, 0, -1), 'chene', 24)
    crosse('chene', 'peint_rouge', -.09, .1, .23)
    point('gun_muzzle', (.4, 0, .11))
    point('gun_gripr', (-.06, 0, .0))


@arme(30, 'w_rw_canon_pasteques', 'Canon à pastèques', vue=(.75, -1, .4))
def canon_pasteques():
    # tube-pastèque découpé, trémie avec trois pastèques, tranches en hausse
    lathe([(0, 0), (.0, .03), (.02, .064), (.06, .082), (.14, .088), (.22, .08), (.27, .07)], (-.13, 0, .1), (1, 0, 0), 'pasteque', 52)
    lathe([(0, .066), (.0, .076), (.012, .079), (.03, .073), (.2, .07), (.235, .078), (.26, .094), (.275, .1)], (.13, 0, .1), (1, 0, 0), 'pasteque', 52)
    lathe([(0, .1), (.006, .1), (.006, .092)], (.405, 0, .1), (1, 0, 0), 'zeste', 52)
    lathe([(.004, .093), (.004, .072), (-.05, .062), (-.12, .058), (-.12, 0)], (.407, 0, .1), (1, 0, 0), 'chair_pasteque', 52)
    for i in radial(11, (.4, 0, .1)):
        sph((.007, 0, .083), (.0025, .003, .006), 'laque_noire', 10)
    for x, r in ((.1, .0775), (.14, .08), (.3, .0745)):
        tube((x - .009, 0, .1), (x + .009, 0, .1), r + .005, r - .01, 'chrome', seg=52, b=.002)
    # trémie
    with at(T(-.0, 0, .175)):
        lathe([(0, .04), (.02, .045), (.06, .09), (.095, .118), (.105, .12), (.105, .112), (.06, .08), (.02, .034)], (0, 0, 0), (0, 0, 1), 'peint_vert', 8)
        tore((0, 0, .104), (0, 0, 1), .117, .005, 'chrome', 8, 10)
        for i, (x, y, z, r) in enumerate(((.045, -.03, .1, .055), (-.05, -.02, .105, .052), (.0, .045, .112, .056), (-.0, -.005, .165, .05))):
            with os_(f'pasteque_{i + 1}', (x, y, z + .175)):
                with at(T(x, y, z), R('Z', i * 70), R('Y', i * 25 - 20)):
                    fo.pasteque(r * .92)
            vibre(f'pasteque_{i + 1}', .014, duree=.8, n=10)
        for i in radial(4, (0, 0, 0), 'Z', 45):
            cyl((.05, 0, -.02), (.085, 0, .06), .004, 'chrome', seg=10)
    # pastèque engagée dans la gueule : elle part, la suivante monte du fond
    with os_('gun_magazine', (.35, 0, .1)):
        with at(T(.35, 0, .1)):
            fo.pasteque(.05)
    glisse('gun_magazine', (3, 0, 0), duree=.8, t=(0, .03, .3, .301, .6, .85, 1), forme=(0, -.003, 1, -.09, -.09, .004, 0))
    # couteau-guillotine, tranche en hausse, cuillère
    with at(T(.33, 0, .245)):
        fo.tranche(.05, .013)
    cyl((.33, 0, .17), (.33, 0, .2), .004, 'chrome')
    with os_('piston', (-.13, 0, .1)):
        cyl((-.2, 0, .1), (-.11, 0, .1), .016, 'chrome', seg=26)
        lathe([(0, .02), (.006, .036), (.02, .038), (.026, .03), (.026, 0)], (-.2, 0, .1), (-1, 0, 0), 'peint_rouge', 36)
        for a in radial(3, (-.215, 0, .1)):
            sph((0, 0, .03), .009, 'chrome', 14)
    glisse('piston', (.055, 0, 0), duree=.8)
    # embase, poignées en écorce
    extr([(-.11, .005), (-.12, .03), (.3, .03), (.32, .015), (.28, .0)], .05, 'peint_vert', r=.008, b=.005, seg=2)
    for x in (-.06, .06, .19):
        box((x, 0, .024), (.024, .06, .036), 'chrome', .003)
    poignee('pasteque', 'chair_pasteque', .105, 14, .0165, (-.04, 0, .01))
    detente('chair_pasteque', 'chrome', (.006, 0, 0))
    lathe([(0, .013), (.01, .018), (.08, .017), (.09, 0)], (.22, 0, .005), (.12, 0, -1), 'pasteque', 24)
    crosse('peint_vert', 'chair_pasteque', -.12, .06, .22)
    # vrilles et feuilles
    for s in mir():
        tuyau([(-.05, .07, .15), (-.09, .1, .17), (-.13, .09, .2), (-.12, .06, .22), (-.1, .07, .2), (-.115, .085, .19)], [.004, .0035, .003, .0025, .002, .001], 'feuille', 7, 7)
        for x, z, a in ((-.06, .165, 30), (.09, .185, -20)):
            with at(T(x, .05, z), R('Z', 60 + a), R('Y', -30)):
                loft([(0, 0, 0), (.02, 0, .006), (.045, 0, .006), (.07, 0, -.004)], [(.002, .001), (.022, .0016), (.018, .0014), (.001, .0005)], 'feuille', 2, 14, 6)
    texte('SPLASH', .036, T(-.03, 0, .1) @ R('X', 6), 'peint_blanc', .002, rayon=.0875)
    point('gun_muzzle', (.43, 0, .1))
    point('gun_gripr', (-.05, 0, -.03))


@arme(31, 'w_rw_lance_tronco', 'Lance-tronçonneuses', vue=(.75, -1, .45))
def lance_tronco():
    # arbalète industrielle : rail en I, bras à ressorts, tronçonneuse engagée + chargeur de deux
    extr([(-.28, .0), (-.28, .05), (.4, .05), (.42, .035), (.42, .015), (.4, .0)], .06, 'danger', r=.004, b=.004)
    for z in (.0, .05):
        box((.06, 0, z), (.68, .085, .009), 'acier_noir', .002)
    for i in range(6):
        for s in mir():
            boulon((-.22 + i * .11, .038, .0545), (0, 0, 1), .004, 'acier')
    for s in mir():
        box((.08, .036, .066), (.62, .008, .016), 'acier', .001)
        # bras de bande : lames de ressort
        b = 'bras_' + ('d' if s > 0 else 'g')
        with os_(b, (.34, .04, .025)):
            for k in range(3):
                q = 1 - k * .22
                loft([(.34, .04, .012 + k * .011), (.35, .04 + .13 * q, .012 + k * .011), (.3, .04 + .25 * q, .012 + k * .011)], [(.012, .0045)] * 3, 'acier_bleui' if k else 'peint_rouge', 4, 10, 8, up=(0, 0, 1))
            cyl((.295, .285, .0), (.295, .285, .045), .013, 'laiton', seg=20)
        pivote(b, 'Z', -14, duree=1.3, t=(0, .04, .1, .16, .8, 1), forme=(0, -.6, .15, 0, 0, 0))
        tuyau([(.295, .285, .03), (.1, .15, .045), (-.1, .03, .062)], .0042, 'acier_noir', 2, 8)
        cyl((.34, .03, -.005), (.34, .03, .06), .022, 'fonte', seg=24, b=.003)
        boulon((.34, .03, .06), (0, 0, 1), .011, 'laiton')
    with os_('chariot', (-.1, 0, .065)):
        box((-.1, 0, .068), (.07, .07, .018), 'fonte', .003)
        box((-.13, 0, .1), (.014, .06, .06), 'fonte', .003)
    glisse('chariot', (.36, 0, 0), duree=1.3, t=(0, .05, .5, .8, 1), forme=(0, 1, 1, 0, 0))
    with os_('tronco', (.05, 0, .14)):
        with at(T(.04, 0, .145)):
            fo.tronconneuse()
        glisse('tronco', (4, 0, .2), duree=1.3, t=(0, .05, .25, .251, .8, .92, 1), forme=(0, .09, 1, -.0, 0, 0, 0))
    # carburant : bidon + durites
    with at(T(-.2, 0, .13)):
        extr([(-.06, -.07), (-.06, .06), (-.035, .085), (.05, .085), (.05, -.07)], .1, 'peint_rouge', r=.01, b=.007, seg=2)
        for s in mir():
            for a in (42, -42):
                box((-.005, -.051, .0), (.13, .005, .012), 'peint_rouge', .002, R('Y', a))
        cyl((-.03, .0, .08), (-.045, 0, .105), .014, 'laiton')
        texte('98', .04, T(-.005, -.0535, .0), 'peint_jaune', .0012)
    for s in mir():
        tuyau([(-.16, .03, .17), (-.1, .06, .16), (-.06, .055, .13)], .005, 'verre_ambre', 7, 10)
    # gants d'accroche, poignées
    poignee('caoutchouc', 'danger', .105, 14, .0165, (-.06, 0, -.004))
    detente('peint_rouge', 'acier_noir', (-.014, 0, -.014))
    lathe([(0, .013), (.01, .018), (.08, .017), (.09, 0)], (.22, 0, -.003), (.12, 0, -1), 'caoutchouc', 24)
    loft([(-.27, 0, .025), (-.33, 0, .01), (-.4, 0, -.01)], [(.02, .022), (.018, .024), (.022, .055)], 'danger', 3, 22, 8)
    loft([(-.395, 0, -.01), (-.415, 0, -.012)], [(.024, .058)] * 2, 'caoutchouc', 3, 22, 2)
    chaine([(-.27, .035, .0), (-.2, .05, -.07), (-.05, .055, -.1), (.12, .05, -.06), (.2, .035, .0)], 'acier', .024, .0027)
    point('gun_muzzle', (.55, 0, .145))
    point('gun_gripr', (-.07, 0, -.04))


@arme(32, 'w_rw_bazooka', 'Bazooka à confettis', vue=(.75, -1, .42))
def bazooka():
    rng = random.Random(32)
    noms = ('rouge', 'bleu', 'jaune', 'vert', 'rose', 'violet', 'orange')
    # tube rayé, festons, nœud géant, paquet-cadeau chargeur
    tube((-.36, 0, .1), (.42, 0, .1), .066, .058, 'rayures_cirque', seg=52)
    lathe([(0, .058), (.0, .068), (.02, .076), (.09, .12), (.1, .124), (.106, .12), (.1, .112), (.03, .066), (.02, .058)], (.4, 0, .1), (1, 0, 0), 'peint_jaune', 52, True)
    for i in radial(16, (.4, 0, .1)):
        sph((.103, 0, .1205), .008, ('lueur_blanche', 'lueur_rouge', 'lueur_cyan', 'lueur_verte')[i % 4], 12)
    lathe([(0, .068), (0, .076), (-.05, .1), (-.06, .1), (-.06, .092), (-.01, .058)], (-.35, 0, .1), (1, 0, 0), 'peint_jaune', 52, True)
    for x in (-.28, -.02, .3):
        tube((x - .011, 0, .1), (x + .011, 0, .1), .0705, .064, 'peint_violet', seg=52, b=.002)
    # confettis et serpentins jaillissant
    with os_('confettis', (.45, 0, .1)):
        for i in range(170):
            a = rng.uniform(0, 6.28)
            x = rng.uniform(.0, 1) ** .8
            q = rng.uniform(0, .075 + .06 * x)
            with at(T(.44 + x * .2, q * math.cos(a), .1 + q * math.sin(a)), Euler([rng.uniform(0, 6) for _ in range(3)]).to_matrix().to_4x4()):
                box((0, 0, 0), (rng.uniform(.008, .015), rng.uniform(.006, .01), .0008), 'confetti_' + rng.choice(noms), 0)
        for i, c in enumerate(('rose', 'vert', 'bleu', 'jaune', 'rouge')):
            a = i * 1.257 + .3
            d = V((1, math.cos(a) * .55, math.sin(a) * .55)).normalized()
            m = axe((.42, 0, .1), d)
            with at(m):
                loft([(.05 + t * .22, .016 * math.cos(t * 16), .016 * math.sin(t * 16)) for t in np.linspace(0, 1, 34)], [(.0055, .0006)] * 34, 'confetti_' + c, 3, 8, 1, up=(1, .01, 0))
    glisse('confettis', (1.6, 0, .1), duree=1., t=(0, .15, .16, .7, 1), forme=(0, 1, -.16, -.16, 0))
    # nœud géant
    with at(T(.12, 0, .168)):
        for s in mir():
            loft([(0, 0, .004), (.0, .035, .034), (.0, .075, .03), (.0, .07, .002), (.0, .0, .004)], [(.012, .004), (.026, .0035), (.03, .0035), (.024, .0035), (.012, .004)], 'peint_rose', 3, 16, 9, up=(1, 0, 0))
            loft([(0, .005, .0), (.02, .03, -.004), (.05, .052, -.026)], [(.01, .002), (.014, .002), (.017, .002)], 'peint_rose', 4, 12, 6, up=(0, 0, 1))
        sph((0, 0, .009), (.017, .013, .013), 'peint_rose', 20)
    # cadeau-chargeur
    with os_('gun_magazine', (-.14, 0, .2)):
        box((-.14, 0, .215), (.12, .1, .1), 'peint_turquoise', .005)
        box((-.14, 0, .268), (.13, .11, .022), 'peint_turquoise', .004)
        for a, b in (((.133, .024, .126), 0), ((.024, .113, .126), 0)):
            box((-.14, 0, .2175), a, 'peint_jaune', .002)
        for i in radial(6, (-.14, 0, .28), 'Z', 20):
            loft([(.004, 0, 0), (.026, 0, .03), (.048, 0, .022), (.03, 0, .002), (.004, 0, .001)], [(.004, .001), (.009, .0012), (.011, .0012), (.009, .0012), (.004, .001)], 'peint_jaune', 3, 10, 7, up=(0, 1, 0))
    pivote('gun_magazine', 'Y', -12, duree=1., t=(0, .1, .25, .4, 1), forme=(0, 1, -.4, .15, 0))
    # sifflet langue-de-belle-mère côté droit
    with at(T(.2, -.075, .13)):
        tuyau([(.0, 0, 0), (.1, -.004, .01), (.16, -.006, .015)], .007, 'plastique_vert', 5, 12)
        n = 26
        loft([(.16 + (.022 * (1 - t * .75)) * math.sin(t * 13), -.006, .037 - (.022 * (1 - t * .75)) * math.cos(t * 13)) for t in np.linspace(0, 1, n)], [(.008, .0015)] * n, 'confetti_orange', 3, 10, 1, up=(0, 1, 0))
    tube((-.06, 0, .1), (.13, 0, .1), .068, .06, 'peint_creme', seg=52)
    texte('FÊTE!', .052, T(.062, 0, .1) @ R('X', 0), 'peint_violet', .003, rayon=.0675)
    texte('FÊTE!', .052, T(.062, 0, .1) @ R('Z', 180), 'peint_violet', .003, rayon=.0675)
    # épaulière + poignées
    loft([(-.24, 0, .034), (-.16, 0, .02), (-.08, 0, .034)], [(.045, .012), (.052, .016), (.045, .012)], 'cuir_rouge', 3, 20, 8, up=(0, 0, 1))
    box((.06, 0, .03), (.18, .04, .02), 'peint_violet', .004)
    poignee('peint_violet', 'peint_jaune', .105, 14, .0165, (.02, 0, .025))
    detente('peint_jaune', 'peint_jaune', (.066, 0, .013))
    lathe([(0, .013), (.01, .018), (.08, .017), (.09, 0)], (.26, 0, .036), (.12, 0, -1), 'peint_violet', 24)
    point('gun_muzzle', (.52, 0, .1))
    point('gun_gripr', (.01, 0, -.015))


@arme(33, 'w_rw_canon_vaches', 'Canon à vaches', vue=(.85, -1, .4))
def canon_vaches():
    with at(S(1.2)):
        # silo à lait en guise de tube, vache qui passe la tête, bottes de foin, bidons
        lathe([(-.4, 0), (-.395, .06), (-.36, .125), (-.3, .152), (-.29, .152), (.3, .152), (.33, .165), (.36, .172), (.37, .17), (.37, .158), (.3, .14), (.0, .138), (.0, 0)], (0, 0, .19), (1, 0, 0), 'alu', 60)
        for x in (-.28, -.13, .02, .17, .3):
            tube((x - .01, 0, .19), (x + .01, 0, .19), .1585, .148, 'peint_bleu', seg=60, b=.002)
            for i in radial(20, (x, 0, .19)):
                rivet((0, 0, .158), (0, 0, 1), .0042, 'chrome')
        # vache miniature engagée
        with os_('vache', (.1, 0, .1)):
            with at(T(.31, 0, .06), S(.148)):
                fo.vache(9000, False)
        glisse('vache', (6, 0, 0), duree=1.6, t=(0, .05, .3, .301, .6, .85, 1), forme=(0, -.008, 1, -.06, -.06, 0, 0))
        # toit rouge de grange avec girouette, foin
        for s in mir():
            with at(T(-.1, 0, .41), R('X', 32)):
                for i in range(5):
                    box((0, -.014 - i * .025, -.005 + i * .002), (.3, .028, .008), 'peint_rouge', .002)
        extr([(-.08, -.06), (-.08, -.01), (0, .05), (.08, -.01), (.08, -.06)], .27, 'peint_rouge', 0, .002, 0, (), T(-.1, 0, .355) @ R('Z', 90))
        with at(T(.0375, 0, .33)):
            for a in (40, -40):
                box((0, 0, .015), (.005, .085, .01), 'peint_blanc', .001, R('X', a))
            for y, z, w, h in ((0, .05, .075, .008), (0, -.02, .075, .008), (.036, .015, .008, .075), (-.036, .015, .008, .075)):
                box((.001, y, z), (.006, w, h), 'peint_blanc', .001)
        # bidons de lait sur les flancs
        for s in mir():
            with at(T(-.18, .19, .1)):
                lathe([(0, 0), (0, .038), (.01, .042), (.1, .042), (.125, .028), (.145, .026), (.15, .034), (.165, .035), (.172, .02), (.172, 0)], (0, 0, 0), (0, 0, 1), 'chrome', 36)
                tuyau([(0, .026, .13), (0, .055, .125), (0, .055, .09), (0, .04, .08)], .004, 'chrome', 6, 8)
                tuyau([(0, 0, .17), (.03, -.02, .21), (.08, -.05, .2), (.12, -.06, .15)], .007, 'caoutchouc', 8, 12)
                texte('LAIT', .024, T(0, 0, .055) @ R('Y', 90) @ R('X', 0), 'peint_bleu', .001, rayon=.0425) if False else None
            # clôture-poignée et châssis
            extr([(-.3, .0), (-.32, .06), (-.2, .07), (.22, .07), (.28, .05), (.26, .0)], .03, 'chene', -.1, r=.012, b=.005, seg=2)
            for x in (-.26, -.02, .2):
                boulon((x, -.116, .035), (0, -1, 0), .009, 'fonte')
        texte('MEUH', .046, T(.095, 0, .19) @ R('X', -6), 'peint_noir', .003, rayon=.1515)
        texte('MEUH', .046, T(.095, 0, .19) @ R('Z', 180) @ R('X', -6), 'peint_noir', .003, rayon=.1515)
        box((-.02, 0, .035), (.5, .17, .025), 'chene', .004)
        # compteur de pression agricole + klaxon-cloche
        manometre((-.33, -.1, .27), (-.4, -1, .5), .028, 'laiton', (0, 0, 1), .8)
        with os_('cloche', (.26, 0, .0)):
            with at(T(.24, 0, .02), S(.55)):
                lathe([(0, .02), (.01, .05), (.04, .065), (.12, .085), (.135, .092), (.135, .082), (.03, .05), (.03, 0)], (0, 0, 0), (0, 0, -1), 'laiton', 32)
                sph((0, 0, -.13), .024, 'fonte', 14)
        pivote('cloche', 'Y', 28, duree=1.6, t=(0, .06, .15, .25, .36, .5, .7, 1), forme=(0, 1, -.8, .6, -.4, .2, -.1, 0))
    poignee('chene', 'fonte', .105, 14, .0165, (-.06, 0, .018))
    detente('peint_rouge', 'fonte', (-.014, 0, .008))
    lathe([(0, .015), (.012, .02), (.085, .018), (.095, 0)], (.14, 0, .02), (.12, 0, -1), 'chene', 24)
    loft([(-.4, -.03, .1), (-.43, 0, .1), (-.4, .03, .1)], [(.03, .012)] * 3, 'cuir', 3, 16, 5, up=(0, 0, 1)) if False else None
    loft([(-.33, 0, .1), (-.41, 0, .07), (-.48, 0, .05)], [(.03, .03), (.026, .035), (.03, .07)], 'chene', 2.7, 24, 8)
    loft([(-.475, 0, .05), (-.5, 0, .047)], [(.032, .073)] * 2, 'cuir', 2.7, 24, 2)
    point('gun_muzzle', (.66, 0, .23))
    point('gun_gripr', (-.07, 0, -.02))


@arme(34, 'w_rw_fusil_abeilles', 'Fusil à abeilles', vue=(.7, -1, .4))
def fusil_abeilles():
    rng = random.Random(34)
    # ruche de paille, alvéoles de laiton, miel en bonbonne
    with at(T(-.02, 0, .11)):
        for i, r in enumerate((.052, .068, .078, .083, .083, .078, .068, .053, .034, .014)):
            corde([(r * math.cos(a), r * math.sin(a), i * .0168) for a in np.linspace(0, 2 * pi, 25)], .0105, 'chanvre', 1, .05)
        lathe([(-.005, 0), (0, .05), (.03, .075), (.08, .078), (.12, .06), (.15, .03), (.16, 0)], (0, 0, 0), (0, 0, 1), 'chanvre', 30)
        for s in mir():
            tore((.0, -.083, .055), (0, 1, .05), .02, .006, 'bois_clair', 28, 10)
            cyl((0, -.075, .055), (0, -.083, .055), .018, 'noir_mat', seg=24)
    # corps hexagonal
    extr([(-.12, .02), (-.14, .06), (-.12, .1), (.12, .1), (.15, .08), (.15, .035), (.12, .015)], .085, 'peint_jaune', r=.01, b=.007, seg=2)
    for s in mir():
        extr([(-.1, .032), (-.115, .06), (-.1, .087), (.11, .087), (.13, .072), (.13, .042), (.11, .03)], .004, 'peint_noir', -.043, r=.006, b=.001)
        for i in range(8):
            for j in range(2):
                x, z = -.085 + i * .0255 + (j % 2) * .01275, .049 + j * .022
                with at(T(x, -.0455, z)):
                    hexa = [(.0125 * math.cos(rad(60 * q + 30)), .0125 * math.sin(rad(60 * q + 30))) for q in range(6)]
                    extr(hexa, .004, 'laiton', b=.0006, trous=[[(a * .74, b * .74) for a, b in hexa]])
                    if rng.random() < .75:
                        extr([(a * .76, b * .76) for a, b in hexa], .0024, 'verre_ambre', b=.0004)
    # canon : cage hexagonale à abeilles
    for i in radial(6, (0, 0, .06), 'X', 30):
        box((.29, 0, .035), (.29, .007, .007), 'laiton', .001)
        with at(T(.29, .0303, 0), R('X', 0)):
            pass
    for x, r, e in ((.155, .05, .024), (.24, .044, .01), (.33, .044, .01), (.43, .056, .028)):
        lathe([(0, r), (e, r), (e, r * .72), (0, r * .72)], (x, 0, .06), (1, 0, 0), 'peint_noir' if e > .02 else 'laiton', 6, True)
    cyl((.15, 0, .06), (.44, 0, .06), .023, 'verre_ambre', seg=24)
    lathe([(0, .042), (.03, .07), (.036, .07), (.036, .062), (.008, .034)], (.455, 0, .06), (1, 0, 0), 'laiton', 6, True)
    with os_('gun_barrels', (.3, 0, .06)):
        ressort((.16, 0, .06), (.44, 0, .06), .014, .0022, 9, 'lueur_orange', 6, 14)
    tourne('gun_barrels', 'X', 2, duree=.6)
    # pot de miel chargeur
    with os_('gun_magazine', (.07, 0, .0)):
        with at(T(.075, 0, .015)):
            lathe([(0, .024), (.008, .034), (.02, .036), (.075, .036), (.088, .026), (.088, 0)], (0, 0, 0), (0, 0, -1), 'verre_ambre', 32)
            lathe([(.02, 0), (.02, .031), (.074, .032), (.084, .022), (.084, 0)], (0, 0, 0), (0, 0, -1), 'verre_ambre', 28)
            cyl((0, 0, .004), (0, 0, -.012), .031, 'laiton', seg=32)
            texte('MIEL', .019, T(0, -.0365, -.046), 'peint_creme', .001)
    # abeilles posées et en vol
    for i, (p, a, b, k) in enumerate((((.19, -.045, .115), 20, 0, .6), ((-.09, -.07, .2), 150, -30, .62), ((.03, .03, .305), -50, 0, .66), ((.36, .02, .125), 10, 10, .6), ((.5, -.03, .07), -15, 0, .7), ((.075, -.085, .22), -20, 25, .66), ((.545, .045, .12), 30, -15, .6))):
        with os_(f'abeille_{i + 1}', p):
            with at(T(*p), R('Z', a), R('Y', b), S(k)):
                fo.abeille(700, False)
        vibre(f'abeille_{i + 1}', .016, duree=.6, n=10)
    cyl((.075, .0, .1), (.11, 0, .135), .003, 'chene')
    poignee('peint_noir', 'laiton', .105, 15, .016, (-.05, 0, .016))
    detente('laiton', 'laiton', (-.004, 0, .006))
    extr([(.17, .02), (.19, -.005), (.3, -.005), (.32, .024)], .036, 'peint_noir', r=.01, b=.005)
    crosse('peint_jaune', 'peint_noir', -.13, .06, .22)
    for q in (.05, .1):
        loft([(-.13 - q, 0, .046 - q * .1), (-.15 - q, 0, .044 - q * .13)], [(.0175 + q * .02, .025 + q * .12)] * 2, 'peint_noir', 2.7, 26, 2)
    point('gun_muzzle', (.5, 0, .06))
    point('gun_gripr', (-.06, 0, -.03))


@arme(35, 'w_rw_lance_pianos', 'Lance-pianos', vue=(.75, -1, .45))
def lance_pianos():
    # corps d'orgue laqué, tuyaux d'orgue pour canons, clavier sur le flanc, piano en équilibre
    extr([(-.24, .03), (-.26, .08), (-.22, .15), (.16, .15), (.24, .12), (.24, .05), (.2, .02)], .1, 'laque_noire', r=.02, b=.01, seg=3)
    for s in mir():
        extr([(-.215, .045), (-.23, .08), (-.205, .13), (.15, .13), (.215, .108), (.215, .058), (.185, .04)], .003, 'or_', -.0505, r=.016, b=.0008, trous=[[(-.207, .05), (-.22, .08), (-.2, .124), (.148, .124), (.208, .104), (.208, .062), (.182, .046)]])
        # clef de sol
        with at(T(.14, -.0535, .088), S(.85)):
            tuyau([(-.002, 0, -.012), (.008, 0, -.006), (.004, 0, .008), (-.01, 0, .006), (-.014, 0, -.008), (-.002, 0, -.02), (.014, 0, -.012), (.014, 0, .006), (-.004, 0, .024), (-.006, 0, .04), (.004, 0, .05), (.006, 0, .038), (.001, 0, .0), (.004, 0, -.034), (-.004, 0, -.042), (-.01, 0, -.036)], .0024, 'or_', 6, 8)
    # clavier lateral (côté droit)
    box((-.055, -.062, .072), (.27, .03, .012), 'laque_noire', .003)
    n = 17
    for i in range(n):
        x = -.18 + i * .0155
        nom = f'touche_{i % 4 + 1}'
        with os_(nom, (-.055, -.05, .08)):
            box((x, -.066, .081), (.0143, .034, .009), 'ivoire', .0014)
        if i % 7 in (0, 1, 3, 4, 5) and i < n - 1:
            box((x + .00775, -.0585, .0885), (.008, .02, .009), 'laque_noire', .0014)
    for k in range(4):
        pivote(f'touche_{k + 1}', 'X', 5, duree=1.4, t=(0, .05 + k * .08, .1 + k * .08, .2 + k * .08, 1), forme=(0, 0, 1, 0, 0))
    # éventail de tuyaux d'orgue
    for i, y in enumerate((-.036, -.012, .012, .036)):
        for j, z in enumerate((.07, .1)):
            L = (.3, .38, .38, .3)[i] - j * .05
            tube((.22, y, z), (.24 + L, y, z), .0115, .009, 'or_' if (i + j) % 2 else 'laiton', seg=22)
            lathe([(0, .0115), (.02, .017), (.026, .0175), (.026, .015), (.004, .009)], (.235 + L, y, z), (1, 0, 0), 'or_', 24, True)
            box((.27 + j * .02, y, z + .0112), (.02, .009, .002), 'noir_mat', 0)
    for x in (.26, .42):
        box((x, 0, .085), (.02, .11, .064), 'laque_noire', .006)
    # rampe et piano miniature
    for s in mir():
        box((.02, .04, .16), (.42, .008, .02), 'laiton', .002)
    with os_('chariot', (-.1, 0, .175)):
        box((-.12, 0, .176), (.05, .1, .014), 'acier_noir', .003)
        ressort((-.14, 0, .19), (-.22, 0, .19), .014, .003, 7, 'peint_rouge')
        with os_('piano', (.05, 0, .19)):
            with at(T(-.12, 0, .183), S(.28)):
                fo.piano()
        glisse('piano', (4, 0, 1.6), duree=1.4, t=(0, .05, .3, .301, .75, .95, 1), forme=(0, 0, 1, 0, 0, 0, 0))
    glisse('chariot', (.12, 0, 0), duree=1.4, t=(0, .05, .4, .75, 1), forme=(0, 1, 1, 0, 0))
    # métronome à l'arrière
    with at(T(-.2, 0, .15)):
        extr([(-.022, 0), (-.012, .085), (.012, .085), (.022, 0)], .035, 'acajou', b=.003) if False else None
        lathe([(0, .036), (.012, .036), (.014, .03), (.085, .013), (.09, .013), (.095, 0)], (0, 0, 0), (0, 0, 1), 'acajou', 4)
        with os_('metronome', (-.23, 0, .165)):
            box((-.029, 0, .05), (.002, .003, .085), 'laiton', .0005)
            box((-.0305, 0, .066), (.005, .013, .011), 'or_', .001)
        pivote('metronome', 'X', 26, duree=1.4, t=(0, .12, .37, .62, .87, 1), forme=(0, 1, -1, 1, -1, 0))
    poignee('acajou', 'or_', .105, 14, .0165, (-.05, 0, .022))
    detente('or_', 'or_', (-.004, 0, .012))
    lathe([(0, .013), (.01, .018), (.03, .012), (.08, .017), (.092, 0)], (.17, 0, .025), (.1, 0, -1), 'acajou', 26)
    crosse('acajou', 'or_', -.23, .085, .2)
    texte('fff', .035, T(.42, -.0565, .085), 'or_', .0012)
    point('gun_muzzle', (.65, 0, .1))
    point('gun_gripr', (-.06, 0, -.02))


@arme(36, 'w_rw_pistolet_bulles', 'Pistolet à bulles', vue=(.75, -1, .35), k=.7)
def pistolet_bulles():
    rng = random.Random(36)
    # jouet rétro : corps bonbon, réservoir de savon, trois anneaux tournants
    loft([(-.1, 0, .06), (-.075, 0, .063), (.0, 0, .065), (.08, 0, .064), (.14, 0, .062)], [(.012, .016), (.032, .04), (.038, .048), (.032, .038), (.022, .024)], 'plastique_rose', 2.3, 36, 10)
    for s in mir():
        with at(T(.0, -.0372, .068)):
            lathe([(0, .026), (.004, .025), (.006, .02), (.005, 0)], (0, 0, 0), (0, -1, 0), 'plastique_blanc', 36)
            with at(T(0, -.0065, 0)):
                extr([((.018 if i % 2 == 0 else .008) * math.sin(i * pi / 5), (.018 if i % 2 == 0 else .008) * math.cos(i * pi / 5)) for i in range(10)], .003, 'plastique_jaune', b=.0008, r=.001)
        for i in range(3):
            sph((.068 + i * .017, -.034 + i * .003, .064), (.006, .003, .006), 'plastique_bleu', 14)
    loft([(-.09, 0, .1), (-.04, 0, .118), (.03, 0, .122), (.08, 0, .108)], [(.003, .004), (.006, .012), (.006, .014), (.003, .004)], 'plastique_bleu', 2.6, 16, 8)
    # canon à anneaux
    for i in range(3):
        tore((.15 + i * .02, 0, .062), (1, 0, 0), .024 - i * .003, .006, ('plastique_jaune', 'plastique_bleu', 'plastique_vert')[i], 32, 12)
    cyl((.12, 0, .062), (.2, 0, .062), .016, 'plastique_blanc', seg=28)
    with os_('gun_barrels', (.21, 0, .062)):
        cyl((.2, 0, .062), (.22, 0, .062), .012, 'plastique_rose', seg=24)
        for i in radial(3, (.212, 0, .062), 'X', 0):
            cyl((0, 0, .008), (0, 0, .03), .004, 'plastique_rose', seg=12)
            tore((0, 0, .054), (1, 0, 0), .025, .0042, ('plastique_jaune', 'plastique_bleu', 'plastique_vert')[i], 36, 10)
            for q in radial(12, (0, 0, .054), 'X'):
                sph((0, 0, .025), (.0065, .0028, .003), ('plastique_jaune', 'plastique_bleu', 'plastique_vert')[i], 8)
            sph((.003, 0, .054), (.002, .0225, .0225), 'bulle', 24)
    tourne('gun_barrels', 'X', 1, duree=.9)
    # savon
    with os_('gun_magazine', (.055, 0, .02)):
        cyl((.055, 0, .032), (.055, 0, .012), .02, 'plastique_blanc', seg=28)
        lathe([(0, .02), (.01, .03), (.03, .034), (.075, .034), (.085, .028), (.087, 0)], (.055, 0, .016), (0, 0, -1), 'verre_bleu', 32)
        lathe([(.03, 0), (.03, .031), (.074, .031), (.083, 0)], (.055, 0, .016), (0, 0, -1), 'verre_bleu', 28)
        for _ in range(8):
            sph((.055 + rng.uniform(-.018, .018), rng.uniform(-.018, .018), -.015 + rng.uniform(-.004, .003)), rng.uniform(.004, .009), 'bulle', 12)
    tuyau([(.055, .022, .02), (.1, .034, .035), (.14, .028, .05), (.16, .016, .058)], .005, 'verre_bleu', 8, 12)
    # bulles qui s'échappent
    for i, (x, y, z, r) in enumerate(((.29, -.03, .12, .034), (.33, .035, .07, .024), (.36, -.01, .15, .018), (.27, .02, .17, .013), (.3, -.05, .05, .015), (.385, .01, .1, .011))):
        with os_(f'bulle_{i + 1}', (x, y, z)):
            sph((x, y, z), r, 'bulle', 28)
            sph((x - r * .3, y - r * .62, z + r * .62), (r * .16, r * .06, r * .1), 'email_blanc', 10, R('Z', 30) @ R('X', 40))
        glisse(f'bulle_{i + 1}', (.5, y * 4, .35 + i * .05), duree=.9, t=(0, .7, .71, 1), forme=(0, 1, -.35, 0))
    # poignée ronde et gâchette
    loft([(-.045, 0, .035), (-.056, 0, -.005), (-.068, 0, -.045), (-.082, 0, -.08)], [(.018, .024), (.017, .022), (.018, .024), (.021, .029)], 'plastique_blanc', 2.4, 26, 7, up=(1, 0, 0))
    for i in range(4):
        tore((-.056 - i * .0068, 0, -.005 - i * .018), (.3, 0, 1), .0205, .003, 'plastique_rose', 26, 8)
    detente('plastique_jaune', 'plastique_bleu', (-.0, 0, .022), .062, .042)
    # clé de remontoir à l'arrière
    with os_('cle', (-.105, 0, .06)):
        cyl((-.095, 0, .06), (-.13, 0, .06), .005, 'laiton')
        for z in (-.014, .014):
            tore((-.14, 0, .06 + z), (0, 1, 0), .011, .0042, 'laiton', 24, 10)
    tourne('cle', 'X', -1, duree=.9)
    texte('BLOUP', .02, T(-.057, -.0305, .06), 'plastique_blanc', .0016) if False else None
    point('gun_muzzle', (.24, 0, .062))
    point('gun_gripr', (-.06, 0, -.02))


@arme(37, 'w_rw_mitrailleuse_baguettes', 'Mitrailleuse à baguettes', vue=(.75, -1, .42))
def mitrailleuse_baguettes():
    rng = random.Random(37)
    # pétrin-moteur, six baguettes en guise de canons, panier d'osier, tricolore
    with os_('gun_barrels', (.12, 0, .09)):
        for i in radial(6, (0, 0, .09), 'X', 30):
            with at(T(.4, 0, .05), R('X', i * 47)):
                fo.baguette(.56, .025, 16)
        for x, m in ((.14, 'laiton'), (.36, 'laiton'), (.6, 'laiton')):
            tube((x - .009, 0, .09), (x + .009, 0, .09), .0835, .073, m, seg=48, b=.002)
        cyl((.1, 0, .09), (.62, 0, .09), .014, 'chene', seg=20)
        cyl((.095, 0, .09), (.13, 0, .09), .08, 'cuivre', seg=48, b=.004)
    tourne('gun_barrels', 'X', 1, duree=.5)
    # corps cuivre et bois façon fournil
    lathe([(0, 0), (0, .05), (.015, .078), (.04, .085), (.2, .085), (.22, .076), (.225, 0)], (-.13, 0, .09), (1, 0, 0), 'cuivre', 52)
    for s in mir():
        for i in range(7):
            pass
    for x in (-.095, .06):
        tube((x - .008, 0, .09), (x + .008, 0, .09), .089, .082, 'laiton', seg=52, b=.0015)
        for i in radial(18, (x, 0, .09)):
            rivet((0, 0, .0885), (0, 0, 1), .003, 'laiton')
    # bande tricolore
    for k, m in enumerate(('peint_bleu', 'peint_blanc', 'peint_rouge')):
        tube((-.068 + k * .034, 0, .09), (-.034 + k * .034, 0, .09), .0865, .08, m, seg=52, b=.0006)
    texte('FABRIQUÉ EN FRANCE', .0125, T(-.017, 0, .09) @ R('X', 26), 'or_', .0012, rayon=.0868) if False else texte('R.F.', .04, T(-.017, 0, .09), 'or_', .002, rayon=.0872)
    # porte de four vitrée arrière
    lathe([(0, .056), (.006, .057), (.012, .05), (.012, .036), (.006, .034)], (-.13, 0, .09), (-1, 0, 0), 'fonte', 40, False)
    cyl((-.128, 0, .09), (-.134, 0, .09), .036, 'lueur_orange', seg=32)
    box((-.15, -.0, .045), (.01, .05, .009), 'laiton', .003)
    # panier d'osier chargé
    with os_('gun_magazine', (-.02, 0, .19)):
        for i in range(7):
            q = .06 + i * .0035
            corde([(-.02 + q * 1.25 * math.cos(a), q * math.sin(a), .185 + i * .0125) for a in np.linspace(0, 2 * pi, 29)], .0075, 'chanvre', 1, .034, 2, 5)
        cyl((-.02, 0, .172), (-.02, 0, .19), .058, 'chanvre', seg=32)
        for i in range(16):
            a = i * 2 * pi / 16
            cyl((-.02 + .076 * math.cos(a), .06 * math.sin(a), .18), (-.02 + .1 * math.cos(a), .08 * math.sin(a), .268), .0035, 'chanvre', seg=8)
        corde([(-.115, 0, .25), (-.08, 0, .34), (-.02, 0, .37), (.04, 0, .34), (.075, 0, .25)], .009, 'chanvre', 10, .04)
        loft([(-.09, -.02, .262), (-.02, -.075, .272), (.05, -.05, .262)], [(.03, .003)] * 3, 'toile_rouge', 3, 14, 7, up=(0, 0, 1))
        for i in range(7):
            with at(T(-.02 + rng.uniform(-.03, .03), rng.uniform(-.035, .035), .29), R('Z', rng.uniform(-40, 40)), R('Y', -68 + rng.uniform(-22, 40))):
                fo.baguette(.28, .02, 14)
    vibre('gun_magazine', .0025, duree=.5)
    # croissant d'épaule !
    with at(T(-.27, 0, .055)):
        n = 9
        pts = [(-.02 + .075 * (1 - math.cos(rad(a))), 0, .1 * math.sin(rad(a))) for a in np.linspace(-72, 72, n)]
        rr = [.007, .02, .031, .038, .041, .038, .031, .02, .007]
        loft(pts, [(r, r) for r in rr], 'croute', 2, 22, 7, up=(1, 0, 0))
        for i, m in le_long(pts, 8):
            if 0 < i < 7:
                with at(m):
                    r = rr[min(8, round(i * 8 / 7))]
                    tore((0, 0, 0), (1, 0, .35), r * 1.0, .0055, 'croute', 26, 8)
    loft([(-.13, 0, .075), (-.19, 0, .062), (-.245, 0, .056)], [(.022, .024), (.017, .018), (.02, .022)], 'noyer', 2.4, 24, 6)
    # châssis, rouleau à pâtisserie en poignée avant, béret-viseur
    extr([(-.11, .0), (-.12, .02), (.1, .02), (.2, .005), (.19, -.01), (-.09, -.01)], .045, 'laiton', r=.005, b=.004)
    poignee('noyer', 'laiton', .105, 14, .0165, (-.05, 0, -.002))
    detente('peint_rouge', 'laiton', (-.004, 0, -.012))
    with at(T(.16, 0, -.03)):
        cyl((0, -.075, 0), (0, .075, 0), .02, 'bois_clair', seg=30, b=.004)
        for s in mir():
            lathe([(0, .007), (.006, .012), (.03, .013), (.04, .008), (.042, 0)], (0, .078, 0), (0, 1, 0), 'peint_rouge', 20)
        cyl((0, 0, 0), (0, 0, .035), .009, 'laiton')
    point('gun_muzzle', (.7, 0, .14))
    point('gun_gripr', (-.06, 0, -.04))


@arme(38, 'w_rw_canon_clowns', 'Canon à clowns', vue=(.85, -1, .32))
def canon_clowns():
    # canon de cirque étoilé, tête de clown à la bouche, klaxons poire, volants plissés
    lathe([(-.34, 0), (-.335, .05), (-.31, .092), (-.27, .108), (-.25, .108), (.18, .122), (.2, .132), (.235, .134), (.245, .126), (.245, .112), (.0, .1), (.0, 0)], (0, 0, .16), (1, 0, 0), 'rayures_cirque', 60)
    for x, r in ((-.24, .112), (-.02, .119), (.215, .137)):
        tube((x - .012, 0, .16), (x + .012, 0, .16), r + .002, r - .012, 'or_', seg=60, b=.003)
    for i in radial(18, (.215, 0, .16)):
        sph((0, 0, .1405), .0072, ('lueur_blanche', 'lueur_rouge', 'lueur_cyan')[i % 3], 12)
    for i in radial(7, (0, 0, .16), 'X', 38):
        with at(T(-.13 + (i % 2) * .22, 0, .1175 + (i % 2) * .006)):
            extr([((.03 if q % 2 == 0 else .013) * math.sin(q * pi / 5), (.03 if q % 2 == 0 else .013) * math.cos(q * pi / 5)) for q in range(10)], .007, 'peint_jaune', b=.001, M=R('X', 90))
    # collerette plissée
    for k, (r, x, m) in enumerate(((.17, .252, 'peint_blanc'), (.145, .268, 'peint_turquoise'))):
        v, f = [], []
        n = 96
        for j, q in enumerate((.075, .11, r)):
            for i in range(n):
                a = 2 * pi * i / n
                v.append((x + math.sin(a * 16 + k) * .0135 * (j / 2) + j * .003, q * math.cos(a), .16 + q * math.sin(a)))
        for j in range(2):
            for i in range(n):
                l = (i + 1) % n
                f.append((j * n + i, j * n + l, (j + 1) * n + l, (j + 1) * n + i))
        f += [q[::-1] for q in f]
        nv = len(v)
        v2 = v + [(a - .0025, b, c) for a, b, c in v]
        f2 = f[:len(f) // 2] + [tuple(i + nv for i in q) for q in f[len(f) // 2:]]
        f2 += [((2 * n + i), (2 * n + i) + nv, (2 * n + (i + 1) % n) + nv, 2 * n + (i + 1) % n)[::-1] for i in range(n)]
        ajoute(v2, [q[::-1] for q in f2], m)
    with os_('clown', (.27, 0, .16)):
        with at(T(.32, 0, .165), S(.82)):
            fo.clown_tete(6500)
        ressort((.004, 0, .16), (.275, 0, .16), .055, .0055, 9, 'chrome')
    # diable en boîte : la tête jaillit sur son ressort puis rentre en rebondissant
    glisse('clown', (.25, 0, 0), duree=1.4, t=(0, .03, .09, .18, .27, .36, .45, .6, .8, .9, 1), forme=(0, -.04, 1, .55, .95, .7, .88, .75, .06, .12, 0))
    # klaxons
    for s in mir():
        n = 'klaxon_' + ('d' if s > 0 else 'g')
        with at(T(-.12, .125, .23), R('X', -28)):
            lathe([(0, .007), (.03, .009), (.09, .014), (.13, .025), (.155, .046), (.16, .047), (.16, .043), (.13, .02), (.09, .008), (.09, 0)], (0, 0, 0), (1, 0, 0), 'laiton', 36)
            tore((-.0, 0, 0), (1, 0, 0), .009, .003, 'laiton', 20, 8)
            with os_(n, (-.04, 0, 0)):
                loft([(0, 0, 0), (-.02, 0, 0), (-.05, 0, 0), (-.085, 0, 0), (-.1, 0, 0)], [(.008, .008), (.02, .02), (.031, .031), (.024, .024), (.005, .005)], 'peint_rouge', 2, 26, 7)
            box((.03, 0, -.018), (.014, .012, .03), 'laiton', .002)
        vibre(n, .005, duree=1.4)
    # châssis monocycle
    extr([(-.22, .02), (-.24, .05), (-.16, .075), (.12, .07), (.16, .045), (.14, .02)], .075, 'peint_violet', r=.014, b=.007, seg=2)
    for s in mir():
        for i in range(5):
            sph((-.17 + i * .07, .038, .046), (.012, .003, .012), 'peint_jaune' if i % 2 else 'peint_blanc', 16)
    with os_('roue', (.16, 0, -.03)):
        tore((.16, 0, -.03), (0, 1, 0), .052, .01, 'caoutchouc', 40, 12)
        tore((.16, 0, -.03), (0, 1, 0), .043, .004, 'chrome', 40, 8)
        for i in radial(10, (.16, 0, -.03), 'Y'):
            cyl((0, 0, .006), (0, 0, .043), .0013, 'chrome', seg=6)
        cyl((.16, -.03, -.03), (.16, .03, -.03), .007, 'chrome')
    tourne('roue', 'Y', 1, duree=1.4)
    for s in mir():
        cyl((.16, .024, -.03), (.13, .024, .04), .007, 'peint_jaune')
    # fumée colorée : pots
    for i, c in enumerate(('peint_rose', 'peint_vert', 'peint_bleu')):
        with at(T(-.27 + i * .03, 0, .262 + i * .004), R('Y', -25)):
            cyl((0, 0, 0), (0, 0, .055), .013, c, seg=22, b=.002)
            cyl((0, 0, .053), (0, 0, .058), .009, 'noir_mat', seg=18)
    texte('POUET', .062, T(-.02, 0, .16) @ R('X', 24), 'or_', .003, rayon=.1165) if False else None
    poignee('peint_violet', 'peint_jaune', .105, 14, .0165, (-.09, 0, .022))
    detente('peint_rouge', 'peint_jaune', (-.044, 0, .012))
    crosse('peint_violet', 'peint_jaune', -.26, .09, .18)
    point('gun_muzzle', (.5, 0, .16))
    point('fumee', (-.24, 0, .33))
    point('gun_gripr', (-.1, 0, -.02))
