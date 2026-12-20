// App « Rédaction » (PDF Reports) : liste, création depuis un modèle, éditeur, relecture, signature,
// versions, aperçu papier officiel, PDF / impression, envoi, rattachement, gestion des modèles.
import {
  html, useState, useEffect, useRef, useRpc, useAction, useSession, rpc, can, Page, Card, Table, Tabs, Modal, Button, Field, Input, Select,
  StatusBadge, Badge, Async, SearchInput, Empty, KV, fmtDateTime, fmtAgo, confirmDialog, toast, Textarea, Check,
  DOC_STATUS, CompanySelect, AgentSelect, PrintPreview, downloadBase64, Paper, ProjectButton,
} from './shared.js';
import { RichEditor, PAPER_STYLE } from './editor.js';

export function ReportsApp({ params = {}, open }) {
  const [docId, setDocId] = useState(params.id || null);
  const [creating, setCreating] = useState(null);
  const [tab, setTab] = useState('mine');
  const [q, setQ] = useState('');
  const [tplAdmin, setTplAdmin] = useState(false);
  const session = useSession();
  const seen = useRef('');
  useEffect(() => {
    const key = JSON.stringify(params);
    if (seen.current === key) return;
    seen.current = key;
    if (params.id) setDocId(params.id);
    if (params.template || params.prefill) setCreating({ template: params.template || 'libre', ...(params.prefill || {}), job: params.job || (params.prefill && params.prefill.job) || '' });
  }, [JSON.stringify(params)]);

  const filters = { mine: { mine: true }, review: { toReview: true }, all: {}, signed: { status: 'signed' } }[tab];
  const list = useRpc(docId ? null : 'mcca.reports.list', { ...filters, q }, [tab, q, docId]);

  if (docId) return html`<${DocView} id=${docId} open=${open} onBack=${() => setDocId(null)} />`;
  return html`<${Page} title="Rédaction" sub="Rapports, procès-verbaux, courriers officiels — brouillon, relecture par un 2ᵉ agent, signature."
    actions=${html`<${SearchInput} value=${q} onInput=${setQ} placeholder="Numéro, titre, entreprise…" />
      ${can(session.role, 'mcca.manage') ? html`<${Button} icon="settings" onClick=${() => setTplAdmin(true)}>Modèles</${Button}>` : null}
      <${Button} kind="primary" icon="plus" onClick=${() => setCreating({ template: 'libre' })}>Nouveau document</${Button}>`}>
    <${Tabs} value=${tab} onChange=${setTab} tabs=${[{ id: 'mine', label: 'Mes documents' }, { id: 'review', label: 'À relire' }, { id: 'signed', label: 'Signés' }, { id: 'all', label: 'Tous' }]} />
    <${Card} flush><${Async} state=${list}>${(rows) => html`<${Table} rows=${rows} onRow=${(r) => setDocId(r.id)} empty="Aucun document." maxHeight=${560} columns=${[
      { key: 'number', label: 'Numéro', render: (r) => html`<span class="mono">${r.number}</span>`, width: '130px' },
      { key: 'title', label: 'Titre', render: (r) => html`<div>${r.title}</div><div class="faint" style="font-size:11.5px">${[r.job_label, r.ref_label].filter(Boolean).join(' · ')}</div>` },
      { key: 'status', label: 'État', render: (r) => html`<${StatusBadge} status=${r.status} map=${DOC_STATUS} />` },
      { key: 'author_name', label: 'Rédacteur' },
      { key: 'updated_at', label: 'Modifié', render: (r) => fmtAgo(r.updated_at) },
    ]} />`}</${Async}></${Card}>
    ${creating ? html`<${NewDoc} initial=${creating} onClose=${() => setCreating(null)} onCreated=${(d) => { setCreating(null); setDocId(d.id); }} />` : null}
    ${tplAdmin ? html`<${TemplatesAdmin} onClose=${() => setTplAdmin(false)} />` : null}
  </${Page}>`;
}

