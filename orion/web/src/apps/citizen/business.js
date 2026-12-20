// Espace entreprise (patron / co-patron) : demandes de subvention, contact avec le M.C.C.A (messages, rendez-vous).
import {
  html, useState, Page, Card, Button, Field, Input, Textarea, Select, Badge, StatusBadge, Tabs, Async, Empty, KV, Modal, Stat, Table,
  useRpc, useAction, rpc, confirmDialog, fmtDate, fmtDateTime, fmtMoney,
  SUBSIDY_STATUS, TICKET_STATUS, SLOT_STATUS, Timeline, LinkList, LinksEditor, cleanLinkList, Thread, Composer, MasterList, useSelected,
} from './shared.js';
import { ProjectButton } from '../devices/project.js';

// ---------------------------------------------------------------------------------------------
// Demandes de subvention
// ---------------------------------------------------------------------------------------------
function NewSubsidy({ onClose, onDone }) {
  const cfg = useRpc('subsidies.settings');
  const [f, setF] = useState({ amount: '', weeks: '1', reason: '', usage: '' });
  const [links, setLinks] = useState([]);
  const [run, busy] = useAction();
  const set = (k) => (e) => setF({ ...f, [k]: e.currentTarget.value });
  const c = cfg.data || {};
  const total = (Number(f.amount) || 0) * (Number(f.weeks) || 1);
  const go = async () => {
    const r = await run(() => rpc('subsidies.create', { ...f, amount: Number(f.amount), weeks: Number(f.weeks), links: cleanLinkList(links) }), 'Demande transmise au M.C.C.A.');
    if (r) onDone(r.id);
  };
  return html`<${Modal} wide title="Nouvelle demande de subvention" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind="primary" icon="send" busy=${busy} disabled=${!f.amount || !f.reason.trim() || !f.usage.trim()} onClick=${go}>Déposer la demande</${Button}>`}>
    <div class="alert info" style="font-size:12.5px">Circuit : le M.C.C.A instruit votre demande (pièces, montant, avis), puis le Gouverneur valide la transaction. Les versements sont ensuite automatiques chaque semaine.</div>
    <div class="grid c2">
      <${Field} label="Montant par versement *" hint=${c.maxAmount ? `Entre ${fmtMoney(c.minAmount)} et ${fmtMoney(c.maxAmount)}` : ''}><${Input} type="number" min="0" value=${f.amount} onInput=${set('amount')} /></${Field}>
      <${Field} label="Nombre de versements hebdomadaires *" hint="1 = versement unique."><${Input} type="number" min="1" max=${c.maxWeeks || 12} value=${f.weeks} onInput=${set('weeks')} /></${Field}>
    </div>
    <div class="faint">Total demandé : <b class="gold">${fmtMoney(total)}</b></div>
    <${Field} label="Motif *"><${Textarea} value=${f.reason} onInput=${set('reason')} /></${Field}>
    <${Field} label="Usage prévu des fonds *"><${Textarea} value=${f.usage} onInput=${set('usage')} /></${Field}>
    <${Field} label=${`Justificatifs${c.requireLinks ? ` (au moins ${c.requireLinks})` : ''}`}><${LinksEditor} value=${links} onChange=${setLinks} max=${6} hosts=${c.allowedHosts} /></${Field}>
  </${Modal}>`;
}

function SubsidyDetail({ id, onChanged }) {
  const st = useRpc('subsidies.get', { id }, [id]);
  const [tab, setTab] = useState('follow');
  const [links, setLinks] = useState([]);
  const [msg, setMsg] = useState('');
  const [run, busy] = useAction();
  const act = (fn, ok) => run(fn, ok).then((r) => { if (r) { st.reload(); onChanged(); } return r; });
  return html`<${Async} state=${st}>${(d) => {
    const r = d.request;
    const amount = r.amount_proposed ?? r.amount_requested;
    return html`<div class="col">
      <div class="row between wrap"><div><div class="classif">${r.number}</div>
        <h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">Subvention — ${r.job_label}</h2>
        <div class="muted" style="font-size:12.5px">Déposée le ${fmtDate(r.created_at)} par ${r.requester_name}${r.created_by_mcca ? ' (M.C.C.A)' : ''}</div></div>
        <div class="row"><${StatusBadge} status=${r.status} map=${SUBSIDY_STATUS} /><${ProjectButton} kind="subsidy_notice" refId=${r.id} />
          ${['submitted', 'review', 'missing'].includes(r.status) ? html`<${Button} size="sm" kind="danger" busy=${busy} onClick=${async () => { if (await confirmDialog('Retirer la demande ?', '', { danger: true })) act(() => rpc('subsidies.withdraw', { id }), 'Demande retirée.'); }}>Retirer</${Button}>` : null}</div></div>
      <div class="grid c3">
        <${Stat} label="Montant demandé" value=${fmtMoney(r.amount_requested)} hint=${`× ${r.weeks_requested} versement(s)`} />
        <${Stat} label=${r.amount_proposed != null ? 'Montant retenu' : 'Total demandé'} value=${fmtMoney(amount * r.weeks)} hint=${`${fmtMoney(amount)} × ${r.weeks}`} tone=${r.amount_proposed != null ? 'gold' : ''} />
        <${Stat} label="Déjà versé" value=${fmtMoney(r.paid_total)} hint=${`${r.paid_weeks}/${r.weeks} versement(s)`} tone=${r.paid_total ? 'ok' : ''} />
      </div>
      ${r.status === 'missing' ? html`<${Card} title="Pièces complémentaires demandées"><div class="col">
        <div class="alert warn" style="white-space:pre-wrap">${r.missing_note}</div>
        <${LinksEditor} value=${links} onChange=${setLinks} max=${6} />
        <${Field} label="Message (facultatif)"><${Input} value=${msg} onInput=${(e) => setMsg(e.currentTarget.value)} /></${Field}>
        <div class="row end"><${Button} kind="primary" busy=${busy} onClick=${() => act(() => rpc('subsidies.complete', { id, links: cleanLinkList(links), message: msg }), 'Compléments envoyés.')}>Envoyer les compléments</${Button}></div>
      </div></${Card}>` : null}
      ${r.status === 'refused' && r.gov_reason ? html`<div class="alert bad"><b>Refus :</b> ${r.gov_reason}</div>` : null}
      <${Tabs} value=${tab} onChange=${setTab} tabs=${[{ id: 'follow', label: 'Suivi' }, { id: 'msg', label: 'Messages', count: d.messages.length }, { id: 'file', label: 'Demande' }]} />
      ${tab === 'follow' ? html`<${Card}><${Timeline} events=${d.events} /></${Card}>` : null}
      ${tab === 'msg' ? html`<${Card}><div class="col"><${Thread} messages=${d.messages} meSide="citizen" />
        ${!['done', 'refused'].includes(r.status) ? html`<${Composer} busy=${busy} onSend=${(body, l) => act(() => rpc('subsidies.message', { id, body, links: l }), 'Message envoyé.')} />` : null}</div></${Card}>` : null}
      ${tab === 'file' ? html`<${Card}><${KV} items=${[['Motif', html`<div style="white-space:pre-wrap">${r.reason}</div>`], ['Usage prévu', html`<div style="white-space:pre-wrap">${r.usage_plan}</div>`], ['Justificatifs', html`<${LinkList} links=${r.links} />`]]} /></${Card}>` : null}
    </div>`;
  }}</${Async}>`;
}

export function BusinessSubsidiesApp({ params = {} }) {
  const st = useRpc('subsidies.mine');
  const [sel, setSel] = useSelected(params.id);
  const [creating, setCreating] = useState(false);
  return html`<${Page} title="Subventions" sub="Demandez une aide de l'État et suivez son versement." actions=${html`<${Button} kind="primary" icon="plus" onClick=${() => setCreating(true)}>Nouvelle demande</${Button}>`}>
    <div class="split">
      <${Card} flush><${Async} state=${st}>${(rows) => html`<${MasterList} items=${rows} selected=${sel} onSelect=${setSel} empty="Aucune demande de subvention."
        render=${(r) => html`<div class="row between"><b style="font-size:13px">${fmtMoney((r.amount_proposed ?? r.amount_requested) * r.weeks)}</b>${r.boss_unread ? html`<${Badge} tone="gold">Nouveau</${Badge}>` : null}</div>
          <div class="row between" style="margin-top:4px"><span class="faint mono" style="font-size:11.5px">${r.number}</span><${StatusBadge} status=${r.status} map=${SUBSIDY_STATUS} /></div>`} />`}</${Async}></${Card}>
      <div style="min-width:0">${sel ? html`<${SubsidyDetail} id=${sel} onChanged=${st.reload} />` : html`<${Card}><${Empty} icon="coins" text="Sélectionnez une demande ou déposez-en une nouvelle." /></${Card}>`}</div>
    </div>
    ${creating ? html`<${NewSubsidy} onClose=${() => setCreating(false)} onDone=${(id) => { setCreating(false); setSel(id); st.reload(); }} />` : null}
  </${Page}>`;
}

// ---------------------------------------------------------------------------------------------
// Contact M.C.C.A : messages + rendez-vous
// ---------------------------------------------------------------------------------------------
function NewTicket({ onClose, onDone }) {
  const subjects = useRpc('tickets.subjects');
  const [f, setF] = useState({ subject: '', title: '', body: '' });
  const [links, setLinks] = useState([]);
  const [run, busy] = useAction();
  const set = (k) => (e) => setF({ ...f, [k]: e.currentTarget.value });
  return html`<${Modal} title="Écrire au M.C.C.A" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind="primary" icon="send" busy=${busy} disabled=${!f.subject || !f.title.trim() || !f.body.trim()} onClick=${async () => { const r = await run(() => rpc('tickets.open', { ...f, links: cleanLinkList(links) }), 'Message envoyé.'); if (r) onDone(r.id); }}>Envoyer</${Button}>`}>
    <${Field} label="Sujet *"><${Select} placeholder="— Sujet —" value=${f.subject} options=${(subjects.data || []).map((s) => ({ value: s.id, label: s.label }))} onChange=${set('subject')} /></${Field}>
    <${Field} label="Objet *"><${Input} value=${f.title} onInput=${set('title')} /></${Field}>
    <${Field} label="Message *"><${Textarea} value=${f.body} onInput=${set('body')} /></${Field}>
    <${Field} label="Pièces (liens)"><${LinksEditor} value=${links} onChange=${setLinks} max=${4} /></${Field}>
  </${Modal}>`;
}

