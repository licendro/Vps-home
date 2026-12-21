// Cœur Orion : même code côté FiveM (bundle server/core.js) et côté VPS (backend Node).
//
//   const core = createCore({ db, game, origin: 'fivem' | 'vps', config, log })
//   await core.init()
//   const res = await core.call(ctx, 'tax.boss.overview', params)   // => { data } | { error }
//
// ctx = { identifier, device: 'pc' | 'tablet' | 'web' | 'system', src?, postId?, ip? }
//   - le device est fixé par l'HÔTE (session serveur), jamais par le client ;
//   - 'pc' n'est attribué en jeu que si le joueur est devant un poste Orion OS (vérifié côté serveur).
import { REGISTRY } from './db/schema.js';
import './db/schema/index.js';
import { Store } from './lib/store.js';
import { computeRole, has } from './lib/roles.js';
import { OrionError, fail, DAY, withLock } from './lib/util.js';
import { createActions } from './lib/actions.js';
import { createSync } from './lib/sync.js';
import { snapshotGame } from './lib/snapshot-game.js';
import { MODULES } from './modules/index.js';

export const DEVICES = ['pc', 'tablet', 'web'];
export const PC_WEB = ['pc', 'web'];

export function createCore({ db, game, origin, config, log = console, now = () => Date.now() }) {
  const store = new Store(db, origin, now);
  const core = {
    origin, store, log, now,
    config: config || {},
    game: game || snapshotGame(store),
    methods: new Map(),
    timers: [],
    hooks: new Map(),
    DAY, fail, OrionError, withLock,
  };

  // ---- Configuration -----------------------------------------------------------------------
  // Côté FiveM la config Lua est la référence : elle est poussée dans orion_settings('config').
  // Côté VPS on la relit à chaque minute depuis orion_settings.
  core.cfg = (path, fallback) => {
    let v = core.config;
    for (const k of String(path).split('.')) { if (v == null) break; v = v[k]; }
    return v === undefined || v === null ? fallback : v;
  };
  core.reloadConfig = async () => {
    if (origin === 'fivem') {
      await store.upsertBy('orion_settings', { k: 'config' }, { v: core.config });
    } else {
      const row = await store.findOne('orion_settings', { k: 'config' });
      if (row && row.v) core.config = row.v;
    }
  };

  // ---- Rôles -------------------------------------------------------------------------------
  const jobsCache = { at: 0, map: new Map() };
  core.jobs = async (force = false) => {
    if (force || now() - jobsCache.at > 60000) {
      const list = await core.game.listJobs();
      jobsCache.map = new Map(list.map((j) => [j.name, j]));
      jobsCache.at = now();
    }
    return jobsCache.map;
  };
  core.roleOf = async (identifier) => {
    if (!identifier) return null;
    const ch = await core.game.getCharacter(identifier);
    if (!ch) return null;
    const jobs = await core.jobs();
    return computeRole(ch, core.config, (name) => jobs.get(name) || null);
  };
  core.has = has;

  // ---- Méthodes (RPC) ----------------------------------------------------------------------
  /**
   * Déclare une méthode appelable par l'interface.
   * @param {string} name   'domaine.action' (ex. 'cases.create')
   * @param {object} spec   { need, devices = DEVICES, rate = 30 (appels / 10 s) }
   * @param {(ctx, params) => any} handler  ctx.role est rempli ; lever core.fail('message') pour refuser.
   */
  core.rpc = (name, spec, handler) => {
    if (core.methods.has(name)) throw new Error(`méthode déjà déclarée : ${name}`);
    core.methods.set(name, { name, need: spec.need ?? 'any', devices: spec.devices || DEVICES, rate: spec.rate || 30, handler });
  };

  const hits = new Map();
  core.call = async (ctx, name, params) => {
    const m = core.methods.get(name);
    if (!m) return { error: 'Fonction inconnue.' };
    try {
      if (!ctx || !ctx.identifier) return { error: 'Session invalide.', code: 'auth' };
      if (ctx.device !== 'system' && !m.devices.includes(ctx.device)) {
        return { error: ctx.device === 'tablet' ? 'Disponible uniquement sur un poste Orion OS.' : 'Non disponible sur cet appareil.', code: 'device' };
      }
      const key = ctx.identifier;
      const t = now();
      let h = hits.get(key);
      if (!h || t - h.start > 10000) { h = { start: t, n: 0 }; hits.set(key, h); }
      if (++h.n > 120) return { error: 'Trop de requêtes, patientez quelques secondes.', code: 'rate' };

      const role = ctx.device === 'system' ? ctx.role : await core.roleOf(ctx.identifier);
      if (!role) return { error: 'Personnage introuvable.', code: 'auth' };
      if (!has(role, m.need)) return { error: 'Accès refusé.', code: 'forbidden' };
      const data = await m.handler({ ...ctx, role }, params && typeof params === 'object' ? params : {});
      return { data: data === undefined ? null : data };
    } catch (e) {
      if (e && e.expose) return { error: e.message, code: e.code };
      log.error(`[orion] ${name} : ${e && e.stack || e}`);
      return { error: 'Erreur serveur.', code: 'server' };
    }
  };

  // ---- Événements internes (un module réagit à un autre sans dépendance directe) -----------
  core.on = (event, fn) => { if (!core.hooks.has(event)) core.hooks.set(event, []); core.hooks.get(event).push(fn); };
  core.emit = async (event, payload) => {
    for (const fn of core.hooks.get(event) || []) {
      try { await fn(payload); } catch (e) { log.error(`[orion] événement ${event} : ${e && e.stack || e}`); }
    }
  };

  // ---- Audit -------------------------------------------------------------------------------
  core.audit = async (ctx, action, { target = '', details = '', refType = null, refId = null } = {}) => {
    const r = ctx && ctx.role;
    await store.insert('orion_audit_log', {
      actor_identifier: (ctx && ctx.identifier) || 'system',
      actor_name: r ? r.name : 'Système',
      actor_grade: r ? (r.governor ? 'Gouverneur' : (r.service && r.service.gradeLabel) || r.gradeLabel || '') : 'auto',
      device: (ctx && ctx.device) || 'system',
      action: String(action).slice(0, 60), target: String(target || '').slice(0, 200), details: String(details || '').slice(0, 1000),
      ref_type: refType, ref_id: refId,
    });
    await core.emit('audit', { ctx, action, target, details, refType, refId });
  };
  core.SYSTEM = { identifier: 'system', device: 'system', role: { identifier: 'system', name: 'Système', citizen: true, perms: {}, governor: true, mcca: true } };

  // ---- Notifications -----------------------------------------------------------------------
  /** Notifie un personnage : cloche dans l'interface + (option) SMS lb-phone quand il est en jeu. */
  core.notify = async (identifier, title, body = '', { link = null, sms = false } = {}) => {
    if (!identifier) return;
    await store.insert('orion_notifications', { identifier, title: String(title).slice(0, 150), body: String(body).slice(0, 1000), link });
    if (sms) await core.actions.enqueue('notify', { identifier, title, text: body });
  };

  // ---- Tâches périodiques ------------------------------------------------------------------
  /** where = 'fivem' | 'vps' | 'both' (par défaut 'both'). Les tâches qui touchent l'argent : 'fivem'. */
  core.every = (name, ms, fn, where = 'both') => {
    if (where !== 'both' && where !== origin) return;
    core.timers.push({ name, ms, fn, last: 0, running: false });
  };
  core.tick = async () => {
    const t = now();
    for (const tm of core.timers) {
      if (tm.running || t - tm.last < tm.ms) continue;
      // Petit décalage aléatoire (≤ 5 %) : les tâches de même période ne tombent pas toutes sur la même seconde.
      tm.running = true; tm.last = tm.ms >= 60000 ? t + Math.floor(Math.random() * tm.ms * 0.05) : t;
      try { await tm.fn(); } catch (e) { log.error(`[orion] tâche ${tm.name} : ${e && e.stack || e}`); }
      tm.running = false;
    }
  };

  // ---- 2ᵉ écran visiteur : chaque domaine déclare ce qu'il autorise à projeter ---------------
  // core.mirror.register(kind, async (refId, ctx) => donnéesPubliques)  — voir ARCHITECTURE.md § 2ᵉ écran.
  core.mirror = { resolvers: new Map(), register(kind, fn) { core.mirror.resolvers.set(kind, fn); } };

  // ---- PDF : fourni par l'hôte VPS (LibreOffice). null en mode autonome FiveM. ---------------
  // core.pdf = { render: async (html, { title }) => Buffer }
  core.pdf = null;

  core.actions = createActions(core);
  core.sync = createSync(core);

  // ---- Démarrage ---------------------------------------------------------------------------
  core.init = async () => {
    for (const d of REGISTRY.values()) await db.execute(d.ddl, []);
    await migrateColumns(store);
    await core.reloadConfig();
    for (const mod of MODULES) await mod(core);
    // Reprise unique des données de l'ancienne ressource jdev_irs (même base MySQL, côté FiveM).
    // Chaque domaine écoute 'migrate.jdev' et copie SES tables (de façon idempotente).
    if (origin === 'fivem' && !(await store.kvGet('migrated.jdev_irs'))) {
      const legacy = await store.query("SHOW TABLES LIKE 'jdev_irs_%'");
      if (legacy.length) {
        log.info(`reprise des données jdev_irs (${legacy.length} tables)…`);
        await core.emit('migrate.jdev', { tables: legacy.map((r) => Object.values(r)[0]) });
      }
      await store.kvSet('migrated.jdev_irs', { at: now() });
    }
    await core.emit('ready', {});
    if (origin === 'vps') core.every('config', 60000, core.reloadConfig, 'vps');
  };
  return core;
}

/** Ajoute les colonnes manquantes (tables créées par une version précédente). */
async function migrateColumns(store) {
  for (const d of REGISTRY.values()) {
    const cols = await store.query(`SHOW COLUMNS FROM \`${d.name}\``);
    const have = new Set(cols.map((c) => c.Field));
    const lines = d.ddl.split('\n');
    for (const c of d.columns) {
      if (have.has(c)) continue;
      const line = lines.find((l) => l.trim().startsWith('`' + c + '`'));
      if (line) await store.db.execute(`ALTER TABLE \`${d.name}\` ADD COLUMN ${line.trim().replace(/,$/, '')}`, []);
    }
  }
}
