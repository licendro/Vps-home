# Tablette gouvernementale (FiveM + Web)
- `backend/` : API Node (JWT, HMAC FiveM, rate-limit, audit, MariaDB)
- `deploy/` : docker-compose, nginx, `install.sh` (UFW, fail2ban, HTTPS)
- `fivem/gov_tablet/` : pont Lua/NUI (mettre ton UI dans `html/`)

Déploiement : `git clone` sur le VPS puis `cd deploy && DOMAIN=... EMAIL=... bash install.sh`
