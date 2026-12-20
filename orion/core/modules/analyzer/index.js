// Domaine « analyzer » : Financial Analyzer (module A déclarations, module B mouvements bancaires sous autorisation),
// statistiques entreprise / globales, score de risque, indice de conformité, tableaux de bord entreprise et gouvernement,
// autorisations d'accès bancaire délivrées par les juges. Voir ARCHITECTURE.md et docs/plan-v3/04_ANALYSEUR_FINANCIER_ORION.md.
//
// Confidentialité : rien de ce module (score de risque, anomalies, mouvements) n'est projeté sur le 2ᵉ écran
// (aucun core.mirror.register) ni renvoyé à un patron / citoyen. Le patron ne voit que SES chiffres et son indice de conformité.
import crypto from 'node:crypto';
import { str, int, id, oneOf, esc } from '../../lib/validate.js';
import { weekOf, DAY, addDays, median } from '../../lib/util.js';
import { isBossGrade } from '../../lib/roles.js';
import {
  settings, safeQuery, loadDeclarations, weekList, prevWeek, lastClosedWeek, makeCache, toCsv, round, ratio, N,
} from './lib.js';
import { analyzeCompanyWeek, riskScore, marginOf, RULES, LEVELS } from './rules.js';
import { detectStructuring, detectRoundTrips, detectCash, detectNight, realVsDeclared, buildGraph } from './bank.js';
import { loadComplianceData, complianceOf } from './compliance.js';
import { companyStats, globalStats } from './stats.js';

const PC_WEB = ['pc', 'web'];
const ALL = ['pc', 'tablet', 'web'];
const ANALYZER = 'mcca.analyzer';
const BANK = 'mcca.bank';
const STATS = 'mcca.view';
const WINDOWS = [4, 12, 26];
const STATUSES = ['new', 'reviewed', 'dismissed', 'transmitted'];
const STATUS_LABELS = { new: 'Nouvelle', reviewed: 'Examinée', dismissed: 'Écartée', transmitted: 'Transmise' };
const H = 3600000;

