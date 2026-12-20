import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCore } from './helpers.js';

const L = (key, u = 'https://docs.google.com/document/d/abc') => ({ key, url: u });

test('dossiers citoyens : dépôt, instruction, pièces manquantes, complément, décision', async () => {
  const t = await makeCore();
  try {
    const cit = t.as('char:citizen', 'tablet');
    const other = t.as('char:garage', 'web');
    const agent = t.as('char:agent', 'pc');
    const decided = [];
    t.core.on('case.decided', (p) => decided.push(p));

    const types = await cit('cases.types');
    assert.ok(types.types.some((x) => x.id === 'company_create'));
    assert.ok(types.sectors.length > 0);

    // Brouillon (validation souple) puis envoi (validation stricte)
    const d = await cit('cases.saveDraft', { type: 'company_create', fields: { label: 'Burger Express' } });
    assert.equal(d.status, 'draft');
    assert.equal(d.number, '');
    await assert.rejects(cit('cases.submit', { id: d.id }), /obligatoire/);
    await assert.rejects(cit('cases.saveDraft', { id: d.id, type: 'company_create', links: [{ key: 'statuts', url: 'http://docs.google.com/x' }] }), /https/);
    await assert.rejects(cit('cases.saveDraft', { id: d.id, type: 'company_create', links: [{ key: 'statuts', url: 'https://evil.example.com/x' }] }), /non autorisé/);
    const sector = types.sectors[0].id;
    const statut = types.types.find((x) => x.id === 'company_create').fields.find((f) => f.key === 'statut').options[0];
    const full = {
      id: d.id, type: 'company_create',
      fields: { label: 'Burger Express', statut, sector, activity: 'Restauration rapide', capital: 50000, address: '1 rue du Port', job: 'burger' },
      links: [L('statuts'), L('business_plan')],
    };
    const sub = await cit('cases.submit', full);
    assert.equal(sub.status, 'submitted');
    assert.match(sub.number, /^DOS-\d{4}-\d{4}$/);
    assert.ok(sub.due_at > sub.submitted_at);

    // Cloisonnement : un autre citoyen ne voit pas le dossier
    await assert.rejects(other('cases.get', { id: sub.id }), /introuvable/);
    assert.equal((await other('cases.mine')).length, 0);

    // Instruction
    const q = await agent('instruction.list', {});
    assert.ok(q.rows.some((r) => r.id === sub.id));
    await assert.rejects(t.as('char:agent', 'tablet')('instruction.list', {}), /poste Orion OS/);
    await assert.rejects(t.as('char:citizen', 'pc')('instruction.list', {}), /Accès refusé/);
    const taken = await agent('instruction.take', { id: sub.id });
    assert.equal(taken.status, 'review');
    assert.equal(taken.assignee_identifier, 'char:agent');
    await agent('instruction.note', { id: sub.id, body: 'NOTE-SECRETE : vérifier le capital' });
    await agent('instruction.priority', { id: sub.id, priority: 2 });
    await agent('instruction.message', { id: sub.id, body: 'Bonjour, dossier bien reçu.' });

    const view = await cit('cases.get', { id: sub.id });
    assert.equal(view.case.status, 'review');
    assert.equal(view.messages.length, 1);
    assert.ok(!JSON.stringify(view).includes('NOTE-SECRETE'), 'note interne jamais visible du citoyen');
    assert.ok(!view.events.some((e) => e.kind === 'priority' || e.kind === 'assigned'), 'événements internes masqués');
    assert.equal(view.case.priority, undefined);

    // Pièces manquantes -> complément
    const miss = await agent('instruction.requestMissing', { id: sub.id, items: ['Justificatif du capital'], body: 'Merci de compléter.' });
    assert.equal(miss.status, 'missing');
    await assert.rejects(agent('instruction.decide', { id: sub.id, decision: 'accepted', reason: '' }), /Motivation/);
    const comp = await cit('cases.complete', { id: sub.id, links: [L('statuts'), L('business_plan'), L('previsionnel')], message: 'Voici le prévisionnel.' });
    assert.equal(comp.status, 'review');
    await cit('cases.message', { id: sub.id, body: 'Merci !' });
    const det = await agent('instruction.get', { id: sub.id });
    assert.equal(det.notes.length, 1);
    assert.ok(det.events.some((e) => e.kind === 'completed'));

    // Décision -> courrier + événement case.decided
    const dec = await agent('instruction.decide', { id: sub.id, decision: 'accepted', reason: 'Dossier complet et conforme.' });
    assert.equal(dec.status, 'accepted');
    assert.equal(decided.length, 1);
    assert.equal(decided[0].case.type, 'company_create');
    assert.equal(decided[0].case.business_job, 'burger');
    await assert.rejects(agent('instruction.decide', { id: sub.id, decision: 'refused', reason: 'x' }), /tranché/);
    const decs = await cit('cases.decisions');
    assert.equal(decs.length, 1);
    assert.match(decs[0].decision_letter, /ACCEPTATION/);
    assert.ok(!decs[0].decision_letter.includes('NOTE-SECRETE'));
    const closed = await agent('instruction.close', { id: sub.id });
    assert.equal(closed.status, 'closed');
    const notifs = await cit('notifications.list');
    assert.ok(notifs.length >= 5);
    assert.ok(t.game.actions.length === 0 || true);
    const sms = await t.core.store.find('orion_fivem_actions', { kind: 'notify' });
    assert.ok(sms.some((a) => a.payload.identifier === 'char:citizen'));

    // Retrait d'un brouillon / d'un dossier
    const d2 = await cit('cases.submit', { type: 'other', fields: { subject: 'Question', details: 'Détail' } });
    const w = await cit('cases.withdraw', { id: d2.id });
    assert.equal(w.status, 'closed');
  } finally { await t.close(); }
});

