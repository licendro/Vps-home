// Point d'entrée de l'interface Orion (même bundle en jeu et sur le site).
//   En jeu (NUI)      : attend { action: 'open', shell: 'os' | 'tablet', app? } du client Lua ; { action: 'close' }.
//   App lb-tablet     : ?embed=1&group=citizen,business&app=<id>  -> tablette sans cadre (groupes / app de départ).
//   DUI écran du PC   : ?mode=screen       -> PcScreen   (domaine devices)
//   DUI 2ᵉ écran      : ?mode=mirror       -> MirrorScreen (domaine devices)
//   Site web          : portail avec connexion.
import './ui/theme.css';
import { html, render, useState, useEffect, Loading, Button } from './ui/kit.js';
import './apps/index.js';
import { inGame, nui } from './api.js';
import { OrionOS, OS_CSS } from './shells/os.js';
import { OrionTablet, TABLET_CSS } from './shells/tablet.js';
import { WebRoot, WEB_CSS } from './shells/web.js';
import { AutoAuth, AUTH_CSS } from './shells/login.js';
import { PcScreen, MirrorScreen } from './shells/mirror.js';
import { useSessionLoader } from './shells/common.js';

const style = document.createElement('style');
style.textContent = OS_CSS + TABLET_CSS + WEB_CSS + AUTH_CSS + `
.embed .tab-frame { position: fixed; inset: 0; } .embed .tab { width: 100%; height: 100%; border: 0; border-radius: 0; box-shadow: none; }
.embed .tab-home-bar { display: none; } .embed .tab { animation: none; }`;
document.head.appendChild(style);

const params = new URLSearchParams(location.search);
const mode = params.get('mode');

/** Session en jeu : animation d'auto-authentification pendant l'ouverture réelle de la session. */
function GameSession({ shell, app, groups, onExit }) {
  const s = useSessionLoader();
  const [authed, setAuthed] = useState(false);
  if (s.error) return html`<div class="aa"><div class="aa-card"><div class="alert bad">${s.error}</div><${Button} onClick=${onExit}>Fermer</${Button}></div></div>`;
  if (!authed) return html`<${AutoAuth} variant=${shell === 'os' ? 'os' : 'tablet'} name=${s.data ? s.data.role.name : ''} handle=${s.data ? s.data.account.handle : ''} ready=${!!s.data} onDone=${() => setAuthed(true)} />`;
  const session = { ...s.data, refresh: s.reload };
  return shell === 'os' ? html`<${OrionOS} session=${session} onExit=${onExit} />` : html`<${OrionTablet} session=${session} onExit=${onExit} initialApp=${app} groups=${groups} />`;
}

function GameRoot() {
  const [open, setOpen] = useState(null); // { shell, app, key }
  useEffect(() => {
    const onMsg = (e) => {
      const d = e.data || {};
      if (d.action === 'open') setOpen({ shell: d.shell === 'os' ? 'os' : 'tablet', app: d.app || null, groups: d.group ? String(d.group).split(',') : null, key: Date.now() });
      else if (d.action === 'close') setOpen(null);
    };
    window.addEventListener('message', onMsg);
    const onKey = (e) => {
      if (e.key !== 'Escape' || !open) return;
      // Fenêtre, menu, écran verrouillé ou appli ouverte sur la tablette : Échap y est traité localement.
      if (document.querySelector('.modal-bg, .os-menu, .os-ctx, .os-lock, .tab-sheet-bg') || document.querySelector('.tab[data-depth]:not([data-depth="0"])')) return;
      exit();
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('message', onMsg); window.removeEventListener('keydown', onKey); };
  }, [open]);
  const exit = () => { setOpen(null); nui('close'); };
  if (!open) return null;
  return html`<${GameSession} key=${open.key} shell=${open.shell} app=${open.app} groups=${open.groups} onExit=${exit} />`;
}

/** App de tablette (lb-tablet sur le serveur ; fw-phone / lastgate gérés aussi) : la tablette du joueur affiche directement une app Orion. */
function EmbedRoot() {
  const s = useSessionLoader();
  // fw-phone garde la page chargée entre deux ouvertures : on recharge la session (droits, compteurs) à chaque retour.
  useEffect(() => {
    const hook = () => { if (window.FwApp && window.FwApp.on) window.FwApp.on('show', () => s.reload && s.reload()); };
    if (window.FwApp) hook(); else document.addEventListener('fwapp:loaded', hook, { once: true });
  }, []);
  if (s.loading) return html`<${Loading} />`;
  if (s.error) return html`<div class="alert bad" style="margin:20px">${s.error}</div>`;
  return html`<${OrionTablet} session=${{ ...s.data, device: 'tablet', refresh: s.reload }} initialApp=${params.get('app')} groups=${params.get('group') ? params.get('group').split(',') : null} embedded onExit=${() => {}} />`;
}

const root = document.getElementById('app');
if (mode === 'screen') render(html`<${PcScreen} />`, root);
else if (mode === 'mirror') render(html`<${MirrorScreen} />`, root);
else if (inGame && params.get('embed')) { document.body.classList.add('embed', 'solid'); render(html`<${EmbedRoot} />`, root); }
else if (inGame) render(html`<${GameRoot} />`, root);
else { document.body.classList.add('solid'); render(html`<${WebRoot} />`, root); }
