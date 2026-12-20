// Statistiques M.C.C.A, tableau de bord entreprise (patron), tableau de bord du gouverneur,
// autorisations d'accès bancaire (juges / agents).
import {
  html, useState, Page, Card, Tabs, Table, Button, Select, Field, Textarea, Input, Modal, Stat, Async, Empty, Badge, KV, SearchInput,
  useRpc, useAction, rpc, fmtMoney, fmtDate, fmtDateTime, fmtNum, fmtPct, LineChart, BarChart, Donut, Gauge, useSession, confirmDialog, StatusBadge,
} from '../../ui/kit.js';
import { GradeBadge, wk, fmtDelta, downloadCsv, WindowSelect } from './shared.js';
import { RequestModal } from './analyzer.js';

const pct = (x) => `${fmtNum(x * 100, 1)} %`;
const nan = (v) => (v === null || v === undefined ? NaN : v);

// ---------------------------------------------------------------------------------------------
// Statistiques (mcca.stats)
// ---------------------------------------------------------------------------------------------
function GlobalStats({ n, onCompany }) {
  const st = useRpc('analyzer.stats.global', { weeks: n }, [n]);
  return html`<${Async} state=${st}>${(g) => html`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${Stat} label="Recettes fiscales encaissées" value=${fmtMoney(g.totals.collected)} hint=${`${n} semaines`} />
      <${Stat} label="CA total déclaré" value=${fmtMoney(g.totals.revenue)} hint=${`${g.totals.companies} entreprises`} />
      <${Stat} label="Bénéfice total" value=${fmtMoney(g.totals.before)} hint=${`marge ${fmtPct(g.totals.margin)}`} />
      <${Stat} label="Déclarations à l'heure" value=${fmtPct(g.totals.onTimeRate)} hint=${`${g.totals.declarations} déclarations`} />
      <${Stat} label="Impayés (échus)" value=${fmtMoney(g.unpaid.total)} tone=${g.unpaid.total ? 'bad' : ''} />
      <${Stat} label="Subventions versées" value=${fmtMoney(g.subsidies.paid)} hint=${`${g.subsidies.active} actives · ${fmtMoney(g.subsidies.weekly)} / sem.`} />
      <${Stat} label="Trésorerie de l'État" value=${fmtMoney(g.treasury.balance)} hint=${g.treasury.job} />
      <${Stat} label="Conformité moyenne" value=${g.complianceAverage ?? '—'} hint=${g.grades.map((x) => `${x.grade} : ${x.count}`).join(' · ')} />
    </div>
    <div class="grid c2">
      <${Card} title="Recettes fiscales par semaine (encaissées)"><${LineChart} labels=${g.weeks.map((w) => wk(w.week))} format=${fmtMoney} series=${[{ label: 'Impôts encaissés', values: g.weeks.map((w) => w.collected) }]} height=${200} /></${Card}>
      <${Card} title="CA et bénéfice déclarés"><${LineChart} labels=${g.weeks.map((w) => wk(w.week))} format=${fmtMoney} series=${[{ label: 'CA', values: g.weeks.map((w) => w.revenue) }, { label: 'Bénéfice', values: g.weeks.map((w) => w.before) }]} height=${200} /></${Card}>
      <${Card} title="Taux de déclaration à l'heure"><${LineChart} labels=${g.weeks.map((w) => wk(w.week))} format=${pct} series=${[{ label: "À l'heure", values: g.weeks.map((w) => nan(w.onTimeRate)) }]} height=${180} /></${Card}>
      <${Card} title="Solde de la trésorerie"><${LineChart} labels=${g.treasury.history.map((w) => wk(w.week))} format=${fmtMoney} zero=${false} series=${[{ label: 'Solde', values: g.treasury.history.map((w) => nan(w.balance)) }]} height=${180} /></${Card}>
      <${Card} title="Répartition du CA par secteur"><${Donut} items=${g.bySector.slice(0, 6).map((s) => ({ label: s.key, value: s.revenue }))} format=${fmtMoney} /></${Card}>
      <${Card} title="Répartition du CA par statut"><${Donut} items=${g.byStatut.slice(0, 6).map((s) => ({ label: s.key, value: s.revenue }))} format=${fmtMoney} /></${Card}>
      <${Card} title="Subventions versées vs impôts encaissés"><${BarChart} format=${fmtMoney} items=${[{ label: 'Impôts encaissés (période)', value: g.subsidies.taxesCollected }, { label: 'Subventions versées (cumul)', value: g.subsidies.paid }]} /></${Card}>
      <${Card} title="Principaux impayés"><${BarChart} format=${fmtMoney} items=${g.unpaid.debtors.map((d) => ({ label: d.label, value: d.amount, color: 'var(--bad)' }))} /></${Card}>
    </div>
    <div class="grid c2">
      ${[['Classement CA', g.rankings.revenue, (r) => fmtMoney(r.revenue)], ['Classement marge', g.rankings.margin, (r) => fmtPct(r.margin)], ['Classement impôt', g.rankings.tax, (r) => fmtMoney(r.tax)]].map(([title, rows, val]) => html`
        <${Card} title=${title} flush><${Table} rows=${rows} rowKey="job" onRow=${(r) => onCompany(r.job)} columns=${[{ key: 'label', label: 'Entreprise' }, { key: 'v', label: 'Valeur', num: true, render: val }]} /></${Card}>`)}
      <${Card} title="Conformité — entreprises prioritaires" flush><${Table} rows=${g.rankings.compliance} rowKey="job" onRow=${(r) => onCompany(r.job)} columns=${[{ key: 'label', label: 'Entreprise' }, { key: 'score', label: 'Indice', num: true }, { key: 'grade', label: 'Note', render: (r) => html`<${GradeBadge} grade=${r.grade} />` }]} /></${Card}>
    </div>
    <${Card} title="Détail par secteur" flush><${Table} rows=${g.bySector} rowKey="key" columns=${[
      { key: 'key', label: 'Secteur' }, { key: 'companies', label: 'Entreprises', num: true }, { key: 'revenue', label: 'CA', num: true, render: (r) => fmtMoney(r.revenue) },
      { key: 'before', label: 'Bénéfice', num: true, render: (r) => fmtMoney(r.before) }, { key: 'margin', label: 'Marge', num: true, render: (r) => fmtPct(r.margin) }, { key: 'tax', label: 'Impôt', num: true, render: (r) => fmtMoney(r.tax) },
    ]} /></${Card}>
  </div>`}</${Async}>`;
}