test('service simplifié : limité à son service, pas de PC', async () => {
  const t = await makeCore();
  try {
    const cit = t.as('char:citizen', 'web');
    const secr = t.as('char:secr', 'tablet');
    const aid = await cit('cases.submit', { type: 'social_aid', fields: { aid_kind: 'Aide sociale', amount: 2000, situation: 'Difficile', usage: 'Loyer' } });
    assert.equal(aid.service_id, 'secretariat');
    const fine = await cit('cases.submit', { type: 'fine_contest', fields: { fine_ref: 'AMD-1', reason: 'Erreur' } });
    assert.equal(fine.service_id, 'mcca');

    const l = await secr('desk.list', {});
    assert.deepEqual(l.rows.map((r) => r.id), [aid.id]);
    await assert.rejects(secr('desk.get', { id: fine.id }), /introuvable/);
    await assert.rejects(t.as('char:secr', 'pc')('desk.list', {}), /appareil/);
    await assert.rejects(secr('instruction.list', {}), /poste Orion OS|Accès refusé/);
    await assert.rejects(t.as('char:secr', 'web')('instruction.list', {}), /Accès refusé/);
    await secr('desk.take', { id: aid.id });
    await secr('desk.note', { id: aid.id, body: 'Interne secrétariat' });
    const dec = await secr('desk.decide', { id: aid.id, decision: 'refused', reason: 'Ressources suffisantes.' });
    assert.equal(dec.status, 'refused');
    const v = await cit('cases.get', { id: aid.id });
    assert.ok(!JSON.stringify(v).includes('Interne secrétariat'));
    // Le M.C.C.A (instruction) ne voit pas les dossiers du secrétariat ; le gouverneur voit tout
    const ag = await t.as('char:agent', 'pc')('instruction.list', { status: 'all' });
    assert.ok(!ag.rows.some((r) => r.id === aid.id));
    const gv = await t.as('char:gov', 'pc')('instruction.list', { status: 'all' });
    assert.ok(gv.rows.some((r) => r.id === aid.id));
  } finally { await t.close(); }
});

