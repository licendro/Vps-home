// Kit d'interface Orion (Preact + htm, sans compilation JSX).
// Les apps importent TOUT d'ici :  import { html, useState, Button, Table, useRpc, ... } from '../../ui/kit.js';
import { h, render, Fragment } from 'preact';
import { useState, useEffect, useMemo, useRef, useCallback, useContext } from 'preact/hooks';
import { createContext } from 'preact';
import htm from 'htm';
import { rpc, RpcError } from '../api.js';
import { Icon } from './icons.js';

export const html = htm.bind(h);
export { h, render, Fragment, useState, useEffect, useMemo, useRef, useCallback, useContext, createContext, rpc, RpcError, Icon };

// ---------------------------------------------------------------------------
// Formatage (fr-FR, dollars)
// ---------------------------------------------------------------------------
const nf = new Intl.NumberFormat('fr-FR');
export const fmtMoney = (n) => (n === null || n === undefined || Number.isNaN(Number(n)) ? '—' : `${nf.format(Math.round(Number(n)))} $`);
export const fmtNum = (n, d = 0) => (n === null || n === undefined || Number.isNaN(Number(n)) ? '—' : new Intl.NumberFormat('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d }).format(Number(n)));
export const fmtPct = (r, d = 1) => (r === null || r === undefined || !Number.isFinite(Number(r)) ? '—' : `${fmtNum(Number(r) * 100, d)} %`);
export const fmtDate = (t) => (t ? new Date(typeof t === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t) ? t + 'T12:00:00' : Number(t) || t).toLocaleDateString('fr-FR') : '—');
export const fmtDateTime = (t) => (t ? new Date(Number(t) || t).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—');
export function fmtAgo(t) {
  if (!t) return '—';
  const s = Math.round((Date.now() - Number(t)) / 1000);
  if (s < 60) return "à l'instant";
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  if (s < 7 * 86400) return `il y a ${Math.floor(s / 86400)} j`;
  return fmtDate(t);
}
export const cx = (...a) => a.filter(Boolean).join(' ');

// ---------------------------------------------------------------------------
// Session (rôle, appareil, réseau) fournie par le shell
// ---------------------------------------------------------------------------
export const SessionContext = createContext(null);
/** { account, role, device, network, refresh(), openApp(id, props) } */
export const useSession = () => useContext(SessionContext);

/** Même règle que le serveur (affichage seulement). */
export function can(role, need) {
  if (!role) return false;
  if (!need || need === 'any' || need === 'citizen') return true;
  if (Array.isArray(need)) return need.some((n) => can(role, n));
  if (need === 'boss') return !!role.boss;
  if (need === 'gov') return !!role.service || role.governor;
  if (need === 'mcca') return role.mcca || role.governor;
  if (need.startsWith('mcca.')) return role.governor || (role.mcca && !!(role.perms || {})[need.slice(5)]);
  if (need.startsWith('service.')) return role.governor || (!!role.service && !!(role.service.perms || {})[need.slice(8)]);
  if (need === 'staff') return role.mcca || role.judge || role.governor;
  return !!role[need];
}

// ---------------------------------------------------------------------------
// Hooks de données
// ---------------------------------------------------------------------------
/**
 * Charge une méthode et la recharge quand `deps` changent.
 *   const { data, error, loading, reload, setData } = useRpc('cases.mine', { status }, [status]);
 * Passer method = null pour ne rien charger.
 */
export function useRpc(method, params = {}, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: !!method });
  const seq = useRef(0);
  const load = useCallback(async () => {
    if (!method) { setState({ data: null, error: null, loading: false }); return; }
    const mine = ++seq.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await rpc(method, params);
      if (mine === seq.current) setState({ data, error: null, loading: false });
    } catch (e) {
      if (mine === seq.current) setState({ data: null, error: e.message || String(e), loading: false });
    }
  }, [method, JSON.stringify(params)]);
  useEffect(() => { load(); }, [load, ...deps]);
  return { ...state, reload: load, setData: (d) => setState((s) => ({ ...s, data: typeof d === 'function' ? d(s.data) : d })) };
}

