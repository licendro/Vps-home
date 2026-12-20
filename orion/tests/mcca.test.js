import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCore, fakeGame, freshDb } from './helpers.js';

/** La file s'exécute aussi en tâche de fond (setTimeout) : on attend la fin effective. */
async function settle(t, check) {
  for (let i = 0; i < 40; i++) { await t.flush(); if (await check()) return; await new Promise((r) => setTimeout(r, 50)); }
}

function world() {
  const g = fakeGame();
  g.addChar('char:agent2', 'Bob', 'Enqueteur', 'gouvernement', 2);
  return g;
}

test('mcca : cycle d\'un document (variables, relecture, signature, verrouillage, versions)', async () => {
  const t = await makeCore({ game: world() });
  try {
    const agent = t.as('char:agent', 'pc');
    const resp = t.as('char:resp', 'pc');
    const tpl = await agent('mcca.reports.templates');
    assert.ok(tpl.templates.some((x) => x.key === 'audit'));

    const d = await agent('mcca.reports.create', { template: 'ctrl_fiscal', job: 'burger' });
    assert.equal(d.status, 'draft');
    assert.match(d.number, /^RAP-\d{4}-\d{4}$/);
    assert.match(d.html, /Burger Shot/);
    assert.match(d.html, /Paula Patronne/, 'dirigeant rempli');
    assert.match(d.html, /Alice Agent/, 'agent rempli');
    assert.match(d.html, /Agent finance/, 'grade rempli');
    assert.ok(!d.html.includes('{{'), 'aucune variable restante');
    assert.match(d.title, /Burger Shot/);

    // Article de loi + nettoyage HTML côté serveur
    const v2 = await agent('mcca.reports.save', { id: d.id, html: '<h2>Titre</h2><p onclick="x()">Texte <script>alert(1)</script><b>gras</b></p>' });
    assert.equal(v2.version, 2);
    assert.ok(!v2.html.includes('script') && !v2.html.includes('onclick'));

    // Tablette : rédaction bloquée
    await assert.rejects(t.as('char:agent', 'tablet')('mcca.reports.list'), /poste Orion OS/);
    await assert.rejects(t.as('char:agent', 'tablet')('mcca.reports.create', { template: 'libre', job: 'burger' }), /poste Orion OS/);

    // Signature impossible avant relecture
    await assert.rejects(agent('mcca.reports.sign', { id: d.id }), /relu et approuvé/);
    await agent('mcca.reports.requestReview', { id: d.id });
    await assert.rejects(agent('mcca.reports.save', { id: d.id, html: '<p>x</p>' }), /relecture/);
    await assert.rejects(agent('mcca.reports.review', { id: d.id, decision: 'approve' }), /autre agent/);
    // Renvoi en brouillon puis nouvelle relecture
    await resp('mcca.reports.review', { id: d.id, decision: 'reject', note: 'Compléter les constats' });
    const back = await agent('mcca.reports.save', { id: d.id, html: '<p>Constats complétés</p>' });
    assert.equal(back.version, 3);
    await agent('mcca.reports.requestReview', { id: d.id, reviewer: 'char:resp' });
    const notif = await resp('notifications.list');
    assert.ok(notif.some((n) => n.title === 'Document à relire'));
    const ok = await resp('mcca.reports.review', { id: d.id, decision: 'approve' });
    assert.equal(ok.status, 'approved');

    const s = await agent('mcca.reports.sign', { id: d.id });
    assert.equal(s.status, 'signed');
    assert.equal(s.locked, true);
    assert.equal(s.signed_name, 'Alice Agent');
    assert.equal(s.signed_grade, 'Agent finance');
    assert.ok(s.signed_at > 0);
    await assert.rejects(agent('mcca.reports.save', { id: d.id, html: '<p>modif</p>' }), /signé/);
    await assert.rejects(resp('mcca.reports.save', { id: d.id, title: 'autre' }), /signé/);
    await assert.rejects(agent('mcca.reports.delete', { id: d.id }), /signé/);

    const full = await agent('mcca.reports.get', { id: d.id });
    assert.equal(full.versions.length, 4);
    assert.match(full.paper, /Signé électroniquement/);
    const v1 = await agent('mcca.reports.version', { id: d.id, version: 1 });
    assert.match(v1.html, /Burger Shot/);

    // PDF : en jeu (pas de core.pdf) -> aperçu imprimable
    const pdf = await agent('mcca.reports.pdf', { id: d.id });
    assert.ok(pdf.printable && pdf.html.startsWith('<!DOCTYPE html>'));

    // Envoi à l'entreprise, lecture par le patron
    const sent = await agent('mcca.reports.send', { id: d.id });
    assert.equal(sent.sent_job, 'burger');
    const comp = await t.as('char:boss', 'tablet')('business.compliance');
    assert.ok(comp.documents.some((x) => x.id === d.id));
    const paper = await t.as('char:boss', 'tablet')('business.compliance.document', { id: d.id });
    assert.match(paper.paper, /Signé électroniquement/);
    await assert.rejects(t.as('char:garage', 'tablet')('business.compliance.document', { id: d.id }), /introuvable/);

    // 2ᵉ écran : document signé uniquement
    const mirror = t.core.mirror.resolvers.get('document');
    assert.ok(await mirror(d.id));
    const draft = await agent('mcca.reports.create', { template: 'libre', job: 'burger' });
    assert.equal(await mirror(draft.id), null);

    // Préremplissage (analyseur)
    const pre = await agent('mcca.reports.create', { template: 'audit', html: '<p>Analyse de {{entreprise}}</p>', title: 'Audit test', refType: 'company', refId: 'garage' });
    assert.equal(pre.title, 'Audit test');
    assert.match(pre.html, /Garage Benny/);
  } finally { await t.close(); }
});

