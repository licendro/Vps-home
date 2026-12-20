// Contrôles / PV (financier et hygiène), mises en demeure, amendes, licences de compétition,
// fiches de compétition, budget, référence légale, espace conformité du patron.
import { str, int, money, bool, oneOf, id, arr, obj } from '../../lib/validate.js';
import { PC_WEB, ALL, fmtD, fmtMoney, parseWhen } from './lib.js';

export default function registerEnforcement(core, lib) {
  const { store } = core;
  const DAY = core.DAY;
  const M = () => lib.cfg();
  const who = (ctx) => ({ id: ctx.identifier, name: ctx.role.name });

  // ---------------------------------------------------------------------------------------
  // Vues calculées
  // ---------------------------------------------------------------------------------------
  const noticeView = (n, now = core.now()) => n && ({ ...n, overdue: n.state === 'open' && Number(n.due_at) < now });
  const sanctionView = (s, now = core.now()) => s && ({ ...s, amount: Number(s.amount), late: s.status === 'validated' && !!s.due_at && Number(s.due_at) < now });
  function licenceView(l, now = core.now()) {
    if (!l) return l;
    let state = l.state;
    if (state === 'suspended' && l.suspended_until && Number(l.suspended_until) < now) state = 'active';
    if (state === 'active' && Number(l.ends_at) < now) state = 'expired';
    const label = { active: 'Valide', suspended: 'Suspendue', withdrawn: 'Retirée', expired: 'Expirée' }[state] || state;
    return { ...l, state, label, expiresSoon: state === 'active' && Number(l.ends_at) - now < (M().licence.warnDays || 3) * DAY };
  }
  lib.views = { noticeView, sanctionView, licenceView };

  async function newSanction(ctx, { job, label, motif, amount, controlId = null, noticeId = null }) {
    const s = await store.insert('orion_sanctions', {
      number: await store.nextNumber('AM'), job, job_label: label, motif: String(motif).slice(0, 600), amount,
      status: 'proposed', control_id: controlId, notice_id: noticeId, created_by: ctx.identifier, created_name: ctx.role.name,
    });
    await core.audit(ctx, 'mcca_sanction', { target: label, details: `Amende ${s.number} de ${fmtMoney(amount)} proposée : ${motif}`, refType: 'sanction', refId: s.id });
    return s;
  }
  async function newNotice(ctx, { job, label, motif, days, controlId = null }) {
    const n = await store.insert('orion_notices', {
      number: await store.nextNumber('MED'), job, job_label: label, motif: String(motif).slice(0, 600), state: 'open',
      due_at: core.now() + days * DAY, control_id: controlId, created_by: ctx.identifier, created_name: ctx.role.name,
    });
    await core.audit(ctx, 'mcca_notice', { target: label, details: `${n.number} : ${motif} (sous ${days} jours)`, refType: 'notice', refId: n.id });
    await lib.notifyBosses(job, 'Mise en demeure du M.C.C.A', `${n.number} : correction exigée avant le ${fmtD(n.due_at)}. Motif : ${motif}`);
    return n;
  }
  lib.newSanction = newSanction;

  // ---------------------------------------------------------------------------------------
  // Référentiel des formulaires
  // ---------------------------------------------------------------------------------------
  core.rpc('mcca.controls.ref', { need: 'mcca', devices: PC_WEB }, async () => {
    const m = M();
    return {
      ctrlTypes: m.ctrlTypes, results: m.results, checks: m.checks, manquements: m.manquements, offences: m.offences, fraud: m.fraud,
      hygiene: m.hygiene, noticeDays: m.noticeDays, fineDays: m.fineDays, failedNoticeFine: m.failedNoticeFine, licence: m.licence,
    };
  });

  // ---------------------------------------------------------------------------------------
  // Contrôles
  // ---------------------------------------------------------------------------------------
  core.rpc('mcca.controls.list', { need: 'mcca.view', devices: PC_WEB }, async (ctx, p) => {
    const where = {};
    if (p.kind) where.kind = oneOf(p.kind, ['fin', 'hyg'], 'Type');
    if (p.job) where.job = str(p.job, 60);
    if (p.investigationId) where.investigation_id = id(p.investigationId);
    const rows = await store.find('orion_controls', where, { order: 'at DESC', limit: 300 });
    return rows.map(({ data, ...r }) => r);
  });

  core.rpc('mcca.controls.get', { need: 'mcca.view', devices: PC_WEB }, async (ctx, p) => {
    const c = await store.get('orion_controls', id(p.id));
    if (!c) core.fail('Contrôle introuvable.');
    const now = core.now();
    const notices = (await store.find('orion_notices', { control_id: c.id })).map((n) => noticeView(n, now));
    const sanctions = (await store.find('orion_sanctions', { control_id: c.id })).map((s) => sanctionView(s, now));
    await core.audit(ctx, 'mcca_control_view', { target: c.job_label, details: c.number, refType: 'control', refId: c.id });
    return { ...c, notices, sanctions };
  });

  core.rpc('mcca.controls.save', { need: 'mcca.controls', devices: PC_WEB }, async (ctx, p) => {
    const m = M();
    const b = await lib.business(p.job);
    const kind = p.kind === 'hyg' ? 'hyg' : 'fin';
    const result = oneOf(str(p.result, 20), m.results, 'Résultat du contrôle');
    const ctrlType = kind === 'hyg' ? 'Hygiène et sécurité' : oneOf(str(p.ctrlType, 80), m.ctrlTypes, 'Type de contrôle');
    const data = { notes: str(p.notes, 3000, { multiline: true }) };
    if (kind === 'fin') {
      data.checks = {};
      const ch = p.checks && typeof p.checks === 'object' ? p.checks : {};
      for (const c of m.checks) data.checks[c.id] = ['ok', 'ko', 'na'].includes(ch[c.id]) ? ch[c.id] : 'na';
      data.manquements = arr(p.manquements, 30).map((x) => String(x)).filter((a) => m.manquements.some((r) => r.article === a));
      const lvl = p.fraudLevel === '' || p.fraudLevel === undefined || p.fraudLevel === null ? null : int(p.fraudLevel, { min: 0, max: m.fraud.length - 1, label: 'Niveau de fraude' });
      if (lvl !== null) {
        const evaded = money(p.evaded ?? 0);
        const recid = bool(p.recid), obstruction = bool(p.obstruction);
        const rate = m.fraud[lvl].rate * (recid ? 2 : 1);
        data.fraud = { level: lvl, label: m.fraud[lvl].label, evaded, rate, recid, obstruction, fine: Math.floor(evaded * rate / 100) + (obstruction ? evaded : 0) };
      }
      data.offences = arr(p.offences, 30).map((x) => Number(x)).filter((i) => Number.isInteger(i) && m.offences[i]);
    } else {
      const h = m.hygiene;
      if (!bool(p.conflict)) core.fail('Attestation d\'absence de conflit d\'intérêts obligatoire.');
      data.conflict = true;
      data.activite = p.activite ? oneOf(str(p.activite, 120), h.activities, 'Activité') : '';
      data.lieu = str(p.lieu, 150); data.recuPar = str(p.recuPar, 120);
      data.constats = str(p.constats, 3000, { multiline: true }); data.preuves = str(p.preuves, 1000, { multiline: true });
      data.observations = str(p.observations, 2000, { multiline: true });
      data.danger = bool(p.danger);
      data.suite = int(p.suite ?? 1, { min: 1, max: h.suites.length, label: 'Suite donnée' });
      data.urgence = str(p.urgence, 400); data.motif = str(p.motif, 600);
      data.hygSanctions = arr(p.hygSanctions, 20).map(Number).filter((i) => Number.isInteger(i) && h.sanctions[i]);
    }
    const nextDays = p.nextDays ? int(p.nextDays, { min: 0, max: 90, label: 'Contre-visite' }) : 0;
    const fines = arr(p.fines, 12).map((f) => ({ amount: money(f && f.amount), motif: str(f && f.motif, 600) }))
      .filter((f) => f.amount > 0 && f.motif.length >= 3);
    if (kind === 'fin' && data.fraud && data.fraud.fine > 0 && bool(p.fraudFine)) fines.push({ amount: data.fraud.fine, motif: `Redressement — ${data.fraud.label} (${data.fraud.rate} % de ${fmtMoney(data.fraud.evaded)})` });
    const total = fines.reduce((a, f) => a + f.amount, 0);
    const invId = p.investigationId ? id(p.investigationId) : null;
    const c = await store.insert('orion_controls', {
      number: await store.nextNumber('PV'), job: b.job, job_label: b.label, kind, ctrl_type: ctrlType, result,
      transmitted: bool(p.transmitted), at: core.now(), agent_identifier: ctx.identifier, agent_name: ctx.role.name,
      amount: total, data, next_at: nextDays ? core.now() + nextDays * DAY : null, investigation_id: invId,
    });
    await core.audit(ctx, 'mcca_control', { target: b.label, details: `${c.number} (${ctrlType}) : ${result}${total ? `, ${fmtMoney(total)} d'amendes proposées` : ''}${c.transmitted ? ', transmis LSPD / DOJ' : ''}`, refType: 'control', refId: c.id });
    let notice = null;
    const wantsNotice = bool(p.notice) || (kind === 'hyg' && data.suite === M().hygiene.noticeSuite);
    if (wantsNotice) {
      let motif = str(p.noticeMotif, 600);
      if (motif.length < 3) motif = kind === 'hyg' ? (data.motif || 'Manquements d\'hygiène et de sécurité') : `Manquements relevés au contrôle ${c.number}`;
      const days = p.noticeDays ? int(p.noticeDays, { min: 1, max: 30, label: 'Délai' }) : m.noticeDays;
      notice = await newNotice(ctx, { job: b.job, label: b.label, motif, days, controlId: c.id });
    }
    const sanctions = [];
    for (const f of fines) sanctions.push(await newSanction(ctx, { job: b.job, label: b.label, motif: f.motif, amount: f.amount, controlId: c.id }));
    if (c.next_at) {
      await store.insert('orion_calendar_events', { title: `Contre-visite ${b.label} (${c.number})`, kind: 'control', starts_at: c.next_at, job: b.job, job_label: b.label,
        ref_type: 'control', ref_id: c.id, visibility: 'service', owner_identifier: ctx.identifier, owner_name: ctx.role.name, attendees: [] });
    }
    if (invId) {
      await store.insert('orion_investigation_items', { investigation_id: invId, kind: 'link', title: `Contrôle ${c.number} — ${result}`, ref_type: 'control', ref_id: c.id,
        at: c.at, author_identifier: ctx.identifier, author_name: ctx.role.name });
    }
    return { ...c, notice, sanctions };
  });

  core.rpc('mcca.controls.transmit', { need: 'mcca.controls', devices: PC_WEB }, async (ctx, p) => {
    const c = await store.get('orion_controls', id(p.id));
    if (!c) core.fail('Contrôle introuvable.');
    const up = await store.update('orion_controls', c.id, { transmitted: true });
    await core.audit(ctx, 'mcca_control_transmit', { target: c.job_label, details: `${c.number} transmis au LSPD / DOJ${p.note ? ' : ' + str(p.note, 300) : ''}`, refType: 'control', refId: c.id });
    return up;
  });

  core.rpc('mcca.controls.delete', { need: 'mcca.taxWaive', devices: PC_WEB }, async (ctx, p) => {
    const c = await store.get('orion_controls', id(p.id));
    if (!c) core.fail('Contrôle introuvable.');
    const paid = await store.find('orion_sanctions', { control_id: c.id, status: ['paid', 'paying'] });
    if (paid.length) core.fail('Une amende de ce contrôle a déjà été payée : suppression impossible.');
    for (const s of await store.find('orion_sanctions', { control_id: c.id, status: ['proposed', 'validated'] })) {
      await store.update('orion_sanctions', s.id, { status: 'cancelled', decided_by: ctx.identifier, decided_name: ctx.role.name, decided_at: core.now(), note: 'Contrôle supprimé' });
    }
    for (const n of await store.find('orion_notices', { control_id: c.id })) await store.remove('orion_notices', n.id);
    await store.remove('orion_controls', c.id);
    await core.audit(ctx, 'mcca_control_delete', { target: c.job_label, details: `${c.number} supprimé`, refType: 'control', refId: c.id });
    return { ok: true };
  });

  // ---------------------------------------------------------------------------------------
  // Mises en demeure
  // ---------------------------------------------------------------------------------------
  core.rpc('mcca.notices.list', { need: 'mcca.view', devices: PC_WEB }, async (ctx, p) => {
    const where = {};
    if (p.state) where.state = oneOf(p.state, ['open', 'done', 'failed'], 'État');
    if (p.job) where.job = str(p.job, 60);
    const now = core.now();
    return (await store.find('orion_notices', where, { order: p.state === 'open' ? 'due_at ASC' : 'created_at DESC', limit: 300 })).map((n) => noticeView(n, now));
  });

  core.rpc('mcca.notices.create', { need: 'mcca.controls', devices: PC_WEB }, async (ctx, p) => {
    const b = await lib.business(p.job);
    const motif = str(p.motif, 600, { required: true, label: 'Motif' });
    if (motif.length < 5) core.fail('Motif obligatoire (5 caractères minimum).');
    const days = p.days ? int(p.days, { min: 1, max: 30, label: 'Délai' }) : M().noticeDays;
    return noticeView(await newNotice(ctx, { job: b.job, label: b.label, motif, days, controlId: p.controlId ? id(p.controlId) : null }));
  });

  // Clôture : respectée ('done') ou non respectée ('failed' -> amende proposée automatiquement).
  core.rpc('mcca.notices.close', { need: 'mcca.controls', devices: PC_WEB }, async (ctx, p) => {
    const n = await store.get('orion_notices', id(p.id));
    if (!n || n.state !== 'open') core.fail('Mise en demeure introuvable ou déjà clôturée.');
    const state = oneOf(p.state, ['done', 'failed'], 'Issue');
    const note = str(p.note, 600);
    const up = await store.update('orion_notices', n.id, { state, closed_by: ctx.identifier, closed_name: ctx.role.name, closed_at: core.now(), close_note: note || null }, { state: 'open' });
    if (!up) core.fail('Mise en demeure déjà clôturée.');
    await core.audit(ctx, 'mcca_notice_close', { target: n.job_label, details: `${n.number} : ${state === 'done' ? 'corrections constatées' : 'non respectée'}`, refType: 'notice', refId: n.id });
    let sanction = null;
    if (state === 'failed') {
      const amount = p.amount === undefined || p.amount === null || p.amount === '' ? Number(M().failedNoticeFine) || 0 : money(p.amount);
      if (amount > 0) {
        sanction = await newSanction(ctx, { job: n.job, label: n.job_label, motif: `Mise en demeure ${n.number} non respectée`, amount, controlId: n.control_id, noticeId: n.id });
        await store.update('orion_notices', n.id, { sanction_id: sanction.id });
      }
    } else {
      await lib.notifyBosses(n.job, 'Mise en demeure levée', `${n.number} : les corrections ont été constatées par le M.C.C.A.`);
    }
    return { notice: noticeView(await store.get('orion_notices', n.id)), sanction: sanction && sanctionView(sanction) };
  });

  // ---------------------------------------------------------------------------------------
  // Amendes
  // ---------------------------------------------------------------------------------------
  core.rpc('mcca.sanctions.list', { need: 'mcca.view', devices: PC_WEB }, async (ctx, p) => {
    const where = {};
    if (p.status && p.status !== 'all') where.status = oneOf(p.status, ['proposed', 'validated', 'paying', 'paid', 'cancelled'], 'Statut');
    if (p.job) where.job = str(p.job, 60);
    const now = core.now();
    let rows = (await store.find('orion_sanctions', where, { order: 'created_at DESC', limit: 300 })).map((s) => sanctionView(s, now));
    if (p.late) rows = rows.filter((s) => s.late);
    return rows;
  });

  core.rpc('mcca.sanctions.create', { need: 'mcca.controls', devices: PC_WEB }, async (ctx, p) => {
    const b = await lib.business(p.job);
    const amount = money(p.amount);
    if (amount <= 0) core.fail('Montant invalide.');
    const motif = str(p.motif, 600, { required: true, label: 'Motif' });
    if (motif.length < 5) core.fail('Motif obligatoire (5 caractères minimum).');
    return sanctionView(await newSanction(ctx, { job: b.job, label: b.label, motif, amount, controlId: p.controlId ? id(p.controlId) : null }));
  });

  // Validation (montant ajustable) ou annulation — mcca.taxWaive.
  core.rpc('mcca.sanctions.decide', { need: 'mcca.taxWaive', devices: PC_WEB }, async (ctx, p) => {
    const s = await store.get('orion_sanctions', id(p.id));
    if (!s || !['proposed', 'validated'].includes(s.status)) core.fail('Amende introuvable ou déjà réglée.');
    const note = str(p.note, 600);
    const action = oneOf(p.action, ['validate', 'cancel'], 'Action');
    if (action === 'cancel') {
      if (note.length < 5) core.fail('Motif d\'annulation obligatoire.');
      const up = await store.update('orion_sanctions', s.id, { status: 'cancelled', decided_by: ctx.identifier, decided_name: ctx.role.name, decided_at: core.now(), note }, { status: s.status });
      if (!up) core.fail('Amende modifiée entre-temps, rechargez.');
      await core.audit(ctx, 'mcca_sanction_decide', { target: s.job_label, details: `${s.number} annulée : ${note}`, refType: 'sanction', refId: s.id });
      return sanctionView(up);
    }
    if (s.status !== 'proposed') core.fail('Amende déjà validée.');
    const amount = p.amount === undefined || p.amount === null || p.amount === '' ? Number(s.amount) : money(p.amount);
    if (amount <= 0) core.fail('Montant invalide.');
    const due = core.now() + (Number(M().fineDays) || 3) * DAY;
    const up = await store.update('orion_sanctions', s.id, { status: 'validated', amount, due_at: due, decided_by: ctx.identifier, decided_name: ctx.role.name, decided_at: core.now(), note: note || null }, { status: 'proposed' });
    if (!up) core.fail('Amende modifiée entre-temps, rechargez.');
    await core.audit(ctx, 'mcca_sanction_decide', { target: s.job_label, details: `${s.number} validée : ${fmtMoney(amount)}${amount !== Number(s.amount) ? ` (au lieu de ${fmtMoney(s.amount)})` : ''}`, refType: 'sanction', refId: s.id });
    await lib.notifyBosses(s.job, 'Amende à régler', `${s.number} : ${fmtMoney(amount)} à régler avant le ${fmtD(due)} (Espace entreprise › Conformité).`);
    return sanctionView(up);
  });

  // Paiement constaté hors interface (au guichet) : rien n'est débité.
  core.rpc('mcca.sanctions.markPaid', { need: 'mcca.taxWaive', devices: PC_WEB }, async (ctx, p) => {
    const s = await store.get('orion_sanctions', id(p.id));
    if (!s || s.status !== 'validated') core.fail('Amende introuvable ou non validée.');
    const up = await store.update('orion_sanctions', s.id, { status: 'paid', paid_name: ctx.role.name, paid_at: core.now(), paid_how: 'guichet' }, { status: 'validated' });
    if (!up) core.fail('Amende modifiée entre-temps, rechargez.');
    await core.audit(ctx, 'mcca_sanction_paid', { target: s.job_label, details: `${s.number} : ${fmtMoney(s.amount)} réglés au guichet`, refType: 'sanction', refId: s.id });
    return sanctionView(up);
  });

  // ---- Paiement par le patron : virement société -> trésorerie, via la file d'actions --------
  async function paySanction(ctx, sanctionId, job) {
    const s = await store.get('orion_sanctions', sanctionId);
    if (!s || s.job !== job) core.fail('Amende introuvable.');
    if (s.status === 'paying') core.fail('Paiement déjà en cours.');
    if (s.status !== 'validated') core.fail('Cette amende n\'est pas à régler.');
    const attempt = (Number(s.pay_attempts) || 0) + 1;
    const claimed = await store.update('orion_sanctions', s.id, { status: 'paying', pay_attempts: attempt, paid_name: ctx.role.name }, { status: 'validated' });
    if (!claimed) core.fail('Paiement déjà en cours.');
    const treasury = core.cfg('Tax.treasury', core.cfg('Gov.job', 'gouvernement'));
    const action = await core.actions.enqueue('money.transfer', {
      from: { type: 'business', id: s.job }, to: { type: 'business', id: treasury }, amount: Number(s.amount),
      reason: `Amende ${s.number} — M.C.C.A`, payer: ctx.identifier,
    }, { dedupe: `sanction:${s.id}:${attempt}`, refType: 'sanction', refId: s.id });
    await store.update('orion_sanctions', s.id, { action_id: action.id });
    await core.audit(ctx, 'mcca_sanction_pay', { target: s.job_label, details: `${s.number} : paiement de ${fmtMoney(s.amount)} demandé (compte société)`, refType: 'sanction', refId: s.id });
    return sanctionView(await store.get('orion_sanctions', s.id));
  }

  async function settle(sanctionId, ok, error) {
    const s = await store.get('orion_sanctions', sanctionId);
    if (!s || s.status !== 'paying') return;
    if (ok) {
      const up = await store.update('orion_sanctions', s.id, { status: 'paid', paid_at: core.now(), paid_how: 'societe' }, { status: 'paying' });
      if (!up) return;
      await core.audit(core.SYSTEM, 'mcca_sanction_paid', { target: s.job_label, details: `${s.number} : ${fmtMoney(s.amount)} payés depuis le compte de la société`, refType: 'sanction', refId: s.id });
      await lib.notifyBosses(s.job, 'Amende réglée', `${s.number} : paiement de ${fmtMoney(s.amount)} reçu par le Trésor.`);
    } else {
      const up = await store.update('orion_sanctions', s.id, { status: 'validated' }, { status: 'paying' });
      if (!up) return;
      await core.audit(core.SYSTEM, 'mcca_sanction_pay_failed', { target: s.job_label, details: `${s.number} : ${error || 'paiement refusé'}`, refType: 'sanction', refId: s.id });
      await lib.notifyBosses(s.job, 'Paiement d\'amende refusé', `${s.number} : ${error || 'paiement refusé'}. Vérifiez le solde du compte société puis réessayez.`);
    }
  }
  core.actions.onDone('money.transfer', async (a) => { if (a.ref_type === 'sanction') await settle(a.ref_id, true); });
  core.actions.onFailed('money.transfer', async (a, err) => { if (a.ref_type === 'sanction') await settle(a.ref_id, false, err); });
  // Rattrapage (crash entre l'exécution et la suite) : une amende « paying » suit l'état de son action.
  core.every('mcca-sanctions-reconcile', 120000, async () => {
    for (const s of await store.find('orion_sanctions', { status: 'paying' })) {
      const a = s.action_id ? await store.get('orion_fivem_actions', s.action_id) : null;
      if (!a) { if (core.now() - Number(s.updated_at) > 600000) await settle(s.id, false, 'Paiement interrompu'); continue; }
      if (a.status === 'done') await settle(s.id, true);
      else if (a.status === 'failed') await settle(s.id, false, a.error);
    }
  }, 'fivem');

  // ---------------------------------------------------------------------------------------
  // Licences de compétition + fiches
  // ---------------------------------------------------------------------------------------
  core.rpc('mcca.licences.list', { need: 'mcca.view', devices: PC_WEB }, async (ctx, p) => {
    const where = p.job ? { job: str(p.job, 60) } : {};
    const now = core.now();
    const rows = (await store.find('orion_licences', where, { order: 'issued_at DESC', limit: 300 })).map((l) => licenceView(l, now));
    const sheets = rows.length ? await store.find('orion_competition_sheets', { licence_id: rows.map((r) => r.id) }, { order: 'event_at DESC' }) : [];
    return rows.map((l) => ({ ...l, sheets: sheets.filter((s) => s.licence_id === l.id) }));
  });

  core.rpc('mcca.licences.create', { need: 'mcca.controls', devices: PC_WEB }, async (ctx, p) => {
    const L = M().licence;
    const b = await lib.business(p.job);
    const holder = str(p.holder, 150), event = str(p.event, 200);
    if (holder.length < 3 || event.length < 3) core.fail('Titulaire et nature de la compétition obligatoires.');
    const now = core.now();
    const all = (await store.find('orion_licences', { job: b.job })).map((l) => licenceView(l, now));
    const lastWithdraw = Math.max(0, ...all.filter((l) => l.state === 'withdrawn').map((l) => Number(l.withdrawn_at) || 0));
    if (lastWithdraw && now < lastWithdraw + L.reapplyDays * DAY) core.fail(`Licence retirée récemment : nouvelle demande possible à partir du ${fmtD(lastWithdraw + L.reapplyDays * DAY)}.`);
    const cur = all.find((l) => l.state === 'active' || l.state === 'suspended');
    if (cur) core.fail(`Cette entreprise a déjà une licence en cours (${cur.number}).`);
    const d = new Date(now + DAY); d.setHours(0, 0, 0, 0);
    const starts = d.getTime(), ends = starts + L.days * DAY - 1;
    const l = await store.insert('orion_licences', { number: await store.nextNumber('LIC'), job: b.job, job_label: b.label, holder, event, state: 'active',
      issued_by: ctx.identifier, issued_name: ctx.role.name, issued_at: now, starts_at: starts, ends_at: ends });
    await core.audit(ctx, 'mcca_licence', { target: b.label, details: `${l.number} délivrée à ${holder} (${event}), du ${fmtD(starts)} au ${fmtD(ends)}`, refType: 'licence', refId: l.id });
    await lib.notifyBosses(b.job, 'Licence de compétition délivrée', `${l.number} valable du ${fmtD(starts)} au ${fmtD(ends)}.`);
    return licenceView(l);
  });

  core.rpc('mcca.licences.state', { need: 'mcca.controls', devices: PC_WEB }, async (ctx, p) => {
    const L = M().licence;
    const raw = await store.get('orion_licences', id(p.id));
    if (!raw) core.fail('Licence introuvable.');
    const l = licenceView(raw);
    const action = oneOf(p.action, ['suspend', 'withdraw', 'restore'], 'Action');
    const reason = str(p.reason, 600);
    const now = core.now();
    if (action === 'restore') {
      if (raw.state !== 'suspended') core.fail('Cette licence n\'est pas suspendue.');
      await store.update('orion_licences', l.id, { state: 'active', suspended_until: null });
      await core.audit(ctx, 'mcca_licence_state', { target: l.job_label, details: `${l.number} : suspension levée`, refType: 'licence', refId: l.id });
      await lib.notifyBosses(l.job, 'Suspension de licence levée', `${l.number} : la suspension est levée.`);
    } else {
      if (l.state === 'withdrawn') core.fail('Licence déjà retirée.');
      if (reason.length < 5) core.fail('Motif obligatoire (5 caractères minimum).');
      if (action === 'suspend') {
        const days = int(p.days, { min: 1, max: L.suspendMax, label: 'Durée de suspension (jours)' });
        await store.update('orion_licences', l.id, { state: 'suspended', suspended_until: now + days * DAY, reason });
        await core.audit(ctx, 'mcca_licence_state', { target: l.job_label, details: `${l.number} suspendue ${days} jours : ${reason}`, refType: 'licence', refId: l.id });
        await lib.notifyBosses(l.job, 'Licence suspendue', `${l.number} suspendue ${days} jours : ${reason}`);
      } else {
        await store.update('orion_licences', l.id, { state: 'withdrawn', withdrawn_at: now, reason });
        await core.audit(ctx, 'mcca_licence_state', { target: l.job_label, details: `${l.number} retirée : ${reason}`, refType: 'licence', refId: l.id });
        await lib.notifyBosses(l.job, 'Licence retirée', `${l.number} retirée. Nouvelle demande possible dans ${L.reapplyDays} jours.`);
      }
    }
    return licenceView(await store.get('orion_licences', l.id));
  });

  async function addSheet(ctx, job, p) {
    const L = M().licence;
    const raw = await store.get('orion_licences', id(p.licenceId, 'Licence'));
    if (!raw || raw.job !== job) core.fail('Licence introuvable pour cette entreprise.');
    const l = licenceView(raw);
    if (l.state !== 'active') core.fail('Licence non valide : aucune compétition autorisée.');
    const title = str(p.title, 200);
    if (title.length < 3) core.fail('Nom de la compétition obligatoire.');
    const at = parseWhen(p.eventAt);
    if (!at) core.fail('Date et heure de la compétition invalides.');
    if (at > Number(l.ends_at)) core.fail('La compétition a lieu après la fin de validité de la licence.');
    const now = core.now();
    const late = at - now < L.sheetHours * 3600000;
    const s = await store.insert('orion_competition_sheets', { licence_id: l.id, job, title, event_at: at, received_at: now, late,
      details: str(p.details, 1000, { multiline: true }), sent_by: ctx.identifier, sent_name: ctx.role.name });
    await core.audit(ctx, 'mcca_sheet', { target: l.job_label, details: `Fiche « ${title} » (${fmtD(at)}) pour la licence ${l.number}${late ? ', HORS DÉLAI' : ''}`, refType: 'licence', refId: l.id });
    return s;
  }
  core.rpc('mcca.licences.sheet', { need: 'mcca.controls', devices: PC_WEB }, async (ctx, p) => {
    const b = await lib.business(p.job);
    return addSheet(ctx, b.job, p);
  });

  // Expirations / fins de suspension (une seule autorité : FiveM).
  core.every('mcca-licences', 600000, async () => {
    const now = core.now();
    for (const l of await store.find('orion_licences', { state: ['active', 'suspended'] })) {
      const v = licenceView(l, now);
      if (v.state !== l.state) await store.update('orion_licences', l.id, v.state === 'active' ? { state: 'active', suspended_until: null } : { state: v.state }, { state: l.state });
    }
  }, 'fivem');

  // ---------------------------------------------------------------------------------------
  // Budget (périodes bimensuelles, prévu / réalisé)
  // ---------------------------------------------------------------------------------------
  async function treasuryBalance() {
    const t = core.cfg('Tax.treasury', core.cfg('Gov.job', 'gouvernement'));
    const j = (await core.jobs()).get(t);
    return j ? j.society_balance ?? null : null;
  }
  async function realised(start, end) {
    const from = new Date(`${start}T00:00:00`).getTime(), to = new Date(`${end}T23:59:59`).getTime();
    const tax = await lib.safeOne("SELECT COALESCE(SUM(tax + surcharge), 0) AS s FROM orion_tax_declarations WHERE deleted = 0 AND status = 'paid' AND paid_at BETWEEN ? AND ?", [from, to]);
    const fines = await store.one("SELECT COALESCE(SUM(amount), 0) AS s FROM orion_sanctions WHERE deleted = 0 AND status = 'paid' AND paid_at BETWEEN ? AND ?", [from, to]);
    return { taxes: Number(tax && tax.s) || 0, fines: Number(fines && fines.s) || 0 };
  }
  core.rpc('mcca.budget.list', { need: 'mcca.budget', devices: PC_WEB }, async () => {
    const rows = await store.find('orion_budgets', {}, { order: 'start_date DESC', limit: 40 });
    const list = [];
    for (const b of rows) list.push({ ...b, realised: await realised(b.start_date, b.end_date) });
    return { list, treasury: await treasuryBalance(), template: M().budget };
  });
  core.rpc('mcca.budget.save', { need: 'mcca.budget', devices: PC_WEB }, async (ctx, p) => {
    const label = str(p.label, 120, { required: true, label: 'Nom de la période' });
    const start = str(p.start, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) core.fail('Date de début invalide.');
    const days = Number(M().budget.days) || 14;
    const end = p.end && /^\d{4}-\d{2}-\d{2}$/.test(String(p.end)) ? String(p.end) : new Date(new Date(`${start}T12:00:00`).getTime() + (days - 1) * DAY).toISOString().slice(0, 10);
    const items = arr(p.items, 60, 'Lignes').map((l) => ({ label: str(l && l.label, 80), kind: l && l.kind === 'Recette' ? 'Recette' : 'Dépense',
      planned: int(l && l.planned || 0, { min: -1e10, max: 1e10, label: 'Montant prévu' }), actual: int(l && l.actual || 0, { min: -1e10, max: 1e10, label: 'Montant réalisé' }) })).filter((l) => l.label);
    const misc = arr(p.misc, 30, 'Taxes diverses').map((l) => ({ label: str(l && l.label, 80), amount: int(l && l.amount || 0, { min: -1e10, max: 1e10, label: 'Montant' }) })).filter((l) => l.label);
    const status = p.status === 'closed' ? 'closed' : 'open';
    const opening = int(p.opening || 0, { min: -1e12, max: 1e12, label: 'Solde d\'ouverture' });
    const row = { label, start_date: start, end_date: end, status, opening, items, misc, updated_name: ctx.role.name };
    let b;
    if (p.id) {
      const cur = await store.get('orion_budgets', id(p.id));
      if (!cur) core.fail('Budget introuvable.');
      if (cur.status === 'closed' && !lib.isManager(ctx.role)) core.fail('Période clôturée : seul un responsable peut la modifier.');
      b = await store.update('orion_budgets', cur.id, row);
    } else b = await store.insert('orion_budgets', row);
    await core.audit(ctx, 'mcca_budget', { target: label, details: status === 'closed' ? 'Période clôturée' : 'Budget enregistré', refType: 'budget', refId: b.id });
    return b;
  });
  core.rpc('mcca.budget.delete', { need: ['mcca.manage', 'governor'], devices: PC_WEB }, async (ctx, p) => {
    const b = await store.get('orion_budgets', id(p.id));
    if (!b) core.fail('Budget introuvable.');
    await store.remove('orion_budgets', b.id);
    await core.audit(ctx, 'mcca_budget', { target: b.label, details: 'Budget supprimé', refType: 'budget', refId: b.id });
    return { ok: true };
  });

  // ---------------------------------------------------------------------------------------
  // Référence légale (agents : tout ; public : articles seulement)
  // ---------------------------------------------------------------------------------------
  const match = (q) => { const t = lib.fold(q); return (...fields) => !t || fields.some((f) => lib.fold(f).includes(t)); };
  core.rpc('mcca.legal', { need: 'mcca', devices: ALL }, async (ctx, p) => {
    const m = M(); const ok = match(str(p.q, 80));
    return {
      legal: m.legal.filter((l) => ok(l.article, l.text)),
      manquements: m.manquements.filter((l) => ok(l.article, l.label, l.sanction)),
      offences: m.offences.filter((l) => ok(l.label, l.class, l.extra)),
      fraud: m.fraud.filter((l) => ok(l.label, l.description)),
      hygiene: { decree: m.hygiene.decree, activities: m.hygiene.activities, sanctions: m.hygiene.sanctions.filter((l) => ok(l.label)), suites: m.hygiene.suites },
    };
  });
  core.rpc('citizen.laws', { need: 'any', devices: ALL }, async (ctx, p) => {
    const ok = match(str(p.q, 80));
    return { legal: M().legal.filter((l) => ok(l.article, l.text)), offences: M().offences.filter((l) => ok(l.label, l.class)).map(({ label, class: c, min, max }) => ({ label, class: c, min, max })) };
  });

  // ---------------------------------------------------------------------------------------
  // Espace entreprise : conformité (patron, tous appareils)
  // ---------------------------------------------------------------------------------------
  core.rpc('business.compliance', { need: 'boss', devices: ALL }, async (ctx) => {
    const job = ctx.role.boss.job;
    const now = core.now();
    const c = await lib.company(job);
    const sanctions = (await store.find('orion_sanctions', { job, status: ['validated', 'paying', 'paid'] }, { order: 'created_at DESC', limit: 50 }))
      .map((s) => { const v = sanctionView(s, now); return { id: v.id, number: v.number, motif: v.motif, amount: v.amount, status: v.status, due_at: v.due_at, late: v.late, paid_at: v.paid_at, decided_at: v.decided_at }; });
    const notices = (await store.find('orion_notices', { job }, { order: 'created_at DESC', limit: 30 }))
      .map((n) => { const v = noticeView(n, now); return { id: v.id, number: v.number, motif: v.motif, state: v.state, due_at: v.due_at, overdue: v.overdue, created_at: v.created_at, closed_at: v.closed_at }; });
    const lic = (await store.find('orion_licences', { job }, { order: 'issued_at DESC', limit: 20 })).map((l) => licenceView(l, now));
    const sheets = lic.length ? await store.find('orion_competition_sheets', { licence_id: lic.map((l) => l.id) }, { order: 'event_at DESC', limit: 60 }) : [];
    const controls = (await store.find('orion_controls', { job }, { order: 'at DESC', limit: 20 }))
      .map((x) => ({ id: x.id, number: x.number, kind: x.kind, ctrl_type: x.ctrl_type, result: x.result, at: x.at }));
    const documents = (await store.find('orion_documents', { sent_job: job, status: 'signed', public: true }, { order: 'sent_at DESC', limit: 50 }))
      .map((d) => ({ id: d.id, number: d.number, title: d.title, sent_at: d.sent_at, signed_name: d.signed_name }));
    return {
      job, label: c ? c.label : job, balance: c ? c.balance : null, sheetHours: M().licence.sheetHours,
      toPay: sanctions.filter((s) => s.status === 'validated').reduce((a, s) => a + s.amount, 0),
      sanctions, notices, controls, documents,
      licences: lic.map((l) => ({ id: l.id, number: l.number, holder: l.holder, event: l.event, state: l.state, label: l.label, starts_at: l.starts_at, ends_at: l.ends_at, suspended_until: l.suspended_until, reason: l.reason,
        sheets: sheets.filter((s) => s.licence_id === l.id).map((s) => ({ id: s.id, title: s.title, event_at: s.event_at, received_at: s.received_at, late: s.late })) })),
    };
  });
  core.rpc('business.compliance.pay', { need: 'boss', devices: ALL, rate: 10 }, async (ctx, p) => {
    const r = await core.withLock(`sanction-pay:${p.id}`, () => paySanction(ctx, id(p.id), ctx.role.boss.job));
    return { id: r.id, number: r.number, status: r.status, amount: r.amount };
  });
  core.rpc('business.compliance.sheet', { need: 'boss', devices: ALL }, async (ctx, p) => {
    const s = await addSheet(ctx, ctx.role.boss.job, obj(p));
    return { id: s.id, late: s.late };
  });

  // ---------------------------------------------------------------------------------------
  // 2ᵉ écran : données PUBLIQUES uniquement
  // ---------------------------------------------------------------------------------------
  core.mirror.register('sanction', async (refId) => {
    const s = sanctionView(await store.get('orion_sanctions', String(refId || '')));
    if (!s || s.status === 'proposed' || s.status === 'cancelled') return null;
    return { number: s.number, company: s.job_label, motif: s.motif, amount: s.amount, status: s.status, due_at: s.due_at, late: s.late, decided_at: s.decided_at, paid_at: s.paid_at, header: lib.header() };
  });
  core.mirror.register('notice', async (refId) => {
    const n = noticeView(await store.get('orion_notices', String(refId || '')));
    if (!n) return null;
    return { number: n.number, company: n.job_label, motif: n.motif, state: n.state, due_at: n.due_at, overdue: n.overdue, created_at: n.created_at, header: lib.header() };
  });
}
