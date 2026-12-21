// File d'actions « en jeu » (argent, notifications, annonces lb-phone, séquestres).
// - Créée n'importe où (site web, PC, tablette) via core.actions.enqueue().
// - Exécutée UNIQUEMENT par FiveM (game.executeAction), qui revérifie montants et cibles côté Lua.
// - Idempotente : clé `dedupe` unique ; statut pending -> running -> done | failed ; ré-essais limités.
// Contrat des actions : voir ARCHITECTURE.md § « Actions en jeu ».

const MAX_ATTEMPTS = 5;

export function createActions(core) {
  const { store } = core;
  const doneHandlers = new Map();
  const inflight = new Set();

  const api = {
    /**
     * @param {string} kind     'money.debit' | 'money.credit' | 'money.transfer' | 'seizure.collect' | 'seizure.release' | 'notify' | 'phone.broadcast'
     * @param {object} payload  données de l'action (voir contrat)
     * @param {object} opts     { dedupe, refType, refId }
     */
    async enqueue(kind, payload, { dedupe = null, refType = null, refId = null } = {}) {
      if (dedupe) {
        const ex = await store.findOne('orion_fivem_actions', { dedupe }, { withDeleted: true });
        if (ex) return ex;
      }
      const row = await store.insert('orion_fivem_actions', { kind, payload, dedupe, status: 'pending', ref_type: refType, ref_id: refId });
      // Exécution immédiate (sans attendre le prochain passage de 5 s). Actions.immediate = false : désactivée (tests).
      if (core.game.canExecute && core.cfg('Actions.immediate', true) !== false) setTimeout(() => api.run().catch(() => {}), 0);
      return row;
    },

    /** Réagir quand une action d'un type est terminée (côté FiveM) : fn(action, result). */
    onDone(kind, fn) { doneHandlers.set(kind, [...(doneHandlers.get(kind) || []), fn]); },
    onFailed(kind, fn) { doneHandlers.set('!' + kind, [...(doneHandlers.get('!' + kind) || []), fn]); },

    /** Lance un passage ; les passages en cours sont suivis pour idle(). */
    run() {
      const p = runOnce().finally(() => inflight.delete(p));
      inflight.add(p);
      return p;
    },

    /** Attend la fin de tous les passages en cours (tests, arrêt propre). */
    async idle() { while (inflight.size) await Promise.allSettled([...inflight]); },
  };

  async function runOnce() {
      if (!core.game.canExecute) return;
      const rows = await store.find('orion_fivem_actions', { status: 'pending' }, { order: 'created_at ASC', limit: 50 });
      for (const a of rows) {
        // Passage atomique pending -> running : une action ne s'exécute qu'une fois.
        const claimed = await store.update('orion_fivem_actions', a.id, { status: 'running', attempts: (a.attempts || 0) + 1 }, { status: 'pending' });
        if (!claimed) continue;
        let res;
        try { res = await core.game.executeAction({ id: a.id, kind: a.kind, payload: a.payload }); }
        catch (e) { res = { ok: false, error: String(e && e.message || e), retry: true }; }
        if (res && res.ok) {
          await store.update('orion_fivem_actions', a.id, { status: 'done', result: res.result ?? null, error: null, done_at: core.now() });
          for (const fn of doneHandlers.get(a.kind) || []) {
            try { await fn(a, res.result ?? null); } catch (e) { core.log.error(`[orion] action ${a.kind} terminée, suite : ${e && e.stack || e}`); }
          }
        } else {
          const retry = res && res.retry && claimed.attempts < MAX_ATTEMPTS;
          await store.update('orion_fivem_actions', a.id, { status: retry ? 'pending' : 'failed', error: String(res && res.error || 'échec').slice(0, 500) });
          if (!retry) for (const fn of doneHandlers.get('!' + a.kind) || []) {
            try { await fn(a, res && res.error); } catch (e) { core.log.error(`[orion] action ${a.kind} échouée, suite : ${e && e.stack || e}`); }
          }
        }
      }
  }

  core.every('actions', 5000, () => api.run(), 'fivem');
  // Après un crash : une action restée « running » plus de 2 min redevient « pending ».
  core.every('actions-recover', 60000, async () => {
    const stale = await store.query("SELECT id FROM orion_fivem_actions WHERE status = 'running' AND updated_at < ? AND deleted = 0", [core.now() - 120000]);
    for (const r of stale) await store.update('orion_fivem_actions', r.id, { status: 'pending' }, { status: 'running' });
  }, 'fivem');
  return api;
}
