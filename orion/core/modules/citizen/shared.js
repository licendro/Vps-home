// Outils partagés du domaine « citizen » : configuration normalisée, chronologie, messages, notes, liens.
import { str, url, arr } from '../../lib/validate.js';
import { fold } from '../../lib/util.js';
import { DEFAULT_CITIZEN, DEFAULT_CASE_TYPES } from './defaults.js';

/** Liste Lua -> tableau JS (une table Lua vide ou à clés numériques peut arriver comme objet). */
export function toArr(v) {
  if (Array.isArray(v)) return v;
  if (v && typeof v === 'object') {
    return Object.keys(v).filter((k) => /^\d+$/.test(k)).sort((a, b) => a - b).map((k) => v[k]);
  }
  return [];
}

export const n = (v, d = 0) => (v === null || v === undefined || v === '' ? d : Number(v));

/** Réglages du domaine (Config.Citizen fusionné avec les valeurs par défaut). */
export function settings(core) {
  const c = core.cfg('Citizen', {}) || {};
  const pick = (k) => (c[k] === undefined || c[k] === null ? DEFAULT_CITIZEN[k] : c[k]);
  const hosts = toArr(c.allowedHosts).length ? toArr(c.allowedHosts)
    : toArr(core.cfg('Docs.allowedHosts', null)).length ? toArr(core.cfg('Docs.allowedHosts', null)) : DEFAULT_CITIZEN.allowedHosts;
  return {
    allowedHosts: hosts.map((h) => String(h).toLowerCase()),
    maxDrafts: n(pick('maxDrafts'), 10),
    maxOpenCases: n(pick('maxOpenCases'), 8),
    maxLinks: Math.min(12, n(pick('maxLinks'), 6)),
    replyTemplates: toArr(pick('replyTemplates')).map((t) => ({ id: String(t.id), label: String(t.label || t.id), text: String(t.text || '') })),
    ticketSubjects: toArr(pick('ticketSubjects')).map((t) => ({ id: String(t.id), label: String(t.label || t.id) })),
    subsidies: { ...DEFAULT_CITIZEN.subsidies, ...(c.subsidies || {}) },
    appointments: { ...DEFAULT_CITIZEN.appointments, ...(c.appointments || {}) },
    publications: {
      ...DEFAULT_CITIZEN.publications, ...(c.publications || {}),
      kinds: toArr((c.publications && c.publications.kinds) || DEFAULT_CITIZEN.publications.kinds).map((k) => ({ id: String(k.id), label: String(k.label || k.id) })),
    },
    directory: toArr(pick('directory')),
  };
}

/** Services configurés : { id, label, mcca, staffed } */
export function services(core) {
  return Object.entries(core.cfg('Services', {}) || {}).map(([id, s]) => ({
    id, label: (s && s.label) || id, mcca: !!(s && s.mcca),
    staffed: !!(s && s.grades && Object.keys(s.grades).length),
  }));
}
export function mccaServiceIds(core) {
  const ids = services(core).filter((s) => s.mcca).map((s) => s.id);
  return ids.length ? ids : ['mcca'];
}
export function serviceLabel(core, sid) {
  const s = services(core).find((x) => x.id === sid);
  return s ? s.label : sid;
}
/** Service réellement destinataire : un service inconnu ou sans grade renvoie vers le M.C.C.A. */
export function resolveService(core, sid) {
  const s = services(core).find((x) => x.id === sid);
  if (s && (s.staffed || s.mcca)) return s.id;
  return mccaServiceIds(core)[0];
}

/** Secteurs du registre (Config.Registry.sectors) : [{ id, label }]. */
export function sectors(core) {
  const raw = core.cfg('Registry.sectors', null);
  let list = [];
  if (Array.isArray(raw) || (raw && typeof raw === 'object' && Object.keys(raw).every((k) => /^\d+$/.test(k)))) {
    list = toArr(raw).map((s) => (typeof s === 'object' ? { id: String(s.id || s.name || s.label), label: String(s.label || s.id || s.name) } : { id: String(s), label: String(s) }));
  } else if (raw && typeof raw === 'object') {
    list = Object.entries(raw).map(([id, v]) => ({ id, label: typeof v === 'object' ? String(v.label || id) : String(v) }));
  }
  if (!list.length) {
    list = ['Restauration', 'Commerce', 'Automobile', 'Services', 'Loisirs', 'Industrie', 'Immobilier', 'Santé', 'Transport', 'Autre']
      .map((l) => ({ id: fold(l), label: l }));
  }
  return list;
}

const FIELD_TYPES = ['text', 'textarea', 'money', 'number', 'date', 'choice', 'job', 'sector', 'statut', 'check'];
const DEFAULT_STATUTS = ['Auto-entrepreneur', 'Micro-entreprise', 'Entreprise', 'Association'];
/** Statuts juridiques du registre (Config.Registry.statuts). */
export function statuts(core) {
  const l = toArr(core.cfg('Registry.statuts', null)).map(String);
  return l.length ? l : DEFAULT_STATUTS;
}