function TicketDetail({ id, onChanged }) {
  const st = useRpc('tickets.get', { id }, [id]);
  const [run, busy] = useAction();
  const act = (fn, ok) => run(fn, ok).then((r) => { if (r) { st.reload(); onChanged(); } return r; });
  return html`<${Async} state=${st}>${(d) => html`<div class="col">
    <div class="row between wrap"><div><div class="classif">${d.ticket.number} · ${d.ticket.subjectLabel}</div><h2 style="margin:2px 0 0;font:600 17px var(--font-serif)">${d.ticket.title}</h2></div>
      <div class="row"><${StatusBadge} status=${d.ticket.status} map=${TICKET_STATUS} />
        ${d.ticket.status !== 'closed' ? html`<${Button} size="sm" busy=${busy} onClick=${() => act(() => rpc('tickets.close', { id }), 'Conversation close.')}>Clore</${Button}>` : null}</div></div>
    <${Card}><div class="col"><${Thread} messages=${d.messages} meSide="citizen" />
      ${d.ticket.status !== 'closed' ? html`<${Composer} busy=${busy} onSend=${(body, links) => act(() => rpc('tickets.reply', { id, body, links }), 'Message envoyé.')} />` : html`<div class="faint">Conversation close.</div>`}</div></${Card}>
  </div>`}</${Async}>`;
}

