# Interfaces : Design Fédéral US, Prop PC (DUI), 2ᵉ Écran, Orion OS & Tablet

## 1. Charte graphique : Administration fédérale américaine
Inspirée du **U.S. Department of the Treasury / IRS** :
- **Palette** : Bleu marine profond (`#0B1628`), gris ardoise (`#162238` / `#24344D`), blanc net (`#F1F5F9`), accents **dorés institutionnels** (`#D4AF37` / `#C5A059`), vert statut conforme (`#22C55E`), ambre alerte (`#F59E0B`), rouge anomalie critique (`#EF4444`).
- **Sceau & En-têtes** : sceau fédéral stylisé dans la barre supérieure et sur le bureau Orion OS, mentions type `SECURE GOV-NET // LEVEL 3 CLEARANCE` et `U.S. FIELD OPERATIONS TERMINAL`.
- **Typographie** : sans-serif institutionnelle à haute lisibilité + chasse fixe (`tabular-nums`) pour tous les montants, taux et EIN/identifiants fiscaux.

## 2. Prop PC posable (`/mccapc`) & Rendu DUI
- **Écran vide noir sur le prop 3D** : la dalle de l'écran du prop PC est volontairement **noire/vierge** dans le modèle 3D (`.ytd`/`.ydr`).
- **Affichage par DUI (Direct UI)** : `CreateDui` + `AddReplaceTexture` projette **Orion OS en direct** sur la dalle noire. Mise en veille automatique au-delà de 12–15 m pour préserver les FPS/VRAM.
- **Commande réservée** : `/mccapc` uniquement pour les **membres M.C.C.A**.
- **Limite stricte** : **2 PC au total** sur tout le serveur (`Config.PC.MaxTotal = 2`).
- **Placement & Persistance** : mode fantôme (`object_gizmo`), coordonnées enregistrées dans `orion_pc_posts`, `ox_target` (« Utiliser le poste Orion OS »).

## 3. 2ᵉ Écran partagé (Visiteur / Face au bureau)
- **Déploiement depuis Orion OS → Paramètres → Affichage externe** (également à dalle noire vierge + DUI).
- **Bouton « Masquer / Écran noir »** d'urgence en un clic.
- **Projection sélective (liste blanche `?mode=mirror`)** : résumé d'impôt, avis de subvention, amende/mise en demeure, extrait PDF validé, fiche publique entreprise.
- **Confidentialité garantie** : aucune donnée de l'**Analyseur financier**, aucune note interne, aucune enquête ni alerte de fraude ne peut être projetée sur le 2ᵉ écran.

## 4. **Orion OS** (PC & Web M.C.C.A complet)
- Barre des tâches style fédéral (sceau, recherche globale, fenêtres actives, statut réseau `ONLINE VPS` / `LOCAL AUTONOME`, raccourci **2ᵉ écran**, horloge).
- Fenêtres multitâches :
  - `Citizen Cases` (Dossiers citoyens)
  - `Taxation & Business Registry` (Fiscalité, déclarations, conformité)
  - **`Financial Analyzer` (Analyseur de chiffres haute performance — voir `04_ANALYSEUR_FINANCIER_ORION.md`)**
  - `Investigations` (Dossiers d'enquête & mandats DOJ)
  - `PDF Reports` (Rédaction & export PDF LibreOffice)
  - `Subsidies` (Subventions)
  - `Seizures` (Séquestre — PC en jeu uniquement)
  - `Agenda & Notes`
  - `Settings` (gestion & pose du **2ᵉ écran visiteur**).

## 5. **Orion Tablet** (Tablette en jeu — limitée)
Style **U.S. Field Operations Terminal** :
- ✅ Notes de terrain (`Quick Field Notes`), Agenda du jour, Recherche entreprise (`Business Lookup`), Messages récents, Dossiers simples des autres services gouvernementaux, Mon espace citoyen.
- ❌ **Bloqués côté API/Lua** : **`Financial Analyzer`**, Rédaction PDF, Enquêtes complètes, Contrôles/PV/Amendes, Séquestre, Budget/Barème, gestion du 2ᵉ écran.
