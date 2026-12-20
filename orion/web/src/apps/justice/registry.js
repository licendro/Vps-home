// Registre & fiches (PC / site M.C.C.A), Business Lookup (tablette), Fiche entreprise du patron.
import {
  html, useState, useEffect, useRpc, rpc, useAction, Page, Card, Tabs, Table, KV, Badge, StatusBadge, Stat, Button, Field, Input, Select, Textarea,
  Modal, SearchInput, Async, Empty, Loading, ErrorBox, ExtLink, Check, confirmDialog, fmtMoney, fmtDate, fmtDateTime, fmtAgo, can,
} from '../../ui/kit.js';
import { ProjectButton } from '../devices/project.js';
import {
  COMPANY_STATUS, PROPOSAL_STATUS, SEIZURE_STATUS, useJusticeConfig, Locked, TxTable, WarrantsTable, RightsBadges, Split, ListItem, WarrantForm, fmtRemaining,
} from './shared.js';

const TAX_STATUS = { declared: ['Déclarée', 'info'], paying: ['Paiement en cours', 'warn'], paid: ['Payée', 'ok'], reset: ['Annulée', ''] };

// =================================================================================================
// Registre & fiches (M.C.C.A)
// =================================================================================================
export function RegistryApp({ params = {}, session, open }) {
  const [tab, setTab] = useState(params.tab || (params.identifier ? 'people' : 'companies'));
  const pending = useRpc('registry.proposals', { status: 'pending' }, []);
  useEffect(() => { if (params.tab) setTab(params.tab); }, [params._t]);
  return html`<${Page} title="Registre des entreprises & fiches" sub="Registre officiel, fiches entreprises et particuliers. Toute consultation est journalisée.">
    <${Tabs} value=${tab} onChange=${setTab} tabs=${[
      { id: 'companies', label: 'Entreprises' }, { id: 'people', label: 'Particuliers' },
      { id: 'proposals', label: 'Corrections proposées', count: (pending.data || []).length },
    ]} />
    ${tab === 'companies' ? html`<${CompaniesPane} initialJob=${params.job} session=${session} open=${open} />` : null}
    ${tab === 'people' ? html`<${PeoplePane} initial=${params.identifier} session=${session} open=${open} />` : null}
    ${tab === 'proposals' ? html`<${ProposalsPane} session=${session} onChange=${pending.reload} />` : null}
  </${Page}>`;
}

function CompaniesPane({ initialJob, session, open }) {
  const cfg = useJusticeConfig();
  const [q, setQ] = useState('');
  const [statut, setStatut] = useState('');
  const [sector, setSector] = useState('');
  const [status, setStatus] = useState('');
  const [job, setJob] = useState(initialJob || null);
  const st = useRpc('registry.companies', { q, statut, sector, status }, [q, statut, sector, status]);
  return html`<${Split}
    left=${html`<${Card} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${SearchInput} value=${q} onInput=${setQ} placeholder="Nom, métier, avocat, téléphone…" />
        <div class="row" style="gap:6px">
          <${Select} value=${statut} onChange=${(e) => setStatut(e.currentTarget.value)} placeholder="Tous statuts" options=${cfg.statuts} />
          <${Select} value=${sector} onChange=${(e) => setSector(e.currentTarget.value)} placeholder="Tous secteurs" options=${cfg.sectors.map((s) => ({ value: s.id, label: s.label }))} />
        </div>
        <${Select} value=${status} onChange=${(e) => setStatus(e.currentTarget.value)} placeholder="Toutes situations" options=${Object.entries(COMPANY_STATUS).map(([value, v]) => ({ value, label: v[0] }))} />
      </div>
      <${Async} state=${st}>${(rows) => (rows.length ? html`<div class="list" style="max-height:520px;overflow:auto">${rows.map((c) => html`<${ListItem} key=${c.job} on=${c.job === job} onClick=${() => setJob(c.job)}
        title=${c.label} sub=${`${c.statut || '—'} · ${c.sectorLabel}`}
        right=${html`<span class="row" style="gap:4px">${c.seized ? html`<${Badge} tone="gold">Séquestre</${Badge}>` : null}${c.warrant ? html`<${Badge} tone="info">Mandat</${Badge}>` : null}${c.proposals ? html`<${Badge} tone="warn">${c.proposals}</${Badge}>` : null}${c.status !== 'active' ? html`<${StatusBadge} status=${c.status} map=${COMPANY_STATUS} />` : null}</span>`} />`)}</div>`
        : html`<${Empty} text="Aucune entreprise." />`)}</${Async}>
    </${Card}>`}
    right=${job ? html`<${CompanyDetail} key=${job} job=${job} session=${session} open=${open} onChanged=${st.reload} />` : html`<${Card}><${Empty} icon="building" text="Sélectionnez une entreprise." /></${Card}>`} />`;
}

