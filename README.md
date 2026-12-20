# Tablette gouvernementale (FiveM + Web)
- `backend/` : API Node (JWT, HMAC FiveM, rate-limit, audit, MariaDB)
- `deploy/` : docker-compose, nginx, `install.sh` (UFW, fail2ban, HTTPS)
- `fivem/gov_tablet/` : pont Lua/NUI (mettre ton UI dans `html/`)

Déploiement : `git clone` sur le VPS puis `cd deploy && bash install.sh` (sans nom de domaine : site en `http://IP`),
ou `cd deploy && DOMAIN=gouv.exemple.fr EMAIL=... bash install.sh` (avec HTTPS Let's Encrypt).

## Site web
- `/` : page d'accueil 3D (Three.js) + connexion / activation par code d'accès
- `/app` : espace agent — documents, registres, modèles, utilisateurs, codes d'accès, journal
- Documents générés par **LibreOffice** (headless, dans le conteneur) en PDF / ODT / Word, multi-pages
- Le compte `admin` est créé au premier démarrage : `docker compose logs api | grep ADMIN`

## Orion — site web

Le cœur Orion (`orion/core`) tourne dans l'API du VPS (`backend/src/orion/`) sur la MariaDB du conteneur et se
réplique avec la ressource FiveM `orion_irs`. Le site reste utilisable quand le serveur de jeu est éteint
(rôles et chiffres lus dans les instantanés `orion_game_*` ; les actions en jeu attendent dans la file).

**Installation** : `cd deploy && bash install.sh` construit l'image (contexte = racine du dépôt :
`npm ci && npm run build` dans `orion/`, puis LibreOffice + API) et génère les secrets manquants.
Le secret du pont FiveM est **affiché une seule fois** avec les lignes à recopier dans `bridge_config.lua`.
Mise à jour : `git pull && cd deploy && docker compose up -d --build`.

| URL | Rôle |
|---|---|
| `/orion/` | interface Orion (site : Mon espace citoyen, espace entreprise, M.C.C.A, gouvernement…) |
| `POST /api/orion/auth/login` | connexion `{ handle, password }` -> jeton (8 h) |
| `POST /api/orion/rpc` | appels de l'interface (`Authorization: Bearer`) ; aussi sous `/orion/api/orion/*` |
| `POST /api/orion/fivem/sync` | réplication FiveM -> VPS, signée HMAC-SHA256 (`x-ts`, `x-sig`), anti-rejeu 30 s |
| `GET /api/orion/health` | `{ ok, lastSync }` |

**Comptes** : pas d'inscription sur le site. Le joueur choisit son mot de passe **en jeu** (tablette ou PC Orion :
« Accès au site web ») ; son identifiant est affiché au même endroit. Retirer l'accès ou changer le mot de passe
invalide immédiatement toutes les sessions web. Connexion limitée (10 échecs / 15 min par IP, blocage
15 min après 5 échecs sur un identifiant, délai minimal par tentative) et journalisée (`web_login`, `web_login_fail`).

**Variables (`deploy/.env`)**

| Variable | Défaut | Rôle |
|---|---|---|
| `ORION_FIVEM_SECRET` | générée | secret HMAC (32+ caractères), **identique** à `HmacSecret` de `fivem/orion_irs/server/bridge_config.lua`. Absent : synchro refusée (503). |
| `ORION_JWT_SECRET` | générée (sinon `JWT_SECRET`) | signature des jetons du site |
| `ORION_DB_NAME` | `DB_NAME` (`govtablet`) | base Orion ; une base dédiée doit exister (ou l'utilisateur doit pouvoir la créer) |
| `ORION_DB_HOST` / `ORION_DB_PORT` / `ORION_DB_USER` / `ORION_DB_PASS` | `DB_HOST` / 3306 / `DB_USER` / `DB_PASS` | connexion MariaDB Orion |
| `ORION_ENABLED` | `true` | `false` : n'active pas Orion (ancienne tablette seule) |
| `ORION_DIR` / `ORION_WEB_DIST` | `/app/orion` dans l'image | emplacement du cœur / de l'interface construite |

**Lien avec FiveM** (`fivem/orion_irs/server/bridge_config.lua`, côté serveur uniquement) :
```lua
BridgeConfig = { Enabled = true, ApiUrl = 'http://IP_DU_VPS', HmacSecret = '<ORION_FIVEM_SECRET>', SyncIntervalSec = 30, SnapshotIntervalSec = 300 }
```
`ApiUrl` = l'adresse servie par nginx (`http://IP` sans domaine, port 80 ; `https://domaine` avec certificat).
Le port 3107 n'écoute que sur 127.0.0.1 : ne pas le mettre dans `ApiUrl`. Les horloges du VPS et du serveur
FiveM doivent être à l'heure (NTP) : une signature de plus de 30 s est refusée.

**Mode sans domaine** : tout fonctionne en `http://IP/orion/`. Sans HTTPS, mots de passe et jetons circulent en
clair sur le réseau : ajoutez un domaine + `EMAIL=...` dès que possible (Let's Encrypt refuse les adresses IP).

**PDF** : `core.pdf.render(html, { title, number, subtitle })` -> PDF A4 « document officiel » (LibreOffice dans
le conteneur, en-tête `Config.Branding`, ressources externes retirées, 90 s max). En jeu seul (mode autonome),
`core.pdf` vaut `null`.

Tests : `cd orion && node --test tests/vps.test.js` (MariaDB locale, `orion`/`orion` ; `npm install` dans `backend/`).
