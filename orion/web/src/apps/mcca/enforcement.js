// Contrôles / PV, mises en demeure, amendes, licences (PC / site) et conformité côté patron.
import {
  html, useState, useRpc, useAction, rpc, can, useSession, Page, Card, Table, Tabs, Modal, Button, Field, Input, Select, Textarea, Check,
  Badge, StatusBadge, Async, Stat, Empty, KV, fmtMoney, fmtDateTime, fmtDate, confirmDialog,
  CompanySelect, SANCTION_STATUS, NOTICE_STATE, LICENCE_STATE, RESULT_TONE,
} from './shared.js';

function ControlForm({ ref: R, onClose, onSaved }) {
  const [f, setF] = useState({ kind: 'fin', job: '', ctrlType: R.ctrlTypes[0] || '', result: R.results[0] || '', notes: '', checks: {}, manquements: [], conflict: false, activite: '', lieu: '', constats: '', observations: '', suite: 1, nextDays: 0 });
  const [run, busy] = useAction();
  const set = (k) => (e) => setF({ ...f, [k]: e && e.currentTarget ? (e.currentTarget.type === 'checkbox' ? e.currentTarget.checked : e.currentTarget.value) : e });
  const save = () => run(() => rpc('mcca.controls.save', f), 'Contrôle enregistré.').then((r) => r && onSaved(r));
  const toggleM = (a) => setF({ ...f, manquements: f.manquements.includes(a) ? f.manquements.filter((x) => x !== a) : [...f.manquements, a] });
  return html`<${Modal} wide title="Nouveau contrôle" onClose=${onClose} footer=${html`<${Button} kind="primary" busy=${busy} disabled=${!f.job} onClick=${save}>Enregistrer le PV</${Button}>`}>
    <div class="grid c3">
      <${Field} label="Type"><${Select} value=${f.kind} onChange=${set('kind')} options=${[{ value: 'fin', label: 'Financier' }, { value: 'hyg', label: 'Hygiène et sécurité' }]} /></${Field}>
      <${Field} label="Entreprise"><${CompanySelect} value=${f.job} onChange=${set('job')} required /></${Field}>
      <${Field} label="Résultat"><${Select} value=${f.result} onChange=${set('result')} options=${R.results} /></${Field}>
    </div>
    ${f.kind === 'fin' ? html`
      <${Field} label="Nature du contrôle"><${Select} value=${f.ctrlType} onChange=${set('ctrlType')} options=${R.ctrlTypes} /></${Field}>
      <${Card} title="Points de contrôle">${R.checks.map((c) => html`<div class="row between" style="margin-bottom:6px"><span>${c.label}</span>
        <${Select} value=${f.checks[c.id] || 'na'} onChange=${(e) => setF({ ...f, checks: { ...f.checks, [c.id]: e.currentTarget.value } })} options=${[{ value: 'ok', label: 'Conforme' }, { value: 'ko', label: 'Non conforme' }, { value: 'na', label: 'N/A' }]} /></div>`)}</${Card}>
      <${Card} title="Manquements constatés">${R.manquements.map((m) => html`<${Check} label=${`${m.article} — ${m.label}`} checked=${f.manquements.includes(m.article)} onChange=${() => toggleM(m.article)} />`)}</${Card}>
    ` : html`
      <${Check} label="J'atteste l'absence de conflit d'intérêts" checked=${f.conflict} onChange=${(v) => setF({ ...f, conflict: v })} />
      <div class="grid c2">
        <${Field} label="Activité"><${Select} value=${f.activite} placeholder="—" onChange=${set('activite')} options=${R.hygiene.activities || []} /></${Field}>
        <${Field} label="Lieu"><${Input} value=${f.lieu} onInput=${set('lieu')} /></${Field}>
      </div>
      <${Field} label="Constats"><${Textarea} value=${f.constats} onInput=${set('constats')} /></${Field}>
      <${Field} label="Suite donnée"><${Select} value=${f.suite} onChange=${(e) => setF({ ...f, suite: Number(e.currentTarget.value) })} options=${(R.hygiene.suites || []).map((s, i) => ({ value: i + 1, label: typeof s === 'string' ? s : s.label }))} /></${Field}>
      <${Field} label="Observations"><${Textarea} value=${f.observations} onInput=${set('observations')} /></${Field}>
    `}
    <div class="grid c2">
      <${Field} label="Notes"><${Textarea} value=${f.notes} onInput=${set('notes')} /></${Field}>
      <${Field} label="Contre-visite dans (jours, 0 = aucune)"><${Input} type="number" min="0" max="90" value=${f.nextDays} onInput=${set('nextDays')} /></${Field}>
    </div>
  </${Modal}>`;
}

