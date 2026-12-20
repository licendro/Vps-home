# Refonte `jdev_irs` → `orion_irs` (Plateforme Gouvernementale & Orion OS) — v3

> **Statut** : Plan d'architecture et d'implémentation détaillé (aucun code de production écrit à ce stade).
> **Point de départ** : `jdev_irs` v1.6.0 (FiveM, serveur `jdev-studio`) + `backend/` (Node.js + MariaDB + LibreOffice).

---

## 1. Décisions validées

| Sujet | Décision retenue |
|---|---|
| **Nom de la ressource** | Renommée en **`orion_irs`** (avec mise à jour de `guard.lua`). |
| **Direction artistique (Design)** | **Style administration fédérale américaine** (inspiré IRS / U.S. Department of the Treasury) : bleu marine profond, gris ardoise, blanc net, accents dorés discrets, sceau institutionnel. |
| **Nom de domaine** | **Aucun domaine pour l'instant** : configuration flexible par IP/port (ou URL vide dans `config.lua` si mode 100 % autonome). |
| **Rien dans `server.cfg`** | **Zéro convar / `set` / `setr` obligatoire** dans `server.cfg`. Tout se configure dans `orion_irs/config/config.lua` (et `server/bridge_config.lua` non partagé côté client). |
| **Mode autonome (avec ou sans site web)** | Le script FiveM **`orion_irs` fonctionne à 100 % même si le site web/VPS est éteint ou non configuré** (`Config.WebBridge.Enabled = false` ou VPS injoignable). |
| **Comptes citoyens** | **1 compte par personnage** (lié à l'`identifier` ESX), créé **automatiquement en jeu** dès la connexion/interaction, **sans code à saisir manuellement** (animation d'auto-saisie / auto-authentification NUI). |
| **Accès site web (M.C.C.A)** | **Accès complet** (équivalent au PC **Orion OS**, hors actions physiques de séquestre qui restent réservées au jeu). |
| **Seuil des subventions** | Le **M.C.C.A gère l'intégralité du dossier** (instruction, montant, justificatifs). Le **Gouvernement / Gouverneur valide uniquement la transaction** finale avant versement. |
| **Autres services gouvernementaux** | Modules **volontairement simplistes** (dossiers, consultation basique, notes) pour les agents qui n'ont **pas** le rôle M.C.C.A. **Aucun accès au PC Orion OS**. |
| **Pose du PC** | **Commande réservée aux membres M.C.C.A** (`/mccapc`), **2 PC au total** sur tout le serveur (configurable). |
| **Écran du prop PC (DUI)** | **Écran vide noir sur le prop 3D** : l'affichage réel d'**Orion OS** est rendu dynamiquement en **DUI** (Direct UI) plaqué sur la dalle de l'écran. |
| **2ᵉ écran partagé (visiteur)** | **Posable depuis les paramètres du PC Orion OS** : projection sélective en lecture seule (`?mode=mirror`) pour le joueur en face, sans exposer de données sensibles. |
| **Analyseur de chiffres (PC / Web M.C.C.A)** | **Nouveau module haute performance** réservé à **Orion OS** (PC) et au site web M.C.C.A : détection automatique des **déclarations anormales / incohérentes** (toutes les semaines) + **analyse des mouvements bancaires suspects** (uniquement sur **enquête ouverte avec autorisation / mandat**). |
| **Tablette** | Interface mobile/tactile volontairement limitée (**Orion Tablet**, style administration américaine). |

---

## 2. Contenu de ce ZIP (v3)

- `00_README_ET_DECISIONS.md` — Synthèse et décisions validées (v3).
- `01_ARCHITECTURE_HYBRIDE.md` — Double mode (Autonome FiveM vs Hybride VPS), zéro `server.cfg`, synchro et file d'actions.
- `02_COMPTES_ROLES_SERVICES.md` — Auto-création des comptes, animation NUI, rôles, services simplifiés vs M.C.C.A.
- `03_ORION_OS_ET_TABLETTE.md` — Design fédéral américain, prop PC (écran noir + **DUI**), **2ᵉ écran visiteur**, **Orion OS** et **Orion Tablet**.
- `04_ANALYSEUR_FINANCIER_ORION.md` — **Moteur d'analyse des chiffres haute performance** (anomalies de déclarations + mouvements suspects sous enquête autorisée).
- `05_BASE_DE_DONNEES_ET_SECURITE.md` — Schéma SQL (`orion_*`), sécurité HMAC/JWT, cloisonnement des enquêtes et du 2ᵉ écran.
- `06_ROADMAP_ET_ETAPES.md` — Plan d'implémentation détaillé étape par étape (Phases 0 à 8).
