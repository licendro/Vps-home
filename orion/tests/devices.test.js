import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCore } from './helpers.js';

const sys = (t) => async (method, params = {}) => {
  const r = await t.core.call({ ...t.core.SYSTEM }, method, params);
  if (r.error) { const e = new Error(r.error); e.code = r.code; throw e; }
  return r.data;
};
const atPost = (t, identifier, postId, device = 'pc') => async (method, params = {}) => {
  const r = await t.core.call({ identifier, device, postId }, method, params);
  if (r.error) { const e = new Error(r.error); e.code = r.code; throw e; }
  return r.data;
};

test('devices : postes Orion OS (limite 2, permissions, appel système uniquement)', async () => {
  const t = await makeCore();
  try {
    const call = sys(t);
    // Jamais appelable par un client (tablette / PC / site)
    await assert.rejects(t.as('char:agent', 'pc')('devices.pc.place', { actor: 'char:agent', x: 1, y: 2, z: 3 }), /appareil/);
    await assert.rejects(t.as('char:agent', 'tablet')('devices.pc.place', { actor: 'char:agent', x: 1, y: 2, z: 3 }), /poste Orion OS|appareil/);

    // Acteur non M.C.C.A refusé
    await assert.rejects(call('devices.pc.place', { actor: 'char:citizen', x: 1, y: 2, z: 3 }), /Accès refusé/);
    await assert.rejects(call('devices.pc.place', { actor: 'char:agent', x: 'abc', y: 2, z: 3 }), /Position invalide/);

    const a = await call('devices.pc.place', { actor: 'char:agent', label: 'Bureau 1', x: 100.5, y: 200, z: 30, rz: 450 });
    assert.equal(a.slot, 1);
    assert.equal(a.rz, 90);
    const b = await call('devices.pc.place', { actor: 'char:gov', x: 110, y: 200, z: 30 });
    assert.equal(b.slot, 2);
    assert.equal(b.label, 'Poste Orion OS');
    await assert.rejects(call('devices.pc.place', { actor: 'char:resp', x: 120, y: 200, z: 30 }), /maximal/);

    const list = await t.as('char:agent', 'web')('devices.pc.list');
    assert.equal(list.length, 2);
    await assert.rejects(t.as('char:citizen', 'tablet')('devices.pc.list'), /Accès refusé/);

    // Retrait : poseur, responsable (mcca.manage) ou admin
    await assert.rejects(call('devices.pc.remove', { actor: 'char:agent', id: b.id }), /poseur/);
    await call('devices.pc.remove', { actor: 'char:resp', id: b.id });
    const c = await call('devices.pc.place', { actor: 'char:agent', x: 130, y: 200, z: 30 });
    assert.equal(c.slot, 2, 'emplacement libéré réutilisé');
    await call('devices.pc.remove', { actor: 'char:agent', id: a.id });
    const st = await call('devices.state');
    assert.equal(st.posts.length, 1);
    assert.equal(st.max, 2);

    const logs = await t.as('char:resp', 'pc')('audit.list', { action: 'pc_place' });
    assert.equal(logs.length, 3);
  } finally { await t.close(); }
});

test('devices : écran visiteur et projection (liste blanche, PC seulement, données du resolver uniquement)', async () => {
  const t = await makeCore();
  try {
    const call = sys(t);
    let lastCtx = null;
    t.core.mirror.register('tax_summary', async (refId, ctx) => { lastCtx = ctx; return refId === 'T1' ? { company: 'Burger Shot', tax: 1200 } : null; });
    t.core.mirror.register('investigation', async () => ({ secret: 'enquête' })); // hors liste blanche
    const post = await call('devices.pc.place', { actor: 'char:agent', x: 0, y: 0, z: 0 });
    const agent = atPost(t, 'char:agent', post.id);

    let s = await agent('devices.screen.state');
    assert.equal(s.screen, null);
    assert.ok(s.kinds.some((k) => k.kind === 'tax_summary'));
    assert.ok(!s.kinds.some((k) => k.kind === 'investigation'));
    await assert.rejects(agent('devices.mirror.project', { kind: 'tax_summary', refId: 'T1' }), /Aucun écran/);

    await assert.rejects(call('devices.screen.place', { actor: 'char:agent', postId: post.id, x: 50, y: 0, z: 0 }), /moins de/);
    await call('devices.screen.place', { actor: 'char:agent', postId: post.id, x: 2, y: 1, z: 0 });
    s = await agent('devices.screen.state');
    assert.equal(s.screen.hidden, true);

    // Refus : kind hors liste blanche, tablette / site, citoyen, contenu introuvable
    await assert.rejects(agent('devices.mirror.project', { kind: 'investigation', refId: 'X' }), /Contenu invalide/);
    await assert.rejects(atPost(t, 'char:agent', post.id, 'tablet')('devices.mirror.project', { kind: 'tax_summary', refId: 'T1' }), /poste Orion OS/);
    await assert.rejects(atPost(t, 'char:agent', post.id, 'web')('devices.mirror.project', { kind: 'tax_summary', refId: 'T1' }), /appareil/);
    await assert.rejects(atPost(t, 'char:citizen', post.id)('devices.mirror.project', { kind: 'tax_summary', refId: 'T1' }), /Accès refusé/);
    await assert.rejects(agent('devices.mirror.project', { kind: 'tax_summary', refId: 'T2' }), /introuvable/);
    t.core.mirror.resolvers.delete('document');
    await assert.rejects(agent('devices.mirror.project', { kind: 'document', refId: 'T1' }), /pas projetable/);

    const r = await agent('devices.mirror.project', { kind: 'tax_summary', refId: 'T1', data: { injected: true } });
    assert.deepEqual(r.data, { company: 'Burger Shot', tax: 1200 });
    assert.equal(lastCtx.identifier, 'char:agent');
    const row = await t.core.store.findOne('orion_pc_secondary_screens', { pc_id: post.id });
    assert.deepEqual(row.content, { company: 'Burger Shot', tax: 1200 }, 'stocké = sortie du resolver');
    assert.equal(row.hidden, false);

    let st = await call('devices.state');
    assert.equal(st.screens[0].content.kind, 'tax_summary');

    // Écran noir en un clic : le contenu ne sort plus vers le jeu
    await agent('devices.screen.hide', { hidden: true });
    st = await call('devices.state');
    assert.equal(st.screens[0].hidden, true);
    assert.equal(st.screens[0].content, null);
    await agent('devices.screen.hide', { hidden: false });
    await agent('devices.mirror.clear');
    st = await call('devices.state');
    assert.equal(st.screens[0].content, null);

    // Un poste sans session (postId absent) est refusé
    await assert.rejects(atPost(t, 'char:agent', null)('devices.screen.state'), /Session de poste/);

    // Retirer le poste retire son écran
    await call('devices.pc.remove', { actor: 'char:agent', id: post.id });
    assert.equal((await call('devices.state')).screens.length, 0);
  } finally { await t.close(); }
});
