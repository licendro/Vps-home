// Module A — règles de détection sur les déclarations fiscales et score de risque 0-100.
// Fonctions PURES (aucun accès base) : testables et réutilisées par les tâches et les RPC.
import { mean, stdev, median, quantile } from '../../lib/util.js';
import { prevWeek } from './lib.js';

export const LEVELS = { critical: 'Critique', high: 'Élevé', medium: 'Moyen', low: 'Faible' };
export const RULES = {
  jump: 'Saut brutal',
  internal: 'Incohérence interne',
  sector: 'Marge hors secteur',
  charges: 'Charges gonflées',
  payroll: 'CA sans masse salariale',
  donation: 'Dons répétés / sous seuil',
  round: 'Chiffres ronds répétés',
  status: 'Statut juridique dépassé',
};
const METRIC = { revenue: "chiffre d'affaires", charges: 'charges', before: 'bénéfice' };

const fmt = (n) => `${new Intl.NumberFormat('fr-FR').format(Math.round(Number(n) || 0))} $`;
const pct = (r) => `${(r * 100).toFixed(1).replace('.', ',')} %`;
const usable = (d) => d && !d.missing;

/** Marge (bénéfice avant don / CA) cumulée sur les `n` semaines finissant à `week`. */
export function marginOf(decls, week, n = 4) {
  const from = prevWeek(week, n - 1);
  let rev = 0, prof = 0;
  for (const d of decls) if (usable(d) && d.week >= from && d.week <= week && d.revenue > 0) { rev += d.revenue; prof += d.before; }
  return rev > 0 ? prof / rev : null;
}

/** Dernière valeur connue (solde / effectif) au plus tard à `week`. */
function known(weeksData, week, field, maxBack = 2) {
  for (let i = 0; i <= maxBack; i++) {
    const w = weeksData.get(prevWeek(week, i));
    if (w && w[field] !== null && w[field] !== undefined) return Number(w[field]);
  }
  return null;
}

/**
 * Anomalies d'une entreprise pour une semaine.
 * @param {object} a { job, label, week, decls (toutes les déclarations du job, ordre chronologique), company { statut, sector },
 *                     weeksData Map(week -> { balance, employees }), peers [marges des autres entreprises du secteur],
 *                     newLicence bool, cfg (settings) }
 * @returns [{ rule, akey, level, title, details, metrics }]
 */
