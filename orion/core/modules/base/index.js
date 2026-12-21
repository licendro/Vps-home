// Socle : compte automatique (1 par personnage), session, notifications, accès au site web.
import crypto from 'node:crypto';
import { str, id } from '../../lib/validate.js';
import { fold } from '../../lib/util.js';

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 32).toString('hex');
  return `scrypt$${salt}$${hash}`;
}
export function checkPassword(password, stored) {
  const [algo, salt, hash] = String(stored || '').split('$');
  if (algo !== 'scrypt' || !salt || !hash) return false;
  const h = crypto.scryptSync(String(password), salt, 32);
  const ref = Buffer.from(hash, 'hex');
  return ref.length === h.length && crypto.timingSafeEqual(ref, h);
}

/** Résumé du rôle envoyé à l'interface (affichage uniquement : le serveur revérifie tout). */
export function publicRole(role) {
  return {
    identifier: role.identifier, name: role.name, job: role.job, gradeLabel: role.gradeLabel,
    citizen: true, boss: role.boss, governor: role.governor, judge: role.judge, admin: role.admin, mcca: role.mcca,
    service: role.service ? { id: role.service.id, label: role.service.label, mcca: role.service.mcca, gradeLabel: role.service.gradeLabel, perms: role.service.perms } : null,
    perms: role.perms,
  };
}