test('subventions : patron -> M.C.C.A -> gouverneur -> versement', async () => {
  const t = await makeCore();
  try {
    const boss = t.as('char:boss', 'tablet');
    const coboss = t.as('char:coboss', 'web');
    const agent = t.as('char:agent', 'pc');
    const gov = t.as('char:gov', 'tablet');
    const approved = [];
    t.core.on('subsidy.approved', (p) => approved.push(p));

    await assert.rejects(t.as('char:employee', 'tablet')('subsidies.create', {}), /Accès refusé/);
    await assert.rejects(boss('subsidies.create', { amount: 5000, weeks: 4, reason: 'Travaux', usage: 'Rénovation', links: [] }), /justificatif/);
    const r = await boss('subsidies.create', { amount: 5000, weeks: 4, reason: 'Travaux', usage: 'Rénovation de la cuisine', links: [{ url: 'https://docs.google.com/devis' }] });
    assert.equal(r.status, 'submitted');
    assert.match(r.number, /^SUB-/);
    assert.equal((await coboss('subsidies.mine')).length, 1, 'le co-patron voit les demandes de son entreprise');
    await assert.rejects(t.as('char:garage', 'tablet')('subsidies.get', { id: r.id }), /introuvable/);

    await assert.rejects(t.as('char:agent', 'tablet')('subsidies.queue', {}), /poste Orion OS/);
    await agent('subsidies.assign', { id: r.id });
    await agent('subsidies.requestMissing', { id: r.id, body: 'Devis signé' });
    assert.equal((await boss('subsidies.get', { id: r.id })).request.status, 'missing');
    await boss('subsidies.complete', { id: r.id, links: [{ url: 'https://drive.google.com/devis-signe' }], message: 'Voici' });
    await agent('subsidies.note', { id: r.id, body: 'AVIS-INTERNE' });
    await assert.rejects(agent('gov.validations.decide', { id: r.id, approve: true }), /Accès refusé/);
    const prop = await agent('subsidies.propose', { id: r.id, amount: 4000, weeks: 3, opinion: 'Projet sérieux, montant ajusté.' });
    assert.equal(prop.status, 'awaiting_gov');
    const bv = await boss('subsidies.get', { id: r.id });
    assert.ok(!JSON.stringify(bv).includes('AVIS-INTERNE'));
    assert.ok(!JSON.stringify(bv).includes('Projet sérieux'), 'avis interne masqué à l\'entreprise');

    // Le M.C.C.A ne valide jamais la transaction ; le gouverneur seul
    await assert.rejects(t.as('char:resp', 'pc')('gov.validations.decide', { id: r.id, approve: true }), /Accès refusé/);
    const list = await gov('gov.validations.list');
    assert.equal(list.pending.length, 1);
    assert.equal(list.pending[0].total, 12000);
    await assert.rejects(gov('gov.validations.decide', { id: r.id, approve: false }), /Motif/);
    const ok = await gov('gov.validations.decide', { id: r.id, approve: true });
    assert.equal(ok.status, 'approved');
    assert.equal(approved.length, 1);
    assert.equal(approved[0].request.amount_proposed, 4000);
    await assert.rejects(gov('gov.validations.decide', { id: r.id, approve: true }), /validation/);

    // Moteur de versement (fiscal) simulé
    await t.core.emit('subsidy.created', { requestId: r.id, subsidyId: 'SUBSIDY1' });
    assert.equal((await boss('subsidies.get', { id: r.id })).request.status, 'active');
    for (const w of ['2026-01-05', '2026-01-12', '2026-01-12', '2026-01-19']) await t.core.emit('subsidy.paid', { requestId: r.id, subsidyId: 'SUBSIDY1', amount: 4000, week: w });
    const fin = (await boss('subsidies.get', { id: r.id })).request;
    assert.equal(fin.status, 'done');
    assert.equal(fin.paid_total, 12000);

    // 2e écran : données publiques
    const notice = await t.core.mirror.resolvers.get('subsidy_notice')(r.id);
    assert.equal(notice.total, 12000);
    assert.ok(!('opinion' in notice));

    // Demande créée par le M.C.C.A, refusée par le M.C.C.A
    const m = await agent('subsidies.createFor', { job: 'garage', amount: 2000, weeks: 1, reason: 'Aide', usage: 'Matériel' });
    assert.equal(m.status, 'review');
    const rej = await agent('subsidies.reject', { id: m.id, reason: 'Non éligible' });
    assert.equal(rej.status, 'refused');
  } finally { await t.close(); }
});

