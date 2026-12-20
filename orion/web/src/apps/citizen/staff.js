// Apps des agents : M.C.C.A (subventions, messages entreprises & RDV) et Gouvernement (validations, publications).
import {
  html, useState, Page, Card, Button, Field, Input, Textarea, Select, Badge, StatusBadge, Tabs, Async, Empty, KV, Modal, Stat, Table, SearchInput, Check,
  useRpc, useAction, rpc, confirmDialog, fmtDate, fmtDateTime, fmtMoney,
  SUBSIDY_STATUS, TICKET_STATUS, SLOT_STATUS, Timeline, LinkList, Thread, Composer, Notes, MasterList, useSelected,
} from './shared.js';
import { ProjectButton } from '../devices/project.js';

// ---------------------------------------------------------------------------------------------
// M.C.C.A — instruction des subventions
// ---------------------------------------------------------------------------------------------
function ProposeModal({ r, onClose, onDone }) {
  const [amount, setAmount] = useState(String(r.amount_proposed ?? r.amount_requested));
  const [weeks, setWeeks] = useState(String(r.weeks));
  const [opinion, setOpinion] = useState(r.opinion || '');
  const [run, busy] = useAction();
  return html`<${Modal} title=${`Avis favorable — ${r.number}`} onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind="primary" busy=${busy} disabled=${!opinion.trim()} onClick=${async () => { if (await run(() => rpc('subsidies.propose', { id: r.id, amount: Number(amount), weeks: Number(weeks), opinion }), 'Transmise au Gouverneur.')) onDone(); }}>Transmettre au Gouverneur</${Button}>`}>
    <div class="grid c2">
      <${Field} label="Montant par versement" hint=${`Demandé : ${fmtMoney(r.amount_requested)}`}><${Input} type="number" min="0" value=${amount} onInput=${(e) => setAmount(e.currentTarget.value)} /></${Field}>
      <${Field} label="Versements hebdomadaires" hint=${`Demandés : ${r.weeks_requested}`}><${Input} type="number" min="1" value=${weeks} onInput=${(e) => setWeeks(e.currentTarget.value)} /></${Field}>
    </div>
    <div class="faint">Total : <b class="gold">${fmtMoney((Number(amount) || 0) * (Number(weeks) || 0))}</b></div>
    <${Field} label="Avis motivé du M.C.C.A *" hint="Visible du Gouverneur, pas de l'entreprise."><${Textarea} value=${opinion} onInput=${(e) => setOpinion(e.currentTarget.value)} /></${Field}>
  </${Modal}>`;
}

function CreateForModal({ onClose, onDone }) {
  const jobs = useRpc('jobs.list');
  const [f, setF] = useState({ job: '', amount: '', weeks: '1', reason: '', usage: '' });
  const [run, busy] = useAction();
  const set = (k) => (e) => setF({ ...f, [k]: e.currentTarget.value });
  return html`<${Modal} title="Demande au nom d'une entreprise" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind="primary" busy=${busy} disabled=${!f.job || !f.amount || !f.reason.trim() || !f.usage.trim()} onClick=${async () => { const r = await run(() => rpc('subsidies.createFor', { ...f, amount: Number(f.amount), weeks: Number(f.weeks) }), 'Demande créée.'); if (r) onDone(r.id); }}>Créer</${Button}>`}>
    <${Field} label="Entreprise *"><${Select} placeholder="— Entreprise —" value=${f.job} options=${(jobs.data || []).map((j) => ({ value: j.name, label: j.label }))} onChange=${set('job')} /></${Field}>
    <div class="grid c2"><${Field} label="Montant par versement *"><${Input} type="number" value=${f.amount} onInput=${set('amount')} /></${Field}>
      <${Field} label="Versements *"><${Input} type="number" min="1" value=${f.weeks} onInput=${set('weeks')} /></${Field}></div>
    <${Field} label="Motif *"><${Textarea} value=${f.reason} onInput=${set('reason')} /></${Field}>
    <${Field} label="Usage prévu *"><${Textarea} value=${f.usage} onInput=${set('usage')} /></${Field}>
  </${Modal}>`;
}