function NewDoc({ initial, onClose, onCreated }) {
  const tpl = useRpc('mcca.reports.templates', {}, []);
  const [f, setF] = useState({ template: initial.template || 'libre', job: initial.job || '', title: initial.title || '', motif: '', montant: '', echeance: '' });
  const [preview, setPreview] = useState(null);
  const [run, busy] = useAction();
  const set = (k, v) => setF((s) => ({ ...s, [k]: v }));
  const payload = () => ({ template: f.template, job: f.job || undefined, title: f.title || undefined, html: initial.html || undefined,
    refType: initial.refType || undefined, refId: initial.refId || undefined, extra: { motif: f.motif, montant: f.montant, echeance: f.echeance } });
  return html`<${Modal} wide title="Nouveau document" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
      <${Button} icon="eye" busy=${busy} onClick=${() => run(async () => setPreview(await rpc('mcca.reports.preview', payload())))}>Aperçu</${Button}>
      <${Button} kind="primary" icon="pen" busy=${busy} onClick=${() => run(() => rpc('mcca.reports.create', payload()), 'Brouillon créé.').then((d) => d && onCreated(d))}>Créer le brouillon</${Button}>`}>
    <${Async} state=${tpl}>${(d) => {
      const groups = {};
      for (const t of d.templates) (groups[t.category] = groups[t.category] || []).push(t);
      return html`<div class="grid c2">
        <${Field} label="Modèle"><select class="select" value=${f.template} onChange=${(e) => set('template', e.currentTarget.value)}>
          ${Object.entries(groups).map(([cat, list]) => html`<optgroup label=${d.categories[cat] || cat}>${list.map((t) => html`<option value=${t.key}>${t.label}${t.custom ? ' ★' : ''}</option>`)}</optgroup>`)}
        </select></${Field}>
        <${Field} label="Entreprise concernée" hint="Remplit {{entreprise}}, {{dirigeant}}, chiffres de la semaine…"><${CompanySelect} value=${f.job} onChange=${(v) => set('job', v)} placeholder="— Aucune —" /></${Field}>
        <${Field} label="Titre (facultatif)"><${Input} value=${f.title} onInput=${(e) => set('title', e.currentTarget.value)} placeholder="Titre du modèle par défaut" /></${Field}>
        <${Field} label="Motif / objet"><${Input} value=${f.motif} onInput=${(e) => set('motif', e.currentTarget.value)} /></${Field}>
        <${Field} label="Montant ($)"><${Input} inputmode="numeric" value=${f.montant} onInput=${(e) => set('montant', e.currentTarget.value)} /></${Field}>
        <${Field} label="Échéance"><${Input} type="date" value=${f.echeance} onInput=${(e) => set('echeance', e.currentTarget.value)} /></${Field}>
      </div>
      ${initial.refType ? html`<div class="alert info">Rattaché à : <b>${initial.refType}</b>${initial.html ? ' — contenu pré-rempli fourni.' : ''}</div>` : null}
      <details><summary class="muted" style="cursor:pointer">Variables disponibles</summary><div class="row wrap" style="gap:5px;margin-top:8px">${d.variables.map((v) => html`<span title=${v.label}><code class="mono gold">{{${v.key}}}</code></span>`)}</div></details>
      ${preview ? html`<style>${PAPER_STYLE}</style><div class="paper"><h1 style="font-size:19px">${preview.title}</h1><div dangerouslySetInnerHTML=${{ __html: preview.html }}></div></div>` : null}`;
    }}</${Async}>
  </${Modal}>`;
}

function DocView({ id, onBack, open }) {
  const st = useRpc('mcca.reports.get', { id }, [id]);
  const [mode, setMode] = useState('edit');
  const [draft, setDraft] = useState(null);
  const [modal, setModal] = useState(null);
  const [run, busy] = useAction();
  const session = useSession();
  const d = st.data;
  useEffect(() => { if (d) { setDraft({ title: d.title, html: d.html }); setMode(d.canEdit ? 'edit' : 'paper'); } }, [d && d.id, d && d.version, d && d.status]);
  if (!d) return html`<${Page} title="Document"><${Async} state=${st}>${() => null}</${Async}></${Page}>`;
  const dirty = draft && (draft.title !== d.title || draft.html !== d.html);
  const act = async (method, extra = {}, msg) => { const r = await run(() => rpc(method, { id: d.id, ...extra }), msg); if (r) st.reload(); return r; };
  const save = () => act('mcca.reports.save', { title: draft.title, html: draft.html }, 'Brouillon enregistré.');
  const guard = async (fn) => { if (dirty && !(await save())) return; fn(); };
  const pdf = async () => {
    const r = await run(() => rpc('mcca.reports.pdf', { id: d.id }));
    if (!r) return;
    if (r.pdf) downloadBase64(r.pdf, r.filename, r.mime);
    else setModal({ kind: 'print', html: r.html });
  };
  return html`<${Page} title=${html`<span class="mono gold" style="font-size:15px">${d.number}</span> ${d.title}`}
    sub=${html`<span class="row wrap" style="gap:6px"><${StatusBadge} status=${d.status} map=${DOC_STATUS} />
      <span>v${d.version} · ${d.author_name}</span>${d.reviewer_name ? html`<span>· relecture : ${d.reviewer_name}</span>` : null}
      ${d.job_label ? html`<${Badge} tone="info">${d.job_label}</${Badge}>` : null}${d.ref_label ? html`<${Badge}>${d.ref_label}</${Badge}>` : null}
      ${!d.public ? html`<${Badge} tone="warn">Interne</${Badge}>` : null}${d.sent_at ? html`<${Badge} tone="ok">Envoyé ${fmtAgo(d.sent_at)}</${Badge}>` : null}</span>`}
    actions=${html`<${Button} kind="ghost" icon="back" onClick=${onBack}>Liste</${Button}>
      ${d.canEdit ? html`<${Button} kind=${dirty ? 'primary' : ''} icon="check" busy=${busy} disabled=${!dirty} onClick=${save}>Enregistrer</${Button}>` : null}
      ${d.canRequestReview ? html`<${Button} icon="send" onClick=${() => guard(() => setModal({ kind: 'review' }))}>Soumettre à relecture</${Button}>` : null}
      ${d.canReview ? html`<${Button} kind="primary" icon="check" onClick=${() => setModal({ kind: 'decide' })}>Relire</${Button}>` : null}
      ${d.canSign ? html`<${Button} kind="primary" icon="seal" busy=${busy} onClick=${() => guard(async () => { if (await confirmDialog('Signer le document ?', 'La signature enregistre votre nom, votre grade et l\'horodatage, puis verrouille définitivement le document.', { okLabel: 'Signer' })) act('mcca.reports.sign', {}, 'Document signé.'); })}>Signer</${Button}>` : null}
      <${Button} icon=${session.device === 'web' ? 'download' : 'print'} busy=${busy} onClick=${() => guard(pdf)}>${session.device === 'web' ? 'PDF' : 'Imprimer'}</${Button}>
      ${d.canSend ? html`<${Button} icon="mail" onClick=${() => setModal({ kind: 'send' })}>Envoyer</${Button}>` : null}
      ${d.status === 'signed' && d.public && d.ref_type !== 'investigation' ? html`<${ProjectButton} kind="document" refId=${d.id} />` : null}
      <${Button} icon="link" onClick=${() => setModal({ kind: 'attach' })}>Rattacher</${Button}>
      <${Button} icon="clock" onClick=${() => setModal({ kind: 'versions' })}>Versions</${Button}>
      ${d.canDelete ? html`<${Button} kind="danger" icon="trash" onClick=${async () => { if (await confirmDialog('Supprimer ce document ?', '', { danger: true, okLabel: 'Supprimer' })) { if (await run(() => rpc('mcca.reports.delete', { id: d.id }), 'Document supprimé.')) onBack(); } }} />` : null}`}>
    ${d.review_note ? html`<div class=${d.status === 'draft' ? 'alert warn' : 'alert info'}><b>Relecture${d.reviewer_name ? ' — ' + d.reviewer_name : ''} :</b> ${d.review_note}</div>` : null}
    ${d.status === 'signed' ? html`<div class="alert ok">Signé par <b>${d.signed_name}</b>${d.signed_grade ? ', ' + d.signed_grade : ''} le ${fmtDateTime(d.signed_at)} — document verrouillé. Code d'intégrité <code class="mono">${d.integrity}</code>.</div>` : null}
    ${d.status === 'review' && !d.canReview ? html`<div class="alert info">En attente de relecture par ${d.reviewer_name || 'un autre agent'}.</div>` : null}
    ${d.canEdit ? html`<${Tabs} value=${mode} onChange=${setMode} tabs=${[{ id: 'edit', label: 'Rédaction' }, { id: 'paper', label: 'Aperçu officiel' }]} />` : null}
    ${mode === 'edit' && d.canEdit && draft ? html`<div class="col">
        <${Field} label="Titre"><${Input} value=${draft.title} onInput=${(e) => setDraft({ ...draft, title: e.currentTarget.value })} /></${Field}>
        <${RichEditor} docKey=${`${d.id}:${d.version}`} initial=${d.html} onChange=${(h) => setDraft((s) => ({ ...s, html: h }))} />
      </div>`
    : html`<div style="background:var(--bg-2);padding:16px;border-radius:8px"><style>${PAPER_STYLE}</style><${Paper} markup=${d.paper} /></div>`}
    ${modal && modal.kind === 'print' ? html`<${PrintPreview} html=${modal.html} onClose=${() => setModal(null)} />` : null}
    ${modal && modal.kind === 'review' ? html`<${ReviewRequest} doc=${d} onClose=${() => setModal(null)} onDone=${() => { setModal(null); st.reload(); }} />` : null}
    ${modal && modal.kind === 'decide' ? html`<${ReviewDecision} doc=${d} onClose=${() => setModal(null)} onDone=${() => { setModal(null); st.reload(); }} />` : null}
    ${modal && modal.kind === 'send' ? html`<${SendDoc} doc=${d} onClose=${() => setModal(null)} onDone=${() => { setModal(null); st.reload(); }} />` : null}
    ${modal && modal.kind === 'attach' ? html`<${AttachDoc} doc=${d} open=${open} onClose=${() => setModal(null)} onDone=${() => { setModal(null); st.reload(); }} />` : null}
    ${modal && modal.kind === 'versions' ? html`<${Versions} doc=${d} onClose=${() => setModal(null)} onRestored=${() => { setModal(null); st.reload(); }} />` : null}
  </${Page}>`;
}

function ReviewRequest({ doc, onClose, onDone }) {
  const [rev, setRev] = useState('');
  const [run, busy] = useAction();
  return html`<${Modal} title="Soumettre à relecture" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind="primary" busy=${busy} onClick=${() => run(() => rpc('mcca.reports.requestReview', { id: doc.id, reviewer: rev || undefined }), 'Document soumis à relecture.').then((r) => r && onDone())}>Soumettre</${Button}>`}>
    <div class="muted">Un 2ᵉ agent doit relire et approuver le document avant sa signature. Sans relecteur désigné, n'importe quel agent habilité peut le relire.</div>
    <${Field} label="Relecteur (facultatif)"><${AgentSelect} value=${rev} onChange=${setRev} exclude=${[doc.author_identifier]} placeholder="— Tout agent habilité —" /></${Field}>
  </${Modal}>`;
}