function CompanyDetail({ job, session, open, onChanged }) {
  const st = useRpc('registry.company', { job }, [job]);
  const [tab, setTab] = useState('fiche');
  const [edit, setEdit] = useState(false);
  const [ask, setAsk] = useState(false);
  if (st.loading && !st.data) return html`<${Card}><${Loading} /></${Card}>`;
  if (st.error) return html`<${ErrorBox} error=${st.error} onRetry=${st.reload} />`;
  const d = st.data;
  const c = d.company;
  const reload = () => { st.reload(); onChanged && onChanged(); };
  return html`<div class="col">
    <${Card} title=${html`${c.label} <span class="faint mono" style="font-size:11px;text-transform:none">${c.job}</span>`} actions=${html`
      <${StatusBadge} status=${c.status} map=${COMPANY_STATUS} />
      <${ProjectButton} kind="company_public" refId=${c.job} />
      ${d.canEdit ? html`<${Button} size="sm" icon="pen" onClick=${() => setEdit(true)}>Modifier</${Button}>` : null}`}>
      <div class="grid c4">
        <${Stat} label="Statut juridique" value=${html`<span style="font-size:15px">${c.statut || '—'}</span>`} />
        <${Stat} label="Secteur" value=${html`<span style="font-size:15px">${d.public.sectorLabel}</span>`} />
        <${Stat} label="Employés" value=${d.esx ? d.esx.employees : '—'} />
        <${Stat} label="Compte société" value=${d.society !== undefined ? fmtMoney(d.society) : '🔒'} tone=${d.seizure ? 'warn' : ''} hint=${d.seizure ? 'Sous séquestre' : ''} />
      </div>
    </${Card}>
    ${d.warrant ? html`<div class="alert info row" style="gap:8px"><b>Mandat actif</b><${RightsBadges} tx=${d.warrant.transactions} fr=${d.warrant.freeze} /></div>` : null}
    <${Tabs} value=${tab} onChange=${setTab} tabs=${[
      { id: 'fiche', label: 'Fiche' }, { id: 'staff', label: 'Employés' }, { id: 'finance', label: 'Finances' },
      { id: 'legal', label: 'Mandats & séquestre', count: d.warrants.filter((w) => w.state === 'active').length },
      { id: 'proposals', label: 'Corrections', count: d.proposals.filter((p) => p.status === 'pending').length },
    ]} />
    ${tab === 'fiche' ? html`<div class="grid c2">
      <${Card} title="Identification">
        <${KV} items=${[
          ['Raison sociale', c.label], ['Métier ESX', html`<code class="mono">${c.job}</code>`], ['Statut juridique', c.statut || '—'], ['Secteur', d.public.sectorLabel],
          ["Date d'enregistrement", fmtDate(c.registered_at)], ['Situation', html`<${StatusBadge} status=${c.status} map=${COMPANY_STATUS} />`],
          c.meta && c.meta.owner ? ['Dirigeant déclaré', c.meta.owner.name || c.meta.owner.identifier] : null,
          ['Avocat désigné', c.lawyer || '—'], ['Adresse', c.address || '—'],
          ["Téléphone de l'entreprise", c.phone || '—'], ['Téléphone du patron', c.boss_phone || '—'],
        ]} />
      </${Card}>
      <div class="col">
        <${Card} title="Compte rendu public" actions=${html`<span class="faint" style="font-size:11.5px">Visible du public et projetable</span>`}>
          ${c.public_note ? html`<div style="white-space:pre-wrap">${c.public_note}</div>` : html`<div class="faint">Aucun compte rendu public.</div>`}
        </${Card}>
        <${Card} title="Livre de comptes">
          <${KV} items=${[['Lien', c.book_url ? html`<${ExtLink} href=${c.book_url}>Ouvrir le livre</${ExtLink}>` : '—'], ['Identifiant', c.book_login || '—'], ['Mot de passe', c.book_password ? html`<code class="mono">${c.book_password}</code>` : '—']]} />
        </${Card}>
        ${c.meta && (c.meta.cases || c.meta.statusHistory || c.meta.legacy_notes) ? html`<${Card} title="Historique">
          <div class="timeline">
            ${(c.meta.cases || []).map((x) => html`<div class="ev gold"><b>${x.type === 'company_takeover' ? 'Reprise' : 'Création'}</b> — dossier ${x.number}<div class="faint" style="font-size:12px">${fmtDate(x.at)}</div></div>`)}
            ${(c.meta.statusHistory || []).map((x) => html`<div class="ev ${x.to === 'active' ? 'ok' : 'bad'}">${COMPANY_STATUS[x.to] ? COMPANY_STATUS[x.to][0] : x.to} — ${x.by}<div class="faint" style="font-size:12px">${fmtDateTime(x.at)}${x.reason ? ' · ' + x.reason : ''}</div></div>`)}
            ${c.meta.legacy_notes ? html`<div class="ev">Notes reprises de l'ancien registre (internes)<div class="muted" style="font-size:12px;white-space:pre-wrap">${c.meta.legacy_notes}</div></div>` : null}
          </div>
        </${Card}>` : null}
      </div>
    </div>` : null}
    ${tab === 'staff' ? html`<${Card} flush>${d.employees ? html`<${Table} rowKey="identifier" rows=${d.employees} empty="Aucun employé." columns=${[
      { key: 'name', label: 'Nom', render: (e) => html`${e.name} ${e.boss ? html`<${Badge} tone="gold">Direction</${Badge}>` : null}` },
      { key: 'gradeLabel', label: 'Grade' }, { key: 'phone', label: 'Téléphone', render: (e) => e.phone || '—' },
    ]} />` : html`<div style="padding:12px">${d.locks.employees ? html`<${Locked} title="Liste des employés" />` : html`<${Empty} text="Liste des employés non communiquée par Orion (contrôle sur place)." />`}</div>`}</${Card}>` : null}
    ${tab === 'finance' ? html`<div class="col">
      <${Card} title="Déclarations récentes" flush>${d.declarations.length ? html`<${Table} rows=${d.declarations} columns=${[
        { key: 'week', label: 'Semaine', render: (r) => fmtDate(r.week) },
        { key: 'revenue', label: "Chiffre d'affaires", num: true, render: (r) => fmtMoney(r.revenue) },
        { key: 'charges', label: 'Charges', num: true, render: (r) => fmtMoney(r.charges) },
        { key: 'tax', label: 'Impôt', num: true, render: (r) => fmtMoney(r.tax + (r.surcharge || 0)) },
        { key: 'status', label: 'État', render: (r) => (r.missing ? html`<${Badge} tone="bad">Non déclarée</${Badge}>` : html`<${StatusBadge} status=${r.status} map=${TAX_STATUS} />`) },
      ]} />` : html`<${Empty} text="Aucune déclaration enregistrée." />`}</${Card}>
      <${Card} title="Mouvements bancaires (30 jours)" flush>
        ${d.transactions ? html`<${TxTable} rows=${d.transactions} />` : html`<div style="padding:12px">${d.locks.transactions ? html`<${Locked} title="Mouvements bancaires" text="Mandat « transactions » requis." />` : html`<${Empty} text="Non disponible." />`}</div>`}
      </${Card}>
      ${d.locks.vehicles ? html`<${Locked} title="Véhicules de l'entreprise" text="Sous mandat : consultation sur place ou via le registre du véhicule." />` : null}
    </div>` : null}
    ${tab === 'legal' ? html`<div class="col">
      <${Card} title="Mandats" flush actions=${can(session.role, 'mcca') ? html`<${Button} size="sm" icon="gavel" onClick=${() => setAsk(true)}>Demander un mandat</${Button}>` : null}>
        <${WarrantsTable} rows=${d.warrants} onRow=${(w) => open && open('justice.warrants', { id: w.id })} />
      </${Card}>
      <${Card} title="Séquestre">${d.seizure ? html`<div class="col">
        <div class="row between"><${StatusBadge} status=${d.seizure.status} map=${SEIZURE_STATUS} /><b style="font-size:18px">${fmtMoney(d.seizure.total)}</b></div>
        <div class="faint" style="font-size:12.5px">Posé par ${d.seizure.agent_name} le ${fmtDateTime(d.seizure.created_at)}</div>
        ${d.canFreeze && session.device === 'pc' ? html`<div class="row end"><${Button} size="sm" icon="lock" onClick=${() => open('mcca.seizures', { id: d.seizure.id })}>Ouvrir le séquestre</${Button}></div>` : null}
      </div>` : html`<div class="faint">Aucun séquestre en cours.</div>`}</${Card}>
    </div>` : null}
    ${tab === 'proposals' ? html`<${Card} flush><${ProposalList} rows=${d.proposals} canDecide=${d.canEdit} onChange=${reload} /></${Card}>` : null}
    ${edit ? html`<${EditCompany} company=${c} onClose=${() => setEdit(false)} onDone=${reload} />` : null}
    ${ask ? html`<${WarrantForm} mode="request" target=${{ type: 'business', id: c.job, label: c.label }} onClose=${() => setAsk(false)} onDone=${reload} />` : null}
  </div>`;
}

const toYmd = (t) => { if (!t) return ''; const d = new Date(Number(t)); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function EditCompany({ company: c, onClose, onDone }) {
  const cfg = useJusticeConfig();
  const [v, setV] = useState({
    statut: c.statut || '', sector: c.sector || '', status: c.status, lawyer: c.lawyer || '', address: c.address || '',
    phone: c.phone || '', boss_phone: c.boss_phone || '', public_note: c.public_note || '', registered_at: toYmd(c.registered_at), reason: '',
  });
  const [run, busy] = useAction();
  const set = (k) => (e) => setV({ ...v, [k]: e.currentTarget.value });
  const save = async () => {
    const r = await run(() => rpc('registry.update', { job: c.job, ...v }), 'Fiche mise à jour.');
    if (r) { onDone(); onClose(); }
  };
  return html`<${Modal} wide title=${`Modifier la fiche — ${c.label}`} onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}><${Button} kind="primary" busy=${busy} onClick=${save}>Enregistrer</${Button}>`}>
    <div class="grid c3">
      <${Field} label="Statut juridique"><${Select} value=${v.statut} onChange=${set('statut')} placeholder="—" options=${cfg.statuts} /></${Field}>
      <${Field} label="Secteur d'activité"><${Select} value=${v.sector} onChange=${set('sector')} options=${cfg.sectors.map((s) => ({ value: s.id, label: s.label }))} /></${Field}>
      <${Field} label="Situation"><${Select} value=${v.status} onChange=${set('status')} options=${Object.entries(COMPANY_STATUS).map(([value, x]) => ({ value, label: x[0] }))} /></${Field}>
    </div>
    ${v.status !== c.status && v.status !== 'active' ? html`<${Field} label="Motif (obligatoire)"><${Input} value=${v.reason} onInput=${set('reason')} placeholder="Motif de la suspension / fermeture" /></${Field}>` : null}
    <div class="grid c2">
      <${Field} label="Avocat désigné"><${Input} value=${v.lawyer} maxLength=${150} onInput=${set('lawyer')} /></${Field}>
      <${Field} label="Date d'enregistrement"><${Input} type="date" value=${v.registered_at} onInput=${set('registered_at')} /></${Field}>
      <${Field} label="Adresse"><${Input} value=${v.address} maxLength=${200} onInput=${set('address')} /></${Field}>
      <div class="grid c2">
        <${Field} label="Tél. entreprise"><${Input} value=${v.phone} onInput=${set('phone')} /></${Field}>
        <${Field} label="Tél. patron"><${Input} value=${v.boss_phone} onInput=${set('boss_phone')} /></${Field}>
      </div>
    </div>
    <${Field} label="Compte rendu public" hint="Visible de tous (annuaire, 2ᵉ écran). Aucune information d'enquête."><${Textarea} value=${v.public_note} maxLength=${1000} onInput=${set('public_note')} /></${Field}>
  </${Modal}>`;
}