function McSubsidyView({ id, onBack }) {
  const st = useRpc('subsidies.detail', { id }, [id]);
  const colleagues = useRpc('subsidies.colleagues');
  const [tab, setTab] = useState('file');
  const [modal, setModal] = useState(null);
  const [run, busy] = useAction();
  const act = (fn, ok) => run(fn, ok).then((r) => { if (r) st.reload(); return r; });
  return html`<${Async} state=${st}>${(d) => {
    const r = d.request;
    const open = ['submitted', 'review', 'missing'].includes(r.status);
    return html`<div class="col">
      <div class="row between wrap">
        <div class="row"><${Button} kind="ghost" size="sm" icon="back" onClick=${onBack}>Retour</${Button}>
          <div><div class="classif">${r.number}</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${r.job_label}</h2>
            <div class="muted" style="font-size:12.5px">Déposée le ${fmtDateTime(r.created_at)} par ${r.requester_name}${r.created_by_mcca ? ' (M.C.C.A)' : ''}</div></div></div>
        <div class="row"><${StatusBadge} status=${r.status} map=${SUBSIDY_STATUS} /><${ProjectButton} kind="subsidy_notice" refId=${r.id} /></div>
      </div>
      <div class="grid c3">
        <${Stat} label="Demandé" value=${fmtMoney(r.amount_requested * r.weeks_requested)} hint=${`${fmtMoney(r.amount_requested)} × ${r.weeks_requested}`} />
        <${Stat} label="Proposé" value=${r.amount_proposed != null ? fmtMoney(r.amount_proposed * r.weeks) : '—'} hint=${r.amount_proposed != null ? `${fmtMoney(r.amount_proposed)} × ${r.weeks}` : ''} tone="gold" />
        <${Stat} label="Versé" value=${fmtMoney(r.paid_total)} hint=${`${r.paid_weeks}/${r.weeks}`} />
      </div>
      <${Card}><div class="row wrap between">
        <div class="row wrap"><span class="muted" style="font-size:12.5px">Instructeur : <b>${r.assignee_name || 'non assigné'}</b></span>
          ${open && colleagues.data ? html`<${Select} style="max-width:210px" placeholder="Assigner à…" value="" options=${colleagues.data.map((a) => ({ value: a.identifier, label: a.name }))}
            onChange=${(e) => e.currentTarget.value && act(() => rpc('subsidies.assign', { id, identifier: e.currentTarget.value }), 'Demande assignée.')} />` : null}
          ${open ? html`<${Button} size="sm" icon="hand" onClick=${() => act(() => rpc('subsidies.assign', { id }), 'Prise en charge.')}>Prendre</${Button}>` : null}</div>
        <div class="row wrap">
          ${['submitted', 'review'].includes(r.status) ? html`<${Button} size="sm" icon="alert" busy=${busy} onClick=${async () => { const b = await confirmDialog('Demander des pièces', '', { okLabel: 'Envoyer', input: { label: 'Pièces demandées', required: true } }); if (b) act(() => rpc('subsidies.requestMissing', { id, body: b }), 'Demande envoyée.'); }}>Pièces</${Button}>` : null}
          ${['submitted', 'review'].includes(r.status) ? html`<${Button} size="sm" kind="primary" icon="check" onClick=${() => setModal('propose')}>Avis favorable</${Button}>` : null}
          ${open ? html`<${Button} size="sm" kind="danger" busy=${busy} onClick=${async () => { const b = await confirmDialog('Refuser la demande', 'La demande sera refusée sans passer par le Gouverneur.', { danger: true, okLabel: 'Refuser', input: { label: 'Motif', required: true } }); if (b) act(() => rpc('subsidies.reject', { id, reason: b }), 'Demande refusée.'); }}>Refuser</${Button}>` : null}
          ${r.status === 'awaiting_gov' ? html`<${Button} size="sm" busy=${busy} onClick=${() => act(() => rpc('subsidies.recall', { id }), 'Demande rappelée en instruction.')}>Rappeler en instruction</${Button}>` : null}
        </div></div></${Card}>
      ${r.opinion ? html`<div class="alert info"><b>Avis du M.C.C.A</b>${r.proposed_by_name ? ` (${r.proposed_by_name})` : ''} : ${r.opinion}</div>` : null}
      ${r.gov_name ? html`<div class=${r.status === 'refused' ? 'alert bad' : 'alert ok'}>Gouverneur : ${r.gov_name} — ${fmtDateTime(r.decided_at)}${r.gov_reason ? ` — ${r.gov_reason}` : ''}</div>` : null}
      <${Tabs} value=${tab} onChange=${setTab} tabs=${[{ id: 'file', label: 'Demande' }, { id: 'msg', label: 'Messages', count: d.messages.length }, { id: 'tl', label: 'Chronologie' }, { id: 'notes', label: 'Notes internes', count: d.notes.length }, { id: 'hist', label: 'Historique entreprise' }]} />
      ${tab === 'file' ? html`<${Card}><${KV} items=${[['Motif', html`<div style="white-space:pre-wrap">${r.reason}</div>`], ['Usage prévu', html`<div style="white-space:pre-wrap">${r.usage_plan}</div>`], ['Justificatifs', html`<${LinkList} links=${r.links} />`]]} /></${Card}>` : null}
      ${tab === 'msg' ? html`<${Card}><div class="col"><${Thread} messages=${d.messages} meSide="agent" />
        <${Composer} busy=${busy} onSend=${(body, links) => act(() => rpc('subsidies.reply', { id, body, links }), 'Message envoyé.')} /></div></${Card}>` : null}
      ${tab === 'tl' ? html`<${Card}><${Timeline} events=${d.events} /></${Card}>` : null}
      ${tab === 'notes' ? html`<${Card}><${Notes} notes=${d.notes} busy=${busy} onAdd=${(body) => act(() => rpc('subsidies.note', { id, body }), 'Note ajoutée.')} /></${Card}>` : null}
      ${tab === 'hist' ? html`<${Card}><${Table} rows=${d.history} empty="Aucune autre demande." columns=${[
        { key: 'number', label: 'N°' }, { key: 'created_at', label: 'Date', render: (x) => fmtDate(x.created_at) },
        { key: 'amount', label: 'Montant', num: true, render: (x) => `${fmtMoney(x.amount)} × ${x.weeks}` },
        { key: 'status', label: 'Statut', render: (x) => html`<${StatusBadge} status=${x.status} map=${SUBSIDY_STATUS} />` }]} /></${Card}>` : null}
      ${modal === 'propose' ? html`<${ProposeModal} r=${r} onClose=${() => setModal(null)} onDone=${() => { setModal(null); st.reload(); }} />` : null}
    </div>`;
  }}</${Async}>`;
}

