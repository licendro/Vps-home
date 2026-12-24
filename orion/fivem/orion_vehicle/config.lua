Config = {}

Config.Model = 'mccasentinelle'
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
Config.Liveries = { mcca = 0, banalisee = 1 }       -- livrées par texture (mccasentinelle_sign_1 / _sign_2)
Config.Paint = {
    primary = { 14, 26, 48 },     -- bleu nuit
    secondary = { 12, 13, 16 },   -- noir
    metallic = true,
    pearl = 62, wheels = 0,       -- reflet nacré bleu foncé
}
Config.Plate = { format = 'MCCA %02d', style = 4 }   -- style 4 = plaque « exempt » (véhicule officiel)
Config.WindowTint = 3                               -- 0 aucune, 3 légère, 1 très sombre

-- Extras du modèle : true = monté. 1 antenne aileron, 2 barre LED de plage arrière (false = totalement banalisée).
Config.Extras = { [1] = true, [2] = true }
