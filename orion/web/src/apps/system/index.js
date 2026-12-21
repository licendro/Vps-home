// Utilitaires du poste Orion OS : Paramètres, Recherche globale, Calculatrice, Minuteur & chronomètre.
import { registerApp } from '../../registry.js';
import { html, useState, useEffect, useRef, Page, Card, Field, Select, Check, Button, Input, Badge, Empty, Icon, rpc, fmtMoney, visibleAppsOf } from './kit.js';
import { usePrefs, WALLPAPERS, beep } from '../../shells/osprefs.js';

const PC_WEB = ['pc', 'web'];

// ---------------------------------------------------------------------------------------------
function SettingsApp({ session }) {
  const [p, set] = usePrefs();
  const apps = visibleAppsOf(session).filter((a) => !a.hidden && a.desktop !== false);
  const toggleIcon = (id, on) => set({ hiddenIcons: on ? p.hiddenIcons.filter((x) => x !== id) : [...p.hiddenIcons, id] });
  return html`<${Page} title="Paramètres" sub="Préférences de ce poste (enregistrées localement).">
    <div class="grid c2">
      <${Card} title="Apparence">
        <${Field} label="Fond d'écran"><div class="row wrap" style="gap:8px">${Object.entries(WALLPAPERS).map(([k, w]) => html`<button class=${'os-wp' + (p.wallpaper === k ? ' on' : '')} style=${`background:${w.css}`} title=${w.label} onClick=${() => set({ wallpaper: k })}><span>${w.label}</span></button>`)}</div></${Field}>
        <${Field} label="Taille des icônes du bureau"><${Select} value=${p.iconSize} onChange=${(e) => set({ iconSize: e.currentTarget.value })} options=${[{ value: 'sm', label: 'Petites' }, { value: 'md', label: 'Normales' }, { value: 'lg', label: 'Grandes' }]} /></${Field}>
        <${Check} label="Horloge sur 24 h" checked=${p.clock24} onChange=${(v) => set({ clock24: v })} />
        <${Check} label="Sons de l'interface" checked=${p.sounds} onChange=${(v) => set({ sounds: v })} />
      </${Card}>
      <${Card} title="Sécurité">
        <${Field} label="Verrouillage automatique" hint="Écran de veille après inactivité (Ctrl+L pour verrouiller tout de suite).">
          <${Select} value=${String(p.lockMin)} onChange=${(e) => set({ lockMin: Number(e.currentTarget.value) })} options=${[0, 2, 5, 10, 15, 30].map((m) => ({ value: String(m), label: m ? `Après ${m} min` : 'Jamais' }))} />
        </${Field}>
        <h4 style="margin:12px 0 6px">Raccourcis clavier</h4>
        <div class="col" style="gap:4px;font-size:12.5px">
          ${[['Ctrl + Espace', 'Menu ORION'], ['Ctrl + K', 'Recherche globale'], ['Ctrl + L', 'Verrouiller le poste'], ['Ctrl + D', 'Afficher le bureau'], ['Ctrl + Q', 'Fermer la fenêtre active'], ['Alt + &darr; / &uarr;', 'Fenêtre suivante']].map(([k, v]) => html`<div class="row between"><code class="mono">${k}</code><span class="faint">${v}</span></div>`)}
        </div>
      </${Card}>
    </div>
    <${Card} title="Icônes du bureau">
      <div class="grid c3">${apps.map((a) => html`<${Check} label=${a.title} checked=${!p.hiddenIcons.includes(a.id)} onChange=${(v) => toggleIcon(a.id, v)} />`)}</div>
    </${Card}>
  </${Page}>`;
}

