fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'orion_vehicle'
description 'Véhicule de service M.C.C.A (« Sentinelle ») : livrées M.C.C.A / banalisée, sortie et rangement réservés aux agents'
author 'jdev-studio — modèle 3D original (orion/tools/vehicle/sentinelle)'

shared_script 'config.lua'
client_scripts { 'client.lua', 'data/vehicle_names.lua' }
server_script 'server.lua'

files { 'data/*.meta' }
data_file 'HANDLING_FILE' 'data/handling.meta'
data_file 'VEHICLE_METADATA_FILE' 'data/vehicles.meta'
data_file 'CARCOLS_FILE' 'data/carcols.meta'
data_file 'VEHICLE_VARIATION_FILE' 'data/carvariations.meta'
