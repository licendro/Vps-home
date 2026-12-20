// Mon espace citoyen : Mes dossiers, Mes décisions, Infos publiques.
import {
  html, useState, useEffect, useRef, Page, Card, Button, Field, Input, Badge, StatusBadge, Tabs, Async, Empty, KV, Icon,
  useRpc, useAction, rpc, confirmDialog, fmtDate, fmtAgo, useSession, toast,
  CASE_STATUS, CaseSteps, Timeline, LinkList, LinksEditor, cleanLinkList, DynamicForm, FieldValues, Thread, Composer, Letter,
  MasterList, useSelected, downloadPdf,
} from './shared.js';

/** Référentiels communs : types de dossiers + métiers. */
function useRefs() {
  const types = useRpc('cases.types');
  const jobs = useRpc('jobs.list');
  return { types, jobs: jobs.data || [] };
}

// ---------------------------------------------------------------------------------------------
// Dépôt / brouillon
// ---------------------------------------------------------------------------------------------
function TypePicker({ types, onPick }) {
  return html`<div class="grid c2">${types.map((t) => html`<button key=${t.id} class="card" style="text-align:left;cursor:pointer" onClick=${() => onPick(t)}>
    <div class="row" style="gap:8px"><${Icon} name=${t.icon || 'folder'} /><b>${t.label}</b></div>
    <div class="muted" style="font-size:12.5px;margin-top:6px">${t.description}</div>
    <div class="faint" style="font-size:11.5px;margin-top:6px">${t.serviceLabel} · délai indicatif ${t.delay} j</div></button>`)}</div>`;
}

function CaseEditor({ refs, draft, type, onDone, onCancel }) {
  const [title, setTitle] = useState(draft ? draft.title : '');
  const [fields, setFields] = useState(draft ? draft.fields || {} : {});
  const [links, setLinks] = useState(draft ? draft.links || [] : []);
  const [id, setId] = useState(draft ? draft.id : null);
  const [saved, setSaved] = useState(draft ? draft.updated_at : null);
  const [run, busy] = useAction();
  const dirty = useRef(false);
  const timer = useRef(null);
  const payload = () => ({ id, type: type.id, title, fields, links: cleanLinkList(links) });

  // Auto-sauvegarde du brouillon 1,5 s après la dernière saisie.
  useEffect(() => {
    if (!dirty.current) { dirty.current = true; return undefined; }
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try { const r = await rpc('cases.saveDraft', payload()); setId(r.id); setSaved(r.updated_at); } catch { /* erreur affichée à l'envoi */ }
    }, 1500);
    return () => clearTimeout(timer.current);
  }, [title, JSON.stringify(fields), JSON.stringify(links)]);

  const submit = async () => {
    clearTimeout(timer.current);
    if (!(await confirmDialog('Envoyer le dossier ?', `Il sera transmis au service ${type.serviceLabel}. Vous ne pourrez plus le modifier, sauf demande de pièces.`, { okLabel: 'Envoyer' }))) return;
    const r = await run(() => rpc('cases.submit', payload()), 'Dossier envoyé.');
    if (r) onDone(r.id);
  };
  const saveNow = async () => {
    clearTimeout(timer.current);
    const r = await run(() => rpc('cases.saveDraft', payload()), 'Brouillon enregistré.');
    if (r) { setId(r.id); setSaved(r.updated_at); }
  };
  const t = refs.types.data;
  return html`<div class="col">
    <div class="row between"><div><div class="classif">Nouveau dossier</div><h2 style="margin:2px 0 0;font:600 18px var(--font-serif)">${type.label}</h2>
      <div class="muted" style="font-size:12.5px">${type.description}</div></div>
      <div class="faint" style="font-size:11.5px">${saved ? `Brouillon enregistré ${fmtAgo(saved)}` : 'Brouillon non enregistré'}</div></div>
    <${Card} title="Informations">
      <div class="col">
        <${Field} label="Intitulé (facultatif)" hint="Généré automatiquement si vide."><${Input} value=${title} onInput=${(e) => setTitle(e.currentTarget.value)} /></${Field}>
        <${DynamicForm} type=${type} values=${fields} onChange=${setFields} jobs=${refs.jobs} sectors=${t.sectors} />
      </div>
    </${Card}>
    <${Card} title="Pièces (liens)">
      <${LinksEditor} defs=${type.links} value=${links} onChange=${setLinks} max=${t.maxLinks} hosts=${t.allowedHosts} />
    </${Card}>
    ${type.checklist.length ? html`<${Card} title="Pièces vérifiées par le service"><ul style="margin:0;padding-left:18px">${type.checklist.map((c) => html`<li class="muted">${c}</li>`)}</ul></${Card}>` : null}
    <div class="row end">
      <${Button} onClick=${onCancel}>Fermer</${Button}>
      <${Button} icon="download" busy=${busy} onClick=${saveNow}>Enregistrer le brouillon</${Button}>
      <${Button} kind="primary" icon="send" busy=${busy} onClick=${submit}>Envoyer le dossier</${Button}>
    </div>
  </div>`;
}

