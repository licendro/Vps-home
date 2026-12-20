// Statistiques par entreprise et globales (calculs JS sur des données chargées en quelques requêtes groupées).
import { mean, stdev, median, quantile, sum, parseYmd, weekOf, DAY } from '../../lib/util.js';
import { ratio, round, declDeadline } from './lib.js';
import { overdue } from './compliance.js';

/** Indicateurs d'une déclaration. */
export function declMetrics(d) {
  return {
    margin: round(ratio(d.before, d.revenue)),
    chargesRatio: round(ratio(d.charges, d.revenue)),
    effectiveRate: d.before > 0 ? round(d.tax / d.before) : null,
  };
}

/** Ponctualité : déclaration avant l'échéance, paiement sans majoration dans la semaine qui suit. */
export function punctuality(core, d) {
  const dl = declDeadline(core, d.week);
  const declaredOnTime = !d.missing && d.declared_at !== null && d.declared_at <= dl;
  const paidOnTime = d.status === 'paid' && d.surcharge === 0 && (d.paid_at === null || d.paid_at <= dl + 7 * DAY);
  return { declaredOnTime, paidOnTime };
}

const pctChange = (a, b) => (b ? round((a - b) / Math.abs(b)) : null);

/**
 * Statistiques d'une entreprise sur `weeks` (liste de lundis).
 * all = toutes les déclarations des semaines (toutes entreprises) ; companies Map ; weeksData Map(job -> Map(week -> {balance, employees}))
 */
export function companyStats(core, { job, label, weeks, all, companies, weeksData, jobInfo, compliance }) {
  const mine = new Map(all.filter((d) => d.job === job).map((d) => [d.week, d]));
  const wd = weeksData.get(job) || new Map();
  const empNow = jobInfo && Number.isFinite(Number(jobInfo.employees)) ? Number(jobInfo.employees) : null;
  const series = weeks.map((w) => {
    const d = mine.get(w);
    const hist = wd.get(w) || {};
    const employees = hist.employees ?? (w === weeks[weeks.length - 1] ? empNow : null);
    if (!d) return { week: w, declared: false, employees, balance: hist.balance ?? null };
    const p = punctuality(core, d);
    return {
      week: w, declared: true, missing: d.missing, status: d.status,
      revenue: d.revenue, charges: d.charges, nondeductible: d.nondeductible, before: d.before, donation: d.donation, kept: d.kept,
      taxable: d.taxable, tax: d.tax, surcharge: d.surcharge, ...declMetrics(d),
      employees, revenuePerEmployee: employees ? Math.round(d.revenue / employees) : null, balance: hist.balance ?? null,
      declaredOnTime: p.declaredOnTime, paidOnTime: p.paidOnTime, overdue: overdue(d, core.now()),
    };
  });
  const decl = series.filter((s) => s.declared && !s.missing);
  const tot = (k) => sum(decl, (s) => s[k]);
  const revenue = tot('revenue'), before = tot('before'), tax = tot('tax');
  const last = decl[decl.length - 1], prev = decl[decl.length - 2];
  const declaredRows = series.filter((s) => s.declared);

  // Comparaison au secteur : marge et CA cumulés de chaque entreprise du même secteur sur la période
  const company = companies.get(job) || {};
  const sector = company.sector || '';
  const perJob = new Map();
  for (const d of all) {
    if (d.missing) continue;
    const e = perJob.get(d.job) || { revenue: 0, before: 0, tax: 0 };
    e.revenue += d.revenue; e.before += d.before; e.tax += d.tax;
    perJob.set(d.job, e);
  }
  const peers = [...perJob.entries()].filter(([j]) => sector && (companies.get(j) || {}).sector === sector);
  const margins = peers.map(([, e]) => ratio(e.before, e.revenue)).filter((x) => x !== null);
  const revs = peers.map(([, e]) => e.revenue);
  const rankBy = (list, val) => 1 + list.filter((x) => x > val).length;
  const myMargin = ratio(before, revenue);
  return {
    job, label, statut: company.statut || '', sector, weeks: series,
    totals: {
      revenue, charges: tot('charges'), nondeductible: tot('nondeductible'), before, donation: tot('donation'), taxable: tot('taxable'), tax,
      surcharge: sum(declaredRows, (s) => s.surcharge),
      margin: round(myMargin), chargesRatio: round(ratio(tot('charges'), revenue)), effectiveRate: before > 0 ? round(tax / before) : null,
    },
    averages: {
      revenue: round(mean(decl.map((s) => s.revenue)), 0), revenueSd: round(stdev(decl.map((s) => s.revenue)), 0),
      before: round(mean(decl.map((s) => s.before)), 0), beforeSd: round(stdev(decl.map((s) => s.before)), 0),
      tax: round(mean(decl.map((s) => s.tax)), 0),
    },
    evolution: last && prev ? { revenue: pctChange(last.revenue, prev.revenue), before: pctChange(last.before, prev.before), tax: pctChange(last.tax, prev.tax) } : null,
    employees: empNow, revenuePerEmployee: empNow && decl.length ? Math.round(revenue / decl.length / empNow) : null,
    balance: jobInfo ? jobInfo.society_balance ?? null : null,
    punctuality: {
      declared: declaredRows.length, expected: weeks.length,
      declaredOnTime: round(ratio(declaredRows.filter((s) => s.declaredOnTime).length, weeks.length)),
      paidOnTime: round(ratio(declaredRows.filter((s) => s.paidOnTime).length, declaredRows.filter((s) => s.tax > 0 || s.status === 'paid').length || 0)),
      surcharges: declaredRows.filter((s) => s.surcharge > 0).length,
      overdue: declaredRows.filter((s) => s.overdue).length,
    },
    sectorCompare: sector ? {
      sector, companies: peers.length,
      marginMedian: round(median(margins)), marginQ1: round(quantile(margins, 0.25)), marginQ3: round(quantile(margins, 0.75)),
      revenueMedian: round(median(revs), 0), revenueQ1: round(quantile(revs, 0.25), 0), revenueQ3: round(quantile(revs, 0.75), 0),
      rankRevenue: rankBy(revs, revenue), rankMargin: myMargin === null ? null : rankBy(margins, myMargin),
    } : null,
    rankRevenueGlobal: rankBy([...perJob.values()].map((e) => e.revenue), revenue), companiesGlobal: perJob.size,
    compliance: compliance || null,
  };
}

