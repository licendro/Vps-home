// Site web (VPS) : connexion, puis portail (barre latérale) ; les agents M.C.C.A peuvent basculer en « Orion OS ».
import { html, useState, useEffect, SessionContext, Icon, Button, Field, Input, cx, Toasts, ConfirmHost, Loading } from '../ui/kit.js';
import { Seal } from '../ui/icons.js';
import { visibleApps, getApp, GROUPS } from '../registry.js';
import { NetBadge, NotificationBell, parseLink, useSessionLoader } from './common.js';
import { webLogin, webLogout, auth, onAuthLost } from '../api.js';
import { OrionOS } from './os.js';

export function WebRoot() {
  const [logged, setLogged] = useState(!!auth.token);
  useEffect(() => onAuthLost(() => setLogged(false)), []);
  return logged ? html`<${Portal} onLogout=${() => { webLogout(); setLogged(false); }} />` : html`<${Login} onDone=${() => setLogged(true)} />`;
}

function Login({ onDone }) {
  const [handle, setHandle] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await webLogin(handle.trim(), pw); onDone(); } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return html`<div class="login-bg"><form class="login-card" onSubmit=${submit}>
    <div class="row" style="gap:14px"><${Seal} size=${58} /><div><div class="classif">SECURE GOV-NET</div><div style="font:600 22px var(--font-serif)">Portail du Gouvernement</div><div class="muted" style="font-size:12.5px">État de San Andreas · Accès réservé</div></div></div>
    <${Field} label="Identifiant"><${Input} value=${handle} onInput=${(e) => setHandle(e.currentTarget.value)} autoComplete="username" placeholder="prenom.nom" required /></${Field}>
    <${Field} label="Mot de passe" hint="Le mot de passe se choisit en jeu : tablette → Mon compte → Accès au site."><${Input} type="password" value=${pw} onInput=${(e) => setPw(e.currentTarget.value)} autoComplete="current-password" required /></${Field}>
    ${err ? html`<div class="alert bad">${err}</div>` : null}
    <${Button} kind="primary" busy=${busy} type="submit" style="justify-content:center;height:38px">Se connecter</${Button}>
    <div class="faint" style="font-size:11.5px;text-align:center">Toute connexion est journalisée. Usage frauduleux passible de poursuites.</div>
  </form></div>`;
}

function Portal({ onLogout }) {
  const s = useSessionLoader();
  const [cur, setCur] = useState(null);
  const [osMode, setOsMode] = useState(false);
  const [nav, setNav] = useState(false);
  if (s.loading) return html`<${Loading} text="Ouverture de la session…" />`;
  if (s.error) return html`<div class="login-bg"><div class="login-card"><div class="alert bad">${s.error}</div><${Button} onClick=${onLogout}>Retour</${Button}></div></div>`;
  const session = { ...s.data, refresh: s.reload };
  const apps = visibleApps(session);
  if (osMode) return html`<${OrionOS} session=${session} onExit=${() => setOsMode(false)} />`;
  const open = (appId, params = {}) => { const a = getApp(appId); if (a && apps.includes(a)) { setCur({ appId, params: { ...params, _t: Date.now() } }); setNav(false); } };
  const ctx = { ...session, openApp: open };
  const groups = {};
  for (const a of apps) if (!a.hidden) (groups[a.group] = groups[a.group] || []).push(a);
  const A = cur ? getApp(cur.appId) : apps[0];
  const params = cur ? cur.params : {};

  return html`<${SessionContext.Provider} value=${ctx}><div class="web">
    <header class="web-top">
      <button class="btn ghost sm web-burger" onClick=${() => setNav(!nav)}><${Icon} name="menu" /></button>
      <${Seal} size=${30} /><div><div class="classif" style="font-size:9.5px">SECURE GOV-NET</div><div style="font:600 15px var(--font-serif)">Portail du Gouvernement</div></div>
      <div class="grow"></div>
      <${NetBadge} network=${session.network} />
      ${session.role.mcca || session.role.governor ? html`<${Button} size="sm" icon="monitor" onClick=${() => setOsMode(true)}>Orion OS</${Button}>` : null}
      <${NotificationBell} unread=${session.unread} onOpenLink=${(l) => { const p = parseLink(l); if (p) open(p.appId, p.params); }} />
      <span style="font-size:13px"><b>${session.role.name}</b></span>
      <${Button} size="sm" kind="ghost" icon="logout" onClick=${onLogout}>Quitter</${Button}>
    </header>
    <div class="web-main">
      <nav class=${cx('web-nav', nav && 'open')}>${Object.entries(groups).map(([g, list]) => html`<div class="web-g">${GROUPS[g] || g}</div>${list.map((a) => html`<button class=${cx('web-i', A && A.id === a.id && 'on')} onClick=${() => open(a.id)}><${Icon} name=${a.icon} /><span>${a.title}</span></button>`)}`)}</nav>
      <main class="web-body">${A ? html`<${A.component} key=${A.id} params=${params} open=${open} close=${() => setCur(null)} session=${ctx} />` : html`<div class="empty">Aucune application disponible pour votre compte.</div>`}</main>
    </div>
    <${Toasts} /><${ConfirmHost} />
  </div></${SessionContext.Provider}>`;
}

export const WEB_CSS = `
.login-bg { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; padding: 16px; background: radial-gradient(1000px 600px at 50% 30%, #15284A, var(--navy-950)); }
.login-card { width: min(430px, 100%); display: flex; flex-direction: column; gap: 14px; padding: 26px; background: var(--panel); border: 1px solid rgba(212, 175, 55, .4); border-top: 4px solid var(--gold); border-radius: 10px; box-shadow: var(--shadow); }
.web { position: fixed; inset: 0; display: flex; flex-direction: column; background: var(--bg); }
.web-top { height: 54px; flex: none; display: flex; align-items: center; gap: 12px; padding: 0 16px; background: var(--navy-950); border-bottom: 2px solid var(--gold); }
.web-main { flex: 1; display: flex; min-height: 0; }
.web-nav { width: 250px; flex: none; overflow: auto; padding: 10px 8px; border-right: 1px solid var(--line); background: var(--bg-2); }
.web-g { font: 700 10.5px var(--font-mono); letter-spacing: .12em; color: var(--gold); text-transform: uppercase; padding: 12px 10px 5px; }
.web-i { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 10px; background: none; border: 0; border-radius: 6px; color: var(--muted); cursor: pointer; text-align: left; }
.web-i:hover { background: rgba(255, 255, 255, .04); color: var(--text); } .web-i.on { background: var(--gold-dim); color: var(--text); box-shadow: inset 3px 0 0 var(--gold); }
.web-body { flex: 1; overflow: auto; min-width: 0; }
.web-burger { display: none; }
@media (max-width: 860px) { .web-burger { display: inline-flex; } .web-nav { position: fixed; top: 54px; bottom: 0; left: 0; z-index: 3000; transform: translateX(-100%); transition: transform .2s; } .web-nav.open { transform: none; } }
`;
