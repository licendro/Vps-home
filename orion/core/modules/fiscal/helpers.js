// Outils communs du domaine fiscal : configuration, entreprises imposables, destinataires des notifications.
import { computeRole } from '../../lib/roles.js';
import { weekOf, DAY } from '../../lib/util.js';
import { DEFAULT_SCALE } from './assess.js';

export const T = {
  decl: 'orion_tax_declarations', settings: 'orion_tax_settings', requests: 'orion_tax_setting_requests',
  assoc: 'orion_associations', settlements: 'orion_tax_settlements', books: 'orion_tax_books', rules: 'orion_tax_rules',
  docs: 'orion_biz_documents', subsidies: 'orion_subsidies', payments: 'orion_subsidy_payments', income: 'orion_treasury_income',
};

/** Montant en nombre (les SUM() MySQL reviennent en texte). */
export const n = (v) => (v === null || v === undefined || v === '' ? 0 : Number(v) || 0);

export function makeHelpers(core) {
  const { store } = core;
  const F = {};

  // ---- Configuration -------------------------------------------------------------------------
  F.treasury = () => String(core.cfg('Tax.treasury', 'gouvernement'));
  F.maxAmount = () => n(core.cfg('Tax.maxAmount', 1e9)) || 1e9;
  F.donationCap = () => {
    const v = core.cfg('Tax.donationCap', core.cfg('DonationCap', 0.6));
    return Number.isFinite(Number(v)) ? Math.max(0, Math.min(1, Number(v))) : 0.6;
  };
  F.redressCfg = () => {
    const r = core.cfg('Tax.redress', {}) || {};
    return {
      levels: r.levels ?? core.cfg('PenaltyLevels', [0.1, 0.5, 1, 2]),
      recidivismLevel: n(r.recidivismLevel ?? core.cfg('RecidivismLevel', 2)) || 2,
      recidivismWeeks: n(r.recidivismWeeks ?? core.cfg('RecidivismWeeks', 6)) || 6,
      banWeeks: r.banWeeks ?? core.cfg('BanWeeks', [0, 0, 3, 6]),
      gracePeriodUntil: r.gracePeriodUntil ?? core.cfg('GracePeriodUntil', null),
    };
  };
  F.assocRoles = () => {
    const r = core.cfg('Tax.associationRoles', core.cfg('AssociationRoles', null));
    const list = Array.isArray(r) ? r : r && typeof r === 'object' ? Object.values(r) : null;
    return list && list.length ? list.map(String) : ['Président', 'Membre du bureau', 'Trésorier', 'Fondateur'];
  };
  F.docKinds = () => {
    const base = { reminder: 'Rappel écrit', formal_notice: 'Mise en demeure', notice: 'Notification', letter: 'Courrier',
      warrant: 'Mandat', decision: 'Décision', other: 'Autre document' };
    const cfg = core.cfg('Docs.kinds', {}) || {};
    for (const [k, v] of Object.entries(cfg)) if (k in base && typeof v === 'string' && v) base[k] = v;
    return base;
  };
  F.allowedHosts = () => {
    const h = core.cfg('Docs.allowedHosts', null);
    const list = Array.isArray(h) ? h : h && typeof h === 'object' ? Object.values(h) : null;
    return list && list.length ? list.map((x) => String(x).toLowerCase()) : null;
  };

  /** Réglages par défaut tirés de Config.Tax (le barème validé en base prend le dessus). */
  F.defaultScale = () => {
    const c = core.cfg('Tax', {}) || {};
    const brackets = Array.isArray(c.brackets) && c.brackets.length
      ? c.brackets.map((b) => ({ upto: b && b.upto !== undefined && b.upto !== null ? Number(b.upto) : null, rate: n(b && b.rate) }))
      : DEFAULT_SCALE.brackets;
    const lf = c.lateFee || {};
    const mf = c.missingFine || {};
    return {
      day: Math.min(7, Math.max(1, n(c.day) || DEFAULT_SCALE.day)),
      mode: c.mode === 'progressive' ? 'progressive' : 'flat',
      rate: c.rate !== undefined && c.rate !== null ? Number(c.rate) : DEFAULT_SCALE.rate,
      brackets,
      lateFee: c.lateFee === false ? null : {
        firstRate: n(lf.firstRate ?? DEFAULT_SCALE.lateFee.firstRate), dailyRate: n(lf.dailyRate ?? DEFAULT_SCALE.lateFee.dailyRate),
        maxRate: n(lf.maxRate ?? DEFAULT_SCALE.lateFee.maxRate),
      },
      missingFine: {
        enabled: mf.enabled !== false, perDay: n(mf.perDay ?? DEFAULT_SCALE.missingFine.perDay),
        maxDays: mf.maxDays ? n(mf.maxDays) : null, procedureAfter: n(mf.procedureAfter ?? 7) || 7,
      },
    };
  };

  /** Barème en vigueur : Config.Tax, remplacé par le dernier barème validé par le Gouverneur. */
  F.settings = async () => {
    const row = await store.findOne(T.settings, { k: 'scale' });
    const s = { ...F.defaultScale(), ...((row && row.v) || {}) };
    s.donationCap = F.donationCap();
    return s;
  };
  F.saveSetting = async (k, v) => store.upsertBy(T.settings, { k }, { v });
  F.getSetting = async (k) => { const r = await store.findOne(T.settings, { k }); return r ? r.v : null; };

  // ---- Entreprises -----------------------------------------------------------------------------
  const flag = (m, k) => !!(m && (Array.isArray(m) ? m.includes(k) : m[k]));
  /** Métier soumis à l'impôt : ni ignoré, ni exempté, ni le gouvernement lui-même. */
  F.isTaxable = (job) => {
    if (!job) return false;
    if (job === core.cfg('Gov.job', 'gouvernement') || job === F.treasury()) return false;
    for (const p of ['Business.exempt', 'Business.ignored', 'Tax.exempt', 'IgnoredJobs']) if (flag(core.cfg(p, null), job)) return false;
    return true;
  };
  /** Entreprises imposables [{ job, label }] (métiers ESX), hors entreprises fermées au registre. */
  F.companies = async () => {
    const jobs = await core.jobs();
    const closed = new Set();
    try {
      const rows = await store.query("SELECT job FROM orion_companies WHERE deleted = 0 AND status NOT IN ('active', '')");
      for (const r of rows) closed.add(r.job);
    } catch { /* registre indisponible */ }
    return [...jobs.values()].filter((j) => F.isTaxable(j.name) && !closed.has(j.name))
      .map((j) => ({ job: j.name, label: j.label || j.name })).sort((a, b) => a.label.localeCompare(b.label, 'fr'));
  };
  F.jobLabel = async (job) => { const j = (await core.jobs()).get(job); return j ? j.label || j.name : job; };

  /** Personnes d'un métier dont le rôle satisfait `test(role)`. */
  F.peopleOf = async (job, test) => {
    const jobs = await core.jobs();
    const out = [];
    for (const ch of await core.game.listEmployees(job)) {
      const role = computeRole(ch, core.config, (name) => jobs.get(name) || null);
      if (role && test(role)) out.push(role.identifier);
    }
    return out;
  };
  /** Patron et co-patrons (connectés ou non) d'une entreprise. */
  F.bossesOf = (job) => F.peopleOf(job, (r) => r.boss && r.boss.job === job);
  F.governors = () => F.peopleOf(core.cfg('Governor.job', core.cfg('Gov.job', 'gouvernement')), (r) => r.governor);
  F.mccaWith = (perm) => F.peopleOf(core.cfg('Gov.job', 'gouvernement'), (r) => !r.governor && r.mcca && r.perms[perm]);

  F.notifyMany = async (ids, title, body, opts) => {
    for (const id of new Set(ids)) await core.notify(id, title, body, opts);
  };
  F.notifyBosses = async (job, title, body, opts = {}) => F.notifyMany(await F.bossesOf(job), title, body, opts);

  // ---- Semaines ------------------------------------------------------------------------------
  F.week = (t = core.now()) => weekOf(t);
  /** N dernières semaines (la plus récente d'abord), à partir de la semaine de t. */
  F.weeks = (count, t = core.now()) => Array.from({ length: count }, (_, i) => weekOf(t - i * 7 * DAY));

  return F;
}
