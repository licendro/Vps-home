Config = {}

Config.Model = 'mccacruiser'
Config.Label = 'Sentinelle M.C.C.A'

-- Commandes (réservées aux agents M.C.C.A, sans message pour les autres)
--   /mccavehicule            -> livrée M.C.C.A
--   /mccavehicule banalisee  -> livrée banalisée
--   /mccavehicule mcca 12    -> numéro d'unité 12 (plaque MCCA 12)
--   /mccaranger              -> range le véhicule de service (dans ou à moins de 8 m)
Config.Command = 'mccavehicule'
Config.StoreCommand = 'mccaranger'
Config.MaxPerAgent = 1            -- un seul véhicule de service sorti par agent (l'ancien est rangé)

-- Qui peut sortir le véhicule : orion_irs (agents M.C.C.A) s'il est démarré, sinon ce métier / ces grades ESX.
Config.Fallback = { job = 'gouvernement', grades = { 'p_le_finance_responsable', 'p_le_finance_adjoint', 'p_le_finance_employ' } }

-- Apparence
Config.Liveries = { mcca = 0, banalisee = 1 }       -- index des livrées (pièce « livrée » du kit)
Config.Paint = {
    primary = { 14, 26, 48 },     -- bleu nuit
    secondary = { 12, 13, 16 },   -- noir
    metallic = true,
    pearl = 62, wheels = 0,       -- reflet nacré bleu foncé, jantes noires
}
Config.Plate = { format = 'MCCA %02d', style = 4 }   -- style 4 = plaque « exempt » (véhicule officiel)
Config.WindowTint = 3                               -- 0 aucune, 3 légère, 1 très sombre
Config.Callsign = true                              -- numéro d'unité sur les ailes / le toit (pièces du kit)

-- Extras du modèle : true = monté. 1 rampe de toit, 2 feux de calandre, 3 feux de pare-brise,
-- 4 feux de lunette arrière, 5/6 projecteurs de montant, 9 grille de séparation.
Config.Extras = { [1] = false, [2] = true, [3] = true, [4] = true, [5] = false, [6] = false, [9] = false }

-- Pièces du kit (type de pièce GTA = index de la variante ; -1 = aucune)
Config.Mods = {
    [5] = 0,    -- ordinateur de bord (support tablette)
    [43] = 0,   -- antenne de toit
    [44] = 0,   -- antennes de coffre
    [45] = 0,   -- antenne GPS
    [29] = 0,   -- équipement de coffre
    [1] = -1,   -- pare-chocs avant d'origine (pas de pare-buffle)
}