function Controls({ open }) {
  const ref = useRpc('mcca.controls.ref', {}, []);
  const st = useRpc('mcca.controls.list', {}, []);
  const [form, setForm] = useState(false);
  const [sel, setSel] = useState(null);
  const session = useSession();
  return html`<${Card} title="Contrôles" actions=${can(session.role, 'mcca.controls') && ref.data ? html`<${Button} icon="plus" onClick=${() => setForm(true)}>Nouveau contrôle</${Button}>` : null}>
    <${Async} state=${st}>${(rows) => html`<${Table} onRow=${(r) => setSel(r.id)} columns=${[
      { key: 'number', label: 'N°' }, { key: 'job_label', label: 'Entreprise' }, { key: 'ctrl_type', label: 'Type' },
      { key: 'result', label: 'Résultat', render: (r) => html`<${Badge} tone=${RESULT_TONE[r.result] || ''}>${r.result}</${Badge}>` },
      { key: 'agent_name', label: 'Agent' }, { key: 'at', label: 'Date', render: (r) => fmtDateTime(r.at || r.created_at) },
    ]} rows=${rows} empty="Aucun contrôle." />`}</${Async}>
    ${form ? html`<${ControlForm} ref=${ref.data} onClose=${() => setForm(false)} onSaved=${() => { setForm(false); st.reload(); }} />` : null}
    ${sel ? html`<${ControlDetail} id=${sel} onClose=${() => setSel(null)} open=${open} />` : null}
  </${Card}>`;
}

function ControlDetail({ id, onClose, open }) {
  const st = useRpc('mcca.controls.get', { id }, [id]);
  return html`<${Modal} wide title="Procès-verbal de contrôle" onClose=${onClose}>
    <${Async} state=${st}>${(c) => html`<div>
      <${KV} items=${[['N°', c.number], ['Entreprise', c.job_label], ['Type', c.ctrl_type], ['Résultat', c.result], ['Agent', c.agent_name], ['Date', fmtDateTime(c.at || c.created_at)]]} />
      ${c.data && c.data.manquements && c.data.manquements.length ? html`<p><b>Manquements :</b> ${c.data.manquements.join(', ')}</p>` : null}
      ${c.data && c.data.notes ? html`<p style="white-space:pre-wrap">${c.data.notes}</p>` : null}
      ${c.data && c.data.constats ? html`<p style="white-space:pre-wrap"><b>Constats :</b> ${c.data.constats}</p>` : null}
      <div class="row"><${Button} onClick=${() => open && open('mcca.reports', { template: 'controle', prefill: { controlId: c.id, job: c.job } })}>Rédiger un rapport</${Button}></div>
    </div>`}</${Async}>
  </${Modal}>`;
}

