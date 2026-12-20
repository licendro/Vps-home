// Notes (libres ou rattachées à une fiche), privées ou de service, épinglées, mentions @agent,
// recherche plein texte. Sur tablette : « Quick Field Notes » (jamais sur une enquête).
import { str, id, oneOf, bool } from '../../lib/validate.js';
import { ALL } from './lib.js';

const REF_TYPES = ['company', 'person', 'investigation', 'case', 'ticket'];

export default function registerNotes(core, lib) {
  const { store } = core;

  async function refLabel(refType, refId) {
    if (refType === 'company') { const c = await lib.company(refId); if (!c) core.fail('Entreprise introuvable.'); return c.label; }
    if (refType === 'person') { const ch = await core.game.getCharacter(refId); if (!ch) core.fail('Personne introuvable.'); return `${ch.firstname || ''} ${ch.lastname || ''}`.trim(); }
    if (refType === 'investigation') { const i = await store.get('orion_investigations', refId); return i ? `Enquête ${i.number}` : ''; }
    if (refType === 'case') { const c = await lib.safeOne('SELECT number, title FROM orion_cases WHERE id = ? AND deleted = 0', [refId]); if (!c) core.fail('Dossier introuvable.'); return `Dossier ${c.number}`; }
    if (refType === 'ticket') { const t = await lib.safeOne('SELECT number, subject FROM orion_tickets WHERE id = ? AND deleted = 0', [refId]); if (!t) core.fail('Ticket introuvable.'); return `Ticket ${t.number}`; }
    return '';
  }

  /** Visibilité d'une note pour ctx (cache des enquêtes pour les listes). */
  function seer(ctx) {
    const inv = new Map();
    return async (n) => {
      if (n.visibility === 'private' && n.author_identifier !== ctx.identifier) return false;
      if (n.ref_type === 'investigation') {
        if (ctx.device === 'tablet') return false;
        if (!inv.has(n.ref_id)) inv.set(n.ref_id, await lib.canSeeInvestigation(ctx.role, n.ref_id));
        return inv.get(n.ref_id);
      }
      return true;
    };
  }

  async function loadNote(ctx, noteId) {
    const n = await store.get('orion_notes', id(noteId, 'Note'));
    if (!n || !(await seer(ctx)(n))) core.fail('Note introuvable.');
    return n;
  }

  /** Mentions @identifiant : notifie les agents qui peuvent lire la note. */
  async function mentions(ctx, note) {
    if (note.visibility !== 'service') return [];
    const handles = [...new Set([...String(note.body).matchAll(/(?:^|[\s(,;])@([a-z0-9][a-z0-9._-]{1,39})/gi)].map((m) => m[1].toLowerCase().replace(/[.]+$/, '')))].slice(0, 15);
    const out = [];
    for (const handle of handles) {
      const acc = await store.findOne('orion_accounts', { handle });
      if (!acc || acc.identifier === ctx.identifier) continue;
      const r = await lib.isAgent(acc.identifier);
      if (!r) continue;
      if (note.ref_type === 'investigation' && !(await lib.canSeeInvestigation(r, note.ref_id))) continue;
      out.push({ identifier: r.identifier, name: r.name, handle });
      const where = note.ref_label ? ` (${note.ref_label})` : '';
      await core.notify(r.identifier, `${ctx.role.name} vous a mentionné${where}`, String(note.body).slice(0, 300), { link: `app:mcca.notes?id=${note.id}` });
    }
    return out;
  }

  core.rpc('mcca.agents', { need: 'mcca', devices: ALL }, async () => lib.agents());

  core.rpc('mcca.notes.list', { need: 'mcca.notes', devices: ALL }, async (ctx, p) => {
    const where = ['deleted = 0', "(visibility = 'service' OR author_identifier = ?)"]; const params = [ctx.identifier];
    if (p.refType) { where.push('ref_type = ?'); params.push(oneOf(p.refType, REF_TYPES, 'Rattachement')); }
    if (p.refId) { where.push('ref_id = ?'); params.push(str(p.refId, 100)); }
    if (p.scope === 'mine') { where.push('author_identifier = ?'); params.push(ctx.identifier); }
    if (p.scope === 'private') { where.push("visibility = 'private'"); }
    if (p.scope === 'field' || (ctx.device === 'tablet' && !p.refType)) where.push('field = 1');
    if (p.scope === 'pinned') where.push('pinned = 1');
    if (p.scope === 'mentions') { where.push('mentions LIKE ?'); params.push(`%"${ctx.identifier.replace(/[%_"\\]/g, '')}"%`); }
    if (ctx.device === 'tablet') where.push("(ref_type IS NULL OR ref_type <> 'investigation')");
    if (p.q) { const t = `%${str(p.q, 100)}%`; where.push('(body LIKE ? OR ref_label LIKE ? OR author_name LIKE ?)'); params.push(t, t, t); }
    const rows = store.decodeAll('orion_notes', await store.query(`SELECT * FROM orion_notes WHERE ${where.join(' AND ')} ORDER BY pinned DESC, created_at DESC LIMIT 300`, params));
    const see = seer(ctx);
    const out = [];
    for (const n of rows) if (await see(n)) out.push({ ...n, mine: n.author_identifier === ctx.identifier });
    return out;
  });

  core.rpc('mcca.notes.get', { need: 'mcca.notes', devices: ALL }, async (ctx, p) => loadNote(ctx, p.id));

  core.rpc('mcca.notes.create', { need: 'mcca.notes', devices: ALL }, async (ctx, p) => {
    const body = str(p.body, 5000, { required: true, label: 'Note', multiline: true });
    let refType = null, refId = null, label = null;
    if (p.refType) {
      refType = oneOf(p.refType, REF_TYPES, 'Rattachement');
      refId = str(p.refId, 100, { required: true, label: 'Fiche' });
      if (refType === 'investigation') {
        if (ctx.device === 'tablet') core.fail('Disponible uniquement sur un poste Orion OS.', 'device');
        if (!(await lib.canSeeInvestigation(ctx.role, refId))) core.fail('Enquête introuvable.');
      }
      label = await refLabel(refType, refId);
    }
    const n = await store.insert('orion_notes', {
      ref_type: refType, ref_id: refId, ref_label: label, body, visibility: p.visibility === 'private' ? 'private' : 'service',
      pinned: bool(p.pinned), field: bool(p.field) || ctx.device === 'tablet', author_identifier: ctx.identifier, author_name: ctx.role.name, mentions: [],
    });
    const m = await mentions(ctx, n);
    if (m.length) await store.update('orion_notes', n.id, { mentions: m.map((x) => x.identifier) });
    if (refType === 'investigation') await core.audit(ctx, 'mcca_investigation_note', { target: label, details: body.slice(0, 200), refType: 'investigation', refId });
    return { ...n, mentions: m.map((x) => x.identifier), mentioned: m };
  });

  core.rpc('mcca.notes.update', { need: 'mcca.notes', devices: ALL }, async (ctx, p) => {
    const n = await loadNote(ctx, p.id);
    const mine = n.author_identifier === ctx.identifier;
    const patch = {};
    if (p.body !== undefined || p.visibility !== undefined) {
      if (!mine) core.fail('Seul l\'auteur peut modifier cette note.');
      if (p.body !== undefined) patch.body = str(p.body, 5000, { required: true, label: 'Note', multiline: true });
      if (p.visibility !== undefined) patch.visibility = p.visibility === 'private' ? 'private' : 'service';
    }
    if (p.pinned !== undefined) {
      if (!mine && n.visibility !== 'service') core.fail('Note introuvable.');
      patch.pinned = bool(p.pinned);
    }
    if (!Object.keys(patch).length) return n;
    const up = await store.update('orion_notes', n.id, patch);
    if (patch.body !== undefined || patch.visibility === 'service') {
      const before = new Set(n.mentions || []);
      const m = (await mentions(ctx, { ...up, body: up.body })).filter((x) => !before.has(x.identifier));
      if (m.length) return store.update('orion_notes', n.id, { mentions: [...before, ...m.map((x) => x.identifier)] });
    }
    return up;
  });

  core.rpc('mcca.notes.delete', { need: 'mcca.notes', devices: ALL }, async (ctx, p) => {
    const n = await loadNote(ctx, p.id);
    if (n.author_identifier !== ctx.identifier && !lib.isManager(ctx.role)) core.fail('Seul l\'auteur (ou un responsable) peut supprimer cette note.');
    await store.remove('orion_notes', n.id);
    if (n.author_identifier !== ctx.identifier) await core.audit(ctx, 'mcca_note_delete', { target: n.ref_label || '', details: `Note de ${n.author_name} supprimée`, refType: 'note', refId: n.id });
    return { ok: true };
  });
}
