// Dossiers d'enquête : confidentialité, membres, chronologie, pièces, entités liées, tâches, notes,
// documents, contrôles, mandats. Chaque consultation et modification est journalisée.
import { str, id, oneOf, bool, url, arr } from '../../lib/validate.js';
import { PC_WEB, parseWhen } from './lib.js';

const STATUSES = ['open', 'active', 'transmitted', 'redress', 'closed'];
const STATUS_LABEL = { open: 'Ouvert', active: 'En cours', transmitted: 'Transmis DOJ', redress: 'Redressement', closed: 'Classé' };
const ITEM_KINDS = ['fact', 'piece', 'entity', 'link'];

export default function registerInvestigations(core, lib) {
  const { store } = core;

  async function members(invId) { return store.find('orion_investigation_members', { investigation_id: invId }, { order: 'created_at ASC' }); }

  /** Visibilité : dossier non confidentiel = tout le M.C.C.A ; confidentiel = membres, référent, responsables, gouverneur. */
  async function canSee(role, invOrId) {
    if (!role || !(role.mcca || role.governor)) return false;
    const inv = typeof invOrId === 'string' ? await store.get('orion_investigations', invOrId) : invOrId;
    if (!inv) return false;
    if (!inv.confidential || lib.isManager(role) || inv.lead_identifier === role.identifier) return true;
    return !!(await store.findOne('orion_investigation_members', { investigation_id: inv.id, identifier: role.identifier }));
  }
  async function canEdit(role, inv) {
    if (lib.isManager(role) || inv.lead_identifier === role.identifier) return true;
    return !!(await store.findOne('orion_investigation_members', { investigation_id: inv.id, identifier: role.identifier }));
  }
  lib.canSeeInvestigation = canSee;
  // Exposé aux autres domaines (analyseur, justice) : core.mcca.canSeeInvestigation(role, id)
  core.mcca = { ...(core.mcca || {}), canSeeInvestigation: canSee };

  async function load(ctx, invId, { write = false } = {}) {
    const inv = await store.get('orion_investigations', id(invId, 'Enquête'));
    if (!inv || !(await canSee(ctx.role, inv))) core.fail('Enquête introuvable.');
    if (write && !(await canEdit(ctx.role, inv))) core.fail('Seuls le référent, les co-enquêteurs et les responsables peuvent modifier ce dossier.');
    return inv;
  }
  async function target(type, rawId) {
    if (!type || type === 'none') return { target_type: null, target_id: null, target_label: null };
    const t = oneOf(type, ['business', 'person'], 'Cible');
    if (t === 'business') { const c = await lib.business(rawId); return { target_type: t, target_id: c.job, target_label: c.label }; }
    const pid = str(rawId, 100, { required: true, label: 'Personne' });
    const ch = await core.game.getCharacter(pid);
    if (!ch) core.fail('Personne introuvable.');
    return { target_type: t, target_id: pid, target_label: `${ch.firstname || ''} ${ch.lastname || ''}`.trim() || pid };
  }
  async function addMember(ctx, inv, identifier) {
    const r = await lib.isAgent(identifier);
    if (!r) core.fail('Co-enquêteur invalide : agent M.C.C.A requis.');
    if (await store.findOne('orion_investigation_members', { investigation_id: inv.id, identifier })) return null;
    const m = await store.insert('orion_investigation_members', { investigation_id: inv.id, identifier, name: r.name });
    if (identifier !== ctx.identifier) await core.notify(identifier, 'Ajout à une enquête', `${inv.number} — ${inv.title}`, { link: `app:mcca.investigations?id=${inv.id}` });
    return m;
  }

  core.rpc('mcca.investigations.list', { need: 'mcca.investigations', devices: PC_WEB }, async (ctx, p) => {
    const where = ['deleted = 0']; const params = [];
    if (p.status) { where.push('status = ?'); params.push(oneOf(p.status, STATUSES, 'Statut')); }
    else if (!p.all) where.push("status <> 'closed'");
    if (p.q) { const t = `%${str(p.q, 80)}%`; where.push('(title LIKE ? OR number LIKE ? OR target_label LIKE ?)'); params.push(t, t, t); }
    if (p.target) { where.push('target_id = ?'); params.push(str(p.target, 100)); }
    const rows = store.decodeAll('orion_investigations', await store.query(`SELECT * FROM orion_investigations WHERE ${where.join(' AND ')} ORDER BY updated_at DESC LIMIT 300`, params));
    const mine = new Set((await store.find('orion_investigation_members', { identifier: ctx.identifier })).map((m) => m.investigation_id));
    const out = [];
    for (const r of rows) {
      const member = mine.has(r.id) || r.lead_identifier === ctx.identifier;
      if (r.confidential && !member && !lib.isManager(ctx.role)) continue;
      if (p.mine && !member) continue;
      out.push({ ...r, summary: undefined, member });
    }
    return out;
  });

  core.rpc('mcca.investigations.create', { need: 'mcca.investigations', devices: PC_WEB }, async (ctx, p) => {
    const title = str(p.title, 200, { required: true, label: 'Titre' });
    const t = await target(p.targetType, p.targetId);
    const inv = await store.insert('orion_investigations', {
      number: await store.nextNumber('ENQ'), title, summary: str(p.summary, 5000, { multiline: true }), status: 'open', ...t,
      lead_identifier: ctx.identifier, lead_name: ctx.role.name, confidential: bool(p.confidential),
      priority: p.priority ? oneOf(p.priority, ['low', 'normal', 'high'], 'Priorité') : 'normal',
    });
    await store.insert('orion_investigation_members', { investigation_id: inv.id, identifier: ctx.identifier, name: ctx.role.name });
    for (const m of arr(p.members, 20, 'Co-enquêteurs')) if (typeof m === 'string' && m !== ctx.identifier) await addMember(ctx, inv, str(m, 100));
    await store.insert('orion_investigation_items', { investigation_id: inv.id, kind: 'fact', title: 'Ouverture du dossier', body: inv.summary || '', at: core.now(),
      author_identifier: ctx.identifier, author_name: ctx.role.name });
    await core.audit(ctx, 'mcca_investigation_create', { target: t.target_label || title, details: `${inv.number} — ${title}${inv.confidential ? ' (confidentiel)' : ''}`, refType: 'investigation', refId: inv.id });
    return inv;
  });

  core.rpc('mcca.investigations.get', { need: 'mcca.investigations', devices: PC_WEB }, async (ctx, p) => {
    const inv = await load(ctx, p.id);
    await core.audit(ctx, 'mcca_investigation_view', { target: inv.target_label || inv.title, details: inv.number, refType: 'investigation', refId: inv.id });
    const [mem, items, tasks, notes, docs] = await Promise.all([
      members(inv.id),
      store.find('orion_investigation_items', { investigation_id: inv.id }, { order: 'at DESC', limit: 500 }),
      store.find('orion_tasks', { ref_type: 'investigation', ref_id: inv.id }, { order: 'created_at DESC', limit: 200 }),
      store.query("SELECT * FROM orion_notes WHERE deleted = 0 AND ref_type = 'investigation' AND ref_id = ? AND (visibility = 'service' OR author_identifier = ?) ORDER BY pinned DESC, created_at DESC LIMIT 200", [inv.id, ctx.identifier]),
      store.query("SELECT id, number, title, status, template, author_name, signed_at, updated_at FROM orion_documents WHERE deleted = 0 AND ref_type = 'investigation' AND ref_id = ? ORDER BY updated_at DESC", [inv.id]),
    ]);
    const controls = await store.query(`SELECT id, number, job_label, ctrl_type, result, transmitted, \`at\` FROM orion_controls WHERE deleted = 0 AND (investigation_id = ?${inv.target_type === 'business' ? ' OR job = ?' : ''}) ORDER BY \`at\` DESC LIMIT 50`,
      inv.target_type === 'business' ? [inv.id, inv.target_id] : [inv.id]);
    const warrants = await lib.safeQuery('SELECT id, number, target_label, reason, judge_name, expires_at, revoked, can_transactions, can_freeze, created_at FROM orion_warrants WHERE deleted = 0 AND investigation_id = ? ORDER BY created_at DESC', [inv.id]);
    const requests = await lib.safeQuery('SELECT id, number, target_label, status, agent_name, created_at FROM orion_warrant_requests WHERE deleted = 0 AND investigation_id = ? ORDER BY created_at DESC', [inv.id]);
    const grants = await lib.safeQuery('SELECT id, target_label, judge_name, expires_at, revoked, reason, created_at FROM orion_bank_access_grants WHERE deleted = 0 AND investigation_id = ? ORDER BY created_at DESC', [inv.id]);
    const num = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === 'bigint' ? Number(v) : v]));
    return {
      ...inv, statusLabel: STATUS_LABEL[inv.status], members: mem, items, tasks,
      notes: store.decodeAll('orion_notes', notes), documents: docs.map(num), controls: controls.map(num), warrants: warrants.map(num), warrantRequests: requests.map(num), grants: grants.map(num),
      canEdit: await canEdit(ctx.role, inv), canManage: lib.isManager(ctx.role) || inv.lead_identifier === ctx.identifier,
      hasAnalyzer: core.methods.has('analyzer.snapshots.forInvestigation'), hasWarrants: core.methods.has('warrants.request'),
    };
  });

  core.rpc('mcca.investigations.update', { need: 'mcca.investigations', devices: PC_WEB }, async (ctx, p) => {
    const inv = await load(ctx, p.id, { write: true });
    const patch = {}; const changes = [];
    if (p.title !== undefined) { patch.title = str(p.title, 200, { required: true, label: 'Titre' }); changes.push('titre'); }
    if (p.summary !== undefined) { patch.summary = str(p.summary, 5000, { multiline: true }); changes.push('résumé'); }
    if (p.priority !== undefined) { patch.priority = oneOf(p.priority, ['low', 'normal', 'high'], 'Priorité'); changes.push('priorité'); }
    if (p.outcome !== undefined) { patch.outcome = str(p.outcome, 1000, { multiline: true }); changes.push('conclusion'); }
    if (p.status !== undefined && p.status !== inv.status) {
      patch.status = oneOf(p.status, STATUSES, 'Statut');
      patch.closed_at = ['closed', 'transmitted', 'redress'].includes(patch.status) ? core.now() : null;
      changes.push(`statut : ${STATUS_LABEL[patch.status]}`);
      await store.insert('orion_investigation_items', { investigation_id: inv.id, kind: 'fact', title: `Statut : ${STATUS_LABEL[patch.status]}`, body: str(p.outcome, 1000) || '', at: core.now(),
        author_identifier: ctx.identifier, author_name: ctx.role.name });
    }
    const manage = lib.isManager(ctx.role) || inv.lead_identifier === ctx.identifier;
    if (p.confidential !== undefined && bool(p.confidential) !== inv.confidential) {
      if (!manage) core.fail('Seuls le référent et les responsables changent la confidentialité.');
      patch.confidential = bool(p.confidential); changes.push(patch.confidential ? 'rendu confidentiel' : 'confidentialité levée');
    }
    if (p.lead && p.lead !== inv.lead_identifier) {
      if (!manage) core.fail('Seuls le référent et les responsables changent le référent.');
      const r = await lib.isAgent(str(p.lead, 100));
      if (!r) core.fail('Référent invalide : agent M.C.C.A requis.');
      patch.lead_identifier = r.identifier; patch.lead_name = r.name; changes.push(`référent : ${r.name}`);
      await addMember(ctx, inv, r.identifier);
    }
    if (!changes.length) return inv;
    const up = await store.update('orion_investigations', inv.id, patch);
    await core.audit(ctx, 'mcca_investigation_update', { target: inv.target_label || inv.title, details: `${inv.number} : ${changes.join(', ')}`, refType: 'investigation', refId: inv.id });
    return up;
  });

  core.rpc('mcca.investigations.members', { need: 'mcca.investigations', devices: PC_WEB }, async (ctx, p) => {
    const inv = await load(ctx, p.id, { write: true });
    const who = str(p.identifier, 100, { required: true, label: 'Agent' });
    if (p.action === 'remove') {
      if (who === inv.lead_identifier) core.fail('Le référent ne peut pas être retiré (changez d\'abord de référent).');
      const m = await store.findOne('orion_investigation_members', { investigation_id: inv.id, identifier: who });
      if (m) await store.remove('orion_investigation_members', m.id);
      await core.audit(ctx, 'mcca_investigation_member', { target: inv.number, details: `Retrait de ${m ? m.name : who}`, refType: 'investigation', refId: inv.id });
    } else {
      const m = await addMember(ctx, inv, who);
      await core.audit(ctx, 'mcca_investigation_member', { target: inv.number, details: `Ajout de ${m ? m.name : who}`, refType: 'investigation', refId: inv.id });
    }
    return members(inv.id);
  });

  core.rpc('mcca.investigations.addItem', { need: 'mcca.investigations', devices: PC_WEB }, async (ctx, p) => {
    const inv = await load(ctx, p.id, { write: true });
    const kind = oneOf(p.kind, ITEM_KINDS, 'Type d\'élément');
    const row = { investigation_id: inv.id, kind, title: str(p.title, 250, { required: true, label: 'Intitulé' }), body: str(p.body, 5000, { multiline: true }),
      url: p.url ? url(p.url, { allowedHosts: core.cfg('Docs.allowedHosts', null) }) : null, at: parseWhen(p.at) || core.now(),
      ref_type: null, ref_id: null, author_identifier: ctx.identifier, author_name: ctx.role.name };
    if (kind === 'entity') {
      const t = await target(p.refType === 'person' ? 'person' : 'business', p.refId);
      row.ref_type = t.target_type; row.ref_id = t.target_id; row.title = row.title || t.target_label;
    } else if (p.refType) {
      row.ref_type = oneOf(p.refType, ['warrant', 'control', 'declaration', 'document', 'transaction', 'case', 'sanction', 'notice', 'snapshot'], 'Lien');
      row.ref_id = str(p.refId, 100);
    }
    const it = await store.insert('orion_investigation_items', row);
    await store.update('orion_investigations', inv.id, inv.status === 'open' ? { status: 'active' } : {});
    await core.audit(ctx, 'mcca_investigation_item', { target: inv.number, details: `${kind} : ${row.title}`, refType: 'investigation', refId: inv.id });
    return it;
  });

  core.rpc('mcca.investigations.removeItem', { need: 'mcca.investigations', devices: PC_WEB }, async (ctx, p) => {
    const inv = await load(ctx, p.id, { write: true });
    const it = await store.get('orion_investigation_items', id(p.itemId));
    if (!it || it.investigation_id !== inv.id) core.fail('Élément introuvable.');
    await store.remove('orion_investigation_items', it.id);
    await core.audit(ctx, 'mcca_investigation_item', { target: inv.number, details: `Suppression : ${it.title}`, refType: 'investigation', refId: inv.id });
    return { ok: true };
  });

  // Pour les sélecteurs (rattacher une note, un document, un contrôle) : dossiers visibles et ouverts.
  core.rpc('mcca.investigations.options', { need: 'mcca.investigations', devices: PC_WEB }, async (ctx) => {
    const rows = await store.find('orion_investigations', { status: ['open', 'active'] }, { order: 'updated_at DESC', limit: 200 });
    const out = [];
    for (const r of rows) if (await canSee(ctx.role, r)) out.push({ id: r.id, number: r.number, title: r.title, target_label: r.target_label });
    return out;
  });
}

export { STATUS_LABEL };
