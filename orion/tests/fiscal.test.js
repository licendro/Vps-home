import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCore } from './helpers.js';
import { assessTax, computeProgressive, amountDue, lateFeeRate, weekDeadline } from '../core/modules/fiscal/assess.js';

const at = (y, m, d, h = 10) => new Date(y, m - 1, d, h).getTime();
const MONDAY = at(2026, 12, 21); // lundi : jour de déclaration (Tax.day = 1)
const DECL = { revenue: 100000, charges: 40000, nondeductible: 10000 };

async function world(start = MONDAY) {
  const clock = { t: start };
  const t = await makeCore({ now: () => clock.t });
  // La file d'actions s'exécute aussi en tâche de fond (setTimeout) : on attend que tout soit retombé.
  const settle = async () => {
    for (let i = 0; i < 40; i++) {
      await t.flush();
      await new Promise((r) => setTimeout(r, 40));
      const busy = Number(await t.core.store.scalar("SELECT COUNT(*) FROM orion_fivem_actions WHERE status IN ('pending', 'running')"));
      if (!busy) break;
    }
    await new Promise((r) => setTimeout(r, 80));
  };
  return { ...t, flush: settle, clock, events: capture(t.core) };
}
function capture(core) {
  const ev = [];
  for (const name of ['tax.declared', 'tax.paid', 'subsidy.created', 'subsidy.paid', 'tax.procedure']) core.on(name, (p) => ev.push({ name, p }));
  return ev;
}

test('calcul : taux unique, barème progressif, don plafonné, don lié à la direction', () => {
  const flat = assessTax({ revenue: 100000, charges: 40000, nondeductible: 10000, donation: 0 }, { mode: 'flat', rate: 0.5 });
  assert.equal(flat.deductible, 30000);
  assert.equal(flat.before, 70000);
  assert.equal(flat.taxable, 70000);
  assert.equal(flat.tax, 35000);

  const brackets = [{ upto: 10000, rate: 0 }, { upto: 50000, rate: 10 }, { upto: null, rate: 20 }];
  assert.equal(computeProgressive(70000, brackets), 4000 + 4000);
  const prog = assessTax({ revenue: 70000, charges: 0, nondeductible: 0 }, { mode: 'progressive', brackets });
  assert.equal(prog.tax, 8000);
  assert.equal(prog.rate, Math.round((8000 / 70000) * 1e6) / 1e6);

  // Don plafonné à 60 % du bénéfice avant don
  const capped = assessTax({ revenue: 100000, charges: 0, nondeductible: 0, donation: 80000 }, { mode: 'flat', rate: 0.5 }, { donationCap: 0.6 });
  assert.equal(capped.kept, 60000);
  assert.equal(capped.excess, 20000);
  assert.equal(capped.taxable, 40000);
  assert.equal(capped.tax, 20000);
  // Association dirigée par la direction : don non déductible
  const linked = assessTax({ revenue: 100000, charges: 0, nondeductible: 0, donation: 30000 }, { mode: 'flat', rate: 0.5 }, { linked: true });
  assert.equal(linked.kept, 0);
  assert.equal(linked.tax, 50000);

  assert.equal(lateFeeRate(1, { firstRate: 5, dailyRate: 7, maxRate: 30 }), 5);
  assert.equal(lateFeeRate(3, { firstRate: 5, dailyRate: 7, maxRate: 30 }), 19);
  assert.equal(lateFeeRate(10, { firstRate: 5, dailyRate: 7, maxRate: 30 }), 30);
  assert.equal(new Date(weekDeadline('2026-12-14', 1)).getDate(), 21);
  assert.equal(amountDue({ tax: 100, surcharge: 10, redress_due: 50, base_paid: true }), 50);
});

