// Tests du domaine « analyzer » : règles du module A, score, verrou du module B, détections bancaires,
// statistiques, indice de conformité, cloisonnement patron.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCore, fakeGame } from './helpers.js';
import { weekOf, addDays, parseYmd, DAY } from '../core/lib/util.js';
import { DEFAULTS, weekList } from '../core/modules/analyzer/lib.js';
import { analyzeCompanyWeek, riskScore } from '../core/modules/analyzer/rules.js';
import { detectStructuring, detectRoundTrips, detectNight, detectCash } from '../core/modules/analyzer/bank.js';

const LAST = addDays(weekOf(Date.now()), -7);
const WEEKS = weekList(LAST, 10);

/** Déclaration cohérente (mêmes formules que le moteur fiscal). */
function mk(job, week, { revenue, charges, nondeductible = 0, donation = 0, assoc = null, missing = false, ...over }) {
  const deductible = charges - nondeductible;
  const before = revenue - deductible;
  const kept = Math.min(donation, Math.floor(Math.max(0, before) * 0.6));
  const taxable = Math.max(0, before - kept);
  const tax = Math.floor(taxable * 0.5);
  return { job, job_label: job, week, revenue, charges, nondeductible, deductible, before, donation, kept, assoc, taxable, tax, missing, status: 'paid', surcharge: 0,
    declared_at: parseYmd(week) + 7 * DAY, paid_at: parseYmd(week) + 8 * DAY, ...over };
}
const toRow = (d) => ({
  job: d.job, job_label: d.job_label, week: d.week, revenue: d.revenue, charges: d.charges, nondeductible: d.nondeductible, deductible: d.deductible,
  before_donation: d.before, donation: d.donation, donation_kept: d.kept, assoc_id: d.assoc, taxable: d.taxable, tax: d.tax, mode: 'flat', rate: 0.5,
  surcharge: d.surcharge, missing: d.missing, procedure_flag: false, status: d.status, declared_by: 'x', declared_name: 'x', declared_at: d.declared_at, paid_at: d.paid_at,
});
const series = (job, fn) => WEEKS.map((w, i) => mk(job, w, fn(i, w)));
const wd = (entries) => new Map(entries);
const run = (decls, extra = {}) => analyzeCompanyWeek({ job: decls[0].job, label: decls[0].job, week: LAST, decls, company: { statut: '', sector: '' }, weeksData: new Map(), peers: [], cfg: DEFAULTS, ...extra });
const rules = (list) => list.map((a) => a.akey);
// CA « non ronds » et stables
const base = (i) => ({ revenue: 20130 + (i % 3) * 170, charges: 8070 + (i % 2) * 90 });

test('module A : chaque règle se déclenche sur un jeu synthétique', () => {
  // Rien d'anormal
  assert.deepEqual(rules(run(series('ok', base))), []);

  // Saut brutal
  const jump = run(series('j', (i) => (i === 9 ? { revenue: 65230, charges: 8110 } : base(i))));
  assert.ok(rules(jump).includes('jump:revenue'), 'saut du CA');
  assert.equal(jump.find((a) => a.akey === 'jump:revenue').level, 'high');

  // Incohérence interne : CA − charges ≠ bénéfice ; non déductibles > plafond
  const bad = series('i', base);
  bad[9] = { ...bad[9], before: bad[9].before - 5000 };
  assert.ok(rules(run(bad)).includes('internal:profit'));
  const nd = series('n', (i) => (i === 9 ? { revenue: 20130, charges: 8000, nondeductible: 6000 } : base(i)));
  assert.ok(rules(run(nd)).includes('internal:ndcap'));

  // Bénéfice négatif répété + trésorerie croissante
  const neg = series('neg', (i) => (i >= 7 ? { revenue: 10130, charges: 14070 } : base(i)));
  const balances = wd(WEEKS.map((w, i) => [w, { balance: 100000 + i * 20000, employees: 3 }]));
  const negA = run(neg, { weeksData: balances });
  assert.ok(rules(negA).includes('internal:treasury'));
  assert.equal(negA.find((a) => a.akey === 'internal:treasury').level, 'critical');

  // Marge hors secteur
  const sec = series('s', (i) => ({ revenue: 20130 + i * 7, charges: 1070 }));
  const secA = run(sec, { company: { statut: '', sector: 'restauration' }, peers: [0.3, 0.32, 0.28, 0.35] });
  assert.ok(rules(secA).includes('sector:high'));

  // Charges gonflées 3 semaines
  const ch = series('c', (i) => (i >= 7 ? { revenue: 20130, charges: 19070 } : base(i)));
  assert.ok(rules(run(ch)).includes('charges'));

  // CA sans masse salariale : hausse forte, effectif inchangé
  const pay = series('p', (i) => (i === 9 ? { revenue: 60130, charges: 9070 } : base(i)));
  const emp = wd(WEEKS.map((w) => [w, { balance: null, employees: 2 }]));
  assert.ok(rules(run(pay, { weeksData: emp })).includes('payroll:growth'));
  assert.ok(!rules(run(pay, { weeksData: emp, newLicence: true })).includes('payroll:growth'), 'une nouvelle licence explique la hausse');

  // Dons répétés vers la même association + juste sous le seuil
  const don = series('d', (i) => ({ ...base(i), revenue: 120130, donation: i >= 6 ? 6000 : 0, assoc: i >= 6 ? 'ASSO1' : null }));
  assert.ok(rules(run(don)).includes('donation:repeat'));
  const near = series('d2', (i) => ({ revenue: 200130, charges: 10070, donation: i === 5 || i === 9 ? 47000 : 0 }));
  assert.ok(rules(run(near)).includes('donation:threshold'));

  // Chiffres ronds répétés
  const rnd = series('r', (i) => ({ revenue: 30000 + (i % 2) * 5000, charges: 10000 }));
  assert.ok(rules(run(rnd)).includes('round'));

  // Statut juridique
  const st = run(series('st', base), { company: { statut: 'Auto-entrepreneur', sector: '' } });
  assert.ok(rules(st).includes('status'));
});

