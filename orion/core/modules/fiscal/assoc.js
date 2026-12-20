// Associations (dons déductibles) : création, dirigeants et rôles, activation, suppression (permission mcca.assoc).
import { str, id as vid, arr, bool } from '../../lib/validate.js';
import { T, n } from './helpers.js';

const PC_WEB = ['pc', 'web'];

export default function registerAssoc(core, F) {
  const { store } = core;

  core.rpc('fiscal.assoc.list', { need: ['mcca.assoc', 'mcca.tax', 'mcca.redress'], devices: PC_WEB }, async (ctx) => {
    const list = await store.find(T.assoc, {}, { order: 'name ASC' });
    const stats = new Map();
    for (const r of await store.query(`SELECT assoc_id, COUNT(*) AS c, COALESCE(SUM(donation), 0) AS total, COALESCE(SUM(donation_kept), 0) AS kept,
        COUNT(DISTINCT job) AS donors, MAX(week) AS last FROM ${T.decl} WHERE deleted = 0 AND assoc_id IS NOT NULL AND donation > 0 GROUP BY assoc_id`)) {
      stats.set(r.assoc_id, { count: n(r.c), total: n(r.total), kept: n(r.kept), donors: n(r.donors), last: r.last });
    }
    return {
      list: list.map((a) => ({ ...a, stats: stats.get(a.id) || { count: 0, total: 0, kept: 0, donors: 0, last: null } })),
      roles: F.assocRoles(), canEdit: core.has(ctx.role, 'mcca.assoc'),
    };
  });

  core.rpc('fiscal.assoc.donations', { need: ['mcca.assoc', 'mcca.tax'], devices: PC_WEB }, async (ctx, p) => {
    const a = await store.get(T.assoc, vid(p.id, 'Association'));
    if (!a) core.fail('Association introuvable.');
    const rows = await store.find(T.decl, { assoc_id: a.id }, { order: 'week DESC', limit: 200 });
    return rows.filter((d) => n(d.donation) > 0).map((d) => ({ id: d.id, job: d.job, job_label: d.job_label, week: d.week, donation: d.donation, kept: d.donation_kept, linked: d.assoc_linked }));
  });

  core.rpc('fiscal.assoc.save', { need: 'mcca.assoc', devices: PC_WEB }, async (ctx, p) => {
    const name = str(p.name, 100, { label: "Nom de l'association" });
    if (name.length < 2) core.fail("Nom de l'association obligatoire.");
    const description = str(p.description, 500, { multiline: true });
    const roles = new Set(F.assocRoles());
    const leaders = [];
    const seen = new Set();
    const input = arr(p.leaders, 20, 'Dirigeants');
    for (let i = 0; i < input.length; i++) {
      const l = input[i] || {};
      const ident = str(l.identifier, 100);
      const role = str(l.role, 60);
      if (!roles.has(role)) core.fail(`Rôle invalide (dirigeant ${i + 1}).`);
      const ch = ident ? await core.game.getCharacter(ident) : null;
      if (!ch) core.fail(`Citoyen introuvable (dirigeant ${i + 1}).`);
      if (seen.has(ident)) core.fail("Un citoyen ne peut figurer qu'une fois parmi les dirigeants.");
      seen.add(ident);
      leaders.push({ identifier: ident, role, name: `${ch.firstname || ''} ${ch.lastname || ''}`.trim() || ident });
    }
    const detail = `Dirigeants : ${leaders.length ? leaders.map((l) => `${l.name} (${l.role})`).join(', ') : 'aucun'}`;
    if (p.id) {
      const cur = await store.get(T.assoc, vid(p.id, 'Association'));
      if (!cur) core.fail('Association introuvable.');
      const row = await store.update(T.assoc, cur.id, { name, description, leaders, updated_name: ctx.role.name });
      await core.audit(ctx, 'assoc_update', { target: name, refType: 'association', refId: cur.id, details: detail });
      return row;
    }
    const dup = await store.findOne(T.assoc, { name });
    if (dup) core.fail('Une association porte déjà ce nom.');
    const row = await store.insert(T.assoc, { name, description, leaders, active: true, created_by: ctx.identifier, created_name: ctx.role.name });
    await core.audit(ctx, 'assoc_create', { target: name, refType: 'association', refId: row.id, details: detail });
    return row;
  });

  core.rpc('fiscal.assoc.setActive', { need: 'mcca.assoc', devices: PC_WEB }, async (ctx, p) => {
    const a = await store.get(T.assoc, vid(p.id, 'Association'));
    if (!a) core.fail('Association introuvable.');
    const active = bool(p.active);
    const row = await store.update(T.assoc, a.id, { active, updated_name: ctx.role.name });
    await core.audit(ctx, active ? 'assoc_enable' : 'assoc_disable', { target: a.name, refType: 'association', refId: a.id });
    return row;
  });

  core.rpc('fiscal.assoc.remove', { need: 'mcca.assoc', devices: PC_WEB }, async (ctx, p) => {
    const a = await store.get(T.assoc, vid(p.id, 'Association'));
    if (!a) core.fail('Association introuvable.');
    // Les déclarations gardent leur copie du nom (assoc_name) : rien ne dépend de la fiche après coup.
    await store.remove(T.assoc, a.id);
    await core.audit(ctx, 'assoc_delete', { target: a.name, refType: 'association', refId: a.id });
    return { ok: true };
  });
}