test('déclaration, paiement par la file d\'actions, accès patron uniquement', async () => {
  const t = await world();
  try {
    const boss = t.as('char:boss', 'tablet');
    // Employé non patron : refusé
    await assert.rejects(t.as('char:employee', 'tablet')('tax.boss.overview'), /Accès refusé/);
    await assert.rejects(t.as('char:employee', 'tablet')('tax.boss.declare', DECL), /Accès refusé/);
    // Agent M.C.C.A : pas de fiscalité sur tablette
    await assert.rejects(t.as('char:agent', 'tablet')('tax.admin.week'), /poste Orion OS/);

    const ov = await boss('tax.boss.overview');
    assert.equal(ov.open, true);
    assert.equal(ov.week, '2026-12-14');
    assert.equal(ov.company, 'Burger Shot');

    await assert.rejects(boss('tax.boss.declare', { ...DECL, nondeductible: 50000 }), /non déductibles/);
    await assert.rejects(boss('tax.boss.declare', { ...DECL, donation: 1000 }), /association/);
    const d = await boss('tax.boss.declare', DECL);
    assert.equal(d.week, '2026-12-14');
    assert.equal(d.tax, 35000);
    assert.equal(d.due, 35000);
    await assert.rejects(boss('tax.boss.declare', DECL), /déjà envoyée/);
    assert.ok(t.events.some((e) => e.name === 'tax.declared'));

    // Paiement depuis le site : en attente jusqu'à l'exécution en jeu
    const pay = await t.as('char:coboss', 'web')('tax.boss.pay', { id: d.id });
    assert.equal(pay.status, 'paying');
    assert.equal(pay.amount, 35000);
    await assert.rejects(boss('tax.boss.pay', { id: d.id }), /déjà en cours/);
    await t.flush();
    const row = await t.core.store.get('orion_tax_declarations', d.id);
    assert.equal(row.status, 'paid');
    assert.equal(row.paid_total, 35000);
    assert.ok(row.paid_at);
    assert.equal(t.game.money.get('business:burger'), 500000 - 35000);
    assert.equal(t.game.money.get('business:gouvernement'), 1000000 + 35000);
    assert.ok(t.events.some((e) => e.name === 'tax.paid' && e.p.declaration.id === d.id));
    await assert.rejects(boss('tax.boss.pay', { id: d.id }), /déjà payé/);

    // Le garage ne peut pas payer l'impôt du Burger Shot
    await assert.rejects(t.as('char:garage', 'tablet')('tax.boss.pay', { id: d.id }), /ne concerne pas/);

    // Vue M.C.C.A + 2e écran (résumé public)
    const wk = await t.as('char:agent', 'pc')('tax.admin.week', {});
    const line = wk.list.find((x) => x.job === 'burger');
    assert.equal(line.decl.status, 'paid');
    assert.equal(wk.stats.collected, 35000);
    const summary = await t.core.mirror.resolvers.get('tax_summary')(d.id, {});
    assert.equal(summary.company, 'Burger Shot');
    assert.equal(summary.tax, 35000);
    assert.equal(summary.declared_name, undefined);

    // Trésorerie : l'impôt apparaît dans le registre
    const ledger = await t.as('char:resp', 'web')('fiscal.treasury.ledger', {});
    assert.ok(ledger.list.some((m) => m.kind === 'tax' && m.amount === 35000));
  } finally { await t.close(); }
});

