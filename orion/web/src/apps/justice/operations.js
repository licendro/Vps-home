// Séquestres (PC Orion OS uniquement) et annonces lb-phone (M.C.C.A).
import {
  html, useState, useMemo, useRpc, rpc, useAction, Page, Card, Tabs, Table, KV, Badge, StatusBadge, Stat, Button, Field, Input, Select, Textarea, Check,
  Modal, SearchInput, Async, Empty, Loading, ErrorBox, confirmDialog, fmtMoney, fmtDateTime, fmtAgo,
} from '../../ui/kit.js';
import { SEIZURE_STATUS, ANNOUNCE_STATUS, TARGET_TYPE, RightsBadges, WarrantBadge, Split, ListItem, fmtRemaining } from './shared.js';

const ACTION_STATUS = { pending: ['En file', 'warn'], running: ['En cours', 'info'], done: ['Exécutée', 'ok'], failed: ['Échec', 'bad'] };
const SOURCE = { bank: 'Compte bancaire', esx_bank: 'Compte bancaire', society: 'Compte société', fd: 'Compte bancaire (FD)' };

// =================================================================================================
// Séquestres
// =================================================================================================
export function SeizuresApp({ params = {} }) {
  const [filter, setFilter] = useState(params.id ? 'all' : 'active');
  const [sel, setSel] = useState(params.id || null);
  const [start, setStart] = useState(false);
  const st = useRpc('seizures.list', { filter }, [filter]);
  const total = (st.data || []).filter((s) => s.active).reduce((a, s) => a + Number(s.total || 0), 0);
  return html`<${Page} title="Séquestres" sub="Gel des avoirs sur mandat DOJ. L'argent entrant est repris automatiquement tant que le mandat est actif ; levée automatique à son expiration."
    actions=${html`<${Button} kind="primary" icon="lock" onClick=${() => setStart(true)}>Nouveau séquestre</${Button}>`}>
    <div class="grid c3">
      <${Stat} label="Séquestres actifs" value=${(st.data || []).filter((s) => s.active).length} />
      <${Stat} label="Fonds sous séquestre" value=${fmtMoney(total)} tone="warn" />
      <${Stat} label="Levées en cours" value=${(st.data || []).filter((s) => s.status === 'releasing').length} />
    </div>
    <${Split}
      left=${html`<${Card} flush>
        <div style="padding:10px"><${Select} value=${filter} onChange=${(e) => setFilter(e.currentTarget.value)} options=${[{ value: 'active', label: 'En cours' }, { value: 'released', label: 'Levés' }, { value: 'all', label: 'Tous' }]} /></div>
        <${Async} state=${st}>${(rows) => (rows.length ? html`<div class="list" style="max-height:480px;overflow:auto">${rows.map((s) => html`<${ListItem} key=${s.id} on=${s.id === sel} onClick=${() => setSel(s.id)}
          title=${s.target_label} sub=${`${TARGET_TYPE[s.target_type]} · ${fmtMoney(s.total)} · ${fmtAgo(s.created_at)}`} right=${html`<${StatusBadge} status=${s.status} map=${SEIZURE_STATUS} />`} />`)}</div>` : html`<${Empty} icon="lock" text="Aucun séquestre." />`)}</${Async}>
      </${Card}>`}
      right=${sel ? html`<${SeizureDetail} key=${sel} id=${sel} onChange=${st.reload} />` : html`<${Card}><${Empty} icon="lock" text="Sélectionnez un séquestre." /></${Card}>`} />
    ${start ? html`<${StartModal} onClose=${() => setStart(false)} onDone=${(s) => { st.reload(); setSel(s.id); }} />` : null}
  </${Page}>`;
}

