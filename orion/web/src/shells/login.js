// Écran d'auto-authentification en jeu : « SECURE GOV-NET // ENCRYPTED ».
// L'identifiant et le jeton se remplissent tout seuls (~1,2 s) pendant que la session s'ouvre réellement.
import { html, useState, useEffect } from '../ui/kit.js';
import { Seal } from '../ui/icons.js';

export function AutoAuth({ name = '', handle = '', ready, onDone, variant = 'os' }) {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [phase, setPhase] = useState('type');
  const token = useState(() => Array.from({ length: 24 }, () => '0123456789ABCDEF'[Math.floor(Math.random() * 16)]).join(''))[0];
  const id = handle || 'agent';
  useEffect(() => {
    const total = 1200, steps = id.length + token.length, dt = Math.max(12, Math.floor(total / steps));
    let i = 0;
    const t = setInterval(() => {
      i++;
      if (i <= id.length) setA(i); else setB(i - id.length);
      if (i >= steps) { clearInterval(t); setPhase('verify'); }
    }, dt);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    // Le passage à « ok » relance cet effet : le délai doit donc être posé dans la phase « ok » (sinon il est annulé).
    if (phase === 'verify' && ready) { setPhase('ok'); return undefined; }
    if (phase === 'ok') { const t = setTimeout(onDone, 380); return () => clearTimeout(t); }
    return undefined;
  }, [phase, ready]);
  return html`<div class=${'aa ' + variant}><div class="aa-card">
    <${Seal} size=${76} />
    <div class="classif" style="font-size:12px">SECURE GOV-NET // ENCRYPTED</div>
    <div class="aa-t">${variant === 'tablet' ? 'U.S. FIELD OPERATIONS TERMINAL' : 'ORION OS — AUTHENTIFICATION'}</div>
    <div class="aa-f"><span>IDENTIFIANT</span><code>${id.slice(0, a)}${phase === 'type' && a < id.length ? html`<i class="aa-c"></i>` : null}</code></div>
    <div class="aa-f"><span>JETON</span><code>${'•'.repeat(b)}${phase === 'type' && a >= id.length ? html`<i class="aa-c"></i>` : null}</code></div>
    <div class="aa-s">${phase === 'type' ? 'Saisie sécurisée…' : phase === 'verify' ? html`<span class="spinner" style="width:12px;height:12px"></span> Vérification de l'habilitation…` : html`<span class="ok">✔ Accès autorisé${name ? ' — ' + name : ''}</span>`}</div>
  </div></div>`;
}

export const AUTH_CSS = `
.aa { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; background: radial-gradient(900px 600px at 50% 40%, #13243F, var(--navy-950) 75%); z-index: 9000; }
.aa.tablet { background: transparent; }
.aa.tablet .aa-card { box-shadow: 0 0 0 14px #05090F, 0 30px 80px rgba(0, 0, 0, .7); }
.aa-card { width: 440px; display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 30px 30px 22px; background: rgba(16, 29, 51, .96); border: 1px solid rgba(212, 175, 55, .45); border-radius: 12px; }
.aa-t { font: 600 15px var(--font-serif); letter-spacing: .06em; }
.aa-f { width: 100%; display: grid; grid-template-columns: 96px 1fr; align-items: center; gap: 10px; }
.aa-f span { font: 700 10.5px var(--font-mono); letter-spacing: .12em; color: var(--muted); }
.aa-f code { display: block; height: 34px; line-height: 34px; padding: 0 10px; background: var(--navy-950); border: 1px solid var(--line-strong); border-radius: 5px; font: 14px var(--font-mono); color: var(--gold); letter-spacing: .08em; overflow: hidden; white-space: nowrap; }
.aa-c { display: inline-block; width: 8px; height: 16px; background: var(--gold); vertical-align: middle; animation: blink .7s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }
.aa-s { height: 20px; display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--muted); }
`;
