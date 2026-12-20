// Domaine « devices » : écran DUI du poste (?mode=screen) et 2ᵉ écran visiteur (?mode=mirror).
// Ces pages tournent dans un DUI (texture en jeu) : AUCUN appel serveur, elles affichent uniquement ce que le
// client Lua leur envoie par SendDuiMessage. Le 2ᵉ écran n'affiche que des contenus publics de la liste blanche.
import { html, useState, useEffect, fmtMoney, fmtDate, fmtDateTime } from '../ui/kit.js';
import { Seal } from '../ui/icons.js';

const CSS = `
.dui { position: fixed; inset: 0; overflow: hidden; background: #000; color: var(--text); font-family: var(--font); user-select: none; }
.dui-black { position: fixed; inset: 0; background: #000; }
.dui-screen { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 22px;
  background: radial-gradient(ellipse at center, var(--navy-850) 0%, var(--navy-950) 75%); }
.dui-screen .t { font: 700 46px var(--font-serif); letter-spacing: .04em; color: var(--white); }
.dui-screen .s { font: 600 22px var(--font-mono); letter-spacing: .18em; color: var(--gold); }
.dui-screen .a { font-size: 28px; color: var(--muted); }
.dui-screen .c { position: absolute; bottom: 26px; right: 34px; font: 600 26px var(--font-mono); color: var(--faint); }
.dui-screen .l { position: absolute; bottom: 26px; left: 34px; font: 600 18px var(--font-mono); color: var(--faint); letter-spacing: .14em; }
.dui-screen.idle .t { opacity: .55; }
.dui-band { position: absolute; top: 0; left: 0; right: 0; height: 46px; display: flex; align-items: center; gap: 14px; padding: 0 26px;
  background: var(--navy-900); border-bottom: 2px solid var(--gold); font: 600 16px var(--font-mono); letter-spacing: .16em; color: var(--gold); }
.mir { position: absolute; inset: 0; display: flex; flex-direction: column; background: var(--paper); color: var(--ink); }
.mir-head { display: flex; align-items: center; gap: 18px; padding: 22px 40px; background: var(--navy-900); color: var(--white); border-bottom: 4px solid var(--gold); }
.mir-head .k { font: 600 15px var(--font-mono); letter-spacing: .2em; color: var(--gold); }
.mir-head .h { font: 700 34px var(--font-serif); }
.mir-body { flex: 1; padding: 34px 48px; overflow: hidden; }
.mir-kv { display: grid; grid-template-columns: minmax(220px, 34%) 1fr; gap: 14px 26px; font-size: 26px; }
.mir-kv dt { color: var(--slate-500); }
.mir-kv dd { margin: 0; font-weight: 600; font-variant-numeric: tabular-nums; }
.mir-text { margin-top: 26px; font-size: 22px; line-height: 1.45; white-space: pre-wrap; }
.mir-foot { padding: 14px 40px; font: 600 14px var(--font-mono); letter-spacing: .14em; color: var(--slate-500); border-top: 1px solid rgba(0,0,0,.12); }
.mirror-preview { position: relative; width: 100%; aspect-ratio: 16 / 9; border: 1px solid var(--line-strong); border-radius: var(--radius); overflow: hidden; background: #000; }
.mirror-preview .mir-head { padding: 10px 16px; gap: 10px } .mirror-preview .mir-head .h { font-size: 16px } .mirror-preview .mir-head .k { font-size: 9px }
.mirror-preview .mir-body { padding: 12px 18px } .mirror-preview .mir-kv { font-size: 12px; gap: 5px 12px } .mirror-preview .mir-text { font-size: 11px; margin-top: 10px }
.mirror-preview .mir-foot { padding: 6px 16px; font-size: 8px }
`;

/** Libellés lisibles des champs publics usuels (les domaines renvoient des objets simples). */
const LABELS = {
  number: 'Référence', company: 'Entreprise', label: 'Entreprise', job_label: 'Entreprise', name: 'Nom', statut: 'Statut juridique', sector: 'Secteur',
  status: 'Statut', state: 'État', motif: 'Motif', reason: 'Motif', week: 'Semaine', revenue: "Chiffre d'affaires", charges: 'Charges',
  taxable: 'Base imposable', tax: 'Impôt', surcharge: 'Majoration', total: 'Total', amount: 'Montant', weeks: 'Durée (semaines)',
  due_at: 'Échéance', decided_at: 'Décision du', paid_at: 'Payé le', created_at: 'Émis le', declared_at: 'Déclaré le', registered_at: 'Immatriculée le',
  address: 'Adresse', phone: 'Téléphone', lawyer: 'Représentant', rate: 'Taux', late: 'En retard', overdue: 'Délai dépassé', title: 'Objet',
};
const MONEY = /^(revenue|charges|taxable|tax|surcharge|total|amount|deductible|nondeductible|donation|amount_proposed|amount_requested|balance)$/;
const HIDDEN = new Set(['header', 'body', 'html', 'text', 'id']);