test('mcca : enquête confidentielle, consultation journalisée, mentions notifiées', async () => {
  const t = await makeCore({ game: world() });
  try {
    const agent = t.as('char:agent', 'pc');
    const inv = await agent('mcca.investigations.create', { title: 'Blanchiment présumé', targetType: 'business', targetId: 'burger', confidential: true, summary: 'Signalement' });
    assert.equal(inv.target_label, 'Burger Shot');
    assert.equal(inv.status, 'open');
    // Agent non membre : invisible
    const other = t.as('char:agent2', 'pc');
    assert.ok(!(await other('mcca.investigations.list')).some((x) => x.id === inv.id));
    await assert.rejects(other('mcca.investigations.get', { id: inv.id }), /introuvable/);
    await assert.rejects(other('mcca.notes.create', { body: 'test', refType: 'investigation', refId: inv.id }), /introuvable/);
    // Responsable (mcca.manage) et gouverneur : visibles
    assert.ok((await t.as('char:resp', 'pc')('mcca.investigations.list')).some((x) => x.id === inv.id));
    await t.as('char:gov', 'web')('mcca.investigations.get', { id: inv.id });
    // Tablette : bloqué
    await assert.rejects(t.as('char:agent', 'tablet')('mcca.investigations.list'), /poste Orion OS/);

    await agent('mcca.investigations.addItem', { id: inv.id, kind: 'fact', title: 'Dépôts en liquide répétés', at: '2026-12-01T10:00' });
    await agent('mcca.tasks.save', { title: 'Demander la compta', refType: 'investigation', refId: inv.id });
    const full = await agent('mcca.investigations.get', { id: inv.id });
    assert.equal(full.status, 'active');
    assert.ok(full.items.length >= 2 && full.tasks.length === 1);
    const logs = await t.as('char:resp', 'pc')('audit.list', { action: 'mcca_investigation_view' });
    assert.ok(logs.length >= 2);

    // Ajout d'un membre -> visible
    await agent('mcca.investigations.members', { id: inv.id, identifier: 'char:agent2' });
    await other('mcca.investigations.get', { id: inv.id });

    // Mentions @agent
    await t.as('char:resp', 'pc')('session.open');
    const n = await agent('mcca.notes.create', { body: 'À vérifier avec @remi.responsable demain', refType: 'company', refId: 'burger', pinned: true });
    assert.deepEqual(n.mentions, ['char:resp']);
    const notifs = await t.as('char:resp', 'pc')('notifications.list');
    assert.ok(notifs.some((x) => /mentionné/.test(x.title)));
    const found = await t.as('char:resp', 'pc')('mcca.notes.list', { q: 'vérifier' });
    assert.ok(found.some((x) => x.id === n.id));
    // Note privée : invisible des autres
    const priv = await agent('mcca.notes.create', { body: 'note perso', visibility: 'private' });
    assert.ok(!(await other('mcca.notes.list')).some((x) => x.id === priv.id));
    // Tablette : notes de terrain + agenda du jour + référence légale
    const field = await t.as('char:agent', 'tablet')('mcca.notes.create', { body: 'Constat sur place' });
    assert.equal(field.field, true);
    await t.as('char:agent', 'tablet')('mcca.agenda.today');
    const legal = await t.as('char:agent', 'tablet')('mcca.legal', { q: '435' });
    assert.ok(legal.legal.some((l) => l.article === '435'));
    await assert.rejects(t.as('char:agent', 'tablet')('mcca.controls.list'), /poste Orion OS/);
    await assert.rejects(t.as('char:agent', 'tablet')('mcca.budget.list'), /poste Orion OS/);
    const pub = await t.as('char:citizen', 'web')('citizen.laws', { q: 'compétition' });
    assert.ok(pub.legal.length >= 1);
  } finally { await t.close(); }
});

