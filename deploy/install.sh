#!/usr/bin/env bash
# Usage (sur le VPS, en root) : DOMAIN=tablette.exemple.fr EMAIL=toi@x.fr bash install.sh
set -euo pipefail
DOMAIN="${DOMAIN:-217.160.243.228}"
export DEBIAN_FRONTEND=noninteractive
dpkg --configure -a || true
apt-get -f install -y || true
apt-get update && apt-get install -y nginx certbot python3-certbot-nginx ufw fail2ban unattended-upgrades git
if ! command -v docker >/dev/null; then curl -fsSL https://get.docker.com | sh; fi
docker compose version >/dev/null 2>&1 || apt-get install -y docker-compose-plugin
ufw allow OpenSSH; ufw allow 'Nginx Full'; ufw allow 30120; ufw --force enable
systemctl enable --now fail2ban docker
cd "$(dirname "$0")"
if [ ! -f .env ]; then
  cat > .env <<ENV
JWT_SECRET=$(openssl rand -hex 48)
FIVEM_API_KEY=$(openssl rand -hex 32)
DB_USER=govtablet
DB_PASS=$(openssl rand -hex 24)
DB_HOST=db
DB_NAME=govtablet
CORS_ORIGINS=http://$DOMAIN,https://$DOMAIN
ENV
  chmod 600 .env
fi
sed "s/__DOMAIN__/$DOMAIN/g" nginx.conf > /etc/nginx/sites-available/govtablet
ln -sf /etc/nginx/sites-available/govtablet /etc/nginx/sites-enabled/govtablet
nginx -t && systemctl reload nginx
if [ -n "${EMAIL:-}" ]; then certbot --nginx -d "$DOMAIN" -m "$EMAIL" --agree-tos -n --redirect; fi
docker compose up -d --build
echo "API: http://$DOMAIN/api/health"
echo "OK. Mets FIVEM_API_KEY dans server.cfg : set gov_api_key \"$(grep FIVEM_API_KEY .env | cut -d= -f2)\""
