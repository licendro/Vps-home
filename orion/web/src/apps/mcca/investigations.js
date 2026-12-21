// App « Enquêtes » (Investigations) : liste, ouverture, dossier complet (chronologie, pièces, entités,
// tâches, notes, documents, contrôles, mandats, instantanés de l'analyseur).
import {
  html, useState, useEffect, useRpc, useAction, rpc, Page, Card, Table, Tabs, Modal, Button, Field, Input, Select, Textarea, Check,
  StatusBadge, Badge, Async, SearchInput, Empty, KV, fmtDateTime, fmtDate, fmtAgo, confirmDialog, ExtLink,
  INV_STATUS, TASK_STATUS, DOC_STATUS, RESULT_TONE, PRIORITY, CompanySelect, AgentSelect, PersonPicker, toLocalInput, Chips,
} from './shared.js';
import { NoteComposer, NoteList } from './notes.js';
import { DocField, docInvalid } from '../justice/shared.js';

export function InvestigationsApp({ params = {}, open }) {
  const [sel, setSel] = useState(params.id || null);
  const [filter, setFilter] = useState('open');
  const [q, setQ] = useState('');
  const [creating, setCreating] = useState(false);
  useEffect(() => { if (params.id) setSel(params.id); }, [params.id, params._t]);
  const list = useRpc(sel ? null : 'mcca.investigations.list', { q, mine: filter === 'mine', all: filter === 'all' }, [filter, q, sel]);
  if (sel) return html`<${Dossier} id=${sel} open=${open} onBack=${() => setSel(null)} />`;
  return html`<${Page} title="Enquêtes" sub="Dossiers d'enquête du pôle finance — chaque consultation est journalisée."
    actions=${html`<${SearchInput} value=${q} onInput=${setQ} placeholder="Numéro, titre, cible…" /><${Button} kind="primary" icon="plus" onClick=${() => setCreating(true)}>Ouvrir une enquête</${Button}>`}>
    <${Chips} value=${filter} onChange=${setFilter} items=${[['open', 'En cours'], ['mine', 'Mes dossiers'], ['all', 'Tous (y compris classés)']]} />
    <${Card} flush><${Async} state=${list}>${(rows) => html`<${Table} rows=${rows} onRow=${(r) => setSel(r.id)} empty="Aucun dossier." maxHeight=${560} columns=${[
      { key: 'number', label: 'Numéro', render: (r) => html`<span class="mono">${r.number}</span>`, width: '120px' },
      { key: 'title', label: 'Dossier', render: (r) => html`<div>${r.confidential ? html`<span title="Confidentiel" class="gold">🔒 </span>` : null}${r.title}</div><div class="faint" style="font-size:11.5px">${r.target_label || 'Sans cible'}</div>` },
      { key: 'status', label: 'Statut', render: (r) => html`<${StatusBadge} status=${r.status} map=${INV_STATUS} />` },
      { key: 'priority', label: 'Priorité', render: (r) => html`<${StatusBadge} status=${r.priority} map=${PRIORITY} />` },
      { key: 'lead_name', label: 'Référent' },
      { key: 'updated_at', label: 'Activité', render: (r) => fmtAgo(r.updated_at) },
    ]} />`}</${Async}></${Card}>
    ${creating ? html`<${NewInvestigation} onClose=${() => setCreating(false)} onCreated=${(i) => { setCreating(false); setSel(i.id); }} />` : null}
  </${Page}>`;
}

