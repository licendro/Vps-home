"""45-50 : gadgets."""
from modele import *
import formes as fo
import modele as mo
from . import arme
from .c_absurde import crosse


@arme(45, 'w_rw_lance_grappin', 'Lance-grappin', vue=(.75, -1, .4))
def lance_grappin():
    # treuil de câble apparent, tube comprimé, grappin quatre griffes
    extr([(-.13, .02), (-.15, .06), (-.11, .11), (.1, .11), (.15, .09), (.15, .03), (.1, .01), (-.07, .008)], .07, 'peint_gris', r=.014, b=.008, seg=2)
    for s in mir():
        extr([(.02, .025), (.02, .095), (.095, .095), (.13, .08), (.13, .035), (.095, .025)], .005, 'peint_orange', -.036, r=.008, b=.0015)
        texte('90 m', .021, T(.074, -.039, .06), 'peint_blanc', .001)
        # joues de treuil ajourées
        with at(T(-.055, -.05, .075)):
            tr = [cercle(.032 * math.cos(q), .032 * math.sin(q), .0105, 16) for q in np.arange(6) * pi / 3]
            extr(cercle(0, 0, .058, 44), .007, 'acier_noir', b=.002, trous=tr)
    with os_('treuil', (-.055, 0, .075)):
        cyl((-.055, -.045, .075), (-.055, .045, .075), .03, 'acier', seg=28)
        for i in range(12):
            tore((-.055, -.0405 + i * .00737, .075), (0, 1, 0), .043, .004, 'acier', 36, 7)
        for s in mir():
            boulon((-.055, .053, .075), (0, 1, 0), .012, 'laiton')
            for i in radial(3, (-.055, .0565, .075), 'Y', 30):
                box((.02, 0, 0), (.024, .005, .006), 'peint_orange', .001)
    tourne('treuil', 'Y', 4, duree=1.4)
    # tube
    tube((.13, 0, .07), (.42, 0, .07), .032, .026, 'acier_noir', seg=36)
    for x in (.15, .27, .395):
        tube((x - .012, 0, .07), (x + .012, 0, .07), .0365, .031, 'peint_orange', seg=36, b=.002)
    for i in radial(4, (0, 0, .07), 'X', 45):
        box((.335, 0, .032), (.09, .012, .004), 'alu', .001)
    with os_('grappin', (.42, 0, .07)):
        with at(T(.4, 0, .07), S(1.12)):
            fo.grappin()
        cyl((.2, 0, .07), (.4, 0, .07), .01, 'chrome')
        corde([(-.02, 0, .115), (.06, 0, .125), (.14, 0, .09), (.2, 0, .07)], .0038, 'acier', 8)
    glisse('grappin', (6, 0, .4), duree=1.4, t=(0, .04, .3, .5, .95, 1), forme=(0, -.004, 1, 1, .004, 0))
    # bonbonnes d'air comprimé
    for s in mir():
        with at(T(.24, .05, .035)):
            lathe([(-.08, 0), (-.078, .01), (-.066, .018), (.05, .018), (.066, .01), (.08, .009), (.08, 0)], (0, 0, 0), (1, 0, 0), 'peint_jaune', 26)
            for x in (-.045, .03):
                tube((x - .005, 0, 0), (x + .005, 0, 0), .0205, .0175, 'acier', seg=26)
        tuyau([(.32, .05, .035), (.35, .052, .045), (.35, .04, .07)], .004, 'caoutchouc', 7, 8)
    manometre((.02, -.0, .118), (-.6, 0, 1), .02, 'laiton', (0, 1, 0), .7)
    rail(.05, .13, .112, 'acier_noir', .02)
    lunette(.03, .14, 'acier_noir', .12, .012, verre='verre_rouge')
    poignee('caoutchouc', 'peint_orange', .105, 16, .016, (-.045, 0, .012))
    detente('peint_orange', 'acier_noir', (.0, 0, .002))
    lathe([(0, .013), (.01, .017), (.08, .016), (.09, 0)], (.2, 0, .035), (.1, 0, -1), 'caoutchouc', 24)
    tuyau([(-.14, .022, .09), (-.3, .022, .085), (-.33, .022, .05), (-.33, .022, -.01)], .007, 'alu', 8, 12)
    tuyau([(-.14, -.022, .09), (-.3, -.022, .085), (-.33, -.022, .05), (-.33, -.022, -.01)], .007, 'alu', 8, 12)
    loft([(-.335, 0, .095), (-.343, 0, .04), (-.335, 0, -.02)], [(.03, .009)] * 3, 'caoutchouc', 3, 20, 5, up=(1, 0, 0))
    point('gun_muzzle', (.44, 0, .07))
    point('gun_gripr', (-.055, 0, -.03))


