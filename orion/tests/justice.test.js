import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCore, freshDb } from './helpers.js';

/** Exécute la file d'actions jusqu'au bout (y compris les suites onDone et les exécutions déclenchées en arrière-plan). */
async function settle(t) {
  for (let i = 0; i < 50; i++) {
    await t.flush();
    await new Promise((r) => setTimeout(r, 20));
    const n = Number(await t.core.store.scalar("SELECT COUNT(*) FROM orion_fivem_actions WHERE status IN ('pending', 'running')"));
    if (!n) { await new Promise((r) => setTimeout(r, 20)); return; }
  }
  throw new Error('file d\'actions non vidée');
}

test('registre : fiches automatiques, mise à jour M.C.C.A, corrections du patron, dossiers', async () => {
  const t = await makeCore();
  try {
    await t.core.justice.syncRegistry();
    const list = await t.as('char:agent', 'pc')('registry.companies');
    const jobs = list.map((c) => c.job).sort();
    assert.deepEqual(jobs, ['burger', 'garage'], 'métiers exemptés / ignorés exclus');
    assert.equal(list.find((c) => c.job === 'burger').statut, 'Entreprise');
    // Une seconde synchro ne crée rien
    assert.deepEqual(await t.core.justice.syncRegistry(), { created: 0, updated: 0 });

    // Tablette : lookup ok, fiche complète refusée
    const lk = await t.as('char:agent', 'tablet')('registry.lookup', { job: 'burger' });
    assert.equal(lk.label, 'Burger Shot');
    await assert.rejects(t.as('char:agent', 'tablet')('registry.company', { job: 'burger' }), /poste Orion OS/);
    await assert.rejects(t.as('char:citizen', 'pc')('registry.companies'), /Accès refusé/);

    const full = await t.as('char:agent', 'pc')('registry.company', { job: 'burger' });
    assert.equal(full.society, 500000);
    assert.equal(full.employees.length, 3);
    assert.ok(full.employees.find((e) => e.identifier === 'char:boss').boss);
    assert.equal(full.transactions, undefined);
    assert.ok(full.locks.transactions);

    // Mise à jour réservée à mcca.tax
    await t.as('char:resp', 'pc')('registry.update', { job: 'burger', sector: 'restauration', address: '1 Vespucci Blvd', status: 'active' });
    await assert.rejects(t.as('char:resp', 'pc')('registry.update', { job: 'burger', sector: 'inconnu' }), /Secteur/);
    await assert.rejects(t.as('char:resp', 'pc')('registry.update', { job: 'burger', status: 'suspended' }), /Motif/);

    // Le patron propose une correction ; l'employé n'y a pas accès
    const mine = await t.as('char:boss', 'tablet')('business.registry.mine');
    assert.equal(mine.company.sector, 'restauration');
    await assert.rejects(t.as('char:employee', 'tablet')('business.registry.mine'), /Accès refusé/);
    await assert.rejects(t.as('char:boss', 'tablet')('business.registry.propose', { changes: { sector: 'restauration' } }), /Aucune modification/);
    const pr = await t.as('char:boss', 'tablet')('business.registry.propose', { changes: { statut: 'Micro-entreprise', lawyer: 'Me Saul', phone: '555 1234' }, message: 'Changement de statut' });
    assert.equal(pr.status, 'pending');
    assert.equal(pr.changes.phone, '5551234');
    // Un agent sans mcca.tax ne peut pas décider
    await assert.rejects(t.as('char:secr', 'pc')('registry.proposals.decide', { id: pr.id, accept: true }), /Accès refusé/);
    const events = [];
    t.core.on('company.updated', ({ company }) => events.push(company.job));
    await t.as('char:resp', 'web')('registry.proposals.decide', { id: pr.id, accept: true });
    await assert.rejects(t.as('char:resp', 'web')('registry.proposals.decide', { id: pr.id, accept: true }), /déjà traitée/);
    const c = await t.core.registry.get('burger');
    assert.equal(c.statut, 'Micro-entreprise');
    assert.equal(c.lawyer, 'Me Saul');
    assert.deepEqual(events, ['burger']);
    const notif = await t.as('char:boss', 'tablet')('notifications.list');
    assert.ok(notif.some((n) => /acceptée/.test(n.title)));

    // Fiche publique (2ᵉ écran) : aucune donnée interne
    const pub = await t.core.mirror.resolvers.get('company_public')('burger');
    assert.equal(pub.label, 'Burger Shot');
    assert.equal(pub.book_password, undefined);
    assert.equal(pub.meta, undefined);

    // Dossier de création d'entreprise accepté
    await t.core.emit('case.decided', { case: { number: 'DOS-2026-0001', type: 'company_create', status: 'accepted', applicant_identifier: 'char:citizen', applicant_name: 'Jean Citoyen', decided_at: t.core.now(), fields: { job: 'taxi', label: 'Downtown Cab', statut: 'Auto-entrepreneur', sector: 'transport', address: 'Rue 1' } } });
    const taxi = await t.core.registry.get('taxi');
    assert.equal(taxi.label, 'Downtown Cab');
    assert.equal(taxi.sector, 'transport');
    assert.equal(taxi.meta.owner.identifier, 'char:citizen');
    // Reprise
    await t.core.emit('case.decided', { case: { number: 'DOS-2026-0003', type: 'company_takeover', status: 'accepted', applicant_identifier: 'char:garage', applicant_name: 'Gus Garagiste', fields: { job: 'taxi', statut: 'Entreprise' } } });
    const taxi2 = await t.core.registry.get('taxi');
    assert.equal(taxi2.statut, 'Entreprise');
    assert.equal(taxi2.meta.takeovers.length, 1);
    assert.equal(taxi2.meta.owner.name, 'Gus Garagiste');
    assert.equal(taxi2.id, taxi.id);
  } finally { await t.close(); }
});

