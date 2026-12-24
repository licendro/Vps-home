# Modèles 3D Orion (stream/)

| Modèle | Contenu | Usage |
|---|---|---|
| `orion_mcca_pc` | Tour moyen format (façade alu bleu marine, bandeaux LED or, bouton, ports USB, vitre fumée laissant voir carte mère, carte graphique et ventilateurs, grille dessus, ports à l'arrière), moniteur 27" à coins arrondis sur pied réglable, clavier AZERTY dont chaque touche porte son libellé, pavé de flèches, souris, porte-nom, tapis au sceau | `/mccapc` (Config.PC.slots) |
| `orion_mcca_screen` | Écran visiteur 32" de bureau tourné vers le visiteur, pied incliné, socle avec plaque « ESPACE ACCUEIL » | Écran visiteur (Config.Screen.slots) |
| `orion_mcca_badge` | Porte-badge en cuir, écusson doré en relief avec sceau, carte professionnelle au dos, clip de ceinture | `/badge` (Config.Badge) |

En jeu, Orion OS (DUI) remplace la texture `screen` : `mode = 'replace'`, `txd` = nom du modèle, `tex = 'screen'`.

## Régénérer les modèles

1. `python3 gen.py <dossier>` produit les XML CodeWalker et les textures `.dds`. L'aperçu de chaque texture se trouve dans `<dossier>/_preview`.
2. `Program.cs` est un outil console qui s'appuie sur CodeWalker.Core (.NET 8). Il prend un XML et produit le `.ydr`, le `.ytd` ou le `.ytyp`, puis relit le fichier produit pour le vérifier :
   `conv ydr x.ydr.xml x.ydr`, `conv ytd x.ytd.xml x.ytd`, `conv ytyp orion_irs.ytyp.xml orion_irs.ytyp`, et pour les véhicules `conv yft x.yft.xml x.yft`, `conv yft2xml x.yft <dossier>`, `conv ytd2xml x.ytd <dossier>`
3. `python3 render.py <x.ydr.xml> <dossier> <lacet> <tangage> <sortie.png>` produit un aperçu texturé.

Textures compressées en DXT1 (BC1) avec mips ; versions allégées (DrawableModelsMedium) au-delà de 20 m.

Les aperçus sont dans `preview/`.