function SeizureDetail({ id, onChange }) {
  const st = useRpc('seizures.get', { id }, [id]);
  const [run, busy] = useAction();
  if (st.loading && !st.data) return html`<${Card}><${Loading} /></${Card}>`;
  if (st.error) return html`<${ErrorBox} error=${st.error} onRetry=${st.reload} />`;
  const { seizure: s, warrant: w, funds, actions } = st.data;
  const release = async () => {
    const reason = await confirmDialog('Lever le séquestre ?', `${fmtMoney(s.total)} seront restitués à ${s.target_label}.`, { danger: true, okLabel: 'Lever le séquestre', input: { label: 'Motif de la levée', required: true } });
    if (!reason) return;
    if (await run(() => rpc('seizures.release', { id: s.id, reason }), 'Levée demandée : restitution en cours.')) { st.reload(); onChange(); }
  };
  return html`<div class="col">
    <${Card} title=${s.target_label} actions=${html`<${StatusBadge} status=${s.status} map=${SEIZURE_STATUS} /><${Button} size="sm" kind="ghost" icon="refresh" onClick=${st.reload} />`}>
      <div class="grid c2">
        <${Stat} label="Total saisi" value=${fmtMoney(s.total)} tone="warn" />
        <${Stat} label=${s.status === 'released' ? 'Restitué' : 'Mandat'} value=${s.status === 'released' ? fmtMoney(s.returned) : (w ? html`<span style="font-size:14px">${w.number} · ${w.state === 'active' ? fmtRemaining(w.expires_at - Date.now()) : 'inactif'}</span>` : '—')} />
      </div>
      <div style="height:10px"></div>
      <${KV} items=${[
        ['Cible', `${s.target_label} (${TARGET_TYPE[s.target_type]})`], ['Posé par', `${s.agent_name} — ${fmtDateTime(s.created_at)}`],
        w ? ['Mandat', html`<span class="row" style="gap:6px"><code class="mono">${w.number}</code><${WarrantBadge} w=${w} /><${RightsBadges} tx=${w.can_transactions} fr=${w.can_freeze} /></span>`] : null,
        s.last_sweep_at ? ['Dernier balayage', fmtDateTime(s.last_sweep_at)] : null,
        s.release_reason ? ['Levée', `${s.released_by || '—'} — ${s.release_reason}${s.released_at ? ' · ' + fmtDateTime(s.released_at) : ''}`] : null,
      ]} />
      ${s.active && s.status !== 'releasing' ? html`<div class="row end" style="margin-top:10px"><${Button} kind="danger" icon="unlock" busy=${busy} onClick=${release}>Lever le séquestre</${Button}></div>` : null}
    </${Card}>
    <${Card} title="Fonds saisis" flush><${Table} rows=${funds} empty="Aucun fonds saisi pour l'instant." columns=${[
      { key: 'created_at', label: 'Date', render: (f) => fmtDateTime(f.created_at) },
      { key: 'source', label: 'Origine', render: (f) => html`${SOURCE[f.source] || f.source}${f.label ? html` <span class="faint">· ${f.label}</span>` : ''}` },
      { key: 'amount', label: 'Montant', num: true, render: (f) => fmtMoney(f.amount) },
    ]} /></${Card}>
    <${Card} title="Opérations en jeu" flush><${Table} rows=${actions} empty="Aucune opération." columns=${[
      { key: 'created_at', label: 'Date', render: (a) => fmtDateTime(a.created_at) },
      { key: 'kind', label: 'Opération', render: (a) => (a.kind === 'seizure.collect' ? 'Prélèvement' : 'Restitution') },
      { key: 'status', label: 'État', render: (a) => html`<${StatusBadge} status=${a.status} map=${ACTION_STATUS} />${a.error ? html` <span class="faint" style="font-size:11.5px">${a.error}</span>` : ''}` },
    ]} /></${Card}>
  </div>`;
}

