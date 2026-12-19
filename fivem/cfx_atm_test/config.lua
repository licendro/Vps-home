Config = {}

-- Prop 3D streame (stream/prop_atm_ncr.ydr / .ytd / .ytyp)
Config.Model = 'prop_atm_ncr'

-- Texture d'ecran du modele remplacee par le DUI :
--   txd = nom du dictionnaire (= nom du .ydr quand les textures sont embarquees, ou du .ytd)
--   txn = nom de la texture de l'ecran (le materiau/l'image s'appellent 'atm_screen_txd' dans Blender)
Config.ScreenTxd = 'prop_atm_ncr'
Config.ScreenTxn = 'atm_screen_txd'

-- 'replace' : AddReplaceTexture sur le modele (methode principale)
-- 'poly'    : dessine l'ecran en quad 3D par-dessus le modele (secours si le nom de texture ne correspond pas)
-- 'both'    : les deux
Config.ScreenMode = 'replace'
Config.DuiWidth, Config.DuiHeight = 1024, 512

-- Distributeurs a faire apparaitre (x, y, z, cap). Le z est recale au sol automatiquement.
Config.Locations = {
    vector4(195.62, -933.42, 30.69, 145.0), -- Legion Square
}

-- Utiliser aussi les instances deja presentes dans le monde (ymap) du modele Config.Model
Config.ScanWorldProps = true

-- Interaction
Config.Target = 'auto'           -- 'auto' (cfx_world_prompt > ox_target > touche E), 'world_prompt', 'ox_target' ou 'key'
Config.InteractDistance = 1.6
Config.InteractKey = 38          -- INPUT_CONTEXT (E)

-- Durees (ms)
Config.CameraEase = 650
Config.CardInsertTime = 1200
Config.CardAcceptedTime = 900
Config.WrongPinTime = 1800
Config.SurpriseDuration = 6000   -- duree de l'animation "maman" avant l'invite "Prendre ma carte"
Config.TakeCardTimeout = 8000    -- ejection auto si la carte n'est pas reprise

Config.PinLength = 4

-- Affiche les hitboxes / le quad ecran en jeu pour le calibrage
Config.Debug = false

---------------------------------------------------------------------------
-- MODULES : coffre-fort / porte a code, distributeur de boissons, armurerie
-- (necessitent ox_lib, oxmysql, ox_inventory ; ESX optionnel pour les metiers)
-- Les objets utilises existent deja dans ox_inventory/data/items.lua du serveur.
---------------------------------------------------------------------------
Config.AdminGroups = { admin = true, superadmin = true }   -- groupes ESX qui passent toutes les restrictions

-- Camera de mise au point commune : offsets locaux au prop. Si la camera se retrouve
-- derriere un prop, inverser 'front' (-1 = la facade regarde -Y local, 1 = +Y).
Config.Safe = {
    Model = 'p_v_43_safe_s',            -- coffre-fort GTA
    KeypadModel = 'prop_ld_keypad_01',  -- digicode mural (portes)
    CodeLength = { min = 4, max = 6 },
    MaxAttempts = 3,
    LockoutSeconds = 60,
    DoorOpenSeconds = 8,
    CrackItem = 'lockpick',             -- [H] crocheter : objet requis
    CrackBreakChance = 50,              -- % de chance de casser l'objet en cas d'echec
    UvItem = 'luminol',                 -- revele l'usure des touches du bon code
    StashSlots = 30, StashWeight = 100000,
}

-- kind = 'safe' (ouvre un coffre ox_inventory) ou 'door' (deverrouille une porte du jeu)
-- managers = metiers autorises a changer le code ([G]) ; nil = personne (sauf admins)
Config.Safes = {
    {
        id = 'legion_safe', label = 'Coffre de test', kind = 'safe',
        coords = vector4(198.10, -930.40, 30.69, 145.0), spawn = true, front = -1,
        defaultCode = '1234', managers = { police = 0 },
    },
    -- Exemple de porte : le digicode est pose au mur (spawn), la porte est une porte existante du jeu.
    -- {
    --     id = 'mrpd_armory_door', label = 'Armurerie LSPD', kind = 'door',
    --     coords = vector4(x, y, z, h), spawn = true, front = -1, defaultCode = '0911', managers = { police = 3 },
    --     door = { model = `v_ilev_arm_secdoor`, coords = vector3(x, y, z) },
    -- },
}

Config.Vending = {
    Models = { 'prop_vend_soda_01', 'prop_vend_soda_02', 'prop_vend_water_01', 'prop_vend_snak_01', 'prop_vend_coffe_01' },
    Spawn = { vector4(192.40, -936.30, 30.69, 145.0) },  -- distributeur de demo (ceux du jeu sont aussi utilisables)
    Front = -1,
    Products = {
        { code = 'A1', item = 'water',   label = 'Eau minerale', price = 4,  max = 12 },
        { code = 'A2', item = 'sprunk',  label = 'Sprunk',       price = 6,  max = 12 },
        { code = 'B1', item = 'burger',  label = 'Burger',       price = 12, max = 8 },
        { code = 'B2', item = 'mustard', label = 'Mustard',      price = 5,  max = 8 },
    },
    Managers = { },                      -- metiers qui rechargent / vident la caisse, ex. { unicorn = 0 }
    ForceItem = 'belier',                -- [H] forcer la trappe
    ForceSeconds = 8,
    ForceLootPercent = 60,
    ForceCooldownMinutes = 30,
    PoliceJobs = { police = true },      -- alertes en cas d'effraction
}

Config.Armories = {
    {
        id = 'legion_rack', label = 'Armurerie de test',
        coords = vector4(200.60, -936.10, 30.69, 145.0), model = 'prop_mil_crate_01', front = -1,
        jobs = { police = 0 },           -- acces : metier = grade minimum
        slots = 6,
    },
}
