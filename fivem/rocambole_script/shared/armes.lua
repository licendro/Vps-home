-- Catalogue des 40 armes. Une seule source pour le client et le serveur : le client n'envoie
-- que le NOM d'un effet, jamais ses dégâts ; un tricheur ne peut donc pas les gonfler.
--
-- base    : arme GTA invisible qui donne la posture (visée, marche, synchronisation native)
-- tenue   : 'arme' (sur l'arme de base), 'dos', 'main'
-- mode    : 'semi', 'auto', 'charge' (maintenir), 'meche' (délai après l'appui)
-- cadence : ms entre deux tirs ; mun : tirs par chargeur ; recharge : ms
-- jauge   : 'chaleur' ou 'pression' ; portee : distance maximale (m) des effets autour du tireur
Armes = {}

local function A(id, t)
    t.id = id
    t.effets = t.effets or {}
    t.portee = t.portee or 250.0
    t.tenue = t.tenue or 'arme'
    Armes[id] = t
end

-- Grosse puissance -----------------------------------------------------------
A(1, { nom = 'Double batteuse', cat = 'Puissance', modele = 'w_rw_batteuse_d', gauche = 'w_rw_batteuse_g', base = 'WEAPON_MINIGUN',
    mode = 'auto', cadence = 70, mun = 600, recharge = 6000, jauge = 'chaleur', balle = 13,
    aide = 'Deux miniguns. Surveille la chaleur : à 100 %, ils se bloquent.' })
A(2, { nom = 'Canon de poche', cat = 'Puissance', modele = 'w_rw_canon_poche', base = 'WEAPON_FLAREGUN',
    mode = 'semi', cadence = 1400, mun = 3, recharge = 3500,
    aide = 'Petit pistolet, gros boulet : tu pars en arrière.',
    effets = { boulet = { type = 'souffle', rayon = 3.5, degats = 70, force = 14, haut = 5 }, boum = { type = 'explosion', genre = 1, echelle = 0.7 } } })
A(3, { nom = 'Canon de navire portatif', cat = 'Puissance', modele = 'w_rw_canon_navire', base = 'WEAPON_MINIGUN',
    mode = 'meche', charge = 3000, cadence = 4500, mun = 1, recharge = 4000,
    aide = 'Tire pour allumer la mèche : le coup part 3 secondes plus tard.',
    effets = { boulet = { type = 'souffle', rayon = 8, degats = 110, force = 22, haut = 9 }, boum = { type = 'explosion', genre = 5, echelle = 1.0 } } })
A(4, { nom = 'Orgue de Staline dorsal', cat = 'Puissance', modele = 'w_rw_orgue', tenue = 'dos', base = 'WEAPON_FLAREGUN',
    mode = 'semi', cadence = 5000, mun = 1, recharge = 8000,
    aide = 'Vise, tire : 12 roquettes partent de ton dos.',
    effets = { boum = { type = 'explosion', genre = 1, echelle = 0.5 } } })
A(5, { nom = 'Fusil à 8 canons', cat = 'Puissance', modele = 'w_rw_huit_canons', base = 'WEAPON_MUSKET',
    mode = 'semi', cadence = 420, mun = 8, recharge = 4000, balle = 55, special = 'Tout tirer d\'un coup',
    aide = 'Un coup par canon.' })
A(6, { nom = 'Gatling à vapeur', cat = 'Puissance', modele = 'w_rw_gatling_vapeur', base = 'WEAPON_MINIGUN',
    mode = 'auto', cadence = 95, mun = 300, recharge = 5000, jauge = 'pression', balle = 18, special = 'Tourner la manivelle (maintenir)',
    aide = 'Pas de pression, pas de tir. À 100 %, la soupape crache.',
    effets = { vapeur = { type = 'souffle', rayon = 4, degats = 12, force = 4, haut = 1 } } })
A(7, { nom = 'Mortier d\'épaule', cat = 'Puissance', modele = 'w_rw_mortier', base = 'WEAPON_RPG',
    mode = 'semi', cadence = 1800, mun = 4, recharge = 5000, portee = 260.0,
    aide = 'Tir en cloche : la trajectoire s\'affiche quand tu vises.',
    effets = { boulet = { type = 'souffle', rayon = 6, degats = 60, force = 14, haut = 8 }, boum = { type = 'explosion', genre = 4, echelle = 0.9 } } })
A(8, { nom = 'Canon à rails', cat = 'Puissance', modele = 'w_rw_rail', base = 'WEAPON_MUSKET',
    mode = 'charge', charge = 4000, cadence = 2500, mun = 2, recharge = 5000, portee = 420.0,
    aide = 'Maintiens 4 secondes : traverse plusieurs voitures.',
    effets = { rail = { type = 'frappe', degats = 200, vehicule = 900, force = 18, haut = 4 } } })
A(9, { nom = 'Lance-enclumes', cat = 'Puissance', modele = 'w_rw_lance_enclumes', base = 'WEAPON_RPG',
    mode = 'semi', cadence = 2200, mun = 3, recharge = 5000, portee = 200.0,
    aide = 'L\'enclume tombe du ciel sur le point visé.',
    effets = { enclume = { type = 'souffle', rayon = 3.2, degats = 160, vehicule = 700, force = 7, haut = 3, ecrase = true } } })
A(10, { nom = 'La Valise', cat = 'Puissance', modele = 'w_rw_valise', modele2 = false, tenue = 'arme', base = 'WEAPON_BAT', bascule = true,
    mode = 'semi', cadence = 1500, mun = 1, recharge = 1000, special = 'Désigner une cible', duree = 60000, balle = 16, portee = 90.0,
    aide = 'Pose la mallette : elle se déplie en tourelle (60 s). Tire encore pour la reprendre.' })

-- Éléments ---------------------------------------------------------------------
A(21, { nom = 'Lance-glace', cat = 'Éléments', modele = 'w_rw_glace', base = 'WEAPON_MINIGUN',
    mode = 'auto', cadence = 130, mun = 150, recharge = 4000, portee = 35.0,
    aide = 'Givre le sol (les voitures patinent) et gèle ceux qui restent dans le jet.',
    effets = { gel = { type = 'gel', cumul = 10, duree = 4000 }, sol = { type = 'zone', zone = 'glace', rayon = 4.5, duree = 25000 } } })
A(22, { nom = 'Canon à lave', cat = 'Éléments', modele = 'w_rw_lave', base = 'WEAPON_MINIGUN',
    mode = 'semi', cadence = 1000, mun = 8, recharge = 5000,
    aide = 'Flaque brûlante qui refroidit en rocher.',
    effets = { sol = { type = 'zone', zone = 'lave', rayon = 3.2, duree = 12000, degats = 9 } } })
A(23, { nom = 'Lance-tornade', cat = 'Éléments', modele = 'w_rw_tornade', base = 'WEAPON_RPG',
    mode = 'semi', cadence = 5000, mun = 2, recharge = 7000,
    aide = 'La tornade avance toute seule et emporte tout.',
    effets = { tornade = { type = 'zone', zone = 'tornade', rayon = 11, duree = 12000, vitesse = 6.0 } } })
A(24, { nom = 'Canon à eau', cat = 'Éléments', modele = 'w_rw_canon_eau', base = 'WEAPON_MINIGUN',
    mode = 'auto', cadence = 120, mun = 300, recharge = 4000, portee = 50.0,
    aide = 'Éteint les feux et repousse la foule.',
    effets = { eau = { type = 'eau', rayon = 2.6, force = 7 } } })
A(25, { nom = 'Lance-acide', cat = 'Éléments', modele = 'w_rw_acide', base = 'WEAPON_MINIGUN',
    mode = 'auto', cadence = 160, mun = 120, recharge = 4000, portee = 32.0,
    aide = 'Ronge la carrosserie : vitres, pneus, portières, puis moteur.',
    effets = { acide = { type = 'acide', degats = 5, vehicule = 22 } } })
A(26, { nom = 'Marteau sismique', cat = 'Éléments', modele = 'w_rw_marteau_sismique', base = 'WEAPON_BAT', melee = true,
    mode = 'semi', cadence = 2600, portee = 20.0,
    aide = 'Frappe le sol : onde de choc tout autour.',
    effets = { onde = { type = 'onde', rayon = 13, degats = 35, force = 8, haut = 8 } } })
A(27, { nom = 'Arc de foudre', cat = 'Éléments', modele = 'w_rw_arc_foudre', base = 'WEAPON_MUSKET',
    mode = 'charge', charge = 650, cadence = 1300, mun = 6, recharge = 2500,
    aide = 'Maintiens pour bander : l\'éclair tombe où la flèche se plante.',
    effets = { foudre = { type = 'foudre', rayon = 4.5, degats = 85, vehicule = 350, force = 6, haut = 4 } } })
A(28, { nom = 'Canon à sable', cat = 'Éléments', modele = 'w_rw_sable', base = 'WEAPON_MINIGUN',
    mode = 'semi', cadence = 3000, mun = 3, recharge = 6000,
    aide = 'Un nuage qui aveugle toute la rue.',
    effets = { nuage = { type = 'zone', zone = 'sable', rayon = 16, duree = 14000 } } })

-- Absurde ----------------------------------------------------------------------
A(29, { nom = 'Lance-poulets', cat = 'Absurde', modele = 'w_rw_lance_poulets', base = 'WEAPON_RPG',
    mode = 'semi', cadence = 900, mun = 6, recharge = 4000, portee = 160.0,
    aide = 'Le poulet explosif court vers sa cible.',
    effets = { boum = { type = 'explosion', genre = 1, echelle = 0.7 }, plumes = { type = 'souffle', rayon = 3.5, degats = 20, force = 7, haut = 4, fx = 'plumes' } } })
A(30, { nom = 'Canon à pastèques', cat = 'Absurde', modele = 'w_rw_canon_pasteques', base = 'WEAPON_RPG',
    mode = 'semi', cadence = 650, mun = 8, recharge = 4000,
    aide = 'Ça tache.',
    effets = { splash = { type = 'souffle', rayon = 2.6, degats = 28, force = 9, haut = 3, tache = 'pasteque', fx = 'jus' } } })
A(31, { nom = 'Lance-tronçonneuses', cat = 'Absurde', modele = 'w_rw_lance_tronco', base = 'WEAPON_RPG',
    mode = 'semi', cadence = 1500, mun = 4, recharge = 4500,
    aide = 'Elles se plantent et continuent de tourner.',
    effets = { scie = { type = 'souffle', rayon = 1.7, degats = 14, vehicule = 45, force = 0, haut = 0, fx = 'etincelles' } } })
A(32, { nom = 'Bazooka à confettis', cat = 'Absurde', modele = 'w_rw_bazooka', base = 'WEAPON_RPG',
    mode = 'semi', cadence = 1300, mun = 5, recharge = 3000,
    aide = 'Inoffensif… en général.',
    effets = { fete = { type = 'souffle', rayon = 0.1, degats = 0, force = 0, haut = 0, fx = 'confettis' }, boum = { type = 'explosion', genre = 38, echelle = 1.0 } } })
A(33, { nom = 'Canon à vaches', cat = 'Absurde', modele = 'w_rw_canon_vaches', base = 'WEAPON_RPG',
    mode = 'semi', cadence = 2000, mun = 3, recharge = 5000,
    aide = 'Une vache, très loin, très vite.',
    effets = { meuh = { type = 'souffle', rayon = 3.4, degats = 90, vehicule = 380, force = 24, haut = 8 } } })
A(34, { nom = 'Fusil à abeilles', cat = 'Absurde', modele = 'w_rw_fusil_abeilles', base = 'WEAPON_MUSKET',
    mode = 'semi', cadence = 2500, mun = 4, recharge = 4500, portee = 160.0,
    aide = 'L\'essaim poursuit la cible visée.',
    effets = { piqure = { type = 'frappe', degats = 6, force = 0, haut = 0, crispe = true } } })
A(35, { nom = 'Lance-pianos', cat = 'Absurde', modele = 'w_rw_lance_pianos', base = 'WEAPON_RPG',
    mode = 'semi', cadence = 2500, mun = 2, recharge = 6000,
    aide = 'Fausse note garantie à l\'impact.',
    effets = { piano = { type = 'souffle', rayon = 3.8, degats = 120, vehicule = 500, force = 12, haut = 5, fx = 'bois', ecrase = true } } })
A(36, { nom = 'Pistolet à bulles', cat = 'Absurde', modele = 'w_rw_pistolet_bulles', base = 'WEAPON_FLAREGUN',
    mode = 'semi', cadence = 900, mun = 6, recharge = 2500, portee = 90.0,
    aide = 'Enferme la cible, qui s\'envole… puis retombe.',
    effets = { bulle = { type = 'bulle', duree = 6500, montee = 1.6 } } })
A(37, { nom = 'Mitrailleuse à baguettes', cat = 'Absurde', modele = 'w_rw_mitrailleuse_baguettes', base = 'WEAPON_MINIGUN',
    mode = 'auto', cadence = 130, mun = 90, recharge = 4000,
    aide = 'Fabrication française.',
    effets = { baguette = { type = 'frappe', degats = 11, vehicule = 18, force = 2, haut = 0.5 } } })
A(38, { nom = 'Canon à clowns', cat = 'Absurde', modele = 'w_rw_canon_clowns', base = 'WEAPON_RPG',
    mode = 'semi', cadence = 1700, mun = 4, recharge = 4000,
    aide = 'Fumée colorée et coup de klaxon.',
    effets = { pouet = { type = 'souffle', rayon = 5, degats = 25, force = 11, haut = 6, fx = 'clown' }, fumee = { type = 'zone', zone = 'clown', rayon = 6, duree = 9000 } } })

-- Mêlée --------------------------------------------------------------------------
A(39, { nom = 'Gant-fusée', cat = 'Mêlée', modele = 'w_rw_gant_fusee', tenue = 'main', base = 'WEAPON_UNARMED', melee = true,
    mode = 'semi', cadence = 1100, portee = 8.0,
    aide = 'Un coup de poing qui envoie valser une voiture.',
    effets = { ko = { type = 'frappe', degats = 90, vehicule = 250, force = 26, haut = 8 } } })
A(40, { nom = 'Tronçonneuse double lame', cat = 'Mêlée', modele = 'w_rw_tronco_double', base = 'WEAPON_BAT', melee = true,
    mode = 'auto', cadence = 200, portee = 8.0,
    aide = 'Maintiens : une lame devant, une lame derrière.',
    effets = { scie = { type = 'souffle', rayon = 1.9, degats = 16, vehicule = 40, force = 1, haut = 0, fx = 'etincelles' } } })
A(41, { nom = 'Marteau à réaction', cat = 'Mêlée', modele = 'w_rw_marteau_reaction', base = 'WEAPON_BAT', melee = true,
    mode = 'charge', charge = 700, cadence = 1500, portee = 14.0,
    aide = 'Maintiens pour lancer le réacteur : il t\'emporte dans le coup.',
    effets = { choc = { type = 'souffle', rayon = 3, degats = 110, vehicule = 420, force = 22, haut = 6 } } })
A(42, { nom = 'Fouet électrique', cat = 'Mêlée', modele = 'w_rw_fouet', tenue = 'main', base = 'WEAPON_UNARMED', melee = true,
    mode = 'semi', cadence = 1200, portee = 16.0, allonge = 11.0,
    aide = 'Attrape la cible (11 m) et la ramène.',
    effets = { attrape = { type = 'tire', degats = 18, vitesse = 13, duree = 700, choc = true } } })
A(43, { nom = 'Parapluie blindé', cat = 'Mêlée', modele = 'w_rw_parapluie', modele2 = 'w_rw_parapluie_ouvert', base = 'WEAPON_MUSKET', base2 = 'WEAPON_FLAREGUN', bascule = true,
    mode = 'semi', cadence = 380, mun = 10, recharge = 2800, balle = 42, special = 'Ouvrir / fermer',
    aide = 'Fermé : fusil. Ouvert : bouclier de face.' })
A(44, { nom = 'Guitare lance-flammes', cat = 'Mêlée', modele = 'w_rw_guitare', base = 'WEAPON_MINIGUN',
    mode = 'auto', cadence = 150, mun = 160, recharge = 3500, portee = 20.0,
    aide = 'Chaque accord crache du feu.',
    effets = { brule = { type = 'brule', degats = 4, vehicule = 14 } } })

-- Gadgets ------------------------------------------------------------------------
A(45, { nom = 'Lance-grappin', cat = 'Gadgets', modele = 'w_rw_lance_grappin', base = 'WEAPON_MUSKET',
    mode = 'semi', cadence = 1200, portee = 95.0,
    aide = 'Sur un mur : il te tracte. Sur un véhicule ou quelqu\'un : il le tire vers toi.',
    effets = { tire = { type = 'tire', degats = 0, vitesse = 15, duree = 2600 } } })
A(46, { nom = 'Lance-colle', cat = 'Gadgets', modele = 'w_rw_lance_colle', base = 'WEAPON_MINIGUN',
    mode = 'semi', cadence = 700, mun = 8, recharge = 3500,
    aide = 'Bloque pieds et roues au sol.',
    effets = { flaque = { type = 'zone', zone = 'colle', rayon = 3.0, duree = 14000 } } })
A(47, { nom = 'Fusil à disques', cat = 'Gadgets', modele = 'w_rw_fusil_disques', base = 'WEAPON_MUSKET',
    mode = 'semi', cadence = 520, mun = 8, recharge = 3500,
    aide = 'Les lames ricochent sur les murs.',
    effets = { lame = { type = 'frappe', degats = 45, vehicule = 60, force = 3, haut = 1 } } })
A(48, { nom = 'Lance-drones', cat = 'Gadgets', modele = 'w_rw_lance_drones', base = 'WEAPON_RPG',
    mode = 'semi', cadence = 4000, mun = 2, recharge = 7000,
    aide = 'Cinq petits drones kamikazes.',
    effets = { boum = { type = 'explosion', genre = 1, echelle = 0.55 } } })
A(49, { nom = 'Canon à ballons', cat = 'Gadgets', modele = 'w_rw_canon_ballons', base = 'WEAPON_MUSKET',
    mode = 'semi', cadence = 900, mun = 6, recharge = 3000, portee = 120.0,
    aide = 'Accroche des ballons : la cible décolle.',
    effets = { ballons = { type = 'ballons', duree = 9000, montee = 2.4 } } })
A(50, { nom = 'Pistolet à échange', cat = 'Gadgets', modele = 'w_rw_pistolet_echange', base = 'WEAPON_FLAREGUN',
    mode = 'semi', cadence = 3000, mun = 3, recharge = 4000, portee = 110.0,
    aide = 'Tu prends la place de ta cible, elle prend la tienne.',
    effets = { echange = { type = 'echange' } } })