function ProposalList({ rows, canDecide, onChange, showCompany }) {
  const cfg = useJusticeConfig();
  const [run, busy] = useAction();
  const labelOf = (k) => (cfg.fieldLabels || {})[k] || k;
  const sectorOf = (k, v) => (k === 'sector' ? ((cfg.sectors.find((s) => s.id === v) || {}).label || v) : v);
  const decide = async (p, accept) => {
    const decision = accept ? await confirmDialog('Accepter la correction ?', `La fiche ${p.job_label} sera mise à jour.`, { okLabel: 'Accepter', input: { label: 'Commentaire (facultatif)' } })
      : await confirmDialog('Refuser la correction', '', { danger: true, okLabel: 'Refuser', input: { label: 'Motif du refus', required: true } });
    if (decision === null || decision === false) return;
    const r = await run(() => rpc('registry.proposals.decide', { id: p.id, accept, decision: decision || '' }), accept ? 'Correction appliquée.' : 'Correction refusée.');
    if (r) onChange && onChange();
  };
  if (!rows.length) return html`<${Empty} text="Aucune proposition de correction." />`;
  return html`<div class="list">${rows.map((p) => html`<div class="item" style="cursor:default" key=${p.id}>
    <div class="row between"><div><b>${showCompany ? p.job_label + ' — ' : ''}${p.proposer_name}</b> <span class="faint" style="font-size:12px">${fmtAgo(p.created_at)}</span></div><${StatusBadge} status=${p.status} map=${PROPOSAL_STATUS} /></div>
    <table class="table" style="margin:6px 0"><tbody>${Object.entries(p.changes || {}).map(([k, v]) => html`<tr><td class="muted" style="width:34%">${labelOf(k)}</td>
      <td><s class="faint">${sectorOf(k, (p.previous || {})[k]) || '—'}</s> → <b>${sectorOf(k, v) || '—'}</b></td></tr>`)}</tbody></table>
    ${p.message ? html`<div class="muted" style="font-size:12.5px;white-space:pre-wrap">« ${p.message} »</div>` : null}
    ${p.decision ? html`<div class="faint" style="font-size:12px">Décision de ${p.decided_name || '—'} : ${p.decision}</div>` : null}
    ${canDecide && p.status === 'pending' ? html`<div class="row end" style="margin-top:6px"><${Button} size="sm" kind="danger" busy=${busy} onClick=${() => decide(p, false)}>Refuser</${Button}><${Button} size="sm" kind="primary" icon="check" busy=${busy} onClick=${() => decide(p, true)}>Accepter</${Button}></div>` : null}
  </div>`)}</div>`;
}