function CompanyStats({ job, setJob, n }) {
  const list = useRpc('analyzer.companies', {}, []);
  const st = useRpc(job ? 'analyzer.stats.company' : null, { job, weeks: n }, [job, n]);
  return html`<div class="col" style="gap:12px">
    <${Select} value=${job || ''} placeholder="Choisir une entreprise…" style="min-width:260px;width:auto" options=${(list.data || []).map((c) => ({ value: c.job, label: c.label }))} onChange=${(e) => setJob(e.currentTarget.value)} />
    ${!job ? html`<${Empty} text="Sélectionnez une entreprise." icon="chart" />` : html`<${Async} state=${st}>${(s) => html`<${CompanyFigures} s=${s} full />`}</${Async}>`}
  </div>`;
}

/** Chiffres d'une entreprise (partagé par les statistiques M.C.C.A et le tableau de bord du patron). */
function CompanyFigures({ s, full = false }) {
  const labels = s.weeks.map((w) => wk(w.week));
  const v = (k) => s.weeks.map((w) => nan(w[k]));
  const t = s.totals, ev = s.evolution || {};
  return html`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${Stat} label="Chiffre d'affaires" value=${fmtMoney(t.revenue)} delta=${ev.revenue !== undefined && ev.revenue !== null ? { text: `${fmtDelta(ev.revenue)} sur 1 sem.`, tone: ev.revenue >= 0 ? 'ok' : 'bad' } : null} />
      <${Stat} label="Bénéfice avant don" value=${fmtMoney(t.before)} hint=${`marge ${fmtPct(t.margin)}`} />
      <${Stat} label="Impôt" value=${fmtMoney(t.tax)} hint=${`taux effectif ${fmtPct(t.effectiveRate)}`} />
      <${Stat} label="Charges / CA" value=${fmtPct(t.chargesRatio)} hint=${`non déductibles ${fmtMoney(t.nondeductible)}`} />
    </div>
    <${Card} title="Évolution hebdomadaire"><${LineChart} labels=${labels} format=${fmtMoney} series=${[{ label: 'CA', values: v('revenue') }, { label: 'Charges', values: v('charges') }, { label: 'Bénéfice', values: v('before') }, { label: 'Impôt', values: v('tax') }]} /></${Card}>
    <div class="grid c2">
      <${Card} title="Ratios"><${LineChart} labels=${labels} format=${pct} zero=${false} series=${[{ label: 'Marge', values: v('margin') }, { label: 'Charges / CA', values: v('chargesRatio') }, { label: 'Taux effectif', values: v('effectiveRate') }]} height=${190} /></${Card}>
      <${Card} title="Synthèse"><${KV} items=${[
        ['Dons', fmtMoney(t.donation)], ['Bénéfice imposable', fmtMoney(t.taxable)], ['Majorations', fmtMoney(t.surcharge)],
        ['CA moyen / sem.', `${fmtMoney(s.averages.revenue)} (σ ${fmtMoney(s.averages.revenueSd)})`], ['Bénéfice moyen / sem.', `${fmtMoney(s.averages.before)} (σ ${fmtMoney(s.averages.beforeSd)})`],
        ['Employés', s.employees ?? '—'], ['CA / employé / sem.', fmtMoney(s.revenuePerEmployee)], ['Solde du compte société', fmtMoney(s.balance)],
        ['Déclarations à l\'heure', fmtPct(s.punctuality.declaredOnTime)], ['Paiements à l\'heure', fmtPct(s.punctuality.paidOnTime)],
        ['Semaines majorées', s.punctuality.surcharges], ['Déclarations', `${s.punctuality.declared} / ${s.punctuality.expected}`],
      ]} /></${Card}>
    </div>
    ${full && s.sectorCompare ? html`<${Card} title=${`Comparaison au secteur « ${s.sectorCompare.sector} » (${s.sectorCompare.companies} entreprises)`}>
      <${KV} items=${[
        ['Rang CA dans le secteur', `${s.sectorCompare.rankRevenue} / ${s.sectorCompare.companies}`], ['Rang marge dans le secteur', s.sectorCompare.rankMargin ? `${s.sectorCompare.rankMargin} / ${s.sectorCompare.companies}` : '—'],
        ['Rang CA global', `${s.rankRevenueGlobal} / ${s.companiesGlobal}`],
        ['Marge : médiane (Q1 – Q3)', `${fmtPct(s.sectorCompare.marginMedian)} (${fmtPct(s.sectorCompare.marginQ1)} – ${fmtPct(s.sectorCompare.marginQ3)})`],
        ['CA : médiane (Q1 – Q3)', `${fmtMoney(s.sectorCompare.revenueMedian)} (${fmtMoney(s.sectorCompare.revenueQ1)} – ${fmtMoney(s.sectorCompare.revenueQ3)})`],
      ]} />
    </${Card}>` : null}
    ${s.compliance ? html`<${ComplianceCard} c=${s.compliance} />` : null}
    <${Card} title="Détail par semaine" flush><${Table} rows=${s.weeks} rowKey="week" maxHeight=${320} columns=${[
      { key: 'week', label: 'Semaine', render: (r) => `du ${fmtDate(r.week)}` },
      { key: 'revenue', label: 'CA', num: true, render: (r) => (r.declared ? (r.missing ? html`<${Badge} tone="bad">Non déclarée</${Badge}>` : fmtMoney(r.revenue)) : '—') },
      { key: 'charges', label: 'Charges', num: true, render: (r) => fmtMoney(r.charges) }, { key: 'before', label: 'Bénéfice', num: true, render: (r) => fmtMoney(r.before) },
      { key: 'margin', label: 'Marge', num: true, render: (r) => fmtPct(r.margin) }, { key: 'tax', label: 'Impôt', num: true, render: (r) => fmtMoney(r.tax) },
      { key: 'p', label: 'Ponctualité', render: (r) => (r.declared ? html`<span class="row" style="gap:4px"><${Badge} tone=${r.declaredOnTime ? 'ok' : 'warn'}>${r.declaredOnTime ? 'Déclarée à temps' : 'En retard'}</${Badge}>${r.status === 'paid' ? html`<${Badge} tone=${r.paidOnTime ? 'ok' : 'warn'}>${r.paidOnTime ? 'Payée' : 'Payée en retard'}</${Badge}>` : html`<${Badge}>Non payée</${Badge}>`}</span>` : '—') },
    ]} /></${Card}>
  </div>`;
}