export function McSubsidiesApp({ params = {} }) {
  const [status, setStatus] = useState('open');
  const [assignee, setAssignee] = useState('');
  const [q, setQ] = useState('');
  const [sel, setSel] = useSelected(params.id);
  const [creating, setCreating] = useState(false);
  const st = useRpc('subsidies.queue', { status, assignee, q }, [sel]);
  if (sel) return html`<${Page} title="Subventions"><${McSubsidyView} id=${sel} onBack=${() => { setSel(null); st.reload(); }} /></${Page}>`;
  const c = (st.data && st.data.counts) || {};
  return html`<${Page} title="Subventions" sub="Instruction des demandes ; le Gouverneur valide ensuite la transaction."
    actions=${html`<${SearchInput} value=${q} onInput=${setQ} /><${Button} icon="plus" onClick=${() => setCreating(true)}>Au nom d'une entreprise</${Button}>`}>
    <div class="grid c4">
      <${Stat} label="À instruire" value=${(c.submitted || 0) + (c.review || 0)} />
      <${Stat} label="Pièces manquantes" value=${c.missing || 0} tone=${c.missing ? 'warn' : ''} />
      <${Stat} label="Chez le Gouverneur" value=${c.awaiting_gov || 0} tone="gold" />
      <${Stat} label="Versements en cours" value=${(c.active || 0) + (c.approved || 0)} tone="ok" />
    </div>
    <${Tabs} value=${status} onChange=${setStatus} tabs=${[{ id: 'open', label: 'En instruction' }, { id: 'awaiting_gov', label: 'En attente du Gouverneur' }, { id: 'active', label: 'Actives' }, { id: 'done', label: 'Versées' }, { id: 'refused', label: 'Refusées' }, { id: 'all', label: 'Toutes' }]} />
    <div class="row"><${Select} style="max-width:200px" value=${assignee} onChange=${(e) => setAssignee(e.currentTarget.value)} options=${[{ value: '', label: 'Tous les instructeurs' }, { value: 'me', label: 'Assignées à moi' }, { value: 'none', label: 'Non assignées' }]} /></div>
    <${Card} flush><${Async} state=${st}>${(d) => html`<${Table} rows=${d.rows} onRow=${(r) => setSel(r.id)} maxHeight=${480} empty="Aucune demande." columns=${[
      { key: 'number', label: 'N°', render: (r) => html`<span class="mono" style="font-size:12px">${r.number}</span>${r.agent_unread ? html` <${Badge} tone="gold">•</${Badge}>` : null}` },
      { key: 'job_label', label: 'Entreprise' },
      { key: 'amount', label: 'Montant', num: true, render: (r) => `${fmtMoney(r.amount_proposed ?? r.amount_requested)} × ${r.weeks}` },
      { key: 'status', label: 'Statut', render: (r) => html`<${StatusBadge} status=${r.status} map=${SUBSIDY_STATUS} />` },
      { key: 'assignee_name', label: 'Instructeur', render: (r) => r.assignee_name || html`<span class="faint">—</span>` },
      { key: 'created_at', label: 'Dépôt', render: (r) => fmtDate(r.created_at) },
    ]} />`}</${Async}></${Card}>
    ${creating ? html`<${CreateForModal} onClose=${() => setCreating(false)} onDone=${(id) => { setCreating(false); setSel(id); }} />` : null}
  </${Page}>`;
}

// ---------------------------------------------------------------------------------------------
// M.C.C.A — messages entreprises & rendez-vous (tous appareils)
// ---------------------------------------------------------------------------------------------
function TicketView({ id, onChanged }) {
  const st = useRpc('inbox.get', { id }, [id]);
  const colleagues = useRpc('inbox.colleagues');
  const [tab, setTab] = useState('msg');
  const [run, busy] = useAction();
  const act = (fn, ok) => run(fn, ok).then((r) => { if (r) { st.reload(); onChanged(); } return r; });
  return html`<${Async} state=${st}>${(d) => {
    const t = d.ticket;
    return html`<div class="col">
      <div class="row between wrap"><div><div class="classif">${t.number} · ${t.subjectLabel}</div><h2 style="margin:2px 0 0;font:600 17px var(--font-serif)">${t.title}</h2>
        <div class="muted" style="font-size:12.5px">${t.job_label} · ${t.opened_by_name}</div></div>
        <div class="row wrap"><${StatusBadge} status=${t.status} map=${TICKET_STATUS} />
          ${colleagues.data ? html`<${Select} style="max-width:180px" placeholder=${t.assignee_name ? `Suivi : ${t.assignee_name}` : 'Attribuer…'} value="" options=${colleagues.data.map((a) => ({ value: a.identifier, label: a.name }))}
            onChange=${(e) => e.currentTarget.value && act(() => rpc('inbox.assign', { id, identifier: e.currentTarget.value }), 'Conversation attribuée.')} />` : null}
          <${Button} size="sm" busy=${busy} onClick=${() => act(() => rpc('inbox.setStatus', { id, status: t.status === 'closed' ? 'open' : 'closed' }), t.status === 'closed' ? 'Conversation rouverte.' : 'Conversation close.')}>${t.status === 'closed' ? 'Rouvrir' : 'Clore'}</${Button}></div></div>
      <${Tabs} value=${tab} onChange=${setTab} tabs=${[{ id: 'msg', label: 'Messages', count: d.messages.length }, { id: 'notes', label: 'Notes internes', count: d.notes.length }, { id: 'tl', label: 'Chronologie' }]} />
      ${tab === 'msg' ? html`<${Card}><div class="col"><${Thread} messages=${d.messages} meSide="agent" />
        ${d.appointments.length ? html`<div class="alert info">Rendez-vous : ${d.appointments.map((a) => `${fmtDateTime(a.starts_at)} (${(SLOT_STATUS[a.status] || [a.status])[0]})`).join(' · ')}</div>` : null}
        <${Composer} busy=${busy} templates=${d.templates} vars=${{ nom: t.opened_by_name, numero: t.number }}
          onSend=${(body, links, opts) => act(() => rpc('inbox.reply', { id, body, links, close: !!(opts && opts.close) }), 'Réponse envoyée.')}
          extra=${(body, send) => html`<${Button} size="sm" disabled=${!body.trim()} onClick=${() => send({ close: true })}>Répondre et clore</${Button}>`} /></div></${Card}>` : null}
      ${tab === 'notes' ? html`<${Card}><${Notes} notes=${d.notes} busy=${busy} onAdd=${(body) => act(() => rpc('inbox.note', { id, body }), 'Note ajoutée.')} /></${Card}>` : null}
      ${tab === 'tl' ? html`<${Card}><${Timeline} events=${d.events} /></${Card}>` : null}
    </div>`;
  }}</${Async}>`;
}

function SlotsPanel() {
  const [scope, setScope] = useState('mine');
  const st = useRpc('appointments.agenda', { scope }, [scope]);
  const [f, setF] = useState({ date: '', time: '14:00', duration: '30', count: '4', location: '' });
  const [run, busy] = useAction();
  const set = (k) => (e) => setF({ ...f, [k]: e.currentTarget.value });
  const create = async () => {
    const start = new Date(`${f.date}T${f.time}:00`).getTime();
    if (!Number.isFinite(start)) return;
    if (await run(() => rpc('appointments.createSlots', { start, duration: Number(f.duration), count: Number(f.count), location: f.location }), 'Créneaux publiés.')) st.reload();
  };
  const reasonCancel = async (r) => {
    const reason = await confirmDialog('Annuler ce créneau ?', r.status === 'booked' ? `L'entreprise ${r.job_label} sera prévenue.` : '', { danger: true, okLabel: 'Annuler le créneau', input: { label: 'Motif (facultatif)' } });
    if (reason !== null && reason !== false) { if (await run(() => rpc('appointments.cancelSlot', { id: r.id, reason }), 'Créneau annulé.')) st.reload(); }
  };
  return html`<div class="col">
    <${Card} title="Publier des créneaux"><div class="row wrap" style="align-items:flex-end">
      <${Field} label="Date"><${Input} type="date" value=${f.date} onInput=${set('date')} /></${Field}>
      <${Field} label="Début"><${Input} type="time" value=${f.time} onInput=${set('time')} /></${Field}>
      <${Field} label="Durée (min)"><${Input} type="number" style="width:90px" value=${f.duration} onInput=${set('duration')} /></${Field}>
      <${Field} label="Nombre"><${Input} type="number" style="width:80px" value=${f.count} onInput=${set('count')} /></${Field}>
      <${Field} label="Lieu"><${Input} value=${f.location} placeholder="Bureau du M.C.C.A" onInput=${set('location')} /></${Field}>
      <${Button} kind="primary" icon="plus" busy=${busy} disabled=${!f.date || !f.time} onClick=${create}>Publier</${Button}>
    </div></${Card}>
    <${Card} title="Agenda" actions=${html`<${Select} value=${scope} onChange=${(e) => setScope(e.currentTarget.value)} options=${[{ value: 'mine', label: 'Mes créneaux' }, { value: 'all', label: 'Tout le service' }]} />`}>
      <${Async} state=${st}>${(rows) => html`<${Table} rows=${rows} maxHeight=${360} empty="Aucun créneau." columns=${[
        { key: 'starts_at', label: 'Date', render: (r) => fmtDateTime(r.starts_at) },
        { key: 'd', label: 'Durée', render: (r) => `${Math.round((r.ends_at - r.starts_at) / 60000)} min` },
        scope === 'all' && { key: 'agent_name', label: 'Agent' },
        { key: 'job_label', label: 'Entreprise', render: (r) => (r.job_label ? html`<b>${r.job_label}</b><div class="faint" style="font-size:11.5px">${r.subject || ''}</div>` : html`<span class="faint">—</span>`) },
        { key: 'status', label: 'Statut', render: (r) => html`<${StatusBadge} status=${r.status} map=${SLOT_STATUS} />` },
        { key: 'x', label: '', render: (r) => html`<div class="row">${r.status === 'booked' ? html`<${Button} size="sm" onClick=${() => run(() => rpc('appointments.markDone', { id: r.id }), 'Rendez-vous tenu.').then((x) => x && st.reload())}>Tenu</${Button}>` : null}
          ${['open', 'booked'].includes(r.status) ? html`<${Button} size="sm" kind="danger" onClick=${() => reasonCancel(r)}>Annuler</${Button}>` : null}</div>` },
      ].filter(Boolean)} />`}</${Async}></${Card}>
  </div>`;
}