test('paiement refusé (fonds insuffisants) : retour à « declared » ; redressement après paiement', async () => {
  const t = await world();
  try {
    const boss = t.as('char:boss', 'tablet');
    const d = await boss('tax.boss.declare', DECL);
    t.game.money.set('business:burger', 1000);
    await boss('tax.boss.pay', { id: d.id });
    await t.flush();
    let row = await t.core.store.get('orion_tax_declarations', d.id);
    assert.equal(row.status, 'declared');
    assert.match(row.pay_error, /Fonds insuffisants/);
    t.game.money.set('business:burger', 500000);
    await boss('tax.boss.pay', { id: d.id });
    await t.flush();
    row = await t.core.store.get('orion_tax_declarations', d.id);
    assert.equal(row.status, 'paid');

    // Redressement : CA sous-déclaré de 20 000 $ -> impôt éludé 10 000 $, niveau 2 (50 %) -> 5 000 $
    await assert.rejects(t.as('char:agent', 'pc')('tax.admin.redress', { id: d.id, ...DECL, revenue: 120000, level: 2, reason: 'Contrôle des ventes' }), /Accès refusé/);
    const r = await t.as('char:resp', 'pc')('tax.admin.redress', { id: d.id, ...DECL, revenue: 120000, level: 2, reason: 'Contrôle des ventes du registre' });
    assert.equal(r.evaded, 10000);
    assert.equal(r.penalty, 5000);
    assert.equal(r.total, 15000);
    row = await t.core.store.get('orion_tax_declarations', d.id);
    assert.equal(row.status, 'declared');
    assert.equal(row.base_paid, true);
    assert.equal(amountDue(row), 15000);
    const inbox = await boss('fiscal.docs.inbox');
    assert.ok(inbox.list.some((x) => x.kind === 'decision'));
    await boss('tax.boss.pay', { id: d.id });
    await t.flush();
    row = await t.core.store.get('orion_tax_declarations', d.id);
    assert.equal(row.status, 'paid');
    assert.equal(row.redress_due, 0);
    assert.equal(row.redress_paid, 15000);
    assert.equal(row.paid_total, 50000);
  } finally { await t.close(); }
});

test('majorations de retard : J+1, J+2, plafond et procédure ; retrait sur justification', async () => {
  const t = await world();
  try {
    const d = await t.as('char:boss', 'tablet')('tax.boss.declare', DECL);
    await t.core.fiscal.sweepLateFees();
    assert.equal((await t.core.store.get('orion_tax_declarations', d.id)).surcharge, 0);
    t.clock.t = at(2026, 12, 22);
    await t.core.fiscal.sweepLateFees();
    assert.equal((await t.core.store.get('orion_tax_declarations', d.id)).surcharge, 1750); // 5 %
    t.clock.t = at(2026, 12, 23);
    await t.core.fiscal.sweepLateFees();
    assert.equal((await t.core.store.get('orion_tax_declarations', d.id)).surcharge, 4200); // 12 %
    t.clock.t = at(2027, 1, 5);
    await t.core.fiscal.sweepLateFees();
    let row = await t.core.store.get('orion_tax_declarations', d.id);
    assert.equal(row.surcharge, 10500); // plafond 30 %
    assert.equal(row.procedure_flag, true);
    assert.ok(t.events.some((e) => e.name === 'tax.procedure'));

    await assert.rejects(t.as('char:resp', 'pc')('tax.admin.waive', { id: d.id, reason: 'court' }), /10 caractères/);
    const w = await t.as('char:resp', 'pc')('tax.admin.waive', { id: d.id, reason: 'Panne bancaire justifiée par la banque' });
    assert.equal(w.amount, 10500);
    t.clock.t = at(2027, 1, 6);
    await t.core.fiscal.sweepLateFees();
    row = await t.core.store.get('orion_tax_declarations', d.id);
    assert.equal(row.surcharge, 0);
    assert.equal(row.surcharge_frozen, true);
    assert.equal(amountDue(row), 35000);
  } finally { await t.close(); }
});

