// Accueil « Ma journée », Agenda / tâches, Référence légale, Budget.
import {
  html, useState, useRpc, useAction, rpc, can, useSession, Page, Card, Table, Tabs, Modal, Button, Field, Input, Select, Textarea,
  Badge, StatusBadge, Async, Stat, Empty, SearchInput, fmtMoney, fmtDateTime, fmtDate, confirmDialog,
  CompanySelect, AgentSelect, TASK_STATUS, PRIORITY, toLocalInput,
} from './shared.js';

const Deadline = ({ d, open }) => html`<div class="item row between" style="cursor:pointer" onClick=${() => d.app && open && open(d.app, { id: d.id })}>
  <div><b>${d.title}</b><div class="muted" style="font-size:12px">${d.sub || ''}</div></div>
  <div class="row">${d.late ? html`<${Badge} tone="bad">En retard</${Badge}>` : null}<span class="muted">${fmtDateTime(d.at)}</span></div></div>`;

export function HomeApp({ open }) {
  const st = useRpc('mcca.home', {}, []);
  return html`<${Async} state=${st}>${(h) => html`<${Page} title=${`Bonjour ${h.name}`} sub=${h.grade || 'M.C.C.A'}>
    <div class="grid c4">
      <${Stat} label="Dossiers en attente" value=${h.waitingCases} />
      <${Stat} label="Tickets entreprises" value=${h.waitingTickets} />
      <${Stat} label="Subventions à instruire" value=${h.subsidies} />
      <${Stat} label="Encaissé (30 j)" value=${fmtMoney(h.stats.collected30)} tone="ok" />
      <${Stat} label="Mises en demeure en cours" value=${h.stats.notices} />
      <${Stat} label="Amendes impayées" value=${h.stats.unpaid} tone=${h.stats.unpaid ? 'warn' : ''} />
      <${Stat} label="Amendes à valider" value=${h.stats.proposed} />
      <${Stat} label="Contrôles (30 j)" value=${h.stats.controls30} />
    </div>
    <div class="grid c2" style="margin-top:12px">
      <${Card} title="Aujourd'hui" actions=${html`<${Button} size="sm" onClick=${() => open('mcca.agenda')}>Agenda</${Button}>`}>
        ${h.today.length ? html`<div class="list">${h.today.map((d) => html`<${Deadline} d=${d} open=${open} />`)}</div>` : html`<${Empty} text="Rien d'urgent aujourd'hui." />`}
      </${Card}>
      <${Card} title="Mes tâches">
        ${h.tasks && h.tasks.length ? html`<div class="list">${h.tasks.map((t) => html`<div class="item row between"><span>${t.title}</span><${StatusBadge} status=${t.status} map=${TASK_STATUS} /></div>`)}</div>` : html`<${Empty} text="Aucune tâche." />`}
      </${Card}>
      <${Card} title="Rédaction">
        <div class="row wrap"><${Badge} tone="info">${h.drafts} brouillon(s)</${Badge}><${Badge} tone="gold">${h.toSign} à signer</${Badge}><${Badge}>${h.toReview.length} à relire</${Badge}>
        <${Button} size="sm" onClick=${() => open('mcca.reports')}>Ouvrir</${Button}></div>
      </${Card}>
      <${Card} title="Notes épinglées">
        ${h.notes && h.notes.length ? html`<div class="list">${h.notes.map((n) => html`<div class="item">${n.body}</div>`)}</div>` : html`<${Empty} text="Aucune note." />`}
      </${Card}>
    </div>
  </${Page}>`}</${Async}>`;
}

