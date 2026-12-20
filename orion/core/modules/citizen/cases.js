// Dossiers citoyens : dépôt (brouillon -> envoi), suivi, fil de messages, compléments,
// instruction (M.C.C.A sur PC / site) et services simplifiés (tablette / site).
import { str, int, money, date, id as vid, arr, oneOf, bool } from '../../lib/validate.js';
import {
  settings, caseTypes, caseType, sectors, serviceLabel, services, mccaServiceIds, cleanLinks,
  addEvent, listEvents, addMessage, listMessages, addNote, listNotes, msgBody, agentsOf, toArr,
} from './shared.js';
import { decisionLetter } from './letter.js';

const PC_WEB = ['pc', 'web'];
const DESK = ['tablet', 'web'];
const ACTIVE = ['submitted', 'review', 'missing'];
export const CASE_STATUS = {
  draft: 'Brouillon', submitted: 'Déposé', review: 'En instruction', missing: 'Pièces manquantes',
  accepted: 'Accepté', refused: 'Refusé', closed: 'Clos',
};

/** Vue citoyen d'un dossier : sans aucune donnée interne. */
export function publicCase(c) {
  if (!c) return null;
  return {
    id: c.id, number: c.number, type: c.type, type_label: c.type_label, service_id: c.service_id, title: c.title,
    fields: c.fields || {}, links: c.links || [], status: c.status, assignee_name: c.assignee_name || null,
    submitted_at: c.submitted_at ? Number(c.submitted_at) : null, decided_at: c.decided_at ? Number(c.decided_at) : null,
    decision: c.decision, decision_reason: c.decision_reason, decided_by_name: c.decided_by_name,
    due_at: c.due_at ? Number(c.due_at) : null, missing_items: c.missing_items || [], last_activity_at: Number(c.last_activity_at) || c.updated_at,
    citizen_unread: !!c.citizen_unread, created_at: c.created_at, updated_at: c.updated_at, closed_at: c.closed_at ? Number(c.closed_at) : null,
    business_job: c.business_job || null,
  };
}

function agentRow(c, now) {
  const { decision_letter, ...rest } = c;
  for (const k of ['submitted_at', 'decided_at', 'due_at', 'missing_at', 'last_activity_at', 'closed_at']) if (rest[k] !== null && rest[k] !== undefined) rest[k] = Number(rest[k]);
  rest.priority = Number(rest.priority) || 0;
  rest.overdue = ACTIVE.includes(c.status) && c.status !== 'missing' && !!rest.due_at && rest.due_at < now;
  rest.has_letter = !!decision_letter;
  return rest;
}