/** Statistiques globales (toutes entreprises). */
export function globalStats(core, { weeks, all, companies, subsidies, treasury, treasuryHistory, compliance, labels }) {
  const now = core.now();
  const inWeeks = new Set(weeks);
  const W = weeks.map((w) => ({ week: w, revenue: 0, before: 0, tax: 0, collected: 0, declarations: 0, onTime: 0 }));
  const idx = new Map(weeks.map((w, i) => [w, i]));
  const perJob = new Map();
  const bySector = new Map(), byStatut = new Map();
  let unpaid = 0; const debtors = new Map();
  for (const d of all) {
    if (d.status === 'paid' && d.paid_at) {
      const pw = weekOf(d.paid_at);
      if (idx.has(pw)) W[idx.get(pw)].collected += d.tax + d.surcharge;
    }
    if (overdue(d, now)) { unpaid += d.tax + d.surcharge; debtors.set(d.job, (debtors.get(d.job) || 0) + d.tax + d.surcharge); }
    if (!inWeeks.has(d.week)) continue;
    const w = W[idx.get(d.week)];
    w.declarations++;
    if (punctuality(core, d).declaredOnTime) w.onTime++;
    if (d.missing) continue;
    w.revenue += d.revenue; w.before += d.before; w.tax += d.tax;
    const e = perJob.get(d.job) || { job: d.job, label: labels.get(d.job) || d.job_label || d.job, revenue: 0, before: 0, tax: 0 };
    e.revenue += d.revenue; e.before += d.before; e.tax += d.tax;
    perJob.set(d.job, e);
  }
  for (const e of perJob.values()) {
    const c = companies.get(e.job) || {};
    for (const [map, key] of [[bySector, c.sector || 'Non renseigné'], [byStatut, c.statut || 'Non renseigné']]) {
      const g = map.get(key) || { key, companies: 0, revenue: 0, before: 0, tax: 0 };
      g.companies++; g.revenue += e.revenue; g.before += e.before; g.tax += e.tax;
      map.set(key, g);
    }
  }
  const jobs = [...perJob.values()].map((e) => ({ ...e, margin: round(ratio(e.before, e.revenue)) }));
  const top = (arr, k, n = 10) => [...arr].filter((x) => x[k] !== null).sort((a, b) => b[k] - a[k]).slice(0, n);
  const totalDecl = sum(W, (w) => w.declarations), totalOnTime = sum(W, (w) => w.onTime);
  const collected = sum(W, (w) => w.collected);
  const subsidiesPaid = sum(subsidies, (s) => s.amount * s.paid_weeks);
  const subsidiesWeekly = sum(subsidies.filter((s) => s.status === 'active'), (s) => s.amount);
  const comp = compliance || [];
  return {
    weeks: W.map((w) => ({ ...w, onTimeRate: round(ratio(w.onTime, w.declarations)) })),
    totals: {
      revenue: sum(W, (w) => w.revenue), before: sum(W, (w) => w.before), tax: sum(W, (w) => w.tax), collected,
      companies: perJob.size, declarations: totalDecl, onTimeRate: round(ratio(totalOnTime, totalDecl)),
      margin: round(ratio(sum(W, (w) => w.before), sum(W, (w) => w.revenue))),
    },
    bySector: [...bySector.values()].sort((a, b) => b.revenue - a.revenue).map((g) => ({ ...g, margin: round(ratio(g.before, g.revenue)) })),
    byStatut: [...byStatut.values()].sort((a, b) => b.revenue - a.revenue).map((g) => ({ ...g, margin: round(ratio(g.before, g.revenue)) })),
    rankings: {
      revenue: top(jobs, 'revenue'), margin: top(jobs.filter((j) => j.revenue > 0), 'margin'), tax: top(jobs, 'tax'),
      compliance: [...comp].sort((a, b) => a.score - b.score || a.job.localeCompare(b.job)).slice(0, 10)
        .map((c) => ({ job: c.job, label: labels.get(c.job) || c.job, score: c.score, grade: c.grade, label2: c.label })),
      complianceBest: [...comp].sort((a, b) => b.score - a.score || a.job.localeCompare(b.job)).slice(0, 10)
        .map((c) => ({ job: c.job, label: labels.get(c.job) || c.job, score: c.score, grade: c.grade })),
    },
    grades: ['A', 'B', 'C', 'D'].map((g) => ({ grade: g, count: comp.filter((c) => c.grade === g).length })),
    complianceAverage: comp.length ? Math.round(mean(comp.map((c) => c.score))) : null,
    unpaid: { total: unpaid, debtors: [...debtors.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([job, amount]) => ({ job, label: labels.get(job) || job, amount })) },
    subsidies: { paid: subsidiesPaid, weekly: subsidiesWeekly, active: subsidies.filter((s) => s.status === 'active').length, taxesCollected: collected,
      coverage: round(ratio(collected, subsidiesPaid)) },
    treasury: { job: treasury.job, balance: treasury.balance, history: treasuryHistory },
  };
}

export const ymdLabel = (w) => { const t = parseYmd(w); const d = new Date(t); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`; };