test('mandats : demande M.C.C.A, décision réservée aux juges, champs masqués sans mandat', async () => {
  const t = await makeCore();
  try {
    await t.core.justice.syncRegistry();
    t.game.bank.push({ owner_type: 'person', owner_id: 'char:citizen', at: Date.now() - 1000, amount: 250, label: 'Virement', kind: 'in' });

    // Sans mandat : identité seule
    let f = await t.as('char:agent', 'pc')('registry.person', { identifier: 'char:citizen' });
    assert.equal(f.identity.lastname, 'Citoyen');
    assert.equal(f.bank, undefined);
    assert.equal(f.transactions, undefined);
    assert.ok(f.locks.balance && f.locks.transactions);
    assert.equal(f.locks.vehicles, false, 'véhicules : jamais affichés, pas de verrou « mandat »');

    // Demande par un agent ; le juge décide
    await assert.rejects(t.as('char:agent', 'pc')('warrants.request', { targetType: 'person', targetId: 'char:citizen', hours: 24, transactions: true, reason: 'court' }), /trop court/);
    await assert.rejects(t.as('char:agent', 'pc')('warrants.request', { targetType: 'person', targetId: 'char:citizen', hours: 5, transactions: true, reason: 'x'.repeat(30) }), /Durée/);
    await assert.rejects(t.as('char:agent', 'pc')('warrants.request', { targetType: 'person', targetId: 'char:citizen', hours: 24, transactions: true, reason: 'x'.repeat(30), docMode: 'url', docUrl: 'https://evil.example/doc' }), /Google/);
    const req = await t.as('char:agent', 'pc')('warrants.request', { targetType: 'person', targetId: 'char:citizen', hours: 24, transactions: true, reason: 'Soupçon de fraude fiscale sur plusieurs semaines', docMode: 'url', docUrl: 'https://docs.google.com/document/d/abc/edit' });
    assert.equal(req.doc_url, 'https://docs.google.com/document/d/abc/edit');
    assert.equal(req.status, 'pending');
    const jn = await t.as('char:judge', 'tablet')('notifications.list');
    assert.ok(jn.some((n) => /demande de mandat/i.test(n.title)), 'le juge est notifié');
    await assert.rejects(t.as('char:resp', 'pc')('warrants.decide', { id: req.id, accept: true }), /Accès refusé/);
    await assert.rejects(t.as('char:agent', 'pc')('warrants.create', { targetType: 'person', targetId: 'char:citizen', hours: 24, transactions: true, reason: 'Motif valable' }), /Accès refusé/);
    await assert.rejects(t.as('char:citizen', 'tablet')('warrants.list'), /Accès refusé/);
    const created = [];
    t.core.on('warrant.created', ({ warrant }) => created.push(warrant.number));
    const d = await t.as('char:judge', 'tablet')('warrants.decide', { id: req.id, accept: true, decision: 'Accordé' });
    assert.equal(d.warrant.state, 'active');
    assert.equal(d.warrant.doc_mode, 'url');
    assert.equal(d.warrant.doc_url, 'https://docs.google.com/document/d/abc/edit');
    assert.ok(d.warrant.can_transactions);
    assert.equal(d.request.warrant_id, d.warrant.id);
    assert.deepEqual(created, [d.warrant.number]);
    await assert.rejects(t.as('char:judge', 'tablet')('warrants.decide', { id: req.id, accept: false, decision: 'Refus tardif' }), /déjà traitée/);

    // Avec mandat : solde et mouvements, consultation journalisée
    f = await t.as('char:agent', 'pc')('registry.person', { identifier: 'char:citizen' });
    assert.equal(f.bank, 0);
    assert.equal(f.transactions.length, 1);
    const logs = await t.as('char:resp', 'pc')('audit.list', { action: 'view_person_accounts' });
    assert.equal(logs.length, 1);
    assert.equal(logs[0].ref_id, d.warrant.id);

    // Révocation par le juge
    const rev = [];
    t.core.on('warrant.revoked', ({ warrant }) => rev.push(warrant.id));
    await assert.rejects(t.as('char:agent', 'pc')('warrants.revoke', { id: d.warrant.id }), /Accès refusé/);
    const r = await t.as('char:judge', 'web')('warrants.revoke', { id: d.warrant.id, reason: 'Fin de procédure' });
    assert.equal(r.state, 'revoked');
    assert.deepEqual(rev, [d.warrant.id]);
    f = await t.as('char:agent', 'pc')('registry.person', { identifier: 'char:citizen' });
    assert.equal(f.transactions, undefined);

    // Refus motivé
    const req2 = await t.as('char:agent', 'web')('warrants.request', { targetType: 'business', targetId: 'garage', hours: 48, freeze: true, reason: 'Gel conservatoire demandé pour dissimulation' });
    await assert.rejects(t.as('char:judge', 'web')('warrants.decide', { id: req2.id, accept: false }), /Motif du refus/);
    const ref = await t.as('char:judge', 'web')('warrants.decide', { id: req2.id, accept: false, decision: 'Éléments insuffisants' });
    assert.equal(ref.request.status, 'refused');

    // Mandat visant une entreprise : transmission via bizdocs (si présent)
    const sent = [];
    const prev = t.core.bizdocs;
    t.core.bizdocs = { send: async (doc) => { sent.push(doc); return { id: 'x' }; } };
    const w = await t.as('char:judge', 'web')('warrants.create', { targetType: 'business', targetId: 'garage', hours: 72, transactions: true, reason: 'Contrôle approfondi' });
    await t.as('char:resp', 'web')('warrants.transmit', { id: w.id });
    await assert.rejects(t.as('char:resp', 'web')('warrants.transmit', { id: w.id }), /déjà été transmis/);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].kind, 'warrant');
    assert.equal(sent[0].job, 'garage');
    t.core.bizdocs = prev;
    const active = await t.as('char:agent', 'tablet')('warrants.list', { filter: 'active' });
    assert.deepEqual(active.map((x) => x.id), [w.id]);
  } finally { await t.close(); }
});