function ProposalsPane({ session, onChange }) {
  const [status, setStatus] = useState('pending');
  const st = useRpc('registry.proposals', { status }, [status]);
  return html`<${Card} flush title="Corrections proposées par les patrons" actions=${html`<${Select} value=${status} onChange=${(e) => setStatus(e.currentTarget.value)} options=${[{ value: 'pending', label: 'À traiter' }, { value: 'all', label: 'Toutes' }]} />`}>
    <${Async} state=${st}>${(rows) => html`<${ProposalList} rows=${rows} showCompany canDecide=${can(session.role, 'mcca.tax')} onChange=${() => { st.reload(); onChange && onChange(); }} />`}</${Async}>
  </${Card}>`;
}

// ---- Particuliers -----------------------------------------------------------------------------------
function PeoplePane({ initial, session, open }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(initial || null);
  const st = useRpc(q.trim().length >= 2 ? 'registry.people' : null, { q: q.trim() }, [q]);
  return html`<${Split}
    left=${html`<${Card} flush>
      <div style="padding:10px"><${SearchInput} value=${q} onInput=${setQ} placeholder="Nom, prénom, identifiant (2 lettres min.)" /></div>
      ${q.trim().length < 2 ? html`<${Empty} icon="user" text="Recherchez une personne." />` : html`<${Async} state=${st}>${(rows) => (rows.length ? html`<div class="list" style="max-height:520px;overflow:auto">${rows.map((p) => html`<${ListItem} key=${p.identifier} on=${p.identifier === sel} onClick=${() => setSel(p.identifier)} title=${p.name} sub=${`${p.jobLabel || '—'}${p.dob ? ' · né(e) le ' + p.dob : ''}`} />`)}</div>` : html`<${Empty} text="Aucun résultat." />`)}</${Async}>`}
    </${Card}>`}
    right=${sel ? html`<${PersonDetail} key=${sel} identifier=${sel} session=${session} open=${open} />` : html`<${Card}><${Empty} icon="user" text="Sélectionnez une personne." /></${Card}>`} />`;
}

