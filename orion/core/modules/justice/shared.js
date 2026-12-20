// Domaine « justice / registre » : outils partagés (config, visibilité des champs, mandats actifs, téléphones).
import crypto from 'node:crypto';
import { REGISTRY } from '../../db/schema.js';
import { fold, fail } from '../../lib/util.js';
import { str, oneOf } from '../../lib/validate.js';
import { isBossGrade } from '../../lib/roles.js';

export const PC_WEB = ['pc', 'web'];
export const ALL = ['pc', 'tablet', 'web'];

// Valeurs par défaut : identiques à fivem/orion_irs/config/justice.lua (utilisées si la config est absente).
export const DEFAULT_STATUTS = ['Auto-entrepreneur', 'Micro-entreprise', 'Entreprise', 'Association'];
export const DEFAULT_SECTORS = [
  { id: 'restauration', label: 'Restauration' }, { id: 'garage', label: 'Garage / mécanique' },
  { id: 'immobilier', label: 'Immobilier' }, { id: 'divertissement', label: 'Divertissement' },
  { id: 'commerce', label: 'Commerce' }, { id: 'transport', label: 'Transport' }, { id: 'securite', label: 'Sécurité' },
  { id: 'services', label: 'Services' }, { id: 'autre', label: 'Autre' },
];
export const DEFAULT_FIELDS = {
  person: {
    identity: { state: 'show' }, vehicles: { state: 'hidden' },
    balance: { state: 'warrant', right: 'any' }, transactions: { state: 'warrant', right: 'transactions' },
  },
  business: {
    employees: { state: 'show' }, vehicles: { state: 'warrant', right: 'any' },
    balance: { state: 'show' }, transactions: { state: 'warrant', right: 'transactions' },
  },
};
export const DEFAULT_DURATIONS = [24, 48, 72, 168, 336];
export const COMPANY_STATUS = { active: 'En activité', suspended: 'Suspendue', closed: 'Fermée' };

/** Tableau depuis une config Lua (une table Lua vide arrive parfois comme objet). */
const list = (v) => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : []);

export function registryCfg(core) {
  const r = core.cfg('Registry', {}) || {};
  const statuts = list(r.statuts).map(String).filter(Boolean);
  const sectors = list(r.sectors).map((s) => (typeof s === 'string' ? { id: fold(s).replace(/[^a-z0-9]+/g, '_'), label: s } : { id: String(s.id || ''), label: String(s.label || s.id || '') }))
    .filter((s) => s.id);
  const st = statuts.length ? statuts : DEFAULT_STATUTS;
  const se = sectors.length ? sectors : DEFAULT_SECTORS;
  return {
    statuts: st,
    sectors: se,
    defaultStatut: st.includes(r.defaultStatut) ? r.defaultStatut : (st.includes('Entreprise') ? 'Entreprise' : st[0]),
    defaultSector: se.some((s) => s.id === r.defaultSector) ? r.defaultSector : (se.some((s) => s.id === 'autre') ? 'autre' : se[se.length - 1].id),
    syncMinutes: Math.max(1, Number(r.syncMinutes) || 5),
  };
}
export const sectorLabel = (core, id) => (registryCfg(core).sectors.find((s) => s.id === id) || {}).label || (id ? id : '—');

export function durations(core) {
  const d = list(core.cfg('WarrantDurations', null)).map(Number).filter((n) => Number.isInteger(n) && n > 0);
  return d.length ? d : DEFAULT_DURATIONS;
}