function ReviewDecision({ doc, onClose, onDone }) {
  const [note, setNote] = useState('');
  const [run, busy] = useAction();
  const go = (decision) => run(() => rpc('mcca.reports.review', { id: doc.id, decision, note }), decision === 'approve' ? 'Document approuvé.' : 'Document renvoyé au rédacteur.').then((r) => r && onDone());
  return html`<${Modal} wide title=${`Relecture — ${doc.number}`} onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Fermer</${Button}>
    <${Button} kind="danger" busy=${busy} disabled=${note.trim().length < 3} onClick=${() => go('reject')}>Renvoyer en brouillon</${Button}>
    <${Button} kind="primary" busy=${busy} onClick=${() => go('approve')}>Approuver</${Button}>`}>
    <div style="max-height:46vh;overflow:auto;background:var(--bg-2);padding:12px;border-radius:8px"><style>${PAPER_STYLE}</style><${Paper} markup=${doc.paper} /></div>
    <${Field} label="Remarques" hint="Obligatoires pour un renvoi."><${Textarea} value=${note} onInput=${(e) => setNote(e.currentTarget.value)} /></${Field}>
  </${Modal}>`;
}

function SendDoc({ doc, onClose, onDone }) {
  const [job, setJob] = useState(doc.job || '');
  const [run, busy] = useAction();
  return html`<${Modal} title="Envoyer à une entreprise" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind="primary" icon="send" busy=${busy} disabled=${!job} onClick=${() => run(() => rpc('mcca.reports.send', { id: doc.id, job }), 'Document envoyé à l\'entreprise.').then((r) => r && onDone())}>Envoyer</${Button}>`}>
    <div class="muted">Le document signé est déposé dans l'Espace entreprise (documents reçus) et la direction est notifiée.</div>
    <${Field} label="Entreprise destinataire"><${CompanySelect} value=${job} onChange=${setJob} /></${Field}>
  </${Modal}>`;
}

