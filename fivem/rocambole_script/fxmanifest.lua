fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'rocambole_script'
description 'Armes rocambolesques : tir, effets, menu et synchronisation'
version '1.1.1'

dependencies { '/onesync', 'rocambole_armes' }

shared_scripts { 'config.lua', 'shared/armes.lua' }
server_script 'server/serveur.lua'
client_scripts {
    'client/outils.lua',
    'client/effets.lua',
    'client/porteurs.lua',
    'client/tirs.lua',
    'client/joueur.lua',
}

ui_page 'html/index.html'
files { 'html/index.html', 'html/style.css', 'html/app.js', 'html/sons.js', 'html/img/*.jpg', 'html/items/*.png' }