test('séquestre de bout en bout : gel, reprise de l\'argent entrant, levée automatique à l\'expiration', async () => {
  let clock = Date.now();
  const t = await makeCore({ now: () => clock });
  try {
    await t.core.justice.syncRegistry();
    // Pas de mandat de gel : refus
    await assert.rejects(t.as('char:resp', 'pc')('seizures.start', { targetType: 'business', targetId: 'burger' }), /mandat de gel/);
    const w = await t.as('char:judge', 'tablet')('warrants.create', { targetType: 'business', targetId: 'burger', hours: 24, freeze: true, reason: 'Gel des avoirs' });
    // PC uniquement, droit freeze
    await assert.rejects(t.as('char:resp', 'web')('seizures.start', { warrantId: w.id }), /appareil/);
    await assert.rejects(t.as('char:agent', 'pc')('seizures.start', { warrantId: w.id }), /Accès refusé/);
    const changed = [];
    t.core.on('seizure.changed', ({ seizure }) => changed.push(seizure.status));
    const s = await t.as('char:resp', 'pc')('seizures.start', { warrantId: w.id });
    assert.equal(s.status, 'collecting');
    await assert.rejects(t.as('char:resp', 'pc')('seizures.start', { warrantId: w.id }), /déjà en cours/);
    await settle(t);
    let g = await t.as('char:resp', 'pc')('seizures.get', { id: s.id });
    assert.equal(g.seizure.status, 'active');
    assert.equal(g.seizure.total, 500000);
    assert.equal(t.game.money.get('business:burger'), 0);

    // Argent entrant : repris au balayage
    t.game.money.set('business:burger', 1200);
    clock += 61000;
    await t.core.justice.sweepSeizures();
    await settle(t);
    g = await t.as('char:resp', 'pc')('seizures.get', { id: s.id });
    assert.equal(g.seizure.total, 501200);
    assert.equal(t.game.money.get('business:burger'), 0);
    assert.equal(g.funds.length, 2);

    // Fiche entreprise : séquestre visible
    const full = await t.as('char:resp', 'pc')('registry.company', { job: 'burger' });
    assert.equal(full.seizure.total, 501200);

    // Expiration du mandat : levée automatique et restitution
    clock += 25 * 3600000;
    assert.equal(await t.core.justice.checkExpirations(), 1);
    await t.core.justice.sweepSeizures();
    await settle(t);
    g = await t.as('char:resp', 'pc')('seizures.get', { id: s.id });
    assert.equal(g.seizure.status, 'released');
    assert.equal(g.seizure.active, false);
    assert.equal(g.seizure.returned, 501200);
    assert.equal(t.game.money.get('business:burger'), 501200);
    assert.ok(changed.includes('active') && changed.includes('releasing') && changed.includes('released'));
    const kinds = t.game.actions.map((a) => a.kind);
    assert.equal(kinds.filter((k) => k === 'seizure.release').length, 1);

    // Levée manuelle
    const w2 = await t.as('char:judge', 'tablet')('warrants.create', { targetType: 'business', targetId: 'garage', hours: 48, freeze: true, reason: 'Gel des avoirs' });
    const s2 = await t.as('char:resp', 'pc')('seizures.start', { warrantId: w2.id });
    await settle(t);
    await assert.rejects(t.as('char:resp', 'pc')('seizures.release', { id: s2.id }), /Motif/);
    await t.as('char:resp', 'pc')('seizures.release', { id: s2.id, reason: 'Régularisation constatée' });
    await settle(t);
    const g2 = await t.as('char:resp', 'pc')('seizures.get', { id: s2.id });
    assert.equal(g2.seizure.status, 'released');
    assert.equal(t.game.money.get('business:garage'), 200000);
  } finally { await t.close(); }
});