test('score de risque : borné, cohérent, facteurs lisibles', () => {
  const a = (rule, level) => ({ rule, akey: rule, level, title: rule });
  assert.equal(riskScore([], { cfg: DEFAULTS }).score, 0);
  const one = riskScore([a('jump', 'high')], { cfg: DEFAULTS });
  const two = riskScore([a('jump', 'high'), a('internal', 'critical')], { cfg: DEFAULTS });
  assert.equal(one.score, 20);
  assert.equal(two.score, 55);
  assert.equal(two.level, 'high');
  assert.equal(two.factors[0].rule, 'internal', 'facteur le plus lourd en premier');
  const many = riskScore([a('internal', 'critical'), { ...a('internal', 'critical'), akey: 'x' }, a('jump', 'high'), a('status', 'high'), a('sector', 'medium')], { cfg: DEFAULTS, missing: true, recentWeeks: 4 });
  assert.equal(many.score, 100);
  assert.equal(many.factors[1].points, 18, 'même règle répétée : moitié des points');
});

test('module B : détections fractionnement, aller-retour, nuit, espèces', () => {
  const t0 = new Date(`${LAST}T14:00:00`).getTime();
  const tx = [
    { at: t0, amount: 9500, kind: 'transfer', label: 'Virement', counterparty: 'char:x' },
    { at: t0 + 3600000, amount: 9200, kind: 'transfer', label: 'Virement', counterparty: 'char:y' },
    { at: t0 + 7200000, amount: 9900, kind: 'transfer', label: 'Virement', counterparty: 'char:z' },
    { at: t0 + 10 * 3600000, amount: -50000, kind: 'transfer', label: 'Prêt', counterparty: 'garage' },
    { at: t0 + 40 * 3600000, amount: 48500, kind: 'transfer', label: 'Remboursement', counterparty: 'garage' },
  ];
  const cfg = DEFAULTS.bank;
  const s = detectStructuring(tx, cfg);
  assert.equal(s.length, 1);
  assert.equal(s[0].count, 3);
  const rt = detectRoundTrips(tx, cfg);
  assert.equal(rt.length, 1);
  assert.equal(rt[0].counterparty, 'garage');
  assert.equal(rt[0].hours, 30);
  const night = [0, 1, 2].map((i) => ({ at: new Date(`${LAST}T02:00:00`).getTime() + i * DAY, amount: -8000, kind: 'transfer', label: '', counterparty: 'a' }));
  assert.equal(detectNight(night, cfg).length, 1);
  const cash = detectCash([{ at: t0, amount: 30000, kind: 'deposit', label: 'Dépôt espèces', counterparty: '' }], new Map([[LAST, 20000]]), cfg);
  assert.equal(cash.length, 1);
});

