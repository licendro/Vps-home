// Routes HTTP du cœur Orion sur le VPS (montées sous /api/orion ET /orion/api/orion) :
//
//   POST /auth/login    { handle, password } -> { token, expiresIn, handle, name }   (compte créé en jeu)
//   POST /rpc           Authorization: Bearer <jeton>, { method, params } -> { data } | { error, code }
//   POST /fivem/sync    réplication initiée par FiveM, signée HMAC-SHA256 (x-ts, x-sig) sur le corps brut
//   GET  /health        { ok, lastSync, bridge }
//
// Ce module ne dépend que d'Express / jsonwebtoken : le cœur est fourni par l'appelant (server.js ou tests).
import crypto from 'node:crypto';
import express from 'express';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';

const TOKEN_TTL = 8 * 3600; // secondes
const JWT_OPTS = { audience: 'orion', issuer: 'orion-vps' };
const METHOD_RE = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+){1,4}$/;
const SIG_WINDOW = 30; // secondes (anti-rejeu)

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * @param {object} o
 * @param {object} o.core            cœur Orion initialisé (createCore + init)
 * @param {string} o.jwtSecret       secret de signature des jetons du site (32+ caractères conseillés)
 * @param {string} [o.fivemSecret]   secret HMAC partagé avec bridge_config.lua (32+ caractères), sinon pont désactivé
 * @param {object} [o.log]
 * @param {number} [o.loginDelayMs]  durée minimale d'une tentative de connexion (anti force brute / anti chronométrage)
 * @param {object} [o.loginLimit]    { windowMs, max } : tentatives échouées par IP
 * @param {object} [o.lockout]       { max, windowMs } : échecs par identifiant avant blocage temporaire
 * @param {string} [o.rpcLimit]      taille max d'une requête RPC (défaut '2mb')
 * @param {string} [o.syncLimit]     taille max d'un lot de synchro (défaut '20mb')
 */
