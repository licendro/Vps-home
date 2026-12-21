// Mandats DOJ : demandes rédigées par le M.C.C.A, délivrance / refus / révocation réservés aux juges,
// expiration automatique, transmission d'un mandat visant une entreprise dans son Espace entreprise.
import { str, bool, id as vid, int } from '../../lib/validate.js';
import { esc } from '../../lib/validate.js';
import { ALL, durations, targetType as vtype, decorateWarrant, warrantState, hasTable, fullName } from './shared.js';

const HOUR = 3600000;

export default function warrants(core, reg) {
  const { store } = core;

  /** Libellé d'une cible, ou null si elle n'existe pas. */
  async function targetLabel(type, id) {
    if (type === 'person') { const c = await core.game.getCharacter(id); return c ? fullName(c) : null; }
    const c = await reg.getCompany(id);
    if (c) return c.label || c.job;
    const j = (await core.jobs()).get(id);
    return j ? j.label || j.name : null;
  }

  function hoursOf(v) {
    const h = int(v, { min: 1, max: 100000, label: 'Durée' });
    if (!durations(core).includes(h)) core.fail('Durée invalide.');
    return h;
  }

  async function investigationOf(v) {
    if (v === undefined || v === null || v === '') return null;
    const iid = vid(v, 'Enquête');
    if (hasTable('orion_investigations')) {
      const inv = await store.get('orion_investigations', iid).catch(() => null);
      if (!inv) core.fail('Enquête introuvable.');
    }
    return iid;
  }

  async function judges() {
    const out = new Map();
    for (const j of core.cfg('Judges', []) || []) {
      if (!j || !j.job) continue;
      for (const c of await core.game.listEmployees(j.job)) {
        if (!j.grades || (Array.isArray(j.grades) ? j.grades : Object.values(j.grades)).includes(c.grade_name)) out.set(c.identifier, c);
      }
    }
    return [...out.values()];
  }

  /** Document du mandat : lien Google Docs OU texte libre rédigé dans Orion (facultatif). */
  function readDoc(p) {
    const mode = ['url', 'text'].includes(p.docMode) ? p.docMode : 'none';
    if (mode === 'url') {
      const url = str(p.docUrl, 500, { required: true, label: 'Lien du document' });
      if (!/^https:\/\/(docs|drive)\.google\.com\/[^\s"'<>]+$/i.test(url)) core.fail('Le lien doit être un lien Google Docs / Drive (https://docs.google.com/…).');
      return { doc_mode: 'url', doc_url: url, doc_body: null };
    }
    if (mode === 'text') {
      const body = str(p.docBody, 20000, { multiline: true, label: 'Texte du mandat' });
      if (body.trim().length < 10) core.fail('Texte du mandat trop court.');
      return { doc_mode: 'text', doc_url: null, doc_body: body };
    }
    return { doc_mode: 'none', doc_url: null, doc_body: null };
  }

  const rightsText = (tx, fr) => [tx && 'transactions', fr && 'gel des avoirs'].filter(Boolean).join(' + ');

  /** Délivre un mandat (juge). */
  async function issue(ctx, { type, targetId, label, tx, fr, hours, reason, reference, investigationId, requestId = null, doc = {} }) {
    const number = await store.nextNumber('MAN');
    const w = await store.insert('orion_warrants', {
      number, target_type: type, target_id: targetId, target_label: label, can_transactions: tx, can_freeze: fr,
      reason, reference, judge_identifier: ctx.identifier, judge_name: ctx.role.name, expires_at: core.now() + hours * HOUR,
      revoked: false, investigation_id: investigationId, hours, request_id: requestId, expired_notified: false, ...doc,
    });
    await core.audit(ctx, 'warrant_create', { target: label, details: `${number} : ${rightsText(tx, fr)} pendant ${hours} h — ${reason}`, refType: 'warrant', refId: w.id });
    await core.emit('warrant.created', { warrant: w });
    return w;
  }

  // ---------------------------------------------------------------------------------------------
  // Lecture
  // ---------------------------------------------------------------------------------------------
  core.rpc('warrants.list', { need: 'staff', devices: ALL }, async (ctx, p) => {
    const t = core.now();
    const filter = str(p.filter, 10) || 'active';
    const cond = ['deleted = 0']; const params = [];
    if (filter === 'active') { cond.push('revoked = 0 AND expires_at > ?'); params.push(t); }
    else if (filter === 'expired') { cond.push('revoked = 0 AND expires_at <= ?'); params.push(t); }
    else if (filter === 'revoked') cond.push('revoked = 1');
    if (p.targetType) { cond.push('target_type = ?'); params.push(vtype(p.targetType)); }
    if (p.targetId) { cond.push('target_id = ?'); params.push(str(p.targetId, 100)); }
    if (p.q) { const q = `%${str(p.q, 60)}%`; cond.push('(target_label LIKE ? OR number LIKE ? OR reference LIKE ? OR judge_name LIKE ?)'); params.push(q, q, q, q); }
    const rows = await store.query(`SELECT * FROM orion_warrants WHERE ${cond.join(' AND ')} ORDER BY created_at DESC LIMIT 300`, params);
    return store.decodeAll('orion_warrants', rows).map((w) => decorateWarrant(w, t));
  });

  core.rpc('warrants.get', { need: 'staff', devices: ALL }, async (ctx, p) => {
    const w = await store.get('orion_warrants', vid(p.id));
    if (!w) core.fail('Mandat introuvable.');
    const t = core.now();
    const request = w.request_id ? await store.get('orion_warrant_requests', w.request_id) : null;
    const seizures = await store.find('orion_seizures', { warrant_id: w.id }, { order: 'created_at DESC' });
    let investigation = null;
    if (w.investigation_id && hasTable('orion_investigations') && core.has(ctx.role, 'mcca')) {
      const inv = await store.get('orion_investigations', w.investigation_id).catch(() => null);
      if (inv) investigation = { id: inv.id, number: inv.number, title: inv.title };
    }
    return {
      warrant: decorateWarrant(w, t), request, seizures, investigation,
      canRevoke: ctx.role.judge && warrantState(w, t) === 'active',
      canTransmit: w.target_type === 'business' && warrantState(w, t) === 'active' && !w.transmitted_at && !!core.bizdocs && core.has(ctx.role, ['mcca.docs', 'judge']),
    };
  });

  /** Cibles possibles d'un mandat : personnes (recherche) ou entreprises du registre. */
  core.rpc('warrants.targets', { need: 'staff', devices: ALL }, async (ctx, p) => {
    const type = vtype(p.type);
    const q = str(p.q, 60).toLowerCase();
    if (type === 'business') {
      const rows = await store.find('orion_companies', {}, { order: 'label' });
      return rows.filter((c) => !q || `${c.label} ${c.job}`.toLowerCase().includes(q)).slice(0, 50).map((c) => ({ id: c.job, label: c.label || c.job, sub: c.job }));
    }
    if (q.length < 2) return [];
    return (await core.game.searchCharacters(q, 25)).map((c) => ({ id: c.identifier, label: fullName(c), sub: c.dob || c.identifier }));
  });

  // ---------------------------------------------------------------------------------------------
  // Juges : délivrance directe, révocation
  // ---------------------------------------------------------------------------------------------
  core.rpc('warrants.create', { need: 'judge', devices: ALL }, async (ctx, p) => {
    const type = vtype(p.targetType);
    const targetId = str(p.targetId, 100, { required: true, label: 'Cible' });
    const hours = hoursOf(p.hours);
    const reason = str(p.reason, 1000, { multiline: true });
    if (reason.length < 5) core.fail('Motif obligatoire.');
    const tx = bool(p.transactions), fr = bool(p.freeze);
    if (!tx && !fr) core.fail('Choisissez au moins un droit.');
    const label = await targetLabel(type, targetId);
    if (!label) core.fail('Cible introuvable.');
    return issue(ctx, { type, targetId, label, tx, fr, hours, reason, reference: str(p.reference, 60), investigationId: await investigationOf(p.investigationId), doc: readDoc(p) });
  });

  core.rpc('warrants.revoke', { need: 'judge', devices: ALL }, async (ctx, p) => {
    const w = await store.get('orion_warrants', vid(p.id));
    if (!w) core.fail('Mandat introuvable.');
    if (w.revoked) core.fail('Mandat déjà révoqué.');
    const reason = str(p.reason, 500);
    const upd = await store.update('orion_warrants', w.id, { revoked: true, revoked_at: core.now(), revoked_name: ctx.role.name, revoke_reason: reason }, { revoked: false });
    if (!upd) core.fail('Mandat déjà révoqué.');
    await core.audit(ctx, 'warrant_revoke', { target: w.target_label, details: `${w.number}${reason ? ' — ' + reason : ''}`, refType: 'warrant', refId: w.id });
    await core.emit('warrant.revoked', { warrant: upd });
    const req = w.request_id ? await store.get('orion_warrant_requests', w.request_id) : null;
    if (req) await core.notify(req.agent_identifier, `Mandat ${w.number} révoqué`, `${w.target_label}${reason ? ' — ' + reason : ''}`, { link: `app:justice.warrants?id=${w.id}` });
    return decorateWarrant(upd, core.now());
  });

  // ---------------------------------------------------------------------------------------------
  // Demandes (M.C.C.A) et décision (juge)
  // ---------------------------------------------------------------------------------------------
  core.rpc('warrants.requests', { need: 'staff', devices: ALL }, async (ctx, p) => {
    const status = str(p.status, 12) || 'pending';
    const where = status === 'all' ? {} : { status };
    if (p.mine) where.agent_identifier = ctx.identifier;
    return store.find('orion_warrant_requests', where, { order: 'created_at DESC', limit: 300 });
  });

  core.rpc('warrants.request', { need: 'mcca', devices: ALL }, async (ctx, p) => {
    const type = vtype(p.targetType);
    const targetId = str(p.targetId, 100, { required: true, label: 'Cible' });
    const hours = hoursOf(p.hours);
    const reason = str(p.reason, 4000, { multiline: true });
    if (reason.length < 20) core.fail('Exposé des motifs trop court (20 caractères minimum).');
    const tx = bool(p.transactions), fr = bool(p.freeze);
    if (!tx && !fr) core.fail('Choisissez au moins un droit.');
    const label = await targetLabel(type, targetId);
    if (!label) core.fail('Cible introuvable.');
    const r = await store.insert('orion_warrant_requests', {
      number: await store.nextNumber('DMA'), target_type: type, target_id: targetId, target_label: label,
      want_transactions: tx, want_freeze: fr, hours, reason, reference: str(p.reference, 60), investigation_id: await investigationOf(p.investigationId),
      agent_identifier: ctx.identifier, agent_name: ctx.role.name, status: 'pending', ...readDoc(p),
    });
    await core.audit(ctx, 'request_create', { target: label, details: `${r.number} : ${rightsText(tx, fr)} pendant ${hours} h`, refType: 'warrant_request', refId: r.id });
    for (const j of await judges()) {
      await core.notify(j.identifier, 'Nouvelle demande de mandat', `${r.number} — ${label} (${rightsText(tx, fr)}, ${hours} h) par ${ctx.role.name}`, { link: `app:justice.warrants?tab=requests&id=${r.id}` });
    }
    return r;
  });

  core.rpc('warrants.cancelRequest', { need: 'mcca', devices: ALL }, async (ctx, p) => {
    const r = await store.get('orion_warrant_requests', vid(p.id));
    if (!r) core.fail('Demande introuvable.');
    if (r.agent_identifier !== ctx.identifier && !core.has(ctx.role, 'mcca.manage')) core.fail('Seul le rédacteur peut retirer sa demande.');
    const upd = await store.update('orion_warrant_requests', r.id, { status: 'cancelled', decided_at: core.now(), decision: 'Retirée par ' + ctx.role.name }, { status: 'pending' });
    if (!upd) core.fail('Demande déjà traitée.');
    await core.audit(ctx, 'request_cancel', { target: r.target_label, details: r.number, refType: 'warrant_request', refId: r.id });
    return upd;
  });

  core.rpc('warrants.decide', { need: 'judge', devices: ALL }, async (ctx, p) => {
    const r = await store.get('orion_warrant_requests', vid(p.id));
    if (!r) core.fail('Demande introuvable.');
    if (r.status !== 'pending') core.fail('Demande déjà traitée.');
    const accept = bool(p.accept);
    const decision = str(p.decision, 1000, { multiline: true });
    if (!accept) {
      if (decision.length < 5) core.fail('Motif du refus obligatoire.');
      const upd = await store.update('orion_warrant_requests', r.id, { status: 'refused', judge_identifier: ctx.identifier, judge_name: ctx.role.name, decided_at: core.now(), decision }, { status: 'pending' });
      if (!upd) core.fail('Demande déjà traitée.');
      await core.audit(ctx, 'request_refuse', { target: r.target_label, details: `${r.number} : ${decision}`, refType: 'warrant_request', refId: r.id });
      await core.notify(r.agent_identifier, `Demande ${r.number} refusée`, decision, { link: `app:justice.warrants?tab=requests&id=${r.id}` });
      return { request: upd };
    }
    // Le juge peut restreindre / ajuster la durée et les droits demandés.
    const hours = p.hours !== undefined && p.hours !== null && p.hours !== '' ? hoursOf(p.hours) : r.hours;
    const tx = p.transactions !== undefined ? bool(p.transactions) && r.want_transactions : r.want_transactions;
    const fr = p.freeze !== undefined ? bool(p.freeze) && r.want_freeze : r.want_freeze;
    if (!tx && !fr) core.fail('Choisissez au moins un droit.');
    const claimed = await store.update('orion_warrant_requests', r.id, { status: 'accepted', judge_identifier: ctx.identifier, judge_name: ctx.role.name, decided_at: core.now(), decision }, { status: 'pending' });
    if (!claimed) core.fail('Demande déjà traitée.');
    const w = await issue(ctx, {
      type: r.target_type, targetId: r.target_id, label: r.target_label, tx, fr, hours,
      reason: String(r.reason).slice(0, 1000), reference: r.reference || r.number, investigationId: r.investigation_id, requestId: r.id,
      doc: p.docMode ? readDoc(p) : { doc_mode: r.doc_mode || 'none', doc_url: r.doc_url || null, doc_body: r.doc_body || null },
    });
    const upd = await store.update('orion_warrant_requests', r.id, { warrant_id: w.id });
    await core.audit(ctx, 'request_accept', { target: r.target_label, details: `${r.number} acceptée -> ${w.number}${decision ? ' : ' + decision : ''}`, refType: 'warrant', refId: w.id });
    await core.notify(r.agent_identifier, `Mandat ${w.number} délivré`, `${r.target_label} — ${rightsText(tx, fr)} pendant ${hours} h`, { link: `app:justice.warrants?id=${w.id}` });
    return { request: upd, warrant: decorateWarrant(w, core.now()) };
  });

  // ---------------------------------------------------------------------------------------------
  // Transmission à l'entreprise visée (Espace entreprise, via le domaine fiscal)
  // ---------------------------------------------------------------------------------------------
  function warrantSheet(w) {
    const exp = new Date(Number(w.expires_at)).toLocaleString('fr-FR');
    return `<h2>Mandat ${esc(w.number)}</h2>
<p><b>Entreprise visée :</b> ${esc(w.target_label)}</p>
<p><b>Délivré par :</b> ${esc(w.judge_name)}, magistrat — <b>le</b> ${esc(new Date(Number(w.created_at)).toLocaleString('fr-FR'))}</p>
<p><b>Valable jusqu'au :</b> ${esc(exp)}</p>
<p><b>Droits accordés au M.C.C.A :</b></p>
<ul>${w.can_transactions ? '<li>Consultation des mouvements bancaires de l\'entreprise</li>' : ''}${w.can_freeze ? '<li>Gel et mise sous séquestre des avoirs de l\'entreprise</li>' : ''}</ul>
${w.reference ? `<p><b>Référence :</b> ${esc(w.reference)}</p>` : ''}
${w.doc_mode === 'text' && w.doc_body ? `<hr><div>${esc(w.doc_body).replace(/\n/g, '<br>')}</div>` : ''}
${w.doc_mode === 'url' && w.doc_url ? `<p><b>Document :</b> <a href="${esc(w.doc_url)}" target="_blank" rel="noopener">${esc(w.doc_url)}</a></p>` : ''}
<p><small>Ce mandat vous est notifié par le M.C.C.A — Pôle finance. Pour toute contestation, adressez-vous au Department of Justice.</small></p>`;
  }

  core.rpc('warrants.transmit', { need: ['mcca.docs', 'judge'], devices: ALL }, async (ctx, p) => {
    const w = await store.get('orion_warrants', vid(p.id));
    if (!w) core.fail('Mandat introuvable.');
    if (w.target_type !== 'business') core.fail('Seul un mandat visant une entreprise peut lui être transmis.');
    if (warrantState(w, core.now()) !== 'active') core.fail('Mandat expiré ou révoqué.');
    if (w.transmitted_at) core.fail("Ce mandat a déjà été transmis à l'entreprise.");
    if (!core.bizdocs || typeof core.bizdocs.send !== 'function') core.fail("L'envoi de documents aux entreprises n'est pas disponible.");
    const claimed = await store.update('orion_warrants', w.id, { transmitted_at: core.now() }, { transmitted_at: null });
    if (!claimed) core.fail("Ce mandat a déjà été transmis à l'entreprise.");
    try {
      await core.bizdocs.send({ job: w.target_id, kind: 'warrant', title: `Mandat ${w.number}`, body: warrantSheet(w), url: w.doc_mode === 'url' ? w.doc_url : null, refType: 'warrant', refId: w.id }, ctx);
    } catch (e) {
      await store.update('orion_warrants', w.id, { transmitted_at: null });
      throw e;
    }
    await core.audit(ctx, 'warrant_send', { target: w.target_label, details: `${w.number} transmis à l'entreprise`, refType: 'warrant', refId: w.id });
    return { ok: true };
  });

  // ---------------------------------------------------------------------------------------------
  // Expiration : notification du juge et du demandeur (les séquestres sont levés par le balayage)
  // ---------------------------------------------------------------------------------------------
  async function checkExpirations() {
    const rows = store.decodeAll('orion_warrants', await store.query(
      'SELECT * FROM orion_warrants WHERE deleted = 0 AND revoked = 0 AND expired_notified = 0 AND expires_at <= ? LIMIT 200', [core.now()]));
    for (const w of rows) {
      const upd = await store.update('orion_warrants', w.id, { expired_notified: true }, { expired_notified: false });
      if (!upd) continue;
      await core.audit(core.SYSTEM, 'warrant_expire', { target: w.target_label, details: w.number, refType: 'warrant', refId: w.id });
      const req = w.request_id ? await store.get('orion_warrant_requests', w.request_id) : null;
      const who = new Set([w.judge_identifier, req && req.agent_identifier].filter(Boolean));
      for (const id of who) await core.notify(id, `Mandat ${w.number} expiré`, w.target_label, { link: `app:justice.warrants?id=${w.id}` });
      await core.emit('warrant.expired', { warrant: upd });
    }
    return rows.length;
  }
  core.every('warrant-expiry', 60000, checkExpirations, 'fivem');

  return { targetLabel, checkExpirations, issue };
}