function ComplianceCard({ c }) {
  return html`<${Card} title="Indice de conformité">
    <div class="row wrap" style="gap:18px;align-items:flex-start">
      <div class="col" style="align-items:center;gap:4px"><${Gauge} value=${c.score} /><${GradeBadge} grade=${c.grade} label=${c.label} /></div>
      <div class="col grow" style="gap:4px;font-size:12.5px;min-width:220px">
        ${c.why && c.why.length ? c.why.map((w) => html`<div><span class="num bad">${w.pts}</span> ${w.text}</div>`) : html`<span class="ok">Aucun manquement relevé.</span>`}
      </div>
    </div>
  </${Card}>`;
}

function ComplianceList({ onCompany }) {
  const st = useRpc('analyzer.compliance.list', {}, []);
  return html`<${Card} flush><${Async} state=${st}>${(rows) => html`<${Table} rows=${rows} rowKey="job" maxHeight=${520} onRow=${(r) => onCompany(r.job)} columns=${[
    { key: 'label', label: 'Entreprise' }, { key: 'score', label: 'Indice', num: true }, { key: 'grade', label: 'Note', render: (r) => html`<${GradeBadge} grade=${r.grade} label=${r.gradeLabel} />` },
    { key: 'issues', label: 'Manquements', num: true }, { key: 'openNotices', label: 'Mises en demeure', num: true }, { key: 'unpaidFines', label: 'Amendes impayées', num: true, render: (r) => fmtMoney(r.unpaidFines) },
    { key: 'book', label: 'Comptabilité', render: (r) => (r.book ? html`<${Badge} tone="ok">Transmise</${Badge}>` : html`<${Badge} tone="warn">Absente</${Badge}>`) },
  ]} />`}</${Async}></${Card}>`;
}