/** Types de dossiers normalisés (Config.CaseTypes ou valeurs par défaut). */
export function caseTypes(core) {
  const raw = toArr(core.cfg('CaseTypes', null));
  const src = raw.length ? raw : DEFAULT_CASE_TYPES;
  const out = [];
  for (const t of src) {
    if (!t || !t.id) continue;
    out.push({
      id: String(t.id), label: String(t.label || t.id), description: String(t.description || ''), icon: String(t.icon || 'folder'),
      service: resolveService(core, String(t.service || 'mcca')),
      delay: Math.max(1, n(t.delay, 7)),
      registry: t.registry ? String(t.registry) : null,
      fields: toArr(t.fields).filter((f) => f && f.key).map((f) => ({
        key: String(f.key), label: String(f.label || f.key), type: FIELD_TYPES.includes(f.type) ? f.type : 'text',
        required: !!f.required, options: f.type === 'statut' ? statuts(core) : toArr(f.options).map(String), hint: f.hint ? String(f.hint) : '',
      })),
      links: toArr(t.links).filter((l) => l && l.key).map((l) => ({ key: String(l.key), label: String(l.label || l.key), required: !!l.required })),
      checklist: toArr(t.checklist).map(String),
    });
  }
  return out;
}
export function caseType(core, typeId) { return caseTypes(core).find((t) => t.id === typeId) || null; }

/**
 * Liens fournis : [{ key?, label?, url }] -> validés (https + liste blanche).
 * defs = liens attendus du type (pour le libellé) ; les liens libres sont acceptés jusqu'à maxLinks.
 */
export function cleanLinks(core, list, defs = [], { max } = {}) {
  const s = settings(core);
  const items = arr(list, max || s.maxLinks + defs.length, 'Liens');
  const out = [];
  for (const it of items) {
    if (!it || typeof it !== 'object') continue;
    const u = url(it.url, { allowedHosts: s.allowedHosts, label: `Lien « ${str(it.label || it.key || 'pièce', 80)} »` });
    if (!u) continue;
    const key = it.key ? str(it.key, 40) : '';
    const def = defs.find((d) => d.key === key);
    out.push({ key: def ? def.key : '', label: def ? def.label : str(it.label, 80) || 'Pièce jointe', url: u });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Chronologie, messages, notes (ref_type : 'case' | 'subsidy' | 'ticket')
// ---------------------------------------------------------------------------
export async function addEvent(core, refType, refId, kind, label, ctx, { isPublic = true } = {}) {
  return core.store.insert('orion_citizen_events', {
    ref_type: refType, ref_id: refId, kind, label: String(label).slice(0, 300),
    actor_name: ctx && ctx.role ? ctx.role.name : 'Système', public: isPublic,
  });
}
export async function listEvents(core, refType, refId, { all = false } = {}) {
  const where = { ref_type: refType, ref_id: refId };
  if (!all) where.public = 1;
  return core.store.find('orion_citizen_events', where, { order: 'created_at ASC', limit: 500 });
}
export async function addMessage(core, refType, refId, side, ctx, body, links = []) {
  return core.store.insert('orion_citizen_messages', {
    ref_type: refType, ref_id: refId, side,
    author_identifier: ctx && ctx.identifier !== 'system' ? ctx.identifier : '',
    author_name: ctx && ctx.role ? ctx.role.name : 'Système',
    body, links: links.length ? links : null,
  });
}
export async function listMessages(core, refType, refId) {
  return core.store.find('orion_citizen_messages', { ref_type: refType, ref_id: refId }, { order: 'created_at ASC', limit: 500 });
}
export async function addNote(core, refType, refId, ctx, body) {
  return core.store.insert('orion_citizen_notes', {
    ref_type: refType, ref_id: refId, author_identifier: ctx.identifier, author_name: ctx.role.name, body,
  });
}
export async function listNotes(core, refType, refId) {
  return core.store.find('orion_citizen_notes', { ref_type: refType, ref_id: refId }, { order: 'created_at DESC', limit: 300 });
}

export const msgBody = (v, label = 'Message') => str(v, 4000, { required: true, label, multiline: true });

/** Patrons et co-patrons d'un métier (pour les notifications de l'Espace entreprise). */
export async function bossesOf(core, job) {
  const out = [];
  let list = [];
  try { list = await core.game.listEmployees(job); } catch { list = []; }
  for (const ch of list.slice(0, 80)) {
    const r = await core.roleOf(ch.identifier);
    if (r && r.boss && r.boss.job === job) out.push(r.identifier);
  }
  return out;
}
export async function notifyBosses(core, job, title, body, link, { sms = true, also = [] } = {}) {
  const ids = new Set([...(await bossesOf(core, job)), ...also.filter(Boolean)]);
  for (const idf of ids) await core.notify(idf, title, body, { link, sms });
}

/** Agents d'un service ayant le droit `perm` (assignation à un collègue). */
export async function agentsOf(core, serviceIds, perm) {
  const gov = core.cfg('Gov.job', 'gouvernement');
  let list = [];
  try { list = await core.game.listEmployees(gov); } catch { list = []; }
  const out = [];
  for (const ch of list.slice(0, 150)) {
    const r = await core.roleOf(ch.identifier);
    if (!r) continue;
    const inService = r.service && serviceIds.includes(r.service.id) && (!perm || r.service.perms[perm]);
    if (inService || r.governor) out.push({ identifier: r.identifier, name: r.name, grade: r.governor ? 'Gouverneur' : (r.service && r.service.gradeLabel) || r.gradeLabel, service: r.service ? r.service.id : null });
  }
  return out;
}

export function jobLabel(jobs, job) { const j = jobs.get(job); return j ? j.label || job : job; }