test('annonces lb-phone : annuaire, envoi groupé, historique', async () => {
  const t = await makeCore();
  try {
    await t.core.justice.syncRegistry();
    const dir = await t.as('char:resp', 'web')('comms.directory');
    assert.ok(dir.companies.find((c) => c.job === 'burger').suggestions.length >= 1);
    await assert.rejects(t.as('char:resp', 'web')('comms.send', { message: 'Rappel : déclarations avant dimanche.' }), /Aucun numéro/);
    await t.as('char:resp', 'web')('comms.setPhones', { job: 'burger', phone: '555-0100', boss_phone: '555 0101' });
    await t.as('char:resp', 'web')('comms.setPhones', { job: 'garage', phone: '5550200' });
    await assert.rejects(t.as('char:resp', 'web')('comms.setPhones', { job: 'garage', phone: 'abc' }), /invalide/);
    const a = await t.as('char:resp', 'web')('comms.send', { message: 'Rappel : déclarations avant dimanche.', scope: 'all' });
    assert.equal(a.numbers, 3);
    assert.equal(a.companies, 2);
    await settle(t);
    const sent = t.game.actions.find((x) => x.kind === 'phone.broadcast');
    assert.deepEqual(sent.payload.numbers.sort(), ['5550100', '5550101', '5550200']);
    assert.match(sent.payload.message, /Message envoyé automatiquement/);
    const h = await t.as('char:resp', 'web')('comms.history');
    assert.equal(h[0].status, 'done');
    const one = await t.as('char:resp', 'web')('comms.send', { message: 'Contrôle prévu demain.', scope: 'select', jobs: ['garage'] });
    assert.equal(one.numbers, 1);
    await assert.rejects(t.as('char:agent', 'web')('comms.history'), /Accès refusé/);
  } finally { await t.close(); }
});

