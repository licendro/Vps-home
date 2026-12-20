// Montage du cœur Orion dans l'API du VPS.
//
//   const orion = await startOrion({ log })   // cœur + base + PDF + tâches périodiques
//   mountOrion(app, orion)                    // /api/orion/*, /orion/api/orion/*, interface /orion/
//
// Variables d'environnement (voir README racine, section « Orion — site web ») :
//   ORION_DIR            dossier du projet orion/ (défaut : ../orion à côté de backend/)
//   ORION_WEB_DIST       bundle de l'interface (défaut : $ORION_DIR/fivem/orion_irs/web/dist)
//   ORION_DB_HOST/PORT/USER/PASS/NAME   base Orion (défaut : DB_HOST / 3306 / DB_USER / DB_PASS / DB_NAME)
//   ORION_JWT_SECRET     secret des jetons du site (défaut : JWT_SECRET)
//   ORION_FIVEM_SECRET   secret HMAC partagé avec fivem/orion_irs/server/bridge_config.lua (HmacSecret)
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import express from 'express';
import mysql from 'mysql2/promise';
import { createOrionRouter, unavailableRouter } from './router.js';
import { createPdfRenderer } from './pdf.js';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export const orionDir = () => path.resolve(process.env.ORION_DIR || path.join(backendRoot, '..', 'orion'));
export const webDist = () => path.resolve(process.env.ORION_WEB_DIST || path.join(orionDir(), 'fivem', 'orion_irs', 'web', 'dist'));

export function dbOptions(env = process.env) {
  return {
    host: env.ORION_DB_HOST || env.DB_HOST || 'db',
    port: Number(env.ORION_DB_PORT || env.DB_PORT || 3306),
    user: env.ORION_DB_USER || env.DB_USER,
    password: env.ORION_DB_PASS ?? env.DB_PASS,
    database: env.ORION_DB_NAME || env.DB_NAME || 'govtablet',
    charset: 'utf8mb4',
  };
}

/** Base dédiée (ORION_DB_NAME différent) : la crée si l'utilisateur en a le droit. */
async function ensureDatabase(opts, log) {
  const { database, ...rest } = opts;
  for (let i = 0; i < 30; i++) {
    try {
      const c = await mysql.createConnection(rest);
      try {
        if (!/^[A-Za-z0-9_]{1,64}$/.test(database)) throw new Error(`nom de base invalide : ${database}`);
        await c.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`).catch((e) => {
          log.warn(`[orion] impossible de créer la base ${database} (${e.code || e.message}) : elle doit exister.`);
        });
      } finally { await c.end(); }
      return;
    } catch (e) {
      if (String(e.message).startsWith('nom de base')) throw e;
      if (i === 29) throw e;
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
}

/**
 * Démarre le cœur Orion (origin 'vps', jeu lu depuis les instantanés orion_game_*).
 * @returns {Promise<{ core, db, router, stop }>}
 */
export async function startOrion({ log = console, env = process.env, tickMs = 1000 } = {}) {
  const dir = orionDir();
  const [{ createCore }, { createNodeDb }] = await Promise.all([
    import(pathToFileURL(path.join(dir, 'core', 'index.js')).href),
    import(pathToFileURL(path.join(dir, 'adapters', 'node', 'db.js')).href),
  ]);
  const opts = dbOptions(env);
  if (!opts.user) throw new Error('ORION_DB_USER / DB_USER manquant');
  await ensureDatabase(opts, log);
  const db = createNodeDb(opts);
  const core = createCore({ db, origin: 'vps', config: {}, log: wrapLog(log) });
  core.pdf = createPdfRenderer({ branding: () => core.cfg('Branding', {}) });

  const jwtSecret = env.ORION_JWT_SECRET || env.JWT_SECRET;
  const fivemSecret = env.ORION_FIVEM_SECRET || '';
  const router = createOrionRouter({ core, jwtSecret, fivemSecret, log: wrapLog(log) });

  // Mode réseau vu par l'interface (session.open) : FiveM considéré en ligne si synchro < 2 min.
  core.networkStatus = () => {
    const last = router.health.lastSync || core.sync.state.lastOk || null;
    return { mode: 'web', fivem: !!last && Date.now() - last < 120000, lastSync: last };
  };

  await core.init();
  let ticking = false;
  const timer = setInterval(async () => {
    if (ticking) return;
    ticking = true;
    try { await core.tick(); } catch (e) { log.error(`[orion] tick : ${e && e.stack || e}`); } finally { ticking = false; }
  }, tickMs);
  timer.unref?.();
  log.info?.(`[orion] cœur démarré (base ${opts.database}@${opts.host}, pont FiveM ${router.bridgeOn ? 'actif' : 'désactivé'}).`);
  return {
    core, db, router,
    async stop() { clearInterval(timer); await db.close().catch(() => {}); },
  };
}

function wrapLog(log) {
  return {
    info: (...a) => (log.info || log.log).call(log, ...a),
    warn: (...a) => (log.warn || log.log).call(log, ...a),
    error: (...a) => (log.error || log.log).call(log, ...a),
  };
}

/**
 * Monte les routes et l'interface. `orion` = résultat de startOrion, ou une fonction qui le renvoie
 * (permet de monter les routes avant la fin du démarrage) ; null = cœur indisponible (503).
 * À appeler AVANT express.json() global : la synchro a besoin du corps brut pour vérifier la signature.
 */
export function mountOrion(app, orion, { dist = webDist() } = {}) {
  const get = typeof orion === 'function' ? orion : () => orion;
  const down = unavailableRouter();
  const router = (req, res, next) => { const o = get(); return (o ? o.router : down)(req, res, next); };
  // L'interface calcule sa base à partir du chemin de la page (/orion/ -> /orion/api/orion/...).
  app.use('/api/orion', router);
  app.use('/orion/api/orion', router);

  app.get('/orion', (q, s, n) => {
    if (q.path !== '/orion') return n(); // Express 4 n'est pas strict : '/orion/' passe aussi ici
    const qs = q.originalUrl.indexOf('?');
    return s.redirect(301, '/orion/' + (qs >= 0 ? q.originalUrl.slice(qs) : ''));
  });
  const sendIndex = (_q, s, n) => {
    const file = path.join(dist, 'index.html');
    if (!fs.existsSync(file)) return n();
    s.set('Cache-Control', 'no-store');
    s.sendFile(file);
  };
  app.get('/orion/', sendIndex);
  app.get('/orion/index.html', sendIndex);
  app.use('/orion', express.static(dist, {
    index: false, redirect: false, dotfiles: 'ignore', fallthrough: true,
    setHeaders: (s) => s.set('Cache-Control', 'public, max-age=300, must-revalidate'),
  }));
  const img = path.join(dist, '..', 'img');
  if (fs.existsSync(img)) app.use('/orion/img', express.static(img, { index: false, maxAge: '1d', dotfiles: 'ignore' }));
  app.use('/orion', (_q, s) => s.status(404).type('text/plain; charset=utf-8').send('Introuvable.'));
}
