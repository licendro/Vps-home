# Rupture de barrage : séquence d'inondation Blender

Un script construit toute la séquence : vallée, barrage qui cède, vague, ville et canaux qui se remplissent, embruns, débris, sept caméras, passes de rendu. Durée : 44 s à 24 images/s, format 2.39:1 en 4K.

## 1. Démarrer

```
cd blender/barrage
blender -b -P construire_scene.py -- --dossier D:/crue --qualite final
```

Résultat : `D:/crue/crue_barrage.blend`, à ouvrir ou à rendre directement. Compter 1 à 2 minutes la première fois, puis une quinzaine de secondes tant que les réglages de l'eau ne changent pas.

| Étape | Commande |
|---|---|
| Réglages à toi | ajouter `--reglages exemple_reglages.json` |
| Essai rapide | `--qualite apercu --sans-couches` |
| Rendu des images | `blender -b D:/crue/crue_barrage.blend -a` |
| Étalonnage | `blender -b -P etalonner.py -- --exr D:/crue/rendu/exr --sortie D:/crue/png` |
| Vidéos | `python encoder.py D:/crue/png --son ambiance.wav` |
| Export moteur de jeu | `blender -b D:/crue/crue_barrage.blend -P exporter_jeu.py -- --sortie D:/crue/jeu` |

Prévoir environ 1,2 Go pour les cartes d'eau, plus les images rendues.

## 2. Les réglages qui comptent

Tout est dans `crue_barrage/parametres.py`. Un fichier JSON peut n'en remplacer que quelques-uns.

| Réglage | Effet | Défaut |
|---|---|---|
| `crue.hauteur_lac` | hauteur d'eau derrière le barrage, donc taille de la vague | 24 m |
| `crue.niveau_max_aval` | niveau final dans la ville et les canaux | 6,6 m |
| `crue.vitesse` | un nombre, ou une courbe `[seconde, vitesse]` | réelle, puis accélérée après 21 s |
| `crue.courbe` | courbe d'inondation : part du lac restante après la rupture | 100 % → 42 % |
| `crue.debut_rupture`, `duree_rupture`, `largeur_breche` | quand, combien de temps, sur quelle largeur le barrage cède | 5 s, 2,2 s, 50 m |
| `zone.objets_masque` | objets sous lesquels l'eau n'entre jamais | aucun |
| `zone.maille` | finesse du calcul (1.5 rapide, 0.75 très fin) | 1,5 m |
| `vfx.embruns`, `brume`, `debris`, `force_embruns` | quantité et force des effets | valeurs d'aperçu |

### Utiliser ta propre map

Remplir `zone.objets_terrain` et `zone.objets_obstacles` avec les noms des objets de la scène, puis lancer `construire_scene.py` depuis l'onglet Scripting. Le décor de démonstration n'est alors pas créé.

- La vallée doit descendre vers les X positifs, le barrage étant à `barrage.x`.
- Ton barrage n'est pas découpé automatiquement : seul celui de la démo l'est.
- Les plans 4 à 7 sont cadrés sur la démo. Leurs positions se changent dans `plans()`, fichier `camera.py`.

## 3. Comment l'eau est faite

1. **Nappe globale (`crue.py`)**. Un vrai calcul d'écoulement en eau peu profonde (Saint-Venant) sur toute la zone. Le front avance, contourne les bâtiments, bute sur les piles et entre dans les canaux tout seul. Il donne hauteur, vitesse, écume et position du front à chaque image.
2. **Cartes (`cartes.py`)**. Ces données sont écrites en EXR 32 bits. En 16 bits, la surface ferait des marches d'escalier. Les tourbillons derrière les piles du pont sont ajoutés ici.
3. **Surface affichée (`eau.py`)**. Une grille fine lit les cartes par Geometry Nodes et ajoute houle, clapot, bouillonnement, et crête projetée vers l'avant.
4. **Zone 3D locale (`flip.py`, facultative)**. Une boîte Mantaflow au pied du barrage. Sa vitesse d'entrée vient du calcul global, pour que les deux se raccordent. À activer avec `flip.actif`, puis lancer le calcul dans l'onglet Physique. Avec FLIP Fluids, reprendre les mêmes objets `FLIP_*`. Pour l'étroit ou l'entrée d'un canal, déplacer `flip.boite` et l'objet `FLIP_entree`.

## 4. Shader de l'eau (`MAT_eau_crue`)

| Bloc | Nœuds | Rôle |
|---|---|---|
| Entrées | Attribute : `profondeur`, `allure`, `ecume`, `front`, `flux1`, `flux2`, `relais` | données du calcul |
| Absorption | `exp(-profondeur × trouble)` → Transmission | clair au bord, opaque au milieu |
| Couleur | mélange vert sombre → brun limon selon la vitesse | eau remuée |
| Rugosité | 0,035 (calme) → 0,195 (rapide) | reflets nets, puis cassés |
| Relief fin | Noise → Bump, force selon la vitesse | rides |
| Écume entraînée | deux motifs décalés dans le temps, fondus par `relais` | l'écume suit le courant sans s'étirer |
| Masque d'écume | max(`ecume`, bord, `front`) → seuil sur le motif | voir ci-dessous |
| Matière écume | Principled clair, sali par un bruit brun, diffusion sous la surface | volume et saleté |

**Les trois masques d'écume**
- *Bord* : profondeur entre 5 et 45 cm et vitesse supérieure à 0,4 m/s. C'est la ligne de contact avec berges et murs.
- *Front* : donné par le calcul, sur la tête de la vague.
- *Remous* : produit par les pentes fortes et les tourbillons, transporté par le courant, effacé en 3,2 s (`ecume.duree_vie`).