// ---------------------------------------------------------------------------------------------
const KIND = { company: ['Entreprise', 'building'], person: ['Personne', 'user'], investigation: ['Enquête', 'folder'], warrant: ['Mandat', 'gavel'], app: ['Application', 'grid'] };
function SearchApp({ params = {}, open, session }) {
  const [q, setQ] = useState(params.q || '');
  const [res, setRes] = useState(null);
  const [sel, setSel] = useState(0);
  const inp = useRef(null);
  useEffect(() => { inp.current && inp.current.focus(); }, [params._t]);
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) { setRes(null); return; }
    const apps = visibleAppsOf(session).filter((a) => !a.hidden && a.title.toLowerCase().includes(term.toLowerCase())).slice(0, 5)
      .map((a) => ({ kind: 'app', label: a.title, sub: 'Ouvrir l\'application', app: a.id, params: {} }));
    setRes(apps);
    const t = setTimeout(() => rpc('search.global', { q: term }).then((r) => setRes([...apps, ...r])).catch(() => {}), 250);
    return () => clearTimeout(t);
  }, [q]);
  const go = (r) => r && open && open(r.app, r.params);
  const key = (e) => {
    if (!res) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(res.length - 1, s + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    if (e.key === 'Enter') go(res[sel]);
  };
  return html`<div class="col" style="padding:16px;gap:10px">
    <div class="row" style="gap:8px"><${Icon} name="search" /><input ref=${inp} class="input grow" style="font-size:16px" placeholder="Entreprise, personne, n° d'enquête, n° de mandat, application…" value=${q} onInput=${(e) => { setQ(e.currentTarget.value); setSel(0); }} onKeyDown=${key} /></div>
    ${!res ? html`<${Empty} icon="search" text="Tapez au moins 2 caractères." />` : !res.length ? html`<${Empty} text="Aucun résultat." />`
      : html`<div class="list">${res.map((r, i) => html`<div class=${'item' + (i === sel ? ' on' : '')} onMouseEnter=${() => setSel(i)} onClick=${() => go(r)}>
        <div class="row" style="gap:10px"><${Icon} name=${KIND[r.kind][1]} /><div class="grow"><b>${r.label}</b><div class="faint" style="font-size:12px">${r.sub}</div></div><${Badge}>${KIND[r.kind][0]}</${Badge}></div></div>`)}</div>`}
  </div>`;
}

// ---------------------------------------------------------------------------------------------
const SAFE = /^[\d+\-*/().,%\s]*$/;
export function evalExpr(expr) {
  const e = String(expr).replace(/,/g, '.').replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
  if (!SAFE.test(expr) || !e.trim()) return null;
  try { const v = Function(`"use strict";return (${e})`)(); return Number.isFinite(v) ? Math.round(v * 1e8) / 1e8 : null; } catch { return null; }
}
function CalcApp() {
  const [expr, setExpr] = useState('');
  const [hist, setHist] = useState([]);
  const [base, setBase] = useState('');
  const [rate, setRate] = useState('20');
  const val = evalExpr(expr);
  const press = (k) => {
    if (k === 'C') return setExpr('');
    if (k === '⌫') return setExpr((x) => x.slice(0, -1));
    if (k === '=') { if (val !== null) { setHist((h) => [`${expr} = ${val}`, ...h].slice(0, 12)); setExpr(String(val)); } return; }
    setExpr((x) => x + k);
  };
  const keys = ['C', '⌫', '%', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '(', ')'];
  const b = Number(base) || 0, r = Number(String(rate).replace(',', '.')) || 0;
  return html`<div class="grid c2" style="padding:14px;gap:14px">
    <${Card} title="Calculatrice">
      <input class="input mono" style="font-size:20px;text-align:right" value=${expr} onInput=${(e) => setExpr(e.currentTarget.value)} onKeyDown=${(e) => e.key === 'Enter' && press('=')} />
      <div class="mono faint" style="text-align:right;min-height:20px;margin:4px 0 8px">${val !== null && expr ? '= ' + val.toLocaleString('fr-FR') : ''}</div>
      <div class="os-calc">${keys.map((k) => html`<button class="btn" onClick=${() => press(k)}>${k}</button>`)}<button class="btn primary" style="grid-column:span 4" onClick=${() => press('=')}>=</button></div>
      ${hist.length ? html`<div class="faint mono" style="font-size:12px;margin-top:8px">${hist.map((h) => html`<div>${h}</div>`)}</div>` : null}
    </${Card}>
    <${Card} title="Calcul fiscal rapide">
      <${Field} label="Montant ($)"><${Input} type="number" value=${base} onInput=${(e) => setBase(e.currentTarget.value)} /></${Field}>
      <${Field} label="Taux (%)"><${Input} value=${rate} onInput=${(e) => setRate(e.currentTarget.value)} /></${Field}>
      <div class="col" style="gap:6px;margin-top:8px">
        <div class="row between"><span>Montant de la taxe / amende</span><b class="num gold">${fmtMoney(b * r / 100)}</b></div>
        <div class="row between"><span>Montant + taxe</span><b class="num">${fmtMoney(b * (1 + r / 100))}</b></div>
        <div class="row between"><span>Net après prélèvement</span><b class="num">${fmtMoney(b * (1 - r / 100))}</b></div>
      </div>
    </${Card}>
  </div>`;
}