export function InboxApp({ params = {} }) {
  const [tab, setTab] = useState(params.tab === 'rdv' ? 'rdv' : 'msg');
  const [status, setStatus] = useState('active');
  const [assignee, setAssignee] = useState('');
  const [q, setQ] = useState('');
  const [sel, setSel] = useSelected(params.ticket);
  const st = useRpc(tab === 'msg' ? 'inbox.list' : null, { status, assignee, q }, [tab]);
  const c = (st.data && st.data.counts) || {};
  return html`<${Page} title="Messages entreprises & RDV" sub="Boîte de réception du M.C.C.A et créneaux de rendez-vous.">
    <${Tabs} value=${tab} onChange=${setTab} tabs=${[{ id: 'msg', label: 'Messages', count: c.unread }, { id: 'rdv', label: 'Rendez-vous' }]} />
    ${tab === 'msg' ? html`<div class="split">
      <${Card} flush>
        <div class="col" style="padding:10px 12px;gap:8px">
          <${SearchInput} value=${q} onInput=${setQ} />
          <div class="row"><${Select} value=${status} onChange=${(e) => setStatus(e.currentTarget.value)} options=${[{ value: 'active', label: 'En cours' }, { value: 'open', label: 'À répondre' }, { value: 'pending', label: 'En attente entreprise' }, { value: 'closed', label: 'Closes' }, { value: 'all', label: 'Toutes' }]} />
            <${Select} value=${assignee} onChange=${(e) => setAssignee(e.currentTarget.value)} options=${[{ value: '', label: 'Tous' }, { value: 'me', label: 'Les miennes' }, { value: 'none', label: 'Non attribuées' }]} /></div>
        </div>
        <${Async} state=${st}>${(d) => html`<${MasterList} items=${d.rows} selected=${sel} onSelect=${setSel} empty="Aucune conversation."
          render=${(t) => html`<div class="row between"><b class="ellipsis" style="font-size:13px">${t.job_label}</b>${t.agent_unread ? html`<${Badge} tone="gold">Nouveau</${Badge}>` : null}</div>
            <div class="ellipsis muted" style="font-size:12.5px">${t.title}</div>
            <div class="row between" style="margin-top:3px"><span class="faint" style="font-size:11px">${t.subjectLabel} · ${fmtDateTime(t.last_message_at)}</span><${StatusBadge} status=${t.status} map=${TICKET_STATUS} /></div>`} />`}</${Async}>
      </${Card}>
      <div style="min-width:0">${sel ? html`<${TicketView} id=${sel} onChanged=${st.reload} />` : html`<${Card}><${Empty} icon="mail" text="Sélectionnez une conversation." /></${Card}>`}</div>
    </div>` : html`<${SlotsPanel} />`}
  </${Page}>`;
}

