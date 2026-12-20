# Architecture hybride (`orion_irs`) — Avec ou sans site web

## 1. Principe fondamental : Zéro dépendance bloquante & Zéro `server.cfg`

### 1.1 Configuration sans `server.cfg`
- **Aucune ligne à ajouter dans `server.cfg`** (hormis `ensure orion_irs` évidemment).
- Toute la configuration vit dans :
  - `orion_irs/config/config.lua` (partagé/client : thème fédéral US, nom de l'OS, commandes, limite de PC = 2, grades, services simplifiés, etc.)
  - `orion_irs/server/bridge_config.lua` (server-only, jamais envoyé aux clients : `Enabled = false/true`, `ApiUrl`, `HmacSecret`, `SyncIntervalSec`).

### 1.2 Les deux modes de fonctionnement

| Mode | Condition | Source de vérité | Comportement |
|---|---|---|---|
| **Mode Autonome (Offline-First)** | `Enabled = false`, URL vide (pas de domaine), ou VPS injoignable | **MySQL local FiveM (`oxmysql`)** | Tout fonctionne en jeu (impôts, dossiers, subventions, PC Orion OS, Orion Tablet, analyseur de déclarations, séquestres, logs). La NUI est chargée localement (`ui://orion_irs/web/dist/index.html`). |
| **Mode Hybride (Connecté VPS)** | `Enabled = true` et VPS joignable | **MariaDB VPS** (synchro bidirectionnelle) | Le site web fonctionne même si le serveur FiveM est éteint. FiveM pousse des instantanés toutes les 5 min et consomme la file d'actions (`GET /fivem/actions`) toutes les 30 s. |

> **Bascule automatique (Failover)** : Si le VPS tombe pendant que le serveur FiveM tourne, `orion_irs` ne bloque aucun joueur. Les actions monétaires et les consultations critiques basculent en mode dégradé / file d'attente locale (`orion_sync_queue`) et sont rejouées automatiquement dès que le VPS revient.
