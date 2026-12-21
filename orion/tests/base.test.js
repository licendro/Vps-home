import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCore, freshDb } from './helpers.js';
import { createCore } from '../core/index.js';

test('socle : session, rôles, appareils, compte web', async () => {
  const t = await makeCore();
  try {
    const s = await t.as('char:citizen', 'tablet')('session.open');
    assert.equal(s.role.name, 'Jean Citoyen');
    assert.equal(s.account.handle, 'jean.citoyen');
    assert.equal(s.role.boss, null);

    const boss = await t.as('char:boss', 'tablet')('session.open');
    assert.equal(boss.role.boss.job, 'burger');
    const co = await t.as('char:coboss', 'tablet')('session.open');
    assert.ok(co.role.boss, 'co-patron = 2e grade le plus haut');
    const emp = await t.as('char:employee', 'tablet')('session.open');
    assert.equal(emp.role.boss, null);

    const agent = await t.as('char:agent', 'pc')('session.open');
    assert.ok(agent.role.mcca);
    assert.equal(agent.role.service.id, 'mcca');
    const secr = await t.as('char:secr', 'tablet')('session.open');
    assert.equal(secr.role.mcca, false);
    assert.equal(secr.role.service.id, 'secretariat');
    const gov = await t.as('char:gov', 'pc')('session.open');
    assert.ok(gov.role.governor);

    // Journal : réservé mcca.logs, PC / web seulement
    await assert.rejects(t.as('char:agent', 'pc')('audit.list'), /Accès refusé/);
    await assert.rejects(t.as('char:resp', 'tablet')('audit.list'), /poste Orion OS/);
    const logs = await t.as('char:resp', 'pc')('audit.list');
    assert.ok(logs.some((l) => l.action === 'account_create'));

    // Accès web
    await assert.rejects(t.as('char:citizen', 'tablet')('account.setWebPassword', { password: 'court' }), /8 à 100/);
    const r = await t.as('char:citizen', 'tablet')('account.setWebPassword', { password: 'motdepasse-solide' });
    assert.equal(r.handle, 'jean.citoyen');
    assert.ok(await t.core.webLogin('jean.citoyen', 'motdepasse-solide'));
    assert.equal(await t.core.webLogin('jean.citoyen', 'faux'), null);
    await assert.rejects(t.as('char:citizen', 'web')('account.setWebPassword', { password: 'motdepasse-solide' }), /appareil/);

    // Numérotation : impairs côté FiveM
    assert.equal(await t.core.store.nextNumber('DOS', 2026), 'DOS-2026-0001');
    assert.equal(await t.core.store.nextNumber('DOS', 2026), 'DOS-2026-0003');
  } finally { await t.close(); }
});

test('réplication FiveM <-> VPS (le plus récent gagne, pas d\'écho)', async () => {
  const f = await makeCore({ origin: 'fivem' });
  const vdb = await freshDb();
  const vps = createCore({ db: vdb, origin: 'vps', config: {}, log: { info() {}, warn() {}, error() {} } });
  await vps.init();
  try {
    await f.as('char:citizen', 'tablet')('session.open');
    await f.core.store.upsertBy('orion_game_characters', { identifier: 'char:citizen' }, { firstname: 'Jean', lastname: 'Citoyen', job: 'unemployed' });
    await f.core.store.upsertBy('orion_game_jobs', { name: 'unemployed' }, { label: 'Sans emploi', grades: [{ grade: 0, name: 'unemployed', label: 'Sans emploi' }] });
    const transport = (body) => vps.sync.handle(JSON.parse(JSON.stringify(body)));
    assert.ok(await f.core.sync.push(transport));
    // Le VPS a la config, le compte et le personnage
    await vps.reloadConfig();
    assert.equal(vps.config.Gov.job, 'gouvernement');
    const acc = await vps.store.findOne('orion_accounts', { identifier: 'char:citizen' });
    assert.equal(acc.handle, 'jean.citoyen');
    // Le VPS sait calculer le rôle depuis l'instantané (FiveM éteint)
    const s = await vps.call({ identifier: 'char:citizen', device: 'web' }, 'session.open', {});
    assert.equal(s.data.role.name, 'Jean Citoyen');
    // Modification côté VPS -> redescend vers FiveM
    await vps.store.update('orion_accounts', acc.id, { prefs: { theme: 'clair' } });
    assert.ok(await f.core.sync.push(transport));
    const back = await f.core.store.get('orion_accounts', acc.id);
    assert.deepEqual(back.prefs, { theme: 'clair' });
    // Pas d'écho : un 2e cycle n'envoie rien de neuf
    const before = Number(await vps.store.scalar('SELECT COUNT(*) FROM orion_changes'));
    assert.ok(await f.core.sync.push(transport));
    const after = Number(await vps.store.scalar('SELECT COUNT(*) FROM orion_changes'));
    assert.equal(after, before);
  } finally { await f.close(); await vdb.drop(); }
});

test('file d\'actions : idempotente, exécutée une fois', async () => {
  const t = await makeCore();
  try {
    const a1 = await t.core.actions.enqueue('money.credit', { targetType: 'business', targetId: 'garage', amount: 100, reason: 'test' }, { dedupe: 'x1' });
    const a2 = await t.core.actions.enqueue('money.credit', { targetType: 'business', targetId: 'garage', amount: 100, reason: 'test' }, { dedupe: 'x1' });
    assert.equal(a1.id, a2.id);
    let done = 0;
    t.core.actions.onDone('money.credit', () => { done++; });
    await t.flush();
    assert.equal(done, 1);
    assert.equal(t.game.money.get('business:garage'), 200100);
    const row = await t.core.store.get('orion_fivem_actions', a1.id);
    assert.equal(row.status, 'done');
  } finally { await t.close(); }
});

test('recherche globale du poste (entreprises, personnes) ; calculatrice sûre', async () => {
  const t = await makeCore();
  try {
    await assert.rejects(t.as('char:citizen', 'web')('search.global', { q: 'bur' }), /Accès refusé/);
    await assert.rejects(t.as('char:agent', 'tablet')('search.global', { q: 'bur' }));
    const r = await t.as('char:agent', 'pc')('search.global', { q: 'Jean' });
    assert.ok(r.some((x) => x.kind === 'person'), 'personne trouvée');
    assert.deepEqual(await t.as('char:agent', 'pc')('search.global', { q: 'x' }), []);
  } finally { await t.close(); }
  const { evalExpr } = await import('../web/src/apps/system/index.js').catch(() => ({}));
  if (evalExpr) {
    assert.equal(evalExpr('2+3*4'), 14);
    assert.equal(evalExpr('200*15%'), 30);
    assert.equal(evalExpr('alert(1)'), null);
  }
});