// ---------------------------------------------------------------------------------------------
// Détail d'un dossier
// ---------------------------------------------------------------------------------------------
function CompleteForm({ refs, data, onDone }) {
  const c = data.case;
  const [fields, setFields] = useState(c.fields || {});
  const [links, setLinks] = useState(c.links || []);
  const [msg, setMsg] = useState('');
  const [run, busy] = useAction();
  const send = async () => {
    const r = await run(() => rpc('cases.complete', { id: c.id, fields, links: cleanLinkList(links), message: msg }), 'Compléments envoyés.');
    if (r) onDone();
  };
  return html`<${Card} title="Compléter mon dossier">
    <div class="col">
      <div class="alert warn"><b>Pièces demandées :</b>${c.missing_items && c.missing_items.length ? html`<ul style="margin:6px 0 0;padding-left:18px">${c.missing_items.map((i) => html`<li>${i}</li>`)}</ul>` : ' voir le message de l\'agent.'}</div>
      ${data.type ? html`<${DynamicForm} type=${data.type} values=${fields} onChange=${setFields} jobs=${refs.jobs} sectors=${refs.types.data.sectors} />` : null}
      <${LinksEditor} defs=${data.type ? data.type.links : []} value=${links} onChange=${setLinks} max=${refs.types.data.maxLinks} hosts=${refs.types.data.allowedHosts} />
      <${Field} label="Message à l'agent (facultatif)"><${Input} value=${msg} onInput=${(e) => setMsg(e.currentTarget.value)} /></${Field}>
      <div class="row end"><${Button} kind="primary" icon="send" busy=${busy} onClick=${send}>Renvoyer le dossier complété</${Button}></div>
    </div></${Card}>`;
}

function CaseDetail({ id, refs, onChanged, open }) {
  const st = useRpc('cases.get', { id }, [id]);
  const [tab, setTab] = useState('follow');
  const [run, busy] = useAction();
  return html`<${Async} state=${st}>${(d) => {
    const c = d.case;
    const withdraw = async () => {
      if (!(await confirmDialog('Retirer ce dossier ?', 'Le dossier sera clos sans décision.', { danger: true, okLabel: 'Retirer' }))) return;
      if (await run(() => rpc('cases.withdraw', { id }), 'Dossier retiré.')) { st.reload(); onChanged(); }
    };
    return html`<div class="col">
      <div class="row between wrap"><div>
        <div class="classif">${c.number}</div>
        <h2 style="margin:2px 0 4px;font:600 18px var(--font-serif)">${c.title}</h2>
        <div class="muted" style="font-size:12.5px">${c.type_label} · déposé le ${fmtDate(c.submitted_at)}${c.assignee_name ? ` · suivi par ${c.assignee_name}` : ''}</div></div>
        <div class="row">${['submitted', 'review', 'missing'].includes(c.status) ? html`<${Button} size="sm" kind="danger" busy=${busy} onClick=${withdraw}>Retirer</${Button}>` : null}
          ${c.decision ? html`<${Button} size="sm" kind="primary" icon="doc" onClick=${() => open('citizen.decisions', { id: c.id })}>Voir la décision</${Button}>` : null}</div></div>
      <${CaseSteps} status=${c.status} />
      ${c.status === 'missing' ? html`<${CompleteForm} refs=${refs} data=${d} onDone=${() => { st.reload(); onChanged(); }} />` : null}
      ${c.decision ? html`<div class=${c.decision === 'accepted' ? 'alert ok' : 'alert bad'}><b>${c.decision === 'accepted' ? 'Demande acceptée' : 'Demande refusée'}</b> le ${fmtDate(c.decided_at)} — ${c.decision_reason}</div>` : null}
      <${Tabs} value=${tab} onChange=${setTab} tabs=${[{ id: 'follow', label: 'Suivi' }, { id: 'msg', label: 'Messages', count: d.messages.length }, { id: 'file', label: 'Mon dossier' }]} />
      ${tab === 'follow' ? html`<${Card}><${Timeline} events=${d.events} /></${Card}>` : null}
      ${tab === 'msg' ? html`<${Card}><div class="col">
        <${Thread} messages=${d.messages} meSide="citizen" />
        ${c.status !== 'closed' ? html`<${Composer} busy=${busy} onSend=${(body, links) => run(() => rpc('cases.message', { id, body, links }), 'Message envoyé.').then((r) => { if (r) st.reload(); return r; })} />` : html`<div class="faint">Dossier clos : messagerie fermée.</div>`}
      </div></${Card}>` : null}
      ${tab === 'file' ? html`<div class="col"><${Card} title="Informations"><${FieldValues} type=${d.type} fields=${c.fields} jobs=${refs.jobs} sectors=${refs.types.data.sectors} /></${Card}>
        <${Card} title="Pièces fournies"><${LinkList} links=${c.links} /></${Card}></div>` : null}
    </div>`;
  }}</${Async}>`;
}