test('mcca : amende proposée -> validée -> payée via la file d\'actions ; mise en demeure non respectée', async () => {
  const t = await makeCore({ game: world() });
  try {
    const agent = t.as('char:agent', 'pc');
    const resp = t.as('char:resp', 'pc');
    const boss = t.as('char:boss', 'tablet');
    const s = await agent('mcca.sanctions.create', { job: 'burger', amount: 5000, motif: 'Comptabilité incomplète' });
    assert.equal(s.status, 'proposed');
    await assert.rejects(agent('mcca.sanctions.decide', { id: s.id, action: 'validate' }), /Accès refusé/);
    await assert.rejects(boss('business.compliance.pay', { id: s.id }), /pas à régler/);
    const v = await resp('mcca.sanctions.decide', { id: s.id, action: 'validate' });
    assert.equal(v.status, 'validated');
    assert.ok(v.due_at > Date.now());
    const comp = await boss('business.compliance');
    assert.equal(comp.toPay, 5000);
    await assert.rejects(t.as('char:garage', 'tablet')('business.compliance.pay', { id: s.id }), /introuvable/);
    const p = await boss('business.compliance.pay', { id: s.id });
    assert.equal(p.status, 'paying');
    await assert.rejects(boss('business.compliance.pay', { id: s.id }), /déjà en cours/);
    await settle(t, async () => (await t.core.store.get('orion_sanctions', s.id)).status === 'paid');
    const paid = (await resp('mcca.sanctions.list', { status: 'paid' })).find((x) => x.id === s.id);
    assert.ok(paid);
    assert.equal(paid.paid_how, 'societe');
    assert.equal(t.game.money.get('business:burger'), 495000);
    assert.equal(t.game.money.get('business:gouvernement'), 1005000);
    const act = t.game.actions.find((a) => a.kind === 'money.transfer');
    assert.deepEqual(act.payload.to, { type: 'business', id: 'gouvernement' });

    // Fonds insuffisants -> retour à « validée »
    t.game.money.set('business:garage', 10);
    const s2 = await agent('mcca.sanctions.create', { job: 'garage', amount: 900, motif: 'Contrat non archivé' });
    await resp('mcca.sanctions.decide', { id: s2.id, action: 'validate' });
    await t.as('char:garage', 'tablet')('business.compliance.pay', { id: s2.id });
    await settle(t, async () => (await t.core.store.get('orion_sanctions', s2.id)).status === 'validated');
    const back = (await resp('mcca.sanctions.list', { job: 'garage' })).find((x) => x.id === s2.id);
    assert.equal(back.status, 'validated');

    // Mise en demeure non respectée -> amende proposée
    const n = await agent('mcca.notices.create', { job: 'burger', motif: 'Mettre à jour les contrats de travail', days: 7 });
    assert.equal(n.state, 'open');
    const agenda = await agent('mcca.agenda.list', { from: Date.now(), to: Date.now() + 8 * 86400000 });
    assert.ok(agenda.deadlines.some((x) => x.kind === 'notice' && x.id === n.id));
    const closed = await agent('mcca.notices.close', { id: n.id, state: 'failed' });
    assert.equal(closed.notice.state, 'failed');
    assert.equal(closed.sanction.status, 'proposed');
    assert.equal(closed.sanction.amount, 3000);
    assert.equal(closed.sanction.notice_id, n.id);
    await assert.rejects(agent('mcca.notices.close', { id: n.id, state: 'done' }), /déjà clôturée/);

    // Contrôle d'hygiène avec suite « mise en demeure » + amendes proposées
    const c = await agent('mcca.controls.save', { job: 'garage', kind: 'hyg', result: 'Non conforme', conflict: true, suite: 4, constats: 'Extincteur absent',
      fines: [{ amount: 1000, motif: 'Absence de consigne' }], nextDays: 7 });
    assert.ok(c.notice && c.sanctions.length === 1);
    await assert.rejects(agent('mcca.controls.save', { job: 'garage', kind: 'hyg', result: 'Conforme' }), /conflit/);
    // Contrôle financier avec calcul de fraude
    const f = await agent('mcca.controls.save', { job: 'burger', kind: 'fin', ctrlType: 'Contrôle comptable', result: 'Non conforme', fraudLevel: 2, evaded: 10000, recid: true, fraudFine: true });
    assert.equal(f.data.fraud.fine, 30000);
    assert.equal(f.sanctions[0].amount, 30000);

    // Licence + fiche de compétition déposée par le patron
    const lic = await agent('mcca.licences.create', { job: 'burger', holder: 'Paula Patronne', event: 'Concours de burgers' });
    await assert.rejects(agent('mcca.licences.create', { job: 'burger', holder: 'Paula', event: 'Autre' }), /déjà une licence/);
    const when = new Date(Date.now() + 3 * 86400000); const pad = (x) => String(x).padStart(2, '0');
    const sheet = await boss('business.compliance.sheet', { licenceId: lic.id, title: 'Manche 1', eventAt: `${when.getFullYear()}-${pad(when.getMonth() + 1)}-${pad(when.getDate())}T20:00` });
    assert.equal(sheet.late, false);
    await agent('mcca.licences.state', { id: lic.id, action: 'suspend', days: 3, reason: 'Fiche frauduleuse' });
    assert.equal((await boss('business.compliance')).licences[0].state, 'suspended');

    // Accueil
    const home = await agent('mcca.home');
    assert.ok(home.week.length >= 1);
    assert.ok(home.stats.proposed >= 1);
    await assert.rejects(t.as('char:agent', 'tablet')('mcca.home'), /poste Orion OS/);

    // 2ᵉ écran : amende validée projetable, proposée non
    const mirror = t.core.mirror.resolvers.get('sanction');
    assert.ok(await mirror(s.id));
    assert.equal(await mirror(closed.sanction.id), null);
  } finally { await t.close(); }
});

