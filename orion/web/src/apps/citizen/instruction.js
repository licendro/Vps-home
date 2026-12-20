// Instruction des dossiers citoyens : M.C.C.A (mode 'instruction', PC / site, complet)
// et services simplifiés (mode 'desk', tablette / site).
import {
  html, useState, Page, Card, Button, Field, Input, Textarea, Select, Check, Badge, StatusBadge, Tabs, Async, Empty, Table, Modal, SearchInput, Stat,
  useRpc, useAction, rpc, confirmDialog, fmtDate, fmtDateTime, useSession,
  CASE_STATUS, PRIORITY, Timeline, LinkList, FieldValues, Thread, Composer, Notes, Letter, useSelected, dueTone, downloadPdf,
} from './shared.js';

const FILTERS = [
  { id: 'active', label: 'À traiter' }, { id: 'missing', label: 'Pièces manquantes' }, { id: 'accepted', label: 'Acceptés' },
  { id: 'refused', label: 'Refusés' }, { id: 'closed', label: 'Clos' }, { id: 'all', label: 'Tous' },
];

function DecideModal({ data, jobs, onClose, onDone, prefix }) {
  const c = data.case;
  const reg = data.type && data.type.registry;
  const [decision, setDecision] = useState('accepted');
  const [reason, setReason] = useState('');
  const [job, setJob] = useState(c.business_job || '');
  const [run, busy] = useAction();
  const needJob = decision === 'accepted' && (reg === 'create' || reg === 'takeover');
  const go = async () => {
    const r = await run(() => rpc(`${prefix}.decide`, { id: c.id, decision, reason, job: job || undefined }), 'Décision enregistrée, courrier envoyé.');
    if (r) onDone();
  };
  return html`<${Modal} title=${`Décision — ${c.number}`} onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind=${decision === 'accepted' ? 'primary' : 'danger'} busy=${busy} disabled=${!reason.trim() || (needJob && !job)} onClick=${go}>${decision === 'accepted' ? 'Accepter' : 'Refuser'} et générer le courrier</${Button}>`}>
    <div class="row"><${Button} kind=${decision === 'accepted' ? 'primary' : ''} onClick=${() => setDecision('accepted')}>Accepter</${Button}>
      <${Button} kind=${decision === 'refused' ? 'danger' : ''} onClick=${() => setDecision('refused')}>Refuser</${Button}></div>
    <${Field} label="Motivation *" hint="Reprise dans le courrier de décision adressé au demandeur."><${Textarea} value=${reason} onInput=${(e) => setReason(e.currentTarget.value)} /></${Field}>
    ${reg === 'create' || reg === 'takeover' ? html`<${Field} label=${`Métier en jeu de l'entreprise${needJob ? ' *' : ''}`} hint="Le registre des entreprises est mis à jour automatiquement à l'acceptation.">
      <${Select} placeholder="— Métier —" value=${job} options=${jobs.map((j) => ({ value: j.name, label: `${j.label} (${j.name})` }))} onChange=${(e) => setJob(e.currentTarget.value)} /></${Field}>` : null}
  </${Modal}>`;
}

