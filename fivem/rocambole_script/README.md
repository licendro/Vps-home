# Rocambole : script des 40 armes

Fait fonctionner en jeu les modèles de `rocambole_armes`. Ne dépend d'aucun framework (ESX, QBCore…).

## Installation

1. Copier `rocambole_armes` et `rocambole_script` dans le dossier `resources` du serveur.
2. Dans `server.cfg` (OneSync doit être actif) :

```
ensure rocambole_armes
ensure rocambole_script

add_ace group.admin rocambole.menu allow
add_ace group.admin rocambole.admin allow
```

`rocambole.menu` ouvre toute l'armurerie. `rocambole.admin` permet de donner, retirer et régler les armes.
Pour ouvrir l'armurerie à tout le monde : `Config.AccesLibre = true` dans `config.lua`.

## Touches

| Touche | Action |
|---|---|
| F9 ou `/rw` | Armurerie |
| Clic gauche | Tirer (maintenir pour les armes automatiques et à charge) |
| Clic droit | Viser ; affiche la trajectoire du mortier |
| G | Action spéciale : manivelle, salve, parapluie, cible de la tourelle |
| R | Recharger |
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

Les armes données sont perdues à la déconnexion : c'est au script appelant de les redonner.

## Réglages

- `config.lua` : dégâts, joueurs contre joueurs, zones sans armes, munitions, volume, touches par défaut.
- `shared/armes.lua` : cadence, chargeur, portée et effets de chaque arme.

## À savoir

- Chaque arme s'appuie sur une arme GTA invisible pour la posture. Un inventaire qui retire les armes
  inconnues (ox_inventory par exemple) peut la reprendre : l'arme se range alors toute seule. Autoriser les
  armes listées en `base` dans `shared/armes.lua`.
- Un anti-triche peut réagir aux explosions créées par les joueurs : mettre la ressource en exception.
- Le serveur vérifie l'arme portée, la cadence, la portée et la nature de chaque effet avant de le relayer.
  Les explosions et les balles passent par la synchronisation normale du jeu.

## Tests

`tests/simulation.lua` exécute le script hors jeu avec un serveur et deux joueurs simulés, et tire avec les
40 armes. Il faut Lua 5.4 et les fichiers de types `@citizenfx/client` et `@citizenfx/server` :

```
lua5.4 tests/simulation.lua natives_universal.d.ts natives_server.d.ts
```