function EventForm({ ev, onClose, onSaved }) {
  const [f, setF] = useState({ kind: 'event', title: '', details: '', job: '', startsAt: toLocalInput(Date.now() + 3600000), endsAt: '', ...(ev || {}) });
  const [run, busy] = useAction();
  const set = (k) => (e) => setF({ ...f, [k]: e.currentTarget ? e.currentTarget.value : e });
  const save = () => run(() => rpc('mcca.agenda.save', { ...f, startsAt: new Date(f.startsAt).getTime(), endsAt: f.endsAt ? new Date(f.endsAt).getTime() : null }), 'Événement enregistré.').then((r) => r && onSaved());
  return html`<${Modal} title="Événement" onClose=${onClose} footer=${html`<${Button} kind="primary" busy=${busy} onClick=${save}>Enregistrer</${Button}>`}>
    <${Field} label="Titre"><${Input} value=${f.title} onInput=${set('title')} /></${Field}>
    <div class="grid c2"><${Field} label="Début"><${Input} type="datetime-local" value=${f.startsAt} onInput=${set('startsAt')} /></${Field}>
    <${Field} label="Fin"><${Input} type="datetime-local" value=${f.endsAt} onInput=${set('endsAt')} /></${Field}></div>
    <${Field} label="Entreprise (optionnel)"><${CompanySelect} value=${f.job} onChange=${set('job')} placeholder="— Aucune —" /></${Field}>
    <${Field} label="Détails"><${Textarea} value=${f.details} onInput=${set('details')} /></${Field}>
  </${Modal}>`;
}

function TaskForm({ onClose, onSaved }) {
  const [f, setF] = useState({ title: '', details: '', priority: 'normal', assignee: '', dueAt: '' });
  const [run, busy] = useAction();
  const set = (k) => (e) => setF({ ...f, [k]: e && e.currentTarget ? e.currentTarget.value : e });
  const save = () => run(() => rpc('mcca.tasks.save', { ...f, dueAt: f.dueAt ? new Date(f.dueAt).getTime() : null, assignee: f.assignee || undefined }), 'Tâche créée.').then((r) => r && onSaved());
  return html`<${Modal} title="Nouvelle tâche" onClose=${onClose} footer=${html`<${Button} kind="primary" busy=${busy} onClick=${save}>Créer</${Button}>`}>
    <${Field} label="Titre"><${Input} value=${f.title} onInput=${set('title')} /></${Field}>
    <div class="grid c2"><${Field} label="Échéance"><${Input} type="datetime-local" value=${f.dueAt} onInput=${set('dueAt')} /></${Field}>
    <${Field} label="Priorité"><${Select} value=${f.priority} onChange=${set('priority')} options=${Object.entries(PRIORITY).map(([value, [label]]) => ({ value, label }))} /></${Field}></div>
    <${Field} label="Assigner à"><${AgentSelect} value=${f.assignee} onChange=${set('assignee')} /></${Field}>
    <${Field} label="Détails"><${Textarea} value=${f.details} onInput=${set('details')} /></${Field}>
  </${Modal}>`;
}

export function AgendaApp({ open }) {
  const session = useSession();
  const tablet = session && session.device === 'tablet';
  const st = useRpc(tablet ? 'mcca.agenda.today' : 'mcca.agenda.list', {}, []);
  const [modal, setModal] = useState(null);
  const [run] = useAction();
  const setStatus = (t, status) => run(() => rpc('mcca.tasks.status', { id: t.id, status })).then(st.reload);
  const del = async (e) => { if (await confirmDialog('Supprimer cet événement ?', '', { danger: true })) run(() => rpc('mcca.agenda.delete', { id: e.id }), 'Supprimé.').then(st.reload); };
  return html`<${Page} title="Agenda" sub="Échéances automatiques, rendez-vous et tâches"
    actions=${tablet ? null : html`<${Button} icon="plus" onClick=${() => setModal('event')}>Événement</${Button}><${Button} icon="plus" onClick=${() => setModal('task')}>Tâche</${Button}>`}>
    <${Async} state=${st}>${(a) => html`<div class="grid c2">
      <${Card} title="Échéances">${a.deadlines && a.deadlines.length ? html`<div class="list">${a.deadlines.map((d) => html`<${Deadline} d=${d} open=${open} />`)}</div>` : html`<${Empty} text="Aucune échéance." />`}</${Card}>
      <${Card} title="Événements">${a.events && a.events.length ? html`<div class="list">${a.events.map((e) => html`<div class="item row between">
        <div><b>${e.title}</b><div class="muted" style="font-size:12px">${fmtDateTime(e.starts_at)}${e.job_label ? ` — ${e.job_label}` : ''}</div></div>
        ${tablet ? null : html`<${Button} size="sm" kind="ghost" onClick=${() => del(e)}>Suppr.</${Button}>`}</div>`)}</div>` : html`<${Empty} text="Aucun événement." />`}</${Card}>
      <${Card} title="Tâches">${a.tasks && a.tasks.length ? html`<div class="list">${a.tasks.map((t) => html`<div class="item row between">
        <div><b>${t.title}</b> <${StatusBadge} status=${t.priority} map=${PRIORITY} /><div class="muted" style="font-size:12px">${t.due_at ? `Échéance ${fmtDateTime(t.due_at)}` : ''}${t.assignee_name ? ` — ${t.assignee_name}` : ''}</div></div>
        <${Select} value=${t.status} onChange=${(e) => setStatus(t, e.currentTarget.value)} options=${Object.entries(TASK_STATUS).map(([value, [label]]) => ({ value, label }))} /></div>`)}</div>` : html`<${Empty} text="Aucune tâche." />`}</${Card}>
    </div>`}</${Async}>
    ${modal === 'event' ? html`<${EventForm} onClose=${() => setModal(null)} onSaved=${() => { setModal(null); st.reload(); }} />` : null}
    ${modal === 'task' ? html`<${TaskForm} onClose=${() => setModal(null)} onSaved=${() => { setModal(null); st.reload(); }} />` : null}
  </${Page}>`;
}

