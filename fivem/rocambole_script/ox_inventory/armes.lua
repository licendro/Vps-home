		-- Armes rocambolesques : à coller dans ox_inventory/data/weapons.lua, juste après « Weapons = { »
		['WEAPON_RW_BATTEUSE'] = {
			label = 'Double batteuse',
			description = 'Deux miniguns. Surveille la chaleur : à 100 %, ils se bloquent.',
			weight = 9000,
			durability = 0.01,
			ammoname = 'ammo-rw-balle',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_BATTEUSE.png' },
		},

		['WEAPON_RW_CANON_POCHE'] = {
			label = 'Canon de poche',
			description = 'Petit pistolet, gros boulet : tu pars en arrière.',
			weight = 1500,
			durability = 0.1,
			ammoname = 'ammo-rw-boulet',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_CANON_POCHE.png' },
		},

		['WEAPON_RW_CANON_NAVIRE'] = {
			label = 'Canon de navire portatif',
			description = 'Tire pour allumer la mèche : le coup part 3 secondes plus tard.',
			weight = 9000,
			durability = 0.1,
			ammoname = 'ammo-rw-boulet',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_CANON_NAVIRE.png' },
		},

		['WEAPON_RW_ORGUE'] = {
			label = 'Orgue de Staline dorsal',
			description = 'Vise, tire : 12 roquettes partent de ton dos.',
			weight = 1500,
			durability = 0.1,
			ammoname = 'ammo-rw-roquette',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_ORGUE.png' },
		},

		['WEAPON_RW_HUIT_CANONS'] = {
			label = 'Fusil à 8 canons',
			description = 'Un coup par canon.',
			weight = 4500,
			durability = 0.1,
			ammoname = 'ammo-rw-balle',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_HUIT_CANONS.png' },
		},

		['WEAPON_RW_GATLING_VAPEUR'] = {
			label = 'Gatling à vapeur',
			description = 'Pas de pression, pas de tir. À 100 %, la soupape crache.',
			weight = 9000,
			durability = 0.01,
			ammoname = 'ammo-rw-balle',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_GATLING_VAPEUR.png' },
		},

		['WEAPON_RW_MORTIER'] = {
			label = 'Mortier d\'épaule',
			description = 'Tir en cloche : la trajectoire s\'affiche quand tu vises.',
			weight = 7000,
			durability = 0.1,
			ammoname = 'ammo-rw-roquette',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_MORTIER.png' },
		},

		['WEAPON_RW_RAIL'] = {
			label = 'Canon à rails',
			description = 'Maintiens 4 secondes : traverse plusieurs voitures.',
			weight = 4500,
			durability = 0.1,
			ammoname = 'ammo-rw-barreau',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_RAIL.png' },
		},

		['WEAPON_RW_LANCE_ENCLUMES'] = {
			label = 'Lance-enclumes',
			description = 'L\'enclume tombe du ciel sur le point visé.',
			weight = 7000,
			durability = 0.1,
			ammoname = 'ammo-rw-enclume',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_LANCE_ENCLUMES.png' },
		},

		['WEAPON_RW_VALISE'] = {
			label = 'La Valise',
			description = 'Pose la mallette : elle se déplie en tourelle (60 s). Tire encore pour la reprendre.',
			weight = 3500,
			durability = 0.1,
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_VALISE.png' },
		},

		['WEAPON_RW_GLACE'] = {
			label = 'Lance-glace',
			description = 'Givre le sol (les voitures patinent) et gèle ceux qui restent dans le jet.',
			weight = 9000,
			durability = 0.01,
			ammoname = 'ammo-rw-azote',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_GLACE.png' },
		},

		['WEAPON_RW_LAVE'] = {
			label = 'Canon à lave',
			description = 'Flaque brûlante qui refroidit en rocher.',
			weight = 9000,
			durability = 0.1,
			ammoname = 'ammo-rw-magma',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_LAVE.png' },
		},

		['WEAPON_RW_TORNADE'] = {
			label = 'Lance-tornade',
			description = 'La tornade avance toute seule et emporte tout.',
			weight = 7000,
			durability = 0.1,
			ammoname = 'ammo-rw-vent',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_TORNADE.png' },
		},

		['WEAPON_RW_CANON_EAU'] = {
			label = 'Canon à eau',
			description = 'Éteint les feux et repousse la foule.',
			weight = 9000,
			durability = 0.01,
			ammoname = 'ammo-rw-eau',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_CANON_EAU.png' },
		},

		['WEAPON_RW_ACIDE'] = {
			label = 'Lance-acide',
			description = 'Ronge la carrosserie : vitres, pneus, portières, puis moteur.',
			weight = 9000,
			durability = 0.01,
			ammoname = 'ammo-rw-acide',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_ACIDE.png' },
		},

		['WEAPON_RW_MARTEAU_SISMIQUE'] = {
			label = 'Marteau sismique',
			description = 'Frappe le sol : onde de choc tout autour.',
			weight = 3500,
			durability = 0.1,
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_MARTEAU_SISMIQUE.png' },
		},

		['WEAPON_RW_ARC_FOUDRE'] = {
			label = 'Arc de foudre',
			description = 'Maintiens pour bander : l\'éclair tombe où la flèche se plante.',
			weight = 4500,
			durability = 0.1,
			ammoname = 'ammo-rw-fleche',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_ARC_FOUDRE.png' },
		},

		['WEAPON_RW_SABLE'] = {
			label = 'Canon à sable',
			description = 'Un nuage qui aveugle toute la rue.',
			weight = 9000,
			durability = 0.1,
			ammoname = 'ammo-rw-sable',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_SABLE.png' },
		},

		['WEAPON_RW_LANCE_POULETS'] = {
			label = 'Lance-poulets',
			description = 'Le poulet explosif court vers sa cible.',
			weight = 7000,
			durability = 0.1,
			ammoname = 'ammo-rw-poulet',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_LANCE_POULETS.png' },
		},

		['WEAPON_RW_CANON_PASTEQUES'] = {
			label = 'Canon à pastèques',
			description = 'Ça tache.',
			weight = 7000,
			durability = 0.1,
			ammoname = 'ammo-rw-pasteque',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_CANON_PASTEQUES.png' },
		},

		['WEAPON_RW_LANCE_TRONCO'] = {
			label = 'Lance-tronçonneuses',
			description = 'Elles se plantent et continuent de tourner.',
			weight = 7000,
			durability = 0.1,
			ammoname = 'ammo-rw-tronco',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_LANCE_TRONCO.png' },
		},

		['WEAPON_RW_BAZOOKA'] = {
			label = 'Bazooka à confettis',
			description = 'Inoffensif… en général.',
			weight = 7000,
			durability = 0.1,
			ammoname = 'ammo-rw-confettis',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_BAZOOKA.png' },
		},

		['WEAPON_RW_CANON_VACHES'] = {
			label = 'Canon à vaches',
			description = 'Une vache, très loin, très vite.',
			weight = 7000,
			durability = 0.1,
			ammoname = 'ammo-rw-vache',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_CANON_VACHES.png' },
		},

		['WEAPON_RW_FUSIL_ABEILLES'] = {
			label = 'Fusil à abeilles',
			description = 'L\'essaim poursuit la cible visée.',
			weight = 4500,
			durability = 0.1,
			ammoname = 'ammo-rw-abeilles',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_FUSIL_ABEILLES.png' },
		},

		['WEAPON_RW_LANCE_PIANOS'] = {
			label = 'Lance-pianos',
			description = 'Fausse note garantie à l\'impact.',
			weight = 7000,
			durability = 0.1,
			ammoname = 'ammo-rw-piano',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_LANCE_PIANOS.png' },
		},

		['WEAPON_RW_PISTOLET_BULLES'] = {
			label = 'Pistolet à bulles',
			description = 'Enferme la cible, qui s\'envole… puis retombe.',
			weight = 1500,
			durability = 0.1,
			ammoname = 'ammo-rw-savon',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_PISTOLET_BULLES.png' },
		},

		['WEAPON_RW_MITRAILLEUSE_BAGUETTES'] = {
			label = 'Mitrailleuse à baguettes',
			description = 'Fabrication française.',
			weight = 9000,
			durability = 0.01,
			ammoname = 'ammo-rw-baguette',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_MITRAILLEUSE_BAGUETTES.png' },
		},

		['WEAPON_RW_CANON_CLOWNS'] = {
			label = 'Canon à clowns',
			description = 'Fumée colorée et coup de klaxon.',
			weight = 7000,
			durability = 0.1,
			ammoname = 'ammo-rw-clown',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_CANON_CLOWNS.png' },
		},

		['WEAPON_RW_GANT_FUSEE'] = {
			label = 'Gant-fusée',
			description = 'Un coup de poing qui envoie valser une voiture.',
			weight = 1200,
			durability = 0.1,
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_GANT_FUSEE.png' },
		},

		['WEAPON_RW_TRONCO_DOUBLE'] = {
			label = 'Tronçonneuse double lame',
			description = 'Maintiens : une lame devant, une lame derrière.',
			weight = 3500,
			durability = 0.01,
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_TRONCO_DOUBLE.png' },
		},

		['WEAPON_RW_MARTEAU_REACTION'] = {
			label = 'Marteau à réaction',
			description = 'Maintiens pour lancer le réacteur : il t\'emporte dans le coup.',
			weight = 3500,
			durability = 0.1,
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_MARTEAU_REACTION.png' },
		},

		['WEAPON_RW_FOUET'] = {
			label = 'Fouet électrique',
			description = 'Attrape la cible (11 m) et la ramène.',
			weight = 900,
			durability = 0.1,
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_FOUET.png' },
		},

		['WEAPON_RW_PARAPLUIE'] = {
			label = 'Parapluie blindé',
			description = 'Fermé : fusil. Ouvert : bouclier de face.',
			weight = 4500,
			durability = 0.1,
			ammoname = 'ammo-rw-balle',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_PARAPLUIE.png' },
		},

		['WEAPON_RW_GUITARE'] = {
			label = 'Guitare lance-flammes',
			description = 'Chaque accord crache du feu.',
			weight = 9000,
			durability = 0.01,
			ammoname = 'ammo-rw-essence',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_GUITARE.png' },
		},

		['WEAPON_RW_LANCE_GRAPPIN'] = {
			label = 'Lance-grappin',
			description = 'Sur un mur : il te tracte. Sur un véhicule ou quelqu\'un : il le tire vers toi.',
			weight = 4500,
			durability = 0.1,
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_LANCE_GRAPPIN.png' },
		},

		['WEAPON_RW_LANCE_COLLE'] = {
			label = 'Lance-colle',
			description = 'Bloque pieds et roues au sol.',
			weight = 9000,
			durability = 0.1,
			ammoname = 'ammo-rw-colle',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_LANCE_COLLE.png' },
		},

		['WEAPON_RW_FUSIL_DISQUES'] = {
			label = 'Fusil à disques',
			description = 'Les lames ricochent sur les murs.',
			weight = 4500,
			durability = 0.1,
			ammoname = 'ammo-rw-disque',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_FUSIL_DISQUES.png' },
		},

		['WEAPON_RW_LANCE_DRONES'] = {
			label = 'Lance-drones',
			description = 'Cinq petits drones kamikazes.',
			weight = 7000,
			durability = 0.1,
			ammoname = 'ammo-rw-drones',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_LANCE_DRONES.png' },
		},

		['WEAPON_RW_CANON_BALLONS'] = {
			label = 'Canon à ballons',
			description = 'Accroche des ballons : la cible décolle.',
			weight = 4500,
			durability = 0.1,
			ammoname = 'ammo-rw-ballon',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_CANON_BALLONS.png' },
		},

		['WEAPON_RW_PISTOLET_ECHANGE'] = {
			label = 'Pistolet à échange',
			description = 'Tu prends la place de ta cible, elle prend la tienne.',
			weight = 1500,
			durability = 0.1,
			ammoname = 'ammo-rw-pile',
			client = { image = 'nui://rocambole_script/html/items/WEAPON_RW_PISTOLET_ECHANGE.png' },
		},