test('amende de non-déclaration, déclaration tardive et remise à zéro', async () => {
  const t = await world();
  try {
    await t.core.fiscal.sweepMissing(); // point de départ des amendes
    // Semaine du 21/12 : échéance lundi 28/12 midi ; mercredi 30/12 = 2 jours de retard
    t.clock.t = at(2026, 12, 30);
    await t.core.fiscal.sweepMissing();
    let rows = await t.core.store.find('orion_tax_declarations', { week: '2026-12-21' });
    assert.equal(rows.length, 2); // burger + garage
    assert.ok(rows.every((r) => r.missing && r.surcharge === 10000));
    t.clock.t = at(2027, 1, 5);
    await t.core.fiscal.sweepMissing();
    const burger = await t.core.store.findOne('orion_tax_declarations', { week: '2026-12-21', job: 'burger' });
    assert.equal(burger.surcharge, 40000); // 8 jours x 5 000 $
    assert.equal(burger.procedure_flag, true);

    // Déclaration tardive possible à tout moment : l'amende est figée et s'ajoute à l'impôt
    const ov = await t.as('char:boss', 'tablet')('tax.boss.overview');
    assert.ok(ov.lateWeeks.some((w) => w.week === '2026-12-21'));
    const late = await t.as('char:boss', 'tablet')('tax.boss.declare', { ...DECL, week: '2026-12-21' });
    assert.equal(late.missing, false);
    assert.equal(late.late, true);
    assert.equal(late.surcharge_frozen, true);
    assert.equal(late.due, 35000 + 40000);
    t.clock.t = at(2027, 1, 6);
    await t.core.fiscal.sweepMissing();
    await t.core.fiscal.sweepLateFees();
    assert.equal((await t.core.store.get('orion_tax_declarations', late.id)).surcharge, 40000);

    // Remise à zéro du garage (sans patron) : semaine réglée à 0 $
    const r = await t.as('char:resp', 'web')('tax.admin.reset', { job: 'garage', week: '2026-12-21', reason: 'Entreprise sans patron depuis 3 semaines' });
    assert.equal(r.count, 1);
    const g = await t.core.store.findOne('orion_tax_declarations', { week: '2026-12-21', job: 'garage' });
    assert.equal(g.status, 'reset');
    assert.equal(g.surcharge, 0);
  } finally { await t.close(); }
});

test('barème : proposé par le M.C.C.A, validé uniquement par le Gouverneur', async () => {
  const t = await world();
  try {
    const proposal = { day: 3, mode: 'progressive', rate: 50, brackets: [{ upto: 10000, rate: 0 }, { upto: 50000, rate: 10 }, { rate: 25 }],
      lateFee: { firstRate: 5, dailyRate: 5, maxRate: 25 }, missingFine: { enabled: true, perDay: 3000, procedureAfter: 5 }, reason: 'Relance de l\'économie locale' };
    await assert.rejects(t.as('char:agent', 'pc')('tax.scale.propose', proposal), /Accès refusé/);
    await assert.rejects(t.as('char:resp', 'pc')('tax.scale.propose', { ...proposal, brackets: [{ upto: 5000, rate: 0 }, { upto: 4000, rate: 5 }, { rate: 10 }] }), /Plafond invalide/);
    const req = await t.as('char:resp', 'pc')('tax.scale.propose', proposal);
    assert.equal(req.status, 'pending');
    await assert.rejects(t.as('char:resp', 'pc')('tax.scale.propose', proposal), /déjà en attente/);
    await assert.rejects(t.as('char:resp', 'pc')('tax.scale.decide', { id: req.id, accept: true }), /Accès refusé/);
    const govNotif = await t.as('char:gov', 'tablet')('notifications.list');
    assert.ok(govNotif.some((x) => /Barème/.test(x.title)));
    // Refus sans motif interdit
    await assert.rejects(t.as('char:gov', 'tablet')('tax.scale.decide', { id: req.id, accept: false }), /Motif/);
    await t.as('char:gov', 'tablet')('tax.scale.decide', { id: req.id, accept: true, decision: 'Approuvé' });
    const s = await t.core.fiscal.settings();
    assert.equal(s.day, 3);
    assert.equal(s.mode, 'progressive');
    assert.equal(s.brackets[2].rate, 25);
    assert.equal(s.lateFee.maxRate, 25);
    const list = await t.as('char:gov', 'web')('tax.scale.list');
    assert.equal(list.requests[0].status, 'accepted');
    await assert.rejects(t.as('char:gov', 'tablet')('tax.scale.decide', { id: req.id, accept: true }), /déjà traitée/);
    // Lundi : déclarations désormais fermées (jour = mercredi)
    await assert.rejects(t.as('char:boss', 'tablet')('tax.boss.declare', DECL), /mercredi/);
  } finally { await t.close(); }
});