function NewInvestigation({ onClose, onCreated }) {
  const [f, setF] = useState({ title: '', summary: '', targetType: 'business', job: '', person: null, confidential: false, priority: 'normal', members: [] });
  const [run, busy] = useAction();
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const submit = () => run(() => rpc('mcca.investigations.create', {
    title: f.title, summary: f.summary, confidential: f.confidential, priority: f.priority, members: f.members,
    targetType: f.targetType, targetId: f.targetType === 'business' ? f.job : f.targetType === 'person' ? f.person && f.person.identifier : undefined,
  }), 'Enquête ouverte.').then((r) => r && onCreated(r));
  return html`<${Modal} title="Ouvrir une enquête" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}><${Button} kind="primary" busy=${busy} onClick=${submit}>Ouvrir</${Button}>`}>
    <${Field} label="Intitulé"><${Input} value=${f.title} onInput=${(e) => set('title', e.currentTarget.value)} placeholder="Ex. : Soupçon de minoration du CA" /></${Field}>
    <div class="grid c2">
      <${Field} label="Cible"><${Select} value=${f.targetType} onChange=${(e) => set('targetType', e.currentTarget.value)} options=${[{ value: 'business', label: 'Entreprise' }, { value: 'person', label: 'Personne' }, { value: 'none', label: 'Aucune (pour l\'instant)' }]} /></${Field}>
      <${Field} label="Priorité"><${Select} value=${f.priority} onChange=${(e) => set('priority', e.currentTarget.value)} options=${[{ value: 'low', label: 'Basse' }, { value: 'normal', label: 'Normale' }, { value: 'high', label: 'Haute' }]} /></${Field}>
    </div>
    ${f.targetType === 'business' ? html`<${Field} label="Entreprise"><${CompanySelect} value=${f.job} onChange=${(v) => set('job', v)} /></${Field}>` : null}
    ${f.targetType === 'person' ? html`<${Field} label="Personne"><${PersonPicker} value=${f.person && f.person.identifier} label=${f.person && f.person.name} onChange=${(v) => set('person', v)} /></${Field}>` : null}
    <${Field} label="Origine / résumé"><${Textarea} value=${f.summary} onInput=${(e) => set('summary', e.currentTarget.value)} /></${Field}>
    <${Field} label="Co-enquêteur (facultatif)"><${AgentSelect} value=${f.members[0] || ''} onChange=${(v) => set('members', v ? [v] : [])} /></${Field}>
    <${Check} label="Dossier confidentiel (visible seulement des enquêteurs désignés et des responsables)" checked=${f.confidential} onChange=${(v) => set('confidential', v)} />
  </${Modal}>`;
}

const ITEM_LABEL = { fact: 'Fait', piece: 'Pièce', entity: 'Entité liée', link: 'Lien' };

function Dossier({ id, onBack, open }) {
  const st = useRpc('mcca.investigations.get', { id }, [id]);
  const [tab, setTab] = useState('tl');
  const [modal, setModal] = useState(null);
  const [run, busy] = useAction();
  const d = st.data;
  if (!d) return html`<${Page} title="Enquête"><${Async} state=${st}>${() => null}</${Async}></${Page}>`;
  const reload = () => st.reload();
  const setStatus = async (status) => {
    const outcome = ['transmitted', 'redress', 'closed'].includes(status) ? await confirmDialog(`Passer le dossier au statut « ${INV_STATUS[status][0]} » ?`, '', { input: { label: 'Conclusion / motif', required: true } }) : true;
    if (outcome === null || outcome === false) return;
    if (await run(() => rpc('mcca.investigations.update', { id: d.id, status, outcome: typeof outcome === 'string' ? outcome : undefined }), 'Statut mis à jour.')) reload();
  };
  const facts = d.items.filter((i) => i.kind === 'fact' || i.kind === 'link');
  return html`<${Page} title=${html`<span class="mono gold" style="font-size:15px">${d.number}</span> ${d.title}`}
    sub=${html`<span class="row wrap" style="gap:6px"><${StatusBadge} status=${d.status} map=${INV_STATUS} />${d.confidential ? html`<${Badge} tone="gold">🔒 Confidentiel</${Badge}>` : null}
      <${StatusBadge} status=${d.priority} map=${PRIORITY} /><span>Référent : ${d.lead_name}</span>${d.target_label ? html`<${Badge} tone="info">${d.target_label}</${Badge}>` : null}</span>`}
    actions=${html`<${Button} kind="ghost" icon="back" onClick=${onBack}>Liste</${Button}>
      ${d.canEdit ? html`<${Select} value="" placeholder="Changer le statut…" onChange=${(e) => e.currentTarget.value && setStatus(e.currentTarget.value)}
        options=${Object.entries(INV_STATUS).filter(([k]) => k !== d.status).map(([value, [label]]) => ({ value, label }))} />` : null}
      <${Button} icon="pen" onClick=${() => open('mcca.reports', { template: 'enquete', prefill: { refType: 'investigation', refId: d.id }, job: d.target_type === 'business' ? d.target_id : undefined })}>Rédiger le rapport</${Button}>
      ${d.target_type === 'business' ? html`<${Button} icon="shield" onClick=${() => open('mcca.controls', { job: d.target_id, investigationId: d.id })}>Lancer un contrôle</${Button}>` : null}
      ${d.target_type && d.hasWarrants ? html`<${Button} icon="gavel" onClick=${() => setModal('warrant')}>Demander un mandat</${Button}>` : null}
      ${d.canManage ? html`<${Button} icon="settings" onClick=${() => setModal('edit')}>Modifier</${Button}>` : null}`}>
    <div class="grid c4">
      <div class="card stat"><div class="l">Éléments</div><div class="v">${d.items.length}</div></div>
      <div class="card stat"><div class="l">Tâches ouvertes</div><div class="v">${d.tasks.filter((t) => t.status === 'todo' || t.status === 'doing').length}</div></div>
      <div class="card stat"><div class="l">Mandats</div><div class="v">${d.warrants.length}</div></div>
      <div class="card stat"><div class="l">Documents</div><div class="v">${d.documents.length}</div></div>
    </div>
    <${Tabs} value=${tab} onChange=${setTab} tabs=${[
      { id: 'tl', label: 'Chronologie' }, { id: 'pieces', label: 'Pièces & entités', count: d.items.filter((i) => i.kind === 'piece' || i.kind === 'entity').length },
      { id: 'tasks', label: 'Tâches', count: d.tasks.filter((t) => t.status !== 'done' && t.status !== 'cancelled').length }, { id: 'notes', label: 'Notes', count: d.notes.length },
      { id: 'links', label: 'Mandats & contrôles' }, { id: 'docs', label: 'Documents' }, { id: 'snap', label: 'Analyseur' }, { id: 'team', label: 'Équipe' },
    ]} />
    ${tab === 'tl' ? html`<div class="grid c2">
      <${Card} title="Chronologie des faits" actions=${d.canEdit ? html`<${Button} size="sm" icon="plus" onClick=${() => setModal({ kind: 'fact' })}>Ajouter un fait</${Button}>` : null}>
        ${facts.length ? html`<div class="timeline">${facts.map((i) => html`<div class=${'ev ' + (i.kind === 'link' ? 'gold' : '')}>
          <div class="faint" style="font-size:11.5px">${fmtDateTime(i.at)} · ${i.author_name}</div><div><b>${i.title}</b></div>${i.body ? html`<div class="muted" style="white-space:pre-wrap;font-size:13px">${i.body}</div>` : null}
          ${d.canEdit ? html`<${Button} size="sm" kind="ghost" icon="trash" onClick=${() => removeItem(i)} />` : null}</div>`)}</div>` : html`<${Empty} text="Aucun fait." />`}
      </${Card}>
      <${Card} title="Synthèse"><${KV} items=${[['Ouvert le', fmtDate(d.created_at)], ['Cible', d.target_label || '—'], ['Référent', d.lead_name], ['Statut', INV_STATUS[d.status][0]], d.outcome && ['Conclusion', d.outcome]]} />
        ${d.summary ? html`<p class="muted" style="white-space:pre-wrap">${d.summary}</p>` : null}</${Card}>
    </div>` : null}
    ${tab === 'pieces' ? html`<${Card} title="Pièces et entités liées" actions=${d.canEdit ? html`<${Button} size="sm" icon="plus" onClick=${() => setModal({ kind: 'piece' })}>Pièce</${Button}><${Button} size="sm" icon="plus" onClick=${() => setModal({ kind: 'entity' })}>Entité liée</${Button}>` : null}>
      <${Table} rows=${d.items.filter((i) => i.kind === 'piece' || i.kind === 'entity')} empty="Aucune pièce." columns=${[
        { key: 'kind', label: 'Type', render: (i) => html`<${Badge} tone=${i.kind === 'entity' ? 'info' : ''}>${ITEM_LABEL[i.kind]}${i.kind === 'entity' ? ` · ${i.ref_type === 'person' ? 'personne' : 'entreprise'}` : ''}</${Badge}>` },
        { key: 'title', label: 'Intitulé', render: (i) => html`<div>${i.title}</div>${i.body ? html`<div class="faint" style="font-size:12px">${i.body}</div>` : null}` },
        { key: 'url', label: 'Lien', render: (i) => (i.url ? html`<${ExtLink} href=${i.url}>Ouvrir</${ExtLink}>` : '—') },
        { key: 'at', label: 'Date', render: (i) => fmtDate(i.at) },
        { key: 'x', label: '', render: (i) => (d.canEdit ? html`<${Button} size="sm" kind="ghost" icon="trash" onClick=${() => removeItem(i)} />` : null) },
      ]} /></${Card}>` : null}
    ${tab === 'tasks' ? html`<${Card} title="Tâches de l'enquête" actions=${d.canEdit ? html`<${Button} size="sm" icon="plus" onClick=${() => setModal({ kind: 'task' })}>Nouvelle tâche</${Button}>` : null}>
      <${Table} rows=${d.tasks} empty="Aucune tâche." columns=${[
        { key: 'title', label: 'Tâche', render: (t) => html`<div>${t.title}</div>${t.details ? html`<div class="faint" style="font-size:12px">${t.details}</div>` : null}` },
        { key: 'assignee_name', label: 'Assignée à', render: (t) => t.assignee_name || '—' },
        { key: 'due_at', label: 'Échéance', render: (t) => (t.due_at ? fmtDate(t.due_at) : '—') },
        { key: 'status', label: 'Statut', render: (t) => html`<select class="select" style="min-height:28px;padding:2px 6px" value=${t.status} onChange=${(e) => run(() => rpc('mcca.tasks.status', { id: t.id, status: e.currentTarget.value })).then(reload)}>
          ${Object.entries(TASK_STATUS).map(([k, [l]]) => html`<option value=${k}>${l}</option>`)}</select>` },
      ]} /></${Card}>` : null}
    ${tab === 'notes' ? html`<${Card} title="Notes d'enquête">${d.canEdit || true ? html`<${NoteComposer} refType="investigation" refId=${d.id} onSaved=${reload} />` : null}<${NoteList} notes=${d.notes} onChange=${reload} /></${Card}>` : null}
    ${tab === 'links' ? html`<div class="col">
      <${Card} title="Mandats DOJ" actions=${html`<${Button} size="sm" icon="gavel" onClick=${() => open('justice.warrants', { tab: 'requests' })}>Ouvrir les mandats</${Button}>`}>
        <${Table} rows=${d.warrants} empty="Aucun mandat rattaché." onRow=${(w) => open('justice.warrants', { id: w.id })} columns=${[
          { key: 'number', label: 'Numéro', render: (w) => html`<span class="mono">${w.number}</span>` }, { key: 'target_label', label: 'Cible' }, { key: 'judge_name', label: 'Juge' },
          { key: 'expires_at', label: 'Expire', render: (w) => (w.revoked ? html`<${Badge} tone="bad">Révoqué</${Badge}>` : fmtDateTime(w.expires_at)) },
        ]} />
        ${d.warrantRequests && d.warrantRequests.length ? html`<div class="faint" style="margin-top:8px">Demandes : ${d.warrantRequests.map((r) => html`<${Badge}>${r.number} · ${r.status}</${Badge}> `)}</div>` : null}
      </${Card}>
      <${Card} title="Contrôles liés"><${Table} rows=${d.controls} empty="Aucun contrôle." onRow=${(c) => open('mcca.controls', { id: c.id })} columns=${[
        { key: 'number', label: 'PV', render: (c) => html`<span class="mono">${c.number}</span>` }, { key: 'job_label', label: 'Entreprise' }, { key: 'ctrl_type', label: 'Type' },
        { key: 'result', label: 'Résultat', render: (c) => html`<${Badge} tone=${RESULT_TONE[c.result]}>${c.result}</${Badge}>` }, { key: 'at', label: 'Date', render: (c) => fmtDate(c.at) },
      ]} /></${Card}>
      ${d.grants && d.grants.length ? html`<${Card} title="Autorisations d'accès bancaire"><${Table} rows=${d.grants} columns=${[
        { key: 'target_label', label: 'Cible' }, { key: 'judge_name', label: 'Juge' }, { key: 'expires_at', label: 'Expire', render: (g) => (g.revoked ? 'Révoquée' : fmtDateTime(g.expires_at)) },
      ]} /></${Card}>` : null}
    </div>` : null}
    ${tab === 'docs' ? html`<${Card} title="Documents" actions=${html`<${Button} size="sm" icon="pen" onClick=${() => open('mcca.reports', { template: 'enquete', prefill: { refType: 'investigation', refId: d.id } })}>Rédiger</${Button}>`}>
      <${Table} rows=${d.documents} empty="Aucun document." onRow=${(x) => open('mcca.reports', { id: x.id })} columns=${[
        { key: 'number', label: 'Numéro', render: (x) => html`<span class="mono">${x.number}</span>` }, { key: 'title', label: 'Titre' },
        { key: 'status', label: 'État', render: (x) => html`<${StatusBadge} status=${x.status} map=${DOC_STATUS} />` }, { key: 'author_name', label: 'Rédacteur' },
      ]} /></${Card}>` : null}
    ${tab === 'snap' ? html`<${Snapshots} inv=${d} open=${open} />` : null}
    ${tab === 'team' ? html`<${Team} inv=${d} onChange=${reload} />` : null}
    ${modal && (modal.kind === 'fact' || modal.kind === 'piece' || modal.kind === 'entity') ? html`<${ItemForm} inv=${d} kind=${modal.kind} onClose=${() => setModal(null)} onDone=${() => { setModal(null); reload(); }} />` : null}
    ${modal && modal.kind === 'task' ? html`<${TaskForm} inv=${d} onClose=${() => setModal(null)} onDone=${() => { setModal(null); reload(); }} />` : null}
    ${modal === 'warrant' ? html`<${WarrantRequest} inv=${d} onClose=${() => setModal(null)} onDone=${() => { setModal(null); reload(); }} />` : null}
    ${modal === 'edit' ? html`<${EditInvestigation} inv=${d} onClose=${() => setModal(null)} onDone=${() => { setModal(null); reload(); }} />` : null}
  </${Page}>`;

  async function removeItem(i) {
    if (!(await confirmDialog('Supprimer cet élément du dossier ?', i.title, { danger: true, okLabel: 'Supprimer' }))) return;
    if (await run(() => rpc('mcca.investigations.removeItem', { id: d.id, itemId: i.id }), 'Élément supprimé.')) reload();
  }
  void busy;
}

function ItemForm({ inv, kind, onClose, onDone }) {
  const [f, setF] = useState({ title: '', body: '', url: '', at: toLocalInput(Date.now()), refType: 'business', job: '', person: null });
  const [run, busy] = useAction();
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const submit = () => run(() => rpc('mcca.investigations.addItem', {
    id: inv.id, kind, title: f.title || (kind === 'entity' ? '—' : ''), body: f.body, url: f.url || undefined, at: f.at,
    refType: kind === 'entity' ? (f.refType === 'person' ? 'person' : 'business') : undefined, refId: kind === 'entity' ? (f.refType === 'person' ? f.person && f.person.identifier : f.job) : undefined,
  }), 'Élément ajouté.').then((r) => r && onDone());
  return html`<${Modal} title=${{ fact: 'Ajouter un fait', piece: 'Ajouter une pièce', entity: 'Lier une personne ou une entreprise' }[kind]} onClose=${onClose}
    footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}><${Button} kind="primary" busy=${busy} onClick=${submit}>Ajouter</${Button}>`}>
    ${kind === 'entity' ? html`<${Field} label="Type"><${Select} value=${f.refType} onChange=${(e) => set('refType', e.currentTarget.value)} options=${[{ value: 'business', label: 'Entreprise' }, { value: 'person', label: 'Personne' }]} /></${Field}>
      ${f.refType === 'business' ? html`<${CompanySelect} value=${f.job} onChange=${(v) => set('job', v)} />` : html`<${PersonPicker} value=${f.person && f.person.identifier} label=${f.person && f.person.name} onChange=${(v) => set('person', v)} />`}` : null}
    <${Field} label=${kind === 'entity' ? 'Rôle dans l\'affaire' : 'Intitulé'}><${Input} value=${f.title} onInput=${(e) => set('title', e.currentTarget.value)} /></${Field}>
    <${Field} label="Détails"><${Textarea} value=${f.body} onInput=${(e) => set('body', e.currentTarget.value)} /></${Field}>
    ${kind === 'piece' ? html`<${Field} label="Lien (https)" hint="Document partagé, capture, relevé…"><${Input} value=${f.url} onInput=${(e) => set('url', e.currentTarget.value)} placeholder="https://" /></${Field}>` : null}
    <${Field} label="Date"><${Input} type="datetime-local" value=${f.at} onInput=${(e) => set('at', e.currentTarget.value)} /></${Field}>
  </${Modal}>`;
}

