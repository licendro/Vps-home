# Plan d'implémentation étape par étape (`orion_irs`) — v3

## Phase 0 — Préparation & Renommage
1. Sauvegarder `jdev_irs` v1.6.0 et exporter les tables `jdev_irs_*`.
2. Renommer la ressource en `orion_irs` et mettre à jour `guard.lua`.
3. Supprimer toute dépendance à `server.cfg` (`config/config.lua` + `server/bridge_config.lua`).

## Phase 1 — Couche Autonome / Hybride & Base de données
1. Créer `sql/orion_irs.sql` (tables `orion_*` incluant `orion_pc_secondary_screens`, `orion_risk_scores`, `orion_financial_anomalies`, `orion_bank_access_grants`, `orion_analyzer_snapshots`).
2. Écrire la migration `jdev_irs_*` → `orion_*`.
3. Implémenter `server/storage.lua` (mode autonome FiveM + mode hybride VPS) et la file d'actions idempotente.

## Phase 2 — Auto-création des comptes & Animation NUI
1. Implémenter `/monespace` (1 compte auto par personnage).
2. Développer l'écran d'auto-authentification style fédéral US avec saisie automatique animée.
3. Configurer les rôles et services simplifiés (sans accès au PC).

## Phase 3 — Design fédéral US, Prop PC (`/mccapc`), DUI & 2ᵉ Écran Visiteur
1. Appliquer la charte graphique **administration fédérale américaine** (bleu marine, ardoise, doré, sceau) sur **Orion OS** et **Orion Tablet**.
2. Préparer les props PC et moniteur secondaire avec **dalle noire vierge**.
3. Implémenter `/mccapc` (M.C.C.A uniquement, 2 PC max, `object_gizmo`, `ox_target`).
4. Implémenter le moteur **DUI** (`CreateDui` + `AddReplaceTexture`) et le **2ᵉ écran visiteur** depuis `Settings` (projection sélective `?mode=mirror`).

## Phase 4 — Espace Citoyen & Services simplifiés
1. Dépôt/suivi de dossiers (`DOS-YYYY-XXXX`), messages, notifications `lb-phone`.
2. Interface simplifiée pour les autres services gouvernementaux.

## Phase 5 — Espace Entreprise & Subventions
1. Tableau de bord entreprise, conformité, amendes, tickets.
2. Circuit subventions : gestion complète par le M.C.C.A → validation finale de la transaction uniquement par le Gouverneur.

## Phase 6 — **Analyseur financier Orion (`Financial Analyzer`)** & Outils M.C.C.A
1. Implémenter le **Module A (déclarations)** : détection des sauts brutaux, incohérences internes, marges hors secteur, charges gonflées, CA sans employés, dons répétés et score de risque 0–100.
2. Implémenter le **Module B (mouvements suspects sous enquête)** : verrouillage par `orion_bank_access_grants` (mandat DOJ), détection de fractionnement, allers-retours, écart réel vs déclaré, graphe relationnel et export PDF/preuve figée.
3. Finaliser l'éditeur de rapports PDF, les enquêtes, l'agenda et les notes.

## Phase 7 — Gouvernement & Validation globale
1. Tableau de bord global, budget, publications, validation des transactions de subventions.

## Phase 8 — Recette & Mise en production
1. Tests en mode **100 % autonome** (VPS éteint, zéro ligne dans `server.cfg`).
2. Tests en mode **hybride** (VPS actif).
3. Tests du **DUI sur dalle noire**, du **2ᵉ écran** (non-fuite) et du **verrou mandat** sur l'Analyseur de mouvements bancaires.