function MissingModal({ c, onClose, onDone, prefix }) {
  const [items, setItems] = useState('');
  const [body, setBody] = useState('');
  const [run, busy] = useAction();
  const list = items.split('\n').map((s) => s.trim()).filter(Boolean);
  return html`<${Modal} title="Demander des pièces" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind="primary" busy=${busy} disabled=${!list.length && !body.trim()} onClick=${async () => { if (await run(() => rpc(`${prefix}.requestMissing`, { id: c.id, items: list, body }), 'Demande envoyée au citoyen.')) onDone(); }}>Envoyer la demande</${Button}>`}>
    <${Field} label="Pièces à fournir (une par ligne)"><${Textarea} value=${items} onInput=${(e) => setItems(e.currentTarget.value)} placeholder="Justificatif de domicile\nStatuts signés" /></${Field}>
    <${Field} label="Message"><${Textarea} value=${body} onInput=${(e) => setBody(e.currentTarget.value)} /></${Field}>
    <div class="faint" style="font-size:12px">Le délai d'instruction est suspendu jusqu'au complément.</div>
  </${Modal}>`;
}

function CaseView({ id, mode, onBack, jobs, sectors }) {
  const prefix = mode === 'desk' ? 'desk' : 'instruction';
  const full = mode !== 'desk';
  const st = useRpc(`${prefix}.get`, { id }, [id]);
  const colleagues = useRpc(full ? 'instruction.colleagues' : null);
  const session = useSession();
  const [tab, setTab] = useState('file');
  const [modal, setModal] = useState(null);
  const [run, busy] = useAction();
  const act = (fn, ok) => run(fn, ok).then((r) => { if (r) st.reload(); return r; });
  return html`<${Async} state=${st}>${(d) => {
    const c = d.case;
    const open = ['submitted', 'review', 'missing'].includes(c.status);
    const checklist = (d.type && d.type.checklist) || [];
    const checked = c.checklist || [];
    return html`<div class="col">
      <div class="row between wrap">
        <div class="row"><${Button} kind="ghost" size="sm" icon="back" onClick=${onBack}>Retour</${Button}>
          <div><div class="classif">${c.number} · ${d.serviceLabel}</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${c.title}</h2>
          <div class="muted" style="font-size:12.5px">${c.type_label} · ${c.applicant_name} · déposé le ${fmtDateTime(c.submitted_at)}</div></div></div>
        <div class="row wrap"><${StatusBadge} status=${c.status} map=${CASE_STATUS} />
          ${full ? html`<${Badge} tone=${PRIORITY[c.priority][1]}>Priorité ${PRIORITY[c.priority][0].toLowerCase()}</${Badge}>` : null}
          ${c.due_at && open ? html`<${Badge} tone=${dueTone(c)}>${c.overdue ? 'En retard' : 'Échéance'} : ${fmtDate(c.due_at)}</${Badge}>` : null}</div>
      </div>
      <${Card}><div class="row wrap between">
        <div class="row wrap">
          <span class="muted" style="font-size:12.5px">Instructeur : <b>${c.assignee_name || 'non assigné'}</b></span>
          ${open && c.assignee_identifier !== session.role.identifier ? html`<${Button} size="sm" icon="hand" busy=${busy} onClick=${() => act(() => rpc(`${prefix}.take`, { id }), 'Dossier pris en charge.')}>Prendre en charge</${Button}>` : null}
          ${full && open && colleagues.data ? html`<${Select} style="max-width:200px" placeholder="Assigner à…" value="" options=${colleagues.data.map((a) => ({ value: a.identifier, label: `${a.name} — ${a.grade}` }))}
            onChange=${(e) => e.currentTarget.value && act(() => rpc('instruction.assign', { id, identifier: e.currentTarget.value }), 'Dossier assigné.')} />` : null}
          ${full ? html`<${Select} style="max-width:150px" value=${String(c.priority)} options=${PRIORITY.map((p, i) => ({ value: String(i), label: `Priorité ${p[0].toLowerCase()}` }))}
            onChange=${(e) => act(() => rpc('instruction.priority', { id, priority: Number(e.currentTarget.value) }))} />` : null}
        </div>
        <div class="row wrap">
          ${['submitted', 'review'].includes(c.status) ? html`<${Button} size="sm" icon="alert" onClick=${() => setModal('missing')}>Demander des pièces</${Button}>` : null}
          ${open ? html`<${Button} size="sm" kind="primary" icon="gavel" onClick=${() => setModal('decide')}>Décider</${Button}>` : null}
          ${['accepted', 'refused'].includes(c.status) ? html`<${Button} size="sm" busy=${busy} onClick=${async () => { if (await confirmDialog('Clore ce dossier ?')) act(() => rpc(`${prefix}.close`, { id }), 'Dossier clos.'); }}>Clore</${Button}>` : null}
        </div></div></${Card}>
      <${Tabs} value=${tab} onChange=${setTab} tabs=${[
        { id: 'file', label: 'Dossier' }, { id: 'msg', label: 'Messages', count: d.messages.length }, { id: 'tl', label: 'Chronologie' },
        { id: 'notes', label: 'Notes internes', count: d.notes.length }, c.decision_letter && { id: 'letter', label: 'Courrier' }].filter(Boolean)} />
      ${tab === 'file' ? html`<div class="grid c2">
        <${Card} title="Informations"><${FieldValues} type=${d.type} fields=${c.fields || {}} jobs=${jobs} sectors=${sectors} /></${Card}>
        <div class="col"><${Card} title="Pièces (liens)"><${LinkList} links=${c.links} /></${Card}>
          ${c.missing_items && c.missing_items.length ? html`<${Card} title="Dernières pièces demandées"><ul style="margin:0;padding-left:18px">${c.missing_items.map((i) => html`<li>${i}</li>`)}</ul></${Card}>` : null}
          ${checklist.length ? html`<${Card} title="Vérification des pièces"><div class="col" style="gap:6px">${checklist.map((label, i) => html`<${Check} label=${label} checked=${!!checked[i]}
            onChange=${(v) => full ? act(() => rpc('instruction.checklist', { id, checked: checklist.map((_, j) => (j === i ? v : !!checked[j])) })) : null} />`)}</div>
            ${full ? null : html`<div class="faint" style="font-size:11.5px;margin-top:6px">Lecture seule sur cet appareil.</div>`}</${Card}>` : null}</div>
      </div>` : null}
      ${tab === 'msg' ? html`<${Card}><div class="col"><${Thread} messages=${d.messages} meSide="agent" />
        ${c.status !== 'closed' ? html`<${Composer} busy=${busy} templates=${d.templates} vars=${{ nom: c.applicant_name, numero: c.number }}
          onSend=${(body, links) => act(() => rpc(`${prefix}.message`, { id, body, links }), 'Message envoyé au demandeur.')} />` : null}</div></${Card}>` : null}
      ${tab === 'tl' ? html`<${Card}><${Timeline} events=${d.events} /></${Card}>` : null}
      ${tab === 'notes' ? html`<${Card}><${Notes} notes=${d.notes} busy=${busy} onAdd=${(body) => act(() => rpc(`${prefix}.note`, { id, body }), 'Note ajoutée.')} /></${Card}>` : null}
      ${tab === 'letter' ? html`<div class="col"><div class="row end">${session.device === 'web' ? html`<${Button} size="sm" icon="download" onClick=${() => run(() => rpc('cases.letterPdf', { id })).then(downloadPdf)}>PDF</${Button}>` : null}
        <${Button} size="sm" icon="print" onClick=${() => window.print()}>Imprimer</${Button}></div><${Letter} html=${c.decision_letter} /></div>` : null}
      ${modal === 'decide' ? html`<${DecideModal} data=${d} jobs=${jobs} prefix=${prefix} onClose=${() => setModal(null)} onDone=${() => { setModal(null); st.reload(); }} />` : null}
      ${modal === 'missing' ? html`<${MissingModal} c=${c} prefix=${prefix} onClose=${() => setModal(null)} onDone=${() => { setModal(null); st.reload(); }} />` : null}
    </div>`;
  }}</${Async}>`;
}

export function InstructionApp({ params = {}, mode = 'instruction' }) {
  const prefix = mode === 'desk' ? 'desk' : 'instruction';
  const [status, setStatus] = useState('active');
  const [assignee, setAssignee] = useState('');
  const [type, setType] = useState('');
  const [service, setService] = useState('');
  const [q, setQ] = useState('');
  const [overdue, setOverdue] = useState(false);
  const [sel, setSel] = useSelected(params.id);
  const filters = { status, assignee, type, service, q, overdue };
  const st = useRpc(`${prefix}.list`, filters, [sel]);
  const refs = useRpc('cases.types');
  const jobs = useRpc('jobs.list');
  const types = (refs.data && refs.data.types) || [];
  const title = mode === 'desk' ? 'Dossiers de mon service' : 'Instruction des dossiers';
  if (sel) {
    return html`<${Page} title=${title}><${CaseView} id=${sel} mode=${mode} jobs=${jobs.data || []} sectors=${(refs.data && refs.data.sectors) || []} onBack=${() => { setSel(null); st.reload(); }} /></${Page}>`;
  }
  const counts = (st.data && st.data.counts) || {};
  const services = (st.data && st.data.services) || [];
  return html`<${Page} title=${title} sub=${mode === 'desk' ? 'Dossiers citoyens adressés à votre service.' : 'File des dossiers citoyens du M.C.C.A.'}
    actions=${html`<${SearchInput} value=${q} onInput=${setQ} placeholder="N°, intitulé, demandeur…" />`}>
    <div class="grid c4">
      <${Stat} label="Nouveaux" value=${counts.submitted || 0} />
      <${Stat} label="En instruction" value=${counts.review || 0} />
      <${Stat} label="Pièces manquantes" value=${counts.missing || 0} tone=${counts.missing ? 'warn' : ''} />
      <${Stat} label="En retard" value=${counts.overdue || 0} tone=${counts.overdue ? 'bad' : ''} hint=${`${counts.mine || 0} assigné(s) à moi`} />
    </div>
    <${Tabs} value=${status} onChange=${setStatus} tabs=${FILTERS} />
    <div class="row wrap">
      <${Select} style="max-width:170px" value=${assignee} onChange=${(e) => setAssignee(e.currentTarget.value)} options=${[{ value: '', label: 'Tous les instructeurs' }, { value: 'me', label: 'Assignés à moi' }, { value: 'none', label: 'Non assignés' }]} />
      <${Select} style="max-width:220px" value=${type} onChange=${(e) => setType(e.currentTarget.value)} options=${[{ value: '', label: 'Tous les types' }, ...types.map((t) => ({ value: t.id, label: t.label }))]} />
      ${services.length > 1 ? html`<${Select} style="max-width:200px" value=${service} onChange=${(e) => setService(e.currentTarget.value)} options=${[{ value: '', label: 'Tous les services' }, ...services.map((s) => ({ value: s.id, label: s.label }))]} />` : null}
      <${Check} label="En retard uniquement" checked=${overdue} onChange=${setOverdue} />
    </div>
    <${Card} flush><${Async} state=${st}>${(d) => html`<${Table} rows=${d.rows} onRow=${(r) => setSel(r.id)} empty="Aucun dossier." maxHeight=${520} columns=${[
      { key: 'number', label: 'N°', width: '120px', render: (r) => html`<span class="mono" style="font-size:12px">${r.number}</span>${r.agent_unread ? html` <${Badge} tone="gold">•</${Badge}>` : null}` },
      { key: 'title', label: 'Dossier', render: (r) => html`<div class="ellipsis" style="max-width:260px"><b>${r.title}</b></div><div class="faint" style="font-size:11.5px">${r.applicant_name}</div>` },
      { key: 'status', label: 'Statut', render: (r) => html`<${StatusBadge} status=${r.status} map=${CASE_STATUS} />` },
      mode !== 'desk' && { key: 'priority', label: 'Priorité', render: (r) => (r.priority ? html`<${Badge} tone=${PRIORITY[r.priority][1]}>${PRIORITY[r.priority][0]}</${Badge}>` : html`<span class="faint">—</span>`) },
      { key: 'assignee_name', label: 'Instructeur', render: (r) => r.assignee_name || html`<span class="faint">—</span>` },
      { key: 'due_at', label: 'Échéance', render: (r) => (['submitted', 'review'].includes(r.status) ? html`<span class=${dueTone(r)}>${fmtDate(r.due_at)}${r.overdue ? ' · retard' : ''}</span>` : html`<span class="faint">—</span>`) },
    ].filter(Boolean)} />`}</${Async}></${Card}>
  </${Page}>`;
}

export const DeskApp = (props) => html`<${InstructionApp} ...${props} mode="desk" />`;
