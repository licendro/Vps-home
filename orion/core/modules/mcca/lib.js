// Outils partagés du domaine « mcca ».
import { DEFAULTS, merge } from './defaults.js';
import { str } from '../../lib/validate.js';
import { fold } from '../../lib/util.js';

export const PC_WEB = ['pc', 'web'];
export const ALL = ['pc', 'tablet', 'web'];

export function createLib(core) {
  const { store } = core;
  let cache = { src: null, cfg: DEFAULTS };

  const lib = {
    fold,
    /** Config.Mcca effective (valeurs par défaut + config Lua). */
    cfg() {
      const src = core.cfg('Mcca', null);
      if (cache.src !== src) cache = { src, cfg: src ? merge(DEFAULTS, src) : DEFAULTS };
      return cache.cfg;
    },
    header() {
      const b = core.cfg('Branding', {});
      const h = lib.cfg().header || {};
      return { gov: h.gov || b.gov || 'GOUVERNEMENT', service: h.service || 'Pôle Finance · M.C.C.A.', city: h.city || b.city || 'Los Santos', motto: h.motto || b.department || '' };
    },
    grade(role) {
      if (!role) return '';
      if (role.governor) return /vice/i.test(role.gradeLabel || role.gradeName || '') ? 'Vice-Gouverneur' : 'Gouverneur';
      return (role.service && role.service.gradeLabel) || role.gradeLabel || '';
    },
    isManager(role) { return !!(role && (role.governor || (role.mcca && role.perms && role.perms.manage))); },

    /** SQL tolérant : renvoie [] si la table d'un autre domaine n'existe pas (encore). */
    async safeQuery(sql, params = []) {
      try { return await store.query(sql, params); } catch (e) {
        if (/ER_NO_SUCH_TABLE|doesn't exist|ER_BAD_FIELD_ERROR|Unknown column/i.test(String(e && (e.code || '') + ' ' + (e.message || e)))) return [];
        throw e;
      }
    },
    async safeOne(sql, params = []) { return (await lib.safeQuery(sql, params))[0] || null; },

    /** Fiche entreprise (métier ESX + registre si présent). null si le métier n'existe pas. */
    async company(job) {
      if (!job) return null;
      const jobs = await core.jobs();
      const j = jobs.get(job);
      const reg = await lib.safeOne('SELECT * FROM orion_companies WHERE job = ? AND deleted = 0', [job]);
      if (!j && !reg) return null;
      return {
        job, label: (reg && reg.label) || (j && j.label) || job, statut: (reg && reg.statut) || '', sector: (reg && reg.sector) || '',
        lawyer: (reg && reg.lawyer) || '', address: (reg && reg.address) || '', status: (reg && reg.status) || 'active',
        balance: j ? j.society_balance ?? null : null, employees: j ? j.employees || 0 : 0,
      };
    },
    /** Valide un métier passé par le client et renvoie la fiche (refus lisible sinon). */
    async business(jobParam) {
      const job = str(jobParam, 60, { required: true, label: 'Entreprise' });
      const c = await lib.company(job);
      if (!c) core.fail('Entreprise introuvable.');
      return c;
    },
    /** Patrons / co-patrons d'un métier. */
    async bosses(job) {
      const out = [];
      for (const e of await core.game.listEmployees(job)) {
        const r = await core.roleOf(e.identifier);
        if (r && r.boss && r.boss.job === job) out.push({ identifier: e.identifier, name: r.name, grade: e.grade });
      }
      return out.sort((a, b) => b.grade - a.grade);
    },
    async leader(job) { const b = await lib.bosses(job); return b[0] ? b[0].name : ''; },
    async notifyBosses(job, title, body, link = 'app:business.compliance') {
      for (const b of await lib.bosses(job)) await core.notify(b.identifier, title, body, { link, sms: true });
    },
    async personName(identifier) {
      if (!identifier) return '';
      const c = await core.game.getCharacter(identifier);
      return c ? `${c.firstname || ''} ${c.lastname || ''}`.trim() || identifier : identifier;
    },
    /** Agents M.C.C.A connus (métier du gouvernement + rôle mcca) avec leur identifiant de connexion. */
    async agents() {
      const job = core.cfg('Gov.job', 'gouvernement');
      const out = [];
      for (const e of await core.game.listEmployees(job)) {
        const r = await core.roleOf(e.identifier);
        if (!r || !(r.mcca || r.governor)) continue;
        const acc = core.ensureAccount ? await core.ensureAccount(r) : await store.findOne('orion_accounts', { identifier: e.identifier });
        out.push({ identifier: r.identifier, name: r.name, grade: lib.grade(r), handle: acc ? acc.handle : null });
      }
      return out.sort((a, b) => a.name.localeCompare(b.name));
    },
    async isAgent(identifier) {
      const r = await core.roleOf(identifier);
      return r && (r.mcca || r.governor) ? r : null;
    },
  };
  return lib;
}

/** Timestamp ms de début du jour (heure serveur). */
export function dayStart(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
export const fmtD = (t) => (t ? new Date(Number(t)).toLocaleDateString('fr-FR') : '—');
export const fmtMoney = (n) => `${new Intl.NumberFormat('fr-FR').format(Math.round(Number(n) || 0))} $`;
/** Date/heure « AAAA-MM-JJTHH:MM » ou ms -> ms (null si invalide). */
export function parseWhen(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?$/.exec(String(v || '').trim());
  if (!m) return null;
  return new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 12, m[5] ? +m[5] : 0).getTime();
}
