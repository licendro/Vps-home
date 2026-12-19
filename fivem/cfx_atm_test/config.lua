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