/**
 * Action avec retour utilisateur : const [run, busy] = useAction();
 *   await run(() => rpc('cases.create', form), 'Dossier déposé');   // toast succès / erreur automatique
 */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const run = useCallback(async (fn, okMessage) => {
    setBusy(true);
    try {
      const r = await fn();
      if (okMessage) toast(okMessage, 'ok');
      return r;
    } catch (e) {
      toast(e.message || String(e), 'bad');
      return undefined;
    } finally { setBusy(false); }
  }, []);
  return [run, busy];
}

/** Formulaire simple : const f = useForm({ title: '' }); f.bind('title') sur un Input ; f.values ; f.set(k, v). */
export function useForm(initial) {
  const [values, setValues] = useState(initial);
  const set = (k, v) => setValues((s) => ({ ...s, [k]: v }));
  const bind = (k) => ({ value: values[k] ?? '', onInput: (e) => set(k, e.currentTarget.type === 'checkbox' ? e.currentTarget.checked : e.currentTarget.value) });
  return { values, set, setValues, bind, reset: () => setValues(initial) };
}

// ---------------------------------------------------------------------------
// Toasts
// ---------------------------------------------------------------------------
let pushToast = null;
export function toast(text, kind = '') { if (pushToast) pushToast({ text, kind, id: Math.random() }); }
export function Toasts() {
  const [list, setList] = useState([]);
  useEffect(() => {
    pushToast = (t) => { setList((l) => [...l.slice(-4), t]); setTimeout(() => setList((l) => l.filter((x) => x.id !== t.id)), 4200); };
    return () => { pushToast = null; };
  }, []);
  return html`<div class="toasts">${list.map((t) => html`<div key=${t.id} class=${cx('toast', t.kind)}>${t.text}</div>`)}</div>`;
}

// ---------------------------------------------------------------------------
// Composants
// ---------------------------------------------------------------------------
export function Button({ kind = '', size = '', icon, children, busy, ...rest }) {
  return html`<button type="button" class=${cx('btn', kind, size)} disabled=${busy || rest.disabled} ...${rest}>
    ${busy ? html`<span class="spinner" style="width:13px;height:13px"></span>` : icon ? html`<${Icon} name=${icon} />` : null}${children}</button>`;
}

export function Field({ label, hint, error, children, style }) {
  return html`<div class="field" style=${style}>${label ? html`<label>${label}</label>` : null}${children}${error ? html`<div class="err">${error}</div>` : hint ? html`<div class="hint">${hint}</div>` : null}</div>`;
}
export const Input = (p) => html`<input class="input" ...${p} />`;
export const Textarea = (p) => html`<textarea class="textarea" ...${p}></textarea>`;
/** options : [{ value, label }] ou ['a', 'b'] */
export function Select({ options = [], placeholder, ...p }) {
  return html`<select class="select" ...${p}>
    ${placeholder !== undefined ? html`<option value="">${placeholder}</option>` : null}
    ${options.map((o) => (typeof o === 'object' ? html`<option value=${o.value}>${o.label}</option>` : html`<option value=${o}>${o}</option>`))}
  </select>`;
}
export const Check = ({ label, checked, onChange }) => html`<label class="check"><input type="checkbox" checked=${checked} onChange=${(e) => onChange(e.currentTarget.checked)} />${label}</label>`;

export function Card({ title, actions, children, class: klass, flush, style }) {
  return html`<section class=${cx('card', flush && 'flush', klass)} style=${style}>
    ${title || actions ? html`<div class="row between" style=${flush ? 'padding:12px 14px 0' : ''}><h3 class="card-title" style="margin:0">${title}</h3>${actions ? html`<div class="row">${actions}</div>` : null}</div>` : null}
    ${title || actions ? html`<div style="height:10px"></div>` : null}
    ${children}
  </section>`;
}

