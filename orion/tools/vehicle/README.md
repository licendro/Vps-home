# tools/vehicle — Sentinelle M.C.C.A (modèle 3D original)

Le véhicule de service `mccasentinelle` est **entièrement généré par code** : aucun fichier 3D, texture ou
réglage n'est repris d'un mod existant. Le design (berline 4 portes, ceinture de caisse montante, vitrages
noirs, calandre à lamelles, bandeau arrière) est propre à jdev-studio.

| Fichier | Rôle |
|---|---|
| `sentinelle/model.py` | Berline de direction (5,07 m, empattement 3,18 m, pavillon en arc continu, calandre chromée), caisse paramétrique, découpe en éléments avec jeux de 3,5 mm et retours d'épaisseur, vitrage, intérieur luxe (cuir caramel, bois, banquette salon, tablette M.C.C.A sur bras, contre-portes, pédalier, pare-soleil, écrans arrière, tapis), moteur en simple plan texturé, optiques, feux à éclats LED dissimulés (calandre, bouclier, barre amovible sur la plage arrière), rétroviseurs, poignées, échappement, extras, roue (pneu, jante 6 doubles branches, disque, écrous). Squelette GTA (69 os, identifiants calculés par la formule standard). |
| `sentinelle/frag.py` | Écriture du fragment (XML CodeWalker) : ombrages, 4 niveaux de détail, articulations (portes 63°, capot 54°, coffre 66°), physique (enveloppes convexes calculées sur nos surfaces, disques de roues, 25 groupes / enfants). |
| `sentinelle/textures.py` | Atlas de matières, atlas d'optiques, livrée M.C.C.A (`_sign_1`) et banalisée (`_sign_2`), export DDS compressé avec mips. |
| `sentinelle/shader_params.json` | Liste des paramètres attendus par chaque ombrage du jeu (valeurs par défaut du jeu) ; nos textures y sont branchées. |
| `sentinelle/build.py` | Chaîne complète : maillages -> XML -> `stream/mccasentinelle.yft` + `.ytd`, puis relecture de contrôle. |
| `sentinelle/render.py` | Aperçus PNG (rendu logiciel). |
| `sealmod.py` | Sceau M.C.C.A (dessin vectoriel maison). |

```bash
pip install numpy pillow scipy
export ORION_VEH_CONV=/chemin/vers/conv          # orion/tools/models (CodeWalker.Core, .NET 8)
python3 tools/vehicle/sentinelle/build.py /tmp/sentinelle
python3 tools/vehicle/sentinelle/render.py /tmp/sentinelle high
```

Les textures du jeu de base (verre, saleté, plaques) sont seulement **référencées par leur nom** (`vehshare`),
jamais copiées. Les fichiers `data/*.meta` de la ressource sont écrits à la main pour ce modèle.

À valider en jeu : position des passagers (os `seat_*`), échelle des roues (`wheelScale`), éclairage des
feux, comportement des vitres (pas de données d'éclatement du verre : une vitre touchée disparaît d'un coup).
