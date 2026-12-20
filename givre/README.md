# ❄ Givre — fond d'écran de Noël animé pour Windows 11

![Aperçu](preview/apercu.png)

Nuit de Noël sous la neige, animée derrière tes icônes, avec des widgets en verre givré.
Écrit en **Rust** et en **Direct3D 11**, sans moteur web : ~0,5 Mo sur le disque et quelques dizaines de Mo de RAM.

## Ce qu'il y a dedans

**La scène (100 % procédurale, aucune image)**
- Ciel étoilé qui scintille, **aurore boréale** animée, pleine lune avec halo
- **Étoiles filantes** de temps en temps
- **Le traîneau du Père Noël** et ses rennes (Rudolph et son nez rouge) passent devant la lune toutes les ~55 s
- Montagnes enneigées éclairées par la lune, forêts de sapins, brume
- **Grand sapin décoré** : guirlande lumineuse qui clignote en vague, boules brillantes, étoile qui tourne, cadeaux au pied
- **Chalet** aux fenêtres chaudes qui vacillent, fumée de cheminée, **bonhomme de neige** avec écharpe
- Neige qui tombe sur 5 couches de profondeur (les flocons proches sont flous)
- **Ta souris** porte une petite lumière de lanterne, et la neige s'écarte autour d'elle
- Givre dans les coins de l'écran, comme sur une vitre

**Les widgets en verre givré** (flou réel de la scène, réfraction glacée, cristaux de givre, neige accumulée sur le dessus, stalactites avec gouttes qui brillent)
- 🕒 Horloge et date en français, **compte à rebours jusqu'à Noël**, puis jusqu'au Nouvel An
- 📅 Calendrier du mois, avec aujourd'hui et le 25 décembre mis en valeur
- 💻 Processeur, mémoire, temps depuis l'allumage, batterie sur un portable
- 💬 Petits messages de fêtes, qui changent toutes les 25 s (modifiables)

## Pourquoi ça ne plombe pas les performances

| Situation sur l'écran principal | Ce que fait Givre |
|---|---|
| Aucune fenêtre (bureau visible) | Animation à 30 i/s (réglable à 45 ou 60) |
| Des fenêtres, mais le bureau est en partie visible | **Image figée**, seul le texte des widgets est redessiné 1×/s (quasi 0 % GPU) |
| Fenêtre maximisée, plein écran, jeu, vidéo, présentation | **Plus aucun rendu** (0 % GPU, 0 % CPU) |
| Écran verrouillé ou éteint | **Plus aucun rendu** |
| PC portable sur batterie | 20 i/s maximum (option `eco_batterie`) |

Autres économies :
- la scène est calculée en résolution réduite (75 % par défaut), puis agrandie ; le texte reste net car il est dessiné en pleine résolution ;
- le flou du verre vient des *mipmaps* du GPU, ce qui coûte presque rien ;
- les shaders compilés sont mis en cache dans `%APPDATA%\Givre\cache`, donc le démarrage est instantané après la première fois ;
- l'attente entre deux images utilise un minuteur haute précision de Windows : pas de boucle qui tourne à vide.

## Installation

1. Récupère `givre.exe` :
   - **soit** dans l'onglet *Actions* du dépôt GitHub → dernière exécution « Givre (Windows) » → artefact `givre-windows-x64` ;
   - **soit** compile-le toi-même (voir plus bas).
2. Mets `givre.exe` où tu veux, par exemple `C:\Programs\Givre\givre.exe`, puis double-clique dessus.
3. Un ❄ apparaît dans la zone de notification, à côté de l'horloge. Clic droit dessus pour le menu :
   - Mettre en pause (ou double-clic sur le flocon)
   - Activer ou désactiver les widgets, la neige autour de la souris, le givre des coins, le traîneau
   - Qualité (Économie / Équilibrée / Haute) et fluidité (30 / 45 / 60 i/s)
   - **Lancer au démarrage de Windows**
   - Ouvrir ou recharger la configuration, Quitter