// ---------------------------------------------------------------------------------------------
// Gouvernement — validations financières (le Gouverneur valide uniquement la transaction)
// ---------------------------------------------------------------------------------------------
export function ValidationsApp({ params = {} }) {
  const st = useRpc('gov.validations.list');
  const [tab, setTab] = useState('pending');
  const [sel, setSel] = useSelected(params.id);
  const [run, busy] = useAction();
  const decide = async (r, approve) => {
    let reason = '';
    if (approve) {
      if (!(await confirmDialog('Approuver la transaction ?', `${r.job_label} : ${fmtMoney(r.amount_proposed)} × ${r.weeks} versement(s) = ${fmtMoney(r.total)}.`, { okLabel: 'Approuver' }))) return;
    } else {
      reason = await confirmDialog('Refuser la transaction ?', '', { danger: true, okLabel: 'Refuser', input: { label: 'Motif du refus', required: true } });
      if (!reason) return;
    }
    if (await run(() => rpc('gov.validations.decide', { id: r.id, approve, reason }), approve ? 'Transaction approuvée.' : 'Transaction refusée.')) { setSel(null); st.reload(); }
  };
  return html`<${Page} title="Validations financières" sub="Subventions instruites par le M.C.C.A : approuvez ou refusez la transaction.">
    <${Async} state=${st}>${(d) => {
      const list = tab === 'pending' ? d.pending : d.history;
      const cur = list.find((r) => r.id === sel);
      return html`<div class="col">
        <div class="grid c3">
          <${Stat} label="En attente" value=${d.stats.pending} tone=${d.stats.pending ? 'warn' : ''} hint=${fmtMoney(d.stats.pendingTotal)} />
          <${Stat} label="Subventions actives" value=${d.stats.active} tone="ok" />
          <${Stat} label="Total versé" value=${fmtMoney(d.stats.paidTotal)} />
        </div>
        <${Tabs} value=${tab} onChange=${(v) => { setTab(v); setSel(null); }} tabs=${[{ id: 'pending', label: 'À valider', count: d.pending.length }, { id: 'history', label: 'Historique' }]} />
        <div class="split">
          <${Card} flush><${MasterList} items=${list} selected=${sel} onSelect=${setSel} empty=${tab === 'pending' ? 'Aucune transaction à valider.' : 'Aucune décision.'}
            render=${(r) => html`<div class="row between"><b style="font-size:13px">${r.job_label}</b><span class="gold">${fmtMoney(r.total)}</span></div>
              <div class="row between" style="margin-top:3px"><span class="faint mono" style="font-size:11.5px">${r.number}</span><${StatusBadge} status=${r.status} map=${SUBSIDY_STATUS} /></div>`} /></${Card}>
          <div style="min-width:0">${cur ? html`<${Card} title=${`${cur.number} — ${cur.job_label}`} actions=${html`<${ProjectButton} kind="subsidy_notice" refId=${cur.id} />`}>
            <div class="col">
              <${KV} items=${[
                ['Montant retenu', html`<b class="gold">${fmtMoney(cur.amount_proposed)}</b> × ${cur.weeks} versement(s) hebdomadaire(s)`],
                ['Total', fmtMoney(cur.total)], ['Demandé initialement', `${fmtMoney(cur.amount_requested)} × ${cur.weeks_requested}`],
                ['Motif', html`<div style="white-space:pre-wrap">${cur.reason}</div>`], ['Usage', html`<div style="white-space:pre-wrap">${cur.usage_plan}</div>`],
                ['Justificatifs', html`<${LinkList} links=${cur.links} />`],
                ['Avis du M.C.C.A', html`<div style="white-space:pre-wrap">${cur.opinion || '—'}</div><div class="faint" style="font-size:11.5px">${cur.proposed_by_name || ''} · ${fmtDateTime(cur.proposed_at)}</div>`],
                cur.gov_name && ['Décision', `${cur.gov_name} — ${fmtDateTime(cur.decided_at)}${cur.gov_reason ? ` — ${cur.gov_reason}` : ''}`],
                cur.paid_weeks ? ['Versements', `${cur.paid_weeks}/${cur.weeks} — ${fmtMoney(cur.paid_total)}`] : null,
              ]} />
              ${cur.status === 'awaiting_gov' ? html`<div class="row end"><${Button} kind="danger" busy=${busy} onClick=${() => decide(cur, false)}>Refuser</${Button}>
                <${Button} kind="primary" icon="check" busy=${busy} onClick=${() => decide(cur, true)}>Approuver la transaction</${Button}></div>` : null}
            </div></${Card}>` : html`<${Card}><${Empty} icon="seal" text="Sélectionnez une demande." /></${Card}>`}</div>
        </div></div>`;
    }}</${Async}>
  </${Page}>`;
}

