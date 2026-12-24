// Orion Tablet : « U.S. Field Operations Terminal » (tablette en jeu, fonctions limitées).
// Accueil à widgets (heure, notifications, récents), recherche, filtres par espace, dock personnalisable
// (clic droit sur une appli), transitions, Échap = retour, réglages taille / luminosité.
import { html, useState, useEffect, useRef, SessionContext, Icon, Button, cx, Toasts, ConfirmHost, rpc, fmtAgo } from '../ui/kit.js';
import { Seal } from '../ui/icons.js';
import { visibleApps, getApp, GROUPS } from '../registry.js';
import { NetBadge, NotificationBell, parseLink } from './common.js';
import { usePrefs } from './osprefs.js';

const now = () => new Date();
function useTime(ms = 5000) {
  const [t, setT] = useState(now());
  useEffect(() => { const i = setInterval(() => setT(now()), ms); return () => clearInterval(i); }, [ms]);
  return t;
}
const hm = (t, h12) => t.toLocaleTimeString(h12 ? 'en-US' : 'fr-FR', { hour: '2-digit', minute: '2-digit', hour12: h12 });

export function OrionTablet({ session, onExit, initialApp, groups: onlyGroups, embedded }) {
  // embedded : app dans la tablette d'un autre script (lb-tablet…) : elle a déjà son heure, son réseau et sa fermeture.
  // onlyGroups : app de tablette limitée à certains groupes (ex. ['citizen'])
  const apps = visibleApps(session).filter((a) => !onlyGroups || onlyGroups.includes(a.group) || a.group === 'system');
  const shown = apps.filter((a) => !a.hidden);
  const [prefs, setPrefs] = usePrefs();
  const [stack, setStack] = useState(initialApp && getApp(initialApp) && apps.includes(getApp(initialApp)) ? [{ appId: initialApp, params: {}, k: 1 }] : []);
  const [q, setQ] = useState('');
  const [grp, setGrp] = useState('all');
  const [menu, setMenu] = useState(null); // appli dont on édite l'épinglage
  const [panel, setPanel] = useState(false); // centre de contrôle
  const t = useTime();
  const cur = stack[stack.length - 1];
  const A = cur && getApp(cur.appId);

  const remember = (id) => setPrefs({ tabRecent: [id, ...(prefs.tabRecent || []).filter((x) => x !== id)].slice(0, 8) });
  const open = (appId, params = {}) => {
    const a = getApp(appId);
    if (!a || !apps.includes(a)) return;
    setMenu(null); setPanel(false); remember(appId);
    setStack((s) => [...s, { appId, params, k: Date.now() }]);
  };
  const back = () => setStack((s) => s.slice(0, -1));
  const home = () => { setStack([]); setPanel(false); };

  // Échap : retour (ou fermeture de la fenêtre ouverte) ; la tablette ne se range que depuis l'accueil.
  useEffect(() => {
    const k = (e) => {
      if (e.key !== 'Escape' || document.querySelector('.modal-bg')) return;
      if (menu || panel) { setMenu(null); setPanel(false); e.stopImmediatePropagation(); return; }
      if (stack.length) { back(); e.stopImmediatePropagation(); }
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [stack.length, menu, panel]);

  const dockIds = (prefs.tabDock && prefs.tabDock.length ? prefs.tabDock : shown.slice(0, 4).map((a) => a.id)).filter((id) => shown.some((a) => a.id === id)).slice(0, 6);
  const dock = dockIds.map(getApp);
  const pinned = (id) => dockIds.includes(id);
  const togglePin = (id) => setPrefs({ tabDock: pinned(id) ? dockIds.filter((x) => x !== id) : [...dockIds, id].slice(0, 6) });
  const recents = (prefs.tabRecent || []).map(getApp).filter((a) => a && shown.includes(a)).slice(0, 4);

  const ctx = { ...session, openApp: open };
  const groups = {};
  for (const a of shown) (groups[a.group] = groups[a.group] || []).push(a);
  const list = shown.filter((a) => (grp === 'all' || a.group === grp) && (!q || a.title.toLowerCase().includes(q.toLowerCase())));
  const roleLine = [session.role.service && session.role.service.label, session.role.boss && 'Direction · ' + session.role.boss.label, session.role.judge && 'Magistrat', session.role.governor && 'Gouverneur'].filter(Boolean).join(' · ') || 'Citoyen';
  const hello = t.getHours() < 6 ? 'Bonne nuit' : t.getHours() < 18 ? 'Bonjour' : 'Bonsoir';
  const h12 = prefs.clock24 === false;

  const tp = { open, setMenu, pinned };

  return html`<${SessionContext.Provider} value=${ctx}><div class=${cx('tab-frame', 'tab-size-' + (prefs.tabSize || 'md'))}><div class="tab" data-depth=${stack.length} style=${`filter:brightness(${1 - (prefs.tabDim || 0) / 100})`}>
    <div class="tab-top">
      ${embedded ? null : html`<b class="num">${hm(t, h12)}</b>`}<${Seal} size=${18} /><span class="classif">${embedded && onlyGroups && onlyGroups.length === 1 ? (GROUPS[onlyGroups[0]] || 'ORION').toUpperCase() : 'U.S. FIELD OPERATIONS TERMINAL'}</span><div class="grow"></div>
      <${NetBadge} network=${session.network} />
      <${NotificationBell} unread=${session.unread} onOpenLink=${(l) => { const p = parseLink(l); if (p) open(p.appId, p.params); }} />
      ${embedded ? html`<button class="tab-ic" title="Réglages" onClick=${() => setPanel(!panel)}><${Icon} name="settings" size=${15} /></button>`
        : html`<button class="tab-ic" title="Centre de contrôle" onClick=${() => setPanel(!panel)}><${Icon} name="wifi" size=${15} /><span class="tab-batt"><i></i></span></button>`}
    </div>
    ${A ? html`<div class="tab-bar"><${Button} kind="ghost" size="sm" icon="back" onClick=${back}>Retour</${Button}><span class="tab-bar-t grow ellipsis"><${Icon} name=${A.icon} size=${16} /> <b>${A.title}</b></span>
        ${stack.length > 1 ? html`<span class="faint" style="font-size:11px">${stack.length} écrans</span>` : null}<${Button} kind="ghost" size="sm" icon="home" title="Accueil" onClick=${home} /></div>
      <div class="tab-body tab-enter" key=${cur.k}>${html`<${A.component} params=${cur.params} open=${open} close=${back} session=${ctx} />`}</div>`
    : html`<div class="tab-body tab-home tab-enter" key="home">
      <div class="tab-widgets">
        <div class="tab-w tab-w-clock">${embedded ? null : html`<div class="tab-big num">${hm(t, h12)}</div>`}<div class="tab-date">${t.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
          <div class="tab-hello">${hello}, <b>${session.role.name}</b></div><div class="muted" style="font-size:12px">${roleLine}</div></div>
        <${NotifWidget} unread=${session.unread} onOpen=${(l) => { const p = parseLink(l); if (p) open(p.appId, p.params); }} />
        <div class="tab-w"><div class="tab-w-t"><${Icon} name="clock" size=${14} /> Récents</div>
          ${recents.length ? html`<div class="tab-grid mini">${recents.map((a) => html`<${Tile} a=${a} small ...${tp} />`)}</div>` : html`<div class="faint" style="font-size:12px;margin-top:8px">Vos dernières applications apparaîtront ici.</div>`}</div>
      </div>
      <div class="tab-search"><${Icon} name="search" size=${16} /><input placeholder="Rechercher une application…" value=${q} onInput=${(e) => setQ(e.currentTarget.value)} />${q ? html`<button onClick=${() => setQ('')}><${Icon} name="x" size=${14} /></button>` : null}</div>
      ${Object.keys(groups).length > 1 ? html`<div class="tab-chips">${[['all', 'Toutes'], ...Object.keys(groups).map((g) => [g, GROUPS[g] || g])].map(([k, l]) => html`<button class=${cx('tab-chip', grp === k && 'on')} onClick=${() => setGrp(k)}>${l}${k !== 'all' ? html` <span class="faint">${groups[k].length}</span>` : null}</button>`)}</div>` : null}
      ${grp === 'all' && !q ? Object.entries(groups).map(([g, l]) => html`<div class="tab-g">${GROUPS[g] || g}</div><div class="tab-grid">${l.map((a) => html`<${Tile} a=${a} ...${tp} />`)}</div>`)
        : html`<div class="tab-grid" style="margin-top:14px">${list.map((a) => html`<${Tile} a=${a} ...${tp} />`)}</div>${!list.length ? html`<div class="empty">Aucune application.</div>` : null}`}
      ${!apps.length ? html`<div class="empty">Aucune application disponible.</div>` : null}
      <div class="faint" style="font-size:11px;text-align:center;margin-top:18px">Astuce : clic droit sur une application pour l'épingler au dock.</div>
    </div>`}
    ${!A && dock.length ? html`<div class="tab-dock">${dock.map((a) => html`<button title=${a.title} onClick=${() => open(a.id)} onContextMenu=${(e) => { e.preventDefault(); setMenu(a.id); }}><${Icon} name=${a.icon} size=${22} /><span>${a.title}</span></button>`)}</div>` : null}
    ${embedded ? null : html`<div class="tab-home-bar"><button onClick=${() => (stack.length ? home() : onExit())} title=${stack.length ? 'Accueil' : 'Ranger la tablette'}></button></div>`}
    ${menu ? html`<div class="tab-sheet-bg" onClick=${() => setMenu(null)}><div class="tab-sheet" onClick=${(e) => e.stopPropagation()}>
      <div class="row" style="gap:10px"><span class="tab-app-i"><${Icon} name=${getApp(menu).icon} size=${24} /></span><b>${getApp(menu).title}</b></div>
      <${Button} kind="primary" icon="next" onClick=${() => open(menu)}>Ouvrir</${Button}>
      <${Button} icon="pin" onClick=${() => { togglePin(menu); setMenu(null); }}>${pinned(menu) ? 'Retirer du dock' : (dockIds.length >= 6 ? 'Dock plein (6 max.)' : 'Épingler au dock')}</${Button}>
    </div></div>` : null}
    ${panel ? html`<${ControlPanel} prefs=${prefs} setPrefs=${setPrefs} session=${session} onClose=${() => setPanel(false)} onExit=${onExit} embedded=${embedded} />` : null}
    <${Toasts} /><${ConfirmHost} />
  </div></div></${SessionContext.Provider}>`;
}

function Tile({ a, small, open, setMenu, pinned }) {
  return html`<button class=${cx('tab-app', small && 'sm')} onClick=${() => open(a.id)} onContextMenu=${(e) => { e.preventDefault(); setMenu(a.id); }}>
    <span class="tab-app-i"><${Icon} name=${a.icon} size=${small ? 22 : 26} />${pinned(a.id) && !small ? html`<i class="tab-pin"></i>` : null}</span><span>${a.title}</span></button>`;
}

function NotifWidget({ unread, onOpen }) {
  const [list, setList] = useState(null);
  useEffect(() => { rpc('notifications.list', {}).then((r) => setList((r || []).slice(0, 3))).catch(() => setList([])); }, [unread]);
  return html`<div class="tab-w"><div class="tab-w-t"><${Icon} name="bell" size=${14} /> Notifications ${unread ? html`<span class="badge bad" style="padding:0 6px">${unread}</span>` : null}</div>
    ${!list ? html`<div class="faint" style="font-size:12px;margin-top:8px">Chargement…</div>` : !list.length ? html`<div class="faint" style="font-size:12px;margin-top:8px">Rien de nouveau.</div>`
      : list.map((n) => html`<div class=${cx('tab-n', !n.read_at && 'new')} onClick=${() => n.link && onOpen(n.link)}><b>${n.title}</b><div class="muted ellipsis">${n.body}</div><span class="faint">${fmtAgo(n.created_at)}</span></div>`)}
  </div>`;
}

function ControlPanel({ prefs, setPrefs, session, onClose, onExit, embedded }) {
  return html`<div class="tab-sheet-bg" onClick=${onClose}><div class="tab-cc" onClick=${(e) => e.stopPropagation()}>
    <div class="row between"><b>${embedded ? 'Réglages Orion' : 'Centre de contrôle'}</b><button class="tab-ic" onClick=${onClose}><${Icon} name="x" size=${15} /></button></div>
    ${embedded ? null : html`<label class="tab-cc-l">Luminosité<input type="range" min="0" max="50" value=${50 - (prefs.tabDim || 0)} onInput=${(e) => setPrefs({ tabDim: 50 - Number(e.currentTarget.value) })} /></label>
    <div class="tab-cc-l">Taille de la tablette<div class="row" style="gap:6px">${[['sm', 'Compacte'], ['md', 'Normale'], ['lg', 'Grande']].map(([k, l]) => html`<button class=${cx('tab-chip', (prefs.tabSize || 'md') === k && 'on')} onClick=${() => setPrefs({ tabSize: k })}>${l}</button>`)}</div></div>`}
    <div class="row" style="gap:6px;flex-wrap:wrap">
      ${embedded ? null : html`<button class=${cx('tab-chip', prefs.clock24 !== false && 'on')} onClick=${() => setPrefs({ clock24: prefs.clock24 === false })}>Horloge 24 h</button>`}
      <button class=${cx('tab-chip', prefs.sounds && 'on')} onClick=${() => setPrefs({ sounds: !prefs.sounds })}>Sons</button>
      <button class="tab-chip" onClick=${() => setPrefs({ tabDock: [], tabRecent: [] })}>Réinitialiser le dock</button>
    </div>
    <div class="faint" style="font-size:11.5px">Connecté : <b>${session.role.name}</b>${session.account && session.account.handle ? html` · identifiant site <code>${session.account.handle}</code>` : null}</div>
    ${embedded ? null : html`<${Button} kind="danger" icon="power" onClick=${onExit}>Ranger la tablette</${Button}>`}
  </div></div>`;
}

export const TABLET_CSS = `
.tab-frame { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; }
.tab { width: min(1180px, 92vw); height: min(780px, 88vh); background: var(--bg); border: 14px solid #05090F; border-radius: 28px; box-shadow: 0 0 0 2px #2A3A55, 0 30px 80px rgba(0, 0, 0, .7); display: flex; flex-direction: column; overflow: hidden; position: relative; animation: tabIn .28s ease-out; }
.tab-size-sm .tab { width: min(960px, 86vw); height: min(640px, 80vh); } .tab-size-lg .tab { width: min(1400px, 96vw); height: min(900px, 94vh); }
@keyframes tabIn { from { transform: translateY(40px) scale(.97); opacity: 0; } to { transform: none; opacity: 1; } }
.tab-top { height: 34px; flex: none; display: flex; align-items: center; gap: 10px; padding: 0 14px; background: var(--navy-950); border-bottom: 1px solid rgba(212, 175, 55, .3); font-size: 12.5px; }
.tab-ic { display: flex; align-items: center; gap: 6px; height: 26px; padding: 0 8px; background: none; border: 1px solid transparent; border-radius: 6px; color: var(--muted); cursor: pointer; }
.tab-ic:hover { border-color: rgba(212,175,55,.35); color: var(--gold); }
.tab-batt { width: 22px; height: 11px; border: 1.5px solid currentColor; border-radius: 3px; position: relative; display: inline-block; }
.tab-batt i { position: absolute; inset: 1.5px; right: 4px; background: #22C55E; border-radius: 1px; } .tab-batt::after { content: ''; position: absolute; right: -4px; top: 3px; width: 2px; height: 4px; background: currentColor; border-radius: 1px; }
.tab-bar { height: 46px; flex: none; display: flex; align-items: center; gap: 8px; padding: 0 10px; border-bottom: 1px solid var(--line); background: var(--slate-800); }
.tab-bar-t { display: flex; align-items: center; gap: 6px; color: var(--text); } .tab-bar-t svg { color: var(--gold); }
.tab-body { flex: 1; overflow: auto; }
.tab-enter { animation: tabPage .22s ease-out; } @keyframes tabPage { from { opacity: 0; transform: translateX(14px); } to { opacity: 1; transform: none; } }
.tab-home { padding: 18px 22px 30px; background: radial-gradient(900px 500px at 50% 0%, #15284A 0%, var(--bg) 70%); }
.tab-widgets { display: grid; grid-template-columns: 1.3fr 1fr 1fr; gap: 12px; }
.tab-w { background: rgba(255,255,255,.035); border: 1px solid var(--line); border-radius: 16px; padding: 14px 16px; min-height: 140px; overflow: hidden; }
.tab-w-t { display: flex; align-items: center; gap: 6px; font: 700 10.5px var(--font-mono); letter-spacing: .12em; color: var(--gold); text-transform: uppercase; }
.tab-w-clock { background: linear-gradient(150deg, rgba(212,175,55,.14), rgba(255,255,255,.02)); border-color: rgba(212,175,55,.35); }
.tab-big { font: 300 54px var(--font-mono); line-height: 1; color: var(--white); } .tab-date { color: var(--gold); text-transform: capitalize; font: 14px var(--font-serif); letter-spacing: .06em; margin: 6px 0 10px; }
.tab-hello { font-size: 14px; }
.tab-n { padding: 7px 0; border-bottom: 1px solid var(--line); font-size: 12.5px; cursor: pointer; } .tab-n:last-child { border: 0; } .tab-n.new b::before { content: '● '; color: var(--gold); font-size: 9px; } .tab-n .faint { font-size: 10.5px; }
.tab-search { display: flex; align-items: center; gap: 8px; margin: 16px 0 4px; padding: 0 12px; height: 40px; border-radius: 12px; background: rgba(0,0,0,.25); border: 1px solid var(--line); color: var(--muted); }
.tab-search input { flex: 1; background: none; border: 0; outline: 0; color: var(--text); font-size: 14px; } .tab-search button { background: none; border: 0; color: var(--muted); cursor: pointer; }
.tab-chips { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 10px; }
.tab-chip { height: 28px; padding: 0 12px; border-radius: 14px; border: 1px solid var(--line); background: rgba(255,255,255,.03); color: var(--muted); cursor: pointer; font-size: 12px; }
.tab-chip.on { border-color: rgba(212,175,55,.6); background: var(--gold-dim); color: var(--gold); }
.tab-g { font: 700 10.5px var(--font-mono); letter-spacing: .14em; color: var(--gold); text-transform: uppercase; margin: 18px 0 8px; }
.tab-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(108px, 1fr)); gap: 10px; }
.tab-grid.mini { grid-template-columns: repeat(2, 1fr); gap: 6px; margin-top: 8px; }
.tab-app { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 6px; background: rgba(255, 255, 255, .03); border: 1px solid var(--line); border-radius: 14px; color: var(--text); cursor: pointer; font-size: 12px; text-align: center; transition: transform .12s, border-color .12s; user-select: none; }
.tab-app:hover { border-color: rgba(212, 175, 55, .5); background: var(--gold-dim); transform: translateY(-2px); } .tab-app:active { transform: scale(.96); }
.tab-app.sm { flex-direction: row; padding: 6px 8px; gap: 8px; font-size: 11.5px; text-align: left; border-radius: 10px; } .tab-app.sm .tab-app-i { width: 32px; height: 32px; border-radius: 9px; flex: none; }
.tab-app-i { position: relative; width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; background: linear-gradient(160deg, var(--slate-700), var(--navy-850)); border: 1px solid rgba(212, 175, 55, .45); color: var(--gold); }
.tab-pin { position: absolute; top: -4px; right: -4px; width: 10px; height: 10px; border-radius: 50%; background: var(--gold); border: 2px solid var(--bg); }
.tab-dock { flex: none; display: flex; justify-content: center; gap: 8px; padding: 8px; margin: 0 auto 4px; background: rgba(7,15,29,.85); border: 1px solid rgba(212,175,55,.3); border-radius: 18px; }
.tab-dock button { width: 74px; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 6px 2px; background: none; border: 0; border-radius: 12px; color: var(--gold); cursor: pointer; font-size: 10.5px; }
.tab-dock button span { color: var(--muted); max-width: 70px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .tab-dock button:hover { background: var(--gold-dim); }
.tab-home-bar { height: 22px; flex: none; display: flex; align-items: center; justify-content: center; background: var(--navy-950); }
.tab-home-bar button { width: 120px; height: 5px; border-radius: 4px; border: 0; background: var(--slate-500); cursor: pointer; }
.tab-sheet-bg { position: absolute; inset: 0; z-index: 3000; background: rgba(0,0,0,.45); display: flex; align-items: flex-end; justify-content: center; animation: tabFade .15s; }
@keyframes tabFade { from { opacity: 0; } to { opacity: 1; } }
.tab-sheet { width: min(420px, 90%); margin-bottom: 30px; padding: 16px; display: flex; flex-direction: column; gap: 10px; background: var(--slate-800); border: 1px solid rgba(212,175,55,.4); border-radius: 18px; animation: tabPage .18s; }
.tab-cc { position: absolute; top: 40px; right: 12px; width: 330px; padding: 16px; display: flex; flex-direction: column; gap: 12px; background: var(--slate-800); border: 1px solid rgba(212,175,55,.4); border-radius: 18px; box-shadow: 0 18px 40px rgba(0,0,0,.5); }
.tab-cc-l { display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: var(--muted); } .tab-cc-l input[type=range] { accent-color: var(--gold); }
@media (max-width: 900px) { .tab-widgets { grid-template-columns: 1fr; } }
`;