function PersonDetail({ identifier, session, open }) {
  const st = useRpc('registry.person', { identifier }, [identifier]);
  const [ask, setAsk] = useState(false);
  if (st.loading && !st.data) return html`<${Card}><${Loading} /></${Card}>`;
  if (st.error) return html`<${ErrorBox} error=${st.error} onRetry=${st.reload} />`;
  const d = st.data;
  const id = d.identity;
  return html`<div class="col">
    <${Card} title=${d.name} actions=${html`${d.warrant ? html`<${RightsBadges} tx=${d.warrant.transactions} fr=${d.warrant.freeze} />` : html`<${Badge}>Sans mandat</${Badge}>`}
      <${Button} size="sm" icon="gavel" onClick=${() => setAsk(true)}>Demander un mandat</${Button}>`}>
      ${id ? html`<${KV} items=${[['Nom', `${id.firstname} ${id.lastname}`], ['Date de naissance', id.dob || '—'], ['Sexe', id.sex === 'm' ? 'Homme' : id.sex === 'f' ? 'Femme' : (id.sex || '—')],
        ['Téléphone', id.phone || '—'], ['Emploi', `${id.jobLabel || '—'}${id.grade ? ' — ' + id.grade : ''}`], ['Identifiant', html`<code class="mono" style="font-size:11.5px">${d.identifier}</code>`]]} />`
        : html`<${Locked} title="Identité" />`}
    </${Card}>
    <div class="grid c2">
      <${Card} title="Solde bancaire">${d.bank !== undefined ? html`<div style="font-size:22px;font-weight:700">${fmtMoney(d.bank)}</div>` : d.locks.balance ? html`<${Locked} title="Solde" />` : html`<div class="faint">Non communiqué.</div>`}</${Card}>
      <${Card} title="Séquestre">${d.seizure ? html`<div class="row between"><${StatusBadge} status=${d.seizure.status} map=${SEIZURE_STATUS} /><b>${fmtMoney(d.seizure.total)}</b></div>` : html`<div class="faint">Aucun séquestre en cours.</div>`}</${Card}>
    </div>
    <${Card} title="Mouvements bancaires (30 jours)" flush>${d.transactions ? html`<${TxTable} rows=${d.transactions} />` : html`<div style="padding:12px">${d.locks.transactions ? html`<${Locked} title="Mouvements bancaires" text="Mandat « transactions » requis." />` : html`<${Empty} text="Non disponible." />`}</div>`}</${Card}>
    <${Card} title="Mandats" flush><${WarrantsTable} rows=${d.warrants} onRow=${(w) => open && open('justice.warrants', { id: w.id })} /></${Card}>
    <div class="faint" style="font-size:12px">Véhicules : jamais communiqués par Orion (enquête de terrain).</div>
    ${ask ? html`<${WarrantForm} mode="request" target=${{ type: 'person', id: d.identifier, label: d.name }} onClose=${() => setAsk(false)} onDone=${st.reload} />` : null}
  </div>`;
}