export function analyzeCompanyWeek(a) {
  const { week, cfg } = a;
  const out = [];
  const add = (rule, sub, level, title, details, metrics = {}) => out.push({ rule, akey: sub ? `${rule}:${sub}` : rule, level, title, details, metrics });
  const all = a.decls.filter((d) => d.week <= week);
  const d = all.find((x) => x.week === week);
  if (!usable(d)) return out;
  const prior = all.filter((x) => x.week < week && usable(x));

  // 1. Saut brutal (moyenne mobile 4 semaines ou écarts-types sur 12 semaines)
  const J = cfg.jump;
  const last4 = prior.slice(-4), last12 = prior.slice(-12);
  if (last4.length >= J.minHistory) {
    for (const m of ['revenue', 'charges', 'before']) {
      const x = d[m];
      const avg = mean(last4.map((p) => p[m]));
      const dev = x - avg;
      if (Math.abs(dev) < J.minAbs) continue;
      const rel = avg !== 0 ? Math.abs(dev) / Math.abs(avg) : Infinity;
      const sd = last12.length >= J.minSigmaPoints ? stdev(last12.map((p) => p[m])) : null;
      const z = sd ? Math.abs(x - mean(last12.map((p) => p[m]))) / sd : 0;
      if (rel * 100 > J.pct || z > J.sigma) {
        const sign = dev > 0 ? '+' : '−';
        add('jump', m, 'high', `Saut brutal du ${METRIC[m]} (${sign}${Number.isFinite(rel) ? Math.round(rel * 100) + ' %' : 'n.c.'})`,
          `${METRIC[m][0].toUpperCase() + METRIC[m].slice(1)} déclaré : ${fmt(x)} contre une moyenne de ${fmt(avg)} sur les 4 semaines précédentes`
          + (z > J.sigma ? ` (${z.toFixed(1).replace('.', ',')} écarts-types).` : '.'),
          { metric: m, value: x, average: Math.round(avg), deviationPct: Number.isFinite(rel) ? Math.round(rel * 1000) / 10 : null, sigma: sd ? Math.round(z * 10) / 10 : null });
      }
    }
  }

  // 2. Incohérences internes
  const I = cfg.internal, tol = I.tolerance;
  const expDed = d.charges - d.nondeductible;
  if (d.nondeductible > d.charges + tol) {
    add('internal', 'nondeductible', 'critical', 'Charges non déductibles supérieures au total des charges',
      `Non déductibles ${fmt(d.nondeductible)} pour ${fmt(d.charges)} de charges.`, { nondeductible: d.nondeductible, charges: d.charges });
  } else if (d.charges > 0 && d.nondeductible / d.charges > I.nondeductibleMaxRatio) {
    add('internal', 'ndcap', 'critical', 'Charges non déductibles au-delà du plafond',
      `${pct(d.nondeductible / d.charges)} des charges déclarées non déductibles (plafond ${pct(I.nondeductibleMaxRatio)}).`,
      { nondeductible: d.nondeductible, charges: d.charges, cap: I.nondeductibleMaxRatio });
  }
  if (Math.abs(d.deductible - expDed) > tol) {
    add('internal', 'deductible', 'critical', 'Charges déductibles incohérentes',
      `Charges déductibles ${fmt(d.deductible)} ≠ charges ${fmt(d.charges)} − non déductibles ${fmt(d.nondeductible)} (${fmt(expDed)}).`,
      { declared: d.deductible, expected: expDed });
  }
  const expBefore = d.revenue - (d.charges - d.nondeductible);
  if (Math.abs(d.before - expBefore) > tol) {
    add('internal', 'profit', 'critical', 'CA − charges ≠ bénéfice déclaré',
      `Bénéfice déclaré ${fmt(d.before)} au lieu de ${fmt(expBefore)} (CA ${fmt(d.revenue)} − charges déductibles ${fmt(d.charges - d.nondeductible)}).`,
      { declared: d.before, expected: expBefore, gap: d.before - expBefore });
  }
  const expTaxable = Math.max(0, d.before - d.kept);
  if (Math.abs(d.taxable - expTaxable) > tol) {
    add('internal', 'taxable', 'critical', 'Bénéfice imposable incohérent',
      `Imposable ${fmt(d.taxable)} au lieu de ${fmt(expTaxable)} (bénéfice ${fmt(d.before)} − don retenu ${fmt(d.kept)}).`,
      { declared: d.taxable, expected: expTaxable });
  }
  if (d.kept > d.donation + tol) {
    add('internal', 'donation', 'critical', 'Don retenu supérieur au don déclaré', `Don retenu ${fmt(d.kept)} pour un don de ${fmt(d.donation)}.`,
      { kept: d.kept, donation: d.donation });
  }
  // Bénéfice négatif répété alors que la trésorerie augmente
  const win = all.filter((x) => usable(x) && x.week > prevWeek(week, I.negativeWeeks)).slice(-I.negativeWeeks);
  const negatives = win.filter((x) => x.before < 0).length;
  if (d.before < 0 && negatives >= I.negativeMin) {
    const first = win[0].week;
    const b0 = known(a.weeksData, prevWeek(first, 1), 'balance', 1) ?? known(a.weeksData, first, 'balance', 0);
    const b1 = known(a.weeksData, week, 'balance', 1);
    if (b0 !== null && b1 !== null && b1 - b0 >= I.treasuryMinGain) {
      add('internal', 'treasury', 'critical', 'Pertes déclarées répétées et trésorerie en hausse',
        `${negatives} bénéfices négatifs sur ${win.length} semaines (cumul ${fmt(win.reduce((s, x) => s + Math.min(0, x.before), 0))}) alors que le compte société a gagné ${fmt(b1 - b0)}.`,
        { negatives, balanceFrom: b0, balanceTo: b1, gain: b1 - b0 });
    }
  }

  // 3. Marge hors secteur
  const S = cfg.sector;
  const peers = (a.peers || []).filter(Number.isFinite);
  const m = marginOf(all, week);
  if (m !== null && peers.length >= S.minPeers) {
    const q1 = quantile(peers, 0.25), q3 = quantile(peers, 0.75), med = median(peers), iqr = q3 - q1;
    const lo = q1 - S.iqrFactor * iqr, hi = q3 + S.iqrFactor * iqr;
    if ((m < lo || m > hi) && Math.abs(m - med) >= S.minGap) {
      add('sector', m > hi ? 'high' : 'low', 'medium', `Marge ${m > hi ? 'anormalement haute' : 'anormalement basse'} pour le secteur`,
        `Marge ${pct(m)} sur 4 semaines ; secteur « ${a.company.sector} » : médiane ${pct(med)}, quartiles ${pct(q1)} – ${pct(q3)} (${peers.length} entreprises).`,
        { margin: m, median: med, q1, q3, peers: peers.length });
    }
  }

  // 4. Charges gonflées plusieurs semaines consécutives
  const C = cfg.charges;
  const lastN = all.filter(usable).slice(-C.weeks);
  const consecutive = lastN.length === C.weeks && lastN[0].week === prevWeek(week, C.weeks - 1);
  if (consecutive && lastN.every((x) => (x.revenue > 0 ? x.charges / x.revenue > C.ratio : x.charges > 0))) {
    const r = d.revenue > 0 ? d.charges / d.revenue : null;
    add('charges', '', 'high', `Charges supérieures à ${pct(C.ratio)} du CA depuis ${C.weeks} semaines`,
      `Ratio charges / CA : ${lastN.map((x) => (x.revenue > 0 ? pct(x.charges / x.revenue) : 'CA nul')).join(' → ')}.`,
      { ratio: r, weeks: C.weeks, threshold: C.ratio });
  }

  // 5. CA sans masse salariale
  const P = cfg.payroll;
  const empNow = known(a.weeksData, week, 'employees', 1);
  if (last4.length >= J.minHistory && !a.newLicence) {
    const avg = mean(last4.map((p) => p.revenue));
    const growth = avg > 0 ? (d.revenue - avg) / avg : (d.revenue > 0 ? Infinity : 0);
    const empThen = known(a.weeksData, prevWeek(week, 4), 'employees', 2);
    if (growth * 100 > P.growthPct && d.revenue - avg >= P.minAbs && empNow !== null && empThen !== null && empNow <= empThen) {
      add('payroll', 'growth', 'high', `CA en hausse de ${Number.isFinite(growth) ? Math.round(growth * 100) + ' %' : 'n.c.'} sans nouvel employé`,
        `CA ${fmt(d.revenue)} contre ${fmt(avg)} en moyenne ; effectif ${empThen} → ${empNow}, aucune nouvelle licence.`,
        { revenue: d.revenue, average: Math.round(avg), employeesBefore: empThen, employeesNow: empNow });
    }
  }
  if (empNow !== null && d.revenue >= P.minAbs && (empNow === 0 || d.revenue / empNow > P.revenuePerEmployeeMax)) {
    add('payroll', 'ratio', empNow === 0 ? 'high' : 'medium', empNow === 0 ? 'Chiffre d\'affaires sans aucun employé' : 'CA par employé anormalement élevé',
      empNow === 0 ? `${fmt(d.revenue)} de CA déclaré sans employé enregistré.` : `${fmt(d.revenue / empNow)} de CA par employé (${empNow} employé(s), seuil ${fmt(P.revenuePerEmployeeMax)}).`,
      { revenue: d.revenue, employees: empNow, perEmployee: empNow ? Math.round(d.revenue / empNow) : null });
  }

  // 6. Dons répétés vers la même association / juste sous le seuil de contrôle
  const D = cfg.donation;
  if (d.donation > 0) {
    const winD = all.filter((x) => usable(x) && x.week > prevWeek(week, D.window));
    if (d.assoc && d.donation >= D.minAmount) {
      const same = winD.filter((x) => x.assoc === d.assoc && x.donation >= D.minAmount);
      if (same.length >= D.repeatCount) {
        add('donation', 'repeat', 'medium', `${same.length} dons importants vers la même association`,
          `${same.length} dons de plus de ${fmt(D.minAmount)} en ${D.window} semaines (total ${fmt(same.reduce((s, x) => s + x.donation, 0))}).`,
          { assoc: d.assoc, count: same.length, total: same.reduce((s, x) => s + x.donation, 0) });
      }
    }
    const lo = D.controlThreshold * (1 - D.band);
    const near = (x) => x.donation >= lo && x.donation < D.controlThreshold;
    if (D.controlThreshold > 0 && near(d)) {
      const n = winD.filter(near).length;
      if (n >= D.nearCount) {
        add('donation', 'threshold', 'medium', 'Dons répétés juste sous le seuil de contrôle',
          `${n} dons entre ${fmt(lo)} et ${fmt(D.controlThreshold)} sur ${D.window} semaines.`, { count: n, threshold: D.controlThreshold });
      }
    }
  }

  // 7. Chiffres ronds répétés
  const R = cfg.round;
  const isRound = (x) => x.revenue >= R.minRevenue && x.revenue % R.unit === 0 && x.charges % R.unit === 0;
  if (R.unit > 0 && isRound(d)) {
    const lastR = all.filter((x) => usable(x) && x.revenue > 0).slice(-R.window);
    const n = lastR.filter(isRound).length;
    if (n >= R.minCount) {
      add('round', '', 'medium', 'Montants systématiquement ronds',
        `${n} des ${lastR.length} dernières déclarations ont un CA et des charges multiples de ${fmt(R.unit)}.`, { count: n, window: lastR.length, unit: R.unit });
    }
  }

  // 8. Statut juridique : CA au-delà du seuil du statut
  const statut = (a.company && a.company.statut) || '';
  const limit = Number((cfg.statusLimits || {})[statut]);
  if (statut && Number.isFinite(limit) && limit > 0 && d.revenue >= limit) {
    add('status', '', 'high', `${statut} au-delà du seuil de CA`,
      `${fmt(d.revenue)} de CA hebdomadaire pour un statut « ${statut} » (seuil ${fmt(limit)}).`, { revenue: d.revenue, limit, statut });
  }
  return out;
}

