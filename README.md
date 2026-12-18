# Tablette gouvernementale (FiveM + Web)
- `backend/` : API Node (JWT, HMAC FiveM, rate-limit, audit, MariaDB)
- `deploy/` : docker-compose, nginx, `install.sh` (UFW, fail2ban, HTTPS)
- `fivem/gov_tablet/` : pont Lua/NUI (mettre ton UI dans `html/`)

Déploiement : `git clone` sur le VPS puis `cd deploy && DOMAIN=... EMAIL=... bash install.sh`

## Site web
- `/` : page d'accueil 3D (Three.js) + connexion / activation par code d'accès
- `/app` : espace agent — documents, registres, modèles, utilisateurs, codes d'accès, journal
- Documents générés par **LibreOffice** (headless, dans le conteneur) en PDF / ODT / Word, multi-pages
- Le compte `admin` est créé au premier démarrage : `docker compose logs api | grep ADMIN`
