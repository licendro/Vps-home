-- ===========================================================================
--  ORION LOTERIE — réglages. Données seulement (envoyées aux clients : rien de secret ici).
-- ===========================================================================
Config = {}

-- Qui utilise l'imprimerie et la machine de contrôle. grades = nil : tout le métier.
Config.Agents = {
    job = 'gouvernement',
    grades = {
        p_le_finance_responsable = true, p_le_finance_adjoint = true, p_le_finance_employ = true,
        gouverneur = true, vice_gouverneur = true,
    },
}
Config.Admins = { owner = true, admin = true, superadmin = true }   -- groupes ESX : posent les machines, passent les interdictions
Config.AgentsPeuventJouer = false   -- false : un agent ne peut ni gratter ni encaisser un ticket

-- Argent : compte société qui paie les gains. Trop peu d'argent sur le compte = paiement refusé.
Config.Societe = 'gouvernement'
Config.CompteJoueur = 'bank'        -- compte crédité au gagnant : 'bank' ou 'money'

-- Limites de l'écran d'impression
Config.Limites = {
    rouleaux = 10,                  -- rouleaux par impression
    parRouleau = { 25, 50, 100 },   -- choix proposés (tickets par rouleau)
    prix = 5000,                    -- prix maximum d'un ticket ($)
    gain = 1000000,                 -- gain maximum d'un ticket ($)
    lignes = 8,                     -- nombre maximum de gains différents
}
Config.Defaut = { rouleaux = 5, parRouleau = 100, grosLots = 1 }    -- grosLots : très bas exprès

-- Temps
Config.DureeRouleau = 40            -- impression d'un rouleau (s)
Config.DureeScan = 4500             -- contrôle d'un ticket (ms)
Config.ScanMax = 20                 -- tickets contrôlés à la suite
Config.DureeTirage = 6000           -- suspense par gagnant (ms)
Config.AnnonceTirage = true         -- résultat du tirage envoyé à tous les joueurs

-- Distances (m)
Config.Portee = 3.0                 -- utiliser une machine
Config.PorteePaiement = 6.0         -- le gagnant doit être à côté de l'agent
Config.Affichage = 35.0             -- animation des feuilles et des machines
Config.Son = 0.35                   -- volume des machines, de 0 à 1

-- Vol : true = n'importe qui peut prendre les carnets qui sortent de la chaîne (braquage).
-- Un lot volé peut être bloqué depuis l'écran : ses tickets ne seront plus payés.
Config.SortieVolable = true

-- ---------------------------------------------------------------------------
--  Jeux. type 'grattage' : gain révélé en grattant. type 'tirage' : gagnants tirés au sort par un agent.
--  petits = gains en plus du gros lot : { montant, nombre pour 1000 tickets }. Tout reste modifiable à l'écran.
--  image = web/img/ticket_<id>.png et web/img/ticket_<id>_couvert.png
-- ---------------------------------------------------------------------------
Config.Jeux = {
    { id = 'coffre',  type = 'grattage', nom = "Le Coffre d'État",  prix = 50,  max = 5000,
      petits = { { 250, 20 }, { 100, 100 }, { 50, 100 } } },
    { id = 'vespucci', type = 'grattage', nom = 'Soleil de Vespucci', prix = 20, max = 1500,
      petits = { { 100, 20 }, { 40, 110 }, { 20, 130 } } },
    { id = 'lingot',  type = 'grattage', nom = 'Lingot Noir',       prix = 200, max = 25000,
      petits = { { 1000, 20 }, { 400, 90 }, { 200, 70 } } },
    { id = 'grand',   type = 'tirage',   nom = 'Grand Tirage',      prix = 100, max = 20000,
      petits = { { 2000, 4 }, { 500, 10 } } },
}

-- ---------------------------------------------------------------------------
--  Imprimerie : modèles Blender fournis dans stream/. Posée en jeu avec /loterie_poser.
--  Longueur totale : 12,6 m + 5 fois le nombre de mètres de tapis (2 → 22,6 m ; 1 → 17,6 m ; 0 → 12,6 m).
-- ---------------------------------------------------------------------------
Config.Commandes = { poser = 'loterie_poser', retirer = 'loterie_retirer' }
Config.Chaine = {
    tapis = 2,                      -- mètres de tapis roulant entre deux machines
    vitesse = 0.5,                  -- vitesse du papier (m/s)
    reserve = true,                 -- bobines blanches en attente à gauche du dérouleur
}
