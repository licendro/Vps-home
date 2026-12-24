# Véhicule M.C.C.A « Sentinelle » — fabrication

Base 3D : **NK Police Cruiser** (mod communautaire, berline de police façon Stanier). Le squelette d'origine
(107 os : 4 portes, capot, coffre, vitres, suspensions, feux, sirènes), la physique, les dégâts et les LOD
sont conservés **sans modification binaire** : on renomme seulement les fichiers et on remplace les livrées.

Le dépôt étant public, les fichiers du mod NK ne sont **pas versionnés**. Seuls nos fichiers le sont :
scripts Lua, livrées compilées (`stream/mods/mccacruiser_livery1.yft` et `mccacruiser_livery2.yft`) et ces outils.

## Recréer la ressource complète
```
python3 orion/tools/vehicle/assemble.py "<zip extrait>/NK Police Cruiser/FiveM/Addon/nkcruiser"
```
→ `orion/fivem/orion_vehicle/` est prête (stream + data). La copier dans `resources/[jdev]/`.

## Refaire les livrées (après une modification du dessin)
Variables : `ORION_VEH_XML` (XML du mod extrait par `conv yft2xml` / `ytd2xml`), `ORION_VEH_CONV` (convertisseur
CodeWalker, voir `../models/Program.cs`), `ORION_VEH_WORK` (dossier de travail).
1. `python3 posmap.py` : carte « texel de la livrée → position 3D » (UV = TexCoord1 des shaders peinture).
2. `python3 livery.py $ORION_VEH_WORK` : dessine les livrées directement en coordonnées de la voiture
   (bande or à hauteur fixe, sceau centré sur la porte avant, textes sur la porte arrière, le coffre, le toit, l'aile).
3. `python3 build.py` : DDS A8R8G8B8 + 12 mips (couleurs étendues sous la transparence, pas de liseré) et
   compilation des deux `.yft` de livrée dans `fivem/orion_vehicle/stream/mods/`.
4. `python3 render_car.py <livree.png> <lacet> <tangage> <sortie.png>` : rendu de contrôle (rampe de toit masquée).

Aperçu : `preview/sentinelle_mcca.png`.