async function setup() {
  const game = fakeGame();
  for (const [name, label] of [['pizza', 'Pizza This'], ['taco', 'Taco Farmer'], ['noodle', 'Noodle Bar'], ['bean', 'Bean Machine']]) {
    game.addJob(name, label, [['employe', 'Employé'], ['patron', 'Patron']]);
    game.addChar(`char:${name}`, 'Emp', label, name, 0);
  }
  const t = await makeCore({ game });
  const { store } = t.core;
  const sectors = { burger: 'restauration', pizza: 'restauration', taco: 'restauration', noodle: 'restauration', bean: 'restauration', garage: 'automobile' };
  for (const [job, sector] of Object.entries(sectors)) {
    await store.upsertBy('orion_companies', { job }, { label: game.jobs.get(job).label, sector, statut: job === 'garage' ? 'Micro-entreprise' : 'Entreprise', book_url: 'https://docs.google.com/x' });
  }
  const add = async (d) => store.insert('orion_tax_declarations', toRow(d));
  // Restauration : marges ~ 30 % ; burger : marge 90 % et saut brutal la dernière semaine
  for (const job of ['pizza', 'taco', 'noodle', 'bean']) for (const d of series(job, (i) => ({ revenue: 30130 + i * 11, charges: 21070 + i * 3 }))) await add(d);
  for (const d of series('burger', (i) => (i === 9 ? { revenue: 90130, charges: 9070 } : { revenue: 30130 + i * 11, charges: 3070 }))) await add(d);
  // Garage : incohérence interne + micro-entreprise au-delà du seuil
  for (const d of series('garage', (i) => ({ revenue: 50130 + i * 9, charges: 20070 }))) await add(i9(d));
  function i9(d) { return d.week === LAST ? { ...d, before: d.before + 10000, taxable: d.taxable + 10000 } : d; }
  return t;
}

test('module A intégré : anomalies enregistrées, score, file à vérifier, examen', async () => {
  const t = await setup();
  try {
    const agent = t.as('char:agent', 'pc');
    const r = await agent('analyzer.run', { weeks: 4 });
    assert.ok(r.analyzed >= 24);
    const ov = await agent('analyzer.overview', { week: LAST });
    assert.equal(ov.week, LAST);
    const top = ov.queue[0];
    assert.ok(['garage', 'burger'].includes(top.job));
    const garage = ov.queue.find((q) => q.job === 'garage');
    assert.ok(garage.score >= 35 && garage.toReview);
    assert.ok(garage.factors.some((f) => f.rule === 'internal'));
    const pizza = ov.queue.find((q) => q.job === 'pizza');
    assert.equal(pizza.score, 0);

    const list = await agent('analyzer.anomalies.list', { job: 'burger', week: LAST });
    const keys = list.map((a) => a.akey);
    assert.ok(keys.includes('jump:revenue'));
    assert.ok(keys.includes('sector:high'), 'marge hors secteur (médiane du secteur restauration)');

    // Ré-analyse idempotente
    await agent('analyzer.run', { weeks: 4 });
    assert.equal((await agent('analyzer.anomalies.list', { job: 'burger', week: LAST })).length, list.length);

    // Écarter une anomalie : commentaire obligatoire, score recalculé à la baisse
    const before = (await agent('analyzer.overview', { week: LAST })).queue.find((q) => q.job === 'burger').score;
    const jump = list.find((a) => a.akey === 'jump:revenue');
    await assert.rejects(agent('analyzer.anomalies.review', { id: jump.id, status: 'dismissed' }), /commentaire/);
    const rev = await agent('analyzer.anomalies.review', { id: jump.id, status: 'dismissed', comment: 'Événement exceptionnel justifié' });
    assert.equal(rev.status, 'dismissed');
    assert.equal(rev.agent_name, 'Alice Agent');
    const after = (await agent('analyzer.overview', { week: LAST })).queue.find((q) => q.job === 'burger').score;
    assert.ok(after < before);

    // Événement tax.declared : analyse immédiate
    const nw = weekOf(Date.now());
    const d = await t.core.store.insert('orion_tax_declarations', toRow(mk('pizza', nw, { revenue: 200130, charges: 21070 })));
    await t.core.emit('tax.declared', { declaration: d });
    assert.ok((await agent('analyzer.anomalies.list', { job: 'pizza', week: nw })).some((a) => a.rule === 'jump'));

    // Tablette : bloqué
    await assert.rejects(t.as('char:agent', 'tablet')('analyzer.overview'), /poste Orion OS/);
    // Fiche entreprise
    const c = await agent('analyzer.company', { job: 'burger', weeks: 12 });
    assert.equal(c.weeks.length, 12);
    assert.ok(c.latest && c.latest.factors.length);
  } finally { await t.close(); }
});