// =================================================================================================
// Business Lookup (tablette M.C.C.A) : lecture seule
// =================================================================================================
export function LookupApp() {
  const [q, setQ] = useState('');
  const [job, setJob] = useState(null);
  const st = useRpc('registry.companies', { q }, [q]);
  const det = useRpc(job ? 'registry.lookup' : null, { job }, [job]);
  if (job) {
    return html`<${Page} title="Business Lookup" actions=${html`<${Button} icon="back" onClick=${() => setJob(null)}>Retour</${Button}>`}>
      <${Async} state=${det}>${(c) => html`<div class="col">
        <${Card} title=${c.label} actions=${html`<${StatusBadge} status=${c.status} map=${COMPANY_STATUS} />`}>
          <${KV} items=${[['Statut juridique', c.statut || '—'], ['Secteur', c.sectorLabel], ['Adresse', c.address || '—'], ['Avocat', c.lawyer || '—'],
            ['Téléphone', c.phone || '—'], ['Tél. patron', c.boss_phone || '—'], ['Employés', c.employees ?? '—'], ['Enregistrée le', fmtDate(c.registered_at)]]} />
        </${Card}>
        <div class="grid c2">
          <${Card} title="Direction">${c.bosses.length ? html`<div class="list">${c.bosses.map((b) => html`<div class="item" style="cursor:default"><b>${b.name}</b> <span class="faint">· ${b.grade}</span><div class="faint" style="font-size:12px">${b.phone || '—'}</div></div>`)}</div>` : html`<div class="faint">Aucun dirigeant en poste.</div>`}</${Card}>
          <${Card} title="Situation judiciaire">
            <div class="col" style="gap:6px">
              ${c.warrant ? html`<div class="row between"><span>Mandat actif</span><${RightsBadges} tx=${c.warrant.transactions} fr=${c.warrant.freeze} /></div><div class="faint" style="font-size:12px">${fmtRemaining(c.warrant.expires_at - Date.now())}</div>` : html`<div class="faint">Aucun mandat actif.</div>`}
              ${c.seized ? html`<${Badge} tone="gold">Avoirs sous séquestre</${Badge}>` : null}
            </div>
          </${Card}>
        </div>
        ${c.public_note ? html`<${Card} title="Compte rendu public"><div style="white-space:pre-wrap">${c.public_note}</div></${Card}>` : null}
        <div class="faint" style="font-size:12px">Fiche complète (finances, employés, mandats) : poste Orion OS ou site M.C.C.A.</div>
      </div>`}</${Async}>
    </${Page}>`;
  }
  return html`<${Page} title="Business Lookup" sub="Recherche d'entreprise — lecture seule.">
    <${SearchInput} value=${q} onInput=${setQ} placeholder="Nom de l'entreprise, téléphone…" />
    <${Card} flush><${Async} state=${st}>${(rows) => (rows.length ? html`<div class="list">${rows.map((c) => html`<${ListItem} key=${c.job} onClick=${() => setJob(c.job)} title=${c.label} sub=${`${c.statut || '—'} · ${c.sectorLabel}${c.phone ? ' · ' + c.phone : ''}`}
      right=${html`<span class="row" style="gap:4px">${c.warrant ? html`<${Badge} tone="info">Mandat</${Badge}>` : null}<${StatusBadge} status=${c.status} map=${COMPANY_STATUS} /></span>`} />`)}</div>` : html`<${Empty} text="Aucune entreprise." />`)}</${Async}></${Card}>
  </${Page}>`;
}