@arme(46, 'w_rw_lance_colle', 'Lance-colle', vue=(.75, -1, .4))
def lance_colle():
    rng = random.Random(46)
    # tube de colle géant pressé par un étau, bec verseur, bavures
    loft([(-.12, 0, .12), (-.09, 0, .12), (.02, 0, .12), (.14, 0, .12), (.2, 0, .12)], [(.075, .006), (.072, .022), (.064, .05), (.058, .058), (.056, .056)], 'peint_jaune', 2.2, 44, 10, up=(0, 0, 1))
    box((-.13, 0, .12), (.04, .155, .016), 'peint_jaune', .003)
    for i in range(3):  # tube roulé
        tuyau([(-.15 + .0, -.077, .12 + i * .0001), (-.15, .077, .12)], .015 - i * .003, 'peint_jaune', 1, 18) if i == 0 else None
    for x, m in ((.19, 'peint_rouge'),):
        cyl((x, 0, .12), (x + .025, 0, .12), .06, m, seg=48, b=.004)
    with at(T(.215, 0, .12)):
        lathe([(0, .056), (.02, .046), (.035, .03), (.04, .03)], (0, 0, 0), (1, 0, 0), 'peint_jaune', 44)
        for i in range(4):
            tore((.045 + i * .008, 0, 0), (1, 0, 0), .028, .003, 'plastique_blanc', 36, 8)
        lathe([(.035, .027), (.08, .027), (.085, .034), (.1, .034), (.14, .024), (.25, .012), (.25, .0075), (.2, .0)], (0, 0, 0), (1, 0, 0), 'plastique_rouge', 40)
        for i in radial(12, (.0925, 0, 0)):
            box((0, 0, .034), (.014, .005, .003), 'plastique_rouge', .001)
    # étiquette
    texte('SUPER GLU', .03, T(.07, 0, .12) @ R('X', -26), 'peint_rouge', .003, rayon=.0625)
    texte('SUPER GLU', .03, T(.07, 0, .12) @ R('Z', 180) @ R('X', -26), 'peint_rouge', .003, rayon=.0625)
    # goutte et fils de colle
    with os_('goutte', (.465, 0, .12)):
        organique([E((.47, 0, .12), .013, (.95, .97, .9)), C((.47, 0, .11), (.472, .001, .06), .0065, .003, (.95, .97, .9)), E((.472, .001, .05), (.0085, .0085, .012), (.95, .97, .9))], 'peau', .0016, .008, 1400)
    glisse('goutte', (3, 0, -.4), duree=.7, t=(0, .1, .35, .351, .7, 1), forme=(0, .002, 1, -.008, 0, 0))
    organique([E((.2, .03, .175), (.03, .024, .009), (.95, .97, .9)), C((.215, .052, .165), (.217, .062, .1), .011, .006, (.95, .97, .9)), E((.217, .062, .092), .009, (.95, .97, .9)), C((.2, -.045, .16), (.205, -.063, .105), .01, .007, (.95, .97, .9)), E((.205, -.064, .098), .01, (.95, .97, .9)), E((.18, -.02, .176), (.03, .026, .008), (.95, .97, .9)), C((.22, -.02, .178), (.24, -.03, .155), .01, .008, (.95, .97, .9))], 'peau', .003, .012, 2600)
    # presse : mâchoires + vis sans fin
    with os_('presse', (-.06, 0, .12)):
        for z in (-1, 1):
            loft([(-.055, -.09, .12 + z * .036), (-.055, 0, .12 + z * .042), (-.055, .09, .12 + z * .036)], [(.016, .01)] * 3, 'acier', 3, 16, 5, up=(0, 0, 1))
        for s in mir():
            cyl((-.055, .088, .07), (-.055, .088, .17), .009, 'laiton')
            boulon((-.055, .088, .17), (0, 0, 1), .01, 'acier')
    glisse('presse', (.045, 0, 0), duree=.7, t=(0, .15, .4, 1), forme=(0, 1, .9, 0))
    for s in mir():
        cyl((-.14, .088, .12), (.2, .088, .12), .006, 'chrome')
        box((.2, .078, .12), (.02, .03, .03), 'acier_noir', .003)
        box((-.14, .083, .12), (.02, .024, .03), 'acier_noir', .003)
    # châssis de pistolet à cartouche
    for s in mir():
        cyl((-.17, .02, .04), (.21, .02, .04), .007, 'acier')
    box((.205, 0, .06), (.016, .1, .06), 'acier_noir', .003)
    extr([(-.08, .0), (-.09, .05), (.02, .056), (.05, .03), (.04, .0)], .046, 'peint_bleu', r=.012, b=.007, seg=2)
    with os_('crochet', (-.17, 0, .04)):
        cyl((-.24, 0, .03), (.0, 0, .03), .006, 'chrome')
        tuyau([(-.24, 0, .03), (-.255, 0, .03), (-.26, 0, .0), (-.245, 0, -.02)], .006, 'chrome', 6, 10)
        for i in range(16):
            box((-.225 + i * .0085, 0, .0365), (.004, .006, .004), 'chrome', .0005)
    glisse('crochet', (.05, 0, 0), duree=.7, t=(0, .15, .6, 1), forme=(0, 1, 1, 0))
    poignee('peint_bleu', 'plastique_rouge', .108, 14, .0168, (-.03, 0, .008))
    detente('plastique_rouge', None, (.016, 0, -.002))
    lathe([(0, .013), (.01, .018), (.08, .017), (.09, 0)], (.16, 0, .036), (.1, 0, -1), 'peint_bleu', 24)
    # victimes collées : pièce, plume, ticket
    with at(T(.19, .045, .184), R('X', -30)):
        cyl((0, 0, 0), (0, 0, .003), .012, 'or_', seg=28, b=.0006)
    with at(T(.18, -.035, .184), R('Z', 40), R('Y', -35)):
        loft([(0, 0, 0), (.02, 0, .004), (.05, 0, .006), (.075, .004, .0)], [(.001, .0008), (.009, .001), (.008, .001), (.001, .0005)], 'plumes', 2, 12, 5)
    point('gun_muzzle', (.47, 0, .12))
    point('gun_gripr', (-.04, 0, -.03))