export function LegalApp({ citizen = false }) {
  const [q, setQ] = useState('');
  const st = useRpc(citizen ? 'citizen.laws' : 'mcca.legal', { q }, [q]);
  return html`<${Page} title="Référence légale" sub="Textes, manquements, infractions et barèmes">
    <${SearchInput} value=${q} onInput=${setQ} placeholder="Article, mot-clé…" />
    <div style="height:10px"></div>
    <${Async} state=${st}>${(r) => html`<div class="col">
      ${r.legal && r.legal.length ? html`<${Card} title="Textes">${r.legal.map((l) => html`<div style="margin-bottom:8px"><b class="gold">${l.article}</b> — ${l.text}</div>`)}</${Card}>` : null}
      ${r.manquements && r.manquements.length ? html`<${Card} title="Manquements"><${Table} columns=${[{ key: 'article', label: 'Article' }, { key: 'label', label: 'Manquement' }, { key: 'sanction', label: 'Sanction' }]} rows=${r.manquements} rowKey="article" /></${Card}>` : null}
      ${r.offences && r.offences.length ? html`<${Card} title="Infractions"><${Table} columns=${[{ key: 'label', label: 'Infraction' }, { key: 'class', label: 'Classe' }, { key: 'min', label: 'Min', num: true, render: (o) => fmtMoney(o.min) }, { key: 'max', label: 'Max', num: true, render: (o) => fmtMoney(o.max) }]} rows=${r.offences} rowKey="label" /></${Card}>` : null}
      ${r.fraud && r.fraud.length ? html`<${Card} title="Niveaux de fraude"><${Table} columns=${[{ key: 'label', label: 'Niveau' }, { key: 'rate', label: 'Taux', num: true, render: (f) => `${f.rate} %` }, { key: 'description', label: 'Description' }]} rows=${r.fraud} rowKey="label" /></${Card}>` : null}
    </div>`}</${Async}>
  </${Page}>`;
}

const LawsApp = () => html`<${LegalApp} citizen=${true} />`;
export { LawsApp };

