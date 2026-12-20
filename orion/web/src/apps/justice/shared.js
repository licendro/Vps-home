// Composants partagés des apps du domaine « justice / registre ».
import {
  html, useState, useRpc, rpc, Badge, StatusBadge, Table, Modal, Button, Field, Input, Select, Textarea, Check, SearchInput,
  useAction, fmtMoney, fmtDateTime, fmtDate, Empty, Icon, cx,
} from '../../ui/kit.js';

export const COMPANY_STATUS = { active: ['En activité', 'ok'], suspended: ['Suspendue', 'warn'], closed: ['Fermée', 'bad'] };
export const WARRANT_STATE = { active: ['Actif', 'ok'], expired: ['Expiré', ''], revoked: ['Révoqué', 'bad'] };
export const REQUEST_STATUS = { pending: ['En attente', 'warn'], accepted: ['Accordée', 'ok'], refused: ['Refusée', 'bad'], cancelled: ['Retirée', ''] };
export const SEIZURE_STATUS = { collecting: ['Gel en cours', 'info'], active: ['Sous séquestre', 'gold'], releasing: ['Levée en cours', 'warn'], released: ['Levé', ''] };
export const PROPOSAL_STATUS = { pending: ['À traiter', 'warn'], accepted: ['Acceptée', 'ok'], refused: ['Refusée', 'bad'], cancelled: ['Retirée', ''] };
export const ANNOUNCE_STATUS = { pending: ['En file', 'warn'], done: ['Envoyée', 'ok'], failed: ['Échec', 'bad'] };
export const TARGET_TYPE = { person: 'Particulier', business: 'Entreprise' };

/** Configuration du domaine (statuts, secteurs, durées...), chargée une fois. */
let cfgCache = null;
export function useJusticeConfig() {
  const st = useRpc(cfgCache ? null : 'registry.config', {}, []);
  if (st.data) cfgCache = st.data;
  return cfgCache || { statuts: [], sectors: [], durations: [24, 48, 72, 168, 336], statusLabels: {}, fieldLabels: {}, proposable: [] };
}

export const fmtHours = (h) => (h >= 24 && h % 24 === 0 ? `${h / 24} jour${h / 24 > 1 ? 's' : ''}` : `${h} h`);
export function fmtRemaining(ms) {
  if (!ms || ms <= 0) return '—';
  const h = Math.floor(ms / 3600000);
  if (h >= 48) return `${Math.floor(h / 24)} j restants`;
  if (h >= 1) return `${h} h restantes`;
  return `${Math.max(1, Math.round(ms / 60000))} min restantes`;
}

export const RightsBadges = ({ tx, fr }) => html`<span class="row wrap" style="gap:4px">
  ${tx ? html`<${Badge} tone="info">Transactions</${Badge}>` : null}${fr ? html`<${Badge} tone="gold">Gel des avoirs</${Badge}>` : null}</span>`;

export const WarrantBadge = ({ w }) => html`<${StatusBadge} status=${w.state} map=${WARRANT_STATE} />`;

/** Encadré « champ verrouillé faute de mandat ». */
export const Locked = ({ title, text = 'Visible uniquement avec un mandat DOJ actif.' }) => html`<div class="alert warn row" style="gap:8px">
  <${Icon} name="lock" size=${16} /><div><b>${title}</b><div class="muted" style="font-size:12.5px">${text}</div></div></div>`;

export function TxTable({ rows, maxHeight = 320 }) {
  return html`<${Table} maxHeight=${maxHeight} rowKey="at" rows=${rows} empty="Aucun mouvement sur 30 jours." columns=${[
    { key: 'at', label: 'Date', width: '125px', render: (r) => fmtDateTime(r.at) },
    { key: 'label', label: 'Libellé', render: (r) => html`<div>${r.label || '—'}</div>${r.counterparty ? html`<div class="faint" style="font-size:11.5px">${r.counterparty}</div>` : null}` },
    { key: 'amount', label: 'Montant', num: true, render: (r) => html`<span style=${r.amount < 0 ? "color:var(--bad)" : "color:var(--ok)"}>${fmtMoney(r.amount)}</span>` },
  ]} />`;
}

export function WarrantsTable({ rows, onRow }) {
  return html`<${Table} rows=${rows} onRow=${onRow} empty="Aucun mandat." columns=${[
    { key: 'number', label: 'N°', render: (r) => html`<code class="mono">${r.number}</code>` },
    { key: 'rights', label: 'Droits', render: (r) => html`<${RightsBadges} tx=${r.can_transactions} fr=${r.can_freeze} />` },
    { key: 'judge_name', label: 'Juge' },
    { key: 'expires_at', label: 'Échéance', render: (r) => (r.state === 'active' ? fmtRemaining(r.remaining_ms) : fmtDate(r.expires_at)) },
    { key: 'state', label: 'État', render: (r) => html`<${WarrantBadge} w=${r} />` },
  ]} />`;
}

/** Liste + détail : liste à gauche, détail à droite (empilés sur petit écran). */
export const Split = ({ left, right }) => html`<div class="split" style="align-items:start">${left}${right}</div>`;

