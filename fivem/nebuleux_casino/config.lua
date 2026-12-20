Config = {}
-- Position du batiment (z = 0 : niveau de la mer). La passerelle part vers +X local (vers la plage).
-- En jeu : /casino_ici deplace le casino devant toi et affiche la ligne a recopier ici.
Config.Coords  = vector3(-2150.0, -1100.0, 0.0)
Config.Heading = 40.0
Config.Models  = { 'neb_casino', 'neb_passerelle', 'neb_mob_n1', 'neb_mob_n2', 'neb_mob_n3', 'neb_mob_n4', 'neb_mob_ext' }

-- Statue geante du croupier (panneau OUVERT) : /orion_statue [on|off]
Config.Statue = {
    Offset   = vector3(-24.0, 0.0, 33.2),  -- socle sur le toit (repere local du batiment)
    Sink     = 12.0,                        -- profondeur de depart (sort du socle)
    Duration = 6.0,                         -- secondes de deploiement
    AdminOnly = true,                       -- ace 'command.orion_statue' requis
    StartDeployed = false,
}

-- Props GTA V d'origine (props.lua) : apparaissent quand un joueur est a moins de Config.PropsDistance du casino.
-- Necessite un build de jeu recent (casino Diamond) : sv_enforceGameBuild 2189 ou plus dans server.cfg.
Config.PropsDistance = 220.0
Config.PropHeadingFix = {
    -- ['prop_off_chair_01'] = 180.0,   -- exemple : retourner un modele mal oriente
}
