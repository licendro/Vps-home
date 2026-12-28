# jdev_pont

Destruction du grand pont vert, six explosions au choix, mode cinématique.

Le dossier `stream/` (modèles 3D, 30 Mo) n'est pas dans ce dépôt : il est sur le serveur FiveM, dans `resources/[jdev]/jdev_pont/stream`.

| Commande | Effet |
| --- | --- |
| `/pont_exploser [explosion]` | `piliers` (défaut), `milieu`, `cables`, `ouest`, `est`, `chaine` |
| `/pont_cine [explosion] [tous]` | pareil, filmé pour soi ou pour tous ; Retour arrière pour quitter |
| `/pont_reparer` | remet le pont |
| `/pont_tp` | téléporte sur le pont |
| `/pont_diag` | écrit l'état vu par le jeu dans `journal.txt` |
| `/pont_lointain` | essai : masque ou remet le décor lointain, pour soi seul |

## Reste à faire

Au-delà de 750 m, le jeu affiche des modèles lointains où le pont intact est soudé au décor : `ap1_lod_04`, `po1_lod_slod2_02_03`, puis `ap1_lod_slod4` et `po1_lod_slod4` au-delà de 1500 m. `Config.PorteeDetail` repousse cette limite. Pour la supprimer, il faut extraire ces quatre modèles du jeu, en retirer les triangles du pont (-80 < s < 420, |t| < 26, z > 20) et les échanger à la destruction.

## Recalculer une explosion

`python _dev/scenarios.py data/pont.json _dev/bbox.json data milieu` (numpy et numba)
