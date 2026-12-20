// Séquestres (PC Orion OS uniquement) : gel des avoirs sur mandat `can_freeze`.
//   start   -> action `seizure.collect` (le jeu vide les poches de la cible) ; fonds enregistrés au retour.
//   balayage (FiveM) -> tant que le mandat est actif, l'argent entrant est repris ;
//                       à l'expiration / révocation : levée automatique (action `seizure.release`).
//   levée manuelle -> `seizure.release` avec la liste des fonds saisis.
// Cycle : collecting -> active -> releasing -> released (active = 0).
import { str, id as vid } from '../../lib/validate.js';
import { activeWarrants, pick, warrantState, targetType as vtype } from './shared.js';

const PC = ['pc'];
const FORCE_SWEEP_MS = 10 * 60000; // même sans solde visible : un prélèvement de contrôle (comptes FD) toutes les 10 min

export default function seizures(core, reg) {
  const { store } = core;

  const emit = async (s) => { if (s) await core.emit('seizure.changed', { seizure: s }); };

  async function pendingActions(seizureId, kind) {
    return Number(await store.scalar(
      "SELECT COUNT(*) FROM orion_fivem_actions WHERE deleted = 0 AND ref_type = 'seizure' AND ref_id = ? AND kind = ? AND status IN ('pending', 'running')",
      [seizureId, kind])) || 0;
  }

  async function fundsOf(seizureId) {
    const rows = await store.query(
      'SELECT source, ref, label, SUM(amount) AS amount FROM orion_seized_funds WHERE deleted = 0 AND seizure_id = ? GROUP BY source, ref, label', [seizureId]);
    return rows.map((r) => ({ source: r.source, ref: r.ref, label: r.label, amount: Number(r.amount) || 0 })).filter((f) => f.amount > 0);
  }

  async function enqueueCollect(s, tag) {
    return core.actions.enqueue('seizure.collect',
      { seizureId: s.id, targetType: s.target_type, targetId: s.target_id, label: s.target_label },
      { dedupe: `seizure:${s.id}:collect:${tag}`, refType: 'seizure', refId: s.id });
  }

  /** Demande la levée (motif, auteur). La restitution part dès qu'aucun prélèvement n'est en cours. */
  async function requestRelease(s, by, reason) {
    let cur = s;
    if (cur.status === 'collecting' || cur.status === 'active') {
      cur = await store.update('orion_seizures', s.id, { status: 'releasing', release_reason: reason, released_by: by }, { status: s.status });
      if (!cur) cur = await store.get('orion_seizures', s.id);
      await emit(cur);
    }
    if (cur && cur.status === 'releasing') await tryRelease(cur);
    return cur;
  }

  async function tryRelease(s) {
    if (await pendingActions(s.id, 'seizure.collect')) return false; // on attend le retour du prélèvement en cours
    if (await pendingActions(s.id, 'seizure.release')) return false;
    const failed = Number(await store.scalar(
      "SELECT COUNT(*) FROM orion_fivem_actions WHERE deleted = 0 AND ref_type = 'seizure' AND ref_id = ? AND kind = 'seizure.release' AND status = 'failed'", [s.id])) || 0;
    const done = Number(await store.scalar(
      "SELECT COUNT(*) FROM orion_fivem_actions WHERE deleted = 0 AND ref_type = 'seizure' AND ref_id = ? AND kind = 'seizure.release' AND status = 'done'", [s.id])) || 0;
    if (done) return false;
    await core.actions.enqueue('seizure.release',
      { seizureId: s.id, targetType: s.target_type, targetId: s.target_id, funds: await fundsOf(s.id) },
      { dedupe: `seizure:${s.id}:release:${failed}`, refType: 'seizure', refId: s.id });
    return true;
  }

  // ---- Retours du jeu ---------------------------------------------------------------------------
  core.actions.onDone('seizure.collect', async (a, result) => {
    const sid = a.ref_id || (a.payload && a.payload.seizureId);
    const s = await store.get('orion_seizures', sid);
    if (!s) return;
    let sum = 0;
    if (!(await store.findOne('orion_seized_funds', { action_id: a.id }))) {
      for (const f of (result && Array.isArray(result.funds) ? result.funds : [])) {
        const amount = Math.floor(Number(f && f.amount) || 0);
        if (amount <= 0) continue;
        await store.insert('orion_seized_funds', {
          seizure_id: s.id, source: String(f.source || 'bank').slice(0, 20), ref: String(f.ref ?? '').slice(0, 100), label: String(f.label || '').slice(0, 150), amount, action_id: a.id,
        });
        sum += amount;
      }
    }
    const total = Number(await store.scalar('SELECT COALESCE(SUM(amount), 0) FROM orion_seized_funds WHERE deleted = 0 AND seizure_id = ?', [s.id])) || 0;
    const patch = { total, last_sweep_at: core.now() };
    if (s.status === 'collecting') patch.status = 'active';
    let upd = await store.update('orion_seizures', s.id, patch);
    if (sum > 0) {
      await core.audit(core.SYSTEM, 'seizure_collect', { target: s.target_label, details: `${sum} $ placés sous séquestre (total ${total} $)`, refType: 'seizure', refId: s.id });
      if (s.status === 'collecting') await core.notify(s.agent_identifier, 'Séquestre posé', `${s.target_label} : ${sum} $ placés sous séquestre.`, { link: `app:mcca.seizures?id=${s.id}` });
    }
    if (upd && upd.status === 'released' && sum > 0) {
      // Prélèvement arrivé après la levée : restitution immédiate de ce reliquat.
      await core.actions.enqueue('seizure.release',
        { seizureId: s.id, targetType: s.target_type, targetId: s.target_id, funds: (result.funds || []).filter((f) => Number(f.amount) > 0) },
        { dedupe: `seizure:${s.id}:late:${a.id}`, refType: 'seizure_late', refId: s.id });
    } else if (upd && upd.status === 'releasing') await tryRelease(upd);
    upd = upd || s;
    if (sum > 0 || patch.status) await emit(upd);
  });

  core.actions.onFailed('seizure.collect', async (a, error) => {
    const s = await store.get('orion_seizures', a.ref_id);
    if (!s) return;
    if (s.status === 'collecting') {
      const upd = await store.update('orion_seizures', s.id, { status: 'active', last_sweep_at: core.now() }, { status: 'collecting' });
      await core.notify(s.agent_identifier, 'Séquestre : prélèvement en échec', `${s.target_label} : ${error || 'erreur en jeu'}. Nouvel essai au prochain balayage.`, { link: `app:mcca.seizures?id=${s.id}` });
      await emit(upd);
    } else if (s.status === 'releasing') await tryRelease(s);
  });

  core.actions.onDone('seizure.release', async (a, result) => {
    const s = await store.get('orion_seizures', a.ref_id);
    if (!s || a.ref_type !== 'seizure') return;
    const returned = Math.floor(Number(result && result.returned) || 0);
    const upd = await store.update('orion_seizures', s.id, { active: false, status: 'released', released_at: core.now(), returned });
    await core.audit(core.SYSTEM, 'seizure_release', { target: s.target_label, details: `${returned} $ restitués${s.release_reason ? ' — ' + s.release_reason : ''}`, refType: 'seizure', refId: s.id });
    await core.notify(s.agent_identifier, 'Séquestre levé', `${s.target_label} : ${returned} $ restitués.`, { link: `app:mcca.seizures?id=${s.id}` });
    await emit(upd);
  });

  core.actions.onFailed('seizure.release', async (a, error) => {
    const s = await store.get('orion_seizures', a.ref_id);
    if (!s || a.ref_type !== 'seizure') return;
    await core.notify(s.agent_identifier, 'Séquestre : levée en échec', `${s.target_label} : ${error || 'erreur en jeu'}. Nouvel essai au prochain balayage.`, { link: `app:mcca.seizures?id=${s.id}` });
  });

  // ---- Balayage périodique (FiveM) ----------------------------------------------------------------
  async function sweepSeizures() {
    const t = core.now();
    const list = await store.find('orion_seizures', { active: 1 }, { order: 'created_at ASC', limit: 500 });
    let jobs = null;
    for (const s of list) {
      const w = await store.get('orion_warrants', s.warrant_id);
      const valid = w && w.can_freeze && warrantState(w, t) === 'active';
      if (!valid && (s.status === 'active' || s.status === 'collecting')) {
        const why = !w ? 'Mandat introuvable' : w.revoked ? `Mandat ${w.number} révoqué` : `Mandat ${w.number} expiré`;
        await requestRelease(s, 'Système', why);
        continue;
      }
      if (s.status === 'releasing') { await tryRelease(s); continue; }
      if (s.status !== 'active' || await pendingActions(s.id, 'seizure.collect')) continue;
      // Reprise de l'argent entrant : seulement si un solde est visible, ou à intervalle régulier (comptes FD).
      let balance = 0;
      if (s.target_type === 'person') { const c = await core.game.getCharacter(s.target_id); balance = c ? Number(c.bank) || 0 : 0; }
      else { jobs = jobs || await core.jobs(true); const j = jobs.get(s.target_id); balance = j ? Number(j.society_balance) || 0 : 0; }
      if (balance > 0 || !s.last_sweep_at || t - Number(s.last_sweep_at) >= FORCE_SWEEP_MS) {
        await store.update('orion_seizures', s.id, { last_sweep_at: t });
        await enqueueCollect(s, `sweep:${t}`);
      }
    }
  }
  const sweepMs = Math.max(15, Number(core.cfg('SeizureSweep', 60)) || 60) * 1000;
  core.every('seizure-sweep', sweepMs, sweepSeizures, 'fivem');

  // Révocation : levée immédiate côté FiveM (côté VPS, le balayage FiveM s'en charge dans la minute).
  core.on('warrant.revoked', async ({ warrant } = {}) => {
    if (!warrant || core.origin !== 'fivem') return;
    for (const s of await store.find('orion_seizures', { warrant_id: warrant.id, active: 1 })) await requestRelease(s, warrant.revoked_name || 'Système', `Mandat ${warrant.number} révoqué`);
  });

  // ---- RPC (poste Orion OS uniquement) -----------------------------------------------------------
  core.rpc('seizures.list', { need: 'mcca.freeze', devices: PC }, async (ctx, p) => {
    const filter = str(p.filter, 10) || 'active';
    const where = filter === 'active' ? { active: 1 } : filter === 'released' ? { active: 0 } : {};
    return store.find('orion_seizures', where, { order: 'created_at DESC', limit: 300 });
  });

  core.rpc('seizures.get', { need: 'mcca.freeze', devices: PC }, async (ctx, p) => {
    const s = await store.get('orion_seizures', vid(p.id));
    if (!s) core.fail('Séquestre introuvable.');
    const w = await store.get('orion_warrants', s.warrant_id);
    const actions = await store.query(
      "SELECT id, kind, status, error, created_at, done_at FROM orion_fivem_actions WHERE deleted = 0 AND ref_type IN ('seizure', 'seizure_late') AND ref_id = ? ORDER BY created_at DESC LIMIT 30", [s.id]);
    return {
      seizure: s, warrant: w ? { ...w, state: warrantState(w, core.now()) } : null,
      funds: await store.find('orion_seized_funds', { seizure_id: s.id }, { order: 'created_at ASC' }),
      actions: actions.map((x) => ({ ...x, created_at: Number(x.created_at), done_at: x.done_at ? Number(x.done_at) : null })),
    };
  });

  /** Mandats de gel actifs sans séquestre en cours (choix de la cible). */
  core.rpc('seizures.candidates', { need: 'mcca.freeze', devices: PC }, async () => {
    const t = core.now();
    const rows = store.decodeAll('orion_warrants', await store.query(
      'SELECT * FROM orion_warrants WHERE deleted = 0 AND revoked = 0 AND can_freeze = 1 AND expires_at > ? ORDER BY expires_at ASC', [t]));
    const busy = new Set((await store.find('orion_seizures', { active: 1 })).map((s) => `${s.target_type}:${s.target_id}`));
    return rows.filter((w) => !busy.has(`${w.target_type}:${w.target_id}`)).map((w) => ({ ...w, state: 'active' }));
  });

  core.rpc('seizures.start', { need: 'mcca.freeze', devices: PC }, async (ctx, p) => {
    let type, targetId;
    if (p.warrantId) {
      const w = await store.get('orion_warrants', vid(p.warrantId));
      if (!w) core.fail('Mandat introuvable.');
      type = w.target_type; targetId = w.target_id;
    } else { type = vtype(p.targetType); targetId = str(p.targetId, 100, { required: true, label: 'Cible' }); }
    const label = await reg.targetLabel(type, targetId);
    if (!label) core.fail('Cible introuvable.');
    const w = pick(await activeWarrants(core, type, targetId), 'freeze');
    if (!w) {
      await core.audit(ctx, 'denied', { target: label, details: 'Séquestre sans mandat de gel valide' });
      core.fail('Aucun mandat de gel valide pour cette cible.');
    }
    return core.withLock(`seizure:${type}:${targetId}`, async () => {
      if (await store.findOne('orion_seizures', { target_type: type, target_id: targetId, active: 1 })) core.fail('Un séquestre est déjà en cours sur cette cible.');
      const s = await store.insert('orion_seizures', {
        target_type: type, target_id: targetId, target_label: label, warrant_id: w.id, active: true, total: 0, status: 'collecting',
        agent_identifier: ctx.identifier, agent_name: ctx.role.name, last_sweep_at: core.now(),
      });
      await enqueueCollect(s, 'initial');
      await core.audit(ctx, 'seizure_start', { target: label, details: `Gel des avoirs sur mandat ${w.number}`, refType: 'seizure', refId: s.id });
      await emit(s);
      return s;
    });
  });

  core.rpc('seizures.release', { need: 'mcca.freeze', devices: PC }, async (ctx, p) => {
    const s = await store.get('orion_seizures', vid(p.id));
    if (!s || !s.active) core.fail('Séquestre introuvable ou déjà levé.');
    const reason = str(p.reason, 500);
    if (reason.length < 5) core.fail('Motif de la levée obligatoire.');
    if (s.status === 'releasing') core.fail('Levée déjà en cours.');
    const upd = await requestRelease(s, ctx.role.name, reason);
    await core.audit(ctx, 'seizure_release_request', { target: s.target_label, details: reason, refType: 'seizure', refId: s.id });
    return upd;
  });

  return { sweepSeizures, requestRelease, tryRelease };
}
