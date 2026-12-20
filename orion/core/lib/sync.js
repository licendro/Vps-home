// Réplication bidirectionnelle FiveM <-> VPS, toujours initiée par FiveM (rien à ouvrir côté hébergeur).
//
//   FiveM : toutes les N s -> POST /api/orion/fivem/sync { cursor: dernierSeqVPSReçu, changes: [ses changements] }
//   VPS   : applique (le plus récent gagne), répond { changes: [changements VPS depuis cursor], cursor }
//
// Mode autonome : si le pont est désactivé ou injoignable, rien ne bloque ; les changements s'accumulent
// dans orion_changes et partent au retour du VPS.

const BATCH = 500;

export function createSync(core) {
  const { store } = core;
  const state = { online: false, lastOk: 0, lastError: '', enabled: false };

  return {
    state,

    /** Côté FiveM : un cycle de synchro. transport(body) => Promise<réponse JSON> (signée HMAC par l'hôte). */
    async push(transport) {
      state.enabled = true;
      let sentSeq = Number(await store.kvGet('sync.sent')) || 0;
      let recvCursor = Number(await store.kvGet('sync.recv')) || 0;
      for (let round = 0; round < 20; round++) {
        const changes = await store.changesSince(sentSeq, 'vps', BATCH);
        let res;
        try {
          res = await transport({ cursor: recvCursor, changes: changes.map(({ tbl, pk, data }) => ({ tbl, pk, data })) });
        } catch (e) {
          state.online = false; state.lastError = String(e && e.message || e);
          return false;
        }
        if (!res || res.error) { state.online = false; state.lastError = res ? res.error : 'réponse vide'; return false; }
        if (changes.length) { sentSeq = changes[changes.length - 1].seq; await store.kvSet('sync.sent', sentSeq); }
        for (const c of res.changes || []) await store.applyRemote(c, 'vps');
        if (res.cursor !== undefined) { recvCursor = Number(res.cursor) || recvCursor; await store.kvSet('sync.recv', recvCursor); }
        state.online = true; state.lastOk = core.now(); state.lastError = '';
        if (changes.length < BATCH && !res.more) break;
      }
      await core.emit('synced', {});
      return true;
    },

    /** Côté VPS : traite un lot reçu de FiveM. */
    async handle(body) {
      const incoming = Array.isArray(body && body.changes) ? body.changes.slice(0, BATCH) : [];
      for (const c of incoming) await store.applyRemote(c, 'fivem');
      const out = await store.changesSince(Number(body && body.cursor) || 0, 'fivem', BATCH);
      state.online = true; state.lastOk = core.now();
      if (incoming.length) await core.emit('synced', {});
      return {
        changes: out.map(({ tbl, pk, data }) => ({ tbl, pk, data })),
        cursor: out.length ? out[out.length - 1].seq : Number(body && body.cursor) || 0,
        more: out.length === BATCH,
      };
    },

    /** Purge du journal déjà synchronisé (garde 14 jours). */
    async prune() {
      await store.db.execute('DELETE FROM orion_changes WHERE at < ?', [core.now() - 14 * 86400000]);
    },
  };
}
