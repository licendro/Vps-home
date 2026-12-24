#!/usr/bin/env bash
# Mise à jour du site Orion sur le VPS (en root, depuis n'importe où) :
#   bash /opt/Vps-home/deploy/update.sh
# Récupère la dernière version de la branche suivie, reconstruit l'image et vérifie que le site répond.
# Première installation : voir install.sh (crée .env, nginx, HTTPS, secrets).
set -euo pipefail
cd "$(dirname "$0")/.."
BRANCH="${BRANCH:-$(git rev-parse --abbrev-ref HEAD)}"
echo "== Branche : $BRANCH"
git fetch origin "$BRANCH"
git checkout "$BRANCH"
git merge --ff-only "origin/$BRANCH"
cd deploy
[ -f .env ] || { echo "!! deploy/.env absent : lancez d'abord bash install.sh"; exit 1; }
docker compose up -d --build
echo "== Attente du démarrage de l'API…"
for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:3107/api/orion/health >/dev/null 2>&1; then
    echo "OK : $(curl -fsS http://127.0.0.1:3107/api/orion/health)"
    docker image prune -f >/dev/null 2>&1 || true
    exit 0
  fi
  sleep 2
done
echo "!! L'API ne répond pas : docker compose logs --tail=80 api"
exit 1