// ---------------------------------------------------------------------------------------------
// Gouvernement — publications (décrets, règles, annonces) versionnées
// ---------------------------------------------------------------------------------------------
function Editor({ pub, kinds, onClose, onDone }) {
  const [f, setF] = useState({ kind: pub ? pub.kind : (kinds[0] || {}).id, title: pub ? pub.title : '', summary: pub ? pub.summary : '', body: pub ? pub.body : '' });
  const [sms, setSms] = useState(false);
  const [run, busy] = useAction();
  const set = (k) => (e) => setF({ ...f, [k]: e.currentTarget.value });
  const save = async (publish) => {
    const r = await run(() => rpc('gov.publications.save', { ...f, groupId: pub ? pub.group_id : undefined, publish, sms }), publish ? 'Publication en ligne.' : 'Brouillon enregistré.');
    if (r) onDone();
  };
  return html`<${Modal} wide title=${pub ? `Nouvelle version — ${pub.number}` : 'Nouvelle publication'} onClose=${onClose} footer=${html`
    <${Check} label="Envoyer une alerte lb-phone" checked=${sms} onChange=${setSms} /><span style="flex:1"></span>
    <${Button} onClick=${onClose}>Annuler</${Button}><${Button} busy=${busy} onClick=${() => save(false)}>Brouillon</${Button}>
    <${Button} kind="primary" icon="megaphone" busy=${busy} disabled=${!f.title.trim() || !f.body.trim()} onClick=${() => save(true)}>Publier</${Button}>`}>
    <div class="grid c2"><${Field} label="Type"><${Select} value=${f.kind} options=${kinds.map((k) => ({ value: k.id, label: k.label }))} onChange=${set('kind')} /></${Field}>
      <${Field} label="Titre *"><${Input} value=${f.title} onInput=${set('title')} /></${Field}></div>
    <${Field} label="Résumé"><${Input} value=${f.summary} onInput=${set('summary')} /></${Field}>
    <${Field} label="Texte *" hint="HTML simple accepté (p, h2, h3, ul, li, b, i, table). Tout le reste est retiré."><${Textarea} style="min-height:220px;font-family:var(--font-mono)" value=${f.body} onInput=${set('body')} /></${Field}>
    ${f.body ? html`<div class="paper"><div class="faint" style="font-size:11px">Aperçu (texte)</div><h2>${f.title}</h2><div style="white-space:pre-wrap">${f.body.replace(/<[^>]*>/g, '')}</div></div>` : null}
  </${Modal}>`;
}