function StartModal({ onClose, onDone }) {
  const st = useRpc('seizures.candidates', {}, []);
  const [sel, setSel] = useState(null);
  const [run, busy] = useAction();
  const go = async () => {
    if (!(await confirmDialog('Poser le séquestre ?', `Tous les avoirs de ${sel.target_label} seront gelés et placés sous séquestre.`, { danger: true, okLabel: 'Geler les avoirs' }))) return;
    const r = await run(() => rpc('seizures.start', { warrantId: sel.id }), 'Séquestre posé : prélèvement en cours.');
    if (r) { onDone(r); onClose(); }
  };
  return html`<${Modal} title="Nouveau séquestre" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}><${Button} kind="primary" icon="lock" busy=${busy} disabled=${!sel} onClick=${go}>Poser le séquestre</${Button}>`}>
    <div class="alert info">Seules les cibles visées par un mandat de gel actif, sans séquestre en cours, sont proposées.</div>
    <${Async} state=${st}>${(rows) => (rows.length ? html`<div class="list card flush">${rows.map((w) => html`<${ListItem} key=${w.id} on=${sel && sel.id === w.id} onClick=${() => setSel(w)}
      title=${w.target_label} sub=${`${w.number} · ${TARGET_TYPE[w.target_type]} · ${fmtRemaining(w.expires_at - Date.now())}`} />`)}</div>` : html`<${Empty} text="Aucun mandat de gel disponible." />`)}</${Async}>
  </${Modal}>`;
}

// =================================================================================================
// Annonces lb-phone
// =================================================================================================
export function CommsApp() {
  const [tab, setTab] = useState('send');
  const dir = useRpc('comms.directory', {}, []);
  return html`<${Page} title="Annonces aux entreprises" sub="SMS lb-phone envoyés depuis le numéro du pôle finance.">
    <${Tabs} value=${tab} onChange=${setTab} tabs=${[{ id: 'send', label: 'Nouvelle annonce' }, { id: 'directory', label: 'Annuaire des numéros' }, { id: 'history', label: 'Historique' }]} />
    <${Async} state=${dir}>${(d) => (tab === 'send' ? html`<${SendPane} d=${d} onSent=${() => setTab('history')} />`
      : tab === 'directory' ? html`<${DirectoryPane} d=${d} onChange=${dir.reload} />` : html`<${HistoryPane} />`)}</${Async}>
  </${Page}>`;
}

function SendPane({ d, onSent }) {
  const [message, setMessage] = useState('');
  const [scope, setScope] = useState('all');
  const [sectors, setSectors] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [run, busy] = useAction();
  const reach = useMemo(() => {
    const list = d.companies.filter((c) => (scope === 'all' ? true : scope === 'sector' ? sectors.includes(c.sector) : jobs.includes(c.job)));
    const nums = new Set(); let comp = 0;
    for (const c of list) { const n = [c.phone, c.boss_phone].filter(Boolean); if (n.length) comp++; n.forEach((x) => nums.add(x)); }
    return { companies: comp, numbers: nums.size, missing: list.length - comp };
  }, [d, scope, sectors, jobs]);
  const toggle = (arr, set, v) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const send = async () => {
    if (!(await confirmDialog("Envoyer l'annonce ?", `${reach.companies} entreprise(s), ${reach.numbers} numéro(s).`, { okLabel: 'Envoyer' }))) return;
    const r = await run(() => rpc('comms.send', { message, scope, sectors, jobs }), 'Annonce mise en file d\'envoi.');
    if (r) { setMessage(''); onSent(); }
  };
  return html`<div class="grid c2">
    <${Card} title="Message">
      <${Field} label="Texte" hint=${`${message.length} / 800 caractères — une mention « message automatique » est ajoutée.`}>
        <${Textarea} style="min-height:160px" value=${message} maxLength=${800} onInput=${(e) => setMessage(e.currentTarget.value)} placeholder="Ex. : Rappel — les déclarations de la semaine sont attendues avant dimanche 23 h." />
      </${Field}>
      <div class="alert">Expéditeur : <b>${d.sender.label}</b> (${d.sender.from})</div>
    </${Card}>
    <${Card} title="Destinataires">
      <div class="col">
        <${Select} value=${scope} onChange=${(e) => setScope(e.currentTarget.value)} options=${[{ value: 'all', label: 'Toutes les entreprises' }, { value: 'sector', label: "Par secteur d'activité" }, { value: 'select', label: 'Sélection manuelle' }]} />
        ${scope === 'sector' ? html`<div class="row wrap" style="gap:10px">${d.sectors.map((s) => html`<${Check} label=${s.label} checked=${sectors.includes(s.id)} onChange=${() => toggle(sectors, setSectors, s.id)} />`)}</div>` : null}
        ${scope === 'select' ? html`<div class="list card flush" style="max-height:220px;overflow:auto">${d.companies.map((c) => html`<div class="item"><${Check} label=${html`${c.label} <span class="faint">${c.phone || c.boss_phone ? '' : '· sans numéro'}</span>`} checked=${jobs.includes(c.job)} onChange=${() => toggle(jobs, setJobs, c.job)} /></div>`)}</div>` : null}
        <div class="grid c2"><${Stat} label="Entreprises jointes" value=${reach.companies} /><${Stat} label="Numéros" value=${reach.numbers} /></div>
        ${reach.missing ? html`<div class="alert warn">${reach.missing} entreprise(s) sans numéro enregistré ne recevront pas l'annonce.</div>` : null}
        <div class="row end"><${Button} kind="primary" icon="megaphone" busy=${busy} disabled=${message.trim().length < 5 || !reach.numbers} onClick=${send}>Envoyer</${Button}></div>
      </div>
    </${Card}>
  </div>`;
}

function DirectoryPane({ d, onChange }) {
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState(null);
  const rows = d.companies.filter((c) => !q || `${c.label} ${c.phone} ${c.boss_phone}`.toLowerCase().includes(q.toLowerCase()));
  return html`<${Card} flush>
    <div style="padding:10px"><${SearchInput} value=${q} onInput=${setQ} placeholder="Entreprise, numéro…" /></div>
    <${Table} rowKey="job" rows=${rows} onRow=${setEdit} columns=${[
      { key: 'label', label: 'Entreprise', render: (c) => html`<div>${c.label}</div><div class="faint" style="font-size:11.5px">${c.sectorLabel}</div>` },
      { key: 'phone', label: 'Entreprise', render: (c) => c.phone || html`<span class="faint">—</span>` },
      { key: 'boss_phone', label: 'Patron', render: (c) => c.boss_phone || html`<span class="faint">—</span>` },
      { key: 's', label: '', render: (c) => (!c.phone && !c.boss_phone ? html`<${Badge} tone="warn">À renseigner</${Badge}>` : html`<${Badge} tone="ok">OK</${Badge}>`) },
    ]} />
    ${edit ? html`<${PhoneModal} c=${edit} onClose=${() => setEdit(null)} onDone=${onChange} />` : null}
  </${Card}>`;
}

function PhoneModal({ c, onClose, onDone }) {
  const [phone, setPhone] = useState(c.phone || '');
  const [boss, setBoss] = useState(c.boss_phone || '');
  const [run, busy] = useAction();
  const save = async () => { if (await run(() => rpc('comms.setPhones', { job: c.job, phone, boss_phone: boss }), 'Numéros enregistrés.')) { onDone(); onClose(); } };
  return html`<${Modal} title=${`Numéros — ${c.label}`} onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}><${Button} kind="primary" busy=${busy} onClick=${save}>Enregistrer</${Button}>`}>
    <${Field} label="Téléphone de l'entreprise"><${Input} value=${phone} onInput=${(e) => setPhone(e.currentTarget.value)} /></${Field}>
    <${Field} label="Téléphone du patron" hint="Reçoit l'annonce en plus du numéro de l'entreprise."><${Input} value=${boss} onInput=${(e) => setBoss(e.currentTarget.value)} /></${Field}>
    ${c.suggestions.length ? html`<${Field} label="Numéros détectés (direction en poste)" hint="Vérifiez avant d'enregistrer : un numéro n'est jamais utilisé sans validation.">
      <div class="list card flush">${c.suggestions.map((s) => html`<div class="item row between" style="cursor:default"><span>${s.name} <span class="faint">· ${s.grade} · ${s.phone}</span></span>
        <span class="row" style="gap:4px"><${Button} size="sm" onClick=${() => setPhone(s.phone)}>Entreprise</${Button}><${Button} size="sm" onClick=${() => setBoss(s.phone)}>Patron</${Button}></span></div>`)}</div>
    </${Field}>` : null}
  </${Modal}>`;
}

function HistoryPane() {
  const st = useRpc('comms.history', {}, []);
  return html`<${Card} flush><${Async} state=${st}>${(rows) => html`<${Table} rows=${rows} empty="Aucune annonce envoyée." columns=${[
    { key: 'created_at', label: 'Date', width: '125px', render: (a) => fmtDateTime(a.created_at) },
    { key: 'message', label: 'Message', render: (a) => html`<div style="white-space:pre-wrap;font-size:12.5px;max-width:420px">${a.message.split('\n\n')[0]}</div><div class="faint" style="font-size:11.5px">${a.target} · ${a.sent_name}</div>` },
    { key: 'numbers', label: 'Numéros', num: true, render: (a) => (a.sent !== null && a.sent !== undefined ? `${a.sent} / ${a.numbers}` : a.numbers) },
    { key: 'status', label: 'État', render: (a) => html`<${StatusBadge} status=${a.status} map=${ANNOUNCE_STATUS} />` },
  ]} />`}</${Async}></${Card}>`;
}
