# orion_loterie

Imprimerie de tickets de loterie : chaîne animée de 22,6 m, écran de commande, tickets à gratter, grand tirage, machine de contrôle.

## Installer

1. Copier le dossier `orion_loterie` dans `resources/[jdev]/` (les dossiers `blender` et `tests` sont inutiles en jeu).
2. Coller le contenu de `installation/ox_items.lua` dans `ox_inventory/data/items.lua`.
3. Ajouter `ensure orion_loterie` si `[jdev]` n'est pas déjà lancé en entier, puis redémarrer le serveur. Les tables SQL se créent seules.
4. En jeu, avec un groupe admin, poser les trois machines :
   - `/loterie_poser ligne` : il faut 22,6 m de long. Moins de place : `Config.Chaine.tapis = 1` (17,6 m) ou `0` (12,6 m), **avant** de poser.
   - `/loterie_poser pupitre` : l'écran de commande.
   - `/loterie_poser scanner` : la machine de contrôle.
   - `/loterie_retirer` enlève la machine la plus proche (pour la chaîne, se placer vers son milieu).

## En jeu

1. **Pupitre** : jeu, nombre de rouleaux, tickets par rouleau, prix, gain maximum, nombre de tickets avec ce gain (1 par défaut), autres gains.
2. **Chaîne** : rouleau blanc, 4 couleurs, séchoir, pellicule argentée, coupe et numérotation, carnets. 40 s par rouleau.
3. **Sortie** : prendre les carnets, puis « Utiliser » un carnet pour en détacher des tickets à vendre.
4. **Joueur** : « Utiliser » le ticket et gratter à la souris.
5. **Contrôle** : l'agent récupère les tickets et les passe dans la machine, un par un. Le gain s'affiche sur l'écran. Il paie ensuite le joueur à côté de lui, avec l'argent du compte du gouvernement.

## Pourquoi personne ne peut connaître un ticket gagnant

Avant le grattage, le résultat n'existe nulle part, même dans la base de données. Il est tiré par le serveur au premier coup de grattoir, parmi les gains qui restent dans le lot. Le nombre de gagnants commandé est donc toujours respecté exactement, si tout le lot est gratté.
Pour le grand tirage, les gagnants sont tirés uniquement parmi les tickets détachés des carnets.

## Vol

`Config.SortieVolable = true` : n'importe qui peut prendre les carnets à la sortie. Dans « Lots et tirages », le pôle peut bloquer un lot volé : ses tickets ne sont plus payés.

## Modifier les modèles

`blender/imprimerie.blend` contient la chaîne animée ; la collection masquée « Modeles » contient chaque pièce. Les modèles sont générés par script :

    node blender/tickets.js art                                # images des tickets
    python blender/planches.py art                             # feuilles de 8 tickets
    python blender/scene.py art blender/imprimerie.blend       # scène animée (module bpy)
    python blender/export.py art xml                           # XML CodeWalker
    dotnet run --project blender/outil_gta -- stream xml/*.xml # fichiers du jeu

`art` doit aussi contenir `ecran_p.png` et `ecran_s.png` (images de départ des deux écrans).

## Tests

`tests/t_serveur.py` (MariaDB, variable `SOCKET`) et `tests/t_client.py`, à lancer depuis `tests/` avec `lupa` et `pymysql`.
