fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'cfx_atm_test'
description 'Prototype ATM "Self Service Banking" realiste : prop 3D + ecran DUI + pave physique cliquable'
version '0.1.0'

shared_scripts {
    '@ox_lib/init.lua',
    'config.lua',
}

client_scripts {
    'client/dui.lua',
    'client/input.lua',
    'client/main.lua',
    'client/devices.lua',
    'client/modules.lua',
}

server_scripts {
    '@oxmysql/lib/MySQL.lua',
    'server/main.lua',
    'server/modules.lua',
}

ui_page 'overlay/cursor.html'

files {
    'shared/layout.json',
    'shared/devices.json',
    'web/device.html',
    'overlay/cursor.html',
    'web/index.html',
    'web/style.css',
    'web/app.js',
    'web/sounds/*.ogg',
}

-- Le prop custom (genere depuis tools/blender, exporte avec Sollumz -> CodeWalker)
data_file 'DLC_ITYP_REQUEST' 'stream/prop_atm_ncr.ytyp'
data_file 'DLC_ITYP_REQUEST' 'stream/cfx_devices.ytyp'   -- coffre, digicode, distributeur, armoire, touches
