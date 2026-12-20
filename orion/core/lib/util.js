// Utilitaires partagés du cœur Orion (identique côté FiveM et côté VPS).

const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/** Identifiant triable dans le temps (style ULID, 26 caractères). */
export function newId(now = Date.now()) {
  let t = now, time = '';
  for (let i = 0; i < 10; i++) { time = B32[t % 32] + time; t = Math.floor(t / 32); }
  let rnd = '';
  for (let i = 0; i < 16; i++) rnd += B32[Math.floor(Math.random() * 32)];
  return time + rnd;
}

/** Erreur « métier » : son message est affiché tel quel à l'utilisateur. */
export class OrionError extends Error {
  constructor(message, code = 'invalid') { super(message); this.code = code; this.expose = true; }
}
export const fail = (message, code) => { throw new OrionError(message, code); };

/** Verrou mémoire par clé : les opérations sur une même clé s'enchaînent (pas de double paiement). */
const locks = new Map();
export async function withLock(key, fn) {
  const prev = locks.get(key) || Promise.resolve();
  let release;
  const mine = new Promise((r) => { release = r; });
  const chained = prev.then(() => mine);
  locks.set(key, chained);
  await prev;
  try { return await fn(); } finally {
    release();
    if (locks.get(key) === chained) locks.delete(key);
  }
}

export const DAY = 86400000;
export const WEEK = 7 * DAY;

/** Lundi (heure serveur) de la semaine de t, au format AAAA-MM-JJ. */
export function weekOf(t = Date.now()) {
  const d = new Date(t);
  const iso = (d.getDay() + 6) % 7; // 0 = lundi
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - iso, 12);
  return ymd(m.getTime());
}
export function ymd(t) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
/** Timestamp (ms) de AAAA-MM-JJ à midi, heure serveur. */
export function parseYmd(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return null;
  return new Date(+m[1], +m[2] - 1, +m[3], 12).getTime();
}
export function addDays(ymdStr, n) { return ymd(parseYmd(ymdStr) + n * DAY); }

export const fold = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const sum = (arr, f = (x) => x) => arr.reduce((a, x) => a + (Number(f(x)) || 0), 0);
export function median(values) {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}
export function quantile(values, q) {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const pos = (v.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos);
  return v[lo] + (v[hi] - v[lo]) * (pos - lo);
}
export function mean(values) { const v = values.filter(Number.isFinite); return v.length ? sum(v) / v.length : null; }
export function stdev(values) {
  const v = values.filter(Number.isFinite); if (v.length < 2) return null;
  const m = mean(v); return Math.sqrt(sum(v, (x) => (x - m) ** 2) / (v.length - 1));
}
