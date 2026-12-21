// Orion OS : bureau multitâche du poste fixe M.C.C.A (et du site web M.C.C.A en mode « bureau »).
import { html, useState, useRef, useEffect, SessionContext, Icon, Button, cx, Toasts, ConfirmHost } from '../ui/kit.js';
import { Seal } from '../ui/icons.js';
import { visibleApps, getApp, GROUPS } from '../registry.js';
import { Clock, NetBadge, NotificationBell, parseLink } from './common.js';
import { nui } from '../api.js';
import { usePrefs, WALLPAPERS, beep } from './osprefs.js';

let zTop = 10;

export function OrionOS({ session, onExit }) {
  const apps = visibleApps(session);
  const [wins, setWins] = useState([]);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState('');
  const deskRef = useRef(null);
  const [prefs] = usePrefs();
  const [locked, setLocked] = useState(false);
  const [ctxMenu, setCtxMenu] = useState(null);
  const lastAct = useRef(Date.now());

  const open = (appId, params = {}) => {
    const app = getApp(appId);
    if (!app || !apps.includes(app)) return;
    setMenu(false);
    setWins((ws) => {
      const ex = ws.find((w) => w.appId === appId && !app.multi);
      if (ex) return ws.map((w) => (w === ex ? { ...w, params: { ...params, _t: Date.now() }, min: false, z: ++zTop } : w));
      const [w, h] = app.size || [1040, 680];
      const n = ws.length % 6;
      const D = deskRef.current ? deskRef.current.getBoundingClientRect() : { width: 1600, height: 900 };
      return [...ws, { wid: Math.random().toString(36).slice(2), appId, params, x: Math.max(10, Math.min(124 + n * 34, D.width - w - 10)), y: Math.max(10, 24 + n * 28),
        w: Math.min(w, D.width - 20), h: Math.min(h, D.height - 20), z: ++zTop, max: D.width < 1100, min: false }];
    });
  };
  const patch = (wid, p) => setWins((ws) => ws.map((w) => (w.wid === wid ? { ...w, ...p } : w)));
  const close = (wid) => setWins((ws) => ws.filter((w) => w.wid !== wid));
  const focus = (wid) => patch(wid, { z: ++zTop, min: false });

  const lock = () => { setMenu(false); setCtxMenu(null); setLocked(true); beep(520, 90); };
  const showDesktop = () => setWins((ws) => ws.map((w) => ({ ...w, min: true })));
  const cascade = () => setWins((ws) => ws.map((w, i) => ({ ...w, min: false, max: false, x: 40 + (i % 8) * 30, y: 20 + (i % 8) * 28, z: ++zTop })));
  const cycle = (dir) => setWins((ws) => {
    if (!ws.length) return ws;
    const order = [...ws].sort((a, b) => a.z - b.z);
    const target = dir > 0 ? order[0] : order[order.length - 2] || order[0];
    return ws.map((w) => (w === target ? { ...w, min: false, z: ++zTop } : w));
  });

  // Raccourcis clavier + veille automatique
  useEffect(() => {
    const k = (e) => {
      lastAct.current = Date.now();
      if (locked) return;
      if (e.key === 'Escape' && !document.querySelector('.modal-bg')) { if (menu) setMenu(false); if (ctxMenu) setCtxMenu(null); return; }
      if (e.ctrlKey && e.code === 'Space') { e.preventDefault(); setQ(''); setMenu((m) => !m); }
      else if (e.ctrlKey && e.key.toLowerCase() === 'k') { e.preventDefault(); open('system.search', {}); }
      else if (e.ctrlKey && e.key.toLowerCase() === 'l') { e.preventDefault(); lock(); }
      else if (e.ctrlKey && e.key.toLowerCase() === 'd') { e.preventDefault(); showDesktop(); }
      else if (e.ctrlKey && e.key.toLowerCase() === 'q') { e.preventDefault(); const t = wins.filter((w) => !w.min).sort((a, b) => b.z - a.z)[0]; if (t) close(t.wid); }
      else if (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); cycle(e.key === 'ArrowDown' ? 1 : -1); }
    };
    const act = () => { lastAct.current = Date.now(); };
    window.addEventListener('keydown', k); window.addEventListener('mousemove', act); window.addEventListener('mousedown', act);
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('mousemove', act); window.removeEventListener('mousedown', act); };
  }, [menu, ctxMenu, locked, wins]);
  useEffect(() => {
    if (!prefs.lockMin) return undefined;
    const t = setInterval(() => { if (!locked && Date.now() - lastAct.current > prefs.lockMin * 60000) lock(); }, 15000);
    return () => clearInterval(t);
  }, [prefs.lockMin, locked]);

  const ctx = { ...session, openApp: open };
  const groups = {};
  for (const a of apps) if (!a.hidden) (groups[a.group] = groups[a.group] || []).push(a);
  const filtered = q ? apps.filter((a) => !a.hidden && a.title.toLowerCase().includes(q.toLowerCase())) : null;
  const top = wins.filter((w) => !w.min).sort((a, b) => b.z - a.z)[0];

  const wall = (WALLPAPERS[prefs.wallpaper] || WALLPAPERS.seal).css;
  const desk = apps.filter((a) => a.desktop !== false && !a.hidden && !prefs.hiddenIcons.includes(a.id));
  return html`<${SessionContext.Provider} value=${ctx}><div class=${cx('os', 'icons-' + prefs.iconSize)} style=${`background:${wall}`}>
    <div class="os-top">
      <${Seal} size=${26} />
      <div class="classif">SECURE GOV-NET // LEVEL 3 CLEARANCE</div>
      <div class="grow"></div>
      <span class="faint" style="font-size:12px">${session.post ? 'Poste : ' + session.post : 'Session web'}</span>
      <${NetBadge} network=${session.network} />
      <${NotificationBell} unread=${session.unread} onOpenLink=${(l) => { const p = parseLink(l); if (p) open(p.appId, p.params); }} />
      <span style="font-size:12.5px"><b>${session.role.name}</b> <span class="faint">· ${session.role.governor ? 'Gouverneur' : (session.role.service && session.role.service.gradeLabel) || session.role.gradeLabel}</span></span>
      <${Clock} />
      <${Button} kind="ghost" size="sm" icon="search" title="Recherche (Ctrl+K)" onClick=${() => open('system.search', {})} />
      <${Button} kind="ghost" size="sm" icon="lock" title="Verrouiller (Ctrl+L)" onClick=${lock} />
      <${Button} kind="ghost" size="sm" icon="power" title="Fermer la session" onClick=${onExit} />
    </div>
    <div class="os-desk" ref=${deskRef} onMouseDown=${(e) => { if (e.target === e.currentTarget) { setMenu(false); setCtxMenu(null); } }}
      onContextMenu=${(e) => { if (e.target !== e.currentTarget) return; e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); setCtxMenu({ x: e.clientX - r.left, y: e.clientY - r.top }); }}>
      <div class="os-wall"><${Seal} size=${190} /><div class="os-wall-t">U.S. FIELD OPERATIONS TERMINAL</div><div class="os-wall-s">ORION OS · Pôle Finance — M.C.C.A</div></div>
      <div class="os-icons">${desk.map((a) => html`<button class="os-icon" onDblClick=${() => open(a.id)} onClick=${(e) => { if (e.detail === 1 && window.matchMedia('(pointer:coarse)').matches) open(a.id); }}>
        <span class="os-icon-i"><${Icon} name=${a.icon} size=${24} /></span><span>${a.title}</span></button>`)}</div>
      ${wins.map((w) => html`<${Win} key=${w.wid} w=${w} desk=${deskRef} active=${top && top.wid === w.wid} onFocus=${() => focus(w.wid)} onClose=${() => close(w.wid)} onPatch=${(p) => patch(w.wid, p)}>
        ${(() => { const A = getApp(w.appId); const C = A.component; return html`<${C} params=${w.params} open=${open} close=${() => close(w.wid)} session=${ctx} />`; })()}
      </${Win}>`)}
      ${ctxMenu ? html`<div class="os-ctx" style=${`left:${ctxMenu.x}px;top:${ctxMenu.y}px`} onMouseDown=${(e) => e.stopPropagation()}>
        ${[['search', 'Rechercher…', () => open('system.search', {})], ['grid', 'Réorganiser les fenêtres', cascade], ['min', 'Afficher le bureau', showDesktop],
          ['clock', 'Minuteur & chrono', () => open('system.timer')], ['settings', 'Paramètres', () => open('system.settings')], ['lock', 'Verrouiller', lock]]
          .map(([i, l, f]) => html`<button onClick=${() => { setCtxMenu(null); f(); }}><${Icon} name=${i} size=${15} /><span>${l}</span></button>`)}
      </div>` : null}
      ${menu ? html`<div class="os-menu" onMouseDown=${(e) => e.stopPropagation()}>
        <input class="input" placeholder="Rechercher une application…" value=${q} onInput=${(e) => setQ(e.currentTarget.value)} autoFocus />
        <div class="os-menu-list">${filtered ? filtered.map((a) => html`<${MenuItem} a=${a} open=${open} />`)
          : Object.entries(groups).map(([g, list]) => html`<div class="os-menu-g">${GROUPS[g] || g}</div>${list.map((a) => html`<${MenuItem} a=${a} open=${open} />`)}`)}</div>
      </div>` : null}
    </div>
    <div class="os-task">
      <button class=${cx('os-start', menu && 'on')} onClick=${() => { setQ(''); setMenu(!menu); }}><${Seal} size=${22} /><span>ORION</span></button>
      ${wins.map((w) => { const a = getApp(w.appId); return html`<button class=${cx('os-tab', top && top.wid === w.wid && 'on', w.min && 'min')}
        onClick=${() => (top && top.wid === w.wid ? patch(w.wid, { min: true }) : focus(w.wid))}><${Icon} name=${a.icon} size=${15} /><span class="ellipsis">${a.title}</span></button>`; })}
      <div class="grow"></div>
      <button class="os-tray" title="Calculatrice" onClick=${() => open('system.calc')}><${Icon} name="scale" size=${15} /></button>
      <button class="os-tray" title="Minuteur & chrono" onClick=${() => open('system.timer')}><${Icon} name="clock" size=${15} /></button>
      <button class="os-tray os-showdesk" title="Afficher le bureau (Ctrl+D)" onClick=${showDesktop}></button>
    </div>
    ${locked ? html`<${LockScreen} session=${session} onUnlock=${() => { lastAct.current = Date.now(); setLocked(false); beep(990, 80); }} />` : null}
    <${Toasts} /><${ConfirmHost} />
  </div></${SessionContext.Provider}>`;
}

