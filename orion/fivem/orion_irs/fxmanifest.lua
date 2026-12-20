fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'orion_irs'
author 'JDEV'
description 'Orion — Plateforme gouvernementale (M.C.C.A, Orion OS, Orion Tablet, espaces citoyen et entreprise)'
version '2.0.0'

dependencies { 'es_extended', 'oxmysql', 'ox_lib' }

shared_scripts {
    '@ox_lib/init.lua',
    '@es_extended/imports.lua',
    'config/config.lua',
    'config/fiscal.lua',
    'config/justice.lua',
    'config/citizen.lua',
    'config/analyzer.lua',
    'config/mcca.lua',
    'config/devices.lua',
}

server_scripts {
    'server/guard.lua',
    '@oxmysql/lib/MySQL.lua',
    'server/bridge_config.lua',
    'server/config_export.lua',
    'server/game.lua',
    'server/devices.lua',
    'server/core.js',
}

client_scripts {
    'client/main.lua',
    'client/devices.lua',
    'client/badge.lua',
}

ui_page 'web/dist/index.html'

-- Modèles Orion (stream/) : poste M.C.C.A, écran visiteur, badge
data_file 'DLC_ITYP_REQUEST' 'stream/orion_irs.ytyp'

files {
    'web/dist/index.html',
    'web/dist/app.js',
    'web/dist/app.css',
    'web/img/*.png',
}

escrow_ignore {
    'config/*.lua',
    'server/bridge_config.lua',
}