export default async function register(core) {
  const { store, log } = core;
  const cache = makeCache();
  const cfg = () => settings(core);
  const ttl = () => (Number(cfg().cacheSec) || 30) * 1000;
  const fmt = (n) => `${new Intl.NumberFormat('fr-FR').format(Math.round(Number(n) || 0))} $`;

  // =========================================================================================
  //  Données communes
  // =========================================================================================
  const excluded = () => ({ ...core.cfg('Business.exempt', {}), ...core.cfg('Business.ignored', {}) });

  async function companiesMap() {
    const rows = await safeQuery(store, 'SELECT job, label, statut, sector, status, book_url FROM orion_companies WHERE deleted = 0', [], log);
    return new Map(rows.map((r) => [r.job, r]));
  }

  /** Entreprises suivies (métiers du jeu non exemptés + fiches du registre) : Map(job -> { job, label }). */
  async function businessJobs(companies) {
    const ex = excluded();
    const out = new Map();
    for (const j of (await core.jobs()).values()) if (!ex[j.name]) out.set(j.name, { job: j.name, label: j.label || j.name });
    for (const c of (companies || await companiesMap()).values()) {
      if (ex[c.job]) continue;
      if (!out.has(c.job)) out.set(c.job, { job: c.job, label: c.label || c.job });
      else if (c.label) out.get(c.job).label = c.label;
    }
    return out;
  }

  /** Historique solde / effectif : Map(job -> Map(week -> { balance, employees })). */
  async function loadWeeksData(sinceWeek, jobs = null) {
    const params = [sinceWeek];
    let f = '';
    if (jobs && jobs.length) { f = ` AND job IN (${jobs.map(() => '?').join(',')})`; params.push(...jobs); }
    const rows = await store.query(`SELECT job, week, balance, employees FROM orion_analyzer_company_weeks WHERE deleted = 0 AND week >= ?${f} ORDER BY updated_at`, params);
    const m = new Map();
    for (const r of rows) {
      if (!m.has(r.job)) m.set(r.job, new Map());
      m.get(r.job).set(r.week, { balance: r.balance === null ? null : Number(r.balance), employees: r.employees === null ? null : Number(r.employees) });
    }
    return m;
  }

  /** Relevé hebdomadaire du solde et de l'effectif de chaque entreprise (FiveM). Une ligne par (job, semaine). */
  async function recordCompanyWeeks() {
    const week = weekOf(core.now());
    const jobs = await core.jobs(true);
    const treasury = core.cfg('Tax.treasury', 'gouvernement');
    const ex = excluded();
    const cur = new Map((await store.find('orion_analyzer_company_weeks', { week })).map((r) => [r.job, r]));
    let n = 0;
    for (const j of jobs.values()) {
      if (ex[j.name] && j.name !== treasury) continue;
      let employees = Number(j.employees);
      if (!Number.isFinite(employees) || employees <= 0) {
        try { employees = (await core.game.listEmployees(j.name)).length; } catch { employees = null; }
      }
      const balance = j.society_balance === null || j.society_balance === undefined ? null : Number(j.society_balance);
      const c = cur.get(j.name);
      if (c && Number(c.balance) === balance && Number(c.employees) === employees) continue;
      if (c) await store.update('orion_analyzer_company_weeks', c.id, { balance, employees, snap_at: core.now() });
      else await store.insert('orion_analyzer_company_weeks', { job: j.name, week, balance, employees, snap_at: core.now() });
      n++;
    }
    return n;
  }

  // =========================================================================================
  //  MODULE A — Analyse des déclarations
  // =========================================================================================
  /**
   * Analyse les semaines `weeks` pour les entreprises `jobs` (toutes si null) : anomalies + score de risque.
   * Une requête par source (déclarations, registre, historique, anomalies existantes, scores existants) : pas de N+1.
   */
  async function analyze({ jobs = null, weeks }) {
    const c = cfg();
    weeks = [...new Set(weeks)].sort();
    if (!weeks.length) return { analyzed: 0, anomalies: 0, weeks: [] };
    const since = prevWeek(weeks[0], 26);
    const [decls, companies, licRows] = await Promise.all([
      loadDeclarations(core, since),
      companiesMap(),
      safeQuery(store, 'SELECT job, issued_at FROM orion_licences WHERE deleted = 0 AND issued_at >= ?', [core.now() - 400 * DAY], log),
    ]);
    const weeksData = await loadWeeksData(prevWeek(since, 4));
    const byJob = new Map();
    for (const d of decls) { if (!byJob.has(d.job)) byJob.set(d.job, []); byJob.get(d.job).push(d); }
    for (const l of byJob.values()) l.sort((a, b) => a.week.localeCompare(b.week));
    const ex = excluded();
    const targets = (jobs || [...byJob.keys()]).filter((j) => !ex[j] && byJob.has(j));
    if (!targets.length) return { analyzed: 0, anomalies: 0, weeks };
    const licences = new Map();
    for (const l of licRows) { if (!licences.has(l.job)) licences.set(l.job, []); licences.get(l.job).push(Number(l.issued_at)); }

    // Anomalies et scores existants (semaines analysées + 4 semaines avant pour la récurrence)
    const from = prevWeek(weeks[0], 4);
    const ph = targets.map(() => '?').join(',');
    const existing = store.decodeAll('orion_financial_anomalies', await store.query(
      `SELECT * FROM orion_financial_anomalies WHERE deleted = 0 AND week >= ? AND week <= ? AND job IN (${ph}) ORDER BY created_at`, [from, weeks[weeks.length - 1], ...targets]));
    const exMap = new Map(); // job|week -> Map(akey -> [rows])
    const anomWeeks = new Map(); // job -> Set(weeks avec anomalie non écartée)
    for (const r of existing) {
      const k = `${r.job}|${r.week}`;
      if (!exMap.has(k)) exMap.set(k, new Map());
      const m = exMap.get(k);
      if (!m.has(r.akey)) m.set(r.akey, []);
      m.get(r.akey).push(r);
      if (r.status !== 'dismissed') { if (!anomWeeks.has(r.job)) anomWeeks.set(r.job, new Set()); anomWeeks.get(r.job).add(r.week); }
    }
    const wph = weeks.map(() => '?').join(',');
    const scoreRows = await store.query(`SELECT id, job, week, score, factors, anomalies FROM orion_risk_scores WHERE deleted = 0 AND week IN (${wph}) AND job IN (${ph})`, [...weeks, ...targets]);
    const scores = new Map();
    for (const r of scoreRows) {
      const k = `${r.job}|${r.week}`;
      if (scores.has(k)) await store.remove('orion_risk_scores', r.id); // doublon (réplication) : on garde le premier
      else scores.set(k, store.decode('orion_risk_scores', r));
    }

    // Marges de chaque entreprise par semaine (comparaison sectorielle)
    const sectorOf = (j) => ((companies.get(j) || {}).sector || '').trim();
    const marginsByWeek = new Map();
    for (const w of weeks) {
      const m = new Map();
      for (const [j, l] of byJob) if (!ex[j] && sectorOf(j)) { const v = marginOf(l, w); if (v !== null) m.set(j, v); }
      marginsByWeek.set(w, m);
    }

    let analyzed = 0, found = 0;
    for (const job of targets) {
      const list = byJob.get(job);
      const company = companies.get(job) || { job, statut: '', sector: '' };
      const label = (list[list.length - 1] && list[list.length - 1].job_label) || company.label || job;
      for (const week of weeks) {
        const decl = list.find((d) => d.week === week);
        if (!decl) continue;
        analyzed++;
        const sector = sectorOf(job);
        const peers = sector ? [...marginsByWeek.get(week)].filter(([j]) => j !== job && sectorOf(j) === sector).map(([, v]) => v) : [];
        const wStart = new Date(`${prevWeek(week, 4)}T00:00:00`).getTime();
        const wEnd = new Date(`${addDays(week, 7)}T00:00:00`).getTime();
        const newLicence = (licences.get(job) || []).some((t) => t >= wStart && t < wEnd);
        const anomalies = analyzeCompanyWeek({ job, label, week, decls: list, company, weeksData: weeksData.get(job) || new Map(), peers, newLicence, cfg: c });

        // Enregistrement des anomalies (le statut d'examen est conservé)
        const exs = exMap.get(`${job}|${week}`) || new Map();
        const kept = [];
        for (const a of anomalies) {
          const rows = exs.get(a.akey) || [];
          for (const dup of rows.slice(1)) await store.remove('orion_financial_anomalies', dup.id);
          const row = rows[0];
          const data = { job_label: label, rule: a.rule, level: a.level, title: a.title.slice(0, 200), details: a.details.slice(0, 1000), metrics: a.metrics };
          if (!row) await store.insert('orion_financial_anomalies', { job, week, akey: a.akey, status: 'new', comment: '', ...data });
          else if (row.level !== a.level || row.title !== data.title || row.details !== data.details) await store.update('orion_financial_anomalies', row.id, data);
          if (!row || row.status !== 'dismissed') kept.push(a);
          exs.delete(a.akey);
        }
        // Ce qui ne se déclenche plus (déclaration corrigée) disparaît s'il n'a pas encore été examiné.
        for (const rows of exs.values()) for (const r of rows) if (r.status === 'new') await store.remove('orion_financial_anomalies', r.id);
        found += anomalies.length;

        const aw = anomWeeks.get(job) || new Set();
        let recent = 0;
        for (let i = 1; i <= 4; i++) if (aw.has(prevWeek(week, i))) recent++;
        if (kept.length) aw.add(week); else aw.delete(week);
        anomWeeks.set(job, aw);
        const r = riskScore(kept, { missing: decl.missing, recentWeeks: recent, cfg: c });
        const cur = scores.get(`${job}|${week}`);
        const row = { score: r.score, factors: r.factors, level: r.level, anomalies: kept.length, computed_at: core.now() };
        if (!cur) await store.insert('orion_risk_scores', { job, week, ...row });
        else if (cur.score !== r.score || JSON.stringify(cur.factors) !== JSON.stringify(r.factors) || Number(cur.anomalies) !== kept.length) {
          await store.update('orion_risk_scores', cur.id, row);
        }
      }
    }
    cache.clear();
    await store.kvSet('analyzer.lastRun', { at: core.now(), weeks, jobs: jobs ? jobs.length : targets.length });
    return { analyzed, anomalies: found, weeks };
  }
  core.analyzer = { analyze, recordCompanyWeeks };

  // Nouvelle déclaration : analyse immédiate de l'entreprise concernée.
  core.on('tax.declared', async ({ declaration } = {}) => {
    if (!declaration || !declaration.job || !declaration.week) return;
    await analyze({ jobs: [declaration.job], weeks: [String(declaration.week)] });
  });
  core.on('tax.paid', async () => cache.clear());

  // Tâche hebdomadaire (FiveM = seule autorité d'écriture) : relevé solde / effectif, puis analyse de toutes les entreprises.
  core.every('analyzer-weekly', 3 * H, async () => {
    await recordCompanyWeeks();
    const w = lastClosedWeek(core);
    const done = await store.kvGet('analyzer.weekly');
    if (done === w) return;
    await analyze({ weeks: [prevWeek(w), w] });
    await store.kvSet('analyzer.weekly', w);
  }, 'fivem');

  // ---- Lecture : file des déclarations à vérifier ------------------------------------------------
  async function latestScoredWeek() {
    const w = await store.scalar('SELECT MAX(week) FROM orion_risk_scores WHERE deleted = 0 AND week <= ?', [weekOf(core.now())]);
    return w || lastClosedWeek(core);
  }
  const weekParam = (v) => {
    const s = str(v, 10);
    if (!s) return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) core.fail('Semaine invalide.');
    return weekOf(new Date(`${s}T12:00:00`).getTime());
  };
  const windowParam = (v, def = 12) => (v === undefined || v === null || v === '' ? def : oneOf(Number(v), WINDOWS, 'Période'));

  async function jobParam(v) {
    const job = str(v, 60, { required: true, label: 'Entreprise' });
    const companies = await companiesMap();
    const jobs = await businessJobs(companies);
    if (!jobs.has(job)) {
      const has = await safeQuery(store, 'SELECT 1 FROM orion_tax_declarations WHERE deleted = 0 AND job = ? LIMIT 1', [job], log);
      if (!has.length) core.fail('Entreprise inconnue.');
    }
    return { job, label: (jobs.get(job) || {}).label || job, company: companies.get(job) || null };
  }

  core.rpc('analyzer.overview', { need: ANALYZER, devices: PC_WEB }, async (ctx, p) => {
    const week = weekParam(p.week) || await latestScoredWeek();
    const review = Number(cfg().score.review) || 40;
    const scores = store.decodeAll('orion_risk_scores', await store.query(
      'SELECT * FROM orion_risk_scores WHERE deleted = 0 AND week = ? ORDER BY score DESC, job LIMIT 300', [week]));
    const decls = new Map((await loadDeclarations(core, week)).filter((d) => d.week === week).map((d) => [d.job, d]));
    const companies = await companiesMap();
    const prevScores = new Map((await store.query('SELECT job, score FROM orion_risk_scores WHERE deleted = 0 AND week = ?', [prevWeek(week)])).map((r) => [r.job, Number(r.score)]));
    const counts = await store.query("SELECT status, level, COUNT(*) AS n FROM orion_financial_anomalies WHERE deleted = 0 AND week >= ? GROUP BY status, level", [prevWeek(week, 3)]);
    const queue = scores.map((s) => {
      const d = decls.get(s.job);
      const c = companies.get(s.job) || {};
      return {
        job: s.job, label: (d && d.job_label) || c.label || s.job, sector: c.sector || '', statut: c.statut || '',
        score: s.score, level: s.level, previous: prevScores.has(s.job) ? prevScores.get(s.job) : null, anomalies: Number(s.anomalies) || 0,
        factors: (s.factors || []).slice(0, 4), toReview: s.score >= review,
        revenue: d ? d.revenue : null, charges: d ? d.charges : null, before: d ? d.before : null, tax: d ? d.tax : null, missing: d ? d.missing : null,
      };
    });
    const lastRun = await store.kvGet('analyzer.lastRun');
    return {
      week, weeks: (await store.query('SELECT DISTINCT week FROM orion_risk_scores WHERE deleted = 0 ORDER BY week DESC LIMIT 26')).map((r) => r.week),
      review, queue,
      toReview: queue.filter((q) => q.toReview).length,
      average: queue.length ? Math.round(queue.reduce((s, q) => s + q.score, 0) / queue.length) : null,
      counts: counts.map((r) => ({ status: r.status, level: r.level, n: Number(r.n) })),
      lastRun,
    };
  });

  core.rpc('analyzer.anomalies.list', { need: ANALYZER, devices: PC_WEB }, async (ctx, p) => {
    const where = ['deleted = 0']; const params = [];
    if (p.status) { where.push('status = ?'); params.push(oneOf(p.status, STATUSES, 'Statut')); }
    if (p.level) { where.push('level = ?'); params.push(oneOf(p.level, Object.keys(LEVELS), 'Niveau')); }
    if (p.rule) { where.push('rule = ?'); params.push(oneOf(p.rule, Object.keys(RULES), 'Règle')); }
    if (p.job) { where.push('job = ?'); params.push(str(p.job, 60)); }
    if (p.week) { where.push('week = ?'); params.push(weekParam(p.week)); }
    if (p.q) { const t = `%${str(p.q, 60)}%`; where.push('(job_label LIKE ? OR title LIKE ? OR job LIKE ?)'); params.push(t, t, t); }
    const rows = await store.query(`SELECT * FROM orion_financial_anomalies WHERE ${where.join(' AND ')}
      ORDER BY week DESC, FIELD(level, 'critical', 'high', 'medium', 'low'), created_at DESC LIMIT 400`, params);
    return store.decodeAll('orion_financial_anomalies', rows);
  });

  core.rpc('analyzer.anomalies.review', { need: ANALYZER, devices: PC_WEB }, async (ctx, p) => {
    const a = await store.get('orion_financial_anomalies', id(p.id));
    if (!a) core.fail('Anomalie introuvable.');
    const status = oneOf(p.status, STATUSES, 'Statut');
    const comment = str(p.comment, 1000, { multiline: true });
    if ((status === 'dismissed' || status === 'transmitted') && !comment) core.fail('Un commentaire est obligatoire pour écarter ou transmettre une anomalie.');
    const up = await store.update('orion_financial_anomalies', a.id, {
      status, comment: comment || a.comment, agent_identifier: ctx.identifier, agent_name: ctx.role.name, reviewed_at: core.now(),
    });
    await core.audit(ctx, 'analyzer_anomaly_review', { target: `${a.job_label || a.job} · ${a.week}`, details: `${a.title} → ${STATUS_LABELS[status]}${comment ? ` : ${comment}` : ''}`, refType: 'anomaly', refId: a.id });
    await analyze({ jobs: [a.job], weeks: [a.week] }); // le score tient compte des anomalies écartées
    return up;
  });

  core.rpc('analyzer.run', { need: ANALYZER, devices: PC_WEB, rate: 5 }, async (ctx, p) => {
    const n = windowParam(p.weeks, 4);
    const jobs = p.job ? [(await jobParam(p.job)).job] : null;
    const weeks = weekList(lastClosedWeek(core), n).concat([weekOf(core.now())]);
    const r = await analyze({ jobs, weeks });
    await core.audit(ctx, 'analyzer_run', { target: jobs ? jobs[0] : 'toutes les entreprises', details: `Analyse sur ${n} semaines : ${r.analyzed} déclarations, ${r.anomalies} anomalies` });
    return r;
  });

  core.rpc('analyzer.companies', { need: [ANALYZER, STATS], devices: PC_WEB }, async () => cache.get('companies', ttl(), async () => {
    const companies = await companiesMap();
    const jobs = await businessJobs(companies);
    const last = new Map((await store.query(
      'SELECT s.job, s.score, s.week FROM orion_risk_scores s JOIN (SELECT job, MAX(week) AS w FROM orion_risk_scores WHERE deleted = 0 GROUP BY job) m ON m.job = s.job AND m.w = s.week WHERE s.deleted = 0')).map((r) => [r.job, r]));
    return [...jobs.values()].map((j) => {
      const c = companies.get(j.job) || {};
      const s = last.get(j.job);
      return { job: j.job, label: j.label, sector: c.sector || '', statut: c.statut || '', score: s ? Number(s.score) : null, week: s ? s.week : null };
    }).sort((a, b) => a.label.localeCompare(b.label));
  }));

  core.rpc('analyzer.company', { need: ANALYZER, devices: PC_WEB }, async (ctx, p) => {
    const { job, label, company } = await jobParam(p.job);
    const n = windowParam(p.weeks, 12);
    const weeks = weekList(lastClosedWeek(core), n);
    const all = await loadDeclarations(core, prevWeek(weeks[0], 4));
    const companies = await companiesMap();
    const mine = all.filter((d) => d.job === job);
    const sector = (company && company.sector) || '';
    const byJob = new Map();
    for (const d of all) if (sector && (companies.get(d.job) || {}).sector === sector) { if (!byJob.has(d.job)) byJob.set(d.job, []); byJob.get(d.job).push(d); }
    const series = weeks.map((w) => {
      const d = mine.find((x) => x.week === w);
      const peerMargins = [...byJob].filter(([j]) => j !== job).map(([, l]) => marginOf(l, w)).filter((x) => x !== null);
      return {
        week: w, declared: !!d, missing: d ? d.missing : null,
        revenue: d ? d.revenue : null, charges: d ? d.charges : null, before: d ? d.before : null, tax: d ? d.tax : null, donation: d ? d.donation : null,
        margin: d ? round(ratio(d.before, d.revenue)) : null, chargesRatio: d ? round(ratio(d.charges, d.revenue)) : null,
        nondeductibleRatio: d ? round(ratio(d.nondeductible, d.charges)) : null, sectorMargin: round(median(peerMargins)),
      };
    });
    const scores = store.decodeAll('orion_risk_scores', await store.query(
      'SELECT * FROM orion_risk_scores WHERE deleted = 0 AND job = ? AND week >= ? ORDER BY week', [job, weeks[0]]));
    const anomalies = store.decodeAll('orion_financial_anomalies', await store.query(
      "SELECT * FROM orion_financial_anomalies WHERE deleted = 0 AND job = ? AND week >= ? ORDER BY week DESC, FIELD(level, 'critical', 'high', 'medium', 'low')", [job, weeks[0]]));
    const latest = scores[scores.length - 1] || null;
    const wd = (await loadWeeksData(weeks[0], [job])).get(job) || new Map();
    return {
      job, label, sector, statut: (company && company.statut) || '', weeks: series,
      scores: scores.map((s) => ({ week: s.week, score: s.score, level: s.level })),
      latest: latest ? { week: latest.week, score: latest.score, level: latest.level, factors: latest.factors || [] } : null,
      anomalies, history: weeks.map((w) => ({ week: w, ...(wd.get(w) || { balance: null, employees: null }) })),
    };
  });

  // =========================================================================================
  //  MODULE B — Mouvements bancaires sous autorisation d'un juge
  // =========================================================================================
  async function getInvestigation(invId) {
    const rows = await safeQuery(store, 'SELECT id, number, title, status, target_type, target_id, target_label, lead_identifier, confidential FROM orion_investigations WHERE deleted = 0 AND id = ?', [invId], log);
    const r = rows[0];
    if (!r) return null;
    return { ...r, confidential: r.confidential === 1 || r.confidential === true || r.confidential === '1' };
  }
  async function canSeeInvestigation(ctx, inv) {
    if (!inv.confidential || ctx.role.governor || ctx.role.judge || inv.lead_identifier === ctx.identifier || (ctx.role.perms || {}).manage) return true;
    const m = await safeQuery(store, 'SELECT 1 FROM orion_investigation_members WHERE deleted = 0 AND investigation_id = ? AND identifier = ? LIMIT 1', [inv.id, ctx.identifier], log);
    return m.length > 0;
  }
  async function openInvestigation(ctx, invId) {
    const inv = await getInvestigation(id(invId, "Dossier d'enquête"));
    if (!inv) core.fail("Dossier d'enquête introuvable.");
    if (inv.status === 'closed') core.fail("Le dossier d'enquête est clos : l'accès bancaire n'est plus possible.");
    if (!(await canSeeInvestigation(ctx, inv))) core.fail("Dossier d'enquête confidentiel : vous n'en êtes pas membre.");
    return inv;
  }
  async function resolveTarget(type, targetId) {
    const t = oneOf(type, ['person', 'business'], 'Type de cible');
    const tid = str(targetId, 100, { required: true, label: 'Cible' });
    if (t === 'business') {
      const j = (await core.jobs()).get(tid);
      const c = (await companiesMap()).get(tid);
      if (!j && !c) core.fail('Entreprise inconnue.');
      return { type: t, id: tid, label: (c && c.label) || (j && j.label) || tid };
    }
    const ch = await core.game.getCharacter(tid);
    if (!ch) core.fail('Personne introuvable.');
    return { type: t, id: tid, label: `${ch.firstname || ''} ${ch.lastname || ''}`.trim() || tid };
  }
  async function activeGrant(invId, type, targetId) {
    const r = await store.one(`SELECT * FROM orion_bank_access_grants WHERE deleted = 0 AND revoked = 0 AND expires_at > ?
      AND investigation_id = ? AND target_type = ? AND target_id = ? ORDER BY expires_at DESC LIMIT 1`, [core.now(), invId, type, targetId]);
    return store.decode('orion_bank_access_grants', r);
  }

  /**
   * Double verrou : (1) appareil PC Orion OS ou site M.C.C.A ; (2) autorisation active d'un juge pour CETTE cible
   * et CE dossier d'enquête (non expirée, non révoquée, dossier non clos). Sinon : refus, rien n'est renvoyé.
   */
  async function bankLock(ctx, p) {
    if (!PC_WEB.includes(ctx.device)) core.fail('Disponible uniquement sur un poste Orion OS ou le site M.C.C.A.', 'device');
    const inv = await openInvestigation(ctx, p.investigationId);
    const type = oneOf(p.targetType, ['person', 'business'], 'Type de cible');
    const tid = str(p.targetId, 100, { required: true, label: 'Cible' });
    const grant = await activeGrant(inv.id, type, tid);
    if (!grant) core.fail("Aucune autorisation d'accès bancaire active d'un juge pour cette cible dans ce dossier : transactions masquées.", 'forbidden');
    return { inv, grant, target: { type, id: tid, label: grant.target_label || tid } };
  }

  async function bankAnalysis(target, days) {
    const c = cfg().bank;
    const since = core.now() - days * DAY;
    const raw = await core.game.bankTx(target.type, target.id, since);
    const tx = raw.map((t) => ({ at: Number(t.at), amount: Number(t.amount) || 0, label: t.label || '', kind: t.kind || '', counterparty: t.counterparty || '' }))
      .filter((t) => Number.isFinite(t.at)).sort((a, b) => a.at - b.at);
    const weeks = weekList(weekOf(core.now()), Math.ceil(days / 7) + 1);
    let declared = null;
    if (target.type === 'business') {
      declared = new Map((await loadDeclarations(core, weeks[0], [target.id])).filter((d) => !d.missing).map((d) => [d.week, d.revenue]));
    }
    const detections = {
      structuring: detectStructuring(tx, c),
      roundTrips: detectRoundTrips(tx, c),
      cash: detectCash(tx, declared || new Map(), c),
      night: detectNight(tx, c),
    };
    const weekly = realVsDeclared(tx, weeks, declared);
    const totals = { in: tx.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0), out: tx.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0), count: tx.length };
    const gaps = weekly.filter((w) => w.declared !== null && w.delta !== null);
    return { tx, weeks, weekly, detections, totals, since,
      flags: detections.structuring.length + detections.roundTrips.length + detections.cash.length + detections.night.length,
      gap: gaps.length ? { real: gaps.reduce((s, w) => s + w.real, 0), declared: gaps.reduce((s, w) => s + w.declared, 0) } : null };
  }
  const daysParam = (v) => int(v === undefined || v === null || v === '' ? 30 : v, { min: 1, max: Number(cfg().bank.maxDays) || 90, label: 'Période (jours)' });
  const grantView = (g) => ({ id: g.id, number: g.number, judge_name: g.judge_name, expires_at: Number(g.expires_at), reason: g.reason });

  core.rpc('analyzer.bank.access', { need: BANK, devices: PC_WEB }, async (ctx, p) => {
    try {
      const { grant } = await bankLock(ctx, p);
      return { allowed: true, grant: grantView(grant) };
    } catch (e) {
      if (e && e.expose) return { allowed: false, reason: e.message };
      throw e;
    }
  });

  /** Cibles autorisées (actives) d'un dossier d'enquête. */
  core.rpc('analyzer.bank.targets', { need: BANK, devices: PC_WEB }, async (ctx, p) => {
    const inv = await openInvestigation(ctx, p.investigationId);
    const rows = await store.query('SELECT * FROM orion_bank_access_grants WHERE deleted = 0 AND revoked = 0 AND expires_at > ? AND investigation_id = ? ORDER BY expires_at DESC', [core.now(), inv.id]);
    return { investigation: { id: inv.id, number: inv.number, title: inv.title, status: inv.status }, grants: store.decodeAll('orion_bank_access_grants', rows) };
  });

  core.rpc('analyzer.bank.view', { need: BANK, devices: PC_WEB }, async (ctx, p) => {
    const { inv, grant, target } = await bankLock(ctx, p);
    const days = daysParam(p.days);
    const r = await bankAnalysis(target, days);
    const q = str(p.q, 80).toLowerCase();
    const minAmount = p.minAmount === undefined || p.minAmount === '' || p.minAmount === null ? 0 : int(p.minAmount, { max: 1e10, label: 'Montant minimum' });
    const searching = !!(q || minAmount);
    let tx = r.tx;
    if (searching) tx = tx.filter((t) => Math.abs(t.amount) >= minAmount && (!q || `${t.label} ${t.kind} ${t.counterparty}`.toLowerCase().includes(q)));
    await core.audit(ctx, searching ? 'bank_search' : 'bank_open', {
      target: `${target.label} (${target.type === 'business' ? 'entreprise' : 'personne'})`,
      details: `Dossier ${inv.number} · autorisation ${grant.number} · ${days} j${searching ? ` · recherche « ${q} » ≥ ${minAmount} $` : ''}`,
      refType: 'investigation', refId: inv.id,
    });
    return {
      investigation: { id: inv.id, number: inv.number, title: inv.title }, grant: grantView(grant), target, days,
      totals: r.totals, flags: r.flags, gap: r.gap, weekly: r.weekly, detections: r.detections,
      tx: tx.slice(-2000).reverse(), truncated: tx.length > 2000,
    };
  });

  async function graphFor(target, days) {
    const r = await bankAnalysis(target, days);
    const jobs = await core.jobs();
    const companies = await companiesMap();
    const nodeId = (type, x) => `${type === 'business' ? 'biz' : 'per'}:${x}`;
    const people = []; const links = [];
    const rootId = nodeId(target.type, target.id);
    const bizCfg = core.cfg('Business', {});
    const roleIn = (j, ch) => (j && isBossGrade(j, ch.grade, ch.grade_name, ch.grade_label, bizCfg) ? 'boss' : 'employee');
    if (target.type === 'business') {
      const j = jobs.get(target.id);
      for (const ch of (await core.game.listEmployees(target.id)).slice(0, 60)) {
        const kind = roleIn(j, ch);
        people.push({ id: nodeId('person', ch.identifier), label: `${ch.firstname} ${ch.lastname}`.trim(), type: kind });
        links.push({ from: nodeId('person', ch.identifier), to: rootId, label: kind === 'boss' ? 'dirige' : 'employé' });
      }
    } else {
      const ch = await core.game.getCharacter(target.id);
      const j = ch && jobs.get(ch.job);
      if (j && !excluded()[ch.job]) {
        people.push({ id: nodeId('business', ch.job), label: (companies.get(ch.job) || {}).label || j.label || ch.job, type: 'company' });
        links.push({ from: rootId, to: nodeId('business', ch.job), label: roleIn(j, ch) === 'boss' ? 'dirige' : 'employé' });
      }
    }
    const assocs = new Map((await safeQuery(store, 'SELECT id, name FROM orion_associations WHERE deleted = 0', [], log)).map((a) => [a.id, a.name]));
    const assocByName = new Map([...assocs].map(([k, v]) => [String(v).toLowerCase(), k]));
    const charCache = new Map();
    const distinct = [...new Set(r.tx.map((t) => t.counterparty).filter(Boolean))].slice(0, 200);
    for (const cp of distinct) {
      if (jobs.has(cp) || companies.has(cp) || assocs.has(cp) || assocByName.has(String(cp).toLowerCase())) continue;
      try { charCache.set(cp, await core.game.getCharacter(cp)); } catch { charCache.set(cp, null); }
    }
    const resolve = (cp) => {
      if (jobs.has(cp) || companies.has(cp)) return { id: nodeId('business', cp), label: (companies.get(cp) || {}).label || (jobs.get(cp) || {}).label || cp, type: 'company' };
      const aid = assocs.has(cp) ? cp : assocByName.get(String(cp).toLowerCase());
      if (aid) return { id: `asso:${aid}`, label: assocs.get(aid), type: 'association' };
      const ch = charCache.get(cp);
      if (ch) return { id: nodeId('person', cp), label: `${ch.firstname || ''} ${ch.lastname || ''}`.trim() || cp, type: 'person' };
      return { id: `ext:${cp}`, label: cp, type: 'external' };
    };
    const g = buildGraph({ target: { id: rootId, label: target.label }, tx: r.tx.filter((t) => t.counterparty && distinct.includes(t.counterparty)), resolve, people, links });
    // Dons déclarés vers des associations (entreprise) : arêtes « don »
    if (target.type === 'business') {
      const decl = await loadDeclarations(core, r.weeks[0], [target.id]);
      const by = new Map();
      for (const d of decl) if (d.assoc && d.donation > 0) by.set(d.assoc, (by.get(d.assoc) || 0) + d.donation);
      for (const [aid, amount] of by) {
        const nid = `asso:${aid}`;
        if (!g.nodes.find((n) => n.id === nid)) g.nodes.push({ id: nid, label: assocs.get(aid) || 'Association', type: 'association', volume: 0 });
        g.edges.push({ from: rootId, to: nid, amount, count: 0, kind: 'donation', label: 'dons déclarés' });
      }
    }
    return g;
  }

  core.rpc('analyzer.bank.graph', { need: BANK, devices: PC_WEB }, async (ctx, p) => {
    const { inv, grant, target } = await bankLock(ctx, p);
    const days = daysParam(p.days);
    const g = await graphFor(target, days);
    await core.audit(ctx, 'bank_graph', { target: target.label, details: `Dossier ${inv.number} · autorisation ${grant.number} · graphe des liens (${days} j)`, refType: 'investigation', refId: inv.id });
    return { target, ...g };
  });

  const TX_COLUMNS = [
    { key: 'at', label: 'Date', get: (t) => new Date(t.at).toLocaleString('fr-FR') },
    { key: 'amount', label: 'Montant ($)' }, { key: 'kind', label: 'Type' }, { key: 'label', label: 'Libellé' }, { key: 'counterparty', label: 'Contrepartie' },
  ];

  core.rpc('analyzer.bank.csv', { need: BANK, devices: PC_WEB, rate: 10 }, async (ctx, p) => {
    const { inv, grant, target } = await bankLock(ctx, p);
    const days = daysParam(p.days);
    const r = await bankAnalysis(target, days);
    const kind = p.kind === 'weekly' ? 'weekly' : 'tx';
    const csv = kind === 'weekly'
      ? toCsv([{ key: 'week', label: 'Semaine' }, { key: 'real', label: 'Entrées réelles ($)' }, { key: 'declared', label: 'CA déclaré ($)' }, { key: 'delta', label: 'Écart ($)' }, { key: 'deltaPct', label: 'Écart (%)' }, { key: 'outflow', label: 'Sorties ($)' }], r.weekly)
      : toCsv(TX_COLUMNS, r.tx);
    await core.audit(ctx, 'bank_export', { target: target.label, details: `Dossier ${inv.number} · autorisation ${grant.number} · export CSV ${kind === 'weekly' ? 'réel vs déclaré' : `${r.tx.length} mouvements`}`, refType: 'investigation', refId: inv.id });
    return { filename: `${inv.number}_${target.id}_${kind}.csv`.replace(/[^\w.-]+/g, '_'), csv };
  });

  /** Tableau HTML des preuves (rapport d'audit, instantané). Toutes les valeurs sont échappées. */
  function evidenceHtml({ inv, grant, target, days, r }) {
    const row = (cells) => `<tr>${cells.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`;
    const head = (cells) => `<tr>${cells.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>`;
    const dt = (t) => new Date(t).toLocaleString('fr-FR');
    const d = r.detections;
    let h = `<h2>Rapport d'audit — mouvements bancaires</h2>`
      + `<p><b>Dossier d'enquête :</b> ${esc(inv.number)} — ${esc(inv.title)}<br><b>Cible :</b> ${esc(target.label)} (${target.type === 'business' ? 'entreprise' : 'personne'})`
      + `<br><b>Autorisation :</b> ${esc(grant.number)} délivrée par ${esc(grant.judge_name)}, valable jusqu'au ${esc(dt(Number(grant.expires_at)))}`
      + `<br><b>Période analysée :</b> ${days} jours · ${r.totals.count} mouvements · entrées ${esc(fmt(r.totals.in))} · sorties ${esc(fmt(r.totals.out))}</p>`;
    h += `<h3>Écart réel / déclaré par semaine</h3><table><thead>${head(['Semaine', 'Entrées réelles', 'CA déclaré', 'Écart', 'Écart %'])}</thead><tbody>`
      + r.weekly.map((w) => row([w.week, fmt(w.real), w.declared === null ? '—' : fmt(w.declared), w.delta === null ? '—' : fmt(w.delta), w.deltaPct === null ? '—' : `${w.deltaPct} %`])).join('') + '</tbody></table>';
    h += `<h3>Fractionnement (${d.structuring.length})</h3>` + (d.structuring.length ? `<table><thead>${head(['Du', 'Au', 'Sens', 'Nombre', 'Total'])}</thead><tbody>`
      + d.structuring.map((s) => row([dt(s.from), dt(s.to), s.direction === 'in' ? 'Entrées' : 'Sorties', s.count, fmt(s.total)])).join('') + '</tbody></table>' : '<p>Aucun.</p>');
    h += `<h3>Allers-retours (${d.roundTrips.length})</h3>` + (d.roundTrips.length ? `<table><thead>${head(['Contrepartie', 'Départ', 'Montant', 'Retour', 'Délai'])}</thead><tbody>`
      + d.roundTrips.map((x) => row([x.counterparty, dt(x.first.at), fmt(x.amount), fmt(x.returned), `${x.hours} h`])).join('') + '</tbody></table>' : '<p>Aucun.</p>');
    h += `<h3>Espèces vs CA déclaré (${d.cash.length})</h3>` + (d.cash.length ? `<table><thead>${head(['Semaine', 'Dépôts', 'Retraits', 'CA déclaré'])}</thead><tbody>`
      + d.cash.map((x) => row([x.week, fmt(x.deposits), fmt(x.withdrawals), x.declared === null ? '—' : fmt(x.declared)])).join('') + '</tbody></table>' : '<p>Aucun.</p>');
    h += `<h3>Opérations nocturnes répétées (${d.night.length})</h3>` + (d.night.length ? `<table><thead>${head(['Semaine', 'Nombre', 'Total'])}</thead><tbody>`
      + d.night.map((x) => row([x.week, x.count, fmt(x.total)])).join('') + '</tbody></table>' : '<p>Aucune.</p>');
    return h;
  }

  core.rpc('analyzer.bank.report', { need: BANK, devices: PC_WEB, rate: 10 }, async (ctx, p) => {
    const { inv, grant, target } = await bankLock(ctx, p);
    const days = daysParam(p.days);
    const r = await bankAnalysis(target, days);
    await core.audit(ctx, 'bank_report', { target: target.label, details: `Dossier ${inv.number} · autorisation ${grant.number} · rapport d'audit`, refType: 'investigation', refId: inv.id });
    return { title: `Rapport d'audit — ${target.label} — ${inv.number}`.slice(0, 200), html: evidenceHtml({ inv, grant, target, days, r }), refType: 'investigation', refId: inv.id };
  });

  // ---- Instantanés figés joints au dossier d'enquête ---------------------------------------------
  core.rpc('analyzer.snapshots.attach', { need: BANK, devices: PC_WEB, rate: 10 }, async (ctx, p) => {
    const { inv, grant, target } = await bankLock(ctx, p);
    const days = daysParam(p.days);
    const r = await bankAnalysis(target, days); // recalculé côté serveur : jamais de chiffres fournis par le client
    const title = str(p.title, 200) || `Preuves bancaires — ${target.label} (${days} j)`;
    const data = {
      frozenAt: core.now(), days, target, grant: grantView(grant), investigation: { id: inv.id, number: inv.number, title: inv.title },
      totals: r.totals, gap: r.gap, weekly: r.weekly, detections: r.detections, txCount: r.tx.length,
      tx: r.tx.slice(-500), html: evidenceHtml({ inv, grant, target, days, r }), note: str(p.note, 1000, { multiline: true }),
    };
    const hash = crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
    const snap = await store.insert('orion_analyzer_snapshots', {
      investigation_id: inv.id, grant_id: grant.id, kind: 'bank', target_type: target.type, target_id: target.id, target_label: target.label,
      title, data, hash, author_identifier: ctx.identifier, author_name: ctx.role.name,
    });
    await core.audit(ctx, 'bank_snapshot', { target: target.label, details: `Dossier ${inv.number} · instantané figé « ${title} » (empreinte ${hash.slice(0, 12)})`, refType: 'investigation', refId: inv.id });
    return { id: snap.id, title, hash, created_at: snap.created_at };
  });

  core.rpc('analyzer.snapshots.forInvestigation', { need: ['mcca.investigations', BANK], devices: PC_WEB }, async (ctx, p) => {
    const inv = await getInvestigation(id(p.investigationId, "Dossier d'enquête"));
    if (!inv) core.fail("Dossier d'enquête introuvable.");
    if (!(await canSeeInvestigation(ctx, inv))) core.fail("Dossier d'enquête confidentiel : vous n'en êtes pas membre.");
    const rows = await store.find('orion_analyzer_snapshots', { investigation_id: inv.id }, { order: 'created_at DESC', limit: 100 });
    return rows.map((s) => ({
      id: s.id, title: s.title, kind: s.kind, target_type: s.target_type, target_id: s.target_id, target_label: s.target_label, hash: s.hash,
      author_name: s.author_name, created_at: s.created_at,
      summary: s.data ? { days: s.data.days, totals: s.data.totals, gap: s.data.gap, flags: s.data.detections
        ? Object.fromEntries(Object.entries(s.data.detections).map(([k, v]) => [k, v.length])) : null } : null,
    }));
  });

  core.rpc('analyzer.snapshots.get', { need: ['mcca.investigations', BANK], devices: PC_WEB }, async (ctx, p) => {
    const s = await store.get('orion_analyzer_snapshots', id(p.id));
    if (!s) core.fail('Instantané introuvable.');
    const inv = await getInvestigation(s.investigation_id);
    if (inv && !(await canSeeInvestigation(ctx, inv))) core.fail("Dossier d'enquête confidentiel : vous n'en êtes pas membre.");
    await core.audit(ctx, 'bank_snapshot_open', { target: s.target_label, details: `Instantané « ${s.title} »`, refType: 'investigation', refId: s.investigation_id });
    return s;
  });

  // =========================================================================================
  //  Autorisations d'accès bancaire (juges) et demandes (agents M.C.C.A)
  // =========================================================================================
  const maxHours = () => Number(cfg().bank.maxHours) || 336;
  const hoursParam = (v) => int(v === undefined || v === null || v === '' ? cfg().bank.defaultHours : v, { min: 1, max: maxHours(), label: 'Durée (heures)' });

  async function judges() {
    const out = new Map();
    for (const j of core.cfg('Judges', []) || []) {
      try {
        for (const ch of await core.game.listEmployees(j.job)) if (!j.grades || j.grades.includes(ch.grade_name)) out.set(ch.identifier, ch);
      } catch { /* jeu indisponible */ }
    }
    return [...out.keys()];
  }

  core.rpc('analyzer.grants.list', { need: ['judge', BANK], devices: ALL }, async (ctx) => {
    if (!ctx.role.judge && !PC_WEB.includes(ctx.device)) core.fail('Disponible uniquement sur un poste Orion OS ou le site M.C.C.A.', 'device');
    const grants = store.decodeAll('orion_bank_access_grants', await store.query('SELECT * FROM orion_bank_access_grants WHERE deleted = 0 ORDER BY created_at DESC LIMIT 200'));
    const requests = await store.query("SELECT * FROM orion_bank_access_requests WHERE deleted = 0 ORDER BY status = 'pending' DESC, created_at DESC LIMIT 200");
    const now = core.now();
    return {
      grants: grants.map((g) => ({ ...g, expires_at: Number(g.expires_at), state: g.revoked ? 'revoked' : Number(g.expires_at) <= now ? 'expired' : 'active' })),
      requests: store.decodeAll('orion_bank_access_requests', requests),
      maxHours: maxHours(), defaultHours: cfg().bank.defaultHours,
    };
  });

  /** Dossiers d'enquête non clos (sélection dans les formulaires). Titre masqué si confidentiel et non membre. */
  core.rpc('analyzer.grants.investigations', { need: ['judge', BANK], devices: ALL }, async (ctx, p) => {
    if (!ctx.role.judge && !PC_WEB.includes(ctx.device)) core.fail('Disponible uniquement sur un poste Orion OS ou le site M.C.C.A.', 'device');
    const q = str(p.q, 60);
    const params = [];
    let f = '';
    if (q) { f = ' AND (number LIKE ? OR title LIKE ? OR target_label LIKE ?)'; params.push(`%${q}%`, `%${q}%`, `%${q}%`); }
    const rows = await safeQuery(store, `SELECT id, number, title, status, target_type, target_id, target_label, lead_identifier, confidential FROM orion_investigations
      WHERE deleted = 0 AND status <> 'closed'${f} ORDER BY created_at DESC LIMIT 100`, params, log);
    const out = [];
    for (const r of rows) {
      const inv = { ...r, confidential: r.confidential === 1 || r.confidential === true || r.confidential === '1' };
      const visible = await canSeeInvestigation(ctx, inv);
      if (!visible && !ctx.role.judge) continue;
      out.push({ id: inv.id, number: inv.number, status: inv.status, title: visible ? inv.title : 'Dossier confidentiel', target_type: inv.target_type, target_id: inv.target_id, target_label: inv.target_label, confidential: inv.confidential });
    }
    return out;
  });

  core.rpc('analyzer.grants.targets', { need: ['judge', BANK], devices: ALL }, async (ctx, p) => {
    const type = oneOf(p.type || 'business', ['person', 'business'], 'Type de cible');
    const q = str(p.q, 60).toLowerCase();
    if (type === 'business') {
      const jobs = await businessJobs();
      return [...jobs.values()].filter((j) => !q || j.label.toLowerCase().includes(q) || j.job.includes(q)).slice(0, 50).map((j) => ({ id: j.job, label: j.label }));
    }
    if (q.length < 2) return [];
    return (await core.game.searchCharacters(q, 25)).map((c) => ({ id: c.identifier, label: `${c.firstname} ${c.lastname}`.trim(), job: c.job }));
  });

  core.rpc('analyzer.grants.request', { need: BANK, devices: PC_WEB, rate: 10 }, async (ctx, p) => {
    const inv = await openInvestigation(ctx, p.investigationId);
    const target = await resolveTarget(p.targetType, p.targetId);
    const reason = str(p.reason, 1000, { required: true, label: 'Motif', multiline: true });
    const hours = hoursParam(p.hours);
    const dup = await store.one("SELECT id FROM orion_bank_access_requests WHERE deleted = 0 AND status = 'pending' AND investigation_id = ? AND target_type = ? AND target_id = ?", [inv.id, target.type, target.id]);
    if (dup) core.fail('Une demande est déjà en attente pour cette cible dans ce dossier.');
    const req = await store.insert('orion_bank_access_requests', {
      investigation_id: inv.id, investigation_number: inv.number, target_type: target.type, target_id: target.id, target_label: target.label,
      requester_identifier: ctx.identifier, requester_name: ctx.role.name, reason, hours, status: 'pending', decision_note: '',
    });
    await core.audit(ctx, 'bank_grant_request', { target: target.label, details: `Dossier ${inv.number} · ${hours} h · ${reason}`, refType: 'investigation', refId: inv.id });
    for (const j of await judges()) {
      await core.notify(j, "Demande d'accès bancaire", `${ctx.role.name} (M.C.C.A) demande l'accès aux mouvements de ${target.label} — dossier ${inv.number}.`, { link: 'app:justice.bankgrants', sms: true });
    }
    return req;
  });

  core.rpc('analyzer.grants.cancel', { need: BANK, devices: PC_WEB }, async (ctx, p) => {
    const r = await store.get('orion_bank_access_requests', id(p.id));
    if (!r || r.status !== 'pending') core.fail('Demande introuvable ou déjà traitée.');
    if (r.requester_identifier !== ctx.identifier && !(ctx.role.perms || {}).manage && !ctx.role.governor) core.fail('Seul le demandeur peut annuler sa demande.');
    const up = await store.update('orion_bank_access_requests', r.id, { status: 'cancelled', decided_at: core.now() }, { status: 'pending' });
    if (!up) core.fail('Demande déjà traitée.');
    await core.audit(ctx, 'bank_grant_request_cancel', { target: r.target_label, refType: 'investigation', refId: r.investigation_id });
    return up;
  });

  core.rpc('analyzer.grants.issue', { need: 'judge', devices: ALL, rate: 10 }, async (ctx, p) => {
    let req = null;
    if (p.requestId) {
      req = await store.get('orion_bank_access_requests', id(p.requestId));
      if (!req || req.status !== 'pending') core.fail('Demande introuvable ou déjà traitée.');
    }
    const inv = await getInvestigation(id(req ? req.investigation_id : p.investigationId, "Dossier d'enquête"));
    if (!inv) core.fail("Dossier d'enquête introuvable.");
    if (inv.status === 'closed') core.fail("Le dossier d'enquête est clos.");
    const target = await resolveTarget(req ? req.target_type : p.targetType, req ? req.target_id : p.targetId);
    const hours = hoursParam(p.hours ?? (req && req.hours));
    const reason = str(p.reason, 1000, { multiline: true }) || (req ? req.reason : '');
    if (!reason) core.fail('Motif obligatoire.');
    const grant = await store.insert('orion_bank_access_grants', {
      investigation_id: inv.id, investigation_number: inv.number, target_type: target.type, target_id: target.id, target_label: target.label,
      judge_identifier: ctx.identifier, judge_name: ctx.role.name, expires_at: core.now() + hours * H, revoked: false, reason,
      number: await store.nextNumber('ACB'), request_id: req ? req.id : null,
    });
    if (req) {
      await store.update('orion_bank_access_requests', req.id, { status: 'granted', judge_identifier: ctx.identifier, judge_name: ctx.role.name, decided_at: core.now(), grant_id: grant.id, decision_note: str(p.note, 1000, { multiline: true }) });
      await core.notify(req.requester_identifier, "Accès bancaire autorisé", `${ctx.role.name} a autorisé l'accès aux mouvements de ${target.label} (dossier ${inv.number}) pour ${hours} h.`, { link: 'app:mcca.analyzer?tab=bank' });
    }
    if (inv.lead_identifier && (!req || inv.lead_identifier !== req.requester_identifier)) {
      await core.notify(inv.lead_identifier, "Accès bancaire autorisé", `Autorisation ${grant.number} : ${target.label} — dossier ${inv.number}, ${hours} h.`, { link: 'app:mcca.analyzer?tab=bank' });
    }
    await core.audit(ctx, 'bank_grant_issue', { target: target.label, details: `${grant.number} · dossier ${inv.number} · ${hours} h · ${reason}`, refType: 'investigation', refId: inv.id });
    return grant;
  });

  core.rpc('analyzer.grants.refuse', { need: 'judge', devices: ALL }, async (ctx, p) => {
    const r = await store.get('orion_bank_access_requests', id(p.id));
    if (!r || r.status !== 'pending') core.fail('Demande introuvable ou déjà traitée.');
    const note = str(p.note, 1000, { required: true, label: 'Motif du refus', multiline: true });
    const up = await store.update('orion_bank_access_requests', r.id, { status: 'refused', judge_identifier: ctx.identifier, judge_name: ctx.role.name, decided_at: core.now(), decision_note: note }, { status: 'pending' });
    if (!up) core.fail('Demande déjà traitée.');
    await core.notify(r.requester_identifier, "Accès bancaire refusé", `${ctx.role.name} a refusé l'accès aux mouvements de ${r.target_label} : ${note}`, { link: 'app:justice.bankgrants' });
    await core.audit(ctx, 'bank_grant_refuse', { target: r.target_label, details: note, refType: 'investigation', refId: r.investigation_id });
    return up;
  });

  core.rpc('analyzer.grants.revoke', { need: 'judge', devices: ALL }, async (ctx, p) => {
    const g = await store.get('orion_bank_access_grants', id(p.id));
    if (!g) core.fail('Autorisation introuvable.');
    if (g.revoked) core.fail('Autorisation déjà révoquée.');
    const reason = str(p.reason, 500, { multiline: true });
    const up = await store.update('orion_bank_access_grants', g.id, { revoked: true, revoked_at: core.now(), revoked_by: ctx.role.name }, { revoked: false });
    if (!up) core.fail('Autorisation déjà révoquée.');
    await core.audit(ctx, 'bank_grant_revoke', { target: g.target_label, details: `${g.number}${reason ? ` : ${reason}` : ''}`, refType: 'investigation', refId: g.investigation_id });
    return up;
  });

  // Mandat DOJ avec accès aux transactions rattaché à une enquête : autorisation miroir (révoquée avec le mandat).
  core.on('warrant.created', async ({ warrant: w } = {}) => {
    if (!w || !(w.can_transactions === true || w.can_transactions === 1) || !w.investigation_id || w.revoked) return;
    if (await store.findOne('orion_bank_access_grants', { warrant_id: w.id })) return;
    const inv = await getInvestigation(w.investigation_id);
    if (!inv || inv.status === 'closed') return;
    await store.insert('orion_bank_access_grants', {
      investigation_id: inv.id, investigation_number: inv.number, target_type: w.target_type, target_id: w.target_id, target_label: w.target_label || w.target_id,
      judge_identifier: w.judge_identifier || '', judge_name: w.judge_name || '', expires_at: Number(w.expires_at), revoked: false,
      reason: `Mandat ${w.number}${w.reason ? ` : ${w.reason}` : ''}`.slice(0, 1000), number: w.number || await store.nextNumber('ACB'), warrant_id: w.id,
    });
  });
  core.on('warrant.revoked', async ({ warrant: w } = {}) => {
    if (!w) return;
    for (const g of await store.find('orion_bank_access_grants', { warrant_id: w.id, revoked: false })) {
      await store.update('orion_bank_access_grants', g.id, { revoked: true, revoked_at: core.now(), revoked_by: w.judge_name || 'Révocation du mandat' });
    }
  });

  // =========================================================================================
  //  Indice de conformité
  // =========================================================================================
  async function complianceAll() {
    return cache.get('compliance:all', ttl(), async () => {
      const companies = await companiesMap();
      const jobs = await businessJobs(companies);
      const data = await loadComplianceData(core);
      const c = cfg();
      return [...jobs.keys()].map((j) => complianceOf(j, data, c));
    });
  }
  async function complianceFor(job) {
    const data = await loadComplianceData(core, [job]);
    return complianceOf(job, data, cfg());
  }
  core.analyzer.compliance = complianceFor;

  core.rpc('analyzer.compliance', { need: STATS, devices: ALL }, async (ctx, p) => {
    const { job, label } = await jobParam(p.job);
    const r = await complianceFor(job);
    return { job, company: label, score: r.score, grade: r.grade, label: r.label, why: r.why, findings: r.findings, openNotices: r.openNotices, unpaidFines: r.unpaidFines, book: r.book };
  });
  core.rpc('analyzer.compliance.list', { need: STATS, devices: PC_WEB }, async () => {
    const companies = await companiesMap();
    const jobs = await businessJobs(companies);
    return (await complianceAll()).map((c) => ({ job: c.job, label: (jobs.get(c.job) || {}).label || c.job, score: c.score, grade: c.grade, gradeLabel: c.label,
      issues: c.why.length, openNotices: c.openNotices, unpaidFines: c.unpaidFines, book: c.book })).sort((a, b) => a.score - b.score || a.label.localeCompare(b.label));
  });

  // =========================================================================================
  //  Statistiques
  // =========================================================================================
  async function statsCompany(job, n, { withSector = true } = {}) {
    const weeks = weekList(lastClosedWeek(core), n);
    const [all, companies, jobs] = await Promise.all([loadDeclarations(core, weeks[0]), companiesMap(), core.jobs()]);
    const inWin = all.filter((d) => d.week <= weeks[weeks.length - 1]);
    const weeksData = await loadWeeksData(weeks[0], [job]);
    const labels = await businessJobs(companies);
    const compliance = await complianceFor(job);
    const s = companyStats(core, { job, label: (labels.get(job) || {}).label || job, weeks, all: withSector ? inWin : inWin.filter((d) => d.job === job), companies, weeksData, jobInfo: jobs.get(job) || null,
      compliance: { score: compliance.score, grade: compliance.grade, label: compliance.label, why: compliance.why, findings: compliance.findings } });
    return s;
  }

  async function statsGlobal(n) {
    return cache.get(`stats:global:${n}`, ttl(), async () => {
      const weeks = weekList(lastClosedWeek(core), n);
      const [all, companies, jobs, subsidies] = await Promise.all([
        loadDeclarations(core, prevWeek(weeks[0], 8)), companiesMap(), core.jobs(),
        safeQuery(store, 'SELECT job, amount, weeks, paid_weeks, status FROM orion_subsidies WHERE deleted = 0', [], log),
      ]);
      const labels = new Map([...(await businessJobs(companies)).values()].map((j) => [j.job, j.label]));
      const tJob = core.cfg('Tax.treasury', 'gouvernement');
      const tInfo = jobs.get(tJob);
      const hist = (await loadWeeksData(weeks[0], [tJob])).get(tJob) || new Map();
      const ex = excluded();
      return globalStats(core, {
        weeks, all: all.filter((d) => !ex[d.job]), companies, labels,
        subsidies: subsidies.map((s) => ({ ...s, amount: N(s.amount), paid_weeks: N(s.paid_weeks) })),
        treasury: { job: tJob, balance: tInfo ? tInfo.society_balance ?? null : null },
        treasuryHistory: weeks.map((w) => ({ week: w, balance: hist.has(w) ? hist.get(w).balance : null })),
        compliance: await complianceAll(),
      });
    });
  }

  core.rpc('analyzer.stats.company', { need: STATS, devices: PC_WEB }, async (ctx, p) => {
    const { job } = await jobParam(p.job);
    return statsCompany(job, windowParam(p.weeks, 12));
  });
  core.rpc('analyzer.stats.global', { need: STATS, devices: PC_WEB }, async (ctx, p) => statsGlobal(windowParam(p.weeks, 12)));

  core.rpc('analyzer.stats.csv', { need: STATS, devices: PC_WEB, rate: 10 }, async (ctx, p) => {
    const n = windowParam(p.weeks, 12);
    if (p.scope === 'company') {
      const { job, label } = await jobParam(p.job);
      const s = await statsCompany(job, n);
      const csv = toCsv([
        { key: 'week', label: 'Semaine' }, { key: 'revenue', label: 'CA' }, { key: 'charges', label: 'Charges' }, { key: 'nondeductible', label: 'Non déductibles' },
        { key: 'before', label: 'Bénéfice avant don' }, { key: 'donation', label: 'Dons' }, { key: 'taxable', label: 'Bénéfice imposable' }, { key: 'tax', label: 'Impôt' },
        { key: 'surcharge', label: 'Majoration' }, { key: 'margin', label: 'Marge' }, { key: 'chargesRatio', label: 'Charges / CA' }, { key: 'effectiveRate', label: 'Taux effectif' },
        { key: 'employees', label: 'Employés' }, { key: 'revenuePerEmployee', label: 'CA / employé' }, { key: 'balance', label: 'Solde société' },
        { key: 'declaredOnTime', label: 'Déclarée à temps', get: (r) => (r.declared ? (r.declaredOnTime ? 'oui' : 'non') : 'non déclarée') },
        { key: 'paidOnTime', label: 'Payée à temps', get: (r) => (r.declared ? (r.paidOnTime ? 'oui' : 'non') : '') },
      ], s.weeks);
      await core.audit(ctx, 'stats_export', { target: label, details: `Statistiques ${n} semaines (CSV)` });
      return { filename: `statistiques_${job}_${n}sem.csv`, csv };
    }
    const weeks = weekList(lastClosedWeek(core), n);
    const all = await loadDeclarations(core, weeks[0]);
    const companies = await companiesMap();
    const jobs = await businessJobs(companies);
    const comp = new Map((await complianceAll()).map((c) => [c.job, c]));
    const rows = [...jobs.values()].map((j) => {
      const l = all.filter((d) => d.job === j.job && !d.missing && d.week <= weeks[weeks.length - 1]);
      const t = (k) => l.reduce((s, d) => s + d[k], 0);
      const c = companies.get(j.job) || {};
      const cc = comp.get(j.job);
      return { job: j.job, label: j.label, sector: c.sector || '', statut: c.statut || '', declarations: l.length, revenue: t('revenue'), charges: t('charges'), before: t('before'),
        donation: t('donation'), tax: t('tax'), margin: round(ratio(t('before'), t('revenue'))), chargesRatio: round(ratio(t('charges'), t('revenue'))),
        effectiveRate: t('before') > 0 ? round(t('tax') / t('before')) : null, compliance: cc ? cc.score : null, grade: cc ? cc.grade : '' };
    });
    const csv = toCsv([
      { key: 'job', label: 'Métier' }, { key: 'label', label: 'Entreprise' }, { key: 'sector', label: 'Secteur' }, { key: 'statut', label: 'Statut' },
      { key: 'declarations', label: 'Déclarations' }, { key: 'revenue', label: 'CA' }, { key: 'charges', label: 'Charges' }, { key: 'before', label: 'Bénéfice avant don' },
      { key: 'donation', label: 'Dons' }, { key: 'tax', label: 'Impôt' }, { key: 'margin', label: 'Marge' }, { key: 'chargesRatio', label: 'Charges / CA' },
      { key: 'effectiveRate', label: 'Taux effectif' }, { key: 'compliance', label: 'Indice de conformité' }, { key: 'grade', label: 'Note' },
    ], rows);
    await core.audit(ctx, 'stats_export', { target: 'toutes les entreprises', details: `Statistiques globales ${n} semaines (CSV)` });
    return { filename: `statistiques_globales_${n}sem.csv`, csv };
  });

  // =========================================================================================
  //  Tableaux de bord
  // =========================================================================================
  /** Patron : SES chiffres sur 12 semaines et son indice de conformité. Jamais le score de risque ni les anomalies. */
  core.rpc('analyzer.business.dashboard', { need: 'boss', devices: ALL }, async (ctx) => {
    const job = ctx.role.boss.job;
    const s = await statsCompany(job, 12, { withSector: false });
    return {
      job, label: s.label, statut: s.statut, sector: s.sector,
      weeks: s.weeks.map((w) => ({
        week: w.week, declared: w.declared, missing: w.missing || false, status: w.status || null,
        revenue: w.revenue ?? null, charges: w.charges ?? null, before: w.before ?? null, donation: w.donation ?? null, taxable: w.taxable ?? null,
        tax: w.tax ?? null, surcharge: w.surcharge ?? null, margin: w.margin ?? null, chargesRatio: w.chargesRatio ?? null, effectiveRate: w.effectiveRate ?? null,
        declaredOnTime: w.declaredOnTime ?? null, paidOnTime: w.paidOnTime ?? null,
      })),
      totals: s.totals, averages: s.averages, evolution: s.evolution, punctuality: s.punctuality,
      employees: s.employees, revenuePerEmployee: s.revenuePerEmployee, balance: s.balance,
      compliance: s.compliance,
    };
  });

  /** Gouverneur : vue globale + trésorerie (résumé sur tablette). */
  core.rpc('analyzer.gov.dashboard', { need: 'governor', devices: ALL }, async (ctx, p) => {
    const g = await statsGlobal(windowParam(p.weeks, 12));
    const summary = {
      totals: g.totals, treasury: g.treasury, unpaid: { total: g.unpaid.total }, subsidies: g.subsidies, grades: g.grades, complianceAverage: g.complianceAverage,
      weeks: g.weeks.map((w) => ({ week: w.week, collected: w.collected, revenue: w.revenue })),
    };
    if (ctx.device === 'tablet') return { summary: true, ...summary };
    return { summary: false, ...g };
  });
}