export function Page({ title, sub, actions, children }) {
  return html`<div class="page">
    <div class="page-head"><div><h1>${title}</h1>${sub ? html`<div class="sub">${sub}</div>` : null}</div>${actions ? html`<div class="row wrap">${actions}</div>` : null}</div>
    ${children}
  </div>`;
}

export function Stat({ label, value, delta, tone, hint }) {
  return html`<div class="card stat"><div class="l">${label}</div><div class=${cx('v', tone)}>${value}</div>${delta ? html`<div class=${cx('d', delta.tone)}>${delta.text}</div>` : null}${hint ? html`<div class="d faint">${hint}</div>` : null}</div>`;
}

/** Badge : tone ok | warn | bad | info | gold */
export const Badge = ({ tone = '', children }) => html`<span class=${cx('badge', tone)}>${children}</span>`;

/**
 * Tableau.
 *   columns : [{ key, label, num?, render?(row), width? }]
 *   rows    : tableau d'objets ; onRow(row) rend les lignes cliquables ; selected = id sélectionné
 */
export function Table({ columns, rows, onRow, selected, empty = 'Aucun élément.', rowKey = 'id', maxHeight }) {
  if (!rows || !rows.length) return html`<${Empty} text=${empty} />`;
  return html`<div class="table-wrap" style=${maxHeight ? `max-height:${maxHeight}px` : ''}><table class="table">
    <thead><tr>${columns.map((c) => html`<th class=${c.num ? 'num' : ''} style=${c.width ? `width:${c.width}` : ''}>${c.label}</th>`)}</tr></thead>
    <tbody>${rows.map((r, i) => html`<tr key=${r[rowKey] ?? i} class=${cx(onRow && 'click', selected && r[rowKey] === selected && 'sel')} onClick=${onRow ? () => onRow(r) : undefined}>
      ${columns.map((c) => html`<td class=${c.num ? 'num' : ''}>${c.render ? c.render(r) : r[c.key] ?? '—'}</td>`)}
    </tr>`)}</tbody>
  </table></div>`;
}

export const Empty = ({ text = 'Rien à afficher.', icon = 'inbox' }) => html`<div class="empty"><${Icon} name=${icon} />${text}</div>`;
export const Loading = ({ text = 'Chargement…' }) => html`<div class="loading"><span class="spinner"></span>${text}</div>`;
export const ErrorBox = ({ error, onRetry }) => html`<div class="alert bad row between"><span>${error}</span>${onRetry ? html`<${Button} size="sm" onClick=${onRetry}>Réessayer</${Button}>` : null}</div>`;

/** Rend `children(data)` une fois les données chargées (gère chargement / erreur). */
export function Async({ state, children, empty }) {
  if (state.loading && !state.data) return html`<${Loading} />`;
  if (state.error) return html`<${ErrorBox} error=${state.error} onRetry=${state.reload} />`;
  if (empty && (!state.data || (Array.isArray(state.data) && !state.data.length))) return html`<${Empty} text=${empty} />`;
  return children(state.data);
}

export function Tabs({ tabs, value, onChange }) {
  return html`<div class="tabs">${tabs.map((t) => html`<button class=${t.id === value ? 'on' : ''} onClick=${() => onChange(t.id)}>${t.label}${t.count ? html` <span class="badge gold">${t.count}</span>` : null}</button>`)}</div>`;
}

