# Plan d'implémentation : refonte jdev_irs → plateforme gouvernementale

> Plan uniquement, aucun code n'est écrit à ce stade.
> Point de départ : `jdev_irs` v1.6.0 (FiveM, serveur jdev-studio) et le backend web de ce repo (`backend/`, Node + MariaDB + LibreOffice, déjà déployé sur le VPS).

---

## 0. Objectifs

1. **Élargir** l'outil du pôle finance (M.C.C.A) à tout le gouvernement.
2. **Quatre espaces** :
   - Mon espace citoyen ;
   - Espace entreprise ;
   - Espace M.C.C.A ;
   - Gouvernement.
3. **Accessible partout** : en jeu (PC posé, tablette) et sur un **site web qui marche même si le serveur FiveM est éteint**.
4. **Le PC est l'outil complet** du pôle finance. La tablette est volontairement limitée.
5. Un outil **propre et utilisable tous les jours** : rédaction, statistiques, enquêtes, notes, agenda.

---

## 1. Architecture cible

```
                 ┌───────────────────────────── VPS ─────────────────────────────┐
 Navigateur ───► │ nginx ─► API Node (backend/)  ─► MariaDB (source de vérité)     │
                 │            │  ├─ SPA unique (web/) : citoyen, entreprise,       │
                 │            │  │   M.C.C.A, gouvernement                          │
                 │            │  ├─ LibreOffice (PDF des rapports et courriers)     │
                 │            │  └─ /fivem/* (HMAC) : synchro + file d'actions     │
                 └────────────┼───────────────────────────────────────────────────┘
                              │  HTTPS + HMAC (dans les deux sens, initiés par FiveM)
                 ┌────────────┴──────────── FiveM (Row-Hosting) ───────────────────┐
 Joueur ───────► │ jdev_irs (Lua) : rôles ESX, argent, séquestres, props PC,         │
                 │   tablette/PC = NUI qui charge la SPA du VPS avec un jeton in-game│
                 └──────────────────────────────────────────────────────────────────┘
```

### 1.1 Qui détient quoi
| Donnée | Source de vérité | Pourquoi |
|---|---|---|
| Dossiers citoyens, enquêtes, notes, rapports, courriers, contrôles, mises en demeure, licences, budget, messagerie, agenda | **VPS** | Doit rester lisible et modifiable hors ligne |
| Déclarations d'impôts, barème, associations, mandats, journal | **VPS** (migré depuis `jdev_irs_*`) | Idem ; le calcul de l'impôt n'existe plus qu'à un seul endroit |
| Argent (comptes ESX, sociétés, fd_banking), métiers, grades, employés, joueurs en ligne | **FiveM** | Seul le serveur de jeu peut toucher à l'argent |
| Séquestres (argent pris ou rendu) | **FiveM**, avec une copie lisible sur le VPS | Action monétaire |

### 1.2 Synchronisation (toujours initiée par FiveM, donc rien à ouvrir côté Row-Hosting)
- **Push FiveM → VPS** (`POST /fivem/sync`, HMAC déjà en place dans `requireFiveM`) :
  - toutes les 5 min : un instantané avec les métiers et grades, les employés de chaque entreprise, le solde des comptes société, la liste des personnages (identifier, nom, métier) et les transactions bancaires nouvelles depuis le dernier envoi ;
  - en temps réel : les événements comme un impôt payé, un séquestre posé ou levé, ou une amende prélevée.
- **File d'actions VPS → FiveM** (`GET /fivem/actions` toutes les 30 s, puis `POST /fivem/actions/:id/ack`) :
  - ce sont des actions décidées sur le site qui doivent s'exécuter en jeu : verser une subvention validée, prélever une amende payée, notifier un joueur sur lb-phone, geler sur mandat ;
  - chaque action est **idempotente** (identifiant unique, statut `pending/done/failed`, nouvel essai) : rien n'est versé deux fois, même si un serveur redémarre.
- **Hors ligne** : le site lit sa propre base, avec les chiffres du dernier instantané (la date est affichée). Les actions monétaires restent en file et partent au redémarrage du serveur.