function Appointments() {
  const av = useRpc('appointments.available');
  const mine = useRpc('appointments.mine');
  const tickets = useRpc('tickets.mine');
  const [book, setBook] = useState(null);
  const [subject, setSubject] = useState('');
  const [ticketId, setTicketId] = useState('');
  const [run, busy] = useAction();
  const reload = () => { av.reload(); mine.reload(); };
  return html`<div class="col">
    <${Card} title="Mes rendez-vous"><${Async} state=${mine}>${(rows) => html`<${Table} rows=${rows} empty="Aucun rendez-vous." columns=${[
      { key: 'starts_at', label: 'Date', render: (r) => fmtDateTime(r.starts_at) },
      { key: 'agent_name', label: 'Agent' }, { key: 'location', label: 'Lieu' }, { key: 'subject', label: 'Objet' },
      { key: 'status', label: 'Statut', render: (r) => html`<${StatusBadge} status=${r.status} map=${SLOT_STATUS} />${r.cancel_reason ? html`<div class="faint" style="font-size:11px">${r.cancel_reason}</div>` : null}` },
      { key: 'x', label: '', render: (r) => (r.status === 'booked' && r.starts_at > Date.now() ? html`<${Button} size="sm" kind="danger" busy=${busy} onClick=${async () => { if (await confirmDialog('Annuler ce rendez-vous ?', '', { danger: true })) { if (await run(() => rpc('appointments.cancel', { id: r.id }), 'Rendez-vous annulé.')) reload(); } }}>Annuler</${Button}>` : null) },
    ]} />`}</${Async}></${Card}>
    <${Card} title="Créneaux disponibles"><${Async} state=${av}>${(rows) => html`<${Table} rows=${rows} empty="Aucun créneau publié pour le moment." maxHeight=${300} columns=${[
      { key: 'starts_at', label: 'Date', render: (r) => fmtDateTime(r.starts_at) },
      { key: 'd', label: 'Durée', render: (r) => `${Math.round((r.ends_at - r.starts_at) / 60000)} min` },
      { key: 'agent_name', label: 'Agent' }, { key: 'location', label: 'Lieu' },
      { key: 'x', label: '', render: (r) => html`<${Button} size="sm" kind="primary" onClick=${() => { setBook(r); setSubject(''); setTicketId(''); }}>Réserver</${Button}>` },
    ]} />`}</${Async}></${Card}>
    ${book ? html`<${Modal} title=${`Réserver — ${fmtDateTime(book.starts_at)}`} onClose=${() => setBook(null)} footer=${html`<${Button} onClick=${() => setBook(null)}>Annuler</${Button}>
      <${Button} kind="primary" busy=${busy} disabled=${!subject.trim()} onClick=${async () => { if (await run(() => rpc('appointments.book', { slotId: book.id, subject, ticketId: ticketId || undefined }), 'Rendez-vous réservé.')) { setBook(null); reload(); } }}>Confirmer</${Button}>`}>
      <${Field} label="Objet du rendez-vous *"><${Input} value=${subject} onInput=${(e) => setSubject(e.currentTarget.value)} /></${Field}>
      <${Field} label="Rattacher à une conversation (facultatif)"><${Select} placeholder="— Aucune —" value=${ticketId} onChange=${(e) => setTicketId(e.currentTarget.value)}
        options=${(tickets.data || []).filter((t) => t.status !== 'closed').map((t) => ({ value: t.id, label: `${t.number} — ${t.title}` }))} /></${Field}>
    </${Modal}>` : null}
  </div>`;
}

