// Éléments partagés par les shells : session, cloche de notifications, état réseau, horloge.
import { html, useState, useEffect, useRpc, rpc, Icon, Button, fmtAgo, toast, cx } from '../ui/kit.js';

/** Ouvre la session (crée le compte si besoin). */
export function useSessionLoader() {
  const [s, setS] = useState({ loading: true, data: null, error: null });
  const load = async () => {
    try { setS({ loading: false, data: await rpc('session.open'), error: null }); }
    catch (e) { setS({ loading: false, data: null, error: e.message, code: e.code }); }
  };
  useEffect(() => { load(); }, []);
  return { ...s, reload: load };
}

import { getPrefs } from './osprefs.js';
export function Clock({ seconds = false }) {
  const [t, setT] = useState(new Date());
  // Sans les secondes, inutile de redessiner chaque seconde.
  useEffect(() => { const i = setInterval(() => setT(new Date()), seconds ? 1000 : 5000); return () => clearInterval(i); }, [seconds]);
  const h12 = getPrefs().clock24 === false;
  return html`<span class="num">${t.toLocaleTimeString(h12 ? 'en-US' : 'fr-FR', { hour: '2-digit', minute: '2-digit', second: seconds ? '2-digit' : undefined, hour12: h12 })}</span>`;
}

export function NetBadge({ network }) {
  const mode = network && network.mode;
  const map = {
    online: ['ONLINE VPS', 'ok', 'wifi'], offline: ['VPS HORS LIGNE', 'warn', 'wifiOff'], local: ['LOCAL AUTONOME', 'info', 'network'], web: ['SITE GOUV-NET', 'gold', 'wifi'],
  };
  const [label, tone, icon] = map[mode] || ['—', '', 'network'];
  return html`<span class=${cx('badge', tone)} title=${network && network.lastSync ? 'Dernière synchro ' + fmtAgo(network.lastSync) : ''}><${Icon} name=${icon} size=${13} />${label}</span>`;
}

export function NotificationBell({ unread = 0, onOpenLink }) {
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(unread);
  const list = useRpc(open ? 'notifications.list' : null, {}, [open]);
  useEffect(() => setCount(unread), [unread]);
  const readAll = async () => { try { await rpc('notifications.read', { all: true }); setCount(0); list.reload(); } catch (e) { toast(e.message, 'bad'); } };
  return html`<div style="position:relative">
    <${Button} kind="ghost" size="sm" icon="bell" onClick=${() => setOpen(!open)}>${count ? html`<span class="badge bad" style="padding:0 6px">${count}</span>` : null}</${Button}>
    ${open ? html`<div class="card" style="position:absolute;right:0;top:34px;width:340px;max-height:420px;overflow:auto;z-index:4000;box-shadow:var(--shadow)">
      <div class="row between"><h3 class="card-title" style="margin:0">Notifications</h3><${Button} size="sm" kind="ghost" onClick=${readAll}>Tout lire</${Button}></div>
      ${(list.data || []).map((n) => html`<div style=${`padding:8px 0;border-bottom:1px solid var(--line);${n.read_at ? 'opacity:.6' : ''}`} onClick=${() => { if (n.link && onOpenLink) { onOpenLink(n.link); setOpen(false); } }}>
        <div style="font-weight:600">${n.title}</div><div class="muted" style="font-size:12.5px">${n.body}</div><div class="faint" style="font-size:11px">${fmtAgo(n.created_at)}</div></div>`)}
      ${list.data && !list.data.length ? html`<div class="empty">Aucune notification.</div>` : null}
    </div>` : null}
  </div>`;
}

/** Lien interne de notification : "app:<appId>?k=v" -> { appId, params } */
export function parseLink(link) {
  const m = /^app:([\w.-]+)(?:\?(.*))?$/.exec(String(link || ''));
  if (!m) return null;
  return { appId: m[1], params: Object.fromEntries(new URLSearchParams(m[2] || '')) };
}
