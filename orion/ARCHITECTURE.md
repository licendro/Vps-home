# Orion IRS — Architecture et contrat de développement

> Ce document est le **contrat** entre les domaines. Le plan fonctionnel validé est la v3
> (`orion_irs_plan_implementation-v3`). En cas de doute : ce document > le plan > ton intuition.

## 1. Vue d'ensemble

```
orion/
  core/                 Cœur métier en JavaScript, IDENTIQUE côté FiveM et côté VPS
    index.js            createCore() : rpc, rôles, audit, notifications, actions, tâches, synchro
    lib/                store (SQL + réplication), roles, validate, util, actions, sync, snapshot-game
    db/schema.js        table() + tables du socle ; db/schema/<domaine>.js = tables d'un domaine
    modules/<domaine>/  logique métier d'un domaine (export default async function register(core))
  adapters/fivem/       entrée serveur FiveM (bundle -> fivem/orion_irs/server/core.js), oxmysql, pont Lua
  adapters/node/        adaptateur mysql2 (VPS + tests)
  web/src/              interface unique (Preact + htm), bundle -> fivem/orion_irs/web/dist
    ui/                 kit (composants, hooks, graphiques, icônes, thème fédéral)
    shells/             Orion OS (PC), Orion Tablet, site web, auto-authentification, DUI
    apps/<domaine>/     applications d'un domaine (registerApp)
  fivem/orion_irs/      ressource FiveM (Lua client/serveur, config, dist générés)
  tests/                tests Node (MariaDB locale) : npm test
  scripts/              build.mjs (npm run build), check-lua.mjs (npm run check:lua)
backend/                API Node du VPS (Express) : monte le cœur Orion sous /api/orion
deploy/                 docker-compose, nginx, install.sh
```

**Un seul code métier** (le cœur JS) tourne :
- dans FiveM (ressource `orion_irs`, `server/core.js`), sur la base MySQL du serveur (oxmysql) ;
- sur le VPS (backend Node), sur MariaDB.

Les deux bases ont **le même schéma** et se **répliquent** (journal `orion_changes`, le plus récent gagne).
Mode **autonome** (pont désactivé ou VPS injoignable) : tout marche en jeu. Mode **hybride** : le site marche même
si FiveM est éteint ; les actions « en jeu » (argent, SMS) attendent dans `orion_fivem_actions`.

## 2. Règles communes (OBLIGATOIRES)

1. **Textes en français**, ton administratif sobre. Montants en **$ entiers**. Dates : timestamps **ms** (`core.now()`),
   semaines fiscales au format `AAAA-MM-JJ` (lundi, `weekOf()` de `core/lib/util.js`).
2. **Ne jamais faire confiance au client** : toute entrée passe par `core/lib/validate.js` (`str`, `int`, `money`, `url`, `richText`...).
   Le rôle (`ctx.role`) et l'appareil (`ctx.device`) viennent du serveur.
3. **Toute écriture** passe par `core.store.insert / update / remove / upsertBy` (sinon pas de réplication).
   Lectures : `store.get / find / findOne / query / one / scalar` (+ `store.decode(table, row)` après un SELECT brut).
   SQL brut : **toujours paramétré** (`?`), jamais de concaténation de valeurs ; ajouter `deleted = 0`.
4. **Argent** : jamais modifié directement par le cœur. Toujours `core.actions.enqueue(...)` (exécuté par FiveM, idempotent).
5. **Actions sensibles journalisées** : `await core.audit(ctx, 'action_code', { target, details, refType, refId })`.
6. **Propriété des fichiers** : chaque domaine ne modifie QUE ses fichiers (liste §9). Besoin d'un changement ailleurs
   (socle, autre domaine) : l'écrire dans le rapport final, ne pas modifier le fichier.
7. **Tests** : chaque domaine ajoute `tests/<domaine>.test.js` (voir `tests/helpers.js`, `tests/base.test.js`) ;
   `npm test`, `npm run build` et `npm run check:lua` doivent passer.
8. Pas de dépendance npm supplémentaire dans le cœur (il tourne dans FiveM). Modules Node intégrés autorisés (`node:crypto`).
9. Aucune donnée de l'analyseur, d'enquête ou de note interne ne doit sortir vers un citoyen, un patron ou le 2ᵉ écran.