// ---------------------------------------------------------------------------------------------
const pad = (n) => String(n).padStart(2, '0');
const hms = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };
function TimerApp() {
  const [now, setNow] = useState(Date.now());
  const [chrono, setChrono] = useState({ start: null, acc: 0, laps: [] });
  const [min, setMin] = useState('5');
  const [end, setEnd] = useState(null);
  const rang = useRef(false);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, []);
  const cur = chrono.acc + (chrono.start ? now - chrono.start : 0);
  const left = end ? end - now : 0;
  useEffect(() => {
    if (end && left <= 0 && !rang.current) { rang.current = true; beep(880, 200); setTimeout(() => beep(660, 300), 260); }
  }, [end, left <= 0]);
  return html`<div class="grid c2" style="padding:14px;gap:14px">
    <${Card} title="Chronomètre">
      <div class="mono" style="font-size:38px;text-align:center;margin:10px 0">${hms(cur)}</div>
      <div class="row center" style="gap:8px;justify-content:center">
        ${chrono.start ? html`<${Button} onClick=${() => setChrono((c) => ({ ...c, acc: cur, start: null }))}>Pause</${Button}>` : html`<${Button} kind="primary" onClick=${() => setChrono((c) => ({ ...c, start: Date.now() }))}>Démarrer</${Button}>`}
        <${Button} disabled=${!chrono.start} onClick=${() => setChrono((c) => ({ ...c, laps: [cur, ...c.laps].slice(0, 20) }))}>Tour</${Button}>
        <${Button} kind="ghost" onClick=${() => setChrono({ start: null, acc: 0, laps: [] })}>Remise à zéro</${Button}>
      </div>
      ${chrono.laps.length ? html`<div class="mono faint" style="margin-top:10px;font-size:12px">${chrono.laps.map((l, i) => html`<div>Tour ${chrono.laps.length - i} — ${hms(l)}</div>`)}</div>` : null}
    </${Card}>
    <${Card} title="Minuteur" actions=${end && left <= 0 ? html`<${Badge} tone="bad">Terminé</${Badge}>` : null}>
      <div class=${'mono' + (end && left <= 0 ? ' bad' : '')} style="font-size:38px;text-align:center;margin:10px 0">${end ? hms(left) : hms(Number(min) * 60000)}</div>
      <div class="row" style="gap:8px;justify-content:center">
        <${Select} value=${min} onChange=${(e) => setMin(e.currentTarget.value)} options=${[1, 2, 5, 10, 15, 20, 30, 45, 60].map((m) => ({ value: String(m), label: `${m} min` }))} />
        ${end ? html`<${Button} kind="ghost" onClick=${() => setEnd(null)}>Arrêter</${Button}>` : html`<${Button} kind="primary" onClick=${() => { rang.current = false; setEnd(Date.now() + Number(min) * 60000); }}>Lancer</${Button}>`}
      </div>
      <div class="faint" style="font-size:12px;margin-top:10px;text-align:center">Pratique pour les délais de contrôle et les mises en demeure.</div>
    </${Card}>
  </div>`;
}

registerApp({ id: 'system.search', title: 'Recherche', icon: 'search', group: 'system', need: 'mcca', devices: PC_WEB, component: SearchApp, order: 1, size: [720, 520] });
registerApp({ id: 'system.calc', title: 'Calculatrice', icon: 'scale', group: 'system', need: 'any', devices: PC_WEB, component: CalcApp, order: 90, size: [820, 520] });
registerApp({ id: 'system.timer', title: 'Minuteur & chrono', icon: 'clock', group: 'system', need: 'any', devices: PC_WEB, component: TimerApp, order: 91, size: [780, 460] });
registerApp({ id: 'system.settings', title: 'Paramètres', icon: 'settings', group: 'system', need: 'any', devices: PC_WEB, component: SettingsApp, order: 99, size: [900, 640] });
