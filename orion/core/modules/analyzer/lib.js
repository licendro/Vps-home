// Outils internes du domaine « analyzer » : lecture tolérante des tables des autres domaines,
// semaines, normalisation des déclarations, CSV, cache court.
import { addDays, parseYmd, weekOf, DAY } from '../../lib/util.js';

/** Valeurs par défaut (miroir de config/analyzer.lua) : la config Lua les remplace clé par clé. */
export const DEFAULTS = {
  jump: { pct: 60, sigma: 2, minAbs: 5000, minHistory: 3, minSigmaPoints: 5 },
  internal: { tolerance: 1, nondeductibleMaxRatio: 0.5, negativeWeeks: 3, negativeMin: 2, treasuryMinGain: 10000 },
  sector: { minPeers: 3, iqrFactor: 1.5, minGap: 0.15 },
  charges: { ratio: 0.85, weeks: 3 },
  payroll: { growthPct: 80, minAbs: 10000, revenuePerEmployeeMax: 150000 },
  donation: { window: 12, repeatCount: 4, minAmount: 5000, controlThreshold: 50000, band: 0.1, nearCount: 2 },
  round: { unit: 1000, window: 6, minCount: 4, minRevenue: 5000 },
  statusLimits: { 'Auto-entrepreneur': 10000, 'Micro-entreprise': 45000 },
  score: { points: { critical: 35, high: 20, medium: 10, low: 5 }, missing: 10, recurrence: 3, review: 40 },
  bank: {
    defaultHours: 72, maxHours: 336, maxDays: 90,
    reportThreshold: 10000, band: 0.25, structuringHours: 48, structuringCount: 3,
    roundTripHours: 72, roundTripRatio: 0.9, roundTripMin: 5000,
    cashKinds: ['cash', 'deposit', 'withdraw', 'depot', 'retrait', 'atm', 'especes'], cashRatio: 0.5, cashMin: 10000,
    nightStart: 0, nightEnd: 5, nightMin: 5000, nightCount: 3,
  },
  compliance: { weeks: 8, grades: { A: 90, B: 75, C: 55 } },
  cacheSec: 30,
};

function merge(def, over) {
  if (over === undefined || over === null) return def;
  if (Array.isArray(def)) return Array.isArray(over) ? over : (over && typeof over === 'object' ? Object.values(over) : def);
  if (def && typeof def === 'object') {
    const out = { ...def };
    if (over && typeof over === 'object') for (const k of Object.keys(over)) out[k] = k in def ? merge(def[k], over[k]) : over[k];
    return out;
  }
  const n = typeof def === 'number' ? Number(over) : over;
  return typeof def === 'number' && !Number.isFinite(n) ? def : n;
}
/** Configuration effective (défauts + Config.Analyzer). */
export function settings(core) {
  const raw = core.cfg('Analyzer', null);
  const s = merge(DEFAULTS, raw);
  // Les seuils de statut remplacent entièrement les valeurs par défaut quand ils sont configurés.
  if (raw && raw.statusLimits && typeof raw.statusLimits === 'object') s.statusLimits = { ...raw.statusLimits };
  return s;
}

