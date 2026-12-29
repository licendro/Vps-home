# jdev_vague : vague géante et cinématique

Une vraie vague en 3D (environ 9 m de haut, 92 m de large) qui avance le long d'un trajet, avec de l'eau derrière elle, des débris, du son et un film de 30 secondes.
Elle marche seule, et une autre ressource (le barrage) peut la déclencher.

## Installer

1. Copier le dossier `jdev_vague` dans les ressources du serveur (le sous-dossier `_dev` n'est pas utile sur le serveur).
2. Ajouter `ensure jdev_vague` dans `server.cfg`.
3. Les commandes sont réservées au groupe admin. S'il n'a pas déjà tous les droits : `add_ace group.admin command allow`.

## Commandes

| Commande | Effet |
| --- | --- |
| `/vague` | La vague arrive droit sur toi, dans la direction où tu regardes |
| `/vague_cine` | Pareil, avec le film pour toi |
| `/vague_cine tous` | Pareil, avec le film pour tout le monde |
| `/vague_tracer canal` | Enregistre un trajet nommé « canal » : roule dans le sens de l'eau, puis retape la commande |
| `/vague canal`, `/vague_cine canal tous` | Lance la vague sur ce trajet |
| `/vague_liste` | Trajets enregistrés |
| `/vague_stop` | Arrête et efface tout |
| `/vague_diag` | Écrit dans `journal.txt` ce que ton jeu voit, utile en cas de problème |

Premier essai conseillé : un endroit plat et dégagé d'au moins 100 m de large, comme l'aéroport ou le canal. La vague traverse les murs : dans une rue étroite, elle entre dans les immeubles.

Pendant le film, `Retour arrière` permet de quitter.

## Réglages

Tout est dans `config.lua` : vitesse, largeur, hauteur, durée de l'eau, débris, volume, tremblements.
Par défaut, les joueurs et les voitures sont emportés mais personne ne perd de vie (`Config.Degats = 0`).

## Brancher au barrage

Depuis un script serveur d'une autre ressource :

```lua
exports.jdev_vague:lancer('canal', { cine = 'tous', vitesse = 24, tranches = 3, preparation = 4 })
exports.jdev_vague:lancer({ { x, y, z }, { x, y, z } })   -- ou directement une liste de points au sol
exports.jdev_vague:arreter()
```

`lancer` renvoie `true` si la vague part. `preparation` est le délai en secondes avant la vague : le temps de l'explosion du barrage.
Deux événements serveur suivent : `jdev_vague:arrivee` (la vague est au bout) et `jdev_vague:finie` (l'eau est partie).

## Ce qui a été contrôlé, et ce qui ne l'a pas été

Contrôlé hors du jeu : le vrai script tourne dans un faux GTA (`_dev/banc.py`), les fichiers du jeu sont relus après conversion, les noms de fonctions, d'objets et de particules existent.
Pas encore contrôlé : l'aspect dans GTA (lumière, particules), les images par seconde sur les PC des joueurs, plusieurs joueurs à la fois.

## Refabriquer les modèles

```
python _dev/fabriquer.py modeles/                     # numpy, Pillow : forme, textures, fichiers XML
dotnet run --project _dev/convertir -c Release modeles/ stream/
python _dev/banc.py natives.json film.json            # lupa ; natives.json : alloc8or/gta5-nativedb-data
python _dev/filmer.py modeles/ film.json images/ 0/1  # bpy : aperçu de la cinématique
```
