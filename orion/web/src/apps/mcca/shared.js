// Éléments partagés des apps M.C.C.A.
import {
  html, useState, useEffect, useRef, useRpc, rpc, Select, Modal, Button, Badge, toast, Empty,
} from '../../ui/kit.js';

export * from '../../ui/kit.js';
export { ProjectButton } from '../devices/project.js';

export const DOC_STATUS = { draft: ['Brouillon', ''], review: ['En relecture', 'gold'], approved: ['Approuvé', 'info'], signed: ['Signé', 'ok'] };
export const INV_STATUS = { open: ['Ouvert', 'info'], active: ['En cours', 'gold'], transmitted: ['Transmis DOJ', 'warn'], redress: ['Redressement', 'warn'], closed: ['Classé', ''] };
export const SANCTION_STATUS = { proposed: ['Proposée', 'warn'], validated: ['À payer', 'gold'], paying: ['Paiement en cours', 'info'], paid: ['Payée', 'ok'], cancelled: ['Annulée', ''] };
export const NOTICE_STATE = { open: ['En cours', 'gold'], done: ['Respectée', 'ok'], failed: ['Non respectée', 'bad'] };
export const LICENCE_STATE = { active: ['Valide', 'ok'], suspended: ['Suspendue', 'warn'], withdrawn: ['Retirée', 'bad'], expired: ['Expirée', ''] };
export const RESULT_TONE = { Conforme: 'ok', Avertissement: 'warn', 'Non conforme': 'bad' };
export const TASK_STATUS = { todo: ['À faire', 'info'], doing: ['En cours', 'gold'], done: ['Terminée', 'ok'], cancelled: ['Annulée', ''] };
export const PRIORITY = { low: ['Basse', ''], normal: ['Normale', 'info'], high: ['Haute', 'bad'] };

/** Valeur AAAA-MM-JJTHH:MM d'un input datetime-local à partir d'un timestamp. */
export function toLocalInput(t, withTime = true) {
  if (!t) return '';
  const d = new Date(Number(t)); const p = (n) => String(n).padStart(2, '0');
  const day = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  return withTime ? `${day}T${p(d.getHours())}:${p(d.getMinutes())}` : day;
}
export const fmtTime = (t) => (t ? new Date(Number(t)).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '');

/** Sélecteur d'entreprise (métiers du jeu). */
export function CompanySelect({ value, onChange, placeholder = 'Choisir une entreprise…', required }) {
  const st = useRpc('jobs.list', {}, []);
  const opts = (st.data || []).map((j) => ({ value: j.name, label: j.label || j.name }));
  return html`<${Select} value=${value || ''} required=${required} placeholder=${placeholder} options=${opts} onChange=${(e) => onChange(e.currentTarget.value)} />`;
}

let agentsCache = null;
/** Liste des agents M.C.C.A (mentions, assignations, relecteurs). */
export function useAgents() {
  const [list, setList] = useState(agentsCache || []);
  useEffect(() => {
    if (agentsCache) return;
    rpc('mcca.agents').then((l) => { agentsCache = l; setList(l); }).catch(() => {});
  }, []);
  return list;
}
export function AgentSelect({ value, onChange, placeholder = '— Aucun —', exclude = [] }) {
  const agents = useAgents();
  return html`<${Select} value=${value || ''} placeholder=${placeholder} options=${agents.filter((a) => !exclude.includes(a.identifier)).map((a) => ({ value: a.identifier, label: `${a.name}${a.grade ? ' — ' + a.grade : ''}` }))}
    onChange=${(e) => onChange(e.currentTarget.value)} />`;
}

/** Recherche d'un personnage (cible d'enquête, note sur une personne). */
export function PersonPicker({ value, label, onChange }) {
  const [q, setQ] = useState('');
  const [res, setRes] = useState([]);
  useEffect(() => {
    if (q.length < 2) { setRes([]); return undefined; }
    const tm = setTimeout(() => rpc('people.search', { q }).then(setRes).catch(() => setRes([])), 250);
    return () => clearTimeout(tm);
  }, [q]);
  if (value) return html`<div class="row"><${Badge} tone="info">${label || value}</${Badge}><${Button} size="sm" kind="ghost" icon="x" onClick=${() => onChange(null)} /></div>`;
  return html`<div style="position:relative"><input class="input" placeholder="Nom, prénom ou téléphone…" value=${q} onInput=${(e) => setQ(e.currentTarget.value)} />
    ${res.length ? html`<div class="card" style="position:absolute;left:0;right:0;top:38px;z-index:50;padding:4px;max-height:220px;overflow:auto">
      ${res.map((p) => html`<div class="list"><div class="item" onClick=${() => { onChange({ identifier: p.identifier, name: p.name }); setQ(''); setRes([]); }}>${p.name} <span class="faint">${p.job || ''}</span></div></div>`)}</div>` : null}</div>`;
}

/** Aperçu imprimable (HTML autonome) dans une fenêtre : impression via l'iframe. */
export function PrintPreview({ html: doc, title = 'Aperçu imprimable', onClose }) {
  const ref = useRef(null);
  return html`<${Modal} wide title=${title} onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Fermer</${Button}>
    <${Button} kind="primary" icon="print" onClick=${() => { try { ref.current.contentWindow.focus(); ref.current.contentWindow.print(); } catch { toast('Impression indisponible ici.', 'bad'); } }}>Imprimer</${Button}>`}>
    <iframe ref=${ref} srcdoc=${doc} sandbox="allow-modals allow-same-origin" style="width:100%;height:65vh;border:0;border-radius:6px;background:#e7e9ee"></iframe>
  </${Modal}>`;
}

/** Téléchargement d'un fichier base64 (site web). */
export function downloadBase64(b64, filename, mime = 'application/pdf') {
  const bin = atob(b64); const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/** Papier officiel rendu par le serveur (HTML déjà nettoyé et échappé côté serveur). */
export const Paper = ({ markup }) => (markup ? html`<div dangerouslySetInnerHTML=${{ __html: markup }}></div>` : html`<${Empty} text="Aucun aperçu." />`);

/** Groupe de puces (tri rapide). */
export function Chips({ items, value, onChange }) {
  return html`<div class="row wrap" style="gap:6px">${items.map(([v, l]) => html`<${Button} size="sm" kind=${value === v ? 'primary' : ''} onClick=${() => onChange(v)}>${l}</${Button}>`)}</div>`;
}
