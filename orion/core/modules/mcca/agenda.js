// Agenda du service (contrôles programmés, rendez-vous, réunions), échéances générées automatiquement
// (mises en demeure, licences, amendes) et tâches assignées.
import { str, id, oneOf, arr } from '../../lib/validate.js';
import { PC_WEB, ALL, dayStart, parseWhen, fmtMoney } from './lib.js';

const KINDS = ['control', 'appointment', 'meeting', 'other'];
const TASK_STATUS = ['todo', 'doing', 'done', 'cancelled'];

export default function registerAgenda(core, lib) {
  const { store } = core;
  const DAY = core.DAY;

  /** Échéances calculées (aucune écriture) entre from et to ; overdue = en retard à ce jour. */
  async function deadlines(from, to, { overdue = true } = {}) {
    const now = core.now();
    const out = [];
    const notices = await store.query("SELECT * FROM orion_notices WHERE deleted = 0 AND state = 'open' AND (due_at BETWEEN ? AND ?" + (overdue ? ' OR due_at < ?' : '') + ')', overdue ? [from, to, now] : [from, to]);
    for (const n of notices) out.push({ kind: 'notice', id: n.id, at: Number(n.due_at), title: `Mise en demeure ${n.number} à terme`, sub: `${n.job_label} — ${n.motif}`, job: n.job, late: Number(n.due_at) < now, app: 'mcca.notices' });
    const sanctions = await store.query("SELECT * FROM orion_sanctions WHERE deleted = 0 AND status = 'validated' AND (due_at BETWEEN ? AND ?" + (overdue ? ' OR due_at < ?' : '') + ')', overdue ? [from, to, now] : [from, to]);
    for (const s of sanctions) out.push({ kind: 'sanction', id: s.id, at: Number(s.due_at), title: `Amende ${s.number} (${fmtMoney(s.amount)})`, sub: s.job_label, job: s.job, late: Number(s.due_at) < now, app: 'mcca.sanctions' });
    const lic = await store.query("SELECT * FROM orion_licences WHERE deleted = 0 AND ((state = 'active' AND ends_at BETWEEN ? AND ?) OR (state = 'suspended' AND suspended_until BETWEEN ? AND ?))", [from, to, from, to]);
    for (const l of lic) {
      const at = Number(l.state === 'suspended' ? l.suspended_until : l.ends_at);
      out.push({ kind: 'licence', id: l.id, at, title: l.state === 'suspended' ? `Fin de suspension ${l.number}` : `Licence ${l.number} expire`, sub: l.job_label, job: l.job, late: false, app: 'mcca.licences' });
    }
    return out.sort((a, b) => a.at - b.at);
  }
  lib.deadlines = deadlines;

  async function events(ctx, from, to) {
    return store.decodeAll('orion_calendar_events', await store.query(
      "SELECT * FROM orion_calendar_events WHERE deleted = 0 AND starts_at BETWEEN ? AND ? AND (visibility = 'service' OR owner_identifier = ? OR attendees LIKE ?) ORDER BY starts_at ASC LIMIT 500",
      [from, to, ctx.identifier, `%"${ctx.identifier.replace(/[%_"\\]/g, '')}"%`]));
  }
  lib.events = events;

  async function myTasks(ctx, { includeDone = false, tablet = false } = {}) {
    const rows = store.decodeAll('orion_tasks', await store.query(
      `SELECT * FROM orion_tasks WHERE deleted = 0 AND (assignee_identifier = ? OR (assignee_identifier IS NULL AND created_by = ?))${includeDone ? '' : " AND status IN ('todo','doing')"}${tablet ? " AND (ref_type IS NULL OR ref_type <> 'investigation')" : ''}
       ORDER BY due_at IS NULL, due_at ASC, created_at DESC LIMIT 200`, [ctx.identifier, ctx.identifier]));
    return rows;
  }
  lib.myTasks = myTasks;

  function range(p) {
    const from = parseWhen(p.from) ?? dayStart(core.now());
    const to = parseWhen(p.to) ?? from + 7 * DAY;
    if (to < from || to - from > 62 * DAY) core.fail('Période invalide (62 jours maximum).');
    return [dayStart(from), dayStart(to) + DAY - 1];
  }

  core.rpc('mcca.agenda.list', { need: 'mcca', devices: PC_WEB }, async (ctx, p) => {
    const [from, to] = range(p);
    return { from, to, events: await events(ctx, from, to), deadlines: await deadlines(from, to, { overdue: from <= core.now() }),
      tasks: (await myTasks(ctx)).filter((t) => !t.due_at || (t.due_at >= from && t.due_at <= to) || t.due_at < core.now()) };
  });

  // Tablette : agenda du jour + mes tâches (sans enquête).
  core.rpc('mcca.agenda.today', { need: 'mcca', devices: ALL }, async (ctx) => {
    const from = dayStart(core.now()), to = from + DAY - 1;
    const tablet = ctx.device === 'tablet';
    return { from, to, events: await events(ctx, from, to), deadlines: await deadlines(from, to), tasks: await myTasks(ctx, { tablet }) };
  });

  core.rpc('mcca.agenda.save', { need: 'mcca.agenda', devices: PC_WEB }, async (ctx, p) => {
    const startsAt = parseWhen(p.startsAt);
    if (!startsAt) core.fail('Date de début invalide.');
    const endsAt = p.endsAt ? parseWhen(p.endsAt) : null;
    if (endsAt && endsAt < startsAt) core.fail('La fin doit suivre le début.');
    const company = p.job ? await lib.business(p.job) : null;
    const attendees = [];
    for (const a of arr(p.attendees, 20, 'Participants')) {
      const r = await lib.isAgent(str(a, 100));
      if (r && !attendees.some((x) => x.identifier === r.identifier)) attendees.push({ identifier: r.identifier, name: r.name });
    }
    const row = {
      title: str(p.title, 200, { required: true, label: 'Titre' }), kind: oneOf(p.kind || 'other', KINDS, 'Type'), starts_at: startsAt, ends_at: endsAt,
      location: str(p.location, 200), details: str(p.details, 2000, { multiline: true }), job: company ? company.job : null, job_label: company ? company.label : null,
      visibility: p.visibility === 'private' ? 'private' : 'service', attendees: attendees.map((a) => a.identifier),
    };
    let ev;
    if (p.id) {
      const cur = await store.get('orion_calendar_events', id(p.id));
      if (!cur) core.fail('Événement introuvable.');
      if (cur.owner_identifier !== ctx.identifier && !lib.isManager(ctx.role)) core.fail('Seul l\'organisateur peut modifier cet événement.');
      ev = await store.update('orion_calendar_events', cur.id, row);
    } else {
      ev = await store.insert('orion_calendar_events', { ...row, owner_identifier: ctx.identifier, owner_name: ctx.role.name });
    }
    const when = new Date(startsAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
    for (const a of attendees) if (a.identifier !== ctx.identifier) await core.notify(a.identifier, `Agenda : ${row.title}`, `${when}${row.location ? ' — ' + row.location : ''} (${ctx.role.name})`, { link: 'app:mcca.agenda' });
    return ev;
  });

  core.rpc('mcca.agenda.delete', { need: 'mcca.agenda', devices: PC_WEB }, async (ctx, p) => {
    const ev = await store.get('orion_calendar_events', id(p.id));
    if (!ev) core.fail('Événement introuvable.');
    if (ev.owner_identifier !== ctx.identifier && !lib.isManager(ctx.role)) core.fail('Seul l\'organisateur peut supprimer cet événement.');
    await store.remove('orion_calendar_events', ev.id);
    return { ok: true };
  });

  // ---- Tâches --------------------------------------------------------------------------------
  core.rpc('mcca.tasks.list', { need: 'mcca', devices: ALL }, async (ctx, p) => {
    const tablet = ctx.device === 'tablet';
    if (p.refType) {
      if (p.refType === 'investigation' && (tablet || !(await lib.canSeeInvestigation(ctx.role, str(p.refId, 40))))) core.fail('Enquête introuvable.');
      return store.find('orion_tasks', { ref_type: str(p.refType, 20), ref_id: str(p.refId, 40) }, { order: 'created_at DESC', limit: 200 });
    }
    if (p.scope === 'service' && !tablet) {
      const rows = store.decodeAll('orion_tasks', await store.query(`SELECT * FROM orion_tasks WHERE deleted = 0${p.includeDone ? '' : " AND status IN ('todo','doing')"} ORDER BY due_at IS NULL, due_at ASC LIMIT 300`));
      const out = [];
      for (const t of rows) if (t.ref_type !== 'investigation' || await lib.canSeeInvestigation(ctx.role, t.ref_id)) out.push(t);
      return out;
    }
    return myTasks(ctx, { includeDone: !!p.includeDone, tablet });
  });

  core.rpc('mcca.tasks.save', { need: 'mcca', devices: PC_WEB }, async (ctx, p) => {
    const row = {
      title: str(p.title, 200, { required: true, label: 'Tâche' }), details: str(p.details, 2000, { multiline: true }),
      priority: oneOf(p.priority || 'normal', ['low', 'normal', 'high'], 'Priorité'), due_at: p.dueAt ? parseWhen(p.dueAt) : null,
    };
    if (p.dueAt && !row.due_at) core.fail('Échéance invalide.');
    let assignee = null;
    if (p.assignee) { assignee = await lib.isAgent(str(p.assignee, 100)); if (!assignee) core.fail('Agent assigné invalide.'); }
    row.assignee_identifier = assignee ? assignee.identifier : null; row.assignee_name = assignee ? assignee.name : null;
    let t;
    if (p.id) {
      const cur = await store.get('orion_tasks', id(p.id));
      if (!cur) core.fail('Tâche introuvable.');
      if (cur.created_by !== ctx.identifier && cur.assignee_identifier !== ctx.identifier && !lib.isManager(ctx.role)) core.fail('Tâche réservée à son auteur et à la personne assignée.');
      t = await store.update('orion_tasks', cur.id, row);
      if (assignee && assignee.identifier !== cur.assignee_identifier && assignee.identifier !== ctx.identifier) await core.notify(assignee.identifier, 'Tâche assignée', row.title, { link: 'app:mcca.agenda?tab=tasks' });
    } else {
      if (p.refType) {
        row.ref_type = oneOf(p.refType, ['investigation', 'company', 'case', 'ticket', 'control'], 'Rattachement');
        row.ref_id = str(p.refId, 40, { required: true, label: 'Référence' });
        if (row.ref_type === 'investigation') {
          if (!(await lib.canSeeInvestigation(ctx.role, row.ref_id))) core.fail('Enquête introuvable.');
          const inv = await store.get('orion_investigations', row.ref_id);
          row.ref_label = `Enquête ${inv.number}`;
          if (assignee && !(await lib.canSeeInvestigation(assignee, row.ref_id))) core.fail('Cet agent n\'a pas accès à cette enquête confidentielle.');
        } else if (row.ref_type === 'company') { const c = await lib.business(row.ref_id); row.ref_label = c.label; }
        else row.ref_label = str(p.refLabel, 200);
      }
      t = await store.insert('orion_tasks', { ...row, status: 'todo', created_by: ctx.identifier, created_name: ctx.role.name });
      if (assignee && assignee.identifier !== ctx.identifier) await core.notify(assignee.identifier, 'Tâche assignée', `${row.title}${row.ref_label ? ' — ' + row.ref_label : ''} (${ctx.role.name})`, { link: 'app:mcca.agenda?tab=tasks' });
    }
    return t;
  });

  // Changement de statut : aussi sur tablette (cocher une tâche faite sur le terrain).
  core.rpc('mcca.tasks.status', { need: 'mcca', devices: ALL }, async (ctx, p) => {
    const t = await store.get('orion_tasks', id(p.id));
    if (!t) core.fail('Tâche introuvable.');
    if (t.ref_type === 'investigation' && ctx.device === 'tablet') core.fail('Disponible uniquement sur un poste Orion OS.', 'device');
    if (t.created_by !== ctx.identifier && t.assignee_identifier !== ctx.identifier && !lib.isManager(ctx.role)) {
      if (!(t.ref_type === 'investigation' && await lib.canSeeInvestigation(ctx.role, t.ref_id))) core.fail('Tâche réservée à son auteur et à la personne assignée.');
    }
    const status = oneOf(p.status, TASK_STATUS, 'Statut');
    const up = await store.update('orion_tasks', t.id, { status, done_at: status === 'done' ? core.now() : null });
    if (status === 'done' && t.created_by !== ctx.identifier) await core.notify(t.created_by, 'Tâche terminée', `${t.title} (${ctx.role.name})`, { link: 'app:mcca.agenda?tab=tasks' });
    return up;
  });

  core.rpc('mcca.tasks.delete', { need: 'mcca', devices: PC_WEB }, async (ctx, p) => {
    const t = await store.get('orion_tasks', id(p.id));
    if (!t) core.fail('Tâche introuvable.');
    if (t.created_by !== ctx.identifier && !lib.isManager(ctx.role)) core.fail('Seul l\'auteur peut supprimer cette tâche.');
    await store.remove('orion_tasks', t.id);
    return { ok: true };
  });
}
