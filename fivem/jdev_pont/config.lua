Config = {}

-- Commandes, réservées aux joueurs qui ont le droit ACE « command.<nom> » (groupe admin)
Config.CommandeExploser = 'pont_exploser'
Config.CommandeCine = 'pont_cine'       -- même chose, filmé : /pont_cine [explosion] [tous]
Config.CommandeDiag = 'pont_diag'       -- écrit l'état vu par ton jeu dans journal.txt
Config.CommandeLointain = 'pont_lointain' -- essai : masque ou remet le décor lointain (port et aéroport), pour toi seul
Config.CommandeReparer = 'pont_reparer'
Config.CommandeAller = 'pont_tp'        -- téléporte l'admin au milieu du pont, pour les tests

-- Explosions possibles : /pont_exploser milieu
Config.Defaut = 'piliers'
Config.Explosions = {
    piliers = 'les deux piliers sautent',
    milieu = 'le milieu de la route saute, les piliers restent debout',
    cables = 'les câbles lâchent, toute la route se décroche',
    ouest = 'le pilier côté aéroport saute',
    est = 'le pilier côté port saute',
    chaine = 'charges en chaîne sur toute la route, puis les deux piliers',
}

Config.Preparation = 8                  -- secondes entre la commande et l'explosion : les joueurs chargent les morceaux
Config.Distance = 1800.0                -- distance (m) à laquelle les morceaux du pont existent
Config.Son = 1.0                        -- volume général, de 0 à 1
Config.PorteeSon = 2200.0               -- distance (m) à laquelle on n'entend plus rien
Config.Secousse = 1.0                   -- force des tremblements de caméra, 0 pour les couper
-- Vu de loin (plus de 750 m), le jeu affiche un décor simplifié où le pont intact est soudé au port et à l'aéroport.
Config.PorteeDetail = 2.5               -- garde le décor détaillé jusqu'à 2,5 fois plus loin quand le pont est détruit ; 1.0 pour couper
Config.MasquerLointain = false          -- true : cache ce décor simplifié. Le pont disparaît, mais une partie du port et de l'aéroport aussi
Config.Fumee = true                     -- fumée légère sur les ruines

Config.Textes = {
    lance = 'Le pont explose dans %d secondes.',
    dejaDetruit = 'Le pont est déjà détruit. Utilise /%s pour le remettre.',
    inconnue = 'Explosion inconnue. Au choix : %s',
    quitter = 'Retour arrière : quitter la cinématique',
    diag = 'État écrit dans journal.txt',
    repare = 'Le pont est réparé.',
    dejaIntact = 'Le pont est déjà intact.',
}