test('mcca : reprise jdev_irs idempotente', async () => {
  const db = await freshDb();
  await db.execute(`CREATE TABLE jdev_irs_controls (id INT UNSIGNED NOT NULL AUTO_INCREMENT, kind VARCHAR(5), job VARCHAR(60), job_label VARCHAR(150), ctrl_type VARCHAR(60),
    agent_id VARCHAR(100), agent_name VARCHAR(100), \`at\` INT UNSIGNED, result VARCHAR(20), amount BIGINT DEFAULT 0, data LONGTEXT, next_at INT UNSIGNED NULL, transmitted TINYINT(1) DEFAULT 0, PRIMARY KEY (id))`, []);
  await db.execute(`CREATE TABLE jdev_irs_sanctions (id INT UNSIGNED NOT NULL AUTO_INCREMENT, control_id INT UNSIGNED NULL, notice_id INT UNSIGNED NULL, job VARCHAR(60), job_label VARCHAR(150),
    motif VARCHAR(400), amount BIGINT, status VARCHAR(10), created_name VARCHAR(100), created_at INT UNSIGNED, decided_name VARCHAR(100) NULL, decided_at INT UNSIGNED NULL,
    due_at INT UNSIGNED NULL, paid_name VARCHAR(100) NULL, paid_at INT UNSIGNED NULL, paid_how VARCHAR(20) NULL, note VARCHAR(400) NULL, PRIMARY KEY (id))`, []);
  await db.execute(`CREATE TABLE jdev_irs_letters (id INT UNSIGNED NOT NULL AUTO_INCREMENT, type VARCHAR(10), job VARCHAR(60), job_label VARCHAR(150), subject VARCHAR(200), body TEXT,
    created_name VARCHAR(100), created_at INT UNSIGNED, doc_id INT UNSIGNED NULL, PRIMARY KEY (id))`, []);
  await db.execute("INSERT INTO jdev_irs_controls (kind, job, job_label, ctrl_type, agent_id, agent_name, `at`, result, data) VALUES ('fin', 'burger', 'Burger Shot', 'Contrôle comptable', 'char:agent', 'Alice', 1766000000, 'Avertissement', '{\"notes\":\"ok\"}')", []);
  await db.execute("INSERT INTO jdev_irs_sanctions (control_id, job, job_label, motif, amount, status, created_name, created_at) VALUES (1, 'burger', 'Burger Shot', 'Retard', 2500, 'pending', 'Alice', 1766000000)", []);
  await db.execute("INSERT INTO jdev_irs_letters (type, job, job_label, subject, body, created_name, created_at, doc_id) VALUES ('md', 'burger', 'Burger Shot', 'Mise en demeure', 'Madame,\\n\\nVous êtes <mise> en demeure.', 'Alice', 1766000000, 3)", []);
  const t = await makeCore({ db });
  try {
    const st = t.core.store;
    const c = await st.findOne('orion_controls', { legacy_id: '1' });
    assert.equal(c.number, 'PV-2025-001');
    assert.equal(c.at, 1766000000000);
    const s = await st.findOne('orion_sanctions', { legacy_id: '1' });
    assert.equal(s.status, 'proposed');
    assert.equal(s.control_id, c.id);
    const d = await st.findOne('orion_documents', { legacy_id: '1' });
    assert.equal(d.status, 'signed');
    assert.equal(d.sent_job, 'burger');
    assert.ok(d.html.includes('&lt;mise&gt;'));
    await t.core.emit('migrate.jdev', { tables: ['jdev_irs_controls', 'jdev_irs_sanctions', 'jdev_irs_letters'] });
    assert.equal(Number(await st.scalar('SELECT COUNT(*) FROM orion_controls')), 1);
    assert.equal(Number(await st.scalar('SELECT COUNT(*) FROM orion_documents')), 1);
  } finally { await t.close(); }
});