/** Requête tolérante : renvoie [] si la table d'un autre domaine n'existe pas (encore) ou diffère du contrat. */
export async function safeQuery(store, sql, params = [], log) {
  try { return await store.query(sql, params); } catch (e) {
    const code = String((e && (e.code || e.message)) || e);
    if (!/NO_SUCH_TABLE|BAD_FIELD|doesn't exist|Unknown column/i.test(code) && log) log.warn(`[analyzer] ${code}`);
    return [];
  }
}

const N = (v) => (v === null || v === undefined || v === '' ? 0 : Number(v) || 0);
const B = (v) => v === 1 || v === true || v === '1';
export { N, B };

/** Déclaration (orion_tax_declarations) normalisée pour les calculs. */
export function normDecl(r) {
  return {
    id: r.id, job: r.job, job_label: r.job_label || r.job, week: String(r.week),
    revenue: N(r.revenue), charges: N(r.charges), nondeductible: N(r.nondeductible), deductible: N(r.deductible),
    before: N(r.before_donation), donation: N(r.donation), kept: N(r.donation_kept), assoc: r.assoc_id || null,
    taxable: N(r.taxable), tax: N(r.tax), rate: N(r.rate), surcharge: N(r.surcharge), mode: r.mode || '',
    missing: B(r.missing), procedure: B(r.procedure_flag), status: r.status || '',
    declared_at: r.declared_at === null || r.declared_at === undefined ? null : Number(r.declared_at),
    paid_at: r.paid_at === null || r.paid_at === undefined ? null : Number(r.paid_at),
  };
}

export const DECL_COLS = 'id, job, job_label, week, revenue, charges, nondeductible, deductible, before_donation, donation, donation_kept, assoc_id, taxable, tax, mode, rate, surcharge, missing, procedure_flag, status, declared_at, paid_at, updated_at';

/** Déclarations depuis `sinceWeek` (une par job et semaine : la plus récente), hors 'reset'. */
export async function loadDeclarations(core, sinceWeek, jobs = null) {
  const params = [sinceWeek];
  let filter = '';
  if (jobs && jobs.length) { filter = ` AND job IN (${jobs.map(() => '?').join(',')})`; params.push(...jobs); }
  const rows = await safeQuery(core.store,
    `SELECT ${DECL_COLS} FROM orion_tax_declarations WHERE deleted = 0 AND week >= ? AND status <> 'reset'${filter} ORDER BY week, updated_at`, params, core.log);
  const map = new Map();
  for (const r of rows) map.set(`${r.job}|${r.week}`, normDecl(r));
  return [...map.values()];
}

/** Liste de semaines (lundis) se terminant à `lastWeek` inclus, ordre chronologique. */
export function weekList(lastWeek, n) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) out.push(addDays(lastWeek, -7 * i));
  return out;
}
export const prevWeek = (w, n = 1) => addDays(w, -7 * n);
export const currentWeek = (core) => weekOf(core.now());
/** Dernière semaine déclarable (semaine précédente : les déclarations portent sur la semaine écoulée). */
export const lastClosedWeek = (core) => addDays(weekOf(core.now()), -7);

/** Échéance de déclaration d'une semaine : fin du jour `Tax.day` (1 = lundi) de la semaine suivante. */
export function declDeadline(core, week) {
  const day = Math.min(7, Math.max(1, Number(core.cfg('Tax.day', 1)) || 1));
  return parseYmd(addDays(week, 7 + day - 1)) + DAY / 2; // minuit le soir de l'échéance
}

/** Petit cache mémoire (TTL court). */
export function makeCache() {
  const m = new Map();
  return {
    async get(key, ttlMs, fn) {
      const c = m.get(key);
      const t = Date.now();
      if (c && t - c.at < ttlMs) return c.value;
      const value = await fn();
      m.set(key, { at: t, value });
      return value;
    },
    clear(prefix = '') { for (const k of [...m.keys()]) if (k.startsWith(prefix)) m.delete(k); },
  };
}

/** CSV (séparateur « ; », BOM UTF-8 pour Excel). columns = [{ key, label, get? }] */
export function toCsv(columns, rows) {
  const cell = (v) => {
    if (v === null || v === undefined) return '';
    let s = typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(Math.round(v * 10000) / 10000).replace('.', ',')) : String(v);
    if (/^[=+\-@]/.test(s) && typeof v !== 'number') s = "'" + s; // pas de formule injectée dans le tableur
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [columns.map((c) => cell(c.label)).join(';')];
  for (const r of rows) lines.push(columns.map((c) => cell(c.get ? c.get(r) : r[c.key])).join(';'));
  return '\uFEFF' + lines.join('\r\n');
}

/** Ratio sûr (null si dénominateur nul). */
export const ratio = (a, b) => (b ? a / b : null);
export const round = (x, d = 4) => (x === null || x === undefined || !Number.isFinite(x) ? null : Math.round(x * 10 ** d) / 10 ** d);