export default function registerCases(core) {
  const { store } = core;
  const DAY = core.DAY;

  // ---------------------------------------------------------------------------------------
  // Validation des champs d'un type
  // ---------------------------------------------------------------------------------------
  async function cleanFields(type, raw, strict) {
    const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const out = {};
    const jobs = await core.jobs();
    const secs = sectors(core);
    for (const f of type.fields) {
      let v = src[f.key];
      const label = f.label;
      if (f.type === 'check') { out[f.key] = bool(v); continue; }
      if (v === undefined || v === null || (typeof v === 'string' && !v.trim())) {
        if (strict && f.required) core.fail(`${label} : champ obligatoire.`);
        continue;
      }
      switch (f.type) {
        case 'textarea': v = str(v, 3000, { label, multiline: true }); break;
        case 'money': v = money(v, { label }); break;
        case 'number': v = int(v, { label, min: 0, max: 1e9 }); break;
        case 'date': v = date(v, { label }); break;
        case 'statut':
        case 'choice': v = str(v, 120, { label }); if (f.options.length && !f.options.includes(v)) core.fail(`${label} : valeur invalide.`); break;
        case 'job': v = str(v, 60, { label }); if (!jobs.has(v)) core.fail(`${label} : métier inconnu.`); break;
        case 'sector': {
          v = str(v, 60, { label });
          const s = secs.find((x) => x.id === v || x.label === v);
          if (!s) core.fail(`${label} : secteur inconnu.`);
          v = s.id; break;
        }
        default: v = str(v, 200, { label });
      }
      if (v !== '' && v !== null) out[f.key] = v;
      else if (strict && f.required) core.fail(`${label} : champ obligatoire.`);
    }
    return out;
  }
  function checkRequiredLinks(type, links) {
    for (const l of type.links) if (l.required && !links.some((x) => x.key === l.key)) core.fail(`Lien obligatoire manquant : ${l.label}.`);
  }
  function autoTitle(type, fields, given) {
    const t = str(given, 150);
    if (t) return t;
    const x = fields.label || fields.name || fields.event_name || fields.subject || fields.doc_kind || fields.aid_kind || '';
    return `${type.label}${x ? ' — ' + x : ''}`.slice(0, 200);
  }
  const citizenLink = (c) => `app:citizen.cases?id=${c.id}`;
  async function agentLink(identifier, c) {
    const r = await core.roleOf(identifier);
    return r && (r.mcca || r.governor) ? `app:mcca.instruction?id=${c.id}` : `app:service.desk?id=${c.id}`;
  }
  async function notifyCitizen(c, title, body, sms = true) {
    await core.notify(c.applicant_identifier, title, body, { link: citizenLink(c), sms });
  }
  async function notifyAssignee(c, title, body) {
    if (c.assignee_identifier) await core.notify(c.assignee_identifier, title, body, { link: await agentLink(c.assignee_identifier, c) });
  }

  async function ownCase(ctx, idv) {
    const c = await store.get('orion_cases', vid(idv, 'Dossier'));
    if (!c || c.applicant_identifier !== ctx.identifier) core.fail('Dossier introuvable.');
    return c;
  }

  // ---------------------------------------------------------------------------------------
  // Citoyen
  // ---------------------------------------------------------------------------------------
  core.rpc('cases.types', { need: 'any' }, async () => {
    const s = settings(core);
    const svc = services(core);
    return {
      types: caseTypes(core).map((t) => ({ ...t, serviceLabel: (svc.find((x) => x.id === t.service) || {}).label || t.service })),
      sectors: sectors(core), allowedHosts: s.allowedHosts, maxLinks: s.maxLinks,
    };
  });

  core.rpc('cases.mine', { need: 'any' }, async (ctx) => {
    const rows = await store.find('orion_cases', { applicant_identifier: ctx.identifier }, { order: 'updated_at DESC', limit: 200 });
    return rows.map(publicCase);
  });

  core.rpc('cases.get', { need: 'any' }, async (ctx, p) => {
    let c = await ownCase(ctx, p.id);
    if (c.citizen_unread) c = (await store.update('orion_cases', c.id, { citizen_unread: false })) || c;
    return {
      case: publicCase(c),
      type: caseType(core, c.type),
      events: c.status === 'draft' ? [] : (await listEvents(core, 'case', c.id)).map((e) => ({ id: e.id, kind: e.kind, label: e.label, actor_name: e.actor_name, created_at: e.created_at })),
      messages: (await listMessages(core, 'case', c.id)).map((m) => ({ id: m.id, side: m.side, author_name: m.author_name, body: m.body, links: m.links || [], created_at: m.created_at, mine: m.author_identifier === ctx.identifier })),
    };
  });

  async function saveDraft(ctx, p) {
    const type = caseType(core, str(p.type, 40));
    if (!type) core.fail('Type de dossier inconnu.');
    const fields = await cleanFields(type, p.fields, false);
    const links = cleanLinks(core, p.links, type.links);
    const row = {
      type: type.id, type_label: type.label, service_id: type.service, title: autoTitle(type, fields, p.title),
      fields, links, business_job: fields.job || null, last_activity_at: core.now(),
    };
    if (p.id) {
      const c = await ownCase(ctx, p.id);
      if (c.status !== 'draft') core.fail('Ce dossier a déjà été envoyé.');
      return store.update('orion_cases', c.id, row, { status: 'draft' }).then((r) => r || core.fail('Ce dossier a déjà été envoyé.'));
    }
    const drafts = Number(await store.scalar("SELECT COUNT(*) FROM orion_cases WHERE deleted = 0 AND applicant_identifier = ? AND status = 'draft'", [ctx.identifier])) || 0;
    if (drafts >= settings(core).maxDrafts) core.fail('Trop de brouillons : envoyez ou supprimez-en un.');
    const ins = await store.insert('orion_cases', { ...row, number: '', applicant_identifier: ctx.identifier, applicant_name: ctx.role.name, status: 'draft', priority: 0 });
    return store.get('orion_cases', ins.id);
  }

  core.rpc('cases.saveDraft', { need: 'any' }, async (ctx, p) => publicCase(await saveDraft(ctx, p)));

  core.rpc('cases.submit', { need: 'any' }, async (ctx, p) => {
    let c = p.type ? await saveDraft(ctx, p) : await ownCase(ctx, p.id);
    if (c.status !== 'draft') core.fail('Ce dossier a déjà été envoyé.');
    const type = caseType(core, c.type);
    if (!type) core.fail('Ce type de dossier n\'est plus proposé.');
    const fields = await cleanFields(type, c.fields, true);
    const links = c.links || [];
    checkRequiredLinks(type, links);
    const open = Number(await store.scalar('SELECT COUNT(*) FROM orion_cases WHERE deleted = 0 AND applicant_identifier = ? AND status IN (?, ?, ?)', [ctx.identifier, ...ACTIVE])) || 0;
    if (open >= settings(core).maxOpenCases) core.fail('Vous avez trop de dossiers en cours. Attendez une décision avant d\'en déposer un nouveau.');
    const now = core.now();
    const number = await store.nextNumber('DOS');
    c = await store.update('orion_cases', c.id, {
      number, status: 'submitted', fields, submitted_at: now, due_at: now + type.delay * DAY, last_activity_at: now,
      service_id: type.service, applicant_name: ctx.role.name, agent_unread: true,
    }, { status: 'draft' });
    if (!c) core.fail('Ce dossier a déjà été envoyé.');
    await addEvent(core, 'case', c.id, 'submitted', `Dossier déposé auprès du service ${serviceLabel(core, c.service_id)}`, ctx);
    await notifyCitizen(c, `Dossier ${number} déposé`, `Votre dossier « ${c.title} » a bien été reçu. Délai d'instruction indicatif : ${type.delay} jour(s).`);
    await core.audit(ctx, 'case_submit', { target: number, details: c.type, refType: 'case', refId: c.id });
    return publicCase(c);
  });

  core.rpc('cases.complete', { need: 'any' }, async (ctx, p) => {
    const c = await ownCase(ctx, p.id);
    if (c.status !== 'missing') core.fail('Ce dossier n\'attend pas de complément.');
    const type = caseType(core, c.type);
    if (!type) core.fail('Type de dossier inconnu.');
    const merged = { ...(c.fields || {}), ...(p.fields && typeof p.fields === 'object' ? p.fields : {}) };
    const fields = await cleanFields(type, merged, true);
    const links = p.links !== undefined ? cleanLinks(core, p.links, type.links) : (c.links || []);
    checkRequiredLinks(type, links);
    const body = str(p.message, 4000, { multiline: true });
    const now = core.now();
    const paused = c.missing_at ? Math.max(0, now - Number(c.missing_at)) : 0;
    const u = await store.update('orion_cases', c.id, {
      fields, links, business_job: fields.job || c.business_job || null, status: 'review', missing_at: null,
      due_at: c.due_at ? Number(c.due_at) + paused : now + type.delay * DAY, agent_unread: true, last_activity_at: now,
    }, { status: 'missing' });
    if (!u) core.fail('Ce dossier a changé entre-temps. Rechargez.');
    await addEvent(core, 'case', c.id, 'completed', 'Compléments fournis par le demandeur', ctx);
    if (body) await addMessage(core, 'case', c.id, 'citizen', ctx, body);
    await notifyAssignee(u, `Compléments reçus — ${u.number}`, `${ctx.role.name} a complété son dossier.`);
    await core.audit(ctx, 'case_complete', { target: u.number, refType: 'case', refId: u.id });
    return publicCase(u);
  });

  core.rpc('cases.message', { need: 'any' }, async (ctx, p) => {
    const c = await ownCase(ctx, p.id);
    if (c.status === 'draft' || c.status === 'closed') core.fail('La messagerie de ce dossier est fermée.');
    const type = caseType(core, c.type);
    const body = msgBody(p.body);
    const links = cleanLinks(core, p.links, type ? type.links : []);
    const m = await addMessage(core, 'case', c.id, 'citizen', ctx, body, links);
    await store.update('orion_cases', c.id, { agent_unread: true, last_activity_at: core.now() });
    await notifyAssignee(c, `Nouveau message — ${c.number}`, body.slice(0, 160));
    return { id: m.id };
  });

  core.rpc('cases.withdraw', { need: 'any' }, async (ctx, p) => {
    const c = await ownCase(ctx, p.id);
    if (c.status === 'draft') { await store.remove('orion_cases', c.id); return { removed: true }; }
    if (!ACTIVE.includes(c.status)) core.fail('Ce dossier ne peut plus être retiré.');
    const u = await store.update('orion_cases', c.id, { status: 'closed', closed_at: core.now(), last_activity_at: core.now() }, { status: c.status });
    if (!u) core.fail('Ce dossier a changé entre-temps. Rechargez.');
    await addEvent(core, 'case', c.id, 'withdrawn', 'Dossier retiré par le demandeur', ctx);
    await notifyAssignee(u, `Dossier retiré — ${u.number}`, `${ctx.role.name} a retiré son dossier.`);
    await core.audit(ctx, 'case_withdraw', { target: u.number, refType: 'case', refId: u.id });
    return publicCase(u);
  });

  core.rpc('cases.decisions', { need: 'any' }, async (ctx) => {
    const rows = await store.query("SELECT * FROM orion_cases WHERE deleted = 0 AND applicant_identifier = ? AND decision IS NOT NULL ORDER BY decided_at DESC LIMIT 200", [ctx.identifier]);
    return store.decodeAll('orion_cases', rows).map((c) => ({ ...publicCase(c), decision_letter: c.decision_letter }));
  });

  // PDF du courrier (sur le site : LibreOffice ; en jeu : aperçu imprimable).
  core.rpc('cases.letterPdf', { need: 'any' }, async (ctx, p) => {
    const c = await store.get('orion_cases', vid(p.id, 'Dossier'));
    if (!c || !c.decision_letter) core.fail('Courrier introuvable.');
    if (c.applicant_identifier !== ctx.identifier) {
      const sc = scopeOf(ctx, ctx.role.mcca || ctx.role.governor ? 'instruction' : 'desk');
      if (!core.has(ctx.role, ['mcca.cases', 'service.cases']) || (sc && !sc.includes(c.service_id))) core.fail('Courrier introuvable.');
    }
    if (!core.pdf) core.fail('PDF disponible sur le site uniquement : utilisez l\'aperçu imprimable.');
    const buf = await core.pdf.render(`<div class="paper">${c.decision_letter}</div>`, { title: `Décision ${c.number}` });
    return { filename: `decision-${c.number}.pdf`, base64: Buffer.from(buf).toString('base64') };
  });

  // ---------------------------------------------------------------------------------------
  // Instruction (agents) — mode 'instruction' (M.C.C.A, PC/site) ou 'desk' (service simplifié, tablette/site)
  // ---------------------------------------------------------------------------------------
  /** null = tous les services (gouverneur) ; sinon liste des services visibles. */
  function scopeOf(ctx, mode) {
    if (ctx.role.governor) return null;
    if (mode === 'instruction') return mccaServiceIds(core);
    return ctx.role.service ? [ctx.role.service.id] : [];
  }
  async function agentCase(ctx, mode, idv) {
    const c = await store.get('orion_cases', vid(idv, 'Dossier'));
    const sc = scopeOf(ctx, mode);
    if (!c || c.status === 'draft' || (sc && !sc.includes(c.service_id))) core.fail('Dossier introuvable.');
    return c;
  }
  function assertOpen(c) { if (!ACTIVE.includes(c.status)) core.fail('Ce dossier est déjà tranché.'); }

  async function list(ctx, mode, p) {
    const sc = scopeOf(ctx, mode);
    const where = ["deleted = 0", "status <> 'draft'"]; const params = [];
    if (sc) { if (!sc.length) return { rows: [], counts: {}, services: [] }; where.push(`service_id IN (${sc.map(() => '?').join(',')})`); params.push(...sc); }
    const status = str(p.status, 12) || 'active';
    if (status === 'active') { where.push('status IN (?, ?, ?)'); params.push(...ACTIVE); }
    else if (status !== 'all') { oneOf(status, Object.keys(CASE_STATUS), 'Statut'); where.push('status = ?'); params.push(status); }
    if (p.type) { where.push('type = ?'); params.push(str(p.type, 40)); }
    if (p.service) { where.push('service_id = ?'); params.push(str(p.service, 40)); }
    if (p.assignee === 'me') { where.push('assignee_identifier = ?'); params.push(ctx.identifier); }
    else if (p.assignee === 'none') where.push('assignee_identifier IS NULL');
    if (p.overdue) { where.push("status IN ('submitted','review') AND due_at < ?"); params.push(core.now()); }
    if (p.q) { const t = `%${str(p.q, 60).replace(/[%_]/g, '')}%`; where.push('(number LIKE ? OR title LIKE ? OR applicant_name LIKE ?)'); params.push(t, t, t); }
    const rows = await store.query(`SELECT * FROM orion_cases WHERE ${where.join(' AND ')} ORDER BY FIELD(status, 'missing', 'review', 'submitted') DESC, priority DESC, due_at ASC, updated_at DESC LIMIT 300`, params);
    const cw = ["deleted = 0", "status <> 'draft'"]; const cp = [];
    if (sc) { cw.push(`service_id IN (${sc.map(() => '?').join(',')})`); cp.push(...sc); }
    const counts = {};
    for (const r of await store.query(`SELECT status, COUNT(*) AS n FROM orion_cases WHERE ${cw.join(' AND ')} GROUP BY status`, cp)) counts[r.status] = Number(r.n);
    counts.overdue = Number(await store.scalar(`SELECT COUNT(*) FROM orion_cases WHERE ${cw.join(' AND ')} AND status IN ('submitted','review') AND due_at < ?`, [...cp, core.now()])) || 0;
    counts.mine = Number(await store.scalar(`SELECT COUNT(*) FROM orion_cases WHERE ${cw.join(' AND ')} AND status IN ('submitted','review','missing') AND assignee_identifier = ?`, [...cp, ctx.identifier])) || 0;
    const now = core.now();
    const svc = services(core).filter((s) => !sc || sc.includes(s.id)).map((s) => ({ id: s.id, label: s.label }));
    return { rows: store.decodeAll('orion_cases', rows).map((c) => agentRow(c, now)), counts, services: svc };
  }

  async function detail(ctx, mode, p) {
    let c = await agentCase(ctx, mode, p.id);
    if (c.agent_unread && (c.assignee_identifier === ctx.identifier || !c.assignee_identifier)) c = (await store.update('orion_cases', c.id, { agent_unread: false })) || c;
    const type = caseType(core, c.type);
    const now = core.now();
    return {
      case: { ...agentRow(c, now), decision_letter: c.decision_letter },
      type, statusLabel: CASE_STATUS[c.status],
      events: await listEvents(core, 'case', c.id, { all: true }),
      messages: await listMessages(core, 'case', c.id),
      notes: await listNotes(core, 'case', c.id),
      templates: settings(core).replyTemplates,
      serviceLabel: serviceLabel(core, c.service_id),
    };
  }

  async function take(ctx, mode, p) {
    const c = await agentCase(ctx, mode, p.id);
    assertOpen(c);
    const patch = { assignee_identifier: ctx.identifier, assignee_name: ctx.role.name, last_activity_at: core.now() };
    if (c.status === 'submitted') patch.status = 'review';
    const u = await store.update('orion_cases', c.id, patch, { status: c.status });
    if (!u) core.fail('Ce dossier a changé entre-temps. Rechargez.');
    await addEvent(core, 'case', c.id, 'assigned', `Pris en charge par ${ctx.role.name}`, ctx, { isPublic: false });
    if (patch.status === 'review') {
      await addEvent(core, 'case', c.id, 'review', 'Dossier en cours d\'instruction', ctx);
      await store.update('orion_cases', c.id, { citizen_unread: true });
      await notifyCitizen(u, `Dossier ${u.number} en instruction`, 'Un agent a pris en charge votre dossier.');
    }
    await core.audit(ctx, 'case_take', { target: u.number, refType: 'case', refId: u.id });
    return agentRow(u, core.now());
  }

  async function message(ctx, mode, p) {
    const c = await agentCase(ctx, mode, p.id);
    if (c.status === 'closed') core.fail('Ce dossier est clos.');
    const body = msgBody(p.body);
    const links = cleanLinks(core, p.links, []);
    await addMessage(core, 'case', c.id, 'agent', ctx, body, links);
    const patch = { citizen_unread: true, last_activity_at: core.now() };
    if (!c.assignee_identifier) Object.assign(patch, { assignee_identifier: ctx.identifier, assignee_name: ctx.role.name });
    if (c.status === 'submitted') patch.status = 'review';
    await store.update('orion_cases', c.id, patch);
    if (patch.status) await addEvent(core, 'case', c.id, 'review', 'Dossier en cours d\'instruction', ctx);
    await notifyCitizen(c, `Message de l'administration — ${c.number}`, body.slice(0, 160));
    return { ok: true };
  }

  async function requestMissing(ctx, mode, p) {
    const c = await agentCase(ctx, mode, p.id);
    if (!['submitted', 'review'].includes(c.status)) core.fail('Pièces demandables uniquement pendant l\'instruction.');
    const items = arr(p.items, 15, 'Pièces').map((x) => str(x, 200)).filter(Boolean);
    const body = str(p.body, 4000, { multiline: true });
    if (!items.length && !body) core.fail('Indiquez les pièces manquantes.');
    const now = core.now();
    const u = await store.update('orion_cases', c.id, {
      status: 'missing', missing_at: now, missing_items: items, citizen_unread: true, last_activity_at: now,
      assignee_identifier: c.assignee_identifier || ctx.identifier, assignee_name: c.assignee_name || ctx.role.name,
    }, { status: c.status });
    if (!u) core.fail('Ce dossier a changé entre-temps. Rechargez.');
    const text = [body, items.length ? 'Pièces à fournir :\n' + items.map((i) => `• ${i}`).join('\n') : ''].filter(Boolean).join('\n\n');
    await addMessage(core, 'case', c.id, 'agent', ctx, text);
    await addEvent(core, 'case', c.id, 'missing', `Pièces manquantes demandées${items.length ? ` (${items.length})` : ''}`, ctx);
    await notifyCitizen(u, `Pièces manquantes — ${u.number}`, 'Votre dossier est incomplet : complétez-le depuis votre espace citoyen.');
    await core.audit(ctx, 'case_missing', { target: u.number, details: items.join(' ; ').slice(0, 900), refType: 'case', refId: u.id });
    return agentRow(u, now);
  }

  async function decide(ctx, mode, p) {
    const c = await agentCase(ctx, mode, p.id);
    assertOpen(c);
    const decision = oneOf(p.decision, ['accepted', 'refused'], 'Décision');
    const reason = str(p.reason, 3000, { required: true, label: 'Motivation', multiline: true });
    const type = caseType(core, c.type) || { id: c.type, label: c.type_label, registry: null, fields: [] };
    let job = c.business_job || null;
    if (p.job) job = str(p.job, 60);
    if (decision === 'accepted' && (type.registry === 'create' || type.registry === 'takeover')) {
      if (!job) core.fail('Indiquez le métier en jeu correspondant à l\'entreprise (registre).');
    }
    if (job && !(await core.jobs()).has(job)) core.fail('Métier inconnu.');
    const now = core.now();
    const branding = core.cfg('Branding', {});
    const fieldsRows = type.fields.filter((f) => c.fields && c.fields[f.key] !== undefined && f.type !== 'textarea')
      .slice(0, 8).map((f) => [f.label, f.type === 'check' ? (c.fields[f.key] ? 'Oui' : 'Non') : f.type === 'money' ? `${Number(c.fields[f.key]).toLocaleString('fr-FR')} $` : String(c.fields[f.key])]);
    const letter = decisionLetter({
      branding, serviceLabel: serviceLabel(core, c.service_id), number: c.number, typeLabel: c.type_label, applicant: c.applicant_name,
      title: c.title, accepted: decision === 'accepted', reason, agentName: ctx.role.name,
      agentGrade: ctx.role.governor ? 'Gouverneur' : (ctx.role.service && ctx.role.service.gradeLabel) || ctx.role.gradeLabel, at: now,
      extra: [['Date de dépôt', c.submitted_at ? new Date(Number(c.submitted_at)).toLocaleDateString('fr-FR') : ''], ...fieldsRows],
    });
    const u = await store.update('orion_cases', c.id, {
      status: decision, decision, decision_reason: reason, decision_letter: letter, decided_at: now, decided_by_name: ctx.role.name,
      business_job: job, citizen_unread: true, last_activity_at: now, missing_at: null,
      assignee_identifier: c.assignee_identifier || ctx.identifier, assignee_name: c.assignee_name || ctx.role.name,
    }, { status: c.status });
    if (!u) core.fail('Ce dossier a changé entre-temps. Rechargez.');
    await addEvent(core, 'case', c.id, 'decided', decision === 'accepted' ? 'Décision : demande acceptée' : 'Décision : demande refusée', ctx);
    await notifyCitizen(u, `Décision sur votre dossier ${u.number}`, decision === 'accepted' ? 'Votre demande est acceptée. Le courrier de décision est disponible.' : 'Votre demande est refusée. Le courrier motivé est disponible.');
    await core.audit(ctx, 'case_decide', { target: u.number, details: `${decision} — ${reason.slice(0, 500)}`, refType: 'case', refId: u.id });
    await core.emit('case.decided', { case: u, caseType: type });
    return agentRow(u, now);
  }

  async function close(ctx, mode, p) {
    const c = await agentCase(ctx, mode, p.id);
    if (!['accepted', 'refused'].includes(c.status)) core.fail('Seul un dossier tranché peut être clos.');
    const u = await store.update('orion_cases', c.id, { status: 'closed', closed_at: core.now(), last_activity_at: core.now() }, { status: c.status });
    if (!u) core.fail('Ce dossier a changé entre-temps. Rechargez.');
    await addEvent(core, 'case', c.id, 'closed', 'Dossier clos', ctx);
    await core.audit(ctx, 'case_close', { target: u.number, refType: 'case', refId: u.id });
    return agentRow(u, core.now());
  }

  async function note(ctx, mode, p) {
    const c = await agentCase(ctx, mode, p.id);
    const body = msgBody(p.body, 'Note');
    const nrow = await addNote(core, 'case', c.id, ctx, body);
    await core.audit(ctx, 'case_note', { target: c.number, refType: 'case', refId: c.id });
    return nrow;
  }

  const handlers = { list, get: detail, take, message, requestMissing, decide, close, note };
  for (const [k, fn] of Object.entries(handlers)) {
    core.rpc(`instruction.${k}`, { need: 'mcca.cases', devices: PC_WEB }, (ctx, p) => fn(ctx, 'instruction', p));
    core.rpc(`desk.${k}`, { need: 'service.cases', devices: DESK }, (ctx, p) => fn(ctx, 'desk', p));
  }

  // Fonctions réservées à l'instruction complète (M.C.C.A) : assignation, priorité, checklist.
  core.rpc('instruction.colleagues', { need: 'mcca.cases', devices: PC_WEB }, async () => agentsOf(core, mccaServiceIds(core), 'cases'));

  core.rpc('instruction.assign', { need: 'mcca.cases', devices: PC_WEB }, async (ctx, p) => {
    const c = await agentCase(ctx, 'instruction', p.id);
    assertOpen(c);
    const target = p.identifier ? str(p.identifier, 100) : ctx.identifier;
    const r = await core.roleOf(target);
    const ok = r && (r.governor || (r.service && r.service.perms.cases && (r.service.id === c.service_id || (r.mcca && mccaServiceIds(core).includes(c.service_id)))));
    if (!ok) core.fail('Cet agent ne peut pas instruire ce dossier.');
    const patch = { assignee_identifier: r.identifier, assignee_name: r.name, last_activity_at: core.now() };
    if (c.status === 'submitted') patch.status = 'review';
    const u = await store.update('orion_cases', c.id, patch, { status: c.status });
    if (!u) core.fail('Ce dossier a changé entre-temps. Rechargez.');
    await addEvent(core, 'case', c.id, 'assigned', r.identifier === ctx.identifier ? `Pris en charge par ${r.name}` : `Assigné à ${r.name} par ${ctx.role.name}`, ctx, { isPublic: false });
    if (patch.status) {
      await addEvent(core, 'case', c.id, 'review', 'Dossier en cours d\'instruction', ctx);
      await notifyCitizen(u, `Dossier ${u.number} en instruction`, 'Un agent a pris en charge votre dossier.');
    }
    if (r.identifier !== ctx.identifier) await core.notify(r.identifier, `Dossier assigné — ${u.number}`, `${ctx.role.name} vous a confié « ${u.title} ».`, { link: await agentLink(r.identifier, u) });
    await core.audit(ctx, 'case_assign', { target: u.number, details: r.name, refType: 'case', refId: u.id });
    return agentRow(u, core.now());
  });

  core.rpc('instruction.priority', { need: 'mcca.cases', devices: PC_WEB }, async (ctx, p) => {
    const c = await agentCase(ctx, 'instruction', p.id);
    const priority = int(p.priority, { min: 0, max: 2, label: 'Priorité' });
    const u = await store.update('orion_cases', c.id, { priority });
    await addEvent(core, 'case', c.id, 'priority', `Priorité : ${['normale', 'haute', 'urgente'][priority]}`, ctx, { isPublic: false });
    return agentRow(u, core.now());
  });

  core.rpc('instruction.checklist', { need: 'mcca.cases', devices: PC_WEB }, async (ctx, p) => {
    const c = await agentCase(ctx, 'instruction', p.id);
    const type = caseType(core, c.type);
    const len = type ? type.checklist.length : 0;
    const checked = toArr(p.checked).slice(0, len).map((x) => bool(x));
    while (checked.length < len) checked.push(false);
    const u = await store.update('orion_cases', c.id, { checklist: checked });
    return agentRow(u, core.now());
  });

  core.rpc('instruction.templates', { need: ['mcca.cases', 'service.cases'] }, async () => settings(core).replyTemplates);

  return { publicCase };
}