4. Quand tu quittes, ton fond d'écran Windows habituel revient tout seul.

> Windows SmartScreen peut afficher « Windows a protégé votre ordinateur », car l'exe n'est pas signé.
> Clique sur *Informations complémentaires*, puis sur *Exécuter quand même*.

### Conseils pour un rendu « waou »
- Mets la **barre des tâches en transparence** avec **TranslucentTB** (gratuit sur le Microsoft Store, très léger).
- Masque ou range les icônes du bureau à gauche : la scène est composée pour ça, le sapin au centre et les widgets à droite.
- Paramètres Windows → Personnalisation → Couleurs : mode **sombre** et couleur d'accent **bleu glacier**.

## Configuration

Fichier : `%APPDATA%\Givre\config.ini`, accessible depuis le menu « Ouvrir le fichier de configuration ».

| Clé | Défaut | Rôle |
|---|---|---|
| `fps` | `30` | Images par seconde quand le bureau est libre |
| `qualite` | `0.75` | Résolution de la scène : 0.5 = économie, 1.0 = net |
| `widgets` | `1` | Affiche les widgets givrés |
| `cote_widgets` | `droite` | `droite` ou `gauche` |
| `souris` | `1` | Lumière et neige qui s'écarte autour de la souris |
| `givre_bords` | `1` | Givre dans les coins de l'écran |
| `traineau` | `1` | Traîneau du Père Noël |
| `eco_batterie` | `1` | 20 i/s maximum sur batterie |
| `ignorer` | *(vide)* | Classes de fenêtres à ignorer pour la pause, par exemple un overlay qui bloque l'animation |
| `messages` | … | `ligne 1\|ligne 2 ;; ligne 1\|ligne 2 ;; …` |
| `integration` | `auto` | `auto`, `progman`, `independante` ou `fenetre` (voir Dépannage) |

## Dépannage

- **Le fond n'apparaît pas derrière les icônes** : mets `integration=progman`, puis menu → Recharger la configuration.
  En dernier recours, `integration=independante` place l'animation tout en bas, sans les icônes par-dessus.
- **Tester sans toucher au bureau** : lance `givre.exe --fenetre`. L'animation s'ouvre alors dans une fenêtre normale.
- **Journal** : `%APPDATA%\Givre\givre.log` (erreurs de démarrage, carte graphique, etc.).
- **Plusieurs écrans** : l'animation est sur l'écran principal ; les autres écrans gardent leur fond d'écran normal.

## Aperçu sans Windows

Ouvre `preview/apercu.html` dans Chrome ou Edge : ce sont exactement les mêmes shaders, en WebGL.
Le texte des widgets y est une simple imitation.

## Compiler

```powershell
# Windows, avec Rust installé (https://rustup.rs)
cd givre
cargo build --release
# -> target\release\givre.exe
```

Depuis Linux : `rustup target add x86_64-pc-windows-gnu`, installe `mingw-w64`, puis
`cargo build --release --target x86_64-pc-windows-gnu`.

Après une modification des shaders, `python3 preview/build.py` régénère l'aperçu, et
`cargo run --release --example shadercheck` (sous Windows) vérifie qu'ils compilent.

## Structure

```
givre/
├── src/
│   ├── main.rs      boucle principale, pause automatique, événements Windows
│   ├── desktop.rs   placement derrière les icônes (WorkerW/Progman) + détection de visibilité
│   ├── render.rs    Direct3D 11 (scène + composition) et Direct2D (texte)
│   ├── shaders.rs   assemblage des sources HLSL
│   ├── widgets.rs   disposition et contenu des widgets, dates en français
│   ├── sysinfo.rs   CPU / RAM / batterie / durée d'allumage
│   ├── tray.rs      icône ❄ dessinée par le code, menu, démarrage automatique
│   └── config.rs    config.ini
├── shaders/         scène procédurale + verre givré (HLSL, partagé avec l'aperçu WebGL)
├── preview/         aperçu WebGL
└── examples/shadercheck.rs   vérification des shaders avec le compilateur de Windows
```
