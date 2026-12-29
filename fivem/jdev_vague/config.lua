Config = {}

-- Commandes, réservées aux joueurs qui ont le droit ACE « command.<nom> » (groupe admin)
Config.CommandeVague = 'vague'              -- /vague [trajet]          sans trajet : la vague arrive droit sur toi
Config.CommandeCine = 'vague_cine'          -- /vague_cine [trajet] [tous]
Config.CommandeStop = 'vague_stop'
Config.CommandeTracer = 'vague_tracer'      -- /vague_tracer <nom> : enregistre un trajet en roulant ; la même commande pour finir
Config.CommandeListe = 'vague_liste'
Config.CommandeDiag = 'vague_diag'          -- écrit ce que ton jeu voit dans journal.txt

-- La vague
Config.Vitesse = 20.0                       -- mètres par seconde (20 = 72 km/h)
Config.Tranches = 2                         -- largeur : 1 = 62 m, 2 = 92 m, 3 = 122 m
Config.Enfoncement = 0.0                    -- 2.0 = enfonce la vague de 2 m dans le sol, donc moins haute (9 m au départ)
Config.Preparation = 6                      -- secondes entre la commande et la vague : les joueurs chargent les modèles
Config.Reste = 20                           -- secondes pendant lesquelles l'eau reste après le passage
Config.Longueur = 380.0                     -- longueur du trajet quand la vague vient vers toi (moitié avant, moitié après)

-- Joueurs et véhicules pris dans la vague
Config.Emporter = true
Config.Degats = 0                           -- points de vie perdus par seconde dans l'eau ; 0 = personne ne meurt

-- Ambiance
Config.Son = 1.0                            -- volume, de 0 à 1
Config.PorteeSon = 700.0
Config.Secousse = 1.0                       -- tremblement de caméra, 0 pour le couper
Config.Effets = true                        -- particules du jeu en plus des modèles
Config.Debris = 18                          -- objets emportés ; 0 pour aucun

Config.Textes = {
    lance = 'La vague arrive dans %d secondes.',
    enCours = 'Une vague est déjà en cours. Utilise /%s pour l\'arrêter.',
    inconnu = 'Trajet inconnu. Enregistrés : %s',
    aucun = 'aucun',
    arretee = 'La vague est arrêtée.',
    rien = 'Aucune vague en cours.',
    trace = 'Enregistrement du trajet « %s ». Avance dans le sens de l\'eau, puis retape /%s.',
    sauve = 'Trajet « %s » enregistré : %d m.',
    tropCourt = 'Trajet trop court : il faut au moins 80 m.',
    nom = 'Donne un nom au trajet : /%s canal',
    quitter = 'Retour arrière : quitter la cinématique',
    diag = 'État écrit dans journal.txt',
}