export function StatsApp({ params = {} }) {
  const [tab, setTab] = useState(params.job ? 'company' : 'global');
  const [job, setJob] = useState(params.job || '');
  const [n, setN] = useState(12);
  const [run, busy] = useAction();
  const openCompany = (j) => { setJob(j); setTab('company'); };
  const exportCsv = async () => {
    const r = await run(() => rpc('analyzer.stats.csv', tab === 'company' && job ? { scope: 'company', job, weeks: n } : { scope: 'global', weeks: n }));
    if (r) downloadCsv(r);
  };
  return html`<${Page} title="Statistiques" sub="Chiffres déclarés, fiscalité, ponctualité et conformité des entreprises."
    actions=${html`<${WindowSelect} value=${n} onChange=${setN} /><${Button} icon="download" busy=${busy} onClick=${exportCsv}>Export CSV</${Button}>`}>
    <${Tabs} tabs=${[{ id: 'global', label: 'Vue globale' }, { id: 'company', label: 'Par entreprise' }, { id: 'compliance', label: 'Conformité' }]} value=${tab} onChange=${setTab} />
    <div style="height:12px"></div>
    ${tab === 'global' ? html`<${GlobalStats} n=${n} onCompany=${openCompany} />` : null}
    ${tab === 'company' ? html`<${CompanyStats} job=${job} setJob=${setJob} n=${n} />` : null}
    ${tab === 'compliance' ? html`<${ComplianceList} onCompany=${openCompany} />` : null}
  </${Page}>`;
}