test('subventions : versement uniquement après subsidy.approved, hebdomadaire et idempotent', async () => {
  const t = await world();
  try {
    assert.equal(await t.core.fiscal.sweepSubsidies(), 0);
    const request = { id: 'REQ00000000000000000000001', number: 'SUBV-2026-0001', job: 'garage', job_label: 'Garage Benny', amount_requested: 3000, amount_proposed: 2000, weeks: 2, reason: 'Relance' };
    await t.core.emit('subsidy.approved', { request });
    await t.core.emit('subsidy.approved', { request }); // rejoué : aucun doublon
    await t.flush();
    const subs = await t.core.store.find('orion_subsidies', { request_id: request.id });
    assert.equal(subs.length, 1);
    assert.equal(subs[0].amount, 2000);
    assert.equal(subs[0].paid_weeks, 1);
    assert.equal(t.game.money.get('business:garage'), 202000);
    assert.equal(t.game.money.get('business:gouvernement'), 998000);
    assert.ok(t.events.some((e) => e.name === 'subsidy.created' && e.p.requestId === request.id));
    assert.ok(t.events.some((e) => e.name === 'subsidy.paid' && e.p.amount === 2000 && e.p.week === '2026-12-21'));
    // Même semaine : pas de second versement
    await t.core.fiscal.sweepSubsidies();
    await t.flush();
    assert.equal(t.game.money.get('business:garage'), 202000);
    // Semaine suivante : 2e et dernier versement
    t.clock.t = at(2026, 12, 29);
    await t.core.fiscal.sweepSubsidies();
    await t.flush();
    const done = await t.core.store.get('orion_subsidies', subs[0].id);
    assert.equal(done.paid_weeks, 2);
    assert.equal(done.status, 'done');
    assert.equal(t.game.money.get('business:garage'), 204000);
    const a = t.game.actions.filter((x) => x.kind === 'money.transfer');
    assert.equal(a.length, 2);
    const list = await t.as('char:resp', 'pc')('fiscal.subsidies.list');
    assert.equal(list.payments.filter((p) => p.status === 'paid').length, 2);
    await assert.rejects(t.as('char:agent', 'pc')('fiscal.subsidies.stop', { id: done.id, reason: 'test arrêt' }), /Accès refusé/);
  } finally { await t.close(); }
});

