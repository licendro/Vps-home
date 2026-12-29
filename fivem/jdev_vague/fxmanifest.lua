fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'jdev_vague'
author 'JDEV'
description 'Vague géante en 3D qui déferle le long d\'un trajet, avec mode cinématique. Se branche à une autre ressource (barrage).'
version '1.0.0'

files {
    'stream/jdev_vague.ytyp',
    'web/index.html',
}
ui_page 'web/index.html'
data_file 'DLC_ITYP_REQUEST' 'stream/jdev_vague.ytyp'

shared_scripts { 'config.lua', 'chemin.lua' }
client_scripts { 'cine.lua', 'effets.lua', 'client.lua' }
server_script 'server.lua'
server_exports { 'lancer', 'arreter' }
