// Orion Tablet : « U.S. Field Operations Terminal » (tablette en jeu, fonctions limitées).
import { html, useState, SessionContext, Icon, Button, cx, Toasts, ConfirmHost } from '../ui/kit.js';
import { Seal } from '../ui/icons.js';
import { visibleApps, getApp, GROUPS } from '../registry.js';
import { Clock, NetBadge, NotificationBell, parseLink } from './common.js';

export function OrionTablet({ session, onExit, initialApp, groups: onlyGroups }) {
  // onlyGroups : app lb-tablet limitée à certains groupes (ex. ['citizen'])
  const apps = visibleApps(session).filter((a) => !onlyGroups || onlyGroups.includes(a.group) || a.group === 'system');
  const [stack, setStack] = useState(initialApp && getApp(initialApp) && apps.includes(getApp(initialApp)) ? [{ appId: initialApp, params: {} }] : []);
  const cur = stack[stack.length - 1];
  const open = (appId, params = {}) => { const a = getApp(appId); if (a && apps.includes(a)) setStack((s) => [...s, { appId, params }]); };
  const back = () => setStack((s) => s.slice(0, -1));
  const ctx = { ...session, openApp: open };
  const groups = {};
  for (const a of apps) if (!a.hidden) (groups[a.group] = groups[a.group] || []).push(a);
  const A = cur && getApp(cur.appId);

  return html`<${SessionContext.Provider} value=${ctx}><div class="tab-frame"><div class="tab">
    <div class="tab-top">
      <${Seal} size=${22} /><span class="classif">U.S. FIELD OPERATIONS TERMINAL</span><div class="grow"></div>
      <${NetBadge} network=${session.network} />
      <${NotificationBell} unread=${session.unread} onOpenLink=${(l) => { const p = parseLink(l); if (p) open(p.appId, p.params); }} />
      <${Clock} />
    </div>
    ${A ? html`<div class="tab-bar"><${Button} kind="ghost" size="sm" icon="back" onClick=${back}>Retour</${Button}><b class="grow ellipsis">${A.title}</b><${Button} kind="ghost" size="sm" icon="home" onClick=${() => setStack([])} /></div>
      <div class="tab-body">${html`<${A.component} params=${cur.params} open=${open} close=${back} session=${ctx} />`}</div>`
    : html`<div class="tab-body tab-home">
      <div class="tab-hello"><div><div class="faint" style="font-size:12px">Bienvenue</div><div style="font:600 20px var(--font-serif)">${session.role.name}</div>
        <div class="muted" style="font-size:12.5px">${[session.role.service && session.role.service.label, session.role.boss && 'Direction · ' + session.role.boss.label, session.role.judge && 'Magistrat', session.role.governor && 'Gouverneur'].filter(Boolean).join(' · ') || 'Citoyen'}</div></div></div>
      ${Object.entries(groups).map(([g, list]) => html`<div class="tab-g">${GROUPS[g] || g}</div><div class="tab-grid">${list.map((a) => html`<button class="tab-app" onClick=${() => open(a.id)}><span class="tab-app-i"><${Icon} name=${a.icon} size=${26} /></span><span>${a.title}</span></button>`)}</div>`)}
      ${!apps.length ? html`<div class="empty">Aucune application disponible.</div>` : null}
    </div>`}
    <div class="tab-home-bar"><button onClick=${() => (stack.length ? setStack([]) : onExit())} title=${stack.length ? 'Accueil' : 'Ranger la tablette'}></button></div>
    <${Toasts} /><${ConfirmHost} />
  </div></div></${SessionContext.Provider}>`;
}

export const TABLET_CSS = `
.tab-frame { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; }
.tab { width: min(1180px, 92vw); height: min(780px, 88vh); background: var(--bg); border: 14px solid #05090F; border-radius: 28px; box-shadow: 0 0 0 2px #2A3A55, 0 30px 80px rgba(0, 0, 0, .7); display: flex; flex-direction: column; overflow: hidden; position: relative; }
.tab-top { height: 36px; flex: none; display: flex; align-items: center; gap: 10px; padding: 0 14px; background: var(--navy-950); border-bottom: 1px solid rgba(212, 175, 55, .3); font-size: 12.5px; }
.tab-bar { height: 44px; flex: none; display: flex; align-items: center; gap: 8px; padding: 0 10px; border-bottom: 1px solid var(--line); background: var(--slate-800); }
.tab-body { flex: 1; overflow: auto; }
.tab-home { padding: 18px 22px 40px; background: radial-gradient(900px 500px at 50% 0%, #15284A 0%, var(--bg) 70%); }
.tab-hello { display: flex; align-items: center; gap: 14px; margin-bottom: 8px; }
.tab-g { font: 700 10.5px var(--font-mono); letter-spacing: .14em; color: var(--gold); text-transform: uppercase; margin: 18px 0 8px; }
.tab-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(108px, 1fr)); gap: 10px; }
.tab-app { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 6px; background: rgba(255, 255, 255, .03); border: 1px solid var(--line); border-radius: 14px; color: var(--text); cursor: pointer; font-size: 12px; text-align: center; }
.tab-app:hover { border-color: rgba(212, 175, 55, .5); background: var(--gold-dim); }
.tab-app-i { width: 52px; height: 52px; border-radius: 14px; display: flex; align-items: center; justify-content: center; background: linear-gradient(160deg, var(--slate-700), var(--navy-850)); border: 1px solid rgba(212, 175, 55, .45); color: var(--gold); }
.tab-home-bar { height: 22px; flex: none; display: flex; align-items: center; justify-content: center; background: var(--navy-950); }
.tab-home-bar button { width: 120px; height: 5px; border-radius: 4px; border: 0; background: var(--slate-500); cursor: pointer; }
`;