@arme(47, 'w_rw_fusil_disques', 'Fusil à disques', vue=(.7, -1, .55))
def fusil_disques():
    # platine : lame qui tourne à plat, chargeur-empilage
    extr([(-.2, .03), (-.22, .055), (-.2, .08), (.12, .08), (.12, .03)], .075, 'peint_noir', r=.01, b=.007, seg=2)
    for s in mir():
        extr([(-.18, .042), (-.18, .068), (.09, .068), (.09, .042)], .004, 'cuivre', -.0385, r=.006, b=.001)
        texte('RICOCHET', .02, T(-.05, -.041, .055), 'peint_noir', .0008)
    # carter en fer à cheval
    pts = [(.02, -.135), (.02, .135)] + [(.16 + .15 * math.sin(rad(a)), .15 * math.cos(rad(a))) for a in range(0, 52, 6)] + [(.2, .1), (.2, -.1)] + [(.16 + .15 * math.sin(rad(a)), -.15 * math.cos(rad(a))) for a in range(51, -1, -6)]
    fourche = lambda e, m, z, k=1.: extr([(.15 + (x - .15) * k, y * k) for x, y in [(.0, -.05), (.03, -.125), (.09, -.15), (.3, -.15), (.33, -.135), (.33, -.12), (.17, -.12), (.17, .12), (.33, .12), (.33, .135), (.3, .15), (.09, .15), (.03, .125), (.0, .05)]], e, m, r=.014, b=.003, M=T(0, 0, z) @ R('X', 90))
    fourche(.012, 'peint_noir', .035)
    fourche(.012, 'peint_noir', .088)
    fourche(.034, 'acier', .0615, .96)
    for s in mir():
        for x in (.06, .16, .27):
            boulon((x, .134, .094), (0, 0, 1), .007, 'laiton')
        box((.25, .135, .0615), (.12, .006, .008), 'lueur_rouge', .001)
        with at(T(.3, .135, .0615)):
            lathe([(0, .012), (.01, .012), (.045, 0)], (.02, 0, 0), (1, 0, 0), 'acier', 12)
    # broche et moteur
    cyl((.17, 0, .1), (.17, 0, .15), .034, 'peint_gris', seg=36, b=.004)
    for i in range(6):
        tube((.17, 0, .106 + i * .0065), (.17, 0, .109 + i * .0065), .039, .033, 'alu', seg=36, b=.0005)
    box((.13, 0, .1), (.14, .05, .016), 'acier_noir', .003)
    with os_('disque', (.17, 0, .0615)):
        with at(T(.17, 0, .0615), S(1.22)):
            fo.disque(.11, 22, .003)
        cyl((.17, 0, .05), (.17, 0, .1), .012, 'chrome', seg=22)
    tourne('disque', 'Z', 6, duree=.6)
    # pile de disques de réserve
    with os_('gun_magazine', (-.1, 0, .085)):
        cyl((-.1, 0, .08), (-.1, 0, .17), .008, 'chrome', seg=18)
        for i in range(6):
            with at(T(-.1, 0, .093 + i * .0115), R('Z', i * 13)):
                fo.disque(.075, 16, .003)
                tube((0, 0, .002), (0, 0, .0095), .014, .008, 'laiton', seg=20)
        lathe([(0, .018), (.008, .02), (.014, .012), (.014, 0)], (-.1, 0, .166), (0, 0, 1), 'peint_rouge', 26)
    glisse('gun_magazine', (0, 0, -.011), duree=.6, t=(0, .4, .5, .9, 1), forme=(0, 0, 1, 1, 0))
    tuyau([(.17, .02, .15), (.12, .05, .16), (.04, .06, .13), (-.04, .04, .085)], .006, 'plastique_rouge', 8, 10)
    poignee('caoutchouc', 'cuivre', .105, 16, .016, (-.08, 0, .032))
    detente('peint_rouge', 'acier_noir', (-.035, 0, .02))
    lathe([(0, .014), (.01, .018), (.08, .017), (.09, 0)], (.1, 0, .03), (.1, 0, -1), 'caoutchouc', 24)
    crosse('peint_noir', 'cuivre', -.2, .055, .2)
    point('gun_muzzle', (.34, 0, .0615))
    point('gun_gripr', (-.09, 0, -.01))


