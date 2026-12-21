// Outils de test : base MariaDB jetable + faux jeu (personnages, métiers, argent en mémoire).
//   const t = await makeCore({ origin: 'fivem' });   // t.core, t.game, t.as(identifier, device)
//   const r = await t.as('char:boss', 'tablet')('tax.boss.overview', {});  // => data (ou lève l'erreur)
// Variables : ORION_TEST_DB_HOST/USER/PASS (défaut localhost / orion / orion).
import { createCore } from '../core/index.js';
import { createNodeDb } from '../adapters/node/db.js';
import { REGISTRY } from '../core/db/schema.js';
import mysql from 'mysql2/promise';

export const DB = { host: process.env.ORION_TEST_DB_HOST || '127.0.0.1', user: process.env.ORION_TEST_DB_USER || 'orion', password: process.env.ORION_TEST_DB_PASS || 'orion' };

export const TEST_CONFIG = {
  Actions: { immediate: false }, // exécution des actions uniquement via flush() : tests déterministes
  Gov: { job: 'gouvernement' },
  Governor: { job: 'gouvernement', grades: ['gouverneur', 'vice_gouverneur'], matchLabel: 'gouverneur' },
  Judges: [{ job: 'doj' }],
  Admins: { groups: { admin: true, superadmin: true } },
  Services: {
    mcca: { label: 'M.C.C.A — Pôle finance', mcca: true, grades: {
      finance_resp: { label: 'Responsable finance', perms: { all: true } },
      finance_agent: { label: 'Agent finance', perms: { view: true, tax: true, cases: true, subsidies: true, analyzer: true, investigations: true, reports: true, notes: true, agenda: true, controls: true, docs: true } },
    } },
    secretariat: { label: 'Secrétariat général', grades: { secretaire: { label: 'Secrétaire', perms: { cases: true, notes: true } } } },
  },
  Business: { bossGrades: 2, bossGradeNames: [], coBossGrades: [], exempt: { gouvernement: true, police: true, ambulance: true, doj: true }, ignored: { unemployed: true } },
  Tax: { autoFines: true, day: 1, treasury: 'gouvernement', mode: 'flat', rate: 0.5, brackets: [{ upto: 10000, rate: 0 }, { upto: 50000, rate: 10 }, { rate: 20 }],
    lateFee: { firstRate: 5, dailyRate: 7, maxRate: 30 }, missingFine: { enabled: true, perDay: 5000, procedureAfter: 7 }, donationCap: 0.6, maxAmount: 1e9 },
  Docs: { allowedHosts: null },
  PC: { MaxTotal: 2 },
};