export function createOrionRouter({
  core, jwtSecret, fivemSecret = '', log = console,
  loginDelayMs = 700, loginLimit = {}, lockout = {}, rpcLimit = '2mb', syncLimit = '20mb', rpcPerMinute = 600,
}) {
  if (!core) throw new Error('createOrionRouter : cœur Orion requis');
  if (!jwtSecret || String(jwtSecret).length < 16) throw new Error('createOrionRouter : secret JWT manquant ou trop court');
  const bridgeOn = typeof fivemSecret === 'string' && fivemSecret.length >= 32;
  if (!bridgeOn) log.warn('[orion] ORION_FIVEM_SECRET absent ou trop court (32 caractères min.) : synchronisation FiveM désactivée.');

  const r = express.Router();
  const noStore = (_q, s, n) => { s.set('Cache-Control', 'no-store'); n(); };
  r.use(noStore);

  // ---- Connexion -------------------------------------------------------------------------
  const failByHandle = new Map(); // handle -> { n, first, until }
  const LOCK_MAX = lockout.max ?? 5;
  const LOCK_WIN = lockout.windowMs ?? 15 * 60e3;
  const lockedUntil = (h) => {
    const f = failByHandle.get(h);
    if (!f) return 0;
    if (f.until && f.until > Date.now()) return f.until;
    if (Date.now() - f.first > LOCK_WIN) failByHandle.delete(h);
    return 0;
  };
  const noteFail = (h) => {
    const t = Date.now();
    let f = failByHandle.get(h);
    if (!f || t - f.first > LOCK_WIN) { f = { n: 0, first: t, until: 0 }; failByHandle.set(h, f); }
    if (++f.n >= LOCK_MAX) f.until = t + LOCK_WIN;
    if (failByHandle.size > 10000) failByHandle.delete(failByHandle.keys().next().value);
  };
  const purge = setInterval(() => { for (const h of [...failByHandle.keys()]) lockedUntil(h); }, 10 * 60e3);
  purge.unref?.();

  const loginLimiter = rateLimit({
    windowMs: loginLimit.windowMs ?? 15 * 60e3,
    limit: loginLimit.max ?? 10,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-7', legacyHeaders: false,
    handler: (_q, s) => s.status(429).json({ error: 'Trop de tentatives de connexion. Réessayez dans quelques minutes.', code: 'rate' }),
  });

  r.post('/auth/login', loginLimiter, express.json({ limit: '4kb' }), async (req, res) => {
    const started = Date.now();
    const finish = async (status, body) => {
      const wait = loginDelayMs - (Date.now() - started);
      if (wait > 0) await sleep(wait + Math.floor(Math.random() * Math.min(150, loginDelayMs / 4 + 1)));
      res.status(status).json(body);
    };
    const b = req.body && typeof req.body === 'object' ? req.body : {};
    const handle = typeof b.handle === 'string' ? b.handle.trim().toLowerCase() : '';
    const password = typeof b.password === 'string' ? b.password : '';
    if (!handle || handle.length > 40 || !password || password.length > 100) {
      return finish(400, { error: 'Identifiant et mot de passe requis.', code: 'invalid' });
    }
    if (lockedUntil(handle)) {
      return finish(429, { error: 'Trop d\'échecs pour cet identifiant. Réessayez dans 15 minutes.', code: 'locked' });
    }
    try {
      const acc = await core.webLogin(handle, password);
      if (!acc) {
        noteFail(handle);
        const known = await core.store.findOne('orion_accounts', { handle });
        await core.audit({ identifier: known ? known.identifier : 'web', device: 'web' }, 'web_login_fail',
          { target: handle.slice(0, 40), details: `Échec de connexion au site depuis ${req.ip}`, refType: known ? 'account' : null, refId: known ? known.id : null });
        return finish(401, { error: 'Identifiants incorrects.', code: 'auth' });
      }
      const role = await core.roleOf(acc.identifier);
      if (!role) {
        return finish(403, { error: 'Personnage introuvable : connectez-vous une fois en jeu puis réessayez.', code: 'auth' });
      }
      failByHandle.delete(handle);
      const token = jwt.sign({ aid: acc.id, tv: acc.token_version || 0 }, jwtSecret, { ...JWT_OPTS, algorithm: 'HS256', expiresIn: TOKEN_TTL, subject: String(acc.id) });
      await core.audit({ identifier: acc.identifier, device: 'web', role }, 'web_login',
        { target: acc.handle, details: `Connexion au site depuis ${req.ip}`, refType: 'account', refId: acc.id });
      return finish(200, { token, expiresIn: TOKEN_TTL, handle: acc.handle, name: acc.name });
    } catch (e) {
      log.error(`[orion] connexion : ${e && e.stack || e}`);
      return finish(500, { error: 'Erreur serveur.', code: 'server' });
    }
  });

  // ---- Appels RPC ------------------------------------------------------------------------
  /** Vérifie le jeton puis relit le compte (révocation immédiate via token_version). */
  async function sessionOf(req) {
    const h = String(req.headers.authorization || '');
    const m = /^Bearer\s+([A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+)$/.exec(h);
    if (!m) return null;
    let p;
    try { p = jwt.verify(m[1], jwtSecret, { ...JWT_OPTS, algorithms: ['HS256'] }); } catch { return null; }
    if (!p || typeof p.aid !== 'string' || !Number.isInteger(p.tv)) return null;
    const acc = await core.store.get('orion_accounts', p.aid);
    if (!acc || !acc.web_hash || (Number(acc.token_version) || 0) !== p.tv) return null;
    return acc;
  }

  const rpcLimiter = rateLimit({
    windowMs: 60e3, limit: rpcPerMinute, standardHeaders: 'draft-7', legacyHeaders: false,
    handler: (_q, s) => s.status(429).json({ error: 'Trop de requêtes, patientez quelques secondes.', code: 'rate' }),
  });

  r.post('/rpc', rpcLimiter, express.json({ limit: rpcLimit }), async (req, res) => {
    try {
      const acc = await sessionOf(req);
      if (!acc) return res.status(401).json({ error: 'Session expirée, reconnectez-vous.', code: 'auth' });
      const b = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
      const method = typeof b.method === 'string' ? b.method : '';
      if (!METHOD_RE.test(method) || method.length > 80) return res.status(400).json({ error: 'Requête invalide.', code: 'invalid' });
      const params = b.params && typeof b.params === 'object' && !Array.isArray(b.params) ? b.params : {};
      const out = await core.call({ identifier: acc.identifier, device: 'web', ip: req.ip }, method, params);
      if (out && out.error && out.code === 'auth') return res.status(401).json(out);
      return res.json(out);
    } catch (e) {
      log.error(`[orion] rpc : ${e && e.stack || e}`);
      return res.status(500).json({ error: 'Erreur serveur.', code: 'server' });
    }
  });

  // ---- Synchronisation FiveM -------------------------------------------------------------
  const seen = new Map(); // signature -> expiration (anti-rejeu dans la fenêtre)
  let chain = Promise.resolve(); // un seul lot appliqué à la fois
  const health = { lastSync: null };

  r.post('/fivem/sync', express.raw({ type: () => true, limit: syncLimit }), async (req, res) => {
    if (!bridgeOn) return res.status(503).json({ error: 'Pont FiveM non configuré sur le VPS.' });
    const ts = String(req.headers['x-ts'] || '');
    const sig = String(req.headers['x-sig'] || '');
    const now = Math.floor(Date.now() / 1000);
    if (!/^\d{9,12}$/.test(ts) || Math.abs(now - Number(ts)) > SIG_WINDOW) return res.status(401).json({ error: 'Horodatage invalide.' });
    if (!/^[0-9a-f]{64}$/i.test(sig)) return res.status(401).json({ error: 'Signature invalide.' });
    const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    const expected = crypto.createHmac('sha256', fivemSecret).update(ts).update(raw).digest();
    if (!crypto.timingSafeEqual(expected, Buffer.from(sig, 'hex'))) return res.status(401).json({ error: 'Signature invalide.' });
    const key = sig.toLowerCase();
    for (const [k, exp] of seen) if (exp < now) seen.delete(k);
    if (seen.has(key)) return res.status(409).json({ error: 'Requête déjà reçue.' });
    seen.set(key, now + SIG_WINDOW * 2 + 1);

    let body;
    try { body = JSON.parse(raw.toString('utf8')); } catch { return res.status(400).json({ error: 'JSON invalide.' }); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return res.status(400).json({ error: 'Corps invalide.' });

    const job = chain.then(() => core.sync.handle(body));
    chain = job.catch(() => {});
    try {
      const out = await job;
      health.lastSync = Date.now();
      return res.json(out);
    } catch (e) {
      log.error(`[orion] synchro : ${e && e.stack || e}`);
      return res.status(500).json({ error: 'Erreur de synchronisation.' });
    }
  });

  r.get('/health', (_q, s) => s.json({ ok: true, origin: core.origin, bridge: bridgeOn, lastSync: health.lastSync || (core.sync.state.lastOk || null) }));

  // Erreurs du corps (trop volumineux, JSON illisible) et routes inconnues
  r.use((_q, s) => s.status(404).json({ error: 'Introuvable.' }));
  // eslint-disable-next-line no-unused-vars
  r.use((err, _q, s, _n) => {
    if (err && err.type === 'entity.too.large') return s.status(413).json({ error: 'Requête trop volumineuse.', code: 'too_large' });
    if (err && (err.type === 'entity.parse.failed' || err.status === 400)) return s.status(400).json({ error: 'Requête invalide.', code: 'invalid' });
    log.error(`[orion] ${err && err.stack || err}`);
    return s.status(500).json({ error: 'Erreur serveur.', code: 'server' });
  });

  r.health = health;
  r.bridgeOn = bridgeOn;
  return r;
}

/** Routeur de remplacement quand le cœur n'a pas pu démarrer. */
export function unavailableRouter(reason = 'Orion est momentanément indisponible.') {
  const r = express.Router();
  r.get('/health', (_q, s) => s.status(503).json({ ok: false, lastSync: null }));
  r.use((_q, s) => s.status(503).json({ error: reason, code: 'unavailable' }));
  return r;
}
