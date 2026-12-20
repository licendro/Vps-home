#!/usr/bin/env bash
# Usage (sur le VPS, en root) :
#   bash install.sh                                    -> site en http://IP (sans nom de domaine)
#   DOMAIN=gouv.exemple.fr EMAIL=toi@x.fr bash install.sh  -> + HTTPS Let's Encrypt (domaine obligatoire)
set -euo pipefail
DOMAIN="${DOMAIN:-217.160.243.228}"
# Domaine dédié au site Orion (vide = pas de site dédié, Orion reste sur http://DOMAIN/orion/)
ORION_DOMAIN="${ORION_DOMAIN-irs-gouv.jdev-hub.fr}"
export DEBIAN_FRONTEND=noninteractive
dpkg --configure -a || true
apt-get -f install -y || true
apt-get update && apt-get install -y nginx certbot python3-certbot-nginx ufw fail2ban unattended-upgrades git openssl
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
CORS_ORIGINS=http://$DOMAIN,https://$DOMAIN${ORION_DOMAIN:+,https://$ORION_DOMAIN}
ENV
fi
chmod 600 .env

# ---- Secrets Orion (générés une seule fois, affichés à la création) ------------------------------
NEW_FIVEM_SECRET=""
if ! grep -q '^ORION_JWT_SECRET=.\{32,\}' .env; then
  sed -i '/^ORION_JWT_SECRET=/d' .env
  echo "ORION_JWT_SECRET=$(openssl rand -hex 48)" >> .env
fi
if ! grep -q '^ORION_FIVEM_SECRET=.\{32,\}' .env; then
  sed -i '/^ORION_FIVEM_SECRET=/d' .env
  NEW_FIVEM_SECRET="$(openssl rand -hex 32)"
  echo "ORION_FIVEM_SECRET=$NEW_FIVEM_SECRET" >> .env
fi

sed "s/__DOMAIN__/$DOMAIN/g" nginx.conf > /etc/nginx/sites-available/govtablet
ln -sf /etc/nginx/sites-available/govtablet /etc/nginx/sites-enabled/govtablet
if [ -n "$ORION_DOMAIN" ]; then
  sed "s/__ORION_DOMAIN__/$ORION_DOMAIN/g" nginx-orion.conf > /etc/nginx/sites-available/orion
  ln -sf /etc/nginx/sites-available/orion /etc/nginx/sites-enabled/orion
fi
nginx -t && systemctl reload nginx

SCHEME=http
if [ -n "${EMAIL:-}" ]; then
  if [[ "$DOMAIN" =~ ^[0-9.]+$ || "$DOMAIN" == *:* ]]; then
    echo "!! HTTPS ignoré : Let's Encrypt exige un nom de domaine (DOMAIN=$DOMAIN est une adresse IP)."
  else
    certbot --nginx -d "$DOMAIN" -m "$EMAIL" --agree-tos -n --redirect && SCHEME=https
  fi
fi
ORION_URL="$SCHEME://$DOMAIN"
if [ -n "$ORION_DOMAIN" ]; then
  ORION_URL="http://$ORION_DOMAIN"
  # Le domaine doit pointer (enregistrement A) vers ce VPS avant l'obtention du certificat.
  if [ -n "${EMAIL:-}" ] && certbot --nginx -d "$ORION_DOMAIN" -m "$EMAIL" --agree-tos -n --redirect; then ORION_URL="https://$ORION_DOMAIN"
  else echo "!! HTTPS non obtenu pour $ORION_DOMAIN (EMAIL absent ou DNS pas encore propagé) : relancer avec EMAIL=... une fois le DNS en place."; fi
fi

docker compose up -d --build

echo
echo "API      : $SCHEME://$DOMAIN/api/health"
echo "Orion    : $ORION_URL/   (santé : $ORION_URL/api/orion/health)"
echo "Ancienne tablette : mets FIVEM_API_KEY dans server.cfg : set gov_api_key \"$(grep '^FIVEM_API_KEY=' .env | cut -d= -f2)\""
if [ -n "$NEW_FIVEM_SECRET" ]; then
  echo
  echo "=================================================================================="
  echo "  ORION — à recopier dans fivem/orion_irs/server/bridge_config.lua (affiché UNE fois) :"
  echo "    Enabled    = true,"
  echo "    ApiUrl     = '$ORION_URL',"
  echo "    HmacSecret = '$NEW_FIVEM_SECRET',"
  echo "  (valeur conservée dans deploy/.env : ORION_FIVEM_SECRET, fichier lisible par root seulement)"
  echo "=================================================================================="
fi
