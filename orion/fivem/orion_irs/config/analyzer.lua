-- ===========================================================================
--  ORION — Financial Analyzer (analyseur financier), statistiques, indice de conformité
--  Configuration du domaine « analyzer » : DONNÉES uniquement (envoyées aussi au site web).
--  Tous les montants sont en $ entiers, les pourcentages en points (60 = 60 %), les ratios en 0..1.
-- ===========================================================================
Config = Config or {}

Config.Analyzer = {
    -- Fenêtres d'analyse proposées (semaines)
    windows = { 4, 12, 26 },

    -- ---------------------------------------------------------------------
    --  MODULE A — Analyse des déclarations (toutes les entreprises)
    -- ---------------------------------------------------------------------
    -- Saut brutal : CA, charges ou bénéfice qui s'écarte de la moyenne mobile des 4 semaines précédentes
    jump = {
        pct = 60,             -- écart > 60 % de la moyenne mobile 4 semaines
        sigma = 2,            -- ou > 2 écarts-types (sur les 12 semaines précédentes)
        minAbs = 5000,        -- écart minimal en $ pour signaler (évite les petites entreprises bruitées)
        minHistory = 3,       -- semaines d'historique nécessaires (moyenne mobile)
        minSigmaPoints = 5,   -- semaines nécessaires pour le test des écarts-types
    },

    -- Incohérences internes de la déclaration
    internal = {
        tolerance = 1,              -- tolérance d'arrondi en $
        nondeductibleMaxRatio = 0.5, -- plafond : charges non déductibles <= 50 % du total des charges
        negativeWeeks = 3,          -- sur les 3 dernières semaines...
        negativeMin = 2,            -- ...au moins 2 bénéfices négatifs
        treasuryMinGain = 10000,    -- ...alors que le solde du compte société a augmenté d'au moins 10 000 $
    },

    -- Marge hors secteur (marge = bénéfice avant don / CA, moyenne des 4 dernières semaines)
    sector = {
        minPeers = 3,         -- autres entreprises du secteur nécessaires pour comparer
        iqrFactor = 1.5,      -- hors de [Q1 - 1,5 x IQR ; Q3 + 1,5 x IQR]
        minGap = 0.15,        -- et écart à la médiane d'au moins 15 points de marge
    },

    -- Charges gonflées : charges / CA au-dessus du seuil plusieurs semaines de suite
    charges = { ratio = 0.85, weeks = 3 },

    -- CA sans masse salariale : forte hausse du CA sans hausse de l'effectif (ni nouvelle licence)
    payroll = {
        growthPct = 80,           -- CA > moyenne 4 semaines + 80 %
        minAbs = 10000,           -- hausse d'au moins 10 000 $
        revenuePerEmployeeMax = 150000, -- CA hebdomadaire par employé au-delà duquel on signale
    },

    -- Dons répétés vers la même association, ou juste sous un seuil de contrôle
    donation = {
        window = 12,              -- semaines examinées
        repeatCount = 4,          -- au moins 4 dons vers la même association...
        minAmount = 5000,         -- ...d'au moins 5 000 $ chacun
        controlThreshold = 50000, -- seuil de contrôle des dons
        band = 0.10,              -- « juste sous le seuil » = dans les 10 % sous le seuil
        nearCount = 2,            -- au moins 2 fois sur la fenêtre
    },

    -- Chiffres ronds répétés (CA et charges multiples de `unit`)
    round = { unit = 1000, window = 6, minCount = 4, minRevenue = 5000 },

    -- Seuils de CA hebdomadaire par statut juridique (art. 131-133). Clé = libellé exact du statut.
    statusLimits = {
        ['Auto-entrepreneur'] = 10000,
        ['Micro-entreprise'] = 45000,
    },

    -- Score de risque 0-100 : points par niveau d'alerte (une même règle répétée compte pour moitié)
    score = {
        points = { critical = 35, high = 20, medium = 10, low = 5 },
        missing = 10,         -- déclaration manquante
        recurrence = 3,       -- par semaine avec anomalie parmi les 4 précédentes
        review = 40,          -- au-delà, la déclaration est « à vérifier » en priorité
    },

    -- ---------------------------------------------------------------------
    --  MODULE B — Mouvements bancaires (uniquement sous enquête autorisée par un juge)
    -- ---------------------------------------------------------------------
    bank = {
        defaultHours = 72,     -- durée proposée d'une autorisation
        maxHours = 336,        -- durée maximale (14 jours)
        maxDays = 90,          -- historique consultable
        -- Fractionnement : plusieurs mouvements rapprochés juste sous le seuil de signalement
        reportThreshold = 10000, band = 0.25, structuringHours = 48, structuringCount = 3,
        -- Allers-retours : sortie vers un tiers puis retour de >= 90 % sous 72 h
        roundTripHours = 72, roundTripRatio = 0.9, roundTripMin = 5000,
        -- Espèces : dépôts / retraits d'une semaine > 50 % du CA déclaré
        cashKinds = { 'cash', 'deposit', 'withdraw', 'depot', 'retrait', 'atm', 'especes' },
        cashRatio = 0.5, cashMin = 10000,
        -- Opérations nocturnes répétées d'un montant élevé (heure serveur)
        nightStart = 0, nightEnd = 5, nightMin = 5000, nightCount = 3,
    },

    -- Indice de conformité (ex-« Score » du fichier M.C.C.A) : A >= 90, B >= 75, C >= 55, sinon D
    compliance = { weeks = 8, grades = { A = 90, B = 75, C = 55 } },

    -- Durée du cache des calculs lourds (statistiques globales, contexte d'analyse), en secondes
    cacheSec = 30,
}