test('module B : double verrou, autorisation du juge, enquête close, instantané', async () => {
  const t = await setup();
  try {
    const { store } = t.core;
    const inv = await store.insert('orion_investigations', { number: 'ENQ-2026-0001', title: 'Burger : flux suspects', status: 'open', target_type: 'business', target_id: 'burger', target_label: 'Burger Shot', lead_identifier: 'char:resp', lead_name: 'Rémi', confidential: false });
    const other = await store.insert('orion_investigations', { number: 'ENQ-2026-0003', title: 'Autre', status: 'open', target_type: 'business', target_id: 'garage', target_label: 'Garage', lead_identifier: 'char:resp', lead_name: 'Rémi', confidential: false });
    const t0 = Date.now() - 3 * DAY;
    for (const [dt, amount, cp] of [[0, 9500, 'char:x'], [1, 9200, 'char:y'], [2, 9800, 'char:z'], [5, -60000, 'garage'], [30, 58000, 'garage'], [40, -3000, 'char:employee']]) {
      t.game.bank.push({ owner_type: 'business', owner_id: 'burger', at: t0 + dt * 3600000, amount, kind: 'transfer', label: 'Virement', counterparty: cp });
    }
    const resp = t.as('char:resp', 'pc');
    const P = { investigationId: inv.id, targetType: 'business', targetId: 'burger' };

    await assert.rejects(resp('analyzer.bank.view', P), /Aucune autorisation/);
    assert.equal((await resp('analyzer.bank.access', P)).allowed, false);
    // Un agent sans le droit « bank » : refusé
    await assert.rejects(t.as('char:agent', 'pc')('analyzer.bank.view', P), /Accès refusé/);
    // Seul un juge délivre
    await assert.rejects(resp('analyzer.grants.issue', { ...P, hours: 24, reason: 'x' }), /Accès refusé/);

    // Demande de l'agent puis autorisation du juge (tablette)
    const req = await resp('analyzer.grants.request', { ...P, hours: 24, reason: 'Soupçon de fractionnement' });
    const judge = t.as('char:judge', 'tablet');
    const lst = await judge('analyzer.grants.list');
    assert.ok(lst.requests.some((r) => r.id === req.id && r.status === 'pending'));
    const grant = await judge('analyzer.grants.issue', { requestId: req.id });
    assert.equal(grant.judge_name, 'Judith Juge');
    assert.equal(grant.target_id, 'burger');

    // Tablette : refus même avec autorisation
    await assert.rejects(t.as('char:resp', 'tablet')('analyzer.bank.view', P), /poste Orion OS/);
    // Autorisation d'un autre dossier : refus
    await assert.rejects(resp('analyzer.bank.view', { ...P, investigationId: other.id }), /Aucune autorisation/);

    // PC + autorisation : OK
    const v = await resp('analyzer.bank.view', P);
    assert.equal(v.tx.length, 6);
    assert.equal(v.detections.structuring.length, 1);
    assert.equal(v.detections.roundTrips.length, 1);
    assert.ok(v.weekly.length >= 4);
    const web = await t.as('char:resp', 'web')('analyzer.bank.view', { ...P, q: 'virement', minAmount: 9000 });
    assert.equal(web.tx.length, 5);

    const g = await resp('analyzer.bank.graph', P);
    assert.ok(g.nodes.some((n) => n.id === 'biz:garage' && n.type === 'company'));
    assert.ok(g.edges.some((e) => e.from === 'biz:burger' && e.to === 'biz:garage' && e.amount === 60000));
    assert.ok(g.nodes.some((n) => n.id === 'per:char:boss' && n.type === 'boss'));

    const rep = await resp('analyzer.bank.report', P);
    assert.match(rep.html, /Fractionnement \(1\)/);
    const csv = await resp('analyzer.bank.csv', P);
    assert.match(csv.csv, /Contrepartie/);

    const snap = await resp('analyzer.snapshots.attach', { ...P, title: 'Preuves initiales' });
    assert.equal(snap.hash.length, 64);
    const snaps = await resp('analyzer.snapshots.forInvestigation', { investigationId: inv.id });
    assert.equal(snaps.length, 1);
    assert.equal(snaps[0].summary.flags.structuring, 1);

    const logs = await resp('audit.list');
    for (const a of ['bank_open', 'bank_search', 'bank_graph', 'bank_export', 'bank_report', 'bank_snapshot', 'bank_grant_issue', 'bank_grant_request']) {
      assert.ok(logs.some((l) => l.action === a), `audit ${a}`);
    }

    // Enquête close : refus
    await store.update('orion_investigations', inv.id, { status: 'closed' });
    await assert.rejects(resp('analyzer.bank.view', P), /clos/);
    await store.update('orion_investigations', inv.id, { status: 'open' });
    assert.ok(await resp('analyzer.bank.view', P));

    // Révocation : refus
    await judge('analyzer.grants.revoke', { id: grant.id, reason: 'Fin de la mesure' });
    await assert.rejects(resp('analyzer.bank.view', P), /Aucune autorisation/);

    // Autorisation expirée : refus
    const g2 = await judge('analyzer.grants.issue', { ...P, hours: 1, reason: 'Courte' });
    await store.update('orion_bank_access_grants', g2.id, { expires_at: Date.now() - 1000 });
    await assert.rejects(resp('analyzer.bank.view', P), /Aucune autorisation/);
  } finally { await t.close(); }
});