export default async function register(core) {
  const { store } = core;

  /** Crée le compte du personnage s'il n'existe pas (aucun code à saisir). */
  core.ensureAccount = async (role) => {
    let acc = await store.findOne('orion_accounts', { identifier: role.identifier });
    if (acc) {
      if (acc.name !== role.name || core.now() - (acc.last_seen || 0) > 3600000) {
        acc = await store.update('orion_accounts', acc.id, { name: role.name, last_seen: core.now() }) || acc;
      }
      return acc;
    }
    const base = fold(role.name).replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '').slice(0, 30) || 'citoyen';
    let handle = base;
    for (let i = 2; await store.findOne('orion_accounts', { handle }, { withDeleted: true }); i++) handle = `${base}${i}`;
    acc = await store.insert('orion_accounts', { identifier: role.identifier, handle, name: role.name, last_seen: core.now(), prefs: {} });
    await core.audit({ identifier: role.identifier, device: 'system', role }, 'account_create', { target: role.name, details: `Compte ${handle} créé automatiquement` });
    return acc;
  };

  // Ouverture de session : appelée par chaque interface au démarrage.
  core.rpc('session.open', { need: 'any' }, async (ctx) => {
    const acc = await core.ensureAccount(ctx.role);
    const unread = Number(await store.scalar('SELECT COUNT(*) FROM orion_notifications WHERE identifier = ? AND read_at IS NULL AND deleted = 0', [ctx.identifier])) || 0;
    return {
      account: { handle: acc.handle, name: acc.name, webAccess: !!acc.web_hash, prefs: acc.prefs || {} },
      role: publicRole(ctx.role),
      device: ctx.device, post: ctx.postLabel || null,
      network: core.networkStatus ? core.networkStatus() : { mode: core.origin === 'vps' ? 'web' : 'local' },
      unread,
      branding: core.cfg('Branding', {}),
    };
  });

  /** Recherche globale du poste Orion OS : entreprises, personnes, enquêtes, mandats, contrôles. */
  core.rpc('search.global', { need: 'mcca', devices: ['pc', 'web'] }, async (ctx, p) => {
    const q = str(p.q, 60).trim();
    if (q.length < 2) return [];
    const like = `%${q}%`;
    const out = [];
    const safe = async (fn) => { try { await fn(); } catch { /* table absente : domaine désactivé */ } };
    await safe(async () => {
      for (const r of await store.query('SELECT job, label FROM orion_companies WHERE deleted = 0 AND (label LIKE ? OR job LIKE ?) ORDER BY label LIMIT 8', [like, like]))
        out.push({ kind: 'company', label: r.label || r.job, sub: r.job, app: 'mcca.registry', params: { tab: 'companies', job: r.job } });
    });
    await safe(async () => {
      for (const c of await core.game.searchCharacters(q, 8))
        out.push({ kind: 'person', label: `${c.firstname || ''} ${c.lastname || ''}`.trim() || c.identifier, sub: c.dob || c.phone || '', app: 'mcca.registry', params: { tab: 'people', identifier: c.identifier } });
    });
    await safe(async () => {
      for (const r of await store.query('SELECT id, number, title FROM orion_investigations WHERE deleted = 0 AND (number LIKE ? OR title LIKE ? OR target_label LIKE ?) ORDER BY created_at DESC LIMIT 6', [like, like, like]))
        out.push({ kind: 'investigation', label: r.title, sub: r.number, app: 'mcca.investigations', params: { id: r.id } });
    });
    await safe(async () => {
      for (const r of await store.query('SELECT id, number, target_label FROM orion_warrants WHERE deleted = 0 AND (number LIKE ? OR target_label LIKE ? OR reference LIKE ?) ORDER BY created_at DESC LIMIT 6', [like, like, like]))
        out.push({ kind: 'warrant', label: `Mandat ${r.number}`, sub: r.target_label, app: 'justice.warrants', params: { id: r.id } });
    });
    return out;
  });

  core.rpc('notifications.list', { need: 'any' }, async (ctx) =>
    store.find('orion_notifications', { identifier: ctx.identifier }, { order: 'created_at DESC', limit: 50 }));

  core.rpc('notifications.read', { need: 'any' }, async (ctx, p) => {
    if (p.all) {
      const rows = await store.find('orion_notifications', { identifier: ctx.identifier, read_at: null });
      for (const r of rows) await store.update('orion_notifications', r.id, { read_at: core.now() });
      return { ok: true };
    }
    const n = await store.get('orion_notifications', id(p.id));
    if (!n || n.identifier !== ctx.identifier) core.fail('Notification introuvable.');
    await store.update('orion_notifications', n.id, { read_at: core.now() });
    return { ok: true };
  });

  core.rpc('account.prefs', { need: 'any' }, async (ctx, p) => {
    const acc = await core.ensureAccount(ctx.role);
    const prefs = { ...(acc.prefs || {}) };
    for (const k of ['theme', 'wallpaper', 'compact', 'sound']) if (k in (p || {})) prefs[k] = str(String(p[k]), 40);
    await store.update('orion_accounts', acc.id, { prefs });
    return prefs;
  });

  // Accès au site web : le mot de passe se choisit EN JEU (le personnage est authentifié par le serveur).
  core.rpc('account.setWebPassword', { need: 'any', devices: ['pc', 'tablet'] }, async (ctx, p) => {
    const pw = typeof p.password === 'string' ? p.password : '';
    if (pw.length < 8 || pw.length > 100) core.fail('Mot de passe : 8 à 100 caractères.');
    const acc = await core.ensureAccount(ctx.role);
    await store.update('orion_accounts', acc.id, { web_hash: hashPassword(pw), token_version: (acc.token_version || 0) + 1 });
    await core.audit(ctx, 'account_web_password', { target: acc.handle });
    return { handle: acc.handle };
  });

  core.rpc('account.revokeWeb', { need: 'any' }, async (ctx) => {
    const acc = await core.ensureAccount(ctx.role);
    await store.update('orion_accounts', acc.id, { web_hash: null, token_version: (acc.token_version || 0) + 1 });
    await core.audit(ctx, 'account_web_revoke', { target: acc.handle });
    return { ok: true };
  });

  /** Utilisé par l'hôte VPS pour la connexion au site. Renvoie le compte ou null. */
  core.webLogin = async (handle, password) => {
    const acc = await store.findOne('orion_accounts', { handle: str(handle, 40).toLowerCase() });
    if (!acc || !acc.web_hash || !checkPassword(password, acc.web_hash)) return null;
    return acc;
  };

  // Journal d'audit (responsables M.C.C.A / gouverneur).
  core.rpc('audit.list', { need: 'mcca.logs', devices: ['pc', 'web'] }, async (ctx, p) => {
    const where = []; const params = [];
    if (p.action) { where.push('action = ?'); params.push(str(p.action, 60)); }
    if (p.actor) { where.push('actor_identifier = ?'); params.push(str(p.actor, 100)); }
    if (p.q) { const t = `%${str(p.q, 60)}%`; where.push('(target LIKE ? OR details LIKE ? OR actor_name LIKE ?)'); params.push(t, t, t); }
    const rows = await store.query(`SELECT * FROM orion_audit_log WHERE deleted = 0${where.length ? ' AND ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 300`, params);
    return store.decodeAll('orion_audit_log', rows);
  });

  // Recherche de personnages (sélecteurs de cible dans les formulaires).
  core.rpc('people.search', { need: 'gov' }, async (ctx, p) => {
    const q = str(p.q, 60);
    if (q.length < 2) return [];
    const rows = await core.game.searchCharacters(q, 25);
    return rows.map((c) => ({ identifier: c.identifier, name: `${c.firstname} ${c.lastname}`.trim(), job: c.job, dob: c.dob }));
  });

  core.rpc('jobs.list', { need: 'any' }, async () => {
    const jobs = await core.jobs();
    return [...jobs.values()].map((j) => ({ name: j.name, label: j.label }));
  });

  // Purges.
  core.every('notif-prune', 3600000, async () => {
    await store.db.execute('DELETE FROM orion_notifications WHERE created_at < ? AND read_at IS NOT NULL', [core.now() - 60 * core.DAY]);
  });
  core.every('changes-prune', 6 * 3600000, () => core.sync.prune());
}
