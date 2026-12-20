// Validation des entrées : TOUT ce qui vient d'un client (NUI, tablette, navigateur) passe par ici.
import { fail } from './util.js';

const CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Texte nettoyé (sans caractères de contrôle), coupé à max. required=true refuse le vide. */
export function str(v, max = 200, { required = false, label = 'Champ', multiline = false } = {}) {
  if (v === undefined || v === null) v = '';
  if (typeof v === 'number') v = String(v);
  if (typeof v !== 'string') fail(`${label} invalide.`);
  let s = v.replace(CTRL, '');
  if (!multiline) s = s.replace(/[\r\n\t]+/g, ' ');
  s = s.trim().slice(0, max);
  if (required && !s) fail(`${label} obligatoire.`);
  return s;
}

/** Entier dans [min, max]. */
export function int(v, { min = 0, max = 1e12, label = 'Nombre', required = true } = {}) {
  if ((v === '' || v === undefined || v === null) && !required) return null;
  const n = typeof v === 'string' ? Number(v.replace(/\s/g, '')) : Number(v);
  if (!Number.isInteger(n) || n < min || n > max) fail(`${label} invalide (entier entre ${min} et ${max}).`);
  return n;
}

/** Montant en $ : entier positif ou nul. */
export const money = (v, opts = {}) => int(v, { min: 0, max: 1e10, label: 'Montant', ...opts });

export const bool = (v) => v === true || v === 1 || v === '1' || v === 'true';

export function oneOf(v, list, label = 'Valeur') {
  if (!list.includes(v)) fail(`${label} invalide.`);
  return v;
}

export function id(v, label = 'Identifiant') {
  if (typeof v !== 'string' || !/^[0-9A-Za-z_:.-]{1,64}$/.test(v)) fail(`${label} invalide.`);
  return v;
}

/**
 * Lien externe : https uniquement, hôte éventuellement limité à une liste blanche
 * (sous-domaines acceptés : "google.com" autorise "docs.google.com").
 */
export function url(v, { allowedHosts = null, required = false, label = 'Lien' } = {}) {
  const s = str(v, 500, { label });
  if (!s) { if (required) fail(`${label} obligatoire.`); return ''; }
  let u;
  try { u = new URL(s); } catch { fail(`${label} invalide.`); }
  if (u.protocol !== 'https:') fail(`${label} : https uniquement.`);
  if (u.username || u.password) fail(`${label} invalide.`);
  if (Array.isArray(allowedHosts) && allowedHosts.length) {
    const host = u.hostname.toLowerCase();
    if (!allowedHosts.some((h) => host === h || host.endsWith('.' + h))) fail(`${label} : hébergeur non autorisé.`);
  }
  return u.toString();
}

/** Date AAAA-MM-JJ. */
export function date(v, { required = false, label = 'Date' } = {}) {
  const s = str(v, 10, { label });
  if (!s) { if (required) fail(`${label} obligatoire.`); return ''; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) fail(`${label} invalide.`);
  return s;
}

/** Objet simple (pas de tableau, pas de null). */
export function obj(v, label = 'Données') {
  if (!v || typeof v !== 'object' || Array.isArray(v)) fail(`${label} invalides.`);
  return v;
}

export function arr(v, max = 100, label = 'Liste') {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v)) fail(`${label} invalide.`);
  if (v.length > max) fail(`${label} : ${max} éléments maximum.`);
  return v;
}

/**
 * HTML riche (éditeur de documents) : liste blanche stricte de balises, aucun attribut sauf
 * colspan/rowspan sur les cellules et style text-align. Tout le reste est supprimé.
 */
const ALLOWED_TAGS = new Set(['p', 'br', 'b', 'strong', 'i', 'em', 'u', 's', 'h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'li',
  'table', 'thead', 'tbody', 'tr', 'th', 'td', 'blockquote', 'hr', 'span', 'div', 'small', 'sup', 'sub']);
export function richText(v, max = 200000) {
  let s = typeof v === 'string' ? v.slice(0, max) : '';
  s = s.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed|svg|math|template|noscript)[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<(script|style|iframe|object|embed|svg|math|template|noscript)[^>]*>/gi, '');
  return s.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (m, tag, attrs) => {
    const t = tag.toLowerCase();
    if (!ALLOWED_TAGS.has(t)) return '';
    if (m.startsWith('</')) return `</${t}>`;
    const kept = [];
    const span = /\b(colspan|rowspan)\s*=\s*["']?(\d{1,2})["']?/gi;
    let a;
    while ((a = span.exec(attrs))) kept.push(`${a[1].toLowerCase()}="${a[2]}"`);
    const align = /text-align\s*:\s*(left|right|center|justify)/i.exec(attrs);
    if (align) kept.push(`style="text-align:${align[1].toLowerCase()}"`);
    return `<${t}${kept.length ? ' ' + kept.join(' ') : ''}>`;
  });
}

/** Échappement HTML (rendu côté serveur, PDF, courriers). */
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