export function BudgetApp() {
  const st = useRpc('mcca.budget.list', {}, []);
  const [edit, setEdit] = useState(null);
  const [run, busy] = useAction();
  const session = useSession();
  const total = (b, kind, k) => (b.items || []).filter((i) => i.kind === kind).reduce((a, i) => a + (Number(i[k]) || 0), 0);
  const save = () => run(() => rpc('mcca.budget.save', edit), 'Budget enregistré.').then((r) => { if (r) { setEdit(null); st.reload(); } });
  const del = async (b) => { if (await confirmDialog(`Supprimer « ${b.label} » ?`, '', { danger: true })) run(() => rpc('mcca.budget.delete', { id: b.id }), 'Supprimé.').then(st.reload); };
  const setItem = (i, k, v) => setEdit({ ...edit, items: edit.items.map((x, j) => (j === i ? { ...x, [k]: k === 'label' || k === 'kind' ? v : Number(v) || 0 } : x)) });
  return html`<${Async} state=${st}>${(d) => html`<${Page} title="Budget de l'État" sub=${`Trésorerie actuelle : ${d.treasury === null || d.treasury === undefined ? '—' : fmtMoney(d.treasury)}`}
    actions=${html`<${Button} icon="plus" onClick=${() => setEdit({ label: '', start: new Date().toISOString().slice(0, 10), opening: d.treasury || 0, items: (d.template && d.template.items || []).map((i) => ({ planned: 0, actual: 0, ...i })), misc: [], status: 'open' })}>Nouvelle période</${Button}>`}>
    <${Table} columns=${[
      { key: 'label', label: 'Période' }, { key: 'start_date', label: 'Du' }, { key: 'end_date', label: 'Au' },
      { key: 'rec', label: 'Recettes réalisées', num: true, render: (b) => fmtMoney(total(b, 'Recette', 'actual')) },
      { key: 'dep', label: 'Dépenses réalisées', num: true, render: (b) => fmtMoney(total(b, 'Dépense', 'actual')) },
      { key: 'status', label: 'État', render: (b) => html`<${Badge} tone=${b.status === 'open' ? 'gold' : ''}>${b.status === 'open' ? 'Ouverte' : 'Clôturée'}</${Badge}>` },
      { key: 'x', label: '', render: (b) => html`<div class="row"><${Button} size="sm" onClick=${(e) => { e.stopPropagation(); setEdit({ id: b.id, label: b.label, start: b.start_date, end: b.end_date, opening: b.opening, items: b.items || [], misc: b.misc || [], status: b.status }); }}>Modifier</${Button}>
        ${can(session.role, ['mcca.manage', 'governor']) ? html`<${Button} size="sm" kind="ghost" onClick=${(e) => { e.stopPropagation(); del(b); }}>Suppr.</${Button}>` : null}</div>` },
    ]} rows=${d.list} empty="Aucune période budgétaire." />
    ${edit ? html`<${Modal} wide title=${edit.id ? 'Modifier la période' : 'Nouvelle période'} onClose=${() => setEdit(null)} footer=${html`<${Button} kind="primary" busy=${busy} onClick=${save}>Enregistrer</${Button}>`}>
      <div class="grid c4">
        <${Field} label="Nom"><${Input} value=${edit.label} onInput=${(e) => setEdit({ ...edit, label: e.currentTarget.value })} /></${Field}>
        <${Field} label="Début"><${Input} type="date" value=${edit.start} onInput=${(e) => setEdit({ ...edit, start: e.currentTarget.value })} /></${Field}>
        <${Field} label="Solde d'ouverture"><${Input} type="number" value=${edit.opening} onInput=${(e) => setEdit({ ...edit, opening: Number(e.currentTarget.value) || 0 })} /></${Field}>
        <${Field} label="État"><${Select} value=${edit.status} onChange=${(e) => setEdit({ ...edit, status: e.currentTarget.value })} options=${[{ value: 'open', label: 'Ouverte' }, { value: 'closed', label: 'Clôturée' }]} /></${Field}>
      </div>
      <table class="table"><thead><tr><th>Ligne</th><th>Type</th><th class="num">Prévu</th><th class="num">Réalisé</th><th></th></tr></thead><tbody>
        ${edit.items.map((it, i) => html`<tr>
          <td><${Input} value=${it.label} onInput=${(e) => setItem(i, 'label', e.currentTarget.value)} /></td>
          <td><${Select} value=${it.kind} onChange=${(e) => setItem(i, 'kind', e.currentTarget.value)} options=${['Recette', 'Dépense']} /></td>
          <td><${Input} type="number" value=${it.planned} onInput=${(e) => setItem(i, 'planned', e.currentTarget.value)} /></td>
          <td><${Input} type="number" value=${it.actual} onInput=${(e) => setItem(i, 'actual', e.currentTarget.value)} /></td>
          <td><${Button} size="sm" kind="ghost" onClick=${() => setEdit({ ...edit, items: edit.items.filter((_, j) => j !== i) })}>×</${Button}></td></tr>`)}
      </tbody></table>
      <${Button} size="sm" onClick=${() => setEdit({ ...edit, items: [...edit.items, { label: '', kind: 'Dépense', planned: 0, actual: 0 }] })}>Ajouter une ligne</${Button}>
    </${Modal}>` : null}
  </${Page}>`}</${Async}>`;
}

export { fmtDate };