function CasesApp({ params = {}, open }) {
  const refs = useRefs();
  const mine = useRpc('cases.mine');
  const [sel, setSel] = useSelected(params.id);
  const [creating, setCreating] = useState(null); // { type, draft }
  const [filter, setFilter] = useState('active');
  if (refs.types.loading && !refs.types.data) return html`<${Page} title="Mes dossiers"><${Async} state=${refs.types}>${() => null}</${Async}></${Page}>`;
  if (refs.types.error) return html`<${Page} title="Mes dossiers"><${Async} state=${refs.types}>${() => null}</${Async}></${Page}>`;
  const types = refs.types.data.types;
  const rows = (mine.data || []).filter((c) => (filter === 'active' ? !['closed'].includes(c.status) : true));
  const selected = (mine.data || []).find((c) => c.id === sel);
  const startNew = () => { setSel(null); setCreating({ type: null, draft: null }); };
  const editing = creating || (selected && selected.status === 'draft' ? { type: types.find((t) => t.id === selected.type), draft: selected } : null);
  return html`<${Page} title="Mes dossiers" sub="Déposez et suivez vos démarches auprès du gouvernement." actions=${html`<${Button} kind="primary" icon="plus" onClick=${startNew}>Nouveau dossier</${Button}>`}>
    <div class="split">
      <${Card} flush>
        <div style="padding:10px 12px 0"><${Tabs} value=${filter} onChange=${setFilter} tabs=${[{ id: 'active', label: 'En cours' }, { id: 'all', label: 'Tous' }]} /></div>
        <${Async} state=${mine}>${() => html`<${MasterList} items=${rows} selected=${sel} onSelect=${(i) => { setCreating(null); setSel(i); }} empty="Aucun dossier. Déposez votre première démarche."
          render=${(c) => html`<div class="row between"><b style="font-size:13px" class="ellipsis">${c.title}</b>${c.citizen_unread ? html`<${Badge} tone="gold">Nouveau</${Badge}>` : null}</div>
            <div class="row between" style="margin-top:4px"><span class="faint mono" style="font-size:11.5px">${c.number || 'Brouillon'}</span><${StatusBadge} status=${c.status} map=${CASE_STATUS} /></div>`} />`}</${Async}>
      </${Card}>
      <div style="min-width:0">
        ${editing && !editing.type && !editing.draft ? html`<${Card} title="Quelle démarche ?"><${TypePicker} types=${types} onPick=${(t) => setCreating({ type: t, draft: null })} /></${Card}>` : null}
        ${editing && editing.type ? html`<${CaseEditor} key=${(editing.draft && editing.draft.id) || editing.type.id} refs=${refs} type=${editing.type} draft=${editing.draft}
          onCancel=${() => { setCreating(null); setSel(null); mine.reload(); }} onDone=${(id) => { setCreating(null); setSel(id); mine.reload(); }} />` : null}
        ${editing && editing.draft && !editing.type ? html`<div class="alert warn">Ce type de dossier n'est plus proposé.
          <${Button} size="sm" kind="danger" onClick=${() => rpc('cases.withdraw', { id: editing.draft.id }).then(() => { setSel(null); mine.reload(); }).catch((e) => toast(e.message, 'bad'))}>Supprimer le brouillon</${Button}></div>` : null}
        ${!editing && sel ? html`<${CaseDetail} id=${sel} refs=${refs} open=${open} onChanged=${mine.reload} />` : null}
        ${!editing && !sel ? html`<${Card}><${Empty} icon="folder" text="Sélectionnez un dossier ou déposez une nouvelle démarche." /></${Card}>` : null}
      </div>
    </div>
  </${Page}>`;
}

