// Données du jeu vues depuis les instantanés (orion_game_*).
// - Côté VPS : c'est le seul adaptateur « jeu » disponible (FiveM peut être éteint).
// - Côté FiveM : l'adaptateur réel (adapters/fivem/game.js) lit en direct via Lua et ALIMENTE ces tables
//   (voir startSnapshots ci-dessous), pour que le VPS ait les mêmes chiffres.
import { fold } from './util.js';

/**
 * Interface « game » commune (implémentée par l'adaptateur FiveM et par celui-ci) :
 *   canExecute                         bool : peut exécuter les actions en jeu (FiveM seulement)
 *   getCharacter(identifier)           { identifier, firstname, lastname, dob, sex, phone, job, grade, grade_name, grade_label, group_name, bank, cash, online }
 *   searchCharacters(text, limit)      [personnage]
 *   listJobs()                         [{ name, label, grades:[{grade,name,label}], society_balance, employees }]
 *   listEmployees(job)                 [personnage]
 *   bankTx(ownerType, ownerId, since)  [{ at, amount, label, kind, counterparty }]   ownerType 'person' | 'business'
 *   executeAction(action)              FiveM seulement
 *   isOnline(identifier)               bool
 */
export function snapshotGame(store) {
  const char = (r) => r && ({ ...r, grade: Number(r.grade) || 0, bank: Number(r.bank) || 0, cash: Number(r.cash) || 0, online: false });
  return {
    canExecute: false,
    async getCharacter(identifier) {
      return char(await store.findOne('orion_game_characters', { identifier }));
    },
    async searchCharacters(text, limit = 25) {
      const t = `%${String(text || '').replace(/[%_]/g, '')}%`;
      const rows = await store.query(
        `SELECT * FROM orion_game_characters WHERE deleted = 0 AND (CONCAT(firstname, ' ', lastname) LIKE ? OR identifier LIKE ? OR phone LIKE ?) ORDER BY lastname LIMIT ?`,
        [t, t, t, Math.min(100, limit)]);
      return rows.map(char);
    },
    async listJobs() {
      return (await store.find('orion_game_jobs', {}, { order: 'label' })).map((j) => ({ ...j, society_balance: j.society_balance === null ? null : Number(j.society_balance) }));
    },
    async listEmployees(job) {
      return (await store.find('orion_game_characters', { job }, { order: 'grade DESC' })).map(char);
    },
    async bankTx(ownerType, ownerId, since = 0) {
      return (await store.query('SELECT at, amount, label, kind, counterparty FROM orion_game_bank_tx WHERE deleted = 0 AND owner_type = ? AND owner_id = ? AND at >= ? ORDER BY at',
        [ownerType, ownerId, since])).map((r) => ({ ...r, at: Number(r.at), amount: Number(r.amount) }));
    },
    async isOnline() { return false; },
    async executeAction() { return { ok: false, error: 'Serveur de jeu hors ligne', retry: true }; },
    fold,
  };
}

/**
 * Côté FiveM : recopie périodique du jeu vers orion_game_* (seules les lignes qui ont changé
 * sont réécrites, pour ne pas inonder la réplication).
 * live = adaptateur FiveM ; il doit en plus fournir listCharacters() et bankTxSince(since).
 */
export function startSnapshots(core, live) {
  const { store } = core;
  const same = (a, b, keys) => keys.every((k) => String(a[k] ?? '') === String(b[k] ?? ''));

  async function snapJobs() {
    const jobs = await live.listJobs();
    const cur = new Map((await store.find('orion_game_jobs', {})).map((j) => [j.name, j]));
    for (const j of jobs) {
      const row = { name: j.name, label: j.label || j.name, grades: j.grades || [], society_balance: j.society_balance ?? null, employees: j.employees || 0 };
      const c = cur.get(j.name);
      if (c && same(c, row, ['label', 'society_balance', 'employees']) && JSON.stringify(c.grades) === JSON.stringify(row.grades)) continue;
      await store.upsertBy('orion_game_jobs', { name: j.name }, { ...row, snap_at: core.now() });
    }
  }
  const KEYS = ['firstname', 'lastname', 'dob', 'sex', 'phone', 'job', 'grade', 'grade_name', 'grade_label', 'group_name', 'bank', 'cash'];
  async function snapCharacters() {
    const list = await live.listCharacters();
    const cur = new Map((await store.find('orion_game_characters', {})).map((c) => [c.identifier, c]));
    for (const ch of list) {
      const c = cur.get(ch.identifier);
      const row = Object.fromEntries(KEYS.map((k) => [k, ch[k] ?? (k === 'grade' || k === 'bank' || k === 'cash' ? 0 : '')]));
      if (c && same(c, row, KEYS)) continue;
      await store.upsertBy('orion_game_characters', { identifier: ch.identifier }, { ...row, snap_at: core.now() });
    }
  }
  async function snapBank() {
    const since = Number(await store.kvGet('snap.bank')) || core.now() - 30 * 86400000;
    const rows = await live.bankTxSince(since);
    let max = since;
    for (const r of rows) {
      const exists = await store.findOne('orion_game_bank_tx', { src_key: r.src_key });
      if (!exists) await store.insert('orion_game_bank_tx', r);
      if (r.at > max) max = r.at;
    }
    await store.kvSet('snap.bank', max);
  }
  /** Met à jour tout de suite un personnage (changement de métier, connexion). */
  core.refreshCharacter = async (identifier) => {
    const ch = await live.getCharacter(identifier);
    if (!ch) return;
    const row = Object.fromEntries(KEYS.map((k) => [k, ch[k] ?? (k === 'grade' || k === 'bank' || k === 'cash' ? 0 : '')]));
    const c = await store.findOne('orion_game_characters', { identifier });
    if (!c || !same(c, row, KEYS)) await store.upsertBy('orion_game_characters', { identifier }, { ...row, snap_at: core.now() });
  };

  const intervalMs = (Number(core.cfg('WebBridge.SnapshotIntervalSec', 300)) || 300) * 1000;
  core.every('snap-jobs', intervalMs, snapJobs, 'fivem');
  core.every('snap-characters', intervalMs, snapCharacters, 'fivem');
  core.every('snap-bank', intervalMs, snapBank, 'fivem');
  return { snapJobs, snapCharacters, snapBank };
}