@arme(48, 'w_rw_lance_drones', 'Lance-drones', vue=(.75, -1, .5))
def lance_drones():
    # ruche tactique : cinq alvéoles, drones prêts, écran pilote
    extr([(-.22, .02), (-.24, .07), (-.2, .13), (.0, .14), (.03, .12), (.03, .03), (-.0, .01)], .1, 'peint_sable', r=.016, b=.009, seg=2)
    for s in mir():
        extr([(-.19, .035), (-.205, .07), (-.18, .115), (-.02, .12), (.0, .105), (.0, .04)], .005, 'carbone', -.0515, r=.012, b=.0015)
        for i in range(5):
            box((-.165 + i * .026, -.0555, .052), (.018, .004, .009), 'lueur_verte' if i < 4 else 'lueur_rouge', .001)
        texte('ESSAIM', .024, T(-.1, -.0545, .09), 'peint_orange', .0012)
    # bloc de cinq rampes en croix
    P = [(0, 0), (-.11, .062), (.11, .062), (-.11, -.062), (.11, -.062)]
    cyl((.02, 0, .08), (.05, 0, .08), .07, 'acier_noir', seg=40, b=.004)
    for i, (y, z) in enumerate(P):
        c = V((.05, y, .085 + z * 1.15))
        n = 40
        with at(T(*c)):
            w, h = .1, .062
            for sx, sy, a, b in ((0, 1, .2, .005), (0, -1, .2, .005)):
                box((.09, sy * w / 2, 0), (.2, .006, h), 'peint_sable', .002)
            for sz in (1, -1):
                box((.09, 0, sz * h / 2), (.2, w, .006), 'peint_sable', .002)
            box((.0, 0, 0), (.012, w, h), 'acier_noir', .002)
            for sy in (1, -1):
                box((.186, sy * w / 2, 0), (.01, .01, h + .008), 'peint_orange', .002)
                box((.186, 0, sy * h / 2), (.01, w + .008, .01), 'peint_orange', .002)
                box((.09, sy * .03, -h / 2 + .006), (.18, .005, .006), 'acier', .001)
            sph((.194, w / 2, h / 2), .005, 'lueur_verte', 10)
            with os_(f'drone_{i + 1}', (.182, 0, 0)):  # le nez et les hélices avant dépassent
                with at(T(.182, 0, .004), S(.42)):
                    fo.drone(1., f'd{i + 1}_')
            t0 = i * .13
            glisse(f'drone_{i + 1}', (3, y * 6, .8 + z * 4), duree=2., t=(0, t0 + .001, t0 + .25, t0 + .251, .97, 1), forme=(0, 0, 1, -.03, -.03, 0))
    clips = mo.W.clips  # les hélices tournent aussi pendant le tir
    for c in clips['vol']['os']:
        clips['tir']['os'][c] = [(i / 32, V((0, 0, 0)), Quaternion((0, 0, 1), 2 * pi * 4 * i / 32)) for i in range(33)]
    # écran et antennes
    with at(T(-.13, 0, .19), R('Y', -28)):
        box((0, 0, 0), (.014, .11, .075), 'peint_noir', .005)
        box((-.0078, 0, .004), (.002, .098, .058), 'lueur_bleue', .0005)
        for r in (.012, .024):
            tore((-.0092, 0, .004), (1, 0, 0), r, .0008, 'lueur_blanche', 28, 5)
        for y, z in ((.018, .012), (-.022, .0), (.006, -.014), (-.01, .02), (.03, -.006)):
            sph((-.0093, y, z + .004), (.001, .0025, .0025), 'lueur_rouge', 8)
        box((.012, 0, -.03), (.014, .03, .05), 'acier_noir', .002)
    for s in mir():
        cyl((-.19, .035, .13), (-.21, .045, .3), .003, 'acier_noir', r1=.0015)
        sph((-.21, .045, .302), .005, 'peint_orange', 12)
    with os_('radar', (-.04, 0, .15)):
        cyl((-.04, 0, .14), (-.04, 0, .165), .006, 'alu')
        with at(T(-.04, 0, .18), R('Y', -15)):
            lathe([(.0, 0), (.004, .014), (.014, .028), (.016, .028), (.007, .014), (.004, 0)], (0, 0, 0), (1, 0, 0), 'peint_blanc', 28)
            cyl((.005, 0, 0), (.022, 0, 0), .0015, 'acier', seg=8)
            sph((.023, 0, 0), .003, 'lueur_rouge', 10)
    tourne('radar', 'Z', 2, duree=2.)
    poignee('caoutchouc', 'peint_orange', .105, 15, .016, (-.11, 0, .02))
    detente('peint_orange', 'acier_noir', (-.064, 0, .01))
    crosse('peint_sable', 'caoutchouc', -.22, .07, .18)
    point('gun_muzzle', (.26, 0, .085))
    point('gun_gripr', (-.12, 0, -.02))


