// Annonces lb-phone aux entreprises (M.C.C.A, droit `comms`) : annuaire des numéros (téléphone de l'entreprise et du
// patron, saisis par le M.C.C.A — jamais devinés : les numéros détectés ne sont que des suggestions), envoi groupé via
// l'action en jeu `phone.broadcast`, historique.
import { str, arr } from '../../lib/validate.js';
import { PC_WEB, cleanPhone, jobName, bossesOf, fullName, sectorLabel, registryCfg } from './shared.js';

export default function comms(core, reg) {
  const { store } = core;
  const cfg = () => ({
    from: String(core.cfg('Comms.from', '999-9999')),
    label: String(core.cfg('Comms.label', 'Pôle finance')),
    disclaimer: String(core.cfg('Comms.disclaimer', "Message envoyé automatiquement, merci de ne pas répondre et de contacter le gouvernement si vous n'êtes pas un patron d'entreprise.")),
    maxLength: Math.min(1000, Math.max(100, Number(core.cfg('Comms.maxLength', 1000)) || 1000)),
  });

  core.rpc('comms.directory', { need: 'mcca.comms', devices: PC_WEB }, async () => {
    const rows = await store.find('orion_companies', { status: ['active', 'suspended'] }, { order: 'label' });
    const out = [];
    for (const c of rows) {
      const bosses = await bossesOf(core, c.job);
      out.push({
        job: c.job, label: c.label, status: c.status, statut: c.statut, sector: c.sector, sectorLabel: sectorLabel(core, c.sector),
        phone: c.phone || '', boss_phone: c.boss_phone || '',
        suggestions: bosses.filter((b) => b.phone).map((b) => ({ name: fullName(b), grade: b.grade_label || '', phone: String(b.phone).replace(/[\s.\-()/]/g, '') })),
      });
    }
    return { companies: out, sender: { from: cfg().from, label: cfg().label }, sectors: registryCfg(core).sectors };
  });

  core.rpc('comms.setPhones', { need: 'mcca.comms', devices: PC_WEB }, async (ctx, p) => {
    const c = await reg.getCompany(jobName(p.job));
    if (!c) core.fail('Entreprise introuvable.');
    const phone = cleanPhone(p.phone, "Téléphone de l'entreprise");
    let boss = cleanPhone(p.boss_phone, 'Téléphone du patron');
    if (boss && boss === phone) boss = '';
    const upd = await store.update('orion_companies', c.id, { phone, boss_phone: boss });
    await core.audit(ctx, 'phone_set', { target: c.label, details: `Entreprise : ${phone || '—'} · patron : ${boss || '—'}`, refType: 'company', refId: c.id });
    await core.emit('company.updated', { company: upd });
    return upd;
  });

  core.rpc('comms.history', { need: 'mcca.comms', devices: PC_WEB }, async () =>
    store.find('orion_announcements', {}, { order: 'created_at DESC', limit: 100 }));

  core.rpc('comms.send', { need: 'mcca.comms', devices: PC_WEB }, async (ctx, p) => {
    const c = cfg();
    const text = str(p.message, 1000, { multiline: true });
    if (text.length < 5) core.fail('Message trop court (5 caractères minimum).');
    const scope = ['all', 'sector', 'select'].includes(p.scope) ? p.scope : 'all';
    const sectors = arr(p.sectors, 50, 'Secteurs').map((s) => str(s, 40));
    const jobs = arr(p.jobs, 500, 'Entreprises').map((j) => str(j, 60));
    let rows = await store.find('orion_companies', { status: ['active', 'suspended'] }, { order: 'label' });
    if (scope === 'sector') { if (!sectors.length) core.fail('Choisissez au moins un secteur.'); rows = rows.filter((r) => sectors.includes(r.sector)); }
    if (scope === 'select') { if (!jobs.length) core.fail('Choisissez au moins une entreprise.'); rows = rows.filter((r) => jobs.includes(r.job)); }
    const numbers = new Set();
    let companies = 0;
    for (const r of rows) {
      const n = [r.phone, r.boss_phone].filter(Boolean);
      if (n.length) companies++;
      n.forEach((x) => numbers.add(x));
    }
    if (!numbers.size) core.fail("Aucun numéro enregistré pour ces entreprises : renseignez-les dans l'annuaire.");
    const suffix = c.disclaimer ? `\n\n${c.disclaimer}` : '';
    const message = text.slice(0, Math.max(5, c.maxLength - suffix.length)) + suffix;
    const target = scope === 'all' ? 'Toutes les entreprises' : scope === 'sector' ? `Secteurs : ${sectors.map((s) => sectorLabel(core, s)).join(', ')}` : `${rows.length} entreprise(s) sélectionnée(s)`;
    const ann = await store.insert('orion_announcements', {
      message, target: target.slice(0, 200), jobs: rows.map((r) => r.job), companies, numbers: numbers.size, status: 'pending',
      sent_by: ctx.identifier, sent_name: ctx.role.name,
    });
    const action = await core.actions.enqueue('phone.broadcast', { numbers: [...numbers], message, from: c.label || c.from },
      { dedupe: `announce:${ann.id}`, refType: 'announcement', refId: ann.id });
    const upd = await store.update('orion_announcements', ann.id, { action_id: action.id });
    await core.audit(ctx, 'announcement', { target, details: `${companies} entreprise(s), ${numbers.size} numéro(s) : ${text.slice(0, 300)}`, refType: 'announcement', refId: ann.id });
    return upd || ann;
  });

  core.actions.onDone('phone.broadcast', async (a, result) => {
    if (a.ref_type !== 'announcement') return;
    await store.update('orion_announcements', a.ref_id, { status: 'done', sent: Math.floor(Number(result && result.sent) || 0) });
  });
  core.actions.onFailed('phone.broadcast', async (a) => {
    if (a.ref_type !== 'announcement') return;
    await store.update('orion_announcements', a.ref_id, { status: 'failed' });
  });
}
