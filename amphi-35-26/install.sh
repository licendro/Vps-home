#!/usr/bin/env bash
# Remplace Kahootique par Amphi 35/26 : même domaine, même port, nginx et HTTPS inchangés.
#   bash install.sh           installe et bascule (à relancer pour mettre à jour)
#   bash install.sh --retour  remet Kahootique en ligne
# Kahootique (code, quiz, .env) n'est jamais supprimé.
set -euo pipefail
cd "$(dirname "$0")"
APP=amphi-35-26; OLD=kahootique
DOMAIN="${DOMAIN:-kahootique.jdev-hub.fr}"; NGINX_DIR="${NGINX_DIR:-/etc/nginx}"
die() { echo "❌ $*" >&2; exit 1; }
for c in node npm pm2 curl; do command -v $c >/dev/null || die "$c introuvable : lance ce script avec l'utilisateur qui fait tourner Kahootique."; done
has() { pm2 describe "$1" >/dev/null 2>&1; }
stop_old() { if has $OLD; then pm2 delete $OLD >/dev/null; fi; }
stop_app() { if has $APP; then pm2 delete $APP >/dev/null; fi; }
start_old() {
  [ -n "${OLD_SCRIPT:-}" ] || { echo "ℹ️ Kahootique n'était pas dans pm2 : rien à remettre en ligne." >&2; return 1; }
  (cd "$OLD_DIR" && pm2 start "$OLD_SCRIPT" --name $OLD >/dev/null)
}
# Port vers lequel nginx envoie réellement le domaine
nginx_port() {
  local f; f=$(grep -rlE "server_name[^;]*[[:space:]]$DOMAIN[[:space:];]" "$NGINX_DIR/sites-enabled/" "$NGINX_DIR/conf.d/" 2>/dev/null | head -1) || true
  [ -n "$f" ] || return 0
  grep -oE "proxy_pass +http://(127\.0\.0\.1|localhost):[0-9]+" "$f" | grep -oE '[0-9]+$' | sort -u || true
}

umask 077
if [ ! -f .env ]; then
  pm2 jlist 2>/dev/null | node -e '
    const s = require("fs").readFileSync(0, "utf8");
    const i = s.indexOf("[{");
    const p = ((i < 0 ? [] : JSON.parse(s.slice(i))).find(x => x.name === "kahootique") || {}).pm2_env || {};
    let port = p.PORT || (p.env && p.env.PORT);
    try { port = (require("fs").readFileSync(p.pm_cwd + "/.env", "utf8").match(/^PORT=["\x27]?(\d+)/m) || [])[1] || port; } catch {}
    const q = v => "\x27" + String(v).replace(/\x27/g, "\x27\\\x27\x27") + "\x27";
    console.log("PORT=" + (parseInt(port, 10) || 3020));
    console.log("HOST=127.0.0.1");
    console.log("ADMIN_PIN=" + require("crypto").randomInt(1e7, 1e8));
    console.log("OLD_DIR=" + q(p.pm_cwd || ""));
    console.log("OLD_SCRIPT=" + q(p.pm_exec_path || ""));
  ' > .env.tmp || { rm -f .env.tmp; die "Lecture de la configuration de Kahootique impossible. Rien n'a été modifié."; }
  mv .env.tmp .env
fi
NP=$(nginx_port)
if [ "$(echo "$NP" | grep -c .)" = 1 ]; then sed -i "s/^PORT=.*/PORT=$NP/" .env
else echo "⚠️ Port introuvable (ou multiple) dans nginx pour $DOMAIN : j'utilise celui de Kahootique."; fi
set -a; . ./.env; set +a

if [ "${1:-}" = "--retour" ]; then
  has $OLD || [ -n "${OLD_SCRIPT:-}" ] || die "Kahootique n'était pas dans pm2 : retour impossible par ce script."
  stop_app; has $OLD || start_old; pm2 save >/dev/null
  echo "↩️ Kahootique est de nouveau en ligne."; exit 0
fi

echo "📦 Installation des dépendances…"
npm install --omit=dev --no-audit --no-fund

if ! has $OLD && ! has $APP && (exec 3<>"/dev/tcp/127.0.0.1/$PORT") 2>/dev/null; then
  die "Le port $PORT est déjà pris par un autre programme (voir : ss -ltnp | grep $PORT). Rien n'a été modifié."
fi
echo "🔁 Bascule sur le port $PORT…"
stop_old; stop_app
pm2 start server.js --name $APP >/dev/null
OK=
for _ in $(seq 1 20); do
  if curl -fs --max-time 2 "http://127.0.0.1:$PORT/api/postes" 2>/dev/null | grep -q '"P001"'; then OK=1; break; fi
  sleep 1
done
if [ -z "$OK" ]; then
  pm2 logs $APP --lines 20 --nostream || true
  stop_app
  if start_old; then pm2 save >/dev/null; die "Amphi 35/26 n'a pas démarré : Kahootique a été remis en ligne."; fi
  die "Amphi 35/26 n'a pas démarré (voir les lignes ci-dessus)."
fi
pm2 save >/dev/null

echo
echo "✅ Amphi 35/26 est en ligne à la place de Kahootique."
CODE=$(curl -s -o /dev/null -w "%{http_code}" --max-time 8 "https://$DOMAIN/api/postes" || true)
echo "   Adresse    : https://$DOMAIN (réponse : $CODE, 200 = tout est bon)"
echo "   Port local : $PORT"
echo "   Code admin : $ADMIN_PIN   (débloque n'importe quelle case, garde-le pour toi)"
echo "   Revenir à Kahootique : bash $(pwd)/install.sh --retour"