export function BusinessContactApp({ params = {} }) {
  const [tab, setTab] = useState(params.tab === 'rdv' ? 'rdv' : 'msg');
  const st = useRpc('tickets.mine');
  const [sel, setSel] = useSelected(params.ticket);
  const [creating, setCreating] = useState(false);
  return html`<${Page} title="Contacter le M.C.C.A" sub="Questions, contestations, signalements et rendez-vous (facultatif)."
    actions=${tab === 'msg' ? html`<${Button} kind="primary" icon="plus" onClick=${() => setCreating(true)}>Nouveau message</${Button}>` : null}>
    <${Tabs} value=${tab} onChange=${setTab} tabs=${[{ id: 'msg', label: 'Messages' }, { id: 'rdv', label: 'Rendez-vous' }]} />
    ${tab === 'msg' ? html`<div class="split">
      <${Card} flush><${Async} state=${st}>${(rows) => html`<${MasterList} items=${rows} selected=${sel} onSelect=${setSel} empty="Aucune conversation."
        render=${(t) => html`<div class="row between"><b class="ellipsis" style="font-size:13px">${t.title}</b>${t.boss_unread ? html`<${Badge} tone="gold">Réponse</${Badge}>` : null}</div>
          <div class="row between" style="margin-top:4px"><span class="faint" style="font-size:11.5px">${t.subjectLabel}</span><${StatusBadge} status=${t.status} map=${TICKET_STATUS} /></div>`} />`}</${Async}></${Card}>
      <div style="min-width:0">${sel ? html`<${TicketDetail} id=${sel} onChanged=${st.reload} />` : html`<${Card}><${Empty} icon="chat" text="Sélectionnez une conversation." /><div class="faint" style="text-align:center;font-size:12px">Hotline en jeu : 999-9999</div></${Card}>`}</div>
    </div>` : html`<${Appointments} />`}
    ${creating ? html`<${NewTicket} onClose=${() => setCreating(false)} onDone=${(id) => { setCreating(false); setSel(id); st.reload(); }} />` : null}
  </${Page}>`;
}
