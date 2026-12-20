// Fiches particuliers (M.C.C.A) : identité toujours visible (« show »), solde et mouvements uniquement sous mandat
// actif (Config.Fields), véhicules jamais exposés par Orion. Chaque recherche et consultation est journalisée.
import { str } from '../../lib/validate.js';
import { PC_WEB, fieldAllowed, fieldLocked, activeWarrants, pick, decorateWarrant, fullName, gradeLabelOf } from './shared.js';

export default function people(core) {
  const { store } = core;

  core.rpc('registry.people', { need: 'mcca.view', devices: PC_WEB }, async (ctx, p) => {
    const q = str(p.q, 60);
    if (q.length < 2) return [];
    const jobs = await core.jobs();
    const rows = await core.game.searchCharacters(q, 30);
    await core.audit(ctx, 'search_person', { target: q, details: `${rows.length} résultat(s)` });
    return rows.slice(0, 30).map((c) => ({
      identifier: c.identifier, name: fullName(c), dob: c.dob || '', job: c.job, jobLabel: (jobs.get(c.job) || {}).label || c.job,
    }));
  });

  core.rpc('registry.person', { need: 'mcca.view', devices: PC_WEB }, async (ctx, p) => {
    const identifier = str(p.identifier, 100, { required: true, label: 'Personne' });
    const c = await core.game.getCharacter(identifier);
    if (!c) core.fail('Personne introuvable.');
    const t = core.now();
    const jobs = await core.jobs();
    const ws = await activeWarrants(core, 'person', identifier);
    const tx = pick(ws, 'transactions'), fr = pick(ws, 'freeze');
    const name = fullName(c);
    const res = {
      identifier, name, locks: {},
      warrant: tx || fr ? { transactions: !!tx, freeze: !!fr } : null,
      canFreeze: core.has(ctx.role, 'mcca.freeze'),
    };
    if (fieldAllowed(core, 'person', 'identity', tx, fr)) {
      res.identity = {
        firstname: c.firstname || '', lastname: c.lastname || '', dob: c.dob || '', sex: c.sex || '', phone: c.phone || '',
        job: c.job || '', jobLabel: (jobs.get(c.job) || {}).label || c.job || '', grade: gradeLabelOf(jobs, c.job, c.grade, c.grade_label),
      };
    } else res.locks.identity = fieldLocked(core, 'person', 'identity', tx, fr);
    // Solde bancaire (le liquide n'est jamais exposé)
    if (fieldAllowed(core, 'person', 'balance', tx, fr)) res.bank = Number(c.bank) || 0;
    else res.locks.balance = fieldLocked(core, 'person', 'balance', tx, fr);
    // Véhicules : aucune donnée dans Orion (fouille / enquête en RP). Seul le verrou est signalé.
    res.locks.vehicles = fieldLocked(core, 'person', 'vehicles', tx, fr);
    let txCount = null;
    if (fieldAllowed(core, 'person', 'transactions', tx, fr)) {
      const rows = await core.game.bankTx('person', identifier, t - 30 * core.DAY);
      res.transactions = rows.sort((a, b) => b.at - a.at).slice(0, 300);
      txCount = rows.length;
    } else res.locks.transactions = fieldLocked(core, 'person', 'transactions', tx, fr);

    res.warrants = (await store.find('orion_warrants', { target_type: 'person', target_id: identifier }, { order: 'created_at DESC', limit: 30 })).map((w) => decorateWarrant(w, t));
    const s = await store.findOne('orion_seizures', { target_type: 'person', target_id: identifier, active: 1 });
    res.seizure = s ? { ...s, funds: await store.find('orion_seized_funds', { seizure_id: s.id }, { order: 'created_at ASC' }) } : null;

    const w = tx || fr;
    await core.audit(ctx, txCount !== null ? 'view_person_accounts' : 'view_person', {
      target: `${name} — ${identifier}`,
      details: txCount !== null ? `${txCount} mouvement(s) consulté(s) sous mandat` : (res.bank !== undefined ? (w ? 'Solde consulté sous mandat' : 'Identité et solde consultés') : 'Sans mandat : identité uniquement'),
      refType: w ? 'warrant' : null, refId: w ? w.id : null,
    });
    return res;
  });
}