// ---------------------------------------------------------------------------------------------
// Mes décisions
// ---------------------------------------------------------------------------------------------
function DecisionsApp({ params = {} }) {
  const st = useRpc('cases.decisions');
  const session = useSession();
  const [sel, setSel] = useSelected(params.id);
  const [run, busy] = useAction();
  return html`<${Page} title="Mes décisions" sub="Courriers de décision relatifs à vos dossiers.">
    <${Async} state=${st}>${(rows) => {
      const cur = rows.find((r) => r.id === sel) || null;
      return html`<div class="split">
        <${Card} flush><${MasterList} items=${rows} selected=${sel} onSelect=${setSel} empty="Aucune décision pour le moment."
          render=${(r) => html`<div class="row between"><b style="font-size:13px" class="ellipsis">${r.title}</b><${Badge} tone=${r.decision === 'accepted' ? 'ok' : 'bad'}>${r.decision === 'accepted' ? 'Acceptée' : 'Refusée'}</${Badge}></div>
            <div class="faint" style="font-size:11.5px;margin-top:3px">${r.number} · ${fmtDate(r.decided_at)}</div>`} /></${Card}>
        <div style="min-width:0">${cur ? html`<div class="col">
          <div class="row end">
            ${session.device === 'web' ? html`<${Button} size="sm" icon="download" busy=${busy} onClick=${() => run(() => rpc('cases.letterPdf', { id: cur.id })).then(downloadPdf)}>Télécharger en PDF</${Button}>` : null}
            <${Button} size="sm" icon="print" onClick=${() => window.print()}>Imprimer</${Button}></div>
          <${Letter} html=${cur.decision_letter} /></div>` : html`<${Card}><${Empty} icon="doc" text="Sélectionnez une décision." /></${Card}>`}</div>
      </div>`;
    }}</${Async}>
  </${Page}>`;
}

// ---------------------------------------------------------------------------------------------
// Infos publiques
// ---------------------------------------------------------------------------------------------
function InfoApp() {
  const [tab, setTab] = useState('pubs');
  const [kind, setKind] = useState('');
  const pubs = useRpc(tab === 'pubs' ? 'info.publications' : null, { kind }, [kind, tab]);
  const dir = useRpc(tab === 'dir' ? 'info.directory' : null, {}, [tab]);
  const [sel, setSel] = useState(null);
  return html`<${Page} title="Infos publiques" sub="Décrets, règles en vigueur, annonces et annuaire des services.">
    <${Tabs} value=${tab} onChange=${setTab} tabs=${[{ id: 'pubs', label: 'Publications' }, { id: 'dir', label: 'Annuaire des services' }]} />
    ${tab === 'pubs' ? html`<${Async} state=${pubs}>${(d) => html`<div class="col">
      <div class="row wrap">${[{ id: '', label: 'Tout' }, ...d.kinds].map((k) => html`<${Button} size="sm" kind=${kind === k.id ? 'primary' : ''} onClick=${() => setKind(k.id)}>${k.label}</${Button}>`)}</div>
      ${d.rows.length ? d.rows.map((p) => html`<${Card} key=${p.id}>
        <div class="row between wrap" style="cursor:pointer" onClick=${() => setSel(sel === p.id ? null : p.id)}>
          <div><div class="row" style="gap:6px"><${Badge} tone="gold">${p.kindLabel}</${Badge}><span class="faint mono" style="font-size:11.5px">${p.number}${p.version > 1 ? ` · version ${p.version}` : ''}</span></div>
            <h3 style="margin:6px 0 2px;font:600 16px var(--font-serif)">${p.title}</h3>${p.summary ? html`<div class="muted" style="font-size:13px">${p.summary}</div>` : null}</div>
          <span class="faint" style="font-size:12px">${fmtDate(p.published_at)}</span></div>
        ${sel === p.id ? html`<div class="paper" style="margin-top:12px" dangerouslySetInnerHTML=${{ __html: p.body }}></div>` : null}
      </${Card}>`) : html`<${Empty} icon="megaphone" text="Aucune publication." />`}</div>`}</${Async}>` : null}
    ${tab === 'dir' ? html`<${Async} state=${dir}>${(rows) => html`<div class="grid c2">${rows.map((s) => html`<${Card} key=${s.id} title=${s.label}>
      <${KV} items=${[s.phone && ['Téléphone', s.phone], s.location && ['Adresse', s.location], s.hours && ['Horaires', s.hours]]} />
      ${s.caseTypes.length ? html`<div style="margin-top:10px"><div class="faint" style="font-size:11.5px;margin-bottom:4px">DÉMARCHES TRAITÉES</div>
        <div class="row wrap" style="gap:5px">${s.caseTypes.map((t) => html`<${Badge}>${t.label}</${Badge}>`)}</div></div>` : null}
    </${Card}>`)}</div>`}</${Async}>` : null}
  </${Page}>`;
}

export { CasesApp, DecisionsApp, InfoApp };