function AttachDoc({ doc, onClose, onDone }) {
  const [refType, setRefType] = useState('investigation');
  const [refId, setRefId] = useState('');
  const inv = useRpc(refType === 'investigation' ? 'mcca.investigations.options' : null, {}, [refType]);
  const [run, busy] = useAction();
  return html`<${Modal} title="Rattacher le document" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind="primary" busy=${busy} disabled=${!refId} onClick=${() => run(() => rpc('mcca.reports.attach', { id: doc.id, refType, refId }), 'Document rattaché.').then((r) => r && onDone())}>Rattacher</${Button}>`}>
    <${Field} label="Rattacher à"><${Select} value=${refType} onChange=${(e) => { setRefType(e.currentTarget.value); setRefId(''); }} options=${[{ value: 'investigation', label: 'Un dossier d\'enquête' }, { value: 'case', label: 'Un dossier citoyen (identifiant)' }]} /></${Field}>
    ${refType === 'investigation'
      ? html`<${Field} label="Enquête" hint="Un document rattaché à une enquête devient interne (jamais transmis ni projeté)."><${Select} value=${refId} placeholder="Choisir…" onChange=${(e) => setRefId(e.currentTarget.value)}
          options=${(inv.data || []).map((i) => ({ value: i.id, label: `${i.number} — ${i.title}` }))} /></${Field}>`
      : html`<${Field} label="Identifiant du dossier citoyen"><${Input} value=${refId} onInput=${(e) => setRefId(e.currentTarget.value.trim())} /></${Field}>`}
  </${Modal}>`;
}

function Versions({ doc, onClose, onRestored }) {
  const [sel, setSel] = useState(null);
  const v = useRpc(sel ? 'mcca.reports.version' : null, { id: doc.id, version: sel }, [sel]);
  const [run, busy] = useAction();
  return html`<${Modal} wide title=${`Versions — ${doc.number}`} onClose=${onClose}>
    <div class="split" style="grid-template-columns:minmax(220px,280px) 1fr">
      <div class="list card flush">${doc.versions.map((x) => html`<div class=${'item' + (sel === x.version ? ' on' : '')} onClick=${() => setSel(x.version)}>
        <b>v${x.version}</b> <span class="muted">${x.note}</span><div class="faint" style="font-size:11.5px">${x.author_name} · ${fmtDateTime(x.created_at)}</div></div>`)}</div>
      <div>${!sel ? html`<${Empty} text="Choisissez une version." />` : html`<${Async} state=${v}>${(ver) => html`<div class="col">
        ${doc.canEdit && ver.version !== doc.version ? html`<div class="row end"><${Button} busy=${busy} icon="refresh" onClick=${() => run(() => rpc('mcca.reports.restore', { id: doc.id, version: ver.version }), 'Version restaurée.').then((r) => r && onRestored())}>Restaurer cette version</${Button}></div>` : null}
        <style>${PAPER_STYLE}</style><div class="paper" style="max-height:52vh;overflow:auto"><h1 style="font-size:18px">${ver.title}</h1><div dangerouslySetInnerHTML=${{ __html: ver.html }}></div></div></div>`}</${Async}>`}</div>
    </div>
  </${Modal}>`;
}

function TemplatesAdmin({ onClose }) {
  const st = useRpc('mcca.reports.templates', {}, []);
  const [edit, setEdit] = useState(null);
  const [run, busy] = useAction();
  if (edit) {
    return html`<${Modal} wide title=${edit.isNew ? 'Nouveau modèle' : `Modèle — ${edit.label}`} onClose=${() => setEdit(null)} footer=${html`
      ${!edit.isNew && edit.custom ? html`<${Button} kind="danger" busy=${busy} onClick=${() => run(() => rpc('mcca.reports.templates.reset', { key: edit.key }), 'Modèle remis par défaut.').then(() => { setEdit(null); st.reload(); })}>Remettre par défaut</${Button}>` : null}
      <${Button} onClick=${() => setEdit(null)}>Annuler</${Button}>
      <${Button} kind="primary" busy=${busy} onClick=${() => run(() => rpc('mcca.reports.templates.save', edit), 'Modèle enregistré.').then((r) => { if (r) { setEdit(null); st.reload(); } })}>Enregistrer</${Button}>`}>
      <div class="grid c3">
        <${Field} label="Clé"><${Input} value=${edit.key} disabled=${!edit.isNew} onInput=${(e) => setEdit({ ...edit, key: e.currentTarget.value })} /></${Field}>
        <${Field} label="Nom"><${Input} value=${edit.label} onInput=${(e) => setEdit({ ...edit, label: e.currentTarget.value })} /></${Field}>
        <${Field} label="Catégorie"><${Select} value=${edit.category} onChange=${(e) => setEdit({ ...edit, category: e.currentTarget.value })} options=${Object.entries(st.data.categories).map(([value, label]) => ({ value, label }))} /></${Field}>
      </div>
      <${Field} label="Titre par défaut (variables acceptées)"><${Input} value=${edit.title} onInput=${(e) => setEdit({ ...edit, title: e.currentTarget.value })} /></${Field}>
      <${Check} label="Modèle actif" checked=${edit.active !== false} onChange=${(v) => setEdit({ ...edit, active: v })} />
      <${RichEditor} docKey=${edit.key + (edit.isNew ? ':new' : '')} initial=${edit.body} onChange=${(h) => setEdit((s) => ({ ...s, body: h }))} />
      <div class="faint" style="font-size:12px">Variables : ${st.data.variables.map((v) => `{{${v.key}}}`).join(' ')}</div>
    </${Modal}>`;
  }
  return html`<${Modal} wide title="Modèles de documents" onClose=${onClose} footer=${html`<${Button} kind="primary" icon="plus" onClick=${() => setEdit({ isNew: true, key: '', label: '', category: 'courrier', title: '', body: '<p></p>', active: true })}>Nouveau modèle</${Button}>`}>
    <${Async} state=${st}>${(d) => html`<${Table} rows=${d.templates} rowKey="key" onRow=${(t) => setEdit({ ...t, active: true })} columns=${[
      { key: 'label', label: 'Modèle', render: (t) => html`${t.label} ${t.custom ? html`<${Badge} tone="gold">personnalisé</${Badge}>` : null}` },
      { key: 'category', label: 'Catégorie', render: (t) => d.categories[t.category] || t.category },
      { key: 'public', label: 'Diffusion', render: (t) => (t.public ? html`<${Badge} tone="info">Transmissible</${Badge}>` : html`<${Badge}>Interne</${Badge}>`) },
    ]} />`}</${Async}>
  </${Modal}>`;
}

