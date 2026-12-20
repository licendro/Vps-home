// Indice de conformité (port du « Score » de l'ancien fichier M.C.C.A) : 100 points, retraits motivés, note A/B/C/D.
// Lit les tables mcca / fiscal / registre si elles existent (tolère leur absence).
// Ne contient AUCUNE donnée de l'analyseur (score de risque, anomalies) : il peut être montré au patron.
import { DAY, parseYmd, addDays, weekOf } from '../../lib/util.js';
import { safeQuery, loadDeclarations, N, B } from './lib.js';

export const GRADE_LABELS = { A: 'Exemplaire', B: 'Fiable', C: 'À surveiller', D: 'Prioritaire' };

/** Charge en quelques requêtes groupées les données de conformité de toutes les entreprises (ou d'une liste). */
export async function loadComplianceData(core, jobs = null) {
  const { store, log } = core;
  const now = core.now();
  const since = now - 90 * DAY;
  const weeks = Number(core.cfg('Analyzer.compliance.weeks', 8)) || 8;
  const oldest = addDays(weekOf(now), -7 * weeks);
  const f = jobs && jobs.length ? { sql: ` AND job IN (${jobs.map(() => '?').join(',')})`, p: jobs } : { sql: '', p: [] };
  const [decls, controls, notices, sanctions, licences, sheets, companies] = await Promise.all([
    loadDeclarations(core, oldest, jobs),
    safeQuery(store, `SELECT number, job, kind, result, transmitted, at FROM orion_controls WHERE deleted = 0 AND at >= ?${f.sql} ORDER BY at DESC`, [since, ...f.p], log),
    safeQuery(store, `SELECT number, job, state, due_at FROM orion_notices WHERE deleted = 0 AND (state = 'open' OR created_at >= ?)${f.sql}`, [since, ...f.p], log),
    safeQuery(store, `SELECT number, job, amount, status, due_at FROM orion_sanctions WHERE deleted = 0 AND (status IN ('validated', 'paying') OR created_at >= ?)${f.sql}`, [since, ...f.p], log),
    safeQuery(store, `SELECT number, job, state, ends_at FROM orion_licences WHERE deleted = 0 AND (state <> 'expired' OR ends_at >= ?)${f.sql}`, [since, ...f.p], log),
    safeQuery(store, `SELECT job, late FROM orion_competition_sheets WHERE deleted = 0 AND created_at >= ?${f.sql}`, [since, ...f.p], log),
    safeQuery(store, `SELECT job, label, statut, sector, book_url FROM orion_companies WHERE deleted = 0${f.sql}`, [...f.p], log),
  ]);
  const by = (rows) => { const m = new Map(); for (const r of rows) { if (!m.has(r.job)) m.set(r.job, []); m.get(r.job).push(r); } return m; };
  return { now, decls: by(decls), controls: by(controls), notices: by(notices), sanctions: by(sanctions), licences: by(licences), sheets: by(sheets),
    companies: new Map(companies.map((c) => [c.job, c])) };
}

/** Impôt considéré impayé deux semaines après le lundi de la semaine déclarée (même règle que l'ancienne ressource). */
export const overdue = (d, now) => d.status !== 'paid' && d.tax + d.surcharge > 0 && now > parseYmd(d.week) + 14 * DAY;

const fmt = (n) => `${new Intl.NumberFormat('fr-FR').format(Math.round(Number(n) || 0))} $`;

/** Constats de conformité (factuels, sans l'analyseur) : comptabilité, activité, statut, impayés. */
export function complianceFindings({ company, decls, now, statusLimits }) {
  const out = [];
  const add = (level, text, statut = false) => out.push({ level, text, statut });
  const list = [...decls].sort((a, b) => b.week.localeCompare(a.week));
  if (!company || !company.book_url) add('warn', 'Aucune comptabilité transmise (lien du livre de comptes absent)');
  const last = list[0], prev = list[1];
  if (!last) add('warn', 'Aucune déclaration enregistrée');
  else {
    const rev = last.revenue;
    if (last.missing && last.status !== 'paid') add('bad', `Semaine du ${last.week} non déclarée`);
    if (rev === 0 && !last.missing) add('warn', 'Aucune activité déclarée la dernière semaine');
    const statut = (company && company.statut) || '';
    const limit = Number((statusLimits || {})[statut]);
    if (statut && Number.isFinite(limit) && limit > 0 && rev >= limit) add('bad', `${statut} avec ${fmt(rev)} de CA hebdomadaire (seuil ${fmt(limit)})`, true);
    if (rev > 0 && last.charges === 0) add('warn', "Aucune charge déclarée malgré un chiffre d'affaires");
    if (prev) {
      if (last.before < 0 && prev.before < 0) add('warn', 'Déficitaire deux semaines de suite');
      if (prev.revenue > 0 && rev < prev.revenue * 0.5) add('warn', `Chute du CA de ${Math.floor((1 - rev / prev.revenue) * 100)} % en une semaine`);
    }
  }
  const unpaid = list.find((d) => !d.missing && overdue(d, now));
  if (unpaid) add('bad', `Impôt de la semaine du ${unpaid.week} impayé`);
  return out;
}

