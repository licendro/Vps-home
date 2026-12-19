# cfx_atm_test — prototype d'ATM « Self Service Banking » (prop 3D + DUI)

Distributeur 3D réaliste : écran DUI plaqué sur le modèle, carte insérée par clic sur la fente verte,
PIN tapé sur le **pavé physique** (souris ou clavier). Le code `0000` déclenche l'écran surprise
**« salut clement c est maman »**.

![rendu](tools/blender/out/render_hero.png)

## Installation

1. Construire le modèle 3D (une seule fois, voir « Modèle 3D » plus bas) et copier dans `stream/` :
   `prop_atm_ncr.ydr`, `prop_atm_ncr.ytd`, `prop_atm_ncr.ytyp`.
2. Copier `cfx_atm_test/` dans `resources/` puis `ensure cfx_atm_test` dans `server.cfg`.
3. (Optionnel) `ox_target` : détecté tout seul. Sinon, c'est la touche **E** à proximité.
4. (Optionnel) changer le PIN de test : `set cfx_atm_test_pin "1234"` dans `server.cfg`.

Le distributeur apparaît à Legion Square (`Config.Locations`). Les instances du modèle déjà placées
dans le monde (ymap) sont aussi utilisables (`Config.ScanWorldProps`).

## Fonctionnement