### 1.3 Une seule interface
- La SPA du VPS est **la même** dans le navigateur, sur la tablette, sur le PC et dans l'app lb-tablet. On supprime les 4 interfaces HTML actuelles et `_dev/build_pages.py`.
- En jeu : `jdev_irs` demande au VPS un **jeton in-game** (route `/auth/ingame-token`, qui existe déjà dans `gov_tablet`) qui contient `identifier` et `device` (`pc` ou `tablet`). La NUI ouvre `https://<domaine>/app?t=<jeton>`.
- **L'API filtre selon le `device` du jeton**, pas seulement l'interface. Un jeton `pc` n'est délivré que si le serveur FiveM confirme que le joueur est devant un PC (`Posts.Near`, qui existe déjà).
- Si le VPS est injoignable, la NUI affiche « Service indisponible ». L'argent et les séquestres continuent de fonctionner côté FiveM.

### 1.4 Migration
- Script ponctuel : `jdev_irs_*` (MySQL FiveM) → tables du VPS (déclarations, mandats, journal, associations, contrôles, sanctions, licences, courriers, budgets, postes…).
- Ensuite, le Lua de `jdev_irs` ne garde que : les rôles, l'argent, les séquestres, les props PC, l'ouverture de la NUI, la synchro et la hotline lb-phone.
- Le dossier `vps/` (PHP en lecture seule) et `server/web.lua` sont supprimés : le site Node les remplace.
- On garde le nom de la ressource `jdev_irs` (sinon `guard.lua` l'arrête), ou on renomme proprement en mettant à jour le guard.

---

## 2. Comptes, rôles et accès

### 2.1 Comptes
- **Liaison au personnage** : en jeu, la commande `/monespace` génère un code à usage unique valable 10 min. Sur le site, « Activer mon compte » avec ce code crée le compte (identifiant et mot de passe), lié à l'`identifier` ESX. Ça réutilise le mécanisme de « codes d'accès » déjà présent dans le backend.
- Un compte web par personnage. Si un joueur a plusieurs personnages, il change de personnage dans le menu.
- Les rôles sont **recalculés à chaque synchro** à partir du métier et du grade. Un joueur qui perd son métier perd ses droits au plus tard 5 min après (et tout de suite en jeu).
- Les agents gouvernementaux peuvent activer la **double authentification** (TOTP), recommandée pour le M.C.C.A et le Gouverneur.

### 2.2 Rôles (cumulables)
| Rôle | Attribution | Accès |
|---|---|---|
| Citoyen | Tout compte lié | Mon espace citoyen |
| Patron / co-patron | `bossGrades` (comme aujourd'hui) | + Espace entreprise de **son** entreprise |
| Agent d'un service | Métier `gouvernement` + grade listé dans un **service** | + Espace du service (M.C.C.A, etc.) |
| Gouverneur / vice-gouverneur | Comme aujourd'hui | + Gouvernement (validations, budget, global) |
| Juge DOJ | Métier `doj` | Mandats et demandes de mandat |
| Admin | Compte admin du site | Configuration, utilisateurs, journal |

### 2.3 Services gouvernementaux (pour élargir au gouvernement)
- Nouvelle notion de **service** : M.C.C.A / pôle finance, secrétariat, et d'autres plus tard. Chaque service a :
  - ses grades et ses permissions fines (on reprend le modèle `Config.Grades`) ;
  - les **types de dossiers citoyens** qu'il instruit ;
  - ses modèles de documents et sa propre boîte de messages.
- Le M.C.C.A devient le premier service. Ajouter un service se fait par configuration, sans toucher au code.

### 2.4 Ce que chaque support permet
| Fonction | PC (en jeu) | Tablette (en jeu) | Site web |
|---|---|---|---|
| Fiches entreprises et particuliers (lecture) | ✅ | ✅ | ✅ |
| Statistiques entreprise et globales | ✅ complètes | ✅ résumé | ✅ complètes |
| Notes rapides | ✅ | ✅ | ✅ |
| Agenda, échéances, messagerie entreprises | ✅ | ✅ | ✅ |
| Rédaction de rapports et courriers (éditeur + PDF) | ✅ | ❌ | ✅ *(à décider, voir §11)* |
| Dossiers d'enquête | ✅ | 👁 lecture du résumé | ✅ *(à décider)* |
| Contrôles, PV, mises en demeure, amendes, licences | ✅ | ❌ | ✅ *(à décider)* |
| Instruction des dossiers citoyens et des subventions | ✅ | ❌ | ✅ |
| Séquestre (geler, lever) | ✅ | ❌ | ❌ (en jeu uniquement) |
| Budget, barème, validations du Gouverneur | ✅ | ❌ | ✅ |
| Journal / audit | ✅ | ❌ | ✅ (responsables) |

---

## 3. Mon espace citoyen (nouveau)

1. **Déposer un dossier** :
   - types configurables : création de micro-entreprise, création d'entreprise, reprise d'entreprise, demande d'aide sociale ou financière, déclaration de loterie ou de jeu d'argent (art. 434), demande de licence de compétition (art. 435), création d'association, contestation d'une amende, demande de document officiel, autre ;
   - chaque type définit : un formulaire (champs texte, montants, dates, choix), les **liens à fournir** (Google Docs ou Drive, https uniquement, avec une liste blanche de domaines), une checklist des pièces attendues et le service destinataire ;
   - un brouillon est sauvegardé automatiquement, puis le citoyen envoie le dossier.
2. **Suivi des dossiers** :
   - numéro (`DOS-2026-0042`) et statut : *Déposé → En instruction → Pièces manquantes → Accepté / Refusé → Clos* ;
   - chronologie et **fil de messages** avec l'agent instructeur ;
   - en cas de « pièces manquantes », le citoyen complète le même dossier ;
   - notification lb-phone en jeu à chaque changement, ou au moment de la connexion si le joueur était déconnecté.
3. **Mes documents** : décisions et courriers officiels reçus, téléchargeables en PDF.
4. **Mes amendes** (particulier) et leur statut.
5. **Infos publiques** : annonces du gouvernement, textes de loi consultables (référence légale déjà présente), annuaire des services.
6. **Automatisations à l'acceptation** :
   - une création ou une reprise acceptée crée ou met à jour la fiche du **registre M.C.C.A** (statut juridique, dirigeant) ;
   - une licence acceptée crée la licence ;
   - une association acceptée crée l'association.

---

## 4. Espace entreprise (existant enrichi)

Ce qui existe déjà est conservé : déclaration et paiement des impôts, déclarations en retard, lien vers la comptabilité, règles en vigueur, documents reçus (lus / non lus).

Ajouts :
1. **Demandes de subvention** :
   - formulaire : montant, motif, usage prévu, durée (versement unique ou hebdomadaire sur N semaines), liens vers les justificatifs ;
   - instruction par le M.C.C.A (avis et montant proposé), puis **validation du Gouverneur au-delà d'un seuil** configurable ;
   - si la demande est acceptée, une action « verser » part dans la file FiveM (§1.2) ; on peut suivre chaque versement ;
   - le système de subventions existant (`Subsidy`) devient le moteur de versement.
2. **Contacter le M.C.C.A** (facultatif pour l'entreprise) :
   - tickets par sujet (question fiscale, contestation, rendez-vous, signalement), avec un fil de messages et des pièces en lien ;
   - **demande de rendez-vous** sur des créneaux publiés par les agents ;
   - la hotline lb-phone `999-9999` reste disponible en jeu.
3. **Tableau de bord de l'entreprise** :
   - ses chiffres (CA, charges, bénéfice, marge, impôt payé, taux effectif) sur 12 semaines ;
   - son **indice de conformité** avec le détail des points perdus (déjà calculé par `Score()`).
4. **À régler** : amendes, mises en demeure en cours, majorations, avec un paiement en jeu (action FiveM) ou par le patron en ligne (mis en file).
5. **Registre** : la fiche de l'entreprise telle que le M.C.C.A la voit (statut, avocat désigné, licences, contrats). Le patron peut proposer des corrections, qui sont validées par un agent.

---

## 5. Espace M.C.C.A (existant réorganisé + nouveaux outils)

Ce qui existe déjà est conservé et réorganisé dans une navigation claire :
- particuliers, entreprises, mandats et demandes ;
- séquestre ;
- fiscalité (barème, semaines, redressements) ;
- comptabilités, associations, subventions, trésorerie et mouvements ;
- contrôles (financier et hygiène), mises en demeure, amendes, licences, courriers, budget ;
- annonces lb-phone et journal.

### 5.1 Accueil « ma journée »
- Échéances du jour et de la semaine : mises en demeure qui arrivent à terme, amendes en retard, licences qui expirent, impôts non déclarés.
- Dossiers citoyens et tickets assignés à l'agent, nombre de dossiers en attente.
- Alertes automatiques (§5.3) et derniers événements.

### 5.2 Rédaction (éditeur + modèles + PDF)
- Éditeur de texte riche (titres, tableaux, listes, gras) avec des **modèles** :
  - rapport de contrôle comptable, fiscal, des contrats ou d'hygiène ;
  - procès-verbal, rapport d'enquête, note de synthèse, compte rendu de réunion ;
  - avis sur un dossier citoyen, décision de subvention ;
  - mise en demeure, avertissement, notification d'amende, rappel d'impôt, suspension ou retrait de licence, courrier libre ;
  - rapport hebdomadaire du pôle finance.
- **Variables remplies automatiquement** : en-tête du gouvernement, entreprise, dirigeant, chiffres de la semaine, articles de loi, numéro, date, agent.
- Cycle de vie : *Brouillon → Relecture (un 2ᵉ agent) → Signé*. La signature numérique enregistre le nom, le grade et l'horodatage, puis le document est verrouillé. Les versions sont conservées.
- Le **PDF est généré par LibreOffice**, déjà présent dans le backend, puis envoyé à l'entreprise ou au citoyen, ou joint à un dossier d'enquête.
- Les modèles sont modifiables par les responsables sans toucher au code.

### 5.3 Statistiques
**Par entreprise** (sur 4, 12 et 26 semaines, en courbes et en tableaux) :
- CA, charges, charges non déductibles, bénéfice avant don, dons, bénéfice imposable ;
- **marge = bénéfice ÷ CA**, **charges ÷ CA**, part non déductible, impôt et **taux effectif** ;
- évolution d'une semaine sur l'autre, moyenne et écart-type ;
- employés (instantané FiveM), **CA par employé**, solde du compte société ;
- ponctualité : déclarations et paiements à l'heure ou en retard, majorations, amendes ;
- **comparaison avec son secteur** (médiane et quartiles) et rang dans le secteur ;
- indice de conformité dans le temps.

**Globales** :
- recettes fiscales par semaine, CA total de l'économie, bénéfice total ;
- répartition par **secteur** et par statut juridique ;
- classements (CA, marge, impôt, conformité) ;
- taux de déclaration et de paiement à l'heure, montant des impayés et des amendes en cours ;
- subventions versées comparées aux impôts encaissés, solde de la trésorerie, budget prévu et réalisé.

**Alertes automatiques** : celles de `Anomalies()` déjà en place, plus :
- une marge très éloignée de la médiane du secteur ;
- des charges supérieures à X % du CA plusieurs semaines de suite ;
- une forte hausse du CA sans hausse des employés ;
- un statut juridique incohérent ;
- des dons répétés à la même association.

**Export CSV** de chaque tableau.

À ajouter au registre pour que ça marche : un **secteur d'activité** par entreprise (restauration, garage, immobilier, etc.).

### 5.4 Dossiers d'enquête
- Ouverture d'un dossier sur une entreprise ou une personne, ou les deux, avec un niveau de confidentialité (service entier, ou seulement les enquêteurs désignés et les responsables).
- Contenu :
  - agent référent et co-enquêteurs ;
  - statut : *Ouvert → En cours → Transmis DOJ / Redressement / Classé* ;
  - **chronologie** des faits, pièces en lien, **personnes et entreprises liées** ;
  - liens vers les mandats, les contrôles, les déclarations et les transactions consultées ;
  - notes d'enquête et tâches (« demander la compta », « convoquer le dirigeant »).
- Actions possibles depuis le dossier : demander un mandat au DOJ, lancer un contrôle, rédiger le rapport d'enquête (§5.2), proposer un redressement.
- Chaque consultation et chaque modification est enregistrée dans le journal.

### 5.5 Notes
- Notes rapides sur une fiche (entreprise, personne, dossier), visibles par l'agent seul ou par tout le service.
- Notes épinglées en haut de la fiche, mentions `@agent` (notifiées), recherche dans toutes les notes.

### 5.6 Instruction
- **File des dossiers citoyens** et **file des demandes de subvention** :
  - filtres, assignation à soi ou à un collègue, priorité ;
  - délai cible avec un indicateur de retard ;
  - réponses types ;
  - décision motivée qui génère automatiquement le courrier.
- **Boîte des tickets entreprises**, avec le même fonctionnement.

### 5.7 Agenda et tâches du service
- Contrôles programmés, rendez-vous avec les entreprises, échéances générées automatiquement, réunions.
- Liste des tâches internes du service, avec des tâches assignées.

---

## 6. Gouvernement (élargi)

- **Tableau de bord global** : les mêmes statistiques que le §5.3, plus le budget et la trésorerie.
- **Validations** :
  - barème et jour de déclaration (déjà en place) ;
  - subventions au-delà du seuil ;
  - décisions sensibles configurables (fermeture administrative, retrait de licence).
- **Budget** bimensuel (module existant), avec le suivi du prévu comparé au réalisé.
- **Publications** :
  - décrets et règles en vigueur (le PDF actuel devient une page versionnée) ;
  - annonces publiques visibles dans l'espace citoyen, avec un envoi lb-phone en option.
- **Gestion des services** (§2.3) : les grades et les permissions de chaque service.

---

## 7. PC posable et tablette (en jeu)

### 7.1 Prop PC
- Un **membre du M.C.C.A** place un PC avec la commande `/mccapc`, ou en utilisant un objet `pc_mcca` (ox_inventory, si tu préfères) :
  - **mode placement** : on voit un prop fantôme, on le tourne et on le monte ou descend, puis on valide ou on annule. On réutilise la logique de `object_gizmo`, qui est déjà sur le serveur ;
  - prop réseau persistant, enregistré en base (coordonnées, cap, modèle, poseur), et réaffiché à chaque redémarrage.
- **2 PC au maximum** (configurable). Si on essaie d'en poser un 3ᵉ, un message l'explique.
- Ramassage par le poseur ou par un responsable, et un admin peut toujours forcer.
- Interaction avec **ox_target** (« Utiliser le poste M.C.C.A »), et une animation de travail au clavier.
- Le serveur vérifie la distance, comme aujourd'hui. Le jeton `pc` expire si le joueur s'éloigne (vérification toutes les 10 s, puis fermeture).

### 7.2 Tablette
- `/irstablette` ou F7, comme aujourd'hui, ainsi que les apps lb-tablet (M.C.C.A, Espace entreprise, **Mon espace citoyen**).
- Jeton `tablet` : les fonctions sont limitées selon le tableau du §2.4. Une fonction réservée au PC affiche « Disponible sur un poste M.C.C.A ».

---

## 8. Données : nouvelles tables (VPS, MariaDB)

| Table | Contenu |
|---|---|
| `accounts`, `account_characters`, `link_codes` | Comptes web, liaison aux personnages, codes `/monespace` |
| `services`, `service_grades` | Services gouvernementaux et permissions |
| `game_jobs`, `game_employees`, `game_characters`, `game_balances`, `game_transactions` | Instantanés synchronisés depuis FiveM (avec la date de synchro) |
| `companies` (registre, + `sector`) | Repris de M.C.C.A |
| `tax_declarations`, `tax_settings`, `associations`, `warrants`, `seizures_view` | Repris de `jdev_irs_*` |
| `case_types`, `cases`, `case_events`, `case_messages` | Dossiers citoyens configurables |
| `subsidy_requests`, `subsidies`, `subsidy_payments` | Demandes, instruction, versements |
| `tickets`, `ticket_messages`, `appointments`, `slots` | Contact M.C.C.A et rendez-vous |
| `documents`, `document_versions`, `document_templates` | Rédaction et PDF (étend le module `documents` existant) |
| `investigations`, `investigation_members`, `investigation_items`, `investigation_tasks` | Dossiers d'enquête |
| `notes` | Notes rattachées à n'importe quelle fiche |
| `calendar_events`, `tasks` | Agenda et tâches |
| `controls`, `notices`, `sanctions`, `licences`, `letters`, `budgets` | Repris de M.C.C.A |
| `fivem_actions` | File d'actions vers le jeu (idempotente) |
| `pc_posts` | PC posés (gérés par FiveM, consultables sur le VPS) |
| `audit_log` | Journal unique (repris de `jdev_irs_logs`) |

---

## 9. Sécurité

- JWT courts (8 h sur le web, 1 h en jeu), révocation via `token_version`, déjà en place.
- HMAC avec protection contre le rejeu pour tout ce qui vient de FiveM, déjà en place. Le VPS n'accepte **aucune** action monétaire venant du navigateur directement : tout passe par `fivem_actions`, puis le Lua revérifie le rôle et les montants.
- Les permissions sont vérifiées côté API pour chaque route, avec le rôle, le service et le `device`. Ce que le jeu affiche n'est jamais une garantie.
- Le contenu saisi par les utilisateurs est **échappé** (contre les XSS), et l'éditeur passe par une liste blanche de balises.
- Liens externes en https uniquement, avec une liste blanche de domaines configurable.
- Dossiers d'enquête confidentiels : contrôle d'accès par membre, et journalisation de chaque lecture.
- Limitation du débit (rate-limit) déjà en place, fail2ban et HTTPS (`deploy/install.sh`), sauvegarde quotidienne de MariaDB (à ajouter).

---

## 10. Phases

| # | Phase | Contenu | Résultat vérifiable |
|---|---|---|---|
| 0 | Préparation | Sauvegarde de `jdev_irs` et de la base FiveM, environnement de test, réponses aux décisions du §11 | Sauvegardes OK, choix validés |
| 1 | Socle hub | Schéma de la base, comptes et liaison `/monespace`, rôles et services, synchro FiveM ↔ VPS, file d'actions, migration `jdev_irs_*` | Les données actuelles sont visibles sur le VPS, la synchro tourne, un versement test passe par la file |
| 2 | Interface unique | Base de la SPA (design, navigation par espace, modes `device`), portage du M.C.C.A existant et de l'espace entreprise existant | Tout ce qui existe aujourd'hui marche sur le site et en jeu |
| 3 | PC et tablette | Prop posable (2 max), placement, ox_target, jeton `pc`, restrictions de la tablette ; suppression des anciennes pages NUI et de `vps/` | PC posé, ouvert, fonctions limitées sur la tablette |
| 4 | Espace citoyen | Types de dossiers, dépôt, suivi, messages, notifications, files d'instruction, automatisations à l'acceptation | Une création de micro-entreprise va du dépôt jusqu'à la fiche du registre |
| 5 | Espace entreprise + | Subventions (demande → instruction → validation → versement), tickets, rendez-vous, tableau de bord, à régler | Une subvention demandée en ligne est versée en jeu |
| 6 | Outils M.C.C.A | Rédaction et PDF, statistiques et alertes, enquêtes, notes, agenda et tâches, accueil « ma journée » | Un rapport de contrôle signé et envoyé en PDF ; des statistiques par secteur |
| 7 | Gouvernement | Tableau de bord global, validations étendues, publications, gestion des services | Le Gouverneur valide une subvention au-delà du seuil |
| 8 | Recette et mise en production | Tests en jeu à plusieurs comptes, tests sans le serveur FiveM, test de charge léger, documentation pour les agents, mise en production | Checklist de recette validée |

Ordre conseillé : 1 → 2 → 3, puis 4, 5 et 6 dans l'ordre que tu préfères, puis 7 et 8. Chaque phase est livrable et testable à part.

---

## 11. Décisions à prendre avant de commencer

1. **Site web pour les agents M.C.C.A** : accès complet comme sur le PC (sauf le séquestre), ou limité comme la tablette ? Recommandé : complet, sinon le site hors ligne perd son intérêt pour le service.
2. **2 PC au maximum** : au total pour tout le pôle finance, ou 2 par membre ? Le plan suppose 2 au total.
3. **Pose du PC** : par commande ou par objet d'inventaire (ox_inventory) ?
4. **Autres services du gouvernement** à créer dès le départ, en plus du M.C.C.A (secrétariat, autres ministères) ? Avec quels grades ?
5. **Seuil des subventions** au-delà duquel le Gouverneur doit valider.
6. **Comptes citoyens** : un compte par personnage (recommandé), ou un compte par joueur avec un changement de personnage ?
7. **Nom et domaine** du site, et nom de la plateforme (ex. « Portail du Gouvernement de San Andreas »).
8. **Nom de la ressource** : garder `jdev_irs` ou renommer (ex. `jdev_gouv`) en mettant à jour `guard.lua` ?