function Notices() {
  const st = useRpc('mcca.notices.list', {}, []);
  const [f, setF] = useState(null);
  const [run, busy] = useAction();
  const session = useSession();
  const close = async (n, state) => {
    const note = await confirmDialog(state === 'done' ? 'Mise en demeure respectée ?' : 'Mise en demeure non respectée ?', '', { input: 'Commentaire (optionnel)' });
    if (note === false || note === null) return;
    run(() => rpc('mcca.notices.close', { id: n.id, state, note: typeof note === 'string' ? note : '' }), 'Mise à jour.').then(st.reload);
  };
  const create = () => run(() => rpc('mcca.notices.create', f), 'Mise en demeure émise.').then((r) => { if (r) { setF(null); st.reload(); } });
  const canAct = can(session.role, 'mcca.controls');
  return html`<${Card} title="Mises en demeure" actions=${canAct ? html`<${Button} icon="plus" onClick=${() => setF({ job: '', motif: '', days: '' })}>Nouvelle</${Button}>` : null}>
    <${Async} state=${st}>${(rows) => html`<${Table} columns=${[
      { key: 'number', label: 'N°' }, { key: 'job_label', label: 'Entreprise' }, { key: 'motif', label: 'Motif' },
      { key: 'due_at', label: 'Échéance', render: (n) => html`${fmtDate(n.due_at)} ${n.overdue ? html`<${Badge} tone="bad">Dépassée</${Badge}>` : null}` },
      { key: 'state', label: 'État', render: (n) => html`<${StatusBadge} status=${n.state} map=${NOTICE_STATE} />` },
      { key: 'x', label: '', render: (n) => (n.state === 'open' && canAct ? html`<div class="row"><${Button} size="sm" onClick=${() => close(n, 'done')}>Respectée</${Button}><${Button} size="sm" kind="danger" onClick=${() => close(n, 'failed')}>Non respectée</${Button}></div>` : null) },
    ]} rows=${rows} empty="Aucune mise en demeure." />`}</${Async}>
    ${f ? html`<${Modal} title="Mise en demeure" onClose=${() => setF(null)} footer=${html`<${Button} kind="primary" busy=${busy} disabled=${!f.job || !f.motif} onClick=${create}>Émettre</${Button}>`}>
      <${Field} label="Entreprise"><${CompanySelect} value=${f.job} onChange=${(v) => setF({ ...f, job: v })} /></${Field}>
      <${Field} label="Motif"><${Textarea} value=${f.motif} onInput=${(e) => setF({ ...f, motif: e.currentTarget.value })} /></${Field}>
      <${Field} label="Délai (jours)" hint="Vide = délai par défaut"><${Input} type="number" min="1" max="30" value=${f.days} onInput=${(e) => setF({ ...f, days: e.currentTarget.value })} /></${Field}>
    </${Modal}>` : null}
  </${Card}>`;
}

function Sanctions() {
  const [status, setStatus] = useState('all');
  const st = useRpc('mcca.sanctions.list', { status }, [status]);
  const [f, setF] = useState(null);
  const [run, busy] = useAction();
  const session = useSession();
  const canValidate = can(session.role, 'mcca.taxWaive');
  const decide = async (s, action) => {
    const note = await confirmDialog(action === 'validate' ? `Valider l'amende ${s.number} (${fmtMoney(s.amount)}) ?` : `Annuler l'amende ${s.number} ?`, '', { danger: action === 'cancel', input: 'Commentaire (optionnel)' });
    if (note === false || note === null) return;
    run(() => rpc('mcca.sanctions.decide', { id: s.id, action, note: typeof note === 'string' ? note : '' }), 'Décision enregistrée.').then(st.reload);
  };
  const markPaid = async (s) => { if (await confirmDialog(`Marquer ${s.number} comme payée hors système ?`)) run(() => rpc('mcca.sanctions.markPaid', { id: s.id }), 'Amende soldée.').then(st.reload); };
  const create = () => run(() => rpc('mcca.sanctions.create', f), 'Amende proposée.').then((r) => { if (r) { setF(null); st.reload(); } });
  return html`<${Card} title="Amendes" actions=${html`<${Select} value=${status} onChange=${(e) => setStatus(e.currentTarget.value)} options=${[{ value: 'all', label: 'Toutes' }, ...Object.entries(SANCTION_STATUS).map(([value, [label]]) => ({ value, label }))]} />
      ${can(session.role, 'mcca.controls') ? html`<${Button} icon="plus" onClick=${() => setF({ job: '', motif: '', amount: '' })}>Proposer</${Button}>` : null}`}>
    <${Async} state=${st}>${(rows) => html`<${Table} columns=${[
      { key: 'number', label: 'N°' }, { key: 'job_label', label: 'Entreprise' }, { key: 'motif', label: 'Motif' },
      { key: 'amount', label: 'Montant', num: true, render: (s) => fmtMoney(s.amount) },
      { key: 'status', label: 'Statut', render: (s) => html`<${StatusBadge} status=${s.status} map=${SANCTION_STATUS} /> ${s.late ? html`<${Badge} tone="bad">Retard</${Badge}>` : null}` },
      { key: 'x', label: '', render: (s) => (canValidate ? html`<div class="row">
        ${s.status === 'proposed' ? html`<${Button} size="sm" kind="primary" onClick=${() => decide(s, 'validate')}>Valider</${Button}>` : null}
        ${s.status === 'validated' ? html`<${Button} size="sm" onClick=${() => markPaid(s)}>Payée</${Button}>` : null}
        ${['proposed', 'validated'].includes(s.status) ? html`<${Button} size="sm" kind="ghost" onClick=${() => decide(s, 'cancel')}>Annuler</${Button}>` : null}</div>` : null) },
    ]} rows=${rows} empty="Aucune amende." />`}</${Async}>
    ${f ? html`<${Modal} title="Proposer une amende" onClose=${() => setF(null)} footer=${html`<${Button} kind="primary" busy=${busy} disabled=${!f.job || !f.motif || !f.amount} onClick=${create}>Proposer</${Button}>`}>
      <p class="muted">L'amende devra être validée par un responsable avant d'être exigible.</p>
      <${Field} label="Entreprise"><${CompanySelect} value=${f.job} onChange=${(v) => setF({ ...f, job: v })} /></${Field}>
      <${Field} label="Montant ($)"><${Input} type="number" min="1" value=${f.amount} onInput=${(e) => setF({ ...f, amount: e.currentTarget.value })} /></${Field}>
      <${Field} label="Motif"><${Textarea} value=${f.motif} onInput=${(e) => setF({ ...f, motif: e.currentTarget.value })} /></${Field}>
    </${Modal}>` : null}
  </${Card}>`;
}