/** État d'un champ : { state: 'show'|'warrant'|'hidden', right: 'any'|'transactions'|'freeze' }. */
export function fieldState(core, kind, field) {
  const cfg = core.cfg('Fields', null);
  const own = cfg && cfg[kind] ? cfg[kind] : null;
  let f = own ? own[field] : undefined;
  // Compatibilité jdev_irs : `accounts` pilotait les soldes et l'historique.
  if (!f && own && (field === 'balance' || field === 'transactions')) f = own.accounts;
  if (!f && !own) f = DEFAULT_FIELDS[kind] && DEFAULT_FIELDS[kind][field];
  const state = f && ['show', 'warrant', 'hidden'].includes(f.state) ? f.state : 'hidden';
  const right = f && ['any', 'transactions', 'freeze'].includes(f.right) ? f.right : 'any';
  return { state, right };
}
/** Le champ est-il visible ? txWarrant = mandat « transactions » actif, freezeWarrant = mandat de gel actif. */
export function fieldAllowed(core, kind, field, txWarrant, freezeWarrant) {
  const { state, right } = fieldState(core, kind, field);
  if (state === 'show') return true;
  if (state === 'hidden') return false;
  if (right === 'transactions') return !!txWarrant;
  if (right === 'freeze') return !!freezeWarrant;
  return !!(txWarrant || freezeWarrant);
}
/** Champ verrouillé faute de mandat (à signaler dans l'interface plutôt que de masquer sans explication). */
export const fieldLocked = (core, kind, field, tx, fr) => fieldState(core, kind, field).state === 'warrant' && !fieldAllowed(core, kind, field, tx, fr);

/** Identifiant déterministe d'une fiche entreprise : la même fiche créée côté FiveM et VPS ne fait jamais doublon. */
export const companyId = (job) => 'CO' + crypto.createHash('sha256').update(String(job)).digest('hex').slice(0, 24);

export const JOB_RE = /^[A-Za-z0-9_.-]{1,60}$/;
export function jobName(v, label = 'Entreprise') {
  const s = str(v, 60, { required: true, label });
  if (!JOB_RE.test(s)) fail(`${label} invalide.`);
  return s;
}

export const targetType = (v) => oneOf(v, ['person', 'business'], 'Type de cible');

/** Métier soumis au registre (pas le gouvernement, ni un métier exempté ou ignoré). */
export function isRegistryJob(core, name) {
  if (!name) return false;
  const biz = core.cfg('Business', {}) || {};
  if ((biz.exempt || {})[name] || (biz.ignored || {})[name]) return false;
  if (name === core.cfg('Gov.job', 'gouvernement')) return false;
  return true;
}

/** Numéro de téléphone : chiffres uniquement (séparateurs retirés), 3 à 15 chiffres. '' si vide. */
export function cleanPhone(v, label = 'Numéro') {
  const s = str(v, 30, { label }).replace(/[\s.\-()/]/g, '');
  if (!s) return '';
  if (!/^\+?\d{3,15}$/.test(s)) fail(`${label} invalide (chiffres uniquement).`);
  return s;
}

/** État d'un mandat à l'instant t. */
export function warrantState(w, t) {
  if (!w) return 'none';
  if (w.revoked) return 'revoked';
  return Number(w.expires_at) > t ? 'active' : 'expired';
}
export function decorateWarrant(w, t) {
  return w && { ...w, state: warrantState(w, t), remaining_ms: Math.max(0, Number(w.expires_at) - t) };
}

/** Mandats actifs d'une cible. */
export async function activeWarrants(core, type, id) {
  const rows = await core.store.query(
    'SELECT * FROM orion_warrants WHERE deleted = 0 AND revoked = 0 AND target_type = ? AND target_id = ? AND expires_at > ? ORDER BY expires_at DESC',
    [type, id, core.now()]);
  return core.store.decodeAll('orion_warrants', rows);
}
export const pick = (ws, right) => ws.find((w) => (right === 'transactions' ? w.can_transactions : w.can_freeze)) || null;

export const hasTable = (name) => REGISTRY.has(name);

/** Patrons / co-patrons d'un métier (mêmes règles que les rôles). */
export async function bossesOf(core, job) {
  const jobs = await core.jobs();
  const j = jobs.get(job);
  if (!j) return [];
  const emps = await core.game.listEmployees(job);
  const biz = core.cfg('Business', {}) || {};
  return emps.filter((c) => isBossGrade(j, c.grade, c.grade_name, c.grade_label, biz));
}

export const fullName = (c) => (c ? `${c.firstname || ''} ${c.lastname || ''}`.trim() || c.identifier : '');

export function gradeLabelOf(jobs, job, grade, fallback = '') {
  const j = jobs.get(job);
  const g = j && (j.grades || []).find((x) => Number(x.grade) === Number(grade));
  return (g && g.label) || fallback || String(grade ?? '');
}
