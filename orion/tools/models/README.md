# Modèles 3D Orion (stream/)

| Modèle | Contenu | Usage |
|---|---|---|
| `orion_mcca_pc` | Moniteur 27" bleu marine et or, dalle « screen », clavier AZERTY dont chaque touche porte son libellé, souris, tapis au sceau | `/mccapc` (Config.PC.slots) |
| `orion_mcca_screen` | Écran 55" sur pied, plaque M.C.C.A, dalle « screen » | Écran visiteur (Config.Screen.slots) |
| `orion_mcca_badge` | Porte-badge en cuir, écusson doré en relief avec sceau, carte professionnelle au dos, clip de ceinture | `/badge` (Config.Badge) |

En jeu, Orion OS (DUI) remplace la texture `screen` : `mode = 'replace'`, `txd` = nom du modèle, `tex = 'screen'`.

## Régénérer les modèles

1. `python3 gen.py <dossier>` produit les XML CodeWalker et les textures `.dds`. L'aperçu de chaque texture se trouve dans `<dossier>/_preview`.
2. `Program.cs` est un outil console qui s'appuie sur CodeWalker.Core (.NET 8). Il prend un XML et produit le `.ydr`, le `.ytd` ou le `.ytyp`, puis relit le fichier produit pour le vérifier :
   `conv ydr x.ydr.xml x.ydr`, `conv ytd x.ytd.xml x.ytd`, `conv ytyp orion_irs.ytyp.xml orion_irs.ytyp`
3. `python3 render.py <x.ydr.xml> <dossier> <lacet> <tangage> <sortie.png>` produit un aperçu texturé.

Les aperçus sont dans `preview/`.