export function fakeGame() {
  const chars = new Map();
  const jobs = new Map();
  const money = new Map(); // 'person:<id>' | 'business:<job>' -> solde
  const actions = [];
  const bank = [];
  const g = {
    canExecute: true, chars, jobs, money, actions, bank,
    addJob(name, label, grades) { jobs.set(name, { name, label, grades: grades.map((x, i) => ({ grade: i, name: x[0], label: x[1] })), society_balance: 0, employees: 0 }); },
    addChar(identifier, firstname, lastname, job = 'unemployed', grade = 0, extra = {}) {
      const j = jobs.get(job);
      const gr = j && j.grades.find((x) => x.grade === grade);
      chars.set(identifier, { identifier, firstname, lastname, dob: '1990-01-01', sex: 'm', phone: '555-' + chars.size, job, grade, grade_name: gr ? gr.name : '', grade_label: gr ? gr.label : '', group_name: 'user', bank: 0, cash: 0, ...extra });
    },
    async getCharacter(id) { const c = chars.get(id); return c ? { ...c, online: true } : null; },
    async listCharacters() { return [...chars.values()]; },
    async searchCharacters(t) { const q = String(t).toLowerCase(); return [...chars.values()].filter((c) => `${c.firstname} ${c.lastname}`.toLowerCase().includes(q)); },
    async listJobs() { return [...jobs.values()].map((j) => ({ ...j, society_balance: money.get('business:' + j.name) ?? 0 })); },
    async listEmployees(job) { return [...chars.values()].filter((c) => c.job === job); },
    async bankTx(type, id, since = 0) { return bank.filter((b) => b.owner_type === type && b.owner_id === id && b.at >= since); },
    async bankTxSince(since) { return bank.filter((b) => b.at >= since); },
    async isOnline() { return true; },
    async executeAction(a) {
      actions.push(a);
      const p = a.payload || {};
      const key = (t, i) => `${t}:${i}`;
      if (a.kind === 'money.debit') { const k = key(p.targetType, p.targetId); const have = money.get(k) || 0; if (have < p.amount && !p.allowPartial) return { ok: false, error: 'Fonds insuffisants' }; const taken = Math.min(have, p.amount); money.set(k, have - taken); return { ok: true, result: { taken } }; }
      if (a.kind === 'money.credit') { const k = key(p.targetType, p.targetId); money.set(k, (money.get(k) || 0) + p.amount); return { ok: true, result: { given: p.amount } }; }
      if (a.kind === 'money.transfer') { const f = key(p.from.type, p.from.id), t = key(p.to.type, p.to.id); const have = money.get(f) || 0; if (have < p.amount) return { ok: false, error: 'Fonds insuffisants' }; money.set(f, have - p.amount); money.set(t, (money.get(t) || 0) + p.amount); return { ok: true, result: { amount: p.amount } }; }
      if (a.kind === 'seizure.collect') { const k = key(p.targetType, p.targetId); const have = money.get(k) || 0; money.set(k, 0); return { ok: true, result: { funds: have ? [{ source: 'bank', ref: p.targetId, label: 'Compte', amount: have }] : [] } }; }
      if (a.kind === 'seizure.release') { const k = key(p.targetType, p.targetId); const tot = (p.funds || []).reduce((s, f) => s + f.amount, 0); money.set(k, (money.get(k) || 0) + tot); return { ok: true, result: { returned: tot } }; }
      return { ok: true, result: null };
    },
  };
  // Monde par défaut
  g.addJob('gouvernement', 'Gouvernement', [['stagiaire', 'Stagiaire'], ['secretaire', 'Secrétaire'], ['finance_agent', 'Agent finance'], ['finance_resp', 'Responsable finance'], ['vice_gouverneur', 'Vice-Gouverneur'], ['gouverneur', 'Gouverneur']]);
  g.addJob('doj', 'Justice', [['juge', 'Juge']]);
  g.addJob('burger', 'Burger Shot', [['employe', 'Employé'], ['manager', 'Manager'], ['copatron', 'Co-patron'], ['patron', 'Patron']]);
  g.addJob('garage', 'Garage Benny', [['meca', 'Mécano'], ['chef', 'Chef'], ['patron', 'Patron']]);
  g.addJob('unemployed', 'Sans emploi', [['unemployed', 'Sans emploi']]);
  g.addChar('char:citizen', 'Jean', 'Citoyen');
  g.addChar('char:boss', 'Paula', 'Patronne', 'burger', 3);
  g.addChar('char:coboss', 'Carl', 'Copatron', 'burger', 2);
  g.addChar('char:employee', 'Eddy', 'Employe', 'burger', 0);
  g.addChar('char:garage', 'Gus', 'Garagiste', 'garage', 2);
  g.addChar('char:agent', 'Alice', 'Agent', 'gouvernement', 2);
  g.addChar('char:resp', 'Rémi', 'Responsable', 'gouvernement', 3);
  g.addChar('char:secr', 'Sonia', 'Secretaire', 'gouvernement', 1);
  g.addChar('char:gov', 'Gaston', 'Gouverneur', 'gouvernement', 5);
  g.addChar('char:judge', 'Judith', 'Juge', 'doj', 0);
  g.money.set('business:burger', 500000);
  g.money.set('business:garage', 200000);
  g.money.set('business:gouvernement', 1000000);
  return g;
}

let dbn = 0;
export async function freshDb() {
  const name = `orion_t_${process.pid}_${Date.now() % 1e6}_${++dbn}`;
  const c = await mysql.createConnection(DB);
  await c.query(`CREATE DATABASE \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await c.end();
  const db = createNodeDb({ ...DB, database: name });
  db.drop = async () => { await db.close(); const c2 = await mysql.createConnection(DB); await c2.query(`DROP DATABASE \`${name}\``); await c2.end(); };
  return db;
}

/**
 * Crée un cœur prêt à l'emploi.
 * opts : { origin='fivem', game=fakeGame() (null = jeu par instantanés, comme le VPS), config, now }
 */
export async function makeCore(opts = {}) {
  const db = opts.db || await freshDb();
  const game = opts.game === undefined ? fakeGame() : opts.game;
  const quiet = { info() {}, warn() {}, error: (...a) => { if (process.env.ORION_TEST_LOG) console.error(...a); } };
  const core = createCore({ db, game: game || undefined, origin: opts.origin || 'fivem', config: structuredClone(opts.config || TEST_CONFIG), log: quiet, now: opts.now });
  await core.init();
  const as = (identifier, device = 'pc') => async (method, params = {}) => {
    const r = await core.call({ identifier, device }, method, params);
    if (r.error) { const e = new Error(r.error); e.code = r.code; throw e; }
    return r.data;
  };
  /** Exécute toutes les actions en attente (comme la boucle FiveM). */
  const flush = async () => { for (let i = 0; i < 5; i++) { await core.actions.run(); await core.actions.idle(); } };
  return { core, db, game, as, flush, close: () => db.drop() };
}

export { REGISTRY };
