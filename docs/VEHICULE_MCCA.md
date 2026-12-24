# Véhicule de service M.C.C.A — ébauche « Sentinelle »

![Planche de concept](vehicule_mcca_concept.png)

Berline d'intervention **banalisée** : le M.C.C.A contrôle des entreprises, il ne poursuit pas. Le véhicule doit
inspirer l'autorité sans ressembler à une voiture de police.

## Design (modèle original)
| Élément | Choix |
|---|---|
| Silhouette | Berline 4 portes, 4,95 m, 1,48 m de haut, empattement 2,88 m |
| Peinture | Bleu nuit métallisé (`#0E1A30`), filet or (`#D4AF37`) sur toute la longueur |
| Marquage | Sceau M.C.C.A sur les portes avant, « M.C.C.A — Contrôle & conformité des affaires » sur les portes arrière |
| Signalisation | Feux de pénétration discrets dans la calandre et la lunette arrière (bleu/rouge), **pas de rampe de toit** |
| Détails | Vitres arrière teintées, 2 antennes radio, jantes 10 branches anthracite, étriers rouges |
| Plaque | `MCCA 01` à `MCCA 99` (numéro = matricule du véhicule dans Orion) |
| Coffre | Mallette de contrôle, tablette Orion sur support, scellés, cônes |

## Variantes possibles
1. **Sentinelle** (berline) : agents, contrôles courants.
2. **Sentinelle SUV** : chef de pôle, convois de saisie (même livrée, plus haute).
3. **Utilitaire de saisie** : fourgon pour l'enlèvement des biens mis sous séquestre.

## Mise en jeu : 2 chemins
**A. Rapide (quelques heures)** : partir d'une berline du jeu de base comme modèle (aucun fichier 3D à créer) :
couleur primaire bleu nuit, secondaire or, plaque `MCCA xx`, sirènes coupées, véhicule de service attribué par
Orion. Limite : pas de sceau ni d'inscriptions sur la carrosserie (les véhicules de base ont leurs livrées fixes).

**B. Complet (modèle addon)** : modèle 3D original (`orion_sentinelle.yft` + `_hi.yft` + `.ytd`) avec 2 livrées
(M.C.C.A / banalisée), fichiers `vehicles.meta`, `carvariations.meta`, `carcols.meta` (feux de pénétration),
`handling.meta` (berline équilibrée, ~210 km/h) dans `stream/` + `data_file`. C'est un vrai chantier : squelette de
véhicule, roues, portes ouvrantes, dommages, LOD.

## Intégration Orion proposée
- **Garage M.C.C.A** (point configurable) : sortie / rentrée du véhicule, réservé aux agents en service.
- **Registre du parc** : quel agent a quel véhicule, kilométrage, état, carburant, dernière sortie.
- **Plein et réparations** payés par le budget du M.C.C.A (ligne « parc automobile » dans Budget).
- **Clés** remises par Orion (ox_inventory) ; véhicule rangé automatiquement à la fin du service.
- **Tablette embarquée** : depuis le siège, ouverture d'Orion Tablet sans sortir l'objet de l'inventaire.
