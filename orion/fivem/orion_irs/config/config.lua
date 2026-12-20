-- ===========================================================================
--  ORION — Configuration générale (partagée serveur / client / site web)
--  Rien à mettre dans server.cfg. Le pont vers le site : server/bridge_config.lua.
--  Uniquement des DONNÉES ici (pas de fonctions) : la config est aussi envoyée au site web.
-- ===========================================================================
Config = Config or {}

Config.Branding = {
    os = 'Orion OS',
    tablet = 'Orion Tablet',
    gov = 'GOUVERNEMENT DE SAN ANDREAS',
    department = 'Department of the Treasury · Pôle Finance — M.C.C.A',
    city = 'Los Santos',
    website = 'https://irs-gouv.jdev-hub.fr', -- adresse du site (affichée aux joueurs)
}

-- Métier du gouvernement
Config.Gov = { job = 'gouvernement' }

-- Gouverneur et vice-gouverneur : grades listés, ou tout grade du métier dont le nom / libellé
-- contient matchLabel (vice_gouverneur, Vice-Gouverneur...). Ils ont tous les droits du M.C.C.A
-- + les validations (barème, transactions de subventions).
Config.Governor = { job = 'gouvernement', grades = { 'gouverneur', 'vice_gouverneur' }, matchLabel = 'gouverneur' }

-- Magistrats : décident des mandats et des autorisations d'accès bancaire
Config.Judges = { { job = 'doj' } }

-- Groupes ESX administrateurs (outils de maintenance, retrait forcé d'un PC...)
Config.Admins = { groups = { admin = true, superadmin = true } }

-- ---------------------------------------------------------------------------
--  Services du gouvernement. Un grade du métier `Config.Gov.job` appartient à UN service.
--  mcca = true : pôle finance complet (Orion OS, analyseur, enquêtes...). perms = { all = true } : tous les droits.
--  Les autres services ont un espace simplifié (dossiers de leur service, notes) et AUCUN accès au PC.
--  Droits M.C.C.A disponibles : view, freeze, logs, tax, taxAdmin, taxWaive, docs, assoc, redress, comms,
--    cases, subsidies, analyzer, bank, investigations, reports, controls, budget, agenda, notes, manage
--  Droits des services simplifiés : cases (instruire les dossiers de son service), notes
-- ---------------------------------------------------------------------------
Config.Services = {
    mcca = {
        label = 'M.C.C.A — Pôle finance',
        mcca = true,
        grades = {
            p_le_finance_responsable = { label = 'Responsable finance', perms = { all = true } },
            p_le_finance_adjoint     = { label = 'Adjoint finance',     perms = { all = true } },
            p_le_finance_employ      = { label = 'Agent finance',       perms = { all = true } },
        },
    },
    secretariat = {
        label = 'Secrétariat général',
        grades = {
            -- ex : secretaire = { label = 'Secrétaire', perms = { cases = true, notes = true } },
        },
    },
}

-- ---------------------------------------------------------------------------
--  Entreprises : qui est « patron » (accès à l'Espace entreprise)
-- ---------------------------------------------------------------------------
Config.Business = {
    bossGrades = 2,          -- les N grades les plus hauts de chaque métier (patron + co-patron)
    bossGradeNames = {},     -- en plus : grades reconnus par leur name ou label, ex { 'bigboss' }
    coBossGrades = {},       -- ex { 'assistant', 'bras_droit' }
    exempt = { gouvernement = true, police = true, ambulance = true, doj = true },  -- pas d'impôt, pas d'espace entreprise
    ignored = { unemployed = true },
}