// =================================================================================================
// Espace entreprise : ma fiche au registre (patron)
// =================================================================================================
export function BusinessRegistryApp({ session }) {
  const st = useRpc('business.registry.mine', {}, []);
  const [propose, setPropose] = useState(false);
  const [book, setBook] = useState(false);
  const [run, busy] = useAction();
  return html`<${Page} title="Ma fiche au registre" sub="Informations officielles de votre entreprise auprès du M.C.C.A.">
    <${Async} state=${st}>${(d) => {
      const c = d.company;
      if (!c) return html`<${Card}><${Empty} icon="building" text="La fiche de votre entreprise est en cours de création au registre." /></${Card}>`;
      return html`<div class="col">
        <${Card} title=${c.label} actions=${html`<${StatusBadge} status=${c.status} map=${COMPANY_STATUS} />${c.status !== 'closed' ? html`<${Button} size="sm" kind="primary" icon="pen" disabled=${!!d.pending} onClick=${() => setPropose(true)}>Proposer une correction</${Button}>` : null}`}>
          <${KV} items=${[['Statut juridique', c.statut || '—'], ["Secteur d'activité", c.sectorLabel], ["Date d'enregistrement", fmtDate(c.registered_at)], ['Avocat désigné', c.lawyer || '—'],
            ['Adresse', c.address || '—'], ["Téléphone de l'entreprise", c.phone || '—'], ['Téléphone du patron', c.boss_phone || '—']]} />
          ${c.public_note ? html`<div class="alert" style="margin-top:10px;white-space:pre-wrap"><b>Compte rendu public</b><br />${c.public_note}</div>` : null}
        </${Card}>
        ${d.pending ? html`<div class="alert warn row between"><span>Une correction est en attente de validation par le M.C.C.A (${fmtAgo(d.pending.created_at)}).</span>
          <${Button} size="sm" busy=${busy} onClick=${async () => { if (await run(() => rpc('business.registry.cancel', { id: d.pending.id }), 'Proposition retirée.')) st.reload(); }}>Retirer</${Button}></div>` : null}
        <${Card} title="Livre de comptes" actions=${html`<${Button} size="sm" icon="link" onClick=${() => setBook(true)}>${c.book_url ? 'Modifier' : 'Renseigner'}</${Button}>`}>
          <${KV} items=${[['Lien', c.book_url ? html`<${ExtLink} href=${c.book_url}>Ouvrir</${ExtLink}>` : 'Non renseigné'], ['Identifiant', c.book_login || '—'], ['Mot de passe', c.hasBookPassword ? 'Enregistré' : '—']]} />
        </${Card}>
        <${Card} title="Historique des corrections" flush><${ProposalList} rows=${d.proposals} /></${Card}>
        ${propose ? html`<${ProposeModal} company=${c} onClose=${() => setPropose(false)} onDone=${st.reload} />` : null}
        ${book ? html`<${BookModal} company=${c} onClose=${() => setBook(false)} onDone=${st.reload} />` : null}
      </div>`;
    }}</${Async}>
  </${Page}>`;
}

