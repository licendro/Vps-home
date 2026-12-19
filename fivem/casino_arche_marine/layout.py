"""L'Arche Marine - casino-navire sur pilotis relie a la plage par un pont.
Source unique de la geometrie (metres) : sert aux plans (plans.py) puis au modele 3D (Blender -> FiveM).
Repere : x le long du navire, 0 = poupe (cote plage / pont), proue vers +x ; y = travers (babord +y) ; z = altitude / mer.
Aucun equipement de jeu n'est pose : les zones de jeu sont des espaces vides reserves."""
import json, os

L = 160.0                       # longueur hors tout
LEVELS = [
    # id, nom, plancher z, hauteur, coque (x0, x1, demi-largeur), retrait des murs (pont exterieur)
    dict(id='N0', name='Cale - Chambre forte & darse', z=2.5, h=4.5, x0=6, x1=150, B=19, inset=1.0),
    dict(id='N1', name='Niveau 1 - Accueil, caisses & paris hippiques', z=7.0, h=6.0, x0=0, x1=160, B=22, inset=2.5),
    dict(id='N2', name='Niveau 2 - Jeux de table, restaurant & administration', z=13.0, h=6.0, x0=4, x1=154, B=21, inset=2.0),
    dict(id='N3', name='Niveau 3 - Espace VIP & grosses mises', z=19.0, h=6.0, x0=10, x1=146, B=19, inset=3.0),
    dict(id='N4', name='Niveau 4 - Hotel, suites & dortoirs du personnel', z=25.0, h=6.0, x0=16, x1=138, B=16, inset=2.5),
    dict(id='N5', name='Toit - Sky bar, piscine & heliport', z=31.0, h=4.0, x0=22, x1=138, B=13, inset=0.0),
]

# categories -> couleur des plans
CAT = {
    'public':  ('#f3e6c8', 'Accueil / circulations publiques'),
    'empty':   ('#fff6d6', 'Zone de jeu reservee (vide)'),
    'cash':    ('#f4c7bd', 'Caisses / change / coffres'),
    'bar':     ('#f6cf9f', 'Bars & restauration'),
    'admin':   ('#c9dcf2', 'Bureaux / administration'),
    'secu':    ('#a9b8cc', 'Securite / surveillance'),
    'vip':     ('#e2cdea', 'Espace VIP'),
    'hotel':   ('#cfe8cf', 'Hotel'),
    'staff':   ('#bfe3de', 'Personnel'),
    'tech':    ('#d5d5d5', 'Technique / logistique'),
    'wc':      ('#cfeaf5', 'Sanitaires / vestiaires'),
    'core':    ('#8f8f8f', 'Escaliers & ascenseurs'),
    'deck':    ('#d9b98c', 'Pont exterieur / terrasse'),
    'void':    ('#ffffff', 'Vide sur atrium'),
    'water':   ('#9fd3e6', 'Eau'),
}

# cages verticales communes a tous les niveaux (x0, x1, y0, y1)
CORES = [
    dict(n='A', name='Escalier + 2 ascenseurs publics', r=(40, 47, 6, 13)),
    dict(n='B', name='Escalier + 2 ascenseurs publics', r=(40, 47, -13, -6)),
    dict(n='C', name='Monte-charge + escalier de service', r=(128, 134, -5, 5)),
]
ATRIUM = (48, 64, -6, 6)        # vide sur N1 -> N3, verriere au toit


def R(name, cat, r, f=None, note=None):
    return dict(name=name, cat=cat, r=r, f=f or [], note=note)