@arme(49, 'w_rw_canon_ballons', 'Canon à ballons', vue=(.6, -1, .25))
def canon_ballons():
    # compresseur d'hélium de fête foraine, grappe de ballons, ballon qui gonfle à la bouche
    with at(T(-.03, 0, .09)):
        lathe([(-.17, 0), (-.168, .025), (-.15, .05), (-.12, .06), (.1, .06), (.13, .05), (.145, .028), (.16, .022), (.16, 0)], (0, 0, 0), (1, 0, 0), 'peint_turquoise', 48)
        for x in (-.11, .09):
            tube((x - .01, 0, 0), (x + .01, 0, 0), .064, .058, 'peint_rose', seg=48, b=.002)
        texte('HÉLIUM', .034, T(-.01, 0, 0) @ R('X', -8), 'peint_blanc', .002, rayon=.0598)
        for i in radial(6, (-.01, 0, 0), 'X', 60):
            pass
        manometre((.02, -.025, .058), (-.2, -.45, 1), .021, 'laiton', (0, 0, 1), .65)
    # robinet et buse
    cyl((.12, 0, .09), (.17, 0, .09), .022, 'laiton', seg=8, b=.003)
    with os_('robinet', (.145, 0, .115)):
        cyl((.145, 0, .1), (.145, 0, .135), .006, 'laiton')
        for i in radial(4, (.145, 0, .137), 'Z', 45):
            loft([(0, 0, 0), (.012, 0, 0), (.022, 0, 0)], [(.004, .004), (.006, .005), (.008, .006)], 'peint_rouge', 2, 12, 3)
    tourne('robinet', 'Z', 1, duree=1.)
    lathe([(0, .02), (.03, .018), (.12, .015), (.125, .021), (.15, .021), (.155, .014), (.18, .011), (.18, .006), (.1, 0)], (.165, 0, .09), (1, 0, 0), 'chrome', 32)
    for i in range(3):
        tore((.2 + i * .022, 0, .09), (1, 0, 0), .017, .004, ('peint_rose', 'peint_jaune', 'peint_violet')[i], 28, 8)
    # ballon en cours de gonflage
    with os_('ballon_bouche', (.345, 0, .09)):
        with at(T(.335, 0, .09), R('Y', 90)):
            fo.ballon('rouge', .075, 0)
    glisse('ballon_bouche', (1.5, 0, 1.2), duree=1., t=(0, .15, .5, .501, .85, 1), forme=(0, .01, 1, -.1, -.06, 0))
    # grappe flottante
    rng = random.Random(49)
    coul = ('bleu', 'jaune', 'vert', 'rose', 'violet', 'orange', 'rouge')
    for i, (x, y, z) in enumerate(((-.03, -.085, .3), (-.1, .03, .33), (.03, .06, .31), (-.16, -.05, .27), (.08, -.03, .345), (-.04, .0, .42), (-.13, .1, .26))):
        with os_(f'ballon_{i + 1}', (-.04, 0, .16)):
            tuyau([(-.04, 0, .155), (-.04 + (x + .04) * .5, y * .4, .155 + (z - .155) * .5), (x, y, z)], .0011, 'email_blanc', 6, 5)
            with at(T(x, y, z), R('Z', i * 50), R('X', math.degrees(math.atan2(-y, .3))), R('Y', math.degrees(math.atan2(x + .04, .35)))):
                fo.ballon(coul[i], .056 + .006 * (i % 3), 0)
        pivote(f'ballon_{i + 1}', 'Y' if i % 2 else 'X', 9, duree=1., t=(0, .15 + i * .02, .4, .7, 1), forme=(0, 1, -.6, .3, 0))
    tore((-.04, 0, .155), (0, 1, 0), .01, .003, 'laiton', 20, 8)
    # poignées, pompe à pied miniature
    extr([(-.13, .005), (-.14, .03), (.1, .03), (.12, .015), (.09, .005)], .045, 'peint_rose', r=.008, b=.005, seg=2)
    poignee('peint_violet', 'peint_jaune', .105, 14, .0165, (-.045, 0, .008))
    detente('peint_jaune', 'laiton', (.0, 0, -.002))
    lathe([(0, .013), (.01, .018), (.08, .017), (.09, 0)], (.08, 0, .008), (.1, 0, -1), 'peint_violet', 24)
    crosse('peint_rose', 'peint_jaune', -.17, .085, .19)
    # caniche en ballons sur le canon !
    with at(T(.2, 0, .125), S(.55)):
        m = 'ballon_rose'
        sph((0, 0, .035), (.042, .016, .016), m, 18)
        for x in (-.04, .04):
            for s in mir():
                sph((x, .012, .012), (.011, .011, .024), m, 14)
        sph((.052, 0, .062), (.013, .013, .026), m, 14, R('Y', 20))
        sph((.075, 0, .092), (.026, .013, .013), m, 16)
        for s in mir():
            sph((.05, .013, .1), (.01, .01, .024), m, 14, R('X', -25))
        sph((-.058, 0, .065), (.008, .008, .025), m, 14, R('Y', -20))
        sph((-.068, 0, .096), .013, m, 14)
    point('gun_muzzle', (.35, 0, .09))
    point('gun_gripr', (-.055, 0, -.03))