function LockScreen({ session, onUnlock }) {
  const [t, setT] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i); }, []);
  useEffect(() => { const k = (e) => { if (e.key === 'Enter' || e.key === ' ') onUnlock(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  return html`<div class="os-lock" onClick=${onUnlock}>
    <${Seal} size=${110} />
    <div class="os-lock-t">${t.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
    <div class="os-lock-d">${t.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
    <div class="os-lock-u"><${Icon} name="lock" size=${16} /> Session de <b>${session.role.name}</b> verrouillée</div>
    <div class="faint" style="font-size:12px">Cliquez ou appuyez sur Entrée pour reprendre</div>
  </div>`;
}

const MenuItem = ({ a, open }) => html`<button class="os-menu-i" onClick=${() => open(a.id)}><${Icon} name=${a.icon} /><span>${a.title}</span></button>`;

function Win({ w, desk, active, onFocus, onClose, onPatch, children }) {
  const app = getApp(w.appId);
  const drag = (e, mode) => {
    if (w.max && mode === 'move') return;
    e.preventDefault(); onFocus();
    const sx = e.clientX, sy = e.clientY, o = { x: w.x, y: w.y, w: w.w, h: w.h };
    const D = desk.current.getBoundingClientRect();
    const mv = (ev) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      if (mode === 'move') onPatch({ x: Math.max(-o.w + 120, Math.min(D.width - 120, o.x + dx)), y: Math.max(0, Math.min(D.height - 40, o.y + dy)) });
      else onPatch({ w: Math.max(420, o.w + dx), h: Math.max(300, o.h + dy) });
    };
    const up = () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up); };
    window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up);
  };
  const style = w.max ? `inset:0;z-index:${w.z}` : `left:${w.x}px;top:${w.y}px;width:${w.w}px;height:${w.h}px;z-index:${w.z}`;
  return html`<div class=${cx('os-win', active && 'on', w.min && 'hide', w.max && 'max')} style=${style} onMouseDown=${onFocus}>
    <div class="os-win-bar" onMouseDown=${(e) => drag(e, 'move')} onDblClick=${() => onPatch({ max: !w.max })}>
      <${Icon} name=${app.icon} size=${15} /><span class="grow ellipsis">${app.title}</span>
      <button onMouseDown=${(e) => e.stopPropagation()} onClick=${() => onPatch({ min: true })}><${Icon} name="min" size=${14} /></button>
      <button onMouseDown=${(e) => e.stopPropagation()} onClick=${() => onPatch({ max: !w.max })}><${Icon} name=${w.max ? 'restore' : 'max'} size=${13} /></button>
      <button class="x" onMouseDown=${(e) => e.stopPropagation()} onClick=${onClose}><${Icon} name="x" size=${14} /></button>
    </div>
    <div class="os-win-body">${children}</div>
    ${w.max ? null : html`<div class="os-win-rs" onMouseDown=${(e) => drag(e, 'size')}></div>`}
  </div>`;
}