function Licences() {
  const st = useRpc('mcca.licences.list', {}, []);
  const [f, setF] = useState(null);
  const [run, busy] = useAction();
  const session = useSession();
  const canAct = can(session.role, 'mcca.controls');
  const act = async (l, action) => {
    const reason = await confirmDialog({ suspend: 'Suspendre la licence ?', withdraw: 'Retirer la licence ?', restore: 'Rétablir la licence ?' }[action], '', { danger: action !== 'restore', input: 'Motif' });
    if (reason === false || reason === null) return;
    run(() => rpc('mcca.licences.state', { id: l.id, action, reason: typeof reason === 'string' ? reason : '' }), 'Licence mise à jour.').then(st.reload);
  };
  const create = () => run(() => rpc('mcca.licences.create', f), 'Licence délivrée.').then((r) => { if (r) { setF(null); st.reload(); } });
  return html`<${Card} title="Licences de compétition" actions=${canAct ? html`<${Button} icon="plus" onClick=${() => setF({ job: '', holder: '', event: '' })}>Délivrer</${Button}>` : null}>
    <${Async} state=${st}>${(rows) => html`<${Table} columns=${[
      { key: 'number', label: 'N°' }, { key: 'job_label', label: 'Entreprise' }, { key: 'holder', label: 'Titulaire' }, { key: 'event', label: 'Compétition' },
      { key: 'ends_at', label: 'Fin', render: (l) => fmtDate(l.ends_at) },
      { key: 'state', label: 'État', render: (l) => html`<${StatusBadge} status=${l.state} map=${LICENCE_STATE} />` },
      { key: 'sheets', label: 'Feuilles', num: true, render: (l) => (l.sheets || []).length },
      { key: 'x', label: '', render: (l) => (canAct ? html`<div class="row">
        ${l.state === 'active' ? html`<${Button} size="sm" onClick=${() => act(l, 'suspend')}>Suspendre</${Button}><${Button} size="sm" kind="danger" onClick=${() => act(l, 'withdraw')}>Retirer</${Button}>` : null}
        ${l.state === 'suspended' ? html`<${Button} size="sm" onClick=${() => act(l, 'restore')}>Rétablir</${Button}>` : null}</div>` : null) },
    ]} rows=${rows} empty="Aucune licence." />`}</${Async}>
    ${f ? html`<${Modal} title="Délivrer une licence" onClose=${() => setF(null)} footer=${html`<${Button} kind="primary" busy=${busy} onClick=${create}>Délivrer</${Button}>`}>
      <${Field} label="Entreprise"><${CompanySelect} value=${f.job} onChange=${(v) => setF({ ...f, job: v })} /></${Field}>
      <${Field} label="Titulaire"><${Input} value=${f.holder} onInput=${(e) => setF({ ...f, holder: e.currentTarget.value })} /></${Field}>
      <${Field} label="Nature de la compétition"><${Input} value=${f.event} onInput=${(e) => setF({ ...f, event: e.currentTarget.value })} /></${Field}>
    </${Modal}>` : null}
  </${Card}>`;
}

const TABS = [{ id: 'controls', label: 'Contrôles / PV' }, { id: 'notices', label: 'Mises en demeure' }, { id: 'sanctions', label: 'Amendes' }, { id: 'licences', label: 'Licences' }];

