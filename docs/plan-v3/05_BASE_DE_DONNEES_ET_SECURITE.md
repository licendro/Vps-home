# Données & Sécurité

## 1. Tables principales (`orion_*`)

- **Identité & Services** : `orion_accounts`, `orion_services`, `orion_service_grades`
- **Matériel & Affichage en jeu** :
  - `orion_pc_posts` (coordonnées, cap, modèle, poseur des 2 PC max)
  - `orion_pc_secondary_screens` (rattaché au `pc_id` : coordonnées, cap, actif/masqué, contenu projeté courant)
- **Analyseur financier & Alertes** :
  - `orion_risk_scores` (score 0–100 par entreprise et par semaine + détails des règles déclenchées)
  - `orion_financial_anomalies` (liste des déclarations bizarres/incohérentes détectées)
  - `orion_bank_access_grants` (**autorisations/mandats DOJ** ouvrant l'accès aux transactions d'une cible pour une durée définie et un `investigation_id`)
  - `orion_analyzer_snapshots` (preuves chiffrées figées et jointes à une enquête)
- **Synchro & File d'actions** : `orion_sync_queue`, `orion_fivem_actions`, `orion_game_snapshots`
- **Cœur métier** : `orion_companies`, `orion_tax_declarations`, `orion_tax_settings`, `orion_associations`, `orion_warrants`, `orion_seizures`
- **Dossiers & Services** : `orion_case_types`, `orion_cases`, `orion_case_messages`, `orion_case_events`
- **Subventions & Contact** : `orion_subsidy_requests`, `orion_subsidies`, `orion_subsidy_payments`, `orion_tickets`, `orion_appointments`
- **Outils M.C.C.A** : `orion_documents`, `orion_document_versions`, `orion_investigations`, `orion_notes`, `orion_calendar_events`, `orion_tasks`
- **Audit** : `orion_audit_log`

## 2. Sécurité

- **Zéro secret côté client** : `bridge_config.lua` (HMAC/URL) est strictement dans `server_scripts`.
- **Double verrou sur l'Analyseur de mouvements bancaires** :
  - Filtrage par `device` (`pc` ou web M.C.C.A uniquement, bloqué sur `tablet`).
  - Vérification serveur qu'il existe une ligne active et non expirée dans `orion_bank_access_grants` pour l'entreprise/individu ciblé.
- **Cloisonnement du 2ᵉ écran visiteur** : aucune donnée de l'Analyseur financier ni d'une enquête ne peut transiter vers `?mode=mirror`.
- **Signature HMAC** avec anti-rejeu pour tous les appels `/fivem/*`.
