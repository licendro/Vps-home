fx_version 'cerulean'
game 'gta5'

name 'rocambole_armes'
description 'Armes rocambolesques : modèles, animations et 40 vraies armes GTA (WEAPON_RW_*)'
version '1.1.0'

-- Les .ydr, .ytd et .ycd du dossier stream sont diffusés automatiquement.
files {
    'stream/rocambole_armes.ytyp',
    'armes.json',
    'meta/weaponarchetypes.meta',
    'meta/weaponanimations.meta',
    'meta/weapons.meta',
}

data_file 'DLC_ITYP_REQUEST' 'stream/rocambole_armes.ytyp'
data_file 'WEAPON_METADATA_FILE' 'meta/weaponarchetypes.meta'
data_file 'WEAPON_ANIMATIONS_FILE' 'meta/weaponanimations.meta'
data_file 'WEAPONINFO_FILE' 'meta/weapons.meta'