export function makeEnforcementApp(initial) {
  return function EnforcementApp({ params = {}, open }) {
    const [tab, setTab] = useState(params.tab || initial);
    return html`<${Page} title="Contrôles et sanctions" sub="La saisie de fonds se fait uniquement en jeu (Séquestres)">
      <${Tabs} tabs=${TABS} value=${tab} onChange=${setTab} />
      <div style="height:10px"></div>
      ${tab === 'controls' ? html`<${Controls} open=${open} />` : tab === 'notices' ? html`<${Notices} />` : tab === 'sanctions' ? html`<${Sanctions} />` : html`<${Licences} />`}
    </${Page}>`;
  };
}

// ---------------------------------------------------------------- Espace entreprise : conformité
export function ComplianceApp() {
  const st = useRpc('business.compliance', {}, []);
  const [run, busy] = useAction();
  const pay = async (s) => { if (await confirmDialog(`Payer l'amende ${s.number} (${fmtMoney(s.amount)}) depuis le compte de l'entreprise ?`)) run(() => rpc('business.compliance.pay', { id: s.id }), 'Paiement lancé.').then(st.reload); };
  return html`<${Async} state=${st}>${(c) => html`<${Page} title="Conformité" sub=${c.label}>
    <div class="grid c3">
      <${Stat} label="Reste à payer" value=${fmtMoney(c.toPay)} tone=${c.toPay ? 'warn' : 'ok'} />
      <${Stat} label="Mises en demeure en cours" value=${c.notices.filter((n) => n.state === 'open').length} />
      <${Stat} label="Contrôles reçus" value=${c.controls.length} />
    </div>
    <${Card} title="Amendes"><${Table} columns=${[
      { key: 'number', label: 'N°' }, { key: 'motif', label: 'Motif' }, { key: 'amount', label: 'Montant', num: true, render: (s) => fmtMoney(s.amount) },
      { key: 'due_at', label: 'Échéance', render: (s) => fmtDate(s.due_at) },
      { key: 'status', label: 'Statut', render: (s) => html`<${StatusBadge} status=${s.status} map=${SANCTION_STATUS} /> ${s.late ? html`<${Badge} tone="bad">Retard</${Badge}>` : null}` },
      { key: 'x', label: '', render: (s) => (s.status === 'validated' ? html`<${Button} size="sm" kind="primary" busy=${busy} onClick=${() => pay(s)}>Payer</${Button}>` : null) },
    ]} rows=${c.sanctions} empty="Aucune amende." /></${Card}>
    <${Card} title="Mises en demeure"><${Table} columns=${[
      { key: 'number', label: 'N°' }, { key: 'motif', label: 'Motif' }, { key: 'due_at', label: 'Échéance', render: (n) => fmtDate(n.due_at) },
      { key: 'state', label: 'État', render: (n) => html`<${StatusBadge} status=${n.state} map=${NOTICE_STATE} />` },
    ]} rows=${c.notices} empty="Aucune mise en demeure." /></${Card}>
    <${Card} title="Contrôles"><${Table} columns=${[
      { key: 'number', label: 'N°' }, { key: 'ctrl_type', label: 'Type' }, { key: 'result', label: 'Résultat', render: (r) => html`<${Badge} tone=${RESULT_TONE[r.result] || ''}>${r.result}</${Badge}>` },
      { key: 'at', label: 'Date', render: (r) => fmtDate(r.at) },
    ]} rows=${c.controls} empty="Aucun contrôle." /></${Card}>
    ${c.licences.length ? html`<${Card} title="Licences"><${Table} columns=${[
      { key: 'number', label: 'N°' }, { key: 'holder', label: 'Titulaire' }, { key: 'event', label: 'Compétition' },
      { key: 'state', label: 'État', render: (l) => html`<${StatusBadge} status=${l.state} map=${LICENCE_STATE} />` }, { key: 'ends_at', label: 'Fin', render: (l) => fmtDate(l.ends_at) },
    ]} rows=${c.licences} /></${Card}>` : null}
    ${c.documents.length ? html`<${Card} title="Documents officiels reçus"><${Table} columns=${[{ key: 'number', label: 'N°' }, { key: 'title', label: 'Titre' }, { key: 'sent_at', label: 'Reçu le', render: (d) => fmtDate(d.sent_at) }, { key: 'signed_name', label: 'Signé par' }]} rows=${c.documents} /></${Card}>` : null}
  </${Page}>`}</${Async}>`;
}
