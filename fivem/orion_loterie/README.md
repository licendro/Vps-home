# orion_loterie

Loterie de la MCCA : trois lignes d'impression animées, pupitre de commande, tickets à gratter, comptoir de vente, sphère des tirages, machines de contrôle.

## Installer

1. Copier le dossier `orion_loterie` dans `resources/[jdev]/` (les dossiers `blender` et `tests` sont inutiles en jeu).
2. Coller le contenu de `installation/ox_items.lua` dans `ox_inventory/data/items.lua`.
3. Ajouter `ensure orion_loterie` si `[jdev]` n'est pas déjà lancé en entier, puis redémarrer le serveur. Les tables SQL se créent seules.

Avec le mapping `jx_mcca` 2.10, tout est déjà à sa place (`Config.Machines`) : les trois lignes, le pupitre et un contrôle au sous-sol ; le comptoir, la sphère et un second contrôle au rez-de-chaussée.

**Dans un autre bâtiment** : vider `Config.Machines`, puis poser les machines avec un groupe admin : `/loterie_poser ligne`, `pupitre`, `scanner`, `sphere` ou `comptoir`. Le comptoir est un simple point d'achat, sans meuble. Une ligne mesure 22,6 m ; `Config.Chaine.tapis = 1` donne 17,6 m et `0` donne 12,6 m, à choisir **avant** de poser. `/loterie_retirer` enlève la machine posée la plus proche.

## En jeu

1. **Pupitre** : ligne, jeu, nombre de rouleaux, tickets par rouleau, prix, gain maximum, nombre de tickets avec ce gain (1 par défaut), autres gains. Les trois lignes peuvent tourner en même temps, chacune avec son jeu.
2. **Ligne** : rouleau blanc, 4 couleurs, séchoir, pellicule argentée, coupe et numérotation, carnets. 40 s par rouleau.
3. **Sortie** : prendre les carnets de cette ligne.
4. **Comptoir** : un agent y dépose ses carnets. Les joueurs achètent en espèces ou par carte, l'argent va sur le compte du gouvernement. Un agent peut aussi « Utiliser » un carnet et vendre lui-même les tickets.
5. **Joueur** : « Utiliser » le ticket et gratter à la souris. Les agents du pôle ne peuvent ni acheter ni gratter.
6. **Grand tirage** : lancé depuis la sphère ou le pupitre. Les six derniers chiffres du numéro sortent un par un, boule par boule, pour les cinq plus gros gains (17 s par gagnant).
7. **Contrôle** : l'agent récupère les tickets et les passe dans la machine, un par un. Le gain s'affiche sur l'écran. Il paie ensuite le joueur à côté de lui, avec l'argent du compte du gouvernement.

## Pourquoi personne ne peut connaître un ticket gagnant

Avant le grattage, le résultat n'existe nulle part, même dans la base de données. Il est tiré par le serveur au premier coup de grattoir, parmi les gains qui restent dans le lot. Le nombre de gagnants commandé est donc toujours respecté exactement, si tout le lot est gratté.
Pour le grand tirage, les gagnants sont tirés uniquement parmi les tickets vendus.

## Vol

`Config.SortieVolable = true` : n'importe qui peut prendre les carnets à la sortie. Dans « Lots et tirages », le pôle peut bloquer un lot volé : ses tickets ne sont plus payés.

## Modifier les modèles

`blender/imprimerie.blend` contient la chaîne animée ; la collection masquée « Modeles » contient chaque pièce. Les modèles sont générés par script :

    cp blender/images/*.png art/                               # écrans et boules
    python blender/decors.py coffre art                        # titre et objets en 3D ; idem vespucci, lingot, grand
    node blender/tickets.js art                                # images des tickets
    python blender/planches.py art                             # feuilles de 8 tickets et images de l'interface
    python blender/scene.py art blender/imprimerie.blend       # scène animée (module bpy)
    python blender/export.py art xml                           # XML CodeWalker
    dotnet run --project blender/outil_gta -- stream xml/*.xml # fichiers du jeu

Polices de `blender/polices` et `web/fonts` : licence OFL.

## Tests

`tests/t_serveur.py` (MariaDB, variable `SOCKET`) et `tests/t_client.py`, à lancer depuis `tests/` avec `lupa` et `pymysql`.
