-- ===========================================================================
--  ORION — Configuration du domaine « fiscal »
--  Impôts hebdomadaires, majorations, redressements, associations, documents envoyés aux entreprises.
--  Uniquement des DONNÉES (pas de fonctions) : cette config est aussi envoyée au site web.
--  Le barème (jour, mode, taux, tranches, majorations, amende) ne sert que de VALEUR INITIALE :
--  il se modifie ensuite en jeu ou sur le site (proposition du M.C.C.A, validation du Gouverneur).
-- ===========================================================================
Config = Config or {}

Config.Tax = {
    day = 1,                    -- jour de déclaration : 1 = lundi ... 7 = dimanche (on déclare la semaine écoulée)
    treasury = 'gouvernement',  -- compte société qui reçoit les impôts et verse les subventions
    maxAmount = 1000000000,     -- montant maximal accepté pour le CA, les charges ou un don

    -- Amendes et majorations AUTOMATIQUES (retard de paiement, défaut de déclaration).
    -- false = aucune amende automatique : le M.C.C.A les inflige lui-même (bouton « Amende » dans Fiscalité).
    autoFines = false,

    --   'flat'        -> taux unique sur le bénéfice imposable
    --   'progressive' -> barème par tranches (chaque tranche est taxée à son propre taux)
    mode = 'flat',
    rate = 0.50,                -- taux unique (0.50 = 50 %)
    brackets = {                -- taux en %, dernière tranche sans plafond
        { upto = 10000,  rate = 0 },
        { upto = 50000,  rate = 10 },
        { upto = 150000, rate = 20 },
        { rate = 30 },
    },

    -- Majoration d'un impôt déclaré mais impayé : +firstRate % le lendemain de la déclaration,
    -- puis +dailyRate % par jour, plafonnée à maxRate % (au plafond : procédure engagée).
    lateFee = { firstRate = 5, dailyRate = 7, maxRate = 30 },

    -- Défaut de déclaration : amende fixe par jour de retard après l'échéance (le jour de déclaration suivant, midi).
    missingFine = {
        enabled = true,
        perDay = 5000,          -- $ par jour de retard
        maxDays = nil,          -- plafond en jours (nil = aucun)
        procedureAfter = 7,     -- au bout de N jours, le dossier est signalé (procédure engagée)
    },

    -- Dons à une association : part maximale du bénéfice avant don qui peut être déduite (0.60 = 60 %).
    -- Un don à une association dirigée par la direction de l'entreprise n'est jamais déductible.
    donationCap = 0.60,

    -- Rôles possibles d'un dirigeant d'association
    associationRoles = { 'Président', 'Membre du bureau', 'Trésorier', 'Fondateur' },

    -- Redressement fiscal : amende = % de l'impôt éludé selon le niveau choisi par l'agent
    redress = {
        levels = { 0.10, 0.50, 1.00, 2.00 },   -- niveaux 1, 2, 3, 4 (0.10 = 10 % de l'impôt éludé)
        -- Récidive : une sanction de niveau >= recidivismLevel dans les recidivismWeeks dernières semaines double l'amende
        recidivismLevel = 2,
        recidivismWeeks = 6,
        banWeeks = { 0, 0, 3, 6 },             -- dons bloqués N semaines après une sanction de niveau 1, 2, 3, 4
        -- Période d'adaptation : pour les déclarations envoyées avant cette date, les niveaux 1 et 2 sont ramenés
        -- au pourcentage du niveau 1. Format 'AAAA-MM-JJ' (heure serveur), ou nil = aucune.
        gracePeriodUntil = nil,
    },
}

-- Documents transmis aux entreprises (boîte « Courriers reçus » de l'Espace entreprise).
-- Les PDF sont des LIENS https que le patron ouvre dans son navigateur.
Config.Docs = {
    kinds = {
        reminder      = 'Rappel écrit',
        formal_notice = 'Mise en demeure',
        notice        = 'Notification',
        letter        = 'Courrier',
        warrant       = 'Mandat',
        decision      = 'Décision',
        other         = 'Autre document',
    },
    -- Liste blanche d'hébergeurs (nil = tout lien https accepté). Ex : { 'discord.com', 'discordapp.com', 'drive.google.com' }
    allowedHosts = nil,
}
