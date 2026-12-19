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

Commandes : clic sur les touches, ou clavier `0-9`, `Entrée` (ENTER), `Retour` (CLEAR), `Échap` (annuler).

## Modèle 3D

Le modèle est **généré par script** à partir de `shared/layout.json` : caisson profilé en peinture
graphite métallisée, capot de confidentialité, dalle en retrait de 15 mm, 8 touches latérales,
pavé inox 16 touches gravées (point braille sur le 5), lecteur de carte anti-skimming avec fente
verte lumineuse, fente à ticket, haut-parleur, trappe à billets, porte de service, enseigne rétroéclairée.
Textures PBR (acier brossé, peinture, normal maps) générées en PNG pour le `.ytd`.

```bash
# Blender 4.x / 5.x
blender -b -P tools/blender/build_atm_ncr.py -- --render --samples 64
# ou module pip bpy (Python 3.11) : python tools/blender/build_atm_ncr.py --render
```

Sorties dans `tools/blender/out/` : `prop_atm_ncr.blend`, `.glb`, `prop_atm_ncr.ytyp.xml`, `textures/`, rendus.

### Déjà converti avec Sollumz : `codewalker_xml/`

`tools/blender/sollumz_export.py` (Sollumz 2.9, en headless) a déjà fait la conversion :
materiaux → shaders GTA (`normal.sps`, `default.sps`, `emissive.sps` pour l'écran, les LED et l'enseigne),
Drawable + collision Composite (`METAL_SOLID`), textures en DDS (DXT1/DXT5 + mipmaps).
Il reste **une seule étape sous Windows** (le binaire natif de Sollumz, PyMateria, n'existe que sur Windows) :

1. CodeWalker → *Tools › RPF Explorer* (ou *Tools › Import XML*), importer depuis `codewalker_xml/` :
   `prop_atm_ncr.ydr.xml` (+ son dossier `prop_atm_ncr/`), `prop_atm_ncr.ytd.xml`, `prop_atm_ncr.ytyp.xml`.
2. Copier les `prop_atm_ncr.ydr`, `.ytd`, `.ytyp` obtenus dans `stream/`.

Alternative : ouvrir `tools/blender/out/prop_atm_ncr_sollumz.blend` dans Blender + Sollumz sous Windows,
format d'export **Native** → les binaires sortent directement.

Pour regénérer : `blender -b -P tools/blender/sollumz_export.py -- codewalker_xml` (addon Sollumz + `pip install szio`).

### Conversion manuelle (si tu modifies le modèle)

1. Ouvrir `prop_atm_ncr.blend` dans Blender avec l'addon **Sollumz**.
2. Sélectionner `prop_atm_ncr` → *Sollumz Tools › Convert to Drawable*. Laisser le matériau
   **`atm_screen_txd`** et son image **`atm_screen_txd`** avec ce nom exact (c'est la texture remplacée par le DUI).
   Les matériaux `atm_green_glow`, `atm_led_green`, `atm_sign_backlit` → shader `emissive.sps`, l'écran → `emissive.sps` aussi.
3. Sélectionner `prop_atm_ncr_col` → *Convert to Composite* (collision), le rattacher au drawable.
4. Exporter (CodeWalker XML), puis dans **CodeWalker › Tools › Import XML** produire `prop_atm_ncr.ydr` et `prop_atm_ncr.ytd`.
5. Importer `prop_atm_ncr.ytyp.xml` de la même façon → `prop_atm_ncr.ytyp`.
6. Tout copier dans `stream/`.

Si l'écran reste figé sur l'image par défaut en jeu, le nom de texture ne correspond pas :
vérifier `Config.ScreenTxd` / `Config.ScreenTxn`, ou passer `Config.ScreenMode = 'both'`.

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