test('statistiques, conformité, cloisonnement patron, tableau de bord gouverneur', async () => {
  const t = await setup();
  try {
    const agent = t.as('char:agent', 'pc');
    const s = await agent('analyzer.stats.company', { job: 'pizza', weeks: 4 });
    const last4 = WEEKS.slice(-4).map((w, k) => ({ revenue: 30130 + (6 + k) * 11, charges: 21070 + (6 + k) * 3 }));
    const rev = last4.reduce((a, x) => a + x.revenue, 0);
    const prof = last4.reduce((a, x) => a + x.revenue - x.charges, 0);
    assert.equal(s.totals.revenue, rev);
    assert.equal(s.totals.margin, Math.round((prof / rev) * 10000) / 10000);
    const tax = last4.reduce((a, x) => a + Math.floor((x.revenue - x.charges) * 0.5), 0);
    assert.equal(s.totals.effectiveRate, Math.round((tax / prof) * 10000) / 10000);
    assert.equal(s.sectorCompare.companies, 5);
    assert.ok(Math.abs(s.sectorCompare.marginMedian - s.totals.margin) < 0.01, 'pizza est dans la médiane du secteur');
    assert.equal(s.punctuality.declaredOnTime, 1);
    assert.equal(s.weeks.length, 4);

    const gl = await agent('analyzer.stats.global', { weeks: 4 });
    assert.ok(gl.totals.revenue > 0);
    assert.ok(gl.bySector.some((x) => x.key === 'restauration' && x.companies === 5));
    assert.equal(gl.rankings.revenue[0].job, 'garage');
    const csv = await agent('analyzer.stats.csv', { scope: 'global', weeks: 4 });
    assert.match(csv.csv, /Indice de conformité/);

    // Conformité : contrat { score, grade, label, why }
    const c = await agent('analyzer.compliance', { job: 'garage' });
    assert.ok(c.score < 100);
    assert.ok(['A', 'B', 'C', 'D'].includes(c.grade));
    assert.ok(c.why.some((w) => /Micro-entreprise/.test(w.text)));

    // Patron : ses chiffres seulement, jamais le score de risque ni les anomalies
    await agent('analyzer.run', { weeks: 4 });
    const boss = t.as('char:boss', 'tablet');
    const db = await boss('analyzer.business.dashboard');
    assert.equal(db.job, 'burger');
    assert.equal(db.weeks.length, 12);
    const json = JSON.stringify(db);
    assert.ok(!/risk|anomal|sectorCompare|factors/i.test(json));
    assert.ok(db.compliance && db.compliance.grade);
    const garageBoss = await t.as('char:garage', 'web')('analyzer.business.dashboard');
    assert.equal(garageBoss.job, 'garage');
    await assert.rejects(boss('analyzer.stats.company', { job: 'garage' }), /Accès refusé|poste Orion OS/);
    await assert.rejects(t.as('char:boss', 'web')('analyzer.stats.company', { job: 'burger' }), /Accès refusé/);
    await assert.rejects(t.as('char:boss', 'web')('analyzer.compliance', { job: 'garage' }), /Accès refusé/);
    await assert.rejects(t.as('char:boss', 'web')('analyzer.overview'), /Accès refusé/);
    await assert.rejects(t.as('char:employee', 'web')('analyzer.business.dashboard'), /Accès refusé/);

    // Gouverneur : vue complète sur PC, résumé sur tablette
    const full = await t.as('char:gov', 'pc')('analyzer.gov.dashboard');
    assert.equal(full.summary, false);
    assert.ok(full.rankings);
    const tab = await t.as('char:gov', 'tablet')('analyzer.gov.dashboard');
    assert.equal(tab.summary, true);
    assert.equal(tab.rankings, undefined);
    assert.equal(tab.treasury.job, 'gouvernement');
    await assert.rejects(agent('analyzer.gov.dashboard'), /Accès refusé/);

    // Relevé hebdomadaire solde / effectif
    assert.ok(await t.core.analyzer.recordCompanyWeeks() > 0);
    assert.equal(await t.core.analyzer.recordCompanyWeeks(), 0, 'rien de neuf : aucune écriture');
  } finally { await t.close(); }
});