@arme(50, 'w_rw_pistolet_echange', 'Pistolet à échange', vue=(.75, -1, .35), k=.6)
def pistolet_echange():
    # deux silhouettes dans deux bulles, flèches qui tournent, moitié bleue / moitié orange
    for s, m in ((1, 'peint_orange'), (-1, 'peint_bleu')):
        extr([(-.075, .025), (-.09, .055), (-.07, .09), (.04, .098), (.13, .09), (.13, .04), (.07, .025)], .026, m, s * .0135, r=.012, b=.005, seg=2)
    box((.02, 0, .062), (.21, .004, .062), 'or_', .001)
    # double canon torsadé en hélice (ADN)
    n = 60
    with os_('gun_barrels', (.13, 0, .065)):
        for k, m in enumerate(('peint_bleu', 'peint_orange')):
            tuyau([(.13 + .15 * t, .017 * math.cos(t * 9.4 + k * pi), .065 + .017 * math.sin(t * 9.4 + k * pi)) for t in np.linspace(0, 1, n)], .0075, m, 1, 12)
        for i in range(9):
            t = (i + .5) / 9
            c, q = .017 * math.cos(t * 9.4), .017 * math.sin(t * 9.4)
            cyl((.13 + .15 * t, c, .065 + q), (.13 + .15 * t, -c, .065 - q), .0025, 'lueur_blanche', seg=8)
    tourne('gun_barrels', 'X', 2, duree=.7)
    tube((.275, 0, .065), (.295, 0, .065), .031, .02, 'or_', seg=40, b=.003)
    for i, m in ((0, 'lueur_bleue'), (180, 'lueur_orange')):
        with at(T(.297, 0, .065), R('X', i)):
            tore((0, 0, 0), (1, 0, 0), .0255, .0035, m, 18, 8, 176, 2)
    # flèches d'échange tournantes sur le flanc
    for s in mir():
        nm = 'fleches_' + ('d' if s > 0 else 'g')
        with at(T(.0, -.0275, .062)):
            cyl((0, 0, 0), (0, -.004, 0), .03, 'laque_noire', seg=40, b=.001)
            tore((0, -.004, 0), (0, 1, 0), .0305, .003, 'or_', 40, 8)
            with os_(nm, (0, 0, 0)):
                for k, m in enumerate(('lueur_bleue', 'lueur_orange')):
                    with at(R('Y', k * 180)):
                        pts = [(.0215 * math.cos(rad(a)), .0215 * math.sin(rad(a))) for a in range(20, 141, 10)] + [(.0145 * math.cos(rad(a)), .0145 * math.sin(rad(a))) for a in range(140, 19, -10)]
                        extr(pts, .003, m, -.005, .0005)
                        with at(R('Y', -143)):
                            extr([(.0095, 0), (.018, .0135), (.0265, 0)], .003, m, -.005, .0005)
            tourne(nm, 'Y', 1, duree=.7)
    # deux bulles-témoins avec bonshommes
    with os_('bulles', (.01, 0, .135)):
        cyl((.01, 0, .095), (.01, 0, .118), .011, 'or_')
        box((.01, 0, .12), (.1, .016, .009), 'or_', .003)
        for x, m, v in ((-.032, 'lueur_bleue', 'verre_bleu'), (.052, 'lueur_orange', 'verre_ambre')):
            cyl((x, 0, .122), (x, 0, .13), .021, 'or_', seg=32, b=.002)
            sph((x, 0, .157), .03, v, 28)
            sph((x, 0, .1755), .0062, m, 14)
            loft([(x, 0, .167), (x, 0, .152)], [(.0075, .0045), (.0055, .004)], m, 3, 14, 2, up=(1, 0, 0))
            for s in mir():
                tuyau([(x, .006, .166), (x, .013, .158), (x, .0125, .149)], .0022, m, 4, 8)
                cyl((x, .003, .152), (x, .0045, .135), .0026, m, seg=8)
    tourne('bulles', 'Z', .5, duree=.7)
    # arrière : deux aiguilles d'horloge et antennes
    lathe([(0, .031), (.004, .033), (.014, .031), (.018, .02), (.018, 0)], (-.078, 0, .06), (-1, 0, 0), 'or_', 36)
    sph((-.097, 0, .06), (.01, .015, .015), 'lueur_cyan', 20)
    for s, m in ((1, 'lueur_orange'), (-1, 'lueur_bleue')):
        tuyau([(-.06, s * .015, .09), (-.075, s * .024, .12), (-.1, s * .028, .14)], .0024, 'or_', 6, 8)
        sph((-.102, s * .0283, .142), .006, m, 14)
        tuyau([(.05, s * .026, .035), (.1, s * .034, .035), (.14, s * .03, .045), (.16, s * .02, .055)], .0036, 'cuivre', 7, 9)
    # poignée bicolore
    for s, m in ((1, 'peint_orange'), (-1, 'peint_bleu')):
        loft([(-.03, s * .0085, .03), (-.042, s * .0085, -.01), (-.055, s * .0085, -.05), (-.066, s * .0085, -.08)], [(.0085, .021), (.0095, .0205), (.0095, .0225), (.0095, .024)], m, 2.8, 18, 6, up=(1, 0, 0))
    for i in range(5):
        with at(T(-.04 - i * .0062, 0, -.005 - i * .0165), R('Y', -16)):
            box((0, 0, 0), (.046, .0375, .003), 'or_', .001)
    box((-.067, 0, -.083), (.052, .04, .008), 'or_', .003)
    detente('laque_noire', 'or_', (.012, 0, .018), .06, .036)
    texte('MOI ⇄ TOI', .013, T(.075, -.0275, .082), 'or_', .0008) if False else None
    point('gun_muzzle', (.3, 0, .065))
    point('gun_gripr', (-.045, 0, -.02))