function ProposeModal({ company: c, onClose, onDone }) {
  const cfg = useJusticeConfig();
  const [v, setV] = useState({ statut: c.statut || '', sector: c.sector || '', lawyer: c.lawyer || '', address: c.address || '', phone: c.phone || '', boss_phone: c.boss_phone || '', public_note: c.public_note || '' });
  const [message, setMessage] = useState('');
  const [run, busy] = useAction();
  const set = (k) => (e) => setV({ ...v, [k]: e.currentTarget.value });
  const changes = Object.fromEntries(Object.entries(v).filter(([k, x]) => String(x) !== String(c[k] ?? '')));
  const send = async () => {
    const r = await run(() => rpc('business.registry.propose', { changes, message }), 'Proposition envoyée au M.C.C.A.');
    if (r) { onDone(); onClose(); }
  };
  return html`<${Modal} wide title="Proposer une correction" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind="primary" icon="send" busy=${busy} disabled=${!Object.keys(changes).length} onClick=${send}>Envoyer (${Object.keys(changes).length} champ${Object.keys(changes).length > 1 ? 's' : ''})</${Button}>`}>
    <div class="alert info">Modifiez les champs à corriger. Un agent du M.C.C.A validera votre proposition.</div>
    <div class="grid c2">
      <${Field} label="Statut juridique"><${Select} value=${v.statut} onChange=${set('statut')} placeholder="—" options=${cfg.statuts} /></${Field}>
      <${Field} label="Secteur d'activité"><${Select} value=${v.sector} onChange=${set('sector')} options=${cfg.sectors.map((s) => ({ value: s.id, label: s.label }))} /></${Field}>
      <${Field} label="Avocat désigné"><${Input} value=${v.lawyer} maxLength=${150} onInput=${set('lawyer')} /></${Field}>
      <${Field} label="Adresse"><${Input} value=${v.address} maxLength=${200} onInput=${set('address')} /></${Field}>
      <${Field} label="Téléphone de l'entreprise"><${Input} value=${v.phone} onInput=${set('phone')} /></${Field}>
      <${Field} label="Téléphone du patron"><${Input} value=${v.boss_phone} onInput=${set('boss_phone')} /></${Field}>
    </div>
    <${Field} label="Compte rendu public"><${Textarea} value=${v.public_note} maxLength=${1000} onInput=${set('public_note')} /></${Field}>
    <${Field} label="Message au M.C.C.A (facultatif)"><${Textarea} value=${message} maxLength=${1000} onInput=${(e) => setMessage(e.currentTarget.value)} placeholder="Justification, pièces disponibles…" /></${Field}>
  </${Modal}>`;
}

function BookModal({ company: c, onClose, onDone }) {
  const [url, setUrl] = useState(c.book_url || '');
  const [login, setLogin] = useState(c.book_login || '');
  const [password, setPassword] = useState('');
  const [run, busy] = useAction();
  const save = async () => { const r = await run(() => rpc('business.registry.setBook', { url, login, password }), 'Livre de comptes enregistré.'); if (r) { onDone(); onClose(); } };
  return html`<${Modal} title="Livre de comptes" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}><${Button} kind="primary" busy=${busy} onClick=${save}>Enregistrer</${Button}>`}>
    <${Field} label="Lien Google Sheets" hint="https://docs.google.com/spreadsheets/… — laisser vide pour retirer."><${Input} value=${url} onInput=${(e) => setUrl(e.currentTarget.value)} /></${Field}>
    <${Field} label="Identifiant (facultatif)"><${Input} value=${login} maxLength=${100} onInput=${(e) => setLogin(e.currentTarget.value)} /></${Field}>
    <${Field} label="Mot de passe (facultatif)" hint=${c.hasBookPassword ? 'Laisser vide pour conserver le mot de passe actuel.' : ''}><${Input} type="password" value=${password} maxLength=${200} onInput=${(e) => setPassword(e.currentTarget.value)} /></${Field}>
  </${Modal}>`;
}

export { Check };
