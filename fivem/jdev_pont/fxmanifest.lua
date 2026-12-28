fx_version 'cerulean'
game 'gta5'
lua54 'yes'
this_is_a_map 'yes'

-- Contient des fichiers de carte : après une mise à jour, redémarrer le serveur ET relancer le jeu.
name 'jdev_pont'
author 'JDEV'
description 'Destruction du grand pont vert : six explosions au choix, chute de la route, ruines, mode cinématique'
version '1.1.0'

files {
    'stream/jdev_pont.ytyp',
    'data/*.json',
    'web/index.html',
}
ui_page 'web/index.html'
data_file 'DLC_ITYP_REQUEST' 'stream/jdev_pont.ytyp'

shared_script 'config.lua'
client_scripts { 'pose.lua', 'cine.lua', 'effets.lua', 'client.lua' }
server_script 'server.lua'