// ---------------------------------------------------------------------------------------------
// Tableau de bord entreprise (patron) : ses chiffres + indice de conformité
// ---------------------------------------------------------------------------------------------
export function BusinessDashboardApp() {
  const st = useRpc('analyzer.business.dashboard', {}, []);
  return html`<${Async} state=${st}>${(d) => html`<${Page} title=${`Tableau de bord — ${d.label}`} sub="Vos chiffres déclarés sur les 12 dernières semaines et votre indice de conformité.">
    <${CompanyFigures} s=${d} />
  </${Page}>`}</${Async}>`;
}

// ---------------------------------------------------------------------------------------------
// Tableau de bord du gouverneur (résumé sur tablette)
// ---------------------------------------------------------------------------------------------
export function GovDashboardApp({ open }) {
  const st = useRpc('analyzer.gov.dashboard', {}, []);
  return html`<${Async} state=${st}>${(g) => html`<${Page} title="Tableau de bord du Gouvernement" sub="Finances publiques et santé des entreprises (12 semaines).">
    <div class="col" style="gap:12px">
      <div class="grid c4">
        <${Stat} label="Trésorerie de l'État" value=${fmtMoney(g.treasury.balance)} />
        <${Stat} label="Recettes fiscales" value=${fmtMoney(g.totals.collected)} hint="encaissées sur la période" />
        <${Stat} label="Impayés" value=${fmtMoney(g.unpaid.total)} tone=${g.unpaid.total ? 'bad' : ''} />
        <${Stat} label="Subventions versées" value=${fmtMoney(g.subsidies.paid)} hint=${`${fmtMoney(g.subsidies.weekly)} / semaine en cours`} />
        <${Stat} label="CA des entreprises" value=${fmtMoney(g.totals.revenue)} hint=${`${g.totals.companies} entreprises`} />
        <${Stat} label="Déclarations à l'heure" value=${fmtPct(g.totals.onTimeRate)} />
        <${Stat} label="Conformité moyenne" value=${g.complianceAverage ?? '—'} hint=${g.grades.map((x) => `${x.grade} : ${x.count}`).join(' · ')} />
        <${Stat} label="Marge moyenne" value=${fmtPct(g.totals.margin)} />
      </div>
      <${Card} title="Recettes fiscales encaissées par semaine"><${LineChart} labels=${g.weeks.map((w) => wk(w.week))} format=${fmtMoney} series=${[{ label: 'Impôts encaissés', values: g.weeks.map((w) => w.collected) }]} height=${190} /></${Card}>
      ${g.summary ? html`<div class="faint">Version résumée : détail complet sur le poste Orion OS ou le site.</div>` : html`<div class="grid c2">
        <${Card} title="Solde de la trésorerie"><${LineChart} labels=${g.treasury.history.map((w) => wk(w.week))} format=${fmtMoney} zero=${false} series=${[{ label: 'Solde', values: g.treasury.history.map((w) => nan(w.balance)) }]} height=${180} /></${Card}>
        <${Card} title="CA par secteur"><${Donut} items=${g.bySector.slice(0, 6).map((s) => ({ label: s.key, value: s.revenue }))} format=${fmtMoney} /></${Card}>
        <${Card} title="Principaux contributeurs (impôt)"><${BarChart} format=${fmtMoney} items=${g.rankings.tax.slice(0, 8).map((r) => ({ label: r.label, value: r.tax }))} /></${Card}>
        <${Card} title="Principaux impayés"><${BarChart} format=${fmtMoney} items=${g.unpaid.debtors.slice(0, 8).map((d) => ({ label: d.label, value: d.amount, color: 'var(--bad)' }))} /></${Card}>
      </div>`}
    </div>
  </${Page}>`}</${Async}>`;
}

// ---------------------------------------------------------------------------------------------
// Autorisations d'accès bancaire (justice.bankgrants)
// ---------------------------------------------------------------------------------------------
const GRANT_STATE = { active: ['Active', 'ok'], expired: ['Expirée', ''], revoked: ['Révoquée', 'bad'] };
const REQ_STATE = { pending: ['En attente', 'warn'], granted: ['Accordée', 'ok'], refused: ['Refusée', 'bad'], cancelled: ['Annulée', ''] };