export function Modal({ title, onClose, children, footer, wide }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose && onClose(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return html`<div class="modal-bg" onMouseDown=${(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
    <div class=${cx('modal', wide && 'wide')}>
      <div class="modal-head"><h2>${title}</h2>${onClose ? html`<${Button} kind="ghost" size="sm" icon="x" onClick=${onClose} />` : null}</div>
      <div class="modal-body">${children}</div>
      ${footer ? html`<div class="modal-foot">${footer}</div>` : null}
    </div></div>`;
}

/** Fenêtre de confirmation : const ok = await confirmDialog('Supprimer ?', 'Texte'); */
let pushConfirm = null;
export function confirmDialog(title, text = '', { danger = false, okLabel = 'Confirmer', input = null } = {}) {
  return new Promise((resolve) => { if (pushConfirm) pushConfirm({ title, text, danger, okLabel, input, resolve }); else resolve(window.confirm(title)); });
}
export function ConfirmHost() {
  const [c, setC] = useState(null);
  const [val, setVal] = useState('');
  useEffect(() => { pushConfirm = (x) => { setVal(''); setC(x); }; return () => { pushConfirm = null; }; }, []);
  if (!c) return null;
  const close = (r) => { c.resolve(r); setC(null); };
  const needInput = !!c.input;
  return html`<${Modal} title=${c.title} onClose=${() => close(needInput ? null : false)} footer=${html`
    <${Button} onClick=${() => close(needInput ? null : false)}>Annuler</${Button}>
    <${Button} kind=${c.danger ? 'danger' : 'primary'} disabled=${needInput && c.input.required && !val.trim()} onClick=${() => close(needInput ? val.trim() : true)}>${c.okLabel}</${Button}>`}>
    ${c.text ? html`<div>${c.text}</div>` : null}
    ${needInput ? html`<${Field} label=${c.input.label}><${Textarea} value=${val} onInput=${(e) => setVal(e.currentTarget.value)} placeholder=${c.input.placeholder || ''} /></${Field}>` : null}
  </${Modal}>`;
}

export const KV = ({ items }) => html`<dl class="kv">${items.filter(Boolean).map(([k, v]) => html`<dt>${k}</dt><dd>${v ?? '—'}</dd>`)}</dl>`;

export function SearchInput({ value, onInput, placeholder = 'Rechercher…', style }) {
  return html`<div style=${`position:relative;${style || ''}`}><span style="position:absolute;left:9px;top:8px;opacity:.6"><${Icon} name="search" size=${16} /></span>
    <input class="input" style="padding-left:32px" value=${value} onInput=${(e) => onInput(e.currentTarget.value)} placeholder=${placeholder} /></div>`;
}

/** Statut générique -> badge (les apps peuvent passer leur propre table de libellés). */
export function StatusBadge({ status, map }) {
  const m = map || STATUS;
  const s = m[status] || [status, ''];
  return html`<${Badge} tone=${s[1]}>${s[0]}</${Badge}>`;
}
export const STATUS = {
  draft: ['Brouillon', ''], submitted: ['Déposé', 'info'], review: ['En instruction', 'gold'], missing: ['Pièces manquantes', 'warn'],
  accepted: ['Accepté', 'ok'], refused: ['Refusé', 'bad'], closed: ['Clos', ''], pending: ['En attente', 'warn'], paid: ['Payé', 'ok'],
  active: ['Actif', 'ok'], expired: ['Expiré', ''], revoked: ['Révoqué', 'bad'], open: ['Ouvert', 'info'], done: ['Terminé', 'ok'], failed: ['Échec', 'bad'],
  signed: ['Signé', 'ok'], validated: ['Validé', 'ok'], cancelled: ['Annulé', ''],
};

/** Lien externe (https) : s'ouvre dans le navigateur du joueur en jeu, ou un nouvel onglet sur le site. */
export function ExtLink({ href, children }) {
  if (!href) return '—';
  const open = (e) => {
    e.preventDefault();
    if (typeof window.invokeNative === 'function') window.invokeNative('openUrl', href); else window.open(href, '_blank', 'noopener');
  };
  return html`<a href=${href} onClick=${open} rel="noopener noreferrer">${children || href.replace(/^https:\/\//, '').slice(0, 48)}</a>`;
}

export { Sparkline, LineChart, BarChart, Donut, Gauge } from './charts.js';