ROOMS = {
    'N0': [
        R('Darse couverte - quai bateaux VIP & livraisons', 'water', (6, 30, -17, 17), ['dock']),
        R('Bureau des convoyeurs de fonds', 'cash', (30, 40, 7, 16), ['desk']),
        R('Armurerie de la securite', 'secu', (30, 40, -16, -7), ['racks']),
        R('Salle de comptage principale', 'cash', (47, 60, 7, 16), ['counttables']),
        R('Poste de garde de la cale', 'secu', (47, 56, -16, -7), ['desk', 'screens_s']),
        R('Couloir de service blinde', 'public', (30, 128, 5, 7)),
        R('Sas blinde (double porte)', 'cash', (56, 60, -7, 5), ['door2']),
        R('CHAMBRE FORTE PRINCIPALE', 'cash', (60, 80, -7, 5), ['vault']),
        R('Salle des coffres clients', 'cash', (80, 94, -7, 5), ['lockers']),
        R('Vestiaires personnel H', 'wc', (94, 108, 7, 16), ['lockers2']),
        R('Vestiaires personnel F', 'wc', (94, 108, -16, -7), ['lockers2']),
        R('Laverie & lingerie', 'tech', (108, 118, 7, 16)),
        R('Chambre froide', 'tech', (118, 128, 7, 16)),
        R('Reserves bars & cuisines', 'tech', (108, 128, -16, -7), ['shelves']),
        R('Stockage general', 'tech', (94, 128, -7, 5), ['shelves']),
        R('Machinerie, groupes electrogenes & dessalement', 'tech', (134, 150, -12, 12), ['machines']),
    ],
    'N1': [
        R('Grand hall d\'entree & portiques de securite', 'public', (2.5, 22, -8, 8), ['gates', 'sofa']),
        R('Accueil & reception', 'public', (8, 22, 8, 19.5), ['counter_s']),
        R('Vestiaire clients', 'wc', (8, 22, -19.5, -8), ['counter_n']),
        R('Guichets des caisses & bureau de change', 'cash', (22, 40, 6, 13), ['guichets']),
        R('Salle de comptage des caisses', 'cash', (22, 29, 13, 19.5), ['counttables']),
        R('Coffre de caisse', 'cash', (29, 36, 13, 19.5), ['vaultsmall']),
        R('Bureau du chef de caisse', 'admin', (36, 40, 13, 19.5), ['desk']),
        R('Poste de securite d\'entree', 'secu', (22, 30, -8, -3), ['desk', 'screens_s']),
        R('Boutique & bijouterie', 'public', (22, 36, -13, -8)),
        R('Sanitaires H/F', 'wc', (22, 36, -19.5, -13), ['wc']),
        R('Atrium central (verriere sur 3 niveaux)', 'public', ATRIUM, ['fountain']),
        R('Salle des paris hippiques - postes PC individuels', 'cash', (47, 84, 13, 20.5), ['pcs', 'screens_n']),
        R('Guichets de prise de paris', 'cash', (47, 84, 6, 13), ['pcs2', 'guichets_s']),
        R('Lounge des courses & bar sportif', 'bar', (47, 66, -20.5, -6), ['sofa', 'screens_s']),
        R('Grand bar central', 'bar', (66, 84, -12, 6), ['islandbar']),
        R('Zone machines a sous (vide)', 'empty', (84, 128, -18, 18)),
        R('Salle serveurs & informatique', 'tech', (134, 142, 0, 8), ['servers']),
        R('Local electrique & CVC', 'tech', (134, 142, -8, 0), ['machines']),
        R('Lounge de proue panoramique', 'bar', (142, 158, -9, 9), ['sofa']),
    ],
    'N2': [
        R('Restaurant panoramique', 'bar', (6, 26, -17, 17), ['dining']),
        R('Cuisines & plonge', 'tech', (26, 40, -17, -6), ['kitchen']),
        R('Bar a cocktails & comptoir de degustation', 'bar', (26, 40, 6, 17), ['bar_n']),
        R('Vide sur atrium', 'void', ATRIUM, ['void']),
        R('Zone jeux de table : blackjack, poker, roulette (vide)', 'empty', (47, 100, -17, 17)),
        R('Zone roue de la fortune (vide)', 'empty', (100, 116, -8, 8), ['wheel']),
        R('Salle de tournois de poker (vide)', 'empty', (100, 116, 8, 17)),
        R('Espace baccarat / punto banco (vide)', 'empty', (100, 116, -17, -8)),
        R('PC securite & videosurveillance', 'secu', (116, 128, 5, 16), ['monitors']),
        R('Salle serveurs & archives', 'tech', (116, 128, -16, -5), ['servers']),
        R('Couloir administration', 'public', (116, 150, -5, 5)),
        R('Ressources humaines & comptabilite', 'admin', (128, 134, 5, 14), ['desk']),
        R('Salle de pause du personnel', 'staff', (128, 134, -14, -5), ['sofa']),
        R('Bureau du directeur general', 'admin', (134, 146, 5, 12), ['desk', 'sofa']),
        R('Salle du conseil', 'admin', (134, 146, -12, -5), ['meeting']),
        R('Secretariat de direction', 'admin', (146, 152, -5, 5), ['desk']),
    ],
    'N3': [
        R('Belvedere & salon d\'honneur', 'vip', (13, 30, -12, 12), ['sofa']),
        R('Accueil VIP & conciergerie privee', 'vip', (30, 40, -5, 5), ['counter_s']),
        R('Vestiaire VIP', 'wc', (30, 40, 5, 16)),
        R('Salon cigare & cave', 'vip', (30, 40, -16, -5), ['sofa']),
        R('Vide sur atrium', 'void', ATRIUM, ['void']),
        R('Espace grosses mises - high limit (vide)', 'empty', (47, 84, -16, 16)),
        R('Salon prive 1 (vide)', 'empty', (84, 96, 4, 16)),
        R('Salon prive 2 (vide)', 'empty', (96, 108, 4, 16)),
        R('Salon prive 3 (vide)', 'empty', (84, 96, -16, -4)),
        R('Salon prive 4 (vide)', 'empty', (96, 108, -16, -4)),
        R('Couloir des salons', 'public', (84, 116, -4, 4)),
        R('Bureaux gestion VIP & relation joueurs', 'admin', (108, 116, 4, 15), ['desk']),
        R('Coffre VIP - depots des joueurs', 'cash', (108, 116, -15, -4), ['vaultsmall']),
        R('Bar VIP exclusif & club prive', 'bar', (116, 128, -13, 13), ['bar_s']),
        R('Salle de reunion VIP', 'vip', (134, 142, -4, 4), ['meeting']),
    ],
    'N4': [
        R('Suite presidentielle babord', 'hotel', (19, 32, 0, 13), ['bed2']),
        R('Suite presidentielle tribord', 'hotel', (19, 32, -13, 0), ['bed2']),
        R('Lobby hotel & conciergerie d\'etage', 'hotel', (32, 40, -5, 5), ['counter_s']),
        R('Couloir de l\'hotel', 'public', (47, 92, -1.5, 1.5)),
    ] + [R(f'Chambre {100 + i}', 'hotel', (47 + i * 5, 52 + i * 5, 1.5, 13.5), ['bed_n']) for i in range(9)]
      + [R(f'Chambre {200 + i}', 'hotel', (47 + i * 5, 52 + i * 5, -13.5, -1.5), ['bed_s']) for i in range(9)]
      + [
        R('Dortoirs individuels du personnel', 'staff', (92, 110, 1.5, 13.5), ['bunks']),
        R('Dortoirs collectifs / chambres de garde', 'staff', (92, 110, -13.5, -1.5), ['bunks']),
        R('Couloir du personnel', 'public', (92, 128, -1.5, 1.5)),
        R('Refectoire & salle de detente', 'staff', (110, 128, 1.5, 13), ['dining']),
        R('Douches & sanitaires du personnel', 'wc', (110, 120, -13, -1.5), ['wc']),
        R('Intendance & lingerie d\'etage', 'staff', (120, 128, -13, -1.5), ['shelves']),
        R('Bureau gestion hoteliere', 'admin', (134, 137, -4, 4), ['desk']),
    ],
    'N5': [
        R('Sky bar & lounge', 'bar', (24, 40, -11, 11), ['bar_s', 'sofa']),
        R('Verriere de l\'atrium', 'void', ATRIUM, ['void']),
        R('Piscine a debordement', 'water', (66, 92, -6, 6), ['pool']),
        R('Locaux techniques de toiture (CVC)', 'tech', (96, 104, -6, 6), ['machines']),
        R('Heliport (prive / securite)', 'deck', (106, 126, -10, 10), ['heli']),
    ],
}

# plage, pont, pilotis (situation)
SITE = dict(
    bridge=dict(x0=-180, x1=0, w=8, z_beach=3.0, z_ship=7.0, pile_step=12),
    pavilion=dict(r=(-210, -180, -14, 14), name='Pavillon d\'accueil plage : controle, voiturier, bar de plage'),
    beach_x=-185,
    piles=dict(step_x=12, rows=(-14, -5, 5, 14)),
    water_depth=7.0,
)

if __name__ == '__main__':
    out = dict(L=L, levels=LEVELS, cats=CAT, cores=CORES, atrium=ATRIUM, rooms=ROOMS, site=SITE)
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'layout.json')
    json.dump(out, open(p, 'w'), indent=1, ensure_ascii=False)
    print('ecrit', p)
