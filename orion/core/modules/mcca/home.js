// Accueil « Ma journée » de l'agent M.C.C.A.
import { PC_WEB, dayStart } from './lib.js';

export default function registerHome(core, lib) {
  const { store } = core;
  const DAY = core.DAY;
  const n = (v) => Number(v) || 0;

  core.rpc('mcca.home', { need: 'mcca', devices: PC_WEB }, async (ctx) => {
    const me = ctx.identifier;
    const now = core.now();
    const today = dayStart(now);
    const week = await lib.deadlines(today, today + 7 * DAY - 1);
    const todayEnd = today + DAY - 1;

    const taxes = await lib.safeQuery(
      "SELECT id, job, job_label, week, tax, surcharge, status, missing FROM orion_tax_declarations WHERE deleted = 0 AND missing = 1 AND status <> 'paid' ORDER BY week DESC LIMIT 25");
    const cases = await lib.safeQuery(
      "SELECT id, number, type, title, applicant_name, business_job, status, priority, submitted_at, updated_at FROM orion_cases WHERE deleted = 0 AND assignee_identifier = ? AND status IN ('submitted','review','missing') ORDER BY submitted_at ASC LIMIT 25", [me]);
    const waitingCases = await lib.safeOne("SELECT COUNT(*) AS c FROM orion_cases WHERE deleted = 0 AND status = 'submitted' AND (assignee_identifier IS NULL OR assignee_identifier = '')");
    const tickets = await lib.safeQuery(
      "SELECT id, number, job, subject, status, last_message_at FROM orion_tickets WHERE deleted = 0 AND assignee_identifier = ? AND status IN ('open','pending') ORDER BY last_message_at DESC LIMIT 25", [me]);
    const waitingTickets = await lib.safeOne("SELECT COUNT(*) AS c FROM orion_tickets WHERE deleted = 0 AND status = 'open' AND (assignee_identifier IS NULL OR assignee_identifier = '')");
    const subsidies = await lib.safeOne("SELECT COUNT(*) AS c FROM orion_subsidy_requests WHERE deleted = 0 AND status IN ('submitted','review','missing')");

    const tasks = await lib.myTasks(ctx);
    const events = await lib.events(ctx, now - 3600000, today + 7 * DAY);

    const notesRaw = store.decodeAll('orion_notes', await store.query(
      "SELECT * FROM orion_notes WHERE deleted = 0 AND (visibility = 'service' OR author_identifier = ?) ORDER BY created_at DESC LIMIT 30", [me]));
    const notes = [];
    for (const x of notesRaw) {
      if (x.ref_type === 'investigation' && !(await lib.canSeeInvestigation(ctx.role, x.ref_id))) continue;
      notes.push(x);
      if (notes.length >= 6) break;
    }
    const toReview = await store.query(
      "SELECT id, number, title, author_name, review_requested_at FROM orion_documents WHERE deleted = 0 AND status = 'review' AND author_identifier <> ? AND (reviewer_identifier IS NULL OR reviewer_identifier = ?) ORDER BY review_requested_at ASC LIMIT 20", [me, me]);
    const myDocs = await store.one("SELECT SUM(status = 'draft') AS drafts, SUM(status = 'approved') AS toSign FROM orion_documents WHERE deleted = 0 AND author_identifier = ?", [me]);
    const myInv = await store.one(
      "SELECT COUNT(DISTINCT i.id) AS c FROM orion_investigations i LEFT JOIN orion_investigation_members m ON m.investigation_id = i.id AND m.deleted = 0 WHERE i.deleted = 0 AND i.status IN ('open','active') AND (i.lead_identifier = ? OR m.identifier = ?)", [me, me]);
    const stats = await store.one(`SELECT
      (SELECT COUNT(*) FROM orion_notices WHERE deleted = 0 AND state = 'open') AS notices,
      (SELECT COALESCE(SUM(amount), 0) FROM orion_sanctions WHERE deleted = 0 AND status = 'validated') AS unpaid,
      (SELECT COUNT(*) FROM orion_sanctions WHERE deleted = 0 AND status = 'proposed') AS proposed,
      (SELECT COUNT(*) FROM orion_controls WHERE deleted = 0 AND \`at\` >= ?) AS controls30,
      (SELECT COALESCE(SUM(amount), 0) FROM orion_sanctions WHERE deleted = 0 AND status = 'paid' AND paid_at >= ?) AS collected30`, [now - 30 * DAY, now - 30 * DAY]);

    const num = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === 'bigint' ? Number(v) : v]));
    return {
      name: ctx.role.name, grade: lib.grade(ctx.role), now,
      today: week.filter((d) => d.at <= todayEnd || d.late), week,
      taxes: taxes.map(num),
      cases: cases.map(num), waitingCases: n(waitingCases && waitingCases.c),
      tickets: tickets.map(num), waitingTickets: n(waitingTickets && waitingTickets.c),
      subsidies: n(subsidies && subsidies.c),
      tasks, events, notes, toReview: toReview.map(num),
      drafts: n(myDocs && myDocs.drafts), toSign: n(myDocs && myDocs.toSign), investigations: n(myInv && myInv.c),
      stats: { notices: n(stats.notices), unpaid: n(stats.unpaid), proposed: n(stats.proposed), controls30: n(stats.controls30), collected30: n(stats.collected30) },
      canValidate: core.has(ctx.role, 'mcca.taxWaive'),
    };
  });
}
