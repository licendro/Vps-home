// Demandes de subvention — circuit du plan v3 :
//   patron (dépôt) -> M.C.C.A (instruction complète, pièces, montant, avis) -> 'awaiting_gov'
//   -> Gouverneur (valide UNIQUEMENT la transaction) -> événement subsidy.approved
//   -> domaine fiscal (moteur de versement) : subsidy.created ('active') puis subsidy.paid (… 'done').
import { str, int, money, id as vid, oneOf } from '../../lib/validate.js';
import {
  settings, cleanLinks, addEvent, listEvents, addMessage, listMessages, addNote, listNotes, msgBody, notifyBosses, agentsOf, mccaServiceIds, jobLabel,
} from './shared.js';

const PC_WEB = ['pc', 'web'];
const OPEN = ['submitted', 'review', 'missing'];
export const SUBSIDY_STATUS = {
  submitted: 'Déposée', review: 'En instruction', missing: 'Pièces manquantes', awaiting_gov: 'En attente de validation financière',
  approved: 'Approuvée', refused: 'Refusée', active: 'Versements en cours', done: 'Versée',
};

const num = (v) => (v === null || v === undefined ? null : Number(v));
function norm(r) {
  if (!r) return r;
  for (const k of ['amount_requested', 'amount_proposed', 'weeks', 'weeks_requested', 'proposed_at', 'decided_at', 'paid_weeks', 'paid_total', 'last_activity_at']) r[k] = num(r[k]);
  return r;
}
/** Vue entreprise : sans l'avis interne du M.C.C.A ni les notes. */
export function bossView(r) {
  if (!r) return null;
  norm(r);
  return {
    id: r.id, number: r.number, job: r.job, job_label: r.job_label, requester_name: r.requester_name, created_by_mcca: r.created_by_mcca,
    amount_requested: r.amount_requested, amount_proposed: r.amount_proposed, weeks: r.weeks, weeks_requested: r.weeks_requested,
    reason: r.reason, usage_plan: r.usage_plan, links: r.links || [], status: r.status, statusLabel: SUBSIDY_STATUS[r.status] || r.status,
    missing_note: r.status === 'missing' ? r.missing_note : null, gov_reason: r.status === 'refused' ? r.gov_reason : null,
    decided_at: r.decided_at, withdrawn: r.withdrawn, paid_weeks: r.paid_weeks, paid_total: r.paid_total,
    boss_unread: r.boss_unread, created_at: r.created_at, updated_at: r.updated_at, assignee_name: r.assignee_name,
  };
}

