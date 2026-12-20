-- ===========================================================================
--  Pont vers le site web (VPS) — SERVEUR UNIQUEMENT, jamais envoyé aux joueurs.
--  Rien à mettre dans server.cfg : tout se règle ici.
--
--  Enabled = false  -> mode 100 % autonome : tout fonctionne en jeu, sans site.
--  Enabled = true   -> mode hybride : synchro avec le site (qui reste utilisable si le serveur FiveM est éteint).
--
--  ApiUrl     : adresse du site (via nginx, port 80/443), ex. 'http://51.12.34.56' ou 'https://gouv.mondomaine.fr'
--  HmacSecret : 32 caractères aléatoires minimum, IDENTIQUE à ORION_FIVEM_SECRET sur le VPS (deploy/.env).
-- ===========================================================================
BridgeConfig = {
    Enabled = false,
    ApiUrl = 'https://irs-gouv.jdev-hub.fr',
    HmacSecret = '',
    SyncIntervalSec = 30,      -- fréquence de synchronisation (secondes, 10 minimum)
    SnapshotIntervalSec = 300, -- fréquence de recopie des métiers / personnages / mouvements bancaires
}
