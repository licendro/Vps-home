# Rocambole : script des 40 armes

Fait fonctionner en jeu les modèles de `rocambole_armes`, avec ox_inventory s'il est présent. Ne dépend d'aucun framework (ESX, QBCore…).

## Installation

1. Copier `rocambole_armes` et `rocambole_script` dans le dossier `resources` du serveur.
2. Dans `ox_inventory/data/weapons.lua` :
   - coller le contenu de `ox_inventory/armes.lua` juste après la ligne `Weapons = {` ;
   - coller le contenu de `ox_inventory/munitions.lua` juste après la ligne `Ammo = {`.
3. Dans `server.cfg` (OneSync doit être actif) :

```
ensure rocambole_armes
ensure ox_inventory
ensure rocambole_script

add_ace group.admin rocambole.menu allow
add_ace group.admin rocambole.admin allow
```

4. Redémarrer le serveur, puis relancer FiveM côté joueur : les nouvelles armes GTA ne se chargent
   qu'à la connexion.

`rocambole.menu` ouvre toute l'armurerie. `rocambole.admin` permet de donner, retirer et régler les armes.

## Les armes dans ox_inventory

Ce sont 40 vraies armes GTA (`WEAPON_RW_*`, fichiers dans `rocambole_armes/meta`), donc des objets normaux :
raccourcis 1 à 5, coffres, sol, boutiques, numéro de série, usure.

```
/giveitem 1 WEAPON_RW_LANCE_GRAPPIN 1
/giveitem 1 WEAPON_RW_CANON_VACHES 1
/giveitem 1 ammo-rw-vache 10
```

- La touche de rechargement d'ox_inventory prend les munitions dans le sac. Un tir consomme une munition.
- Le menu F9 et `/rw` ajoutent l'arme chargée à l'inventaire, avec un chargeur de réserve, et la sortent.
  Si tu l'as déjà, elle est juste sortie. `/rwdonner` l'ajoute sans la sortir.
- Le serveur refuse un tir si l'arme n'est pas en main dans ox_inventory, vide ou cassée.
- Sans munitions : grappin, valise, marteaux, tronçonneuse, gant et fouet. Ils s'usent seulement.
- Pour s'en passer : `Config.Ox = false`, le script gère alors tout seul.

## Le grappin

- Clic gauche sur un mur ou un toit : il te hisse, et te pose debout si un rebord est à moins de 3 m au-dessus.
- Saut : lâcher en gardant l'élan (pas de dégâts de chute pendant 5 s).
- Clic gauche sur un véhicule ou une personne : il l'amène à toi.
- G sur un véhicule ou une personne : c'est toi qui es tracté.

## Touches

| Touche | Action |
|---|---|
| F9 ou `/rw` | Armurerie |
| Clic gauche | Tirer (maintenir pour les armes automatiques et à charge) |
| Clic droit | Viser ; affiche la trajectoire du mortier |
| G | Action spéciale : manivelle, salve, parapluie, cible de la tourelle |
| R | Recharger (avec ox_inventory : sa propre touche) |
| X | Ranger |

Chaque joueur peut les changer dans Paramètres > Raccourcis clavier > FiveM.

## Commandes

| Commande | Effet |
|---|---|
| `/rw 33` | Prend l'arme n° 33 |
| `/rwdonner <joueur> <n°>` | Donne une arme (admin) |
| `/rwretirer <joueur> [n°]` | Retire une arme, ou toutes (admin) |
| `/rwajuste` | Règle la position de l'arme tenue, avec des curseurs, pour tout le serveur (admin) |

## Depuis un autre script (serveur)

```lua
exports.rocambole_script:Donner(source, 33)
exports.rocambole_script:Retirer(source, 33)   -- sans numéro : toutes
exports.rocambole_script:Arme(source)          -- numéro en main, ou nil
```

Avec ox_inventory, l'arme donnée reste dans l'inventaire. Sans lui, elle est perdue à la déconnexion.

## Réglages

- `config.lua` : dégâts, joueurs contre joueurs, zones sans armes, munitions, volume, touches par défaut.
- `shared/armes.lua` : cadence, chargeur, portée et effets de chaque arme.

## À savoir

- Le tir natif des armes est bloqué : projectiles, effets et dégâts viennent du script.
- Un anti-triche peut réagir aux explosions créées par les joueurs : mettre la ressource en exception.
- Le serveur vérifie l'arme portée, la cadence, la portée et la nature de chaque effet avant de le relayer.
  Les explosions et les balles passent par la synchronisation normale du jeu.

## Tests

`tests/simulation.lua` exécute le script hors jeu avec un serveur et deux joueurs simulés, et tire avec les
40 armes. Il faut Lua 5.4 et les fichiers de types `@citizenfx/client` et `@citizenfx/server` :

```
lua5.4 tests/simulation.lua natives_universal.d.ts natives_server.d.ts
```

Ajouter `OX=1` devant la commande pour tester avec un ox_inventory simulé.

## Une arme ne s'affiche pas

- `/rwaffichage` montre l'arme GTA simple au lieu du modèle animé (et inversement). Le choix est gardé.
- `journal.txt`, dans ce dossier, note ce que le jeu affiche à chaque arme sortie. `Config.Journal = false` l'arrête.
