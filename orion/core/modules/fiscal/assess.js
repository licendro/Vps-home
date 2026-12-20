// Règles de calcul fiscal PARTAGÉES par le serveur (core/modules/fiscal) et l'interface (web/src/apps/fiscal).
// Un seul fichier : le calcul en direct du formulaire est identique à celui qui fait foi côté serveur.
// Aucune dépendance (ni Node ni navigateur) : importable des deux côtés.
//
// Port fidèle de jdev_irs (Tax.Compute, Tax.Assess, Tax.SweepLateFees, Tax.SweepMissing, taxRedress).

export const DAY_MS = 86400000;

/** Jours de la semaine (index ISO : 1 = lundi ... 7 = dimanche). */
export const DAYS = ['', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

/** Réglages par défaut (écrasés par Config.Tax puis par le barème validé par le Gouverneur). */
export const DEFAULT_SCALE = {
  day: 1,
  mode: 'flat',
  rate: 0.5,
  brackets: [{ upto: 10000, rate: 0 }, { upto: 50000, rate: 10 }, { upto: 150000, rate: 20 }, { upto: null, rate: 30 }],
  lateFee: { firstRate: 5, dailyRate: 7, maxRate: 30 },
  missingFine: { enabled: true, perDay: 5000, maxDays: null, procedureAfter: 7 },
};

const num = (v, d = 0) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Number(v) : d);

/** Barème progressif : chaque tranche de bénéfice est taxée à son propre taux (en %). */
export function computeProgressive(profit, brackets) {
  profit = Math.max(0, Math.floor(num(profit)));
  let tax = 0, prev = 0;
  for (const b of brackets || []) {
    const upto = b && b.upto !== null && b.upto !== undefined && b.upto !== '' ? Number(b.upto) : null;
    const top = upto === null ? profit : Math.min(profit, upto);
    if (top > prev) tax += (top - prev) * num(b && b.rate) / 100;
    if (upto === null || profit <= upto) break;
    prev = upto;
  }
  return Math.floor(tax + 0.5);
}

/**
 * Calcul complet d'une déclaration :
 *   charges déductibles = total des charges - charges non déductibles
 *   bénéfice avant don  = CA - charges déductibles
 *   don retenu          = min(don, max(0, bénéfice avant don) x plafond)   (0 si l'association est liée à la direction)
 *   bénéfice imposable  = max(0, bénéfice avant don - don retenu)
 *   impôt               = taux unique ('flat') ou barème progressif ('progressive')
 * @param {{revenue, charges, nondeductible, donation}} a  montants entiers
 * @param {{mode, rate, brackets}} terms  réglages appliqués (en vigueur au dépôt)
 * @param {{donationCap?: number, linked?: boolean}} opts
 */
export function assessTax(a, terms = {}, { donationCap = 0.6, linked = false } = {}) {
  const revenue = Math.floor(num(a.revenue)), charges = Math.floor(num(a.charges));
  const nondeductible = Math.floor(num(a.nondeductible)), donation = Math.floor(num(a.donation));
  const deductible = charges - nondeductible;
  const before = revenue - deductible;
  const cap = Math.floor(Math.max(0, before) * num(donationCap, 0.6));
  const kept = linked ? 0 : Math.max(0, Math.min(donation, cap));
  const taxable = Math.max(0, before - kept);
  const mode = terms.mode === 'progressive' ? 'progressive' : 'flat';
  let tax, rate;
  if (mode === 'progressive') {
    tax = computeProgressive(taxable, terms.brackets);
    rate = taxable > 0 ? tax / taxable : 0;
  } else {
    rate = num(terms.rate, 0.5);
    tax = Math.floor(taxable * rate + 0.5);
  }
  return { deductible, before, cap, kept, excess: donation - kept, taxable, tax, mode, rate: Math.round(rate * 1e6) / 1e6, linked: !!linked };
}

