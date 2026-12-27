"""Projectiles et accessoires, livrés comme objets séparés pour le futur script."""
from modele import *
import formes as fo
from . import arme

arme(9, 'w_rw_enclume', 'Enclume 100 T', vue=(.7, -1, .5))(fo.enclume)
arme(4, 'w_rw_roquette', 'Mini-roquette', tex=1024)(fo.roquette)
arme(27, 'w_rw_fleche', 'Flèche-foudre', tex=1024)(fo.fleche)
arme(29, 'w_rw_poulet', 'Poulet explosif', vue=(1, -.9, .3), k=.7)(fo.poulet)
arme(30, 'w_rw_pasteque', 'Pastèque', tex=1024)(fo.pasteque)
arme(31, 'w_rw_tronco', 'Tronçonneuse volante')(fo.tronconneuse)
arme(33, 'w_rw_vache', 'Vache', vue=(1, -.95, .25), k=3.)(fo.vache)
arme(34, 'w_rw_abeille', 'Abeille', vue=(1, -.9, .5), k=.18, tex=1024)(fo.abeille)
arme(35, 'w_rw_piano', 'Piano à queue', vue=(-1, -.75, .75), k=2.)(fo.piano)
arme(36, 'w_rw_bulle', 'Bulle géante', tex=1024)(fo.bulle)
arme(36, 'w_rw_bulle_xl', 'Bulle prison', tex=1024)(lambda: fo.bulle(1.25))


@arme(3, 'w_rw_boulet', 'Boulet de canon', tex=1024, k=.6)
def boulet():
    fo.sph((0, 0, 0), .12, 'fonte', 40)
    fo.lathe([(0, .121), (.004, .1235), (.008, .121)], (-.004, 0, 0), (1, 0, 0), 'fonte', 48)


arme(37, 'w_rw_baguette', 'Baguette tradition', tex=1024, vue=(.4, -1, .8))(fo.baguette)
arme(38, 'w_rw_clown', 'Tête de clown', vue=(1, -.5, .12), k=.6)(fo.clown_tete)
arme(45, 'w_rw_crochet', 'Grappin', tex=1024, k=.5)(fo.grappin)
arme(47, 'w_rw_disque', 'Lame-disque', tex=1024, vue=(.5, -1, .9), k=.5)(fo.disque)
arme(48, 'w_rw_drone', 'Drone kamikaze', vue=(1, -1, .8), k=.35)(fo.drone)
arme(49, 'w_rw_ballon', 'Ballon', tex=1024)(lambda: fo.ballon('rouge'))