function fmtValue(k, v) {
  if (v === null || v === undefined || v === '') return '—';
  if (typeof v === 'boolean') return v ? 'Oui' : 'Non';
  if (MONEY.test(k) && Number.isFinite(Number(v))) return fmtMoney(v);
  if (/_at$/.test(k) && Number(v) > 1e11) return fmtDate(Number(v));
  if (k === 'rate' && Number.isFinite(Number(v))) return `${Number(v) <= 1 ? Math.round(Number(v) * 1000) / 10 : v} %`;
  if (typeof v === 'object') return Array.isArray(v) ? v.map((x) => (typeof x === 'object' ? JSON.stringify(x) : String(x))).join(', ') : '';
  return String(v);
}

const KIND_TITLES = {
  tax_summary: "Résumé d'imposition", company_public: 'Fiche publique entreprise', subsidy_notice: 'Avis de subvention',
  sanction: 'Avis de sanction', notice: 'Mise en demeure', document: 'Document officiel',
};

/** Rendu officiel d'un contenu projeté (utilisé par le 2ᵉ écran et l'aperçu dans Orion OS). */
export function MirrorView({ kind, data }) {
  const d = data && typeof data === 'object' ? data : {};
  const entries = Object.entries(d).filter(([k, v]) => !HIDDEN.has(k) && (typeof v !== 'object' || v === null || Array.isArray(v)));
  const text = typeof d.text === 'string' ? d.text : typeof d.body === 'string' ? d.body : '';
  const head = d.header && typeof d.header === 'object' ? d.header : {};
  return html`<div class="mir">
    <div class="mir-head"><${Seal} size=${58} /><div>
      <div class="k">${head.gov || 'GOUVERNEMENT DE SAN ANDREAS'} · ${head.department || 'DEPARTMENT OF THE TREASURY'}</div>
      <div class="h">${d.title && typeof d.title === 'string' ? d.title : KIND_TITLES[kind] || 'Information'}</div>
    </div></div>
    <div class="mir-body">
      <dl class="mir-kv">${entries.filter(([k]) => k !== 'title').slice(0, 14).map(([k, v]) => html`<dt>${LABELS[k] || k.replace(/_/g, ' ')}</dt><dd>${fmtValue(k, v)}</dd>`)}</dl>
      ${text ? html`<div class="mir-text">${text.replace(/<[^>]*>/g, ' ').slice(0, 1800)}</div>` : null}
    </div>
    <div class="mir-foot">DOCUMENT PUBLIC · ÉCRAN VISITEUR · ${fmtDateTime(Date.now())}</div>
  </div>`;
}

/** Messages SendDuiMessage : objet ou chaîne JSON selon la version du client. */
function useDuiMessages(onMsg) {
  useEffect(() => {
    const h = (e) => {
      let d = e.data;
      if (typeof d === 'string') { try { d = JSON.parse(d); } catch { return; } }
      if (d && typeof d === 'object') onMsg(d);
    };
    window.addEventListener('message', h);
    return () => window.removeEventListener('message', h);
  }, []);
}

function useStyle() {
  useEffect(() => {
    const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    document.body.style.background = '#000';
    return () => s.remove();
  }, []);
}

function useClock() {
  const [t, setT] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setT(Date.now()), 15000); return () => clearInterval(i); }, []);
  return new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

/** Écran du prop PC vu par les autres joueurs (?mode=screen). */
export function PcScreen() {
  useStyle();
  const clock = useClock();
  const [st, setSt] = useState({ active: false, agent: '', label: new URLSearchParams(location.search).get('label') || '', off: false });
  useDuiMessages((d) => { if (d.type === 'state') setSt((s) => ({ ...s, ...d })); });
  if (st.off) return html`<div class="dui-black"></div>`;
  return html`<div class="dui"><div class=${st.active ? 'dui-screen' : 'dui-screen idle'}>
    <div class="dui-band">SECURE GOV-NET // LEVEL 3 CLEARANCE</div>
    <${Seal} size=${210} />
    <div class="t">ORION OS</div>
    ${st.active
      ? html`<div class="s">SESSION EN COURS</div><div class="a">${st.agent ? 'Agent ' + st.agent : 'Agent habilité'}</div>`
      : html`<div class="s">EN VEILLE</div><div class="a">Poste réservé au Pôle Finance — M.C.C.A</div>`}
    <div class="l">${st.label || 'POSTE ORION OS'}</div>
    <div class="c">${clock}</div>
  </div></div>`;
}

/** 2ᵉ écran visiteur (?mode=mirror) : n'affiche QUE des contenus de la liste blanche ; noir quand masqué. */
export function MirrorScreen() {
  useStyle();
  const [st, setSt] = useState({ hidden: true, kind: null, data: null });
  useDuiMessages((d) => {
    if (d.type === 'mirror') setSt({ hidden: !!d.hidden, kind: d.kind || null, data: d.data || null });
    else if (d.type === 'hide') setSt({ hidden: true, kind: null, data: null });
  });
  if (st.hidden) return html`<div class="dui-black"></div>`;
  if (!st.kind) {
    return html`<div class="dui"><div class="dui-screen idle"><${Seal} size=${190} /><div class="t">GOUVERNEMENT</div><div class="s">ÉCRAN VISITEUR</div></div></div>`;
  }
  return html`<div class="dui"><${MirrorView} kind=${st.kind} data=${st.data} /></div>`;
}

export const MIRROR_CSS = CSS;
