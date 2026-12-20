// Gouvernement : publications versionnées (décrets, règles, annonces) + infos publiques de l'espace citoyen.
import { str, richText, id as vid, oneOf, bool } from '../../lib/validate.js';
import { newId } from '../../lib/util.js';
import { settings, services, caseTypes } from './shared.js';

const EDIT = { need: ['governor', 'mcca.comms'] };

export default function registerGov(core) {
  const { store } = core;
  const P = 'orion_publications';
  const kinds = () => settings(core).publications.kinds;
  const kindLabel = (k) => (kinds().find((x) => x.id === k) || {}).label || k;
  const view = (r) => r && ({ ...r, published_at: r.published_at ? Number(r.published_at) : null, kindLabel: kindLabel(r.kind) });

  /** Dernière version de chaque publication (par groupe). */
  async function latest(where = '', params = []) {
    const rows = await store.query(`SELECT p.* FROM ${P} p JOIN (SELECT group_id, MAX(version) AS v FROM ${P} WHERE deleted = 0 GROUP BY group_id) l
      ON l.group_id = p.group_id AND l.v = p.version WHERE p.deleted = 0${where} ORDER BY COALESCE(p.published_at, p.updated_at) DESC LIMIT 300`, params);
    return store.decodeAll(P, rows).map(view);
  }

  // ---- Public (espace citoyen) -----------------------------------------------------------
  core.rpc('info.publications', { need: 'any' }, async (ctx, p) => {
    const params = [];
    let where = '';
    if (p.kind) { where += ' AND p.kind = ?'; params.push(str(p.kind, 20)); }
    const rows = await store.query(`SELECT id, group_id, version, number, kind, title, summary, body, published_at FROM ${P}
      WHERE deleted = 0 AND status = 'published'${where.replace(/p\./g, '')} ORDER BY published_at DESC LIMIT 100`, params);
    return { kinds: kinds(), rows: rows.map((r) => ({ ...r, published_at: Number(r.published_at), kindLabel: kindLabel(r.kind) })) };
  });

  core.rpc('info.directory', { need: 'any' }, async () => {
    const dir = settings(core).directory;
    const types = caseTypes(core);
    return services(core).filter((s) => s.staffed || s.mcca).map((s) => {
      const d = dir.find((x) => x.service === s.id) || {};
      return {
        id: s.id, label: s.label, phone: d.phone || '', location: d.location || '', hours: d.hours || '', description: d.description || '',
        caseTypes: types.filter((t) => t.service === s.id).map((t) => ({ id: t.id, label: t.label })),
      };
    });
  });

  // ---- Rédaction (gouverneur, ou M.C.C.A avec le droit « comms ») ------------------------
  core.rpc('gov.publications.list', EDIT, async () => ({ kinds: kinds(), rows: await latest() }));

  core.rpc('gov.publications.history', EDIT, async (ctx, p) =>
    (await store.find(P, { group_id: vid(p.groupId, 'Publication') }, { order: 'version DESC', limit: 100 })).map(view));

  core.rpc('gov.publications.save', EDIT, async (ctx, p) => {
    const kind = oneOf(str(p.kind, 20), kinds().map((k) => k.id), 'Type de publication');
    const title = str(p.title, 200, { required: true, label: 'Titre' });
    const summary = str(p.summary, 500);
    const body = richText(p.body, 100000);
    if (!body.replace(/<[^>]*>/g, '').trim()) core.fail('Le texte est vide.');
    const publish = bool(p.publish);
    const sms = publish && bool(p.sms) && !!settings(core).publications.smsBroadcast;
    const now = core.now();
    let row;
    if (p.groupId) {
      const groupId = vid(p.groupId, 'Publication');
      const cur = (await store.find(P, { group_id: groupId }, { order: 'version DESC', limit: 1 }))[0];
      if (!cur) core.fail('Publication introuvable.');
      if (cur.status === 'draft') {
        row = await store.update(P, cur.id, { kind, title, summary, body, status: publish ? 'published' : 'draft', published_at: publish ? now : null, sms, author_identifier: ctx.identifier, author_name: ctx.role.name });
      } else {
        row = await store.insert(P, {
          group_id: groupId, version: Number(cur.version) + 1, number: cur.number, kind, title, summary, body,
          status: publish ? 'published' : 'draft', author_identifier: ctx.identifier, author_name: ctx.role.name, published_at: publish ? now : null, sms,
        });
      }
      if (publish) {
        for (const old of await store.find(P, { group_id: groupId, status: 'published' })) if (old.id !== row.id) await store.update(P, old.id, { status: 'replaced' });
      }
    } else {
      const id = newId(now);
      row = await store.insert(P, {
        id, group_id: id, version: 1, number: await store.nextNumber(kind === 'decree' ? 'DEC' : 'PUB'), kind, title, summary, body,
        status: publish ? 'published' : 'draft', author_identifier: ctx.identifier, author_name: ctx.role.name, published_at: publish ? now : null, sms,
      });
    }
    if (publish && sms) await broadcast(row);
    await core.audit(ctx, publish ? 'publication_publish' : 'publication_draft', { target: `${row.number} — ${title}`, details: `v${row.version}`, refType: 'publication', refId: row.id });
    return view(row);
  });

  core.rpc('gov.publications.archive', EDIT, async (ctx, p) => {
    const groupId = vid(p.groupId, 'Publication');
    const rows = await store.find(P, { group_id: groupId });
    if (!rows.length) core.fail('Publication introuvable.');
    for (const r of rows) if (r.status === 'published' || r.status === 'draft') await store.update(P, r.id, { status: 'archived' });
    await core.audit(ctx, 'publication_archive', { target: rows[0].number, refType: 'publication', refId: groupId });
    return { ok: true };
  });

  async function broadcast(row) {
    const pubCfg = settings(core).publications;
    const phones = (await store.query("SELECT DISTINCT phone FROM orion_game_characters WHERE deleted = 0 AND phone <> '' LIMIT 2000")).map((r) => r.phone);
    if (!phones.length) return;
    const text = `${kindLabel(row.kind)} — ${row.title}${row.summary ? ' : ' + row.summary : ''}`.slice(0, 300);
    await core.actions.enqueue('phone.broadcast', { numbers: phones, message: text, from: pubCfg.smsFrom || 'Gouvernement' }, { dedupe: `pub:${row.id}`, refType: 'publication', refId: row.id });
  }
}
