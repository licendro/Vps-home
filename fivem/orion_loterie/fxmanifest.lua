fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'orion_loterie'
author 'JDEV'
description 'Loterie du M.C.C.A : trois chaînes d\'impression, tickets à gratter, comptoir de vente, sphère des tirages, machine de contrôle'
version '1.1.0'

dependencies { 'es_extended', 'oxmysql', 'ox_lib', 'ox_inventory' }

shared_scripts { '@ox_lib/init.lua', '@es_extended/imports.lua', 'config.lua' }
server_scripts { '@oxmysql/lib/MySQL.lua', 'server/calcul.lua', 'server/argent.lua', 'server/main.lua' }
client_scripts { 'client/touche.lua', 'client/machines.lua', 'client/main.lua' }

ui_page 'web/index.html'
files { 'stream/orion_loterie.ytyp', 'web/*.html', 'web/*.js', 'web/*.css', 'web/img/*.png', 'web/fonts/*.woff2' }

-- Imprimerie, feuilles, tickets, carnets (sources Blender dans blender/)
data_file 'DLC_ITYP_REQUEST' 'stream/orion_loterie.ytyp'
