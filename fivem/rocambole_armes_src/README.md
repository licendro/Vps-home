# Armes rocambolesques : sources Blender

Les modèles sont décrits en Python et fabriqués dans Blender (module `bpy` 5.3) : géométrie, matières
procédurales cuites en textures, 3 niveaux de détail, squelette, collision et animation de tir.

| Fichier | Rôle |
|---|---|
| `armes/*.py` | une fonction par arme (`a_` puissance, `b_` éléments, `c_` absurde, `d_` mêlée, `e_` gadgets, `z_` projectiles) |
| `modele.py`, `formes.py` | outils de modelage, os et animation (`tourne`, `pivote`, `glisse`, `vibre`) |
| `materiaux.py` | matières |
| `fabrique.py` | cuisson, export `.blend`, `.ydr.xml`, `.ycd.xml`, rendu |
| `convertisseur/` | XML → `.ydr` / `.ycd` / `.ytyp` binaires (CodeWalker.Core), avec relecture de contrôle |
| `assemble.py` | crée la ressource `../rocambole_armes` |

```sh
pip install bpy numpy scipy pillow etcpak
python fabrique.py --apercu w_rw_arc              # aperçu rapide
python fabrique.py --apercu --images 6 w_rw_arc   # images de l'animation de tir
python fabrique.py --sortie /tmp/rw w_rw_arc      # fabrication complète
dotnet build convertisseur -c Release -p:CodeWalker=/chemin/vers/CodeWalker -o /tmp/conv
python assemble.py /tmp/rw ../rocambole_armes /tmp/conv/convertisseur.dll
```

## Conventions (utiles pour le futur script)

- Mètres ; **X = vers la bouche**, Z = haut, origine = poignée. Les armes de mêlée sont dressées selon Z.
- Os repères : `gun_muzzle` (départ du tir), `gun_gripr` (main), `gun_vfxeject` (douilles)…
  La liste complète par modèle est dans `../rocambole_armes/armes.json`.
- Le dictionnaire d'animation porte le nom du modèle, le clip s'appelle `tir` :

```lua
RequestAnimDict('w_rw_arc')
PlayEntityAnim(objet, 'tir', 'w_rw_arc', 8.0, false, true, false, 0.0, 0)
```

Ce sont des **objets (props)** à attacher à la main du joueur, pas des entrées `weapons.meta`.

## Poids

`blend/` (scènes texturées, squelette et action `tir`) et `rendus/` sont produits par `fabrique.py`.

## Vraies armes GTA et ox_inventory

```
python armes_natives.py DOSSIER_SORTIE CONVERTISSEUR.dll chemin/Cruz-FiveM-Addon-Weapon-Toolkit/templates/weapons
python icones.py            # images d'inventaire
```

Le premier écrit `rocambole_armes/meta`, les modèles `wa_rw_*` et les blocs à coller dans ox_inventory,
à partir de `rocambole_script/shared/armes.lua`.