function TaskForm({ inv, onClose, onDone }) {
  const [f, setF] = useState({ title: '', details: '', assignee: '', dueAt: '', priority: 'normal' });
  const [run, busy] = useAction();
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const members = inv.members.map((m) => m.identifier);
  return html`<${Modal} title="Nouvelle tâche d'enquête" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind="primary" busy=${busy} onClick=${() => run(() => rpc('mcca.tasks.save', { ...f, assignee: f.assignee || undefined, dueAt: f.dueAt || undefined, refType: 'investigation', refId: inv.id }), 'Tâche créée.').then((r) => r && onDone())}>Créer</${Button}>`}>
    <${Field} label="Tâche"><${Input} value=${f.title} onInput=${(e) => set('title', e.currentTarget.value)} placeholder="Ex. : Convoquer le dirigeant" /></${Field}>
    <${Field} label="Détails"><${Textarea} value=${f.details} onInput=${(e) => set('details', e.currentTarget.value)} /></${Field}>
    <div class="grid c2">
      <${Field} label="Assignée à"><${Select} value=${f.assignee} placeholder="— Moi —" onChange=${(e) => set('assignee', e.currentTarget.value)} options=${inv.members.map((m) => ({ value: m.identifier, label: m.name }))} /></${Field}>
      <${Field} label="Échéance"><${Input} type="datetime-local" value=${f.dueAt} onInput=${(e) => set('dueAt', e.currentTarget.value)} /></${Field}>
    </div>
    ${inv.confidential ? html`<div class="faint" style="font-size:12px">Dossier confidentiel : seuls les membres (${members.length}) peuvent recevoir une tâche.</div>` : null}
  </${Modal}>`;
}

function WarrantRequest({ inv, onClose, onDone }) {
  const [f, setF] = useState({ reason: '', hours: 48, transactions: true, freeze: false, reference: inv.number, docMode: 'none' });
  const [run, busy] = useAction();
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  return html`<${Modal} title="Demander un mandat au DOJ" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind="primary" icon="gavel" busy=${busy} disabled=${docInvalid(f)} onClick=${() => run(() => rpc('warrants.request', { targetType: inv.target_type, targetId: inv.target_id, investigationId: inv.id, ...f }), 'Demande transmise aux magistrats.').then((r) => r && onDone())}>Transmettre</${Button}>`}>
    <div class="alert info">Cible : <b>${inv.target_label}</b> — dossier ${inv.number}</div>
    <${Field} label="Exposé des motifs" hint="20 caractères minimum."><${Textarea} value=${f.reason} onInput=${(e) => set('reason', e.currentTarget.value)} /></${Field}>
    <${DocField} value=${f} onChange=${(v) => setF(v)} />
    <div class="grid c2">
      <${Field} label="Durée (heures)"><${Input} type="number" min="1" value=${f.hours} onInput=${(e) => set('hours', e.currentTarget.value)} /></${Field}>
      <div class="col"><${Check} label="Accès aux transactions" checked=${f.transactions} onChange=${(v) => set('transactions', v)} /><${Check} label="Gel des avoirs" checked=${f.freeze} onChange=${(v) => set('freeze', v)} /></div>
    </div>
  </${Modal}>`;
}

