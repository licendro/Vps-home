// Contact entreprise <-> M.C.C.A (facultatif pour l'entreprise) : tickets par sujet et rendez-vous sur créneaux.
import { str, int, id as vid, oneOf } from '../../lib/validate.js';
import {
  settings, cleanLinks, addEvent, listEvents, addMessage, listMessages, addNote, listNotes, msgBody, notifyBosses, agentsOf, mccaServiceIds, jobLabel,
} from './shared.js';

const MIN = 60000;
const TICKET_STATUS = { open: 'En attente du M.C.C.A', pending: 'Réponse reçue', closed: 'Clos' };

export default function registerContact(core) {
  const { store } = core;
  const T = 'orion_tickets';
  const S = 'orion_slots';
  const bossLink = (t) => `app:business.contact?ticket=${t.id}`;
  const agentLink = (t) => `app:mcca.inbox?ticket=${t.id}`;
  const subjects = () => settings(core).ticketSubjects;
  const subjectLabel = (id) => (subjects().find((s) => s.id === id) || {}).label || id;
  const tview = (t) => t && ({ ...t, last_message_at: Number(t.last_message_at) || 0, closed_at: t.closed_at ? Number(t.closed_at) : null, subjectLabel: subjectLabel(t.subject), statusLabel: TICKET_STATUS[t.status] });
  const sview = (s) => s && ({ ...s, starts_at: Number(s.starts_at), ends_at: Number(s.ends_at), booked_at: s.booked_at ? Number(s.booked_at) : null });

  // ---------------------------------------------------------------------------------------
  // Tickets — côté entreprise
  // ---------------------------------------------------------------------------------------
  async function bossTicket(ctx, idv) {
    const t = await store.get(T, vid(idv, 'Message'));
    if (!t || t.job !== ctx.role.boss.job) core.fail('Conversation introuvable.');
    return t;
  }
  const publicMsgs = async (ctx, t) => (await listMessages(core, 'ticket', t.id)).map((m) => ({ id: m.id, side: m.side, author_name: m.author_name, body: m.body, links: m.links || [], created_at: m.created_at, mine: m.author_identifier === ctx.identifier }));

  core.rpc('tickets.subjects', { need: ['boss', 'mcca'] }, async () => subjects());

  core.rpc('tickets.mine', { need: 'boss' }, async (ctx) =>
    (await store.find(T, { job: ctx.role.boss.job }, { order: 'last_message_at DESC', limit: 100 })).map(tview).map(({ agent_unread, ...x }) => x));

  core.rpc('tickets.get', { need: 'boss' }, async (ctx, p) => {
    let t = await bossTicket(ctx, p.id);
    if (t.boss_unread) t = (await store.update(T, t.id, { boss_unread: false })) || t;
    const { agent_unread, ...pub } = tview(t);
    return { ticket: pub, messages: await publicMsgs(ctx, t) };
  });

  core.rpc('tickets.open', { need: 'boss' }, async (ctx, p) => {
    const subject = oneOf(str(p.subject, 30), subjects().map((s) => s.id), 'Sujet');
    const title = str(p.title, 150, { required: true, label: 'Objet' });
    const body = msgBody(p.body);
    const links = cleanLinks(core, p.links, []);
    const job = ctx.role.boss.job;
    const open = Number(await store.scalar(`SELECT COUNT(*) FROM ${T} WHERE deleted = 0 AND job = ? AND status <> 'closed'`, [job])) || 0;
    if (open >= 10) core.fail('Trop de conversations ouvertes : clôturez-en avant d\'en ouvrir une nouvelle.');
    const now = core.now();
    const t = await store.insert(T, {
      number: await store.nextNumber('MSG'), job, job_label: jobLabel(await core.jobs(), job), subject, title, status: 'open',
      opened_by_identifier: ctx.identifier, opened_by_name: ctx.role.name, last_message_at: now, agent_unread: true, boss_unread: false,
    });
    await addMessage(core, 'ticket', t.id, 'citizen', ctx, body, links);
    await addEvent(core, 'ticket', t.id, 'open', `Conversation ouverte : ${subjectLabel(subject)}`, ctx);
    await core.audit(ctx, 'ticket_open', { target: `${t.number} — ${t.job_label}`, details: title, refType: 'ticket', refId: t.id });
    return tview(t);
  });

  core.rpc('tickets.reply', { need: 'boss' }, async (ctx, p) => {
    const t = await bossTicket(ctx, p.id);
    if (t.status === 'closed') core.fail('Conversation close : ouvrez-en une nouvelle.');
    const body = msgBody(p.body);
    await addMessage(core, 'ticket', t.id, 'citizen', ctx, body, cleanLinks(core, p.links, []));
    await store.update(T, t.id, { status: 'open', agent_unread: true, last_message_at: core.now() });
    if (t.assignee_identifier) await core.notify(t.assignee_identifier, `Réponse de ${t.job_label} — ${t.number}`, body.slice(0, 160), { link: agentLink(t) });
    return { ok: true };
  });

  core.rpc('tickets.close', { need: 'boss' }, async (ctx, p) => {
    const t = await bossTicket(ctx, p.id);
    if (t.status === 'closed') return tview(t);
    const u = await store.update(T, t.id, { status: 'closed', closed_at: core.now() });
    await addEvent(core, 'ticket', t.id, 'closed', 'Conversation close par l\'entreprise', ctx);
    return tview(u);
  });

  // ---------------------------------------------------------------------------------------
  // Tickets — boîte du M.C.C.A (tous appareils : « messages récents » autorisés sur tablette)
  // ---------------------------------------------------------------------------------------
  async function agentTicket(idv) {
    const t = await store.get(T, vid(idv, 'Message'));
    if (!t) core.fail('Conversation introuvable.');
    return t;
  }

  core.rpc('inbox.list', { need: 'mcca' }, async (ctx, p) => {
    const where = ['deleted = 0']; const params = [];
    const status = str(p.status, 10) || 'active';
    if (status === 'active') where.push("status <> 'closed'");
    else if (status !== 'all') { oneOf(status, Object.keys(TICKET_STATUS), 'Statut'); where.push('status = ?'); params.push(status); }
    if (p.assignee === 'me') { where.push('assignee_identifier = ?'); params.push(ctx.identifier); }
    else if (p.assignee === 'none') where.push('assignee_identifier IS NULL');
    if (p.subject) { where.push('subject = ?'); params.push(str(p.subject, 30)); }
    if (p.q) { const q = `%${str(p.q, 60).replace(/[%_]/g, '')}%`; where.push('(number LIKE ? OR title LIKE ? OR job_label LIKE ?)'); params.push(q, q, q); }
    const rows = store.decodeAll(T, await store.query(`SELECT * FROM ${T} WHERE ${where.join(' AND ')} ORDER BY FIELD(status, 'pending', 'open') DESC, last_message_at DESC LIMIT 200`, params)).map(tview);
    const counts = {};
    for (const r of await store.query(`SELECT status, COUNT(*) AS n FROM ${T} WHERE deleted = 0 GROUP BY status`)) counts[r.status] = Number(r.n);
    counts.unread = Number(await store.scalar(`SELECT COUNT(*) FROM ${T} WHERE deleted = 0 AND agent_unread = 1 AND status <> 'closed'`)) || 0;
    return { rows, counts, subjects: subjects() };
  });

  core.rpc('inbox.get', { need: 'mcca' }, async (ctx, p) => {
    let t = await agentTicket(p.id);
    if (t.agent_unread && (!t.assignee_identifier || t.assignee_identifier === ctx.identifier)) t = (await store.update(T, t.id, { agent_unread: false })) || t;
    const slots = (await store.find(S, { ticket_id: t.id }, { order: 'starts_at DESC', limit: 10 })).map(sview);
    return {
      ticket: tview(t), messages: await listMessages(core, 'ticket', t.id), events: await listEvents(core, 'ticket', t.id, { all: true }),
      notes: await listNotes(core, 'ticket', t.id), appointments: slots, templates: settings(core).replyTemplates,
    };
  });

  core.rpc('inbox.colleagues', { need: 'mcca' }, async () => agentsOf(core, mccaServiceIds(core), null));

  core.rpc('inbox.assign', { need: 'mcca' }, async (ctx, p) => {
    const t = await agentTicket(p.id);
    const target = p.identifier ? str(p.identifier, 100) : ctx.identifier;
    const r = await core.roleOf(target);
    if (!r || !(r.mcca || r.governor)) core.fail('Destinataire invalide.');
    const u = await store.update(T, t.id, { assignee_identifier: r.identifier, assignee_name: r.name });
    await addEvent(core, 'ticket', t.id, 'assigned', `Attribué à ${r.name}`, ctx, { isPublic: false });
    if (r.identifier !== ctx.identifier) await core.notify(r.identifier, `Conversation attribuée — ${t.number}`, `${t.job_label} : ${t.title}`, { link: agentLink(t) });
    return tview(u);
  });

  core.rpc('inbox.reply', { need: 'mcca' }, async (ctx, p) => {
    const t = await agentTicket(p.id);
    const body = msgBody(p.body);
    await addMessage(core, 'ticket', t.id, 'agent', ctx, body, cleanLinks(core, p.links, []));
    const patch = { status: p.close ? 'closed' : 'pending', boss_unread: true, agent_unread: false, last_message_at: core.now() };
    if (p.close) patch.closed_at = core.now();
    if (!t.assignee_identifier) Object.assign(patch, { assignee_identifier: ctx.identifier, assignee_name: ctx.role.name });
    const u = await store.update(T, t.id, patch);
    if (p.close) await addEvent(core, 'ticket', t.id, 'closed', 'Conversation close par le M.C.C.A', ctx);
    await notifyBosses(core, t.job, `Réponse du M.C.C.A — ${t.number}`, body.slice(0, 160), bossLink(t), { also: [t.opened_by_identifier] });
    await core.audit(ctx, 'ticket_reply', { target: t.number, refType: 'ticket', refId: t.id });
    return tview(u);
  });

  core.rpc('inbox.setStatus', { need: 'mcca' }, async (ctx, p) => {
    const t = await agentTicket(p.id);
    const status = oneOf(p.status, ['open', 'closed'], 'Statut');
    const u = await store.update(T, t.id, { status, closed_at: status === 'closed' ? core.now() : null });
    await addEvent(core, 'ticket', t.id, status, status === 'closed' ? 'Conversation close par le M.C.C.A' : 'Conversation rouverte', ctx);
    if (status === 'closed') await notifyBosses(core, t.job, `Conversation ${t.number} close`, t.title, bossLink(t), { sms: false, also: [t.opened_by_identifier] });
    return tview(u);
  });

  core.rpc('inbox.note', { need: 'mcca' }, async (ctx, p) => {
    const t = await agentTicket(p.id);
    return addNote(core, 'ticket', t.id, ctx, msgBody(p.body, 'Note'));
  });

  // ---------------------------------------------------------------------------------------
  // Rendez-vous : créneaux publiés par les agents, réservés par les patrons
  // ---------------------------------------------------------------------------------------
  const ap = () => settings(core).appointments;

  core.rpc('appointments.createSlots', { need: 'mcca' }, async (ctx, p) => {
    const cfg = ap();
    const now = core.now();
    const start = int(p.start, { min: now, max: now + Number(cfg.horizonDays) * core.DAY, label: 'Début' });
    const duration = int(p.duration ?? 30, { min: Number(cfg.minDuration), max: Number(cfg.maxDuration), label: 'Durée (min)' });
    const count = int(p.count ?? 1, { min: 1, max: Number(cfg.maxPerBatch), label: 'Nombre de créneaux' });
    const location = str(p.location, 150) || 'Bureau du M.C.C.A';
    const end = start + count * duration * MIN;
    const overlap = Number(await store.scalar(`SELECT COUNT(*) FROM ${S} WHERE deleted = 0 AND agent_identifier = ? AND status IN ('open','booked') AND starts_at < ? AND ends_at > ?`, [ctx.identifier, end, start])) || 0;
    if (overlap) core.fail('Ces créneaux chevauchent des créneaux existants.');
    const out = [];
    for (let i = 0; i < count; i++) {
      const s = start + i * duration * MIN;
      out.push(sview(await store.insert(S, {
        service_id: (ctx.role.service && ctx.role.service.id) || mccaServiceIds(core)[0], agent_identifier: ctx.identifier, agent_name: ctx.role.name,
        starts_at: s, ends_at: s + duration * MIN, location, status: 'open',
      })));
    }
    await core.audit(ctx, 'slots_create', { details: `${count} créneau(x) de ${duration} min — ${new Date(start).toISOString()}` });
    return out;
  });

  core.rpc('appointments.agenda', { need: 'mcca' }, async (ctx, p) => {
    const since = core.now() - 7 * core.DAY;
    const mine = p.scope !== 'all';
    const rows = await store.query(`SELECT * FROM ${S} WHERE deleted = 0 AND starts_at >= ? AND status <> 'cancelled'${mine ? ' AND agent_identifier = ?' : ''} ORDER BY starts_at ASC LIMIT 400`,
      mine ? [since, ctx.identifier] : [since]);
    return store.decodeAll(S, rows).map(sview);
  });

  async function agentSlot(ctx, idv) {
    const s = await store.get(S, vid(idv, 'Créneau'));
    if (!s) core.fail('Créneau introuvable.');
    if (s.agent_identifier !== ctx.identifier && !core.has(ctx.role, 'mcca.agenda')) core.fail('Ce créneau appartient à un autre agent.');
    return s;
  }

  core.rpc('appointments.cancelSlot', { need: 'mcca' }, async (ctx, p) => {
    const s = await agentSlot(ctx, p.id);
    if (!['open', 'booked'].includes(s.status)) core.fail('Créneau déjà clos.');
    const reason = str(p.reason, 300);
    const u = await store.update(S, s.id, { status: 'cancelled', cancel_reason: reason || null }, { status: s.status });
    if (!u) core.fail('Ce créneau a changé entre-temps. Rechargez.');
    if (s.status === 'booked' && s.job) {
      await notifyBosses(core, s.job, 'Rendez-vous annulé par le M.C.C.A', `${new Date(Number(s.starts_at)).toLocaleString('fr-FR')}${reason ? ' — ' + reason : ''}`, 'app:business.contact?tab=rdv', { also: [s.booked_by_identifier] });
    }
    await core.audit(ctx, 'slot_cancel', { target: s.job_label || '', details: reason });
    return sview(u);
  });

  core.rpc('appointments.markDone', { need: 'mcca' }, async (ctx, p) => {
    const s = await agentSlot(ctx, p.id);
    if (s.status !== 'booked') core.fail('Seul un rendez-vous réservé peut être marqué comme tenu.');
    return sview(await store.update(S, s.id, { status: 'done' }, { status: 'booked' }));
  });

  // Côté entreprise
  core.rpc('appointments.available', { need: 'boss' }, async () => {
    const from = core.now() + Number(ap().minNoticeMinutes) * MIN;
    const rows = await store.query(`SELECT id, agent_name, starts_at, ends_at, location, service_id FROM ${S} WHERE deleted = 0 AND status = 'open' AND starts_at >= ? ORDER BY starts_at ASC LIMIT 300`, [from]);
    return rows.map((r) => ({ ...r, starts_at: Number(r.starts_at), ends_at: Number(r.ends_at) }));
  });

  core.rpc('appointments.mine', { need: 'boss' }, async (ctx) => {
    const rows = await store.query(`SELECT * FROM ${S} WHERE deleted = 0 AND job = ? AND status IN ('booked','done','cancelled') ORDER BY starts_at DESC LIMIT 100`, [ctx.role.boss.job]);
    return store.decodeAll(S, rows).map(sview).map((s) => ({ id: s.id, agent_name: s.agent_name, starts_at: s.starts_at, ends_at: s.ends_at, location: s.location, status: s.status, subject: s.subject, booked_by_name: s.booked_by_name, cancel_reason: s.cancel_reason, ticket_id: s.ticket_id }));
  });

  core.rpc('appointments.book', { need: 'boss' }, async (ctx, p) => {
    const s = await store.get(S, vid(p.slotId, 'Créneau'));
    const job = ctx.role.boss.job;
    if (!s || s.status !== 'open') core.fail('Ce créneau n\'est plus disponible.');
    if (Number(s.starts_at) < core.now() + Number(ap().minNoticeMinutes) * MIN) core.fail('Ce créneau est trop proche pour être réservé.');
    const subject = str(p.subject, 300, { required: true, label: 'Objet du rendez-vous' });
    let ticketId = null;
    if (p.ticketId) { const t = await bossTicket(ctx, p.ticketId); ticketId = t.id; }
    const future = Number(await store.scalar(`SELECT COUNT(*) FROM ${S} WHERE deleted = 0 AND job = ? AND status = 'booked' AND starts_at > ?`, [job, core.now()])) || 0;
    if (future >= Number(ap().maxFutureBookingsPerJob)) core.fail('Votre entreprise a déjà le nombre maximal de rendez-vous à venir.');
    const u = await store.update(S, s.id, {
      status: 'booked', job, job_label: jobLabel(await core.jobs(), job), booked_by_identifier: ctx.identifier, booked_by_name: ctx.role.name,
      booked_at: core.now(), subject, ticket_id: ticketId,
    }, { status: 'open' });
    if (!u) core.fail('Ce créneau vient d\'être réservé par quelqu\'un d\'autre.');
    if (ticketId) await addEvent(core, 'ticket', ticketId, 'appointment', `Rendez-vous réservé le ${new Date(Number(s.starts_at)).toLocaleString('fr-FR')}`, ctx);
    await core.notify(s.agent_identifier, `Rendez-vous réservé — ${u.job_label}`, `${new Date(Number(s.starts_at)).toLocaleString('fr-FR')} : ${subject}`, { link: 'app:mcca.inbox?tab=rdv', sms: true });
    await core.audit(ctx, 'appointment_book', { target: u.job_label, details: subject });
    return sview(u);
  });

  core.rpc('appointments.cancel', { need: 'boss' }, async (ctx, p) => {
    const s = await store.get(S, vid(p.id, 'Rendez-vous'));
    if (!s || s.job !== ctx.role.boss.job || s.status !== 'booked') core.fail('Rendez-vous introuvable.');
    if (Number(s.starts_at) <= core.now()) core.fail('Ce rendez-vous est déjà passé.');
    const u = await store.update(S, s.id, { status: 'open', job: null, job_label: null, booked_by_identifier: null, booked_by_name: null, booked_at: null, subject: null, ticket_id: null }, { status: 'booked' });
    if (!u) core.fail('Ce rendez-vous a changé entre-temps. Rechargez.');
    await core.notify(s.agent_identifier, `Rendez-vous annulé — ${s.job_label}`, `${new Date(Number(s.starts_at)).toLocaleString('fr-FR')}${p.reason ? ' — ' + str(p.reason, 200) : ''}`, { link: 'app:mcca.inbox?tab=rdv' });
    await core.audit(ctx, 'appointment_cancel', { target: s.job_label, details: str(p.reason, 200) });
    return { ok: true };
  });
}