export const OS_CSS = `
.os { position: fixed; inset: 0; display: flex; flex-direction: column; background: radial-gradient(1200px 700px at 50% 40%, #13243F 0%, var(--navy-950) 70%); user-select: none; }
.os.icons-sm .os-icon { width: 76px; height: 72px; font-size: 10.5px; } .os.icons-sm .os-icon-i { width: 34px; height: 34px; } .os.icons-sm .os-icons { grid-template-rows: repeat(auto-fill, 76px); }
.os.icons-lg .os-icon { width: 108px; height: 104px; font-size: 12.5px; } .os.icons-lg .os-icon-i { width: 56px; height: 56px; } .os.icons-lg .os-icons { grid-template-rows: repeat(auto-fill, 108px); }
.os-ctx { position: absolute; z-index: 99999; min-width: 220px; padding: 6px; background: var(--slate-800); border: 1px solid rgba(212, 175, 55, .4); border-radius: 8px; box-shadow: 0 12px 30px rgba(0,0,0,.5); display: flex; flex-direction: column; }
.os-ctx button { display: flex; align-items: center; gap: 10px; padding: 8px 10px; background: none; border: 0; border-radius: 5px; color: var(--text); text-align: left; cursor: pointer; font-size: 13px; }
.os-ctx button:hover { background: var(--gold-dim); color: var(--gold); }
.os-tray { width: 34px; height: 30px; border: 1px solid transparent; background: none; color: var(--muted); border-radius: 5px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.os-tray:hover { background: rgba(255,255,255,.06); color: var(--gold); }
.os-showdesk { width: 10px; border-left: 1px solid rgba(212, 175, 55, .35); border-radius: 0; margin-left: 4px; }
.os-lock { position: absolute; inset: 0; z-index: 100000; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; background: rgba(5, 10, 20, .94); backdrop-filter: blur(6px); cursor: pointer; color: var(--white); }
.os-lock-t { font: 300 84px var(--font-mono); letter-spacing: .04em; color: var(--white); }
.os-lock-d { font: 16px var(--font-serif); letter-spacing: .12em; text-transform: capitalize; color: var(--gold); }
.os-lock-u { margin-top: 18px; display: flex; gap: 8px; align-items: center; font-size: 14px; }
.os-wp { width: 112px; height: 64px; border-radius: 6px; border: 2px solid var(--line); cursor: pointer; display: flex; align-items: flex-end; padding: 4px; color: #fff; font-size: 11px; text-shadow: 0 1px 2px #000; }
.os-wp.on { border-color: var(--gold); }
.os-calc { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; } .os-calc .btn { justify-content: center; font: 600 16px var(--font-mono); height: 42px; }
.list .item.on { background: var(--gold-dim); }
.os input, .os textarea, .os .os-win-body { user-select: text; }
.os-top { height: 38px; flex: none; display: flex; align-items: center; gap: 12px; padding: 0 12px; background: rgba(7, 15, 29, .92); border-bottom: 1px solid rgba(212, 175, 55, .35); }
.os-desk { position: relative; flex: 1; overflow: hidden; }
.os-wall { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; opacity: .22; pointer-events: none; }
.os-wall-t { font: 700 15px var(--font-mono); letter-spacing: .3em; color: var(--gold); } .os-wall-s { font: 13px var(--font-serif); letter-spacing: .12em; color: var(--white); }
.os-icons { position: absolute; left: 14px; top: 14px; bottom: 14px; display: grid; grid-auto-flow: column; grid-template-rows: repeat(auto-fill, 92px); gap: 6px; }
.os-icon { width: 92px; height: 88px; background: none; border: 1px solid transparent; border-radius: 8px; color: var(--white); display: flex; flex-direction: column; align-items: center; justify-content: flex-start; padding-top: 6px; gap: 6px; cursor: pointer; font-size: 11.5px; text-align: center; text-shadow: 0 1px 2px #000; }
.os-icon:hover { background: rgba(212, 175, 55, .1); border-color: rgba(212, 175, 55, .3); }
.os-icon-i { width: 44px; height: 44px; border-radius: 10px; display: flex; align-items: center; justify-content: center; background: linear-gradient(160deg, var(--slate-700), var(--navy-850)); border: 1px solid rgba(212, 175, 55, .45); color: var(--gold); }
.os-win { position: absolute; display: flex; flex-direction: column; background: var(--bg); border: 1px solid var(--line-strong); border-radius: 8px; box-shadow: 0 18px 50px rgba(0, 0, 0, .55); overflow: hidden; min-width: 420px; }
.os-win.on { border-color: rgba(212, 175, 55, .55); }
.os-win.max { border-radius: 0; }
.os-win-bar { height: 34px; flex: none; display: flex; align-items: center; gap: 8px; padding: 0 4px 0 12px; background: var(--slate-800); border-bottom: 1px solid var(--line); font-weight: 600; font-size: 13px; cursor: default; }
.os-win.on .os-win-bar { background: linear-gradient(90deg, #1B2A44, var(--slate-800)); }
.os-win-bar button { width: 32px; height: 26px; border: 0; background: none; color: var(--muted); border-radius: 4px; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.os-win-bar button:hover { background: rgba(255, 255, 255, .08); color: var(--text); } .os-win-bar button.x:hover { background: #B42318; color: #fff; }
.os-win-body { flex: 1; overflow: auto; position: relative; }
.os-win-rs { position: absolute; right: 0; bottom: 0; width: 14px; height: 14px; cursor: nwse-resize; }
.os-task { height: 42px; flex: none; display: flex; align-items: center; gap: 4px; padding: 0 8px; background: rgba(7, 15, 29, .95); border-top: 1px solid rgba(212, 175, 55, .35); }
.os-start { display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 12px 0 6px; background: none; border: 1px solid transparent; border-radius: 6px; color: var(--gold); font: 700 12px var(--font-mono); letter-spacing: .2em; cursor: pointer; }
.os-start:hover, .os-start.on { background: var(--gold-dim); border-color: rgba(212, 175, 55, .4); }
.os-tab { display: flex; align-items: center; gap: 7px; height: 32px; max-width: 200px; padding: 0 12px; background: rgba(255, 255, 255, .04); border: 1px solid transparent; border-bottom: 2px solid transparent; border-radius: 5px; color: var(--muted); cursor: pointer; font-size: 12.5px; }
.os-tab.on { color: var(--text); background: rgba(255, 255, 255, .08); border-bottom-color: var(--gold); } .os-tab.min { opacity: .65; }
.os-menu { position: absolute; left: 8px; bottom: 8px; width: 380px; max-height: 70%; display: flex; flex-direction: column; gap: 8px; padding: 12px; background: rgba(16, 29, 51, .98); border: 1px solid rgba(212, 175, 55, .4); border-radius: 10px; box-shadow: var(--shadow); z-index: 99999; }
.os-menu-list { overflow: auto; display: flex; flex-direction: column; }
.os-menu-g { font: 700 10.5px var(--font-mono); letter-spacing: .12em; color: var(--gold); text-transform: uppercase; padding: 10px 8px 4px; }
.os-menu-i { display: flex; align-items: center; gap: 10px; padding: 8px; background: none; border: 0; color: var(--text); text-align: left; border-radius: 6px; cursor: pointer; }
.os-menu-i:hover { background: var(--gold-dim); }
`;

/** Bouton « fermer » du jeu (Échap géré par le Lua). */
export const exitGame = () => nui('close');