export function PublicationsApp() {
  const st = useRpc('gov.publications.list');
  const [edit, setEdit] = useState(null); // { pub } | { pub: null }
  const [hist, setHist] = useState(null);
  const histSt = useRpc(hist ? 'gov.publications.history' : null, { groupId: hist }, [hist]);
  const [run] = useAction();
  const STATUS = { draft: ['Brouillon', ''], published: ['En ligne', 'ok'], replaced: ['Remplacée', ''], archived: ['Archivée', 'bad'] };
  return html`<${Page} title="Publications" sub="Décrets, règles en vigueur et annonces publiques (visibles dans l'espace citoyen)."
    actions=${html`<${Button} kind="primary" icon="plus" onClick=${() => setEdit({ pub: null })}>Nouvelle publication</${Button}>`}>
    <${Card} flush><${Async} state=${st}>${(d) => html`<${Table} rows=${d.rows} empty="Aucune publication." columns=${[
      { key: 'number', label: 'N°', render: (r) => html`<span class="mono" style="font-size:12px">${r.number}</span><div class="faint" style="font-size:11px">v${r.version}</div>` },
      { key: 'kind', label: 'Type', render: (r) => html`<${Badge} tone="gold">${r.kindLabel}</${Badge}>` },
      { key: 'title', label: 'Titre', render: (r) => html`<b>${r.title}</b><div class="faint" style="font-size:11.5px">${r.author_name}</div>` },
      { key: 'status', label: 'Statut', render: (r) => html`<${StatusBadge} status=${r.status} map=${STATUS} />` },
      { key: 'published_at', label: 'Publiée', render: (r) => fmtDate(r.published_at) },
      { key: 'x', label: '', render: (r) => html`<div class="row">
        <${Button} size="sm" onClick=${() => setEdit({ pub: r })}>Modifier</${Button}>
        <${Button} size="sm" kind="ghost" icon="clock" onClick=${() => setHist(r.group_id)} />
        ${r.status !== 'archived' ? html`<${Button} size="sm" kind="danger" onClick=${async () => { if (await confirmDialog('Archiver cette publication ?', 'Elle ne sera plus visible du public.', { danger: true })) { if (await run(() => rpc('gov.publications.archive', { groupId: r.group_id }), 'Publication archivée.')) st.reload(); } }}>Archiver</${Button}>` : null}</div>` },
    ]} />`}</${Async}></${Card}>
    ${edit && st.data ? html`<${Editor} pub=${edit.pub} kinds=${st.data.kinds} onClose=${() => setEdit(null)} onDone=${() => { setEdit(null); st.reload(); }} />` : null}
    ${hist ? html`<${Modal} wide title="Historique des versions" onClose=${() => setHist(null)}><${Async} state=${histSt}>${(rows) => html`<div class="col">${rows.map((v) => html`<${Card} key=${v.id}
      title=${`Version ${v.version} — ${v.title}`} actions=${html`<${StatusBadge} status=${v.status} map=${STATUS} />`}>
      <div class="faint" style="font-size:11.5px;margin-bottom:6px">${v.author_name} · ${fmtDateTime(v.published_at || v.created_at)}</div>
      <div class="paper" dangerouslySetInnerHTML=${{ __html: v.body }}></div></${Card}>`)}</div>`}</${Async}></${Modal}>` : null}
  </${Page}>`;
}