test('associations, documents envoyés, règles en vigueur, comptabilité', async () => {
  const t = await world();
  try {
    const resp = t.as('char:resp', 'pc');
    const assoc = await resp('fiscal.assoc.save', { name: 'Les Amis du Port', leaders: [{ identifier: 'char:boss', role: 'Président' }] });
    const other = await resp('fiscal.assoc.save', { name: 'Croix de Los Santos', leaders: [] });
    await assert.rejects(resp('fiscal.assoc.save', { name: 'X1', leaders: [{ identifier: 'char:boss', role: 'Roi' }] }), /Rôle invalide/);
    const ov = await t.as('char:boss', 'tablet')('tax.boss.overview');
    assert.equal(ov.associations.find((a) => a.id === assoc.id).linked, true);
    // Don à une association dirigée par la patronne : non déductible
    const d = await t.as('char:boss', 'tablet')('tax.boss.declare', { ...DECL, assoc: assoc.id, donation: 10000 });
    assert.equal(d.donation_kept, 0);
    assert.equal(d.tax, 35000);
    // Garage : don à une association indépendante, déductible
    const g = await t.as('char:garage', 'tablet')('tax.boss.declare', { ...DECL, assoc: other.id, donation: 10000 });
    assert.equal(g.donation_kept, 10000);
    assert.equal(g.tax, 30000);

    // Documents
    const sent = await resp('fiscal.docs.send', { job: '__all__', kind: 'reminder', title: 'Rappel des échéances', body: 'Merci de déclarer chaque lundi.' });
    assert.equal(sent.sent, 2);
    await assert.rejects(resp('fiscal.docs.send', { job: 'burger', kind: 'reminder', title: 'Lien', url: 'http://exemple.com/a.pdf' }), /https/);
    const doc = await t.core.bizdocs.send({ job: 'burger', kind: 'formal_notice', title: 'Mise en demeure', body: '<p>Texte<script>x</script></p>', refType: 'notice', refId: 'N1' }, t.core.SYSTEM);
    assert.equal(doc.body, '<p>Texte</p>');
    const inbox = await t.as('char:boss', 'tablet')('fiscal.docs.inbox');
    assert.equal(inbox.unread, 2);
    await t.as('char:boss', 'tablet')('fiscal.docs.read', { id: doc.id });
    assert.equal((await t.as('char:boss', 'tablet')('fiscal.docs.inbox')).unread, 1);
    await assert.rejects(t.as('char:garage', 'tablet')('fiscal.docs.read', { id: doc.id }), /introuvable/);

    // Règles en vigueur (versionnées)
    await resp('tax.rules.publish', { title: 'Code fiscal 2026', url: 'https://docs.google.com/document/d/abc', body: 'Article 1' });
    const v2 = await resp('tax.rules.publish', { title: 'Code fiscal 2027', body: 'Article 1\nArticle 2' });
    assert.equal(v2.version, 2);
    const rules = await t.as('char:citizen', 'web')('tax.rules');
    assert.equal(rules.doc.title, 'Code fiscal 2027');
    assert.equal(rules.versions.length, 0);
    assert.equal((await resp('tax.rules')).versions.length, 2);

    // Livre comptable : Google Sheets sans identifiants, site avec identifiants
    await assert.rejects(t.as('char:boss', 'tablet')('tax.boss.setBook', { url: 'https://compta.exemple.com' }), /identifiant/);
    await t.as('char:boss', 'tablet')('tax.boss.setBook', { url: 'https://docs.google.com/spreadsheets/d/abc_123/edit', login: 'x', password: 'y' });
    const books = await resp('tax.admin.books');
    const b = books.list.find((x) => x.job === 'burger').book;
    assert.equal(b.login, null);
  } finally { await t.close(); }
});

test('reprise jdev_irs : idempotente', async () => {
  const t = await world();
  try {
    const db = t.db;
    await db.execute('CREATE TABLE jdev_irs_tax_associations (id INT PRIMARY KEY, name VARCHAR(100), leaders TEXT, active TINYINT, created_by VARCHAR(100), created_name VARCHAR(100), created_at INT, updated_name VARCHAR(100), updated_at INT)');
    await db.execute(`INSERT INTO jdev_irs_tax_associations VALUES (4, 'Asso', '[{"identifier":"char:boss","role":"Président","name":"Paula"}]', 1, 'x', 'X', 1700000000, NULL, NULL)`);
    await db.execute(`CREATE TABLE jdev_irs_tax (id INT PRIMARY KEY, job VARCHAR(60), job_label VARCHAR(100), week CHAR(10), revenue BIGINT, charges BIGINT, profit BIGINT, tax BIGINT, brackets TEXT,
      status VARCHAR(10), declared_by VARCHAR(100), declared_name VARCHAR(100), declared_at INT, paid_by VARCHAR(100), paid_name VARCHAR(100), paid_at INT, surcharge BIGINT, missing TINYINT,
      donation_assoc INT, donation BIGINT, tax_mode VARCHAR(12), tax_rate DECIMAL(8,6))`);
    await db.execute(`INSERT INTO jdev_irs_tax VALUES (9, 'burger', 'Burger Shot', '2026-11-30', 1000, 0, 1000, 500, '[]', 'paid', 'char:boss', 'Paula', 1765000000, 'char:boss', 'Paula', 1765000100, 0, 0, 4, 100, 'flat', 0.5)`);
    await db.execute('CREATE TABLE jdev_irs_tax_settings (k VARCHAR(30) PRIMARY KEY, v TEXT)');
    await db.execute(`INSERT INTO jdev_irs_tax_settings VALUES ('day', '2'), ('mode', '"progressive"')`);
    const tables = ['jdev_irs_tax_associations', 'jdev_irs_tax', 'jdev_irs_tax_settings'];
    await t.core.store.remove('orion_tax_settings', (await t.core.store.findOne('orion_tax_settings', { k: 'scale' })).id);
    await t.core.emit('migrate.jdev', { tables });
    await t.core.emit('migrate.jdev', { tables });
    const decls = await t.core.store.find('orion_tax_declarations', { legacy_id: '9' });
    assert.equal(decls.length, 1);
    assert.equal(decls[0].paid_total, 500);
    assert.equal(decls[0].declared_at, 1765000000000);
    const a = await t.core.store.find('orion_associations', {});
    assert.equal(a.length, 1);
    assert.equal(decls[0].assoc_id, a[0].id);
    const s = await t.core.fiscal.settings();
    assert.equal(s.day, 2);
    assert.equal(s.mode, 'progressive');
  } finally { await t.close(); }
});

