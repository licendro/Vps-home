-- ===========================================================================
--  ORION — Configuration du domaine « appareils » (tablette, postes Orion OS, écrans, argent, lb-phone)
--  Données uniquement (pas de fonctions) : ce fichier est aussi envoyé au site web.
-- ===========================================================================
Config = Config or {}

-- ---------------------------------------------------------------------------
--  Orion Tablet (tous les joueurs : Mon espace citoyen / Espace entreprise / services)
-- ---------------------------------------------------------------------------
Config.Tablet = {
    command = 'tablette',          -- /tablette ouvre ou ferme la tablette
    key = 'F7',                    -- touche par défaut (modifiable par chaque joueur : Paramètres > Raccourcis > FiveM)
    citizenCommand = 'monespace',  -- /monespace ouvre directement « Mon espace citoyen »
    citizenApp = 'citizen.home',   -- app ouverte par /monespace (identifiant registerApp du domaine citoyen)
    animation = true,              -- animation + tablette en main
    prop = 'prop_cs_tablet',
    closeOnDeath = true,
}

-- Applications ajoutées aux tablettes du serveur :
--   fw-phone (mode tablette) en priorité, et lastgate_tablet / lb-tablet si l'une d'elles est démarrée.
-- group = groupes d'applications Orion affichés dans l'app (voir web/src/registry.js).
Config.TabletApps = {
    enabled = true,
    fwPhone = true,                                  -- false : ne pas ajouter les apps à fw-phone
    legacyHosts = { 'lastgate_tablet', 'lb-tablet' }, -- première ressource démarrée = hôte « classique »
    color = '#0B1628',                               -- couleur de fond de l'icône (fw-phone)
    apps = {
        citizen = {
            identifier = 'orion_citizen', name = 'Mon espace', group = 'citizen',
            description = 'Mon espace citoyen : dossiers, demandes et suivi.', icon = 'web/img/citizen.png',
        },
        business = {
            identifier = 'orion_business', name = 'Espace entreprise', group = 'business',
            description = 'Déclarations, subventions et contact avec le M.C.C.A.', icon = 'web/img/business.png',
        },
        mcca = {
            identifier = 'orion_mcca', name = 'M.C.C.A', group = 'mcca,service,justice,gov',
            description = 'Pôle finance, services du gouvernement et justice (version tablette).', icon = 'web/img/mcca.png',
        },
    },
    developer = 'Gouvernement de San Andreas',
}

-- ---------------------------------------------------------------------------
--  Postes Orion OS posables (/mccapc) — M.C.C.A et gouverneur uniquement
--
--  Écran (DUI) : la dalle de l'écran du modèle reçoit Orion OS en direct.
--    mode = 'rendertarget' : cible de rendu nommée du jeu (ex. 'tvscreen' des téléviseurs). Le dessin
--                            s'applique à TOUS les objets du jeu liés à cette cible (y compris les TV des
--                            intérieurs) : Orion n'active donc qu'UN écran par cible à la fois, le plus proche
--                            du joueur, et seulement à moins de DuiDistance mètres.
--    mode = 'replace'      : AddReplaceTexture(txd, tex) — remplace la texture pour TOUTES les instances
--                            du modèle. Avec un modèle personnalisé (écran noir, .ytd dédié), utilisez un
--                            modèle DIFFÉRENT par emplacement (slots[1], slots[2]) : chaque poste a alors
--                            son propre écran. Sinon, même règle : seul le plus proche est actif.
--  Les modèles par défaut sont des modèles d'origine de GTA V (téléviseurs plats à cible de rendu connue).
--  Remplacez-les par vos modèles de PC à écran noir (.ydr/.ytd streamés) en renseignant txd / tex.
-- ---------------------------------------------------------------------------
Config.PC = {
    MaxTotal = 2,                     -- nombre de postes au total sur le serveur (vérifié serveur + cœur)
    command = 'mccapc',               -- /mccapc : poser un poste ; /mccapc liste : lister
    removeCommand = 'mccapcdel',      -- /mccapcdel : retirer le poste le plus proche (poseur, responsable, admin)
    defaultLabel = 'Poste Orion OS',
    useDistance = 1.8,                -- distance d'utilisation (ox_target / touche E)
    serverMargin = 2.0,               -- marge ajoutée côté serveur (la position serveur a un léger retard)
    placeMaxDistance = 10.0,          -- distance max entre le joueur et l'objet posé
    useTarget = true,                 -- ox_target si démarré, sinon touche E
    animation = true,
    DuiDistance = 14.0,               -- au-delà : écran en veille (DUI détruit) pour préserver FPS / VRAM
    DuiResolution = { 1280, 720 },
    slots = {
        -- Modèle Orion fourni dans stream/ (moniteur + clavier + souris + tapis au sceau, écran noir « screen »).
        -- Repli possible sur un téléviseur du jeu : model = 'prop_tv_flat_03', screen = { mode = 'rendertarget', name = 'tvscreen' }
        [1] = { model = 'orion_mcca_pc', screen = { mode = 'replace', txd = 'orion_mcca_pc', tex = 'screen' } },
        [2] = { model = 'orion_mcca_pc', screen = { mode = 'replace', txd = 'orion_mcca_pc', tex = 'screen' } },
    },
}