| Fichier | Rôle |
|---|---|
| `shared/layout.json` | **Source unique** de la géométrie : écran, 8 boutons latéraux, pavé, lecteur de carte, caméra. Lue par le Lua **et** par le générateur Blender. Les clics tombent donc pile sur les touches du modèle. |
| `client/main.lua` | Spawn du prop, ox_target / touche E, caméra fixe, animations du ped, machine à états |
| `client/dui.lua` | `CreateDui` → `CreateRuntimeTextureFromDuiHandle` → `AddReplaceTexture('prop_atm_ncr', 'atm_screen_txd', …)`. Mode `poly` de secours (quad `DrawSpritePoly` sur l'écran). |
| `client/input.lua` | Projette les 4 coins de chaque touche à l'écran (`GetScreenCoordFromWorldCoord`) et les envoie à l'overlay |
| `overlay/cursor.html` | NUI transparente : polygones SVG cliquables par-dessus les touches, clavier, confettis plein écran |
| `web/` | Page de l'écran (1024×512) : Welcome → Card → PIN → erreur / Maman |
| `server/main.lua` | Vérifie le PIN (3 essais, anti-spam). Le client ne connaît jamais le bon code. |

États : `IDLE → INSERTING_CARD → PIN → CHECKING → WRONG_PIN (→ PIN) | LOCKED | MAMAN_SURPRISE → TAKE_CARD → EJECTING`.

Commande `/tpatm [n]` : téléportation devant le distributeur n (1 par défaut).

Commandes : clic sur les touches, ou clavier `0-9`, `Entrée` (ENTER), `Retour` (CLEAR), `Échap` (annuler).

## Modèle 3D

Les binaires sont **déjà dans `stream/`** : `prop_atm_ncr.ydr` (3 LOD + collision), `.ytd` (12 textures DDS), `.ytyp`.

| LOD | Triangles | Distance | Contenu |
|---|---|---|---|
| High | 2 210 | 0–12 m | chanfreins, 16 touches séparées, boutons latéraux, lecteur de carte, ticket, haut-parleur, dôme caméra |
| Med | 614 | 12–35 m | mêmes pièces, arêtes vives |
| Low | 134 | 35–90 m | volumes + décalques (pavé, ticket) |

Le texte n'est plus en relief : étiquettes des touches, lecteur de carte, ticket, haut-parleur, trappe,
logo et enseigne sont dans un atlas 1024² (`tools/blender/assets/atm_labels.png`, généré par `make_atlas.py`).
C'est ce qui fait passer le modèle de 50 078 à 2 210 triangles.

### Regénérer sous Linux (sans PyMateria)

```bash
# prérequis : Blender 4.2+ (ou pip bpy), addon Sollumz + pip szio, ImageMagick, .NET 8 SDK,
#             git clone https://github.com/dexyfex/CodeWalker   (seul CodeWalker.Core est compilé)
BLENDER=blender CODEWALKER_DIR=~/CodeWalker ./tools/build_stream.sh     # RENDER=1 pour les rendus
```

Étapes :
1. `make_atlas.py` : génère l'atlas.
2. `build_atm_ncr.py` : génère les 3 LOD depuis `shared/layout.json`.
3. `sollumz_export.py` : shaders GTA, Drawable + LOD + collision, DDS, export **XML CodeWalker** → `codewalker_xml/`.
4. `tools/cwconv` (console .NET 8 → `CodeWalker.Core`) : `XmlYdr.GetYdr` / `XmlYtd.GetYtd` / `XmlMeta.GetData` → `.Save()`.
   Chaque binaire est **relu et réexporté en XML** (`YdrXml.GetXml`…) pour vérification, puis copié dans `stream/`.

Usage direct du convertisseur : `dotnet tools/cwconv/bin/Release/net8.0/cwconv.dll in.ydr.xml out.ydr [dossier_dds]`.

### Calibrage

`Config.Debug = true` dessine en vert les hitboxes de `layout.json` sur le modèle. Pour déplacer une
touche, modifier `layout.json` puis relancer le script Blender : modèle et hitboxes restent alignés.

## Checklist de test

- [ ] Le prop apparaît et l'écran affiche le DUI (net, pas inversé)
- [ ] La caméra cadre l'écran + le pavé
- [ ] Clic sur la fente verte, sur `0-9`, `CLEAR`, `CANCEL`, `ENTER`
- [ ] `1234` → « Incorrect PIN », l'écran tremble, 3 erreurs → carte rendue
- [ ] `0000` → « salut clement c est maman » + confettis + son
- [ ] `CANCEL` / `Échap` rend toujours la main, caméra détruite
- [ ] `restart cfx_atm_test` : DUI, caméra et focus NUI nettoyés

## Vers la vraie banque

- `server/main.lua` : remplacer `pin == TEST_PIN` par la vérif du `pin_hash` (oxmysql ou métadonnées de l'item `bank_card` d'ox_inventory).
- Remplacer l'état `MAMAN_SURPRISE` par `MAIN_MENU` sur les boutons latéraux (`L1-L4` / `R1-R4`, libellés déjà gérés par `labels()` dans `web/app.js`).
- `slot_cash` / `slot_receipt` (dans `layout.json`, empties du modèle) : spawn de `prop_cash_pile_01` et du ticket.
- Table `bank_transactions` + verrou anti-duplication sur les retraits.

## Outils

- `tools/make_sounds.sh` : régénère les sons (`ffmpeg`, synthèse, libres de droits).
- `node tools/screenshot_screens.js` : captures des écrans DUI (Playwright) → `tools/previews/`. `screen_welcome.png` sert de texture d'écran par défaut du modèle.

## Modules : coffre / porte à code, distributeur, râtelier d'armurerie

Requis : ox_lib, oxmysql, ox_inventory, es_extended (tables SQL créées automatiquement).

- **Coffre / porte** (`Config.Safes`) : E pour taper le code sur le digicode, G pour le changer (managers), H pour crocheter (`lockpick`). Avec `luminol`, les touches usées brillent en UV. Codes hashés en bcrypt ; 3 erreurs = blocage 60 s.
- **Distributeur** (`Config.Vending`) : fonctionne sur tous les props de distributeur du jeu. Saisie A1/B2 + OK, stock et caisse persistants ; forçage au `belier` (alerte police).
- **Râtelier** (`Config.Armories`) : dépôt/retrait de l'arme en main (les armes apparaissent sur la caisse), journal, banc de vérification du numéro de série.
- Téléport de test : `/tpcfx coffre|boissons|armurerie`.