/** Indice de conformité d'une entreprise : { score, grade, label, why: [{ pts, text }], findings } */
export function complianceOf(job, data, cfg) {
  const now = data.now;
  const company = data.companies.get(job) || null;
  const decls = data.decls.get(job) || [];
  let s = 100;
  const why = [];
  const minus = (n, text) => { if (n > 0) { s -= n; why.push({ pts: -n, text }); } };
  const weight = (at) => { const age = (now - (Number(at) || now)) / DAY; return age <= 30 ? 1 : age <= 60 ? 0.5 : 0.25; };

  for (const c of data.controls.get(job) || []) {
    const w = weight(c.at);
    if (c.result === 'Non conforme') minus(Math.round(15 * w), `Contrôle ${c.number} non conforme`);
    if (c.result === 'Avertissement') minus(Math.round(7 * w), `Avertissement au contrôle ${c.number}`);
    if (B(c.transmitted)) minus(Math.round(10 * w), `Contrôle ${c.number} transmis au LSPD / DOJ`);
  }
  for (const n of data.notices.get(job) || []) {
    if (n.state === 'failed') minus(15, `Mise en demeure ${n.number} non respectée`);
    else if (n.state === 'open' && Number(n.due_at) && Number(n.due_at) < now) minus(8, `Mise en demeure ${n.number} échue`);
  }
  for (const a of data.sanctions.get(job) || []) {
    if (a.status === 'validated' || a.status === 'paying') {
      const late = Number(a.due_at) && Number(a.due_at) < now;
      minus(late ? 15 : 5, `Amende ${a.number} impayée${late ? ' (en retard)' : ''}`);
    }
  }
  if (!company || !company.book_url) minus(10, 'Comptabilité non transmise');
  let unpaid = false, proc = false, lateDecl = 0, latePay = 0;
  for (const d of decls) {
    if (!d.missing && overdue(d, now)) unpaid = true;
    if (d.procedure && d.status !== 'paid') proc = true;
    if (d.missing) lateDecl++;
    if (d.surcharge > 0) latePay++;
  }
  if (unpaid) minus(15, 'Impôt impayé après échéance');
  if (proc) minus(10, 'Procédure de recouvrement engagée');
  minus(5 * Math.min(lateDecl, 2), 'Déclaration(s) en retard');
  minus(3 * Math.min(latePay, 3), 'Paiement(s) en retard');
  const findings = complianceFindings({ company, decls, now, statusLimits: cfg.statusLimits });
  // Les constats déjà comptés ci-dessus (comptabilité, impayé) ne sont pas retirés deux fois.
  for (const f of findings) {
    if (/^Aucune comptabilité|impayé$/.test(f.text)) continue;
    minus(f.statut ? 8 : 3, f.text);
  }
  for (const l of data.licences.get(job) || []) {
    if (l.state === 'withdrawn') minus(10, `Licence ${l.number} retirée`);
    else if (l.state === 'suspended') minus(8, `Licence ${l.number} suspendue`);
  }
  const lateSheets = (data.sheets.get(job) || []).filter((x) => B(x.late)).length;
  minus(3 * Math.min(lateSheets, 3), 'Fiche(s) de compétition hors délai');
  s = Math.max(0, Math.min(100, s));
  const g = (cfg.compliance && cfg.compliance.grades) || { A: 90, B: 75, C: 55 };
  const grade = s >= g.A ? 'A' : s >= g.B ? 'B' : s >= g.C ? 'C' : 'D';
  const openNotices = (data.notices.get(job) || []).filter((n) => n.state === 'open').length;
  const unpaidFines = (data.sanctions.get(job) || []).filter((a) => a.status === 'validated' || a.status === 'paying').reduce((t, a) => t + N(a.amount), 0);
  return { job, score: s, grade, label: GRADE_LABELS[grade], why, findings, openNotices, unpaidFines, book: !!(company && company.book_url) };
}