-- ---------------------------------------------------------------------------
--  2ᵉ écran visiteur (posé depuis Orion OS → Affichage externe). Un par poste.
-- ---------------------------------------------------------------------------
Config.Screen = {
    maxFromPc = 8.0,                  -- distance max entre l'écran et son poste
    viewDistance = 3.5,               -- [E] Regarder l'écran (lecture seule, plein écran)
    viewKey = 38,                     -- E
    DuiDistance = 14.0,
    DuiResolution = { 1280, 720 },
    slots = {
        -- Écran sur pied Orion (stream/). Repli : model = 'ex_prop_ex_tv_flat_01', screen = { mode = 'rendertarget', name = 'ex_tvscreen' }
        [1] = { model = 'orion_mcca_screen', screen = { mode = 'replace', txd = 'orion_mcca_screen', tex = 'screen' } },
        [2] = { model = 'orion_mcca_screen', screen = { mode = 'replace', txd = 'orion_mcca_screen', tex = 'screen' } },
    },
}

-- ---------------------------------------------------------------------------
--  Argent (actions en jeu exécutées par server/game.lua)
--    society = 'auto'             : orn_bank si démarré, sinon esx_addonaccount
--              'orn_bank'         : solde via orn_lib (Orion.Society) + historique orn_bank_society_tx
--              'esx_addonaccount' : compte partagé esx_addonaccount (addon_account_data) seul
--  Compte société d'un métier : orn_bank -> clé = nom du métier ; esx_addonaccount -> 'society_' .. métier.
-- ---------------------------------------------------------------------------
Config.Money = {
    society = 'auto',                 -- 'auto' : orn_bank s'il est démarré, sinon esx_addonaccount (esx_society)
    societyPrefix = 'society_',
    societyAccounts = {},             -- exceptions : { gouvernement = 'society_gouv' } (nom du compte esx_addonaccount)
    personHistory = true,             -- historique orn_bank des mouvements hors ligne (AddTransaction)
    historyName = 'M.C.C.A',          -- auteur affiché dans l'historique des comptes société orn_bank
    bankTxLimit = 5000,               -- lignes max lues par recopie des mouvements bancaires
    -- Sans orn_bank (ESX seul) : Orion relève les soldes et enregistre chaque variation (analyseur, module B)
    watchBalances = true,
    watchSec = 120,                   -- fréquence du relevé (secondes, 30 minimum)
    movesKeepDays = 60,               -- conservation des variations
}

-- ---------------------------------------------------------------------------
--  lb-phone : numéro système (annonces, notifications). Jamais le numéro d'un joueur.
-- ---------------------------------------------------------------------------
Config.Phone = {
    -- Script de téléphone : 'auto' (détection : lb-phone, npwd, puis custom), 'lb-phone', 'npwd', 'custom', 'none'
    provider = 'auto',
    number = '999-9999',
    label = 'Gouvernement',
    avatar = 'web/img/seal.png',      -- chemin dans la ressource (affiché dans le carnet / les notifications)
    alertSound = true,                -- alerte sonore chez le destinataire en ligne
    notifySms = true,                 -- action « notify » : SMS en plus de la notification en jeu
    fallbackNotify = true,            -- aucun téléphone : notification en jeu au destinataire connecté

    -- Téléphone PERSONNALISÉ (provider = 'custom' ou 'auto') : n'importe quel script, sans toucher au code.
    -- send.kind : 'export' (exports[resource][name](...)), 'event' (événement serveur), 'client' (événement client au destinataire)
    -- Variables : {to} {from} {message} {label} {source} {identifier} {avatar}
    custom = {
        resource = nil,               -- ex. 'qs-smartphone', 'gksphone', 'mon_phone'
        send = nil,                   -- ex. { kind = 'export', name = 'SendMessage', args = { '{from}', '{to}', '{message}' } }
        numberQuery = nil,            -- ex. 'SELECT phone_number FROM users WHERE identifier = ?'
        ownerQuery = nil,             -- ex. 'SELECT identifier FROM users WHERE phone_number = ?'
    },
    -- Autre solution pour un script maison, côté serveur :
    --   exports.orion_irs:SetPhoneHandler(function(to, message, label, from, identifier, source) ... return true end)
    -- ou écouter : AddEventHandler('orion_irs:sms', function(sms) ... end)  (sms.to, sms.message, sms.label, sms.source...)
}

-- ---------------------------------------------------------------------------
--  Badge M.C.C.A porté sur soi (/badge) — membres du M.C.C.A uniquement
--  Le modèle 'orion_mcca_badge' est fourni dans stream/. S'il n'est pas chargé, fallback = badge du jeu.
-- ---------------------------------------------------------------------------
Config.Badge = {
    enabled = true,
    command = 'badge',              -- /badge : porter / ranger
    model = 'orion_mcca_badge',
    fallback = 'prop_fib_badge',
    -- Emplacements : /badge ceinture | poitrine | cou
    spots = {
        ceinture = { bone = 11816, pos = vec3(0.10, 0.13, 0.11), rot = vec3(-90.0, 0.0, 180.0) },   -- SKEL_Pelvis, côté gauche
        poitrine = { bone = 24818, pos = vec3(0.07, 0.15, 0.12), rot = vec3(0.0, 90.0, 180.0) },     -- SKEL_Spine3, poche de poitrine
        cou      = { bone = 24818, pos = vec3(0.10, 0.17, 0.00), rot = vec3(0.0, 90.0, 180.0) },     -- sur le sternum (porte-badge à chaînette)
    },
    default = 'ceinture',
    show = { dict = 'paper_1_rcm_alt1-9', anim = 'player_one_dual-9', ms = 2500 }, -- /badge montrer
}