test('reprise jdev_irs : registre, téléphones, mandats, demandes, séquestres, journal (idempotente)', async () => {
  const db = await freshDb();
  const x = (sql, p = []) => db.execute(sql, p);
  await x('CREATE TABLE jdev_irs_companies (job VARCHAR(60) PRIMARY KEY, statut VARCHAR(40), secteur VARCHAR(80), adresse VARCHAR(150), avocat VARCHAR(120), contact VARCHAR(120), notes TEXT, updated_name VARCHAR(100), updated_at INT UNSIGNED)');
  await x("INSERT INTO jdev_irs_companies VALUES ('burger', 'Association', 'Restauration rapide', '3 Grove St', 'Me Goodman', 'contact', 'note interne', 'Alice', 1700000000)");
  await x('CREATE TABLE jdev_irs_business_phones (job VARCHAR(60) PRIMARY KEY, phone VARCHAR(20), boss_phone VARCHAR(20), set_by VARCHAR(100), set_name VARCHAR(100), set_at INT UNSIGNED)');
  await x("INSERT INTO jdev_irs_business_phones VALUES ('burger', '5551111', '5552222', 'x', 'Alice', 1700000000)");
  await x('CREATE TABLE jdev_irs_announcements (id INT AUTO_INCREMENT PRIMARY KEY, message VARCHAR(1000), recipients INT, sent_by VARCHAR(100), sent_name VARCHAR(100), sent_at INT UNSIGNED)');
  await x("INSERT INTO jdev_irs_announcements (message, recipients, sent_by, sent_name, sent_at) VALUES ('Ancienne annonce', 4, 'x', 'Alice', 1700000000)");
  await x(`CREATE TABLE jdev_irs_warrants (id INT AUTO_INCREMENT PRIMARY KEY, target_type VARCHAR(10), target_id VARCHAR(100), target_label VARCHAR(150), can_transactions TINYINT(1), can_freeze TINYINT(1),
    reason VARCHAR(500), reference VARCHAR(60), judge_identifier VARCHAR(100), judge_name VARCHAR(150), expires_at DATETIME, revoked TINYINT(1), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
  await x("INSERT INTO jdev_irs_warrants (target_type, target_id, target_label, can_transactions, can_freeze, reason, reference, judge_identifier, judge_name, expires_at, revoked) VALUES ('business', 'garage', 'Garage Benny', 0, 1, 'Gel', 'REF1', 'char:judge', 'Judith Juge', DATE_ADD(NOW(), INTERVAL 2 DAY), 0)");
  await x(`CREATE TABLE jdev_irs_warrant_requests (id INT AUTO_INCREMENT PRIMARY KEY, target_type VARCHAR(10), target_id VARCHAR(100), target_label VARCHAR(150), want_transactions TINYINT(1), want_freeze TINYINT(1),
    hours INT, reason TEXT, reference VARCHAR(60), agent_id VARCHAR(100), agent_name VARCHAR(100), created INT UNSIGNED, status VARCHAR(10), judge_id VARCHAR(100), judge_name VARCHAR(100), decided_at INT UNSIGNED, decision TEXT, warrant_id INT)`);
  await x("INSERT INTO jdev_irs_warrant_requests (target_type, target_id, target_label, want_transactions, want_freeze, hours, reason, reference, agent_id, agent_name, created, status, judge_id, judge_name, decided_at, decision, warrant_id) VALUES ('business', 'garage', 'Garage Benny', 0, 1, 48, 'Demande longue et motivée', '', 'char:agent', 'Alice Agent', 1700000000, 'accepted', 'char:judge', 'Judith Juge', 1700000100, 'ok', 1)");
  await x(`CREATE TABLE jdev_irs_seizures (id INT AUTO_INCREMENT PRIMARY KEY, target_type VARCHAR(10), target_id VARCHAR(100), target_label VARCHAR(120), warrant_id INT, agent_identifier VARCHAR(100), agent_name VARCHAR(100),
    active TINYINT(1) DEFAULT 1, released_by VARCHAR(100), created_at DATETIME DEFAULT CURRENT_TIMESTAMP, released_at DATETIME NULL)`);
  await x("INSERT INTO jdev_irs_seizures (target_type, target_id, target_label, warrant_id, agent_identifier, agent_name, active) VALUES ('business', 'garage', 'Garage Benny', 1, 'char:resp', 'Rémi Responsable', 1)");
  await x('CREATE TABLE jdev_irs_seized_funds (id INT AUTO_INCREMENT PRIMARY KEY, seizure_id INT, source VARCHAR(20), ref VARCHAR(100), label VARCHAR(120), amount BIGINT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)');
  await x("INSERT INTO jdev_irs_seized_funds (seizure_id, source, ref, label, amount) VALUES (1, 'society', 'garage', 'Compte société', 7000), (1, 'fd', '12', 'Compte FD', 3000)");
  await x(`CREATE TABLE jdev_irs_logs (id INT AUTO_INCREMENT PRIMARY KEY, agent_identifier VARCHAR(100), agent_name VARCHAR(150), agent_grade VARCHAR(60), action VARCHAR(40), target VARCHAR(150), details VARCHAR(500), warrant_id INT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
  await x("INSERT INTO jdev_irs_logs (agent_identifier, agent_name, agent_grade, action, target, details, warrant_id) VALUES ('char:resp', 'Rémi', 'Resp', 'freeze', 'Garage Benny', '10000 $', 1), ('char:resp', 'Rémi', 'Resp', 'search_person', 'Jean', '', NULL)");

  const t = await makeCore({ db });
  try {
    const c = await t.core.registry.get('burger');
    assert.equal(c.statut, 'Association');
    assert.equal(c.sector, 'restauration');
    assert.equal(c.address, '3 Grove St');
    assert.equal(c.lawyer, 'Me Goodman');
    assert.equal(c.phone, '5551111');
    assert.equal(c.boss_phone, '5552222');
    assert.equal(c.public_note, '', 'les notes internes ne deviennent pas publiques');
    assert.equal(c.meta.legacy_notes, 'note interne');

    const ws = await t.core.store.find('orion_warrants', {});
    assert.equal(ws.length, 1);
    assert.ok(ws[0].can_freeze);
    assert.ok(ws[0].expires_at > Date.now());
    const reqs = await t.core.store.find('orion_warrant_requests', {});
    assert.equal(reqs.length, 1);
    assert.equal(reqs[0].warrant_id, ws[0].id);
    const sz = await t.core.store.find('orion_seizures', {});
    assert.equal(sz.length, 1);
    assert.equal(sz[0].total, 10000);
    assert.equal(sz[0].warrant_id, ws[0].id);
    assert.equal(sz[0].status, 'active');
    assert.equal((await t.core.store.find('orion_seized_funds', {})).length, 2);
    assert.equal((await t.core.store.find('orion_announcements', {})).length, 1);
    const logs = await t.core.store.query("SELECT * FROM orion_audit_log WHERE device = 'jdev'");
    assert.equal(logs.length, 2);
    assert.equal(logs.find((l) => l.action === 'freeze').ref_id, ws[0].id);

    // Rejouer la reprise ne duplique rien
    await t.core.justice.migrate(['jdev_irs_companies', 'jdev_irs_business_phones', 'jdev_irs_announcements', 'jdev_irs_warrants', 'jdev_irs_warrant_requests', 'jdev_irs_seizures', 'jdev_irs_seized_funds', 'jdev_irs_logs']);
    assert.equal((await t.core.store.find('orion_warrants', {})).length, 1);
    assert.equal((await t.core.store.find('orion_seizures', {})).length, 1);
    assert.equal((await t.core.store.find('orion_seized_funds', {})).length, 2);
    assert.equal((await t.core.store.find('orion_announcements', {})).length, 1);
    assert.equal((await t.core.store.query("SELECT * FROM orion_audit_log WHERE device = 'jdev'")).length, 2);
  } finally { await t.close(); }
});