export const ListItem = ({ on, onClick, title, sub, right }) => html`<div class=${cx('item', on && 'on')} onClick=${onClick}>
  <div class="row between" style="gap:8px"><div class="grow"><div class="ellipsis" style="font-weight:600">${title}</div>${sub ? html`<div class="faint ellipsis" style="font-size:12px">${sub}</div>` : null}</div>${right || null}</div></div>`;

/**
 * Formulaire de mandat : mode 'create' (juge, délivrance directe) ou 'request' (M.C.C.A, demande motivée).
 * target = { type, id, label } pour pré-remplir la cible.
 */
export function WarrantForm({ mode, target, onClose, onDone }) {
  const cfg = useJusticeConfig();
  const [type, setType] = useState(target ? target.type : 'business');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(target || null);
  const [tx, setTx] = useState(false);
  const [fr, setFr] = useState(false);
  const [hours, setHours] = useState(String((cfg.durations || [])[0] || 24));
  const [reason, setReason] = useState('');
  const [reference, setReference] = useState('');
  const [inv, setInv] = useState('');
  const [run, busy] = useAction();
  const targets = useRpc(sel ? null : 'warrants.targets', { type, q }, [type, q, !!sel]);
  const min = mode === 'request' ? 20 : 5;
  const submit = async () => {
    const r = await run(() => rpc(mode === 'request' ? 'warrants.request' : 'warrants.create', {
      targetType: sel.type || type, targetId: sel.id, transactions: tx, freeze: fr, hours: Number(hours), reason, reference, investigationId: inv.trim() || undefined,
    }), mode === 'request' ? 'Demande transmise aux magistrats.' : 'Mandat délivré.');
    if (r) { onDone && onDone(r); onClose(); }
  };
  return html`<${Modal} wide title=${mode === 'request' ? 'Demande de mandat' : 'Délivrer un mandat'} onClose=${onClose} footer=${html`
    <${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind="primary" icon=${mode === 'request' ? 'send' : 'gavel'} busy=${busy} disabled=${!sel || (!tx && !fr) || reason.trim().length < min} onClick=${submit}>${mode === 'request' ? 'Envoyer la demande' : 'Délivrer le mandat'}</${Button}>`}>
    <div class="grid c2">
      <${Field} label="Cible">
        ${sel ? html`<div class="row between alert info"><span><b>${sel.label}</b> <span class="faint">· ${TARGET_TYPE[sel.type || type]}</span></span>
          ${target ? null : html`<${Button} size="sm" kind="ghost" icon="x" onClick=${() => setSel(null)}>Changer</${Button}>`}</div>`
        : html`<div class="col" style="gap:6px">
          <${Select} value=${type} onChange=${(e) => setType(e.currentTarget.value)} options=${[{ value: 'business', label: 'Entreprise' }, { value: 'person', label: 'Particulier' }]} />
          <${SearchInput} value=${q} onInput=${setQ} placeholder=${type === 'person' ? 'Nom, prénom (2 lettres min.)…' : 'Nom de l\'entreprise…'} />
          <div class="list card flush" style="max-height:170px;overflow:auto">
            ${(targets.data || []).map((x) => html`<div class="item" onClick=${() => setSel({ ...x, type })}><b>${x.label}</b> <span class="faint" style="font-size:12px">${x.sub}</span></div>`)}
            ${targets.data && !targets.data.length ? html`<div class="faint" style="padding:10px">Aucun résultat.</div>` : null}
          </div></div>`}
      </${Field}>
      <div class="col">
        <${Field} label="Droits ${mode === 'request' ? 'demandés' : 'accordés'}">
          <div class="col" style="gap:6px">
            <${Check} label="Consultation des mouvements bancaires" checked=${tx} onChange=${setTx} />
            <${Check} label="Gel et mise sous séquestre des avoirs" checked=${fr} onChange=${setFr} />
          </div>
        </${Field}>
        <${Field} label="Durée"><${Select} value=${hours} onChange=${(e) => setHours(e.currentTarget.value)} options=${(cfg.durations || []).map((h) => ({ value: String(h), label: fmtHours(h) }))} /></${Field}>
      </div>
    </div>
    <${Field} label=${mode === 'request' ? 'Exposé des motifs' : 'Motif'} hint=${`${reason.trim().length} caractère(s) — ${min} minimum.`}>
      <${Textarea} value=${reason} onInput=${(e) => setReason(e.currentTarget.value)} placeholder=${mode === 'request' ? 'Faits constatés, éléments de l\'enquête, nécessité de la mesure…' : 'Motif de la décision'} />
    </${Field}>
    <div class="grid c2">
      <${Field} label="Référence (facultatif)"><${Input} value=${reference} maxLength=${60} onInput=${(e) => setReference(e.currentTarget.value)} placeholder="N° de procédure, PV…" /></${Field}>
      <${Field} label="Enquête liée (facultatif)" hint="Identifiant de l'enquête M.C.C.A."><${Input} value=${inv} maxLength=${26} onInput=${(e) => setInv(e.currentTarget.value)} /></${Field}>
    </div>
  </${Modal}>`;
}

export { Empty };