test('annulation d\'une déclaration payée : remboursement puis nouvelle déclaration ; amende manuelle ; pas d\'amende auto si désactivée', async () => {
  const t = await world();
  try {
    const boss = t.as('char:boss', 'tablet');
    const resp = t.as('char:resp', 'web');
    const d = await boss('tax.boss.declare', DECL);
    await boss('tax.boss.pay', { id: d.id });
    await t.flush();
    assert.equal(t.game.money.get('business:burger'), 500000 - 35000);
    await assert.rejects(t.as('char:agent', 'pc')('tax.admin.reopen', { id: d.id, reason: 'Erreur de saisie du patron' }), /Accès refusé|refusé/);
    const r = await resp('tax.admin.reopen', { id: d.id, reason: 'Erreur de saisie du patron' });
    assert.equal(r.refunded, 35000);
    await t.flush();
    assert.equal(t.game.money.get('business:burger'), 500000);
    assert.equal(t.game.money.get('business:gouvernement'), 1000000);
    const ov = await boss('tax.boss.overview');
    assert.ok(ov.lateWeeks.some((w) => w.week === d.week && w.fine === 0));
    const d2 = await boss('tax.boss.declare', { revenue: 50000, charges: 10000, nondeductible: 0 });
    assert.equal(d2.id, d.id);
    assert.equal(d2.late, false);
    assert.equal(d2.surcharge, 0);
    assert.equal(d2.tax, 20000);
    // Amende manuelle
    const f = await resp('tax.admin.fine', { job: 'burger', week: d.week, amount: 7000, reason: 'Retard de paiement constaté' });
    assert.equal(f.declaration.due, 27000);
    const g = await resp('tax.admin.fine', { job: 'garage', week: d.week, amount: 3000, reason: 'Comptabilité non déposée' });
    assert.equal(g.declaration.missing, true);
    assert.equal(g.declaration.due, 3000);
  } finally { await t.close(); }
});

test('amendes automatiques désactivées (Tax.autoFines = false)', async () => {
  const t = await world();
  try {
    t.core.config.Tax.autoFines = false;
    await t.core.fiscal.sweepMissing();
    t.clock.t = MONDAY + 9 * 86400000;
    assert.equal(await t.core.fiscal.sweepMissing(), 0);
    assert.equal(await t.core.fiscal.sweepLateFees(), 0);
    assert.equal(Number(await t.core.store.scalar('SELECT COUNT(*) FROM orion_tax_declarations')), 0);
  } finally { await t.close(); }
});