function EditInvestigation({ inv, onClose, onDone }) {
  const [f, setF] = useState({ title: inv.title, summary: inv.summary || '', priority: inv.priority, confidential: inv.confidential, lead: inv.lead_identifier });
  const [run, busy] = useAction();
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  return html`<${Modal} title="Modifier le dossier" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind="primary" busy=${busy} onClick=${() => run(() => rpc('mcca.investigations.update', { id: inv.id, ...f }), 'Dossier mis à jour.').then((r) => r && onDone())}>Enregistrer</${Button}>`}>
    <${Field} label="Intitulé"><${Input} value=${f.title} onInput=${(e) => set('title', e.currentTarget.value)} /></${Field}>
    <${Field} label="Résumé"><${Textarea} value=${f.summary} onInput=${(e) => set('summary', e.currentTarget.value)} /></${Field}>
    <div class="grid c2">
      <${Field} label="Priorité"><${Select} value=${f.priority} onChange=${(e) => set('priority', e.currentTarget.value)} options=${[{ value: 'low', label: 'Basse' }, { value: 'normal', label: 'Normale' }, { value: 'high', label: 'Haute' }]} /></${Field}>
      <${Field} label="Référent"><${AgentSelect} value=${f.lead} onChange=${(v) => set('lead', v || inv.lead_identifier)} /></${Field}>
    </div>
    <${Check} label="Dossier confidentiel" checked=${f.confidential} onChange=${(v) => set('confidential', v)} />
  </${Modal}>`;
}

function Team({ inv, onChange }) {
  const [who, setWho] = useState('');
  const [run, busy] = useAction();
  const call = (action, identifier) => run(() => rpc('mcca.investigations.members', { id: inv.id, identifier, action }), action === 'remove' ? 'Membre retiré.' : 'Membre ajouté.').then((r) => { if (r) { setWho(''); onChange(); } });
  return html`<${Card} title="Équipe d'enquête">
    <${Table} rows=${inv.members} columns=${[
      { key: 'name', label: 'Agent', render: (m) => html`${m.name} ${m.identifier === inv.lead_identifier ? html`<${Badge} tone="gold">Référent</${Badge}>` : null}` },
      { key: 'created_at', label: 'Depuis', render: (m) => fmtDate(m.created_at) },
      { key: 'x', label: '', render: (m) => (inv.canEdit && m.identifier !== inv.lead_identifier ? html`<${Button} size="sm" kind="ghost" icon="x" onClick=${() => call('remove', m.identifier)} />` : null) },
    ]} />
    ${inv.canEdit ? html`<div class="row" style="margin-top:10px"><div class="grow"><${AgentSelect} value=${who} onChange=${setWho} exclude=${inv.members.map((m) => m.identifier)} placeholder="Ajouter un co-enquêteur…" /></div>
      <${Button} busy=${busy} disabled=${!who} icon="plus" onClick=${() => call('add', who)}>Ajouter</${Button}></div>` : null}
  </${Card}>`;
}

function Snapshots({ inv, open }) {
  const st = useRpc(inv.hasAnalyzer ? 'analyzer.snapshots.forInvestigation' : null, { investigationId: inv.id }, [inv.id]);
  if (!inv.hasAnalyzer) return html`<${Card}><${Empty} text="Analyseur financier indisponible." /></${Card}>`;
  return html`<${Card} title="Instantanés figés de l'analyseur" actions=${html`<${Button} size="sm" icon="chart" onClick=${() => open('mcca.analyzer', { investigationId: inv.id })}>Ouvrir l'analyseur</${Button}>`}>
    ${st.error ? html`<div class="alert warn">${st.error}</div>` : html`<${Async} state=${st}>${(rows) => html`<${Table} rows=${rows} empty="Aucun instantané." columns=${[
      { key: 'title', label: 'Instantané' }, { key: 'target_label', label: 'Cible' }, { key: 'author_name', label: 'Par' },
      { key: 'created_at', label: 'Date', render: (s) => fmtDateTime(s.created_at) }, { key: 'hash', label: 'Empreinte', render: (s) => html`<code class="mono">${String(s.hash || '').slice(0, 12)}</code>` },
    ]} />`}</${Async}>`}
  </${Card}>`;
}