## 3. Le cœur (`core`)

```js
export default async function register(core) {
  const { store } = core;
  core.rpc('cases.mine', { need: 'any', devices: ['pc', 'tablet', 'web'] }, async (ctx, p) => { ... return data; });
}
```

| API | Rôle |
|---|---|
| `core.rpc(name, { need, devices }, handler)` | Déclare une méthode. `name` = `domaine.action`. `handler(ctx, params)` renvoie des données JSON. `core.fail('message')` = refus lisible. |
| `ctx` | `{ identifier, device: 'pc'\|'tablet'\|'web'\|'system', role, src?, postId? }` |
| `ctx.role` | `{ identifier, name, job, grade, gradeName, gradeLabel, boss: {job,label}\|null, service: {id,label,mcca,perms}\|null, mcca, governor, judge, admin, perms }` |
| `need` | `'any'`, `'boss'`, `'gov'`, `'mcca'`, `'mcca.<perm>'`, `'service.<perm>'`, `'governor'`, `'judge'`, `'admin'`, `'staff'`, ou tableau (l'un suffit) |
| `devices` | Défaut : partout. `PC_WEB = ['pc','web']` pour les fonctions « PC Orion OS + site M.C.C.A ». Séquestre : `['pc']`. |
| `core.audit(ctx, action, {...})` | Journal d'audit (table `orion_audit_log`). |
| `core.notify(identifier, title, body, { link, sms })` | Cloche + SMS lb-phone optionnel. `link` = `'app:<appId>?k=v'` (ouvre l'app). |
| `core.actions.enqueue(kind, payload, { dedupe, refType, refId })` | Action en jeu (voir §5). `onDone(kind, fn(action, result))`, `onFailed(kind, fn)`. |
| `core.on(event, fn)` / `core.emit(event, payload)` | Événements entre domaines (voir §6). |
| `core.every(name, ms, fn, where)` | Tâche périodique ; `where` = `'fivem'` pour tout ce qui touche l'argent / le jeu, `'both'` sinon. |
| `core.cfg('Tax.rate', défaut)` | Lecture de la config Lua (`Config.*`). Côté VPS : copie synchronisée. |
| `core.game` | Données du jeu (voir `core/lib/snapshot-game.js`) : `getCharacter`, `searchCharacters`, `listJobs`, `listEmployees`, `bankTx`, `isOnline`. |
| `core.jobs()` | `Map(name -> { name, label, grades, society_balance, employees })` (cache 1 min). |
| `core.roleOf(identifier)` | Rôle d'un autre personnage (ex. vérifier un patron). |
| `core.store.nextNumber('DOS')` | Numéro lisible `DOS-2026-0042` (jamais de doublon FiveM/VPS). |
| `core.mirror.register(kind, resolver)` | Contenu projetable sur le 2ᵉ écran (§7). |
| `core.pdf` | `{ render(html, { title }) => Buffer }` sur le VPS ; `null` en jeu (proposer alors l'aperçu HTML imprimable). |
| `core.origin` | `'fivem'` ou `'vps'`. |

**Tables** : `table('orion_xxx', colonnes, { json: [...], bool: [...], indexes: [...] })` dans `core/db/schema/<domaine>.js`.
Colonnes standard ajoutées automatiquement : `id, created_at, updated_at, deleted, origin`. Préfixe `orion_` obligatoire.
Les clés uniques métier (`UNIQUE KEY`) doivent rester rares (conflits de réplication) : préférer un contrôle applicatif.

## 4. Appareils et accès (matrice du plan v3)

| Rôle | PC Orion OS (`pc`) | Tablette (`tablet`) | Site (`web`) |
|---|---|---|---|
| Citoyen | ❌ (voit le 2ᵉ écran) | Mon espace citoyen | Mon espace citoyen |
| Patron | ❌ | Espace entreprise | Espace entreprise |
| Autre service gouv. | ❌ aucun accès PC | Dossiers simples de son service | idem |
| Agent M.C.C.A | ✅ complet + analyseur + 2ᵉ écran | Version limitée | ✅ complet (hors séquestre) |
| Gouverneur | ✅ + validations | Résumé + validations | ✅ complet + validations |
| Juge DOJ | ❌ | Mandats, autorisations d'accès bancaire | Mandats |

Tablette M.C.C.A — autorisé : notes de terrain, agenda du jour, recherche entreprise (lecture), messages récents,
dossiers simples, mon espace. **Bloqué** (devices sans `'tablet'`) : analyseur, rédaction PDF, enquêtes complètes,
contrôles/PV/amendes, séquestre, budget/barème, 2ᵉ écran.
Le PC n'est ouvrable que par le M.C.C.A et le gouverneur (vérifié côté Lua + serveur).

## 5. Actions en jeu (`orion_fivem_actions`) — exécutées par `server/game.lua`

Toutes idempotentes : le Lua enregistre `action.id` exécuté (table `orion_action_receipts`) et renvoie le résultat
précédent si l'action est rejouée. Retour : `{ ok = true, result = {...} }` ou `{ ok = false, error = '...', retry = bool }`.

| kind | payload | result |
|---|---|---|
| `money.debit` | `{ targetType: 'person'\|'business', targetId, amount, reason, allowPartial? }` | `{ taken }` |
| `money.credit` | `{ targetType, targetId, amount, reason }` | `{ given }` |
| `money.transfer` | `{ from: {type,id}, to: {type,id}, amount, reason }` | `{ amount }` |
| `seizure.collect` | `{ seizureId, targetType, targetId, label }` | `{ funds: [{ source, ref, label, amount }] }` |
| `seizure.release` | `{ seizureId, targetType, targetId, funds: [...] }` | `{ returned }` |
| `notify` | `{ identifier, title, text }` | — (notification en jeu / SMS lb-phone si en ligne) |
| `phone.broadcast` | `{ numbers: [...], message, from? }` | `{ sent }` |

`targetId` : identifier ESX (person) ou nom du métier (business ; compte société). La trésorerie de l'État =
business `Config.Tax.treasury`.

## 6. Événements entre domaines (`core.on` / `core.emit`)

| Événement | Émis par | Payload |
|---|---|---|
| `ready` | socle | `{}` |
| `migrate.jdev` | socle (FiveM, une fois) | `{ tables }` — chaque domaine reprend SES anciennes tables `jdev_irs_*` |
| `tax.declared` / `tax.paid` | fiscal | `{ declaration }` |
| `subsidy.approved` | citoyen (validation du gouverneur) | `{ request }` (ligne `orion_subsidy_requests`) |
| `subsidy.created` | fiscal (moteur de versement) | `{ requestId, subsidyId }` |
| `subsidy.paid` | fiscal | `{ requestId, subsidyId, amount, week }` |
| `warrant.created` / `warrant.revoked` | justice | `{ warrant }` |
| `seizure.changed` | justice | `{ seizure }` |
| `case.decided` | citoyen | `{ case }` (création/reprise d'entreprise acceptée -> le registre met à jour `orion_companies`) |
| `company.updated` | justice | `{ company }` |
| `audit` | socle | `{ ctx, action, ... }` |

## 7. 2ᵉ écran visiteur (DUI) et écran du PC

- `core.mirror.register(kind, async (refId, ctx) => data)` : `data` = objet **public** (aucune donnée interne).
- Kinds autorisés (liste blanche) : `tax_summary` (fiscal), `company_public` (justice), `subsidy_notice` (citoyen),
  `sanction`, `notice`, `document` (mcca, documents **signés** seulement).
- Côté interface : `import { ProjectButton } from '../devices/project.js'` puis `<${ProjectButton} kind="sanction" refId=${id} />`.
- Rendu : `web/src/shells/mirror.js` (`?mode=mirror`) reçoit `{ type: 'mirror', kind, data }` par `SendDuiMessage`.

## 8. Interface (`web/src`)

- `registerApp({ id, title, icon, group, need, devices, component, order, size })` dans `apps/<domaine>/index.js`.
- Groupes : `citizen`, `business`, `service`, `mcca`, `justice`, `gov`, `system`.
- Composant : `({ params, open, close, session }) => html\`...\``. `session.role`, `session.device`, `session.openApp(id, params)`.
- **Tout** vient de `ui/kit.js` : `html`, hooks, `rpc`, `useRpc`, `useAction`, `useForm`, `Page`, `Card`, `Table`, `Tabs`,
  `Modal`, `confirmDialog`, `Field/Input/Select/Textarea/Check`, `Badge/StatusBadge`, `Stat`, `KV`, `Empty/Loading/Async`,
  `ExtLink`, graphiques (`LineChart`, `BarChart`, `Donut`, `Sparkline`, `Gauge`), formats (`fmtMoney`, `fmtPct`, `fmtDate`...).
- Pas de couleur en dur : variables de `ui/theme.css`. Style « administration fédérale » (marine, ardoise, or).
- Une app doit rester utilisable dans une fenêtre de 900 x 600 (Orion OS), sur tablette et sur mobile (site).

## 9. Domaines et propriétaires

| Domaine | Fichiers possédés | Contenu |
|---|---|---|
| **socle** (coordinateur) | `core/index.js`, `core/lib/*`, `core/db/schema.js`, `core/modules/base`, `adapters/*`, `web/src/{main.js,api.js,registry.js}`, `web/src/ui/*`, `web/src/shells/{os,tablet,web,login,common}.js`, `web/src/apps/base`, `fivem/orion_irs/{fxmanifest.lua,config/config.lua,server/{guard,config_export,bridge_config}.lua}`, `scripts/*`, `tests/helpers.js`, `tests/base.test.js` | |
| **devices** (jeu) | `core/modules/devices`, `core/db/schema/devices.js`, `web/src/apps/devices/*`, `web/src/shells/mirror.js`, `fivem/orion_irs/{client/*, server/game.lua, server/devices.lua, config/devices.lua, web/img/*}`, `tests/devices.test.js` | Lua ESX, argent, actions, PC posables (`/mccapc`, 2 max), DUI, 2ᵉ écran, tablette, apps lb-tablet, lb-phone |
| **justice** | `core/modules/justice`, `core/db/schema/justice.js`, `web/src/apps/justice/*`, `config/justice.lua`, `tests/justice.test.js` | Registre des entreprises (+ fiches particuliers), mandats et demandes, séquestres, annonces lb-phone, reprise jdev_irs de ces tables |
| **fiscal** | `core/modules/fiscal`, `core/db/schema/fiscal.js`, `web/src/apps/fiscal/*`, `config/fiscal.lua`, `tests/fiscal.test.js` | Impôts (déclaration, paiement, majorations, défauts, redressements), barème + validation gouverneur, associations, trésorerie & mouvements, moteur de versement des subventions, règles en vigueur, documents envoyés aux entreprises |
| **citizen** | `core/modules/citizen`, `core/db/schema/citizen.js`, `web/src/apps/citizen/*`, `config/citizen.lua`, `tests/citizen.test.js` | Mon espace citoyen (dossiers), services simplifiés, demandes de subvention (circuit M.C.C.A -> gouverneur), tickets & RDV entreprise <-> M.C.C.A, gouvernement (validations, publications) |
| **analyzer** | `core/modules/analyzer`, `core/db/schema/analyzer.js`, `web/src/apps/analyzer/*`, `config/analyzer.lua`, `tests/analyzer.test.js` | Financial Analyzer (module A déclarations, module B mouvements bancaires sous autorisation), statistiques entreprise/globales, score de risque & indice de conformité, tableaux de bord entreprise et gouvernement, autorisations d'accès bancaire (juges) |
| **mcca** | `core/modules/mcca`, `core/db/schema/mcca.js`, `web/src/apps/mcca/*`, `config/mcca.lua`, `tests/mcca.test.js` | Accueil « ma journée », rédaction (modèles, éditeur, versions, signature, PDF), enquêtes, notes, agenda & tâches, contrôles/PV/hygiène, mises en demeure, amendes, licences, courriers, budget, référence légale |
| **vps** | `backend/**`, `deploy/**`, `tests/vps.test.js` | Montage du cœur dans l'API Node, connexion au site, `/api/orion/rpc`, `/api/orion/fivem/sync` (HMAC), PDF LibreOffice, service de l'interface, déploiement |

## 10. Données de l'ancienne ressource

Sources de `jdev_irs` v1.6.0 (lecture seule, pour porter la logique) :
`/tmp/claude-0/s/222384366239/scratchpad/irs/` (server/db.lua, server/main.lua, server/mcca.lua, config*.lua, web/js/*.js).
Tables `jdev_irs_*` dans la même base MySQL que FiveM : reprises une fois via l'événement `migrate.jdev`.

## 11. Contrats entre domaines (noms FIGÉS — un domaine peut lire les tables d'un autre en SQL, jamais y écrire)

Tâches périodiques qui modifient des données (majorations, échéances, scores, balayages) : `where = 'fivem'`
(une seule autorité, pas de conflit de réplication). Lecture / affichage : partout.

**fiscal** — `orion_tax_declarations` : `job, job_label, week (AAAA-MM-JJ), revenue, charges, nondeductible, deductible,
before_donation, donation, donation_kept, assoc_id, taxable, tax, mode, rate (DOUBLE), surcharge, surcharge_frozen (bool),
missing (bool), procedure_flag (bool), status ('declared'|'paying'|'paid'|'reset'), declared_by, declared_name,
declared_at (ms), paid_at (ms|null), sheet_url`.
`orion_subsidies` (moteur de versement) : `request_id, job, job_label, amount (par versement), weeks, paid_weeks, status ('active'|'done'|'stopped'), next_week`.
Fonction exposée : `core.bizdocs.send({ job, kind, title, body, url, refType, refId }, ctx)` -> document reçu dans l'Espace entreprise
(kinds : `reminder`, `formal_notice`, `notice`, `letter`, `warrant`, `decision`, `other`). Utilisée par justice et mcca (`if (core.bizdocs)`).

**justice** — `orion_companies` (socle, écrit par justice), `orion_warrants` : `number, target_type ('person'|'business'),
target_id, target_label, can_transactions (bool), can_freeze (bool), reason, reference, judge_identifier, judge_name,
expires_at (ms), revoked (bool), investigation_id (nullable)`. `orion_seizures` : `target_type, target_id, target_label, warrant_id, active (bool), total`.

**citizen** — `orion_cases` : `number, type, service_id, applicant_identifier, applicant_name, business_job, title, fields (json),
links (json), status ('draft'|'submitted'|'review'|'missing'|'accepted'|'refused'|'closed'), assignee_identifier, assignee_name,
priority, submitted_at, decided_at, decision`. `orion_subsidy_requests` : `number, job, job_label, requester_identifier,
amount_requested, amount_proposed, weeks, reason, status ('submitted'|'review'|'missing'|'awaiting_gov'|'approved'|'refused'|'active'|'done'), subsidy_id`.
`orion_tickets` : `number, job, subject, status ('open'|'pending'|'closed'), assignee_identifier, last_message_at`.

**mcca** — `orion_controls` : `number, job, kind, result ('Conforme'|'Avertissement'|'Non conforme'), transmitted (bool), at (ms)`.
`orion_notices` : `number, job, state ('open'|'done'|'failed'), due_at`. `orion_sanctions` : `number, job, amount, status
('proposed'|'validated'|'paying'|'paid'|'cancelled'), due_at`. `orion_licences` : `number, job, state ('active'|'suspended'|'withdrawn'|'expired'), ends_at`.
`orion_competition_sheets` : `job, late (bool)`. `orion_investigations` : `number, title, status ('open'|'active'|'transmitted'|'redress'|'closed'),
target_type, target_id, target_label, lead_identifier, confidential (bool)` ; `orion_investigation_members` : `investigation_id, identifier, name`.
L'app de rédaction accepte `open('mcca.reports', { template, prefill: { title, html, refType, refId } })`.

**analyzer** — `orion_bank_access_grants` : `investigation_id, target_type, target_id, target_label, judge_identifier, judge_name,
expires_at, revoked (bool), reason`. `orion_risk_scores` : `job, week, score (0-100), factors (json)`. RPC lisibles par tous les
domaines : `analyzer.compliance` `{ job }` -> `{ score, grade, label, why }` (need `mcca.view`), `analyzer.snapshots.forInvestigation` `{ investigationId }`.

## 12. Ce qui tourne où (rappel)

- **FiveM** : tout (jeu + cœur). Exécute la file d'actions, les balayages, les instantanés (`orion_game_*`), la synchro.
- **VPS** : cœur + site. Lit les instantanés pour les rôles et les chiffres ; met en file les actions en jeu ; PDF.
