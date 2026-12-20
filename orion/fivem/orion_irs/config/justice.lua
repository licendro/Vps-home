-- ===========================================================================
--  ORION — Domaine « justice / registre » : registre des entreprises, fiches,
--  mandats DOJ, séquestres, annonces lb-phone.
--  Données uniquement (pas de fonctions) : la config est aussi envoyée au site web.
-- ===========================================================================
Config = Config or {}

-- ---------------------------------------------------------------------------
--  Registre des entreprises : une fiche par métier ESX (hors métiers exemptés / ignorés
--  de Config.Business), créée automatiquement. Le statut juridique et le secteur sont
--  modifiables par le M.C.C.A, ou proposés par le patron (validation M.C.C.A).
-- ---------------------------------------------------------------------------
Config.Registry = {
    statuts = { 'Auto-entrepreneur', 'Micro-entreprise', 'Entreprise', 'Association' },
    defaultStatut = 'Entreprise',          -- statut des fiches créées automatiquement
    sectors = {
        { id = 'restauration',     label = 'Restauration' },
        { id = 'garage',           label = 'Garage / mécanique' },
        { id = 'immobilier',       label = 'Immobilier' },
        { id = 'divertissement',   label = 'Divertissement' },
        { id = 'commerce',         label = 'Commerce' },
        { id = 'transport',        label = 'Transport' },
        { id = 'securite',         label = 'Sécurité' },
        { id = 'services',         label = 'Services' },
        { id = 'autre',            label = 'Autre' },
    },
    defaultSector = 'autre',
    syncMinutes = 5,                        -- fréquence de création / mise à jour automatique des fiches
}

-- ---------------------------------------------------------------------------
--  Visibilité des champs des fiches (particuliers / entreprises)
--    'show'    -> toujours visible par le M.C.C.A
--    'warrant' -> visible seulement avec un mandat actif ; right = 'any' (tout mandat),
--                 'transactions' (mandat « transactions ») ou 'freeze' (mandat de gel)
--    'hidden'  -> jamais affiché dans Orion
--  Le liquide n'est jamais exposé. Toute consultation est journalisée.
-- ---------------------------------------------------------------------------
Config.Fields = {
    person = {
        identity     = { state = 'show' },
        vehicles     = { state = 'hidden' },
        balance      = { state = 'warrant', right = 'any' },
        transactions = { state = 'warrant', right = 'transactions' },
    },
    business = {
        employees    = { state = 'show' },
        vehicles     = { state = 'warrant', right = 'any' },
        balance      = { state = 'show' },
        transactions = { state = 'warrant', right = 'transactions' },
    },
}

-- Durées possibles d'un mandat, en heures
Config.WarrantDurations = { 24, 48, 72, 168, 336 }

-- Séquestre : toutes les N secondes, l'argent entrant sur un compte sous séquestre est repris
-- tant que le mandat de gel est actif ; la levée est automatique à l'expiration ou à la révocation.
Config.SeizureSweep = 60

-- Annonces lb-phone aux entreprises (numéro système, jamais celui d'un joueur)
Config.Comms = {
    from = '999-9999',
    label = 'Pôle finance',
    disclaimer = "Message envoyé automatiquement, merci de ne pas répondre et de contacter le gouvernement si vous n'êtes pas un patron d'entreprise.",
    maxLength = 1000,
}