Le terrain a sa propre ligne mouillée : il fonce et brille dès que l'eau l'a touché.

## 5. Effets (PTFX)

| Émetteur | Où ça naît | Comportement | Aperçu → final |
|---|---|---|---|
| `VFX_embruns` | front, chocs contre murs et piles, remous rapides | gerbes par paquets, freinées par l'air | 60 000 → 400 000 |
| `VFX_brume` | mêmes zones, plus large | bouffées face caméra qui gonflent et montent | 2 600 → 5 000 |
| `VFX_poussiere` | brèche, au moment où chaque bloc lâche | nuage de béton | suit `brume` |
| `VFX_gravats` | brèche | éclats projetés, trajectoire réelle | suit `embruns` |
| `VFX_debris` | berges et rues touchées par la crue | planches, branches, troncs, caisses, palettes, tôles emportés par le courant | 170 → 250 |
| `DECOR_blocs_barrage` | barrage | 572 blocs qui tombent puis roulent | — |

Embruns, brume, poussière et gravats se calculent directement à chaque image : rien à précalculer, et on peut se déplacer librement dans la timeline.

**Pour refaire ces effets dans GTA :** brume = particules face caméra en boucle, embruns = salves courtes déclenchées à l'arrivée du front, débris = objets poussés selon le niveau d'eau.

## 6. Découpage

| # | Temps | Plan | Focale | Ouverture | Mouvement | Effet recherché |
|---|---|---|---|---|---|---|
| 1 | 0 – 5,1 s | pied du barrage | 24 mm | f/4 | contre-plongée, avance lente | calme, écrasement |
| 2 | 5,1 – 8,6 s | rupture | 32 mm | f/2.8 | trois quarts, tremblement fort | le mur s'ouvre du haut vers le bas |
| 3 | 8,6 – 13,6 s | face au front | 22 mm | f/2.8 | recule devant la vague, qui rattrape la caméra | danger |
| 4 | 13,6 – 19,2 s | suivi aérien | 30 mm | f/4 | latéral, calé sur la vitesse du front | échelle, la ville est touchée |
| 5 | 19,2 – 24,2 s | choc sur le pont | 35 mm | f/2 | presque fixe | violence, jets entre les piles |
| 6 | 24,2 – 30,2 s | entrée des canaux | 28 mm | f/2.8 | dans l'axe du canal, s'élève | l'eau vient vers nous |
| 7 | 30,2 – 44 s | vallée engloutie | 26 mm | f/5.6 | monte et recule | bilan |

Les plans 3 à 6 lisent la position réelle du front : si la vitesse ou la hauteur change, les caméras et les coupes suivent. Aucune caméra ne peut passer sous l'eau ou sous le sol.

**Son, pour doubler l'impact :** couper toute ambiance une demi-seconde avant 5 s, craquement sec, puis grondement grave qui monte jusqu'au plan 5.

## 7. Lumière et rendu

- **Lumière** : fin d'orage, soleil bas derrière le barrage. La vague et les embruns sont à contre-jour, ce qui les fait ressortir.
- **Moteur** : Cycles, 256 échantillons, seuil 0,02, débruitage, 64 couches transparentes. La carte graphique est choisie automatiquement.
- **Flou de mouvement** : obturateur 0,5 (180°). La nappe exporte aussi sa vitesse (`velocity`).
- **Couleur** : AgX, contraste moyen-haut.
- **Collections** : `EAU`, `DECOR`, `VFX`, `FLIP`, `CAMERAS`.
- **Calques** : `Principal` (image complète) et `Effets` (embruns, brume et débris seuls, découpés par le décor) pour les doser au montage.
- **Passes** : profondeur, brume, normales, diffus et brillant séparés, émission, Cryptomatte objet et matériau, plus quatre passes maison : `ecume`, `profondeur_eau`, `vitesse_eau`, `front`.
- **Étalonnage** (`etalonner.py`) : brume de distance, lueur, vignette, dosage de l'écume. Chaque effet a son option.

Rendre d'abord une image du plan 3 (le plus lourd) pour connaître le temps par image sur ta machine.

## 8. Vers le jeu

| Fichier | Usage |
|---|---|
| `crue.webm` | cinématique plein écran dans FiveM (page NUI) |
| `crue_master.mov` | ProRes 422 HQ pour le montage |
| `cartes/niveaux_jeu.json` | niveau d'eau par carré de 40 m, toutes les 0,5 s : de quoi piloter les nappes d'eau de GTA |
| `cartes/arrivee.exr` | seconde d'arrivée et hauteur maximale de l'eau en chaque point |
| `jeu/hauteurs_####.png` + `hauteurs.json` | textures de hauteur 16 bits |
| `jeu/eau.abc` | Alembic, pour Unreal ou Unity |

GTA ne lit pas l'Alembic et son eau reste une nappe plate. Dans FiveM, la bonne recette est : la vidéo pour la rupture, puis les niveaux du JSON pour l'inondation jouable. Le script Lua correspondant n'est pas fait.

## 9. Vérifié, et pas vérifié

- Construction complète et rendu : Blender 4.4 et 5.3, sous Linux, sans carte graphique.
- Rendu multicouche, étalonnage, trois formats vidéo, export jeu, scène personnelle simple : testés sur quelques images.
- **Pas vérifié** : le calcul Mantaflow. Le module fluide des versions de Blender disponibles sur ma machine plante même sur un simple cube. La mise en place des objets, elle, passe sans erreur.
- **Pas vérifié** : le rendu 4K final et le temps par image sur carte graphique, Windows, et tout ce qui se passe dans GTA.
