Config = {}

-- Accès ----------------------------------------------------------------------
-- false : seuls les admins (ACE « rocambole.menu ») ouvrent le menu ; les autres joueurs
--         reçoivent une arme par /rwdonner ou par un export (voir README).
-- true  : tout le monde a le menu (serveur fun / test).
Config.AccesLibre = false

-- Utiliser ox_inventory s'il est démarré : les armes sont des objets, avec munitions et usure.
-- false : le script fonctionne seul.
Config.Ox = true

-- Écrit dans journal.txt (dossier de la ressource) ce que le jeu affiche à chaque arme sortie.
-- Utile pour la mise au point ; à passer à false ensuite.
Config.Journal = true

-- Touches par défaut, modifiables par chaque joueur dans Paramètres > Touches > FiveM.
Config.Touches = { menu = 'F9', special = 'G', recharger = 'R', ranger = 'X' }

-- Équilibrage ----------------------------------------------------------------
Config.PvP = true                    -- false : les effets ne touchent jamais les autres joueurs
Config.Degats = 1.0                  -- multiplicateur général sur les joueurs et les PNJ
Config.DegatsVehicules = 1.0
Config.MunitionsInfinies = false     -- true : plus de rechargement ni de munitions à acheter
Config.TourelleAttaqueJoueurs = true -- La Valise tire aussi sur les joueurs désignés par son propriétaire
Config.ConfettisPieges = 6           -- le bazooka à confettis explose vraiment 1 fois sur N (0 = jamais)

-- Zones sans armes : impossible de tirer dedans, et on n'y subit aucun effet.
Config.ZonesSures = {
    -- { pos = vector3(-268.0, -957.0, 31.2), rayon = 60.0 },
}

-- Réseau ---------------------------------------------------------------------
Config.PorteeReseau = 300.0          -- distance (m) à laquelle les autres joueurs voient et subissent les tirs
Config.Volume = 0.7                  -- volume des sons, de 0 à 1