export default function registerSubsidies(core) {
  const { store } = core;
  const T = 'orion_subsidy_requests';
  const bossLink = (r) => `app:business.subsidies?id=${r.id}`;
  const agentLink = (r) => `app:mcca.subsidies?id=${r.id}`;

  function bounds() { return settings(core).subsidies; }
  function cleanAmounts(p) {
    const b = bounds();
    const amount = money(p.amount, { label: 'Montant par versement' });
    if (amount < Number(b.minAmount || 1) || amount > Number(b.maxAmount)) core.fail(`Montant par versement : entre ${b.minAmount} $ et ${b.maxAmount} $.`);
    const weeks = int(p.weeks ?? 1, { min: 1, max: Number(b.maxWeeks) || 12, label: 'Nombre de versements' });
    return { amount, weeks };
  }
  async function notifyAgents(r, title, body) {
    if (r.assignee_identifier) { await core.notify(r.assignee_identifier, title, body, { link: agentLink(r) }); return; }
  }
  async function bossNotify(r, title, body) {
    await notifyBosses(core, r.job, title, body, bossLink(r), { also: r.created_by_mcca ? [] : [r.requester_identifier] });
  }

  async function create(ctx, job, p, byMcca) {
    const jobs = await core.jobs();
    if (!jobs.has(job)) core.fail('Entreprise inconnue.');
    if ((core.cfg('Business.exempt', {}) || {})[job]) core.fail('Cette entité n\'est pas une entreprise éligible.');
    const { amount, weeks } = cleanAmounts(p);
    const reason = str(p.reason, 1500, { required: true, label: 'Motif', multiline: true });
    const usage = str(p.usage, 3000, { required: true, label: 'Usage prévu', multiline: true });
    const links = cleanLinks(core, p.links, []);
    const need = Number(bounds().requireLinks) || 0;
    if (!byMcca && links.length < need) core.fail(`Ajoutez au moins ${need} justificatif(s) (lien).`);
    const open = Number(await store.scalar(`SELECT COUNT(*) FROM ${T} WHERE deleted = 0 AND job = ? AND status IN ('submitted','review','missing','awaiting_gov')`, [job])) || 0;
    if (open >= Number(bounds().maxOpenPerJob || 2)) core.fail('Cette entreprise a déjà des demandes en cours d\'examen.');
    const now = core.now();
    const r = await store.insert(T, {
      number: await store.nextNumber('SUB'), job, job_label: jobLabel(jobs, job), requester_identifier: ctx.identifier, requester_name: ctx.role.name,
      created_by_mcca: !!byMcca, amount_requested: amount, weeks, weeks_requested: weeks, reason, usage_plan: usage, links,
      status: byMcca ? 'review' : 'submitted', last_activity_at: now, agent_unread: !byMcca,
      assignee_identifier: byMcca ? ctx.identifier : null, assignee_name: byMcca ? ctx.role.name : null,
    });
    await addEvent(core, 'subsidy', r.id, 'submitted', byMcca ? `Demande créée par le M.C.C.A pour ${r.job_label}` : 'Demande déposée par l\'entreprise', ctx);
    if (byMcca) await bossNotify(r, `Demande de subvention ${r.number}`, `Le M.C.C.A a ouvert une demande de subvention au nom de votre entreprise (${amount} $ × ${weeks}).`);
    else await bossNotify(r, `Demande de subvention ${r.number} déposée`, 'Votre demande a été transmise au M.C.C.A pour instruction.');
    await core.audit(ctx, 'subsidy_request', { target: `${r.number} — ${r.job_label}`, details: `${amount} $ × ${weeks}`, refType: 'subsidy', refId: r.id });
    return r;
  }

  // ---------------------------------------------------------------------------------------
  // Entreprise (patron / co-patron)
  // ---------------------------------------------------------------------------------------
  async function bossReq(ctx, idv) {
    const r = await store.get(T, vid(idv, 'Demande'));
    if (!r || r.job !== ctx.role.boss.job) core.fail('Demande introuvable.');
    return r;
  }

  core.rpc('subsidies.settings', { need: ['boss', 'mcca.subsidies', 'governor'] }, async () => ({ ...bounds(), allowedHosts: settings(core).allowedHosts }));

  core.rpc('subsidies.mine', { need: 'boss' }, async (ctx) =>
    (await store.find(T, { job: ctx.role.boss.job }, { order: 'created_at DESC', limit: 100 })).map(bossView));

  core.rpc('subsidies.get', { need: 'boss' }, async (ctx, p) => {
    let r = await bossReq(ctx, p.id);
    if (r.boss_unread) r = (await store.update(T, r.id, { boss_unread: false })) || r;
    return {
      request: bossView(r),
      events: (await listEvents(core, 'subsidy', r.id)).map((e) => ({ id: e.id, kind: e.kind, label: e.label, actor_name: e.actor_name, created_at: e.created_at })),
      messages: (await listMessages(core, 'subsidy', r.id)).map((m) => ({ id: m.id, side: m.side, author_name: m.author_name, body: m.body, links: m.links || [], created_at: m.created_at, mine: m.author_identifier === ctx.identifier })),
    };
  });

  core.rpc('subsidies.create', { need: 'boss' }, async (ctx, p) => bossView(await create(ctx, ctx.role.boss.job, p, false)));

  core.rpc('subsidies.complete', { need: 'boss' }, async (ctx, p) => {
    const r = await bossReq(ctx, p.id);
    if (r.status !== 'missing') core.fail('Cette demande n\'attend pas de complément.');
    const links = [...(r.links || []), ...cleanLinks(core, p.links, [])].slice(0, settings(core).maxLinks + 4);
    const body = str(p.message, 4000, { multiline: true });
    const u = await store.update(T, r.id, { links, status: 'review', agent_unread: true, last_activity_at: core.now() }, { status: 'missing' });
    if (!u) core.fail('Cette demande a changé entre-temps. Rechargez.');
    if (body) await addMessage(core, 'subsidy', r.id, 'citizen', ctx, body);
    await addEvent(core, 'subsidy', r.id, 'completed', 'Compléments fournis par l\'entreprise', ctx);
    await notifyAgents(u, `Compléments reçus — ${u.number}`, `${u.job_label} a complété sa demande de subvention.`);
    return bossView(u);
  });

  core.rpc('subsidies.message', { need: 'boss' }, async (ctx, p) => {
    const r = await bossReq(ctx, p.id);
    if (['done', 'refused'].includes(r.status)) core.fail('La messagerie de cette demande est fermée.');
    const body = msgBody(p.body);
    await addMessage(core, 'subsidy', r.id, 'citizen', ctx, body, cleanLinks(core, p.links, []));
    await store.update(T, r.id, { agent_unread: true, last_activity_at: core.now() });
    await notifyAgents(r, `Message — ${r.number}`, body.slice(0, 160));
    return { ok: true };
  });

  core.rpc('subsidies.withdraw', { need: 'boss' }, async (ctx, p) => {
    const r = await bossReq(ctx, p.id);
    if (!OPEN.includes(r.status)) core.fail('Cette demande ne peut plus être retirée.');
    const u = await store.update(T, r.id, { status: 'refused', withdrawn: true, gov_reason: 'Demande retirée par l\'entreprise.', decided_at: core.now(), last_activity_at: core.now() }, { status: r.status });
    if (!u) core.fail('Cette demande a changé entre-temps. Rechargez.');
    await addEvent(core, 'subsidy', r.id, 'withdrawn', 'Demande retirée par l\'entreprise', ctx);
    await core.audit(ctx, 'subsidy_withdraw', { target: u.number, refType: 'subsidy', refId: u.id });
    return bossView(u);
  });

  // ---------------------------------------------------------------------------------------
  // M.C.C.A : instruction complète (PC / site)
  // ---------------------------------------------------------------------------------------
  const need = { need: 'mcca.subsidies', devices: PC_WEB };
  async function mReq(idv) {
    const r = await store.get(T, vid(idv, 'Demande'));
    if (!r) core.fail('Demande introuvable.');
    return norm(r);
  }
  function assertOpen(r) { if (!OPEN.includes(r.status)) core.fail('Cette demande n\'est plus en instruction.'); }

  core.rpc('subsidies.queue', need, async (ctx, p) => {
    const where = ['deleted = 0']; const params = [];
    const status = str(p.status, 14) || 'open';
    if (status === 'open') where.push("status IN ('submitted','review','missing')");
    else if (status !== 'all') { oneOf(status, Object.keys(SUBSIDY_STATUS), 'Statut'); where.push('status = ?'); params.push(status); }
    if (p.assignee === 'me') { where.push('assignee_identifier = ?'); params.push(ctx.identifier); }
    else if (p.assignee === 'none') where.push('assignee_identifier IS NULL');
    if (p.q) { const t = `%${str(p.q, 60).replace(/[%_]/g, '')}%`; where.push('(number LIKE ? OR job LIKE ? OR job_label LIKE ?)'); params.push(t, t, t); }
    const rows = store.decodeAll(T, await store.query(`SELECT * FROM ${T} WHERE ${where.join(' AND ')} ORDER BY FIELD(status, 'missing', 'review', 'submitted') DESC, created_at ASC LIMIT 300`, params)).map(norm);
    const counts = {};
    for (const r of await store.query(`SELECT status, COUNT(*) AS n FROM ${T} WHERE deleted = 0 GROUP BY status`)) counts[r.status] = Number(r.n);
    return { rows, counts };
  });

  core.rpc('subsidies.detail', need, async (ctx, p) => {
    let r = await mReq(p.id);
    if (r.agent_unread && (!r.assignee_identifier || r.assignee_identifier === ctx.identifier)) r = norm(await store.update(T, r.id, { agent_unread: false })) || r;
    const history = (await store.find(T, { job: r.job }, { order: 'created_at DESC', limit: 10 })).filter((x) => x.id !== r.id).map(norm)
      .map((x) => ({ id: x.id, number: x.number, status: x.status, amount: x.amount_proposed ?? x.amount_requested, weeks: x.weeks, created_at: x.created_at }));
    let payments = [];
    try { payments = await store.query('SELECT * FROM orion_subsidies WHERE deleted = 0 AND request_id = ? LIMIT 5', [r.id]); } catch { payments = []; }
    return {
      request: r, statusLabel: SUBSIDY_STATUS[r.status],
      events: await listEvents(core, 'subsidy', r.id, { all: true }), messages: await listMessages(core, 'subsidy', r.id),
      notes: await listNotes(core, 'subsidy', r.id), history, engine: payments,
    };
  });

  core.rpc('subsidies.colleagues', need, async () => agentsOf(core, mccaServiceIds(core), 'subsidies'));

  core.rpc('subsidies.assign', need, async (ctx, p) => {
    const r = await mReq(p.id);
    assertOpen(r);
    const target = p.identifier ? str(p.identifier, 100) : ctx.identifier;
    const tr = await core.roleOf(target);
    if (!tr || !core.has(tr, 'mcca.subsidies')) core.fail('Cet agent ne peut pas instruire les subventions.');
    const patch = { assignee_identifier: tr.identifier, assignee_name: tr.name, last_activity_at: core.now() };
    if (r.status === 'submitted') patch.status = 'review';
    const u = await store.update(T, r.id, patch, { status: r.status });
    if (!u) core.fail('Cette demande a changé entre-temps. Rechargez.');
    await addEvent(core, 'subsidy', r.id, 'assigned', `Instruction confiée à ${tr.name}`, ctx, { isPublic: false });
    if (patch.status) {
      await addEvent(core, 'subsidy', r.id, 'review', 'Demande en cours d\'instruction par le M.C.C.A', ctx);
      await store.update(T, r.id, { boss_unread: true });
      await bossNotify(u, `Subvention ${u.number} en instruction`, 'Le M.C.C.A examine votre demande.');
    }
    if (tr.identifier !== ctx.identifier) await core.notify(tr.identifier, `Subvention assignée — ${u.number}`, `${ctx.role.name} vous confie la demande de ${u.job_label}.`, { link: agentLink(u) });
    await core.audit(ctx, 'subsidy_assign', { target: u.number, details: tr.name, refType: 'subsidy', refId: u.id });
    return norm(u);
  });

  core.rpc('subsidies.reply', need, async (ctx, p) => {
    const r = await mReq(p.id);
    const body = msgBody(p.body);
    await addMessage(core, 'subsidy', r.id, 'agent', ctx, body, cleanLinks(core, p.links, []));
    const patch = { boss_unread: true, last_activity_at: core.now() };
    if (!r.assignee_identifier && OPEN.includes(r.status)) Object.assign(patch, { assignee_identifier: ctx.identifier, assignee_name: ctx.role.name });
    if (r.status === 'submitted') patch.status = 'review';
    await store.update(T, r.id, patch);
    await bossNotify(r, `Message du M.C.C.A — ${r.number}`, body.slice(0, 160));
    return { ok: true };
  });

  core.rpc('subsidies.requestMissing', need, async (ctx, p) => {
    const r = await mReq(p.id);
    if (!['submitted', 'review'].includes(r.status)) core.fail('Pièces demandables uniquement pendant l\'instruction.');
    const note = str(p.body, 3000, { required: true, label: 'Pièces demandées', multiline: true });
    const u = await store.update(T, r.id, {
      status: 'missing', missing_note: note, boss_unread: true, last_activity_at: core.now(),
      assignee_identifier: r.assignee_identifier || ctx.identifier, assignee_name: r.assignee_name || ctx.role.name,
    }, { status: r.status });
    if (!u) core.fail('Cette demande a changé entre-temps. Rechargez.');
    await addMessage(core, 'subsidy', r.id, 'agent', ctx, `Pièces complémentaires demandées :\n${note}`);
    await addEvent(core, 'subsidy', r.id, 'missing', 'Pièces complémentaires demandées', ctx);
    await bossNotify(u, `Subvention ${u.number} : pièces manquantes`, 'Le M.C.C.A attend des justificatifs complémentaires.');
    await core.audit(ctx, 'subsidy_missing', { target: u.number, refType: 'subsidy', refId: u.id });
    return norm(u);
  });

  // Avis favorable : montant ajusté -> transmission au gouverneur (validation de la transaction).
  core.rpc('subsidies.propose', need, async (ctx, p) => {
    const r = await mReq(p.id);
    if (!['submitted', 'review'].includes(r.status)) core.fail('La demande doit être en instruction (pièces complètes).');
    const { amount, weeks } = cleanAmounts({ amount: p.amount ?? r.amount_requested, weeks: p.weeks ?? r.weeks_requested });
    const opinion = str(p.opinion, 3000, { required: true, label: 'Avis du M.C.C.A', multiline: true });
    const now = core.now();
    const u = await store.update(T, r.id, {
      status: 'awaiting_gov', amount_proposed: amount, weeks, opinion, proposed_by_name: ctx.role.name, proposed_at: now,
      assignee_identifier: r.assignee_identifier || ctx.identifier, assignee_name: r.assignee_name || ctx.role.name, boss_unread: true, last_activity_at: now,
    }, { status: r.status });
    if (!u) core.fail('Cette demande a changé entre-temps. Rechargez.');
    const adj = amount !== r.amount_requested || weeks !== r.weeks_requested;
    await addEvent(core, 'subsidy', r.id, 'awaiting_gov', `Avis favorable du M.C.C.A${adj ? ` (montant ajusté : ${amount} $ × ${weeks})` : ''} — en attente de validation financière`, ctx);
    await bossNotify(u, `Subvention ${u.number} : avis favorable`, `Votre demande est transmise au Gouverneur pour validation financière (${amount} $ × ${weeks}).`);
    for (const g of await governors()) await core.notify(g, `Validation financière — ${u.number}`, `${u.job_label} : ${amount} $ × ${weeks} versement(s).`, { link: `app:gov.validations?id=${u.id}` });
    await core.audit(ctx, 'subsidy_propose', { target: u.number, details: `${amount} $ × ${weeks}`, refType: 'subsidy', refId: u.id });
    return norm(u);
  });

  // Retour en instruction avant la décision du gouverneur (correction).
  core.rpc('subsidies.recall', need, async (ctx, p) => {
    const r = await mReq(p.id);
    if (r.status !== 'awaiting_gov') core.fail('Seule une demande en attente de validation peut être rappelée.');
    const u = await store.update(T, r.id, { status: 'review', last_activity_at: core.now() }, { status: 'awaiting_gov' });
    if (!u) core.fail('Cette demande a changé entre-temps. Rechargez.');
    await addEvent(core, 'subsidy', r.id, 'review', 'Demande rappelée en instruction par le M.C.C.A', ctx);
    await core.audit(ctx, 'subsidy_recall', { target: u.number, refType: 'subsidy', refId: u.id });
    return norm(u);
  });

  // Avis défavorable : la demande est refusée par le M.C.C.A (elle n'arrive pas au gouverneur).
  core.rpc('subsidies.reject', need, async (ctx, p) => {
    const r = await mReq(p.id);
    assertOpen(r);
    const reason = str(p.reason, 3000, { required: true, label: 'Motif du refus', multiline: true });
    const u = await store.update(T, r.id, { status: 'refused', opinion: reason, gov_reason: reason, decided_at: core.now(), boss_unread: true, last_activity_at: core.now() }, { status: r.status });
    if (!u) core.fail('Cette demande a changé entre-temps. Rechargez.');
    await addEvent(core, 'subsidy', r.id, 'refused', 'Demande refusée par le M.C.C.A', ctx);
    await bossNotify(u, `Subvention ${u.number} refusée`, reason.slice(0, 200));
    await sendBizdoc(u, false, reason, ctx);
    await core.audit(ctx, 'subsidy_reject', { target: u.number, details: reason.slice(0, 500), refType: 'subsidy', refId: u.id });
    return norm(u);
  });

  core.rpc('subsidies.note', need, async (ctx, p) => {
    const r = await mReq(p.id);
    return addNote(core, 'subsidy', r.id, ctx, msgBody(p.body, 'Note'));
  });

  core.rpc('subsidies.createFor', need, async (ctx, p) => norm(await create(ctx, str(p.job, 60, { required: true, label: 'Entreprise' }), p, true)));

  // ---------------------------------------------------------------------------------------
  // Gouverneur : validation de la transaction uniquement
  // ---------------------------------------------------------------------------------------
  async function governors() {
    let list = [];
    try { list = await core.game.listEmployees(core.cfg('Governor.job', core.cfg('Gov.job', 'gouvernement'))); } catch { list = []; }
    const out = [];
    for (const ch of list.slice(0, 150)) { const r = await core.roleOf(ch.identifier); if (r && r.governor) out.push(r.identifier); }
    return out;
  }
  function govView(r) {
    norm(r);
    return {
      id: r.id, number: r.number, job: r.job, job_label: r.job_label, status: r.status, statusLabel: SUBSIDY_STATUS[r.status],
      amount_requested: r.amount_requested, amount_proposed: r.amount_proposed, weeks: r.weeks, weeks_requested: r.weeks_requested,
      total: (r.amount_proposed ?? r.amount_requested) * r.weeks, reason: r.reason, usage_plan: r.usage_plan, opinion: r.opinion,
      proposed_by_name: r.proposed_by_name, proposed_at: r.proposed_at, gov_name: r.gov_name, gov_reason: r.gov_reason, decided_at: r.decided_at,
      paid_weeks: r.paid_weeks, paid_total: r.paid_total, links: r.links || [], created_at: r.created_at,
    };
  }

  core.rpc('gov.validations.list', { need: 'governor' }, async () => {
    const pending = (await store.find(T, { status: 'awaiting_gov' }, { order: 'proposed_at ASC', limit: 200 })).map(govView);
    const hist = store.decodeAll(T, await store.query(`SELECT * FROM ${T} WHERE deleted = 0 AND gov_identifier IS NOT NULL ORDER BY decided_at DESC LIMIT 100`)).map(govView);
    const stats = {
      pending: pending.length, pendingTotal: pending.reduce((s, r) => s + r.total, 0),
      active: Number(await store.scalar(`SELECT COUNT(*) FROM ${T} WHERE deleted = 0 AND status IN ('approved','active')`)) || 0,
      paidTotal: Number(await store.scalar(`SELECT COALESCE(SUM(paid_total), 0) FROM ${T} WHERE deleted = 0`)) || 0,
    };
    return { pending, history: hist, stats };
  });

  core.rpc('gov.validations.decide', { need: 'governor' }, async (ctx, p) => {
    const r = await mReq(p.id);
    if (r.status !== 'awaiting_gov') core.fail('Cette demande n\'attend pas de validation.');
    const approve = p.approve === true;
    const reason = str(p.reason, 2000, { required: !approve, label: 'Motif du refus', multiline: true });
    const now = core.now();
    const u = norm(await store.update(T, r.id, {
      status: approve ? 'approved' : 'refused', gov_identifier: ctx.identifier, gov_name: ctx.role.name, gov_reason: reason || null,
      decided_at: now, boss_unread: true, last_activity_at: now,
    }, { status: 'awaiting_gov' }));
    if (!u) core.fail('Cette demande a déjà été traitée.');
    await addEvent(core, 'subsidy', r.id, approve ? 'approved' : 'refused', approve ? 'Transaction approuvée par le Gouverneur' : 'Transaction refusée par le Gouverneur', ctx);
    await bossNotify(u, approve ? `Subvention ${u.number} approuvée` : `Subvention ${u.number} refusée`,
      approve ? `${u.amount_proposed} $ × ${u.weeks} versement(s) hebdomadaire(s).` : reason.slice(0, 200));
    if (u.assignee_identifier) await core.notify(u.assignee_identifier, `Validation financière — ${u.number}`, approve ? 'Approuvée par le Gouverneur.' : `Refusée : ${reason.slice(0, 150)}`, { link: agentLink(u) });
    await sendBizdoc(u, approve, approve ? (u.opinion || '') : reason, ctx);
    await core.audit(ctx, approve ? 'subsidy_approve' : 'subsidy_refuse', { target: `${u.number} — ${u.job_label}`, details: approve ? `${u.amount_proposed} $ × ${u.weeks}` : reason, refType: 'subsidy', refId: u.id });
    if (approve) await core.emit('subsidy.approved', { request: u });
    return govView(u);
  });

  async function sendBizdoc(r, approved, text, ctx) {
    if (!core.bizdocs || typeof core.bizdocs.send !== 'function') return;
    try {
      await core.bizdocs.send({
        job: r.job, kind: 'decision', title: `Subvention ${r.number} — ${approved ? 'approuvée' : 'refusée'}`,
        body: approved ? `Votre demande de subvention est approuvée : ${r.amount_proposed} $ par semaine pendant ${r.weeks} semaine(s).` : `Votre demande de subvention est refusée.\nMotif : ${text}`,
        url: null, refType: 'subsidy', refId: r.id,
      }, ctx);
    } catch (e) { core.log.warn && core.log.warn(`[orion] bizdocs subvention : ${e && e.message}`); }
  }

  // ---------------------------------------------------------------------------------------
  // Moteur de versement (domaine fiscal)
  // ---------------------------------------------------------------------------------------
  core.on('subsidy.created', async ({ requestId, subsidyId } = {}) => {
    const r = requestId && await store.get(T, requestId);
    if (!r || !['approved', 'active'].includes(r.status)) return;
    const u = norm(await store.update(T, r.id, { status: 'active', subsidy_id: subsidyId || r.subsidy_id, boss_unread: true }));
    if (r.status === 'approved') {
      await addEvent(core, 'subsidy', r.id, 'active', 'Versements programmés', core.SYSTEM);
      await bossNotify(u, `Subvention ${u.number} : versements programmés`, `${u.weeks} versement(s) de ${u.amount_proposed} $.`);
    }
  });

  core.on('subsidy.paid', async ({ requestId, amount, week } = {}) => {
    const r = requestId && await store.get(T, requestId);
    if (!r || !['approved', 'active'].includes(r.status)) return;
    const log = Array.isArray(r.paid_log) ? r.paid_log : [];
    const key = String(week || core.now());
    if (log.some((x) => x.week === key)) return;
    const paid = Number(amount) || 0;
    const paidWeeks = (Number(r.paid_weeks) || 0) + 1;
    const done = paidWeeks >= Number(r.weeks);
    const u = norm(await store.update(T, r.id, {
      paid_log: [...log, { week: key, amount: paid, at: core.now() }].slice(-60), paid_weeks: paidWeeks, paid_total: (Number(r.paid_total) || 0) + paid,
      status: done ? 'done' : 'active', boss_unread: true,
    }));
    await addEvent(core, 'subsidy', r.id, done ? 'done' : 'paid', `Versement ${paidWeeks}/${r.weeks} : ${paid} $${done ? ' — subvention entièrement versée' : ''}`, core.SYSTEM);
    await bossNotify(u, `Subvention ${u.number} : versement reçu`, `${paid} $ (${paidWeeks}/${u.weeks}).`);
  });

  // 2ᵉ écran : avis public de subvention (aucune donnée interne).
  core.mirror.register('subsidy_notice', async (refId) => {
    const r = refId && await store.get(T, String(refId));
    if (!r) return null;
    norm(r);
    return {
      number: r.number, company: r.job_label, status: r.status, statusLabel: SUBSIDY_STATUS[r.status] || r.status,
      amount: r.amount_proposed ?? r.amount_requested, weeks: r.weeks, total: (r.amount_proposed ?? r.amount_requested) * r.weeks,
      paidWeeks: r.paid_weeks, paidTotal: r.paid_total, decidedAt: r.decided_at, depositedAt: r.created_at,
    };
  });
}