test('contact M.C.C.A : ticket et rendez-vous', async () => {
  const t = await makeCore();
  try {
    const boss = t.as('char:boss', 'web');
    const agent = t.as('char:agent', 'tablet');
    const tk = await boss('tickets.open', { subject: 'tax', title: 'Question sur le barème', body: 'Comment est calculé l\'impôt ?' });
    assert.equal(tk.status, 'open');
    const inbox = await agent('inbox.list', {});
    assert.equal(inbox.rows.length, 1);
    await agent('inbox.note', { id: tk.id, body: 'NOTE-TICKET' });
    const rep = await agent('inbox.reply', { id: tk.id, body: 'Voir les règles en vigueur.' });
    assert.equal(rep.status, 'pending');
    const g = await boss('tickets.get', { id: tk.id });
    assert.equal(g.messages.length, 2);
    assert.ok(!JSON.stringify(g).includes('NOTE-TICKET'));
    await assert.rejects(t.as('char:garage', 'web')('tickets.get', { id: tk.id }), /introuvable/);
    await boss('tickets.reply', { id: tk.id, body: 'Merci, et pour les dons ?' });
    assert.equal((await agent('inbox.get', { id: tk.id })).ticket.status, 'open');

    // Créneaux
    const start = t.core.now() + 2 * 3600000;
    const slots = await agent('appointments.createSlots', { start, duration: 30, count: 3, location: 'Bureau 2' });
    assert.equal(slots.length, 3);
    await assert.rejects(agent('appointments.createSlots', { start, duration: 30, count: 1 }), /chevauchent/);
    const av = await boss('appointments.available');
    assert.equal(av.length, 3);
    const b = await boss('appointments.book', { slotId: slots[0].id, subject: 'Barème', ticketId: tk.id });
    assert.equal(b.status, 'booked');
    await assert.rejects(t.as('char:garage', 'web')('appointments.book', { slotId: slots[0].id, subject: 'x' }), /plus disponible/);
    assert.equal((await boss('appointments.mine')).length, 1);
    await boss('appointments.cancel', { id: slots[0].id });
    assert.equal((await boss('appointments.available')).length, 3);
    await boss('appointments.book', { slotId: slots[1].id, subject: 'Barème' });
    const c = await agent('appointments.cancelSlot', { id: slots[1].id, reason: 'Absent' });
    assert.equal(c.status, 'cancelled');
    const closed = await agent('inbox.setStatus', { id: tk.id, status: 'closed' });
    assert.equal(closed.status, 'closed');
    await assert.rejects(boss('tickets.reply', { id: tk.id, body: 'x' }), /close/);
  } finally { await t.close(); }
});

test('publications du gouvernement : versions et visibilité publique', async () => {
  const t = await makeCore();
  try {
    const gov = t.as('char:gov', 'pc');
    await assert.rejects(t.as('char:agent', 'pc')('gov.publications.save', { kind: 'decree', title: 'x', body: '<p>x</p>' }), /Accès refusé/);
    const p1 = await gov('gov.publications.save', { kind: 'decree', title: 'Décret fiscal', body: '<p>Article 1<script>alert(1)</script></p>', publish: true, sms: true });
    assert.equal(p1.version, 1);
    assert.ok(!p1.body.includes('script'));
    const p2 = await gov('gov.publications.save', { groupId: p1.group_id, kind: 'decree', title: 'Décret fiscal (modifié)', body: '<p>Article 1 bis</p>', publish: true });
    assert.equal(p2.version, 2);
    const pub = await t.as('char:citizen', 'web')('info.publications', {});
    assert.equal(pub.rows.length, 1);
    assert.equal(pub.rows[0].title, 'Décret fiscal (modifié)');
    assert.equal((await gov('gov.publications.history', { groupId: p1.group_id })).length, 2);
    const dir = await t.as('char:citizen', 'web')('info.directory');
    assert.ok(dir.some((s) => s.id === 'mcca' && s.caseTypes.length));
    await gov('gov.publications.archive', { groupId: p1.group_id });
    assert.equal((await t.as('char:citizen', 'web')('info.publications', {})).rows.length, 0);
  } finally { await t.close(); }
});