function IssueModal({ request, defaults, onClose, onDone }) {
  const invs = useRpc(request ? null : 'analyzer.grants.investigations', {}, []);
  const [f, setF] = useState({ investigationId: '', targetType: 'business', targetId: '', hours: String(request ? request.hours : defaults.defaultHours), reason: request ? request.reason : '', note: '' });
  const [q, setQ] = useState('');
  const targets = useRpc(request ? null : 'analyzer.grants.targets', { type: f.targetType, q }, [f.targetType, q]);
  const [run, busy] = useAction();
  const set = (k) => (e) => setF({ ...f, [k]: e.currentTarget.value });
  const save = async () => {
    const p = request ? { requestId: request.id, hours: Number(f.hours), reason: f.reason, note: f.note } : { ...f, hours: Number(f.hours) };
    const r = await run(() => rpc('analyzer.grants.issue', p), 'Autorisation délivrée.');
    if (r) onDone();
  };
  return html`<${Modal} title=${request ? `Accorder la demande de ${request.requester_name}` : "Délivrer une autorisation d'accès bancaire"} onClose=${onClose}
    footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}><${Button} kind="primary" busy=${busy} disabled=${!f.reason.trim() || (!request && (!f.investigationId || !f.targetId))} onClick=${save}>Délivrer</${Button}>`}>
    ${request ? html`<${KV} items=${[['Dossier', request.investigation_number], ['Cible', request.target_label], ['Demandeur', request.requester_name]]} />` : html`
      <${Field} label="Dossier d'enquête (ouvert)"><${Select} value=${f.investigationId} placeholder="Choisir…" options=${(invs.data || []).map((i) => ({ value: i.id, label: `${i.number} — ${i.title}${i.target_label ? ` (${i.target_label})` : ''}` }))} onChange=${set('investigationId')} /></${Field}>
      <${Field} label="Type de cible"><${Select} value=${f.targetType} options=${[{ value: 'business', label: 'Entreprise' }, { value: 'person', label: 'Personne' }]} onChange=${(e) => setF({ ...f, targetType: e.currentTarget.value, targetId: '' })} /></${Field}>
      <${Field} label="Cible"><${SearchInput} value=${q} onInput=${setQ} placeholder="Rechercher…" /><${Select} value=${f.targetId} placeholder="Choisir…" options=${(targets.data || []).map((t) => ({ value: t.id, label: t.label }))} onChange=${set('targetId')} /></${Field}>`}
    <${Field} label=${`Durée (heures, ${defaults.maxHours} max.)`}><${Input} type="number" min="1" max=${defaults.maxHours} value=${f.hours} onInput=${set('hours')} /></${Field}>
    <${Field} label="Motif / fondement"><${Textarea} rows="3" value=${f.reason} onInput=${set('reason')} /></${Field}>
    ${request ? html`<${Field} label="Note au demandeur (facultatif)"><${Input} value=${f.note} onInput=${set('note')} /></${Field}>` : null}
  </${Modal}>`;
}

export function BankGrantsApp() {
  const session = useSession();
  const judge = !!session.role.judge;
  const st = useRpc('analyzer.grants.list', {}, []);
  const [tab, setTab] = useState('requests');
  const [modal, setModal] = useState(null);
  const [ask, setAsk] = useState(false);
  const [run] = useAction();
  const refuse = async (r) => {
    const note = await confirmDialog('Refuser la demande', `${r.target_label} — dossier ${r.investigation_number}`, { danger: true, okLabel: 'Refuser', input: { label: 'Motif du refus', required: true } });
    if (note && await run(() => rpc('analyzer.grants.refuse', { id: r.id, note }), 'Demande refusée.')) st.reload();
  };
  const revoke = async (g) => {
    const reason = await confirmDialog("Révoquer l'autorisation", `${g.number} — ${g.target_label}`, { danger: true, okLabel: 'Révoquer', input: { label: 'Motif (facultatif)' } });
    if (reason !== null && await run(() => rpc('analyzer.grants.revoke', { id: g.id, reason }), 'Autorisation révoquée.')) st.reload();
  };
  const cancel = async (r) => { if (await confirmDialog('Annuler la demande ?') && await run(() => rpc('analyzer.grants.cancel', { id: r.id }), 'Demande annulée.')) st.reload(); };
  return html`<${Page} title="Autorisations d'accès bancaire" sub=${judge ? "Délivrez ou révoquez l'accès aux mouvements bancaires d'une cible, pour un dossier d'enquête et une durée limitée." : 'Suivi de vos demandes adressées aux juges.'}
    actions=${judge ? html`<${Button} kind="primary" icon="gavel" onClick=${() => setModal({ request: null })}>Délivrer une autorisation</${Button}>`
      : session.device !== 'tablet' ? html`<${Button} kind="primary" icon="gavel" onClick=${() => setAsk(true)}>Nouvelle demande</${Button}>` : null}>
    ${ask ? html`<${RequestModal} onClose=${() => { setAsk(false); st.reload(); }} />` : null}
    <${Async} state=${st}>${(d) => html`
      <${Tabs} tabs=${[{ id: 'requests', label: 'Demandes', count: d.requests.filter((r) => r.status === 'pending').length }, { id: 'grants', label: 'Autorisations' }]} value=${tab} onChange=${setTab} />
      <div style="height:10px"></div>
      ${tab === 'requests' ? html`<${Card} flush><${Table} rows=${d.requests} maxHeight=${520} empty="Aucune demande." columns=${[
        { key: 'created_at', label: 'Date', render: (r) => fmtDateTime(r.created_at), width: '120px' },
        { key: 'target_label', label: 'Cible', render: (r) => html`<div><b>${r.target_label}</b></div><div class="faint" style="font-size:11.5px">${r.target_type === 'business' ? 'Entreprise' : 'Personne'} · dossier ${r.investigation_number}</div>` },
        { key: 'requester_name', label: 'Demandeur' }, { key: 'hours', label: 'Durée', num: true, render: (r) => `${r.hours} h` },
        { key: 'reason', label: 'Motif', render: (r) => html`<span style="font-size:12.5px">${r.reason}</span>${r.decision_note ? html`<div class="faint" style="font-size:11.5px">Décision : ${r.decision_note}</div>` : null}` },
        { key: 'status', label: 'Statut', render: (r) => html`<${StatusBadge} status=${r.status} map=${REQ_STATE} />` },
        { key: 'act', label: '', render: (r) => (r.status !== 'pending' ? null : judge ? html`<div class="row"><${Button} size="sm" kind="primary" onClick=${() => setModal({ request: r })}>Accorder</${Button}><${Button} size="sm" kind="danger" onClick=${() => refuse(r)}>Refuser</${Button}></div>`
          : r.requester_identifier === session.role.identifier ? html`<${Button} size="sm" onClick=${() => cancel(r)}>Annuler</${Button}>` : null) },
      ]} /></${Card}>` : html`<${Card} flush><${Table} rows=${d.grants} maxHeight=${520} empty="Aucune autorisation." columns=${[
        { key: 'number', label: 'N°', render: (g) => html`<code class="mono">${g.number}</code>` },
        { key: 'target_label', label: 'Cible', render: (g) => html`<div><b>${g.target_label}</b></div><div class="faint" style="font-size:11.5px">${g.target_type === 'business' ? 'Entreprise' : 'Personne'} · dossier ${g.investigation_number || '—'}</div>` },
        { key: 'judge_name', label: 'Juge' }, { key: 'expires_at', label: "Jusqu'au", render: (g) => fmtDateTime(g.expires_at) },
        { key: 'state', label: 'État', render: (g) => html`<${StatusBadge} status=${g.state} map=${GRANT_STATE} />` },
        { key: 'act', label: '', render: (g) => (judge && g.state === 'active' ? html`<${Button} size="sm" kind="danger" onClick=${() => revoke(g)}>Révoquer</${Button}>` : null) },
      ]} /></${Card}>`}
      ${modal ? html`<${IssueModal} request=${modal.request} defaults=${d} onClose=${() => setModal(null)} onDone=${() => { setModal(null); st.reload(); }} />` : null}
    `}</${Async}>
  </${Page}>`;
}