/**
 * Score de risque 0-100 et facteurs lisibles.
 * @param anomalies  anomalies retenues de la semaine (hors « écartées »)
 * @param opts { missing: bool, recentWeeks: nombre de semaines avec anomalie parmi les 4 précédentes, cfg }
 */
export function riskScore(anomalies, { missing = false, recentWeeks = 0, cfg }) {
  const P = cfg.score.points;
  const factors = [];
  const seen = new Map();
  const sorted = [...anomalies].sort((x, y) => (P[y.level] || 0) - (P[x.level] || 0));
  for (const a of sorted) {
    const base = Number(P[a.level]) || 0;
    const n = seen.get(a.rule) || 0;
    seen.set(a.rule, n + 1);
    const pts = Math.round(n ? base / 2 : base);
    if (pts > 0) factors.push({ code: a.akey, rule: a.rule, label: a.title, level: a.level, points: pts });
  }
  if (missing) factors.push({ code: 'missing', rule: 'missing', label: 'Déclaration manquante ou hors délai', level: 'medium', points: Number(cfg.score.missing) || 0 });
  if (recentWeeks > 0) factors.push({ code: 'recurrence', rule: 'recurrence', label: `Anomalies déjà relevées ${recentWeeks} semaine(s) sur les 4 précédentes`, level: 'low', points: recentWeeks * (Number(cfg.score.recurrence) || 0) });
  const score = Math.max(0, Math.min(100, factors.reduce((s, f) => s + f.points, 0)));
  return { score, factors, level: riskLevel(score) };
}
export const riskLevel = (s) => (s >= 75 ? 'critical' : s >= 50 ? 'high' : s >= 25 ? 'medium' : 'low');