/** Midi (heure locale) du jour de t : sert à compter des jours calendaires. */
export function noonOf(t) { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).getTime(); }
/** Nombre de jours calendaires entre deux instants (b - a). */
export function calendarDays(a, b) { return Math.round((noonOf(b) - noonOf(a)) / DAY_MS); }
/** Jour ISO de t : 1 = lundi ... 7 = dimanche. */
export function isoDay(t) { return ((new Date(t).getDay() + 6) % 7) + 1; }

/** Taux de majoration (en %) après `daysLate` jours : +first le lendemain, puis +daily par jour, plafonné à max. */
export function lateFeeRate(daysLate, fee) {
  if (!fee || daysLate < 1) return 0;
  const first = num(fee.firstRate, 5), daily = num(fee.dailyRate, 7), max = num(fee.maxRate, 30);
  return Math.min(first + (daysLate - 1) * daily, max);
}
/** Majoration en $ d'un impôt impayé déclaré il y a `daysLate` jours. */
export function lateSurcharge(tax, daysLate, fee) { return Math.floor(num(tax) * lateFeeRate(daysLate, fee) / 100); }

/** Amende pour défaut de déclaration après `daysLate` jours suivant l'échéance. */
export function missingFineAmount(daysLate, cfg) {
  if (!cfg || cfg.enabled === false || daysLate < 1) return 0;
  const days = cfg.maxDays ? Math.min(daysLate, num(cfg.maxDays, daysLate)) : daysLate;
  return num(cfg.perDay, 5000) * days;
}

/** Échéance d'une semaine fiscale (lundi AAAA-MM-JJ) : le jour de déclaration suivant, à midi. */
export function weekDeadline(week, day) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(week || ''));
  if (!m) return null;
  return new Date(+m[1], +m[2] - 1, +m[3] + 6 + num(day, 1), 12).getTime();
}

/** Reste à payer sur une déclaration : impôt + majoration (sauf déjà réglés) + redressement. */
export function amountDue(d) {
  if (!d) return 0;
  const base = d.base_paid ? 0 : Math.max(0, num(d.tax) + num(d.surcharge) - num(d.plan_paid));
  return Math.max(0, base + num(d.redress_due));
}

/** Valeur d'un niveau (1..4) dans une table Lua exportée (tableau 0-indexé ou objet { "1": ... }). */
export function levelValue(table, level) {
  if (!table) return undefined;
  if (Array.isArray(table)) return table[level - 1];
  return table[level] ?? table[String(level)];
}

/**
 * Amende de redressement : % de l'impôt éludé selon le niveau ; période d'adaptation (niveaux 1-2 au taux
 * du niveau 1) ; récidive = amende doublée.
 */
export function redressPenalty({ evaded, level, levels, grace = false, recidive = false }) {
  let rate = num(levelValue(levels, level));
  if (grace && level <= 2) rate = num(levelValue(levels, 1));
  const penalty = Math.floor(Math.max(0, evaded) * rate + 0.5) * (recidive ? 2 : 1);
  return { rate, penalty };
}

/** Lignes lisibles d'un barème : [{ from, to, rate }]. */
export function bracketRows(brackets) {
  let prev = 0;
  return (brackets || []).map((b) => {
    const to = b.upto === null || b.upto === undefined || b.upto === '' ? null : Number(b.upto);
    const row = { from: prev, to, rate: num(b.rate) };
    if (to !== null) prev = to;
    return row;
  });
}

/** Libellé d'une semaine fiscale : « semaine du 14/12/2026 ». */
export function weekLabel(week) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(week || ''));
  return m ? `semaine du ${m[3]}/${m[2]}/${m[1]}` : String(week || '—');
}

/** Libellés des statuts de déclaration (interface + 2ᵉ écran). */
export const TAX_STATUS = {
  declared: ['À payer', 'warn'],
  paying: ['Paiement en cours', 'info'],
  paid: ['Payé', 'ok'],
  reset: ['Remis à zéro', ''],
  missing: ['Non déclaré', 'bad'],
};

/** Statut affiché d'une déclaration (tient compte des défauts de déclaration et des redressements). */
export function taxStatusKey(d) {
  if (!d) return 'none';
  if (d.missing && d.status !== 'reset') return d.status === 'paid' ? 'missing_paid' : 'missing';
  return d.status;
}
