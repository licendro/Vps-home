// Financial Analyzer (PC Orion OS / site M.C.C.A uniquement) : déclarations à vérifier, anomalies, fiche entreprise,
// mouvements bancaires sous autorisation d'un juge, graphe des liens.
import {
  html, useState, useEffect, useMemo, Page, Card, Tabs, Table, Button, Select, Field, Textarea, Input, Modal, Stat, Async, Empty, Badge, KV,
  SearchInput, useRpc, useAction, rpc, fmtMoney, fmtDate, fmtDateTime, fmtNum, LineChart, Gauge, toast, useSession, can,
} from '../../ui/kit.js';
import {
  LevelBadge, StatusBadge2, ScoreBadge, RULES, LEVELS, ANOMALY_STATUS, wk, pctOrDash, downloadCsv, WindowSelect,
} from './shared.js';
import { RelationGraph } from './graph.js';

// ---------------------------------------------------------------------------------------------
// Déclarations à vérifier
// ---------------------------------------------------------------------------------------------
function QueueTab({ onCompany }) {
  const [week, setWeek] = useState('');
  const [n, setN] = useState(4);
  const st = useRpc('analyzer.overview', week ? { week } : {}, [week]);
  const [run, busy] = useAction();
  const relaunch = async () => { const r = await run(() => rpc('analyzer.run', { weeks: n }), 'Analyse terminée.'); if (r) st.reload(); };
  return html`<${Async} state=${st}>${(d) => {
    const newCount = d.counts.filter((c) => c.status === 'new').reduce((s, c) => s + c.n, 0);
    const critical = d.counts.filter((c) => c.status === 'new' && c.level === 'critical').reduce((s, c) => s + c.n, 0);
    return html`<div class="col" style="gap:12px">
      <div class="row wrap between">
        <div class="row wrap">
          <${Field} label="Semaine déclarée"><${Select} value=${d.week} options=${(d.weeks.length ? d.weeks : [d.week]).map((w) => ({ value: w, label: `Semaine du ${fmtDate(w)}` }))} onChange=${(e) => setWeek(e.currentTarget.value)} /></${Field}>
        </div>
        <div class="row wrap">
          <${WindowSelect} value=${n} onChange=${setN} />
          <${Button} icon="refresh" busy=${busy} onClick=${relaunch}>Relancer l'analyse</${Button}>
        </div>
      </div>
      <div class="grid c4">
        <${Stat} label="Déclarations à vérifier" value=${d.toReview} tone=${d.toReview ? 'warn' : ''} hint=${`score ≥ ${d.review}`} />
        <${Stat} label="Score moyen" value=${d.average ?? '—'} hint=${`${d.queue.length} entreprises analysées`} />
        <${Stat} label="Anomalies nouvelles (4 sem.)" value=${newCount} />
        <${Stat} label="dont critiques" value=${critical} tone=${critical ? 'bad' : ''} hint=${d.lastRun ? `Dernière analyse ${fmtDateTime(d.lastRun.at)}` : ''} />
      </div>
      <${Card} title=${`Classement de la semaine du ${fmtDate(d.week)}`} flush>
        <${Table} rows=${d.queue} rowKey="job" maxHeight=${430} onRow=${(r) => onCompany(r.job)} empty="Aucune déclaration analysée pour cette semaine." columns=${[
          { key: 'score', label: 'Score', render: (r) => html`<${ScoreBadge} score=${r.score} />`, width: '64px' },
          { key: 'label', label: 'Entreprise', render: (r) => html`<div><b>${r.label}</b>${r.toReview ? html` <${Badge} tone="warn">À vérifier</${Badge}>` : null}</div><div class="faint" style="font-size:11.5px">${[r.sector, r.statut].filter(Boolean).join(' · ') || r.job}</div>` },
          { key: 'previous', label: 'Évol.', num: true, render: (r) => (r.previous === null ? '—' : html`<span class=${r.score > r.previous ? 'bad' : r.score < r.previous ? 'ok' : 'faint'}>${r.score - r.previous > 0 ? '+' : ''}${r.score - r.previous}</span>`) },
          { key: 'revenue', label: 'CA', num: true, render: (r) => (r.missing ? html`<${Badge} tone="bad">Manquante</${Badge}>` : fmtMoney(r.revenue)) },
          { key: 'before', label: 'Bénéfice', num: true, render: (r) => fmtMoney(r.before) },
          { key: 'anomalies', label: 'Anom.', num: true },
          { key: 'factors', label: 'Facteurs principaux', render: (r) => html`<div style="font-size:12px">${r.factors.slice(0, 2).map((f) => html`<div><span class="num faint">+${f.points}</span> ${f.label}</div>`)}</div>` },
        ]} />
      </${Card}>
    </div>`;
  }}</${Async}>`;
}

// ---------------------------------------------------------------------------------------------
// Anomalies
// ---------------------------------------------------------------------------------------------
function ReviewModal({ a, onClose, onDone }) {
  const [status, setStatus] = useState(a.status === 'new' ? 'reviewed' : a.status);
  const [comment, setComment] = useState(a.comment || '');
  const [run, busy] = useAction();
  const save = async () => { const r = await run(() => rpc('analyzer.anomalies.review', { id: a.id, status, comment }), 'Anomalie mise à jour.'); if (r) onDone(); };
  return html`<${Modal} title=${a.title} onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}><${Button} kind="primary" busy=${busy} onClick=${save}>Enregistrer</${Button}>`}>
    <${KV} items=${[
      ['Entreprise', a.job_label || a.job], ['Semaine', `du ${fmtDate(a.week)}`], ['Règle', RULES[a.rule] || a.rule], ['Niveau', html`<${LevelBadge} level=${a.level} />`],
      ['Détail', a.details], ['Statut actuel', html`<${StatusBadge2} status=${a.status} />`], a.agent_name ? ['Examinée par', `${a.agent_name} · ${fmtDateTime(a.reviewed_at)}`] : null,
    ]} />
    <div style="height:10px"></div>
    <${Field} label="Nouveau statut"><${Select} value=${status} options=${Object.entries(ANOMALY_STATUS).map(([value, [label]]) => ({ value, label }))} onChange=${(e) => setStatus(e.currentTarget.value)} /></${Field}>
    <${Field} label="Commentaire de l'agent" hint="Obligatoire pour écarter ou transmettre."><${Textarea} rows="3" value=${comment} onInput=${(e) => setComment(e.currentTarget.value)} /></${Field}>
  </${Modal}>`;
}

function AnomaliesTab({ job, onCompany }) {
  const [f, setF] = useState({ status: 'new', level: '', rule: '', q: '' });
  const params = { ...f, job: job || undefined };
  for (const k of Object.keys(params)) if (!params[k]) delete params[k];
  const st = useRpc('analyzer.anomalies.list', params, []);
  const [sel, setSel] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.currentTarget.value });
  return html`<div class="col" style="gap:10px">
    <div class="row wrap">
      <${Select} value=${f.status} placeholder="Tous statuts" options=${Object.entries(ANOMALY_STATUS).map(([value, [label]]) => ({ value, label }))} onChange=${set('status')} style="width:auto" />
      <${Select} value=${f.level} placeholder="Tous niveaux" options=${Object.entries(LEVELS).map(([value, [label]]) => ({ value, label }))} onChange=${set('level')} style="width:auto" />
      <${Select} value=${f.rule} placeholder="Toutes règles" options=${Object.entries(RULES).map(([value, label]) => ({ value, label }))} onChange=${set('rule')} style="width:auto" />
      <${SearchInput} value=${f.q} onInput=${(q) => setF({ ...f, q })} placeholder="Entreprise, intitulé…" />
    </div>
    <${Card} flush><${Async} state=${st}>${(rows) => html`<${Table} rows=${rows} maxHeight=${470} onRow=${setSel} empty="Aucune anomalie pour ces filtres." columns=${[
      { key: 'week', label: 'Semaine', render: (r) => wk(r.week), width: '64px' },
      { key: 'job_label', label: 'Entreprise', render: (r) => html`<a href="#" onClick=${(e) => { e.preventDefault(); e.stopPropagation(); onCompany(r.job); }}>${r.job_label || r.job}</a>` },
      { key: 'level', label: 'Niveau', render: (r) => html`<${LevelBadge} level=${r.level} />` },
      { key: 'title', label: 'Anomalie', render: (r) => html`<div>${r.title}</div><div class="faint" style="font-size:11.5px">${r.details}</div>` },
      { key: 'status', label: 'Statut', render: (r) => html`<${StatusBadge2} status=${r.status} />` },
    ]} />`}</${Async}></${Card}>
    ${sel ? html`<${ReviewModal} a=${sel} onClose=${() => setSel(null)} onDone=${() => { setSel(null); st.reload(); }} />` : null}
  </div>`;
}

// ---------------------------------------------------------------------------------------------
// Fiche entreprise : courbes Déclaré, marge vs secteur, ratios, score et facteurs
// ---------------------------------------------------------------------------------------------
function CompanyTab({ job, setJob }) {
  const [n, setN] = useState(12);
  const list = useRpc('analyzer.companies', {}, []);
  const st = useRpc(job ? 'analyzer.company' : null, { job, weeks: n }, [job, n]);
  const options = (list.data || []).map((c) => ({ value: c.job, label: `${c.label}${c.score !== null ? ` (score ${c.score})` : ''}` }));
  return html`<div class="col" style="gap:12px">
    <div class="row wrap">
      <${Select} value=${job || ''} placeholder="Choisir une entreprise…" options=${options} onChange=${(e) => setJob(e.currentTarget.value)} style="min-width:260px;width:auto" />
      <${WindowSelect} value=${n} onChange=${setN} />
    </div>
    ${!job ? html`<${Empty} text="Sélectionnez une entreprise pour afficher ses courbes et son score." icon="chart" />` : html`<${Async} state=${st}>${(d) => {
      const labels = d.weeks.map((w) => wk(w.week));
      const v = (k) => d.weeks.map((w) => (w[k] === null || w[k] === undefined ? NaN : w[k]));
      const pctFmt = (x) => `${fmtNum(x * 100, 1)} %`;
      return html`<div class="col" style="gap:12px">
        <div class="grid c3">
          <${Card} title="Score de risque">
            ${d.latest ? html`<div class="row" style="gap:16px"><${Gauge} value=${d.latest.score} invert label=${`semaine du ${wk(d.latest.week)}`} />
              <div class="col" style="gap:4px;font-size:12.5px">${d.latest.factors.length ? d.latest.factors.map((f) => html`<div><span class="num gold">+${f.points}</span> ${f.label}</div>`) : html`<span class="faint">Aucun facteur de risque.</span>`}</div></div>`
              : html`<${Empty} text="Pas encore analysée." />`}
          </${Card}>
          <${Card} title="Entreprise"><${KV} items=${[['Nom', d.label], ['Secteur', d.sector || '—'], ['Statut', d.statut || '—'], ['Anomalies (période)', d.anomalies.length]]} /></${Card}>
          <${Card} title="Évolution du score"><${LineChart} labels=${d.scores.map((s) => wk(s.week))} series=${[{ label: 'Score', values: d.scores.map((s) => s.score) }]} height=${140} format=${(x) => fmtNum(x)} /></${Card}>
        </div>
        <${Card} title="Montants déclarés">
          <${LineChart} labels=${labels} format=${fmtMoney} series=${[{ label: "Chiffre d'affaires", values: v('revenue') }, { label: 'Charges', values: v('charges') }, { label: 'Bénéfice avant don', values: v('before') }]} />
        </${Card}>
        <div class="grid c2">
          <${Card} title="Marge vs médiane du secteur">
            <${LineChart} labels=${labels} format=${pctFmt} zero=${false} series=${[{ label: 'Marge', values: v('margin') }, { label: 'Médiane du secteur', values: v('sectorMargin'), dashed: true }]} height=${190} />
          </${Card}>
          <${Card} title="Ratios">
            <${LineChart} labels=${labels} format=${pctFmt} series=${[{ label: 'Charges / CA', values: v('chargesRatio') }, { label: 'Non déductibles / charges', values: v('nondeductibleRatio') }]} height=${190} />
          </${Card}>
        </div>
        <${Card} title="Anomalies de la période" flush>
          <${Table} rows=${d.anomalies} maxHeight=${260} empty="Aucune anomalie." columns=${[
            { key: 'week', label: 'Semaine', render: (r) => wk(r.week), width: '64px' },
            { key: 'level', label: 'Niveau', render: (r) => html`<${LevelBadge} level=${r.level} />` },
            { key: 'title', label: 'Anomalie', render: (r) => html`<div>${r.title}</div><div class="faint" style="font-size:11.5px">${r.details}</div>` },
            { key: 'status', label: 'Statut', render: (r) => html`<${StatusBadge2} status=${r.status} />` },
          ]} />
        </${Card}>
      </div>`;
    }}</${Async}>`}
  </div>`;
}

// ---------------------------------------------------------------------------------------------
// Module B : sélection (dossier d'enquête + cible autorisée), demande d'autorisation
// ---------------------------------------------------------------------------------------------
export function RequestModal({ investigationId, onClose }) {
  const invs = useRpc('analyzer.grants.investigations', {}, []);
  const [f, setF] = useState({ investigationId: investigationId || '', targetType: 'business', targetId: '', hours: '72', reason: '' });
  const [q, setQ] = useState('');
  const targets = useRpc('analyzer.grants.targets', { type: f.targetType, q }, [f.targetType, q]);
  const [run, busy] = useAction();
  const set = (k) => (e) => setF({ ...f, [k]: e.currentTarget.value });
  const send = async () => { const r = await run(() => rpc('analyzer.grants.request', { ...f, hours: Number(f.hours) }), 'Demande transmise aux juges.'); if (r) onClose(); };
  return html`<${Modal} title="Demander une autorisation d'accès bancaire" onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}><${Button} kind="primary" busy=${busy} disabled=${!f.investigationId || !f.targetId || !f.reason.trim()} onClick=${send}>Envoyer au juge</${Button}>`}>
    <${Field} label="Dossier d'enquête"><${Select} value=${f.investigationId} placeholder="Choisir…" options=${(invs.data || []).map((i) => ({ value: i.id, label: `${i.number} — ${i.title}` }))} onChange=${set('investigationId')} /></${Field}>
    <div class="grid c2">
      <${Field} label="Type de cible"><${Select} value=${f.targetType} options=${[{ value: 'business', label: 'Entreprise' }, { value: 'person', label: 'Personne' }]} onChange=${(e) => setF({ ...f, targetType: e.currentTarget.value, targetId: '' })} /></${Field}>
      <${Field} label="Durée demandée (heures)"><${Input} type="number" min="1" value=${f.hours} onInput=${set('hours')} /></${Field}>
    </div>
    <${Field} label="Cible">
      <${SearchInput} value=${q} onInput=${setQ} placeholder=${f.targetType === 'person' ? 'Nom (2 lettres min.)…' : 'Entreprise…'} />
      <${Select} value=${f.targetId} placeholder="Choisir…" options=${(targets.data || []).map((t) => ({ value: t.id, label: t.label }))} onChange=${set('targetId')} />
    </${Field}>
    <${Field} label="Motif (soupçons, éléments du dossier)"><${Textarea} rows="3" value=${f.reason} onInput=${set('reason')} /></${Field}>
  </${Modal}>`;
}

function BankSelector({ sel, setSel }) {
  const invs = useRpc('analyzer.grants.investigations', {}, []);
  const targets = useRpc(sel.investigationId ? 'analyzer.bank.targets' : null, { investigationId: sel.investigationId }, [sel.investigationId]);
  const [ask, setAsk] = useState(false);
  const grants = (targets.data && targets.data.grants) || [];
  return html`<div class="row wrap" style="align-items:flex-end">
    <${Field} label="Dossier d'enquête"><${Select} value=${sel.investigationId || ''} placeholder="Choisir…" style="min-width:240px" options=${(invs.data || []).map((i) => ({ value: i.id, label: `${i.number} — ${i.title}` }))}
      onChange=${(e) => setSel({ investigationId: e.currentTarget.value, targetType: '', targetId: '', days: sel.days })} /></${Field}>
    <${Field} label="Cible autorisée"><${Select} value=${sel.targetType && sel.targetId ? `${sel.targetType}|${sel.targetId}` : ''} style="min-width:220px"
      placeholder=${sel.investigationId ? (grants.length ? 'Choisir…' : 'Aucune autorisation active') : '—'}
      options=${grants.map((g) => ({ value: `${g.target_type}|${g.target_id}`, label: `${g.target_label} · ${g.number} (jusqu'au ${fmtDateTime(g.expires_at)})` }))}
      onChange=${(e) => { const [targetType, ...rest] = e.currentTarget.value.split('|'); setSel({ ...sel, targetType, targetId: rest.join('|') }); }} /></${Field}>
    <${Field} label="Période"><${Select} value=${String(sel.days)} style="width:auto" options=${[7, 14, 30, 60, 90].map((d) => ({ value: String(d), label: `${d} jours` }))} onChange=${(e) => setSel({ ...sel, days: Number(e.currentTarget.value) })} /></${Field}>
    <${Button} icon="gavel" onClick=${() => setAsk(true)}>Demander une autorisation</${Button}>
    ${ask ? html`<${RequestModal} investigationId=${sel.investigationId} onClose=${() => setAsk(false)} />` : null}
  </div>`;
}

const ready = (sel) => sel.investigationId && sel.targetType && sel.targetId;
const lockParams = (sel) => ({ investigationId: sel.investigationId, targetType: sel.targetType, targetId: sel.targetId, days: sel.days });

function Detection({ title, items, render, empty }) {
  return html`<${Card} title=${html`${title} ${items.length ? html`<${Badge} tone="bad">${items.length}</${Badge}>` : html`<${Badge} tone="ok">0</${Badge}>`}`}>
    ${items.length ? html`<div class="col" style="gap:6px;font-size:12.5px;max-height:180px;overflow:auto">${items.map(render)}</div>` : html`<span class="faint">${empty}</span>`}
  </${Card}>`;
}

function BankTab({ sel, setSel }) {
  const session = useSession();
  const [filter, setFilter] = useState({ q: '', minAmount: '' });
  const [applied, setApplied] = useState({ q: '', minAmount: '' });
  const st = useRpc(ready(sel) ? 'analyzer.bank.view' : null, { ...lockParams(sel), ...applied }, [sel.investigationId, sel.targetId, sel.days, applied.q, applied.minAmount]);
  const [run, busy] = useAction();
  const attach = async () => {
    const r = await run(() => rpc('analyzer.snapshots.attach', { ...lockParams(sel) }), "Instantané figé joint au dossier d'enquête.");
    return r;
  };
  const report = async () => {
    const r = await run(() => rpc('analyzer.bank.report', lockParams(sel)));
    if (r) session.openApp('mcca.reports', { template: 'audit', prefill: { title: r.title, html: r.html, refType: r.refType, refId: r.refId } });
  };
  const csv = async (kind) => { const r = await run(() => rpc('analyzer.bank.csv', { ...lockParams(sel), kind })); if (r) downloadCsv(r); };
  return html`<div class="col" style="gap:12px">
    <${BankSelector} sel=${sel} setSel=${setSel} />
    <div class="alert info">Accès verrouillé : poste Orion OS ou site M.C.C.A, autorisation active d'un juge pour la cible ET le dossier d'enquête. Chaque ouverture, recherche et export est journalisé.</div>
    ${!ready(sel) ? html`<${Empty} text="Choisissez un dossier d'enquête et une cible autorisée par un juge. Sans autorisation, les transactions restent masquées." icon="lock" />`
      : html`<${Async} state=${st}>${(d) => {
        const det = d.detections;
        return html`<div class="col" style="gap:12px">
          <div class="row wrap between">
            <div class="faint" style="font-size:12.5px">Autorisation ${d.grant.number} — ${d.grant.judge_name}, valable jusqu'au ${fmtDateTime(d.grant.expires_at)}</div>
            <div class="row wrap">
              <${Button} icon="pin" busy=${busy} onClick=${attach}>Joindre au dossier d'enquête</${Button}>
              <${Button} icon="doc" busy=${busy} kind="primary" onClick=${report}>Générer un rapport d'audit</${Button}>
              <${Button} icon="download" busy=${busy} onClick=${() => csv('tx')}>CSV mouvements</${Button}>
              <${Button} icon="download" busy=${busy} onClick=${() => csv('weekly')}>CSV réel / déclaré</${Button}>
            </div>
          </div>
          <div class="grid c4">
            <${Stat} label="Entrées" value=${fmtMoney(d.totals.in)} hint=${`${d.totals.count} mouvements`} />
            <${Stat} label="Sorties" value=${fmtMoney(d.totals.out)} />
            <${Stat} label="Signaux détectés" value=${d.flags} tone=${d.flags ? 'bad' : 'ok'} />
            <${Stat} label="Écart réel − déclaré" value=${d.gap ? fmtMoney(d.gap.real - d.gap.declared) : '—'} tone=${d.gap && d.gap.real > d.gap.declared ? 'warn' : ''} hint=${d.gap && d.gap.declared ? `${fmtNum(((d.gap.real - d.gap.declared) / d.gap.declared) * 100, 1)} %` : d.target.type === 'person' ? 'sans objet (personne)' : ''} />
          </div>
          ${d.target.type === 'business' ? html`<${Card} title="Déclaré vs réel (entrées bancaires) par semaine">
            <${LineChart} labels=${d.weekly.map((w) => wk(w.week))} format=${fmtMoney} series=${[{ label: 'Entrées réelles', values: d.weekly.map((w) => w.real) }, { label: 'CA déclaré', values: d.weekly.map((w) => (w.declared === null ? NaN : w.declared)), dashed: true }]} height=${200} />
            <${Table} rows=${d.weekly} rowKey="week" columns=${[
              { key: 'week', label: 'Semaine', render: (r) => `du ${fmtDate(r.week)}` }, { key: 'real', label: 'Réel', num: true, render: (r) => fmtMoney(r.real) },
              { key: 'declared', label: 'Déclaré', num: true, render: (r) => fmtMoney(r.declared) },
              { key: 'delta', label: 'Δ $', num: true, render: (r) => (r.delta === null ? '—' : html`<span class=${r.delta > 0 ? 'bad' : ''}>${fmtMoney(r.delta)}</span>`) },
              { key: 'deltaPct', label: 'Δ %', num: true, render: (r) => (r.deltaPct === null ? '—' : `${fmtNum(r.deltaPct, 1)} %`) },
            ]} />
          </${Card}>` : html`<${Card} title="Flux hebdomadaires"><${LineChart} labels=${d.weekly.map((w) => wk(w.week))} format=${fmtMoney} series=${[{ label: 'Entrées', values: d.weekly.map((w) => w.real) }, { label: 'Sorties', values: d.weekly.map((w) => w.outflow) }]} height=${200} /></${Card}>`}
          <div class="grid c2">
            <${Detection} title="Fractionnement" items=${det.structuring} empty="Aucun fractionnement détecté."
              render=${(s) => html`<div>${s.count} ${s.direction === 'in' ? 'entrées' : 'sorties'} sous le seuil (${fmtMoney(s.threshold)}) entre le ${fmtDateTime(s.from)} et le ${fmtDateTime(s.to)} — total <b class="num">${fmtMoney(s.total)}</b></div>`} />
            <${Detection} title="Allers-retours" items=${det.roundTrips} empty="Aucun aller-retour détecté."
              render=${(x) => html`<div>${fmtMoney(x.amount)} ${x.direction === 'out-in' ? 'envoyés à' : 'reçus de'} <b>${x.counterparty}</b> le ${fmtDateTime(x.first.at)}, ${fmtMoney(x.returned)} en retour sous ${fmtNum(x.hours, 1)} h</div>`} />
            <${Detection} title="Espèces vs CA déclaré" items=${det.cash} empty="Aucun pic d'espèces."
              render=${(x) => html`<div>Semaine du ${fmtDate(x.week)} : dépôts ${fmtMoney(x.deposits)}, retraits ${fmtMoney(x.withdrawals)} — CA déclaré ${fmtMoney(x.declared)}</div>`} />
            <${Detection} title="Opérations nocturnes répétées" items=${det.night} empty="Aucune série nocturne."
              render=${(x) => html`<div>Semaine du ${fmtDate(x.week)} : ${x.count} opérations nocturnes, ${fmtMoney(x.total)}</div>`} />
          </div>
          <${Card} title="Mouvements" flush actions=${html`
            <${Input} placeholder="Libellé, contrepartie…" value=${filter.q} onInput=${(e) => setFilter({ ...filter, q: e.currentTarget.value })} style="width:180px" />
            <${Input} type="number" placeholder="Montant min." value=${filter.minAmount} onInput=${(e) => setFilter({ ...filter, minAmount: e.currentTarget.value })} style="width:120px" />
            <${Button} size="sm" icon="search" onClick=${() => setApplied(filter)}>Rechercher</${Button}>`}>
            <${Table} rows=${d.tx} rowKey="at" maxHeight=${380} empty="Aucun mouvement." columns=${[
              { key: 'at', label: 'Date', render: (r) => fmtDateTime(r.at), width: '130px' },
              { key: 'amount', label: 'Montant', num: true, render: (r) => html`<span class=${r.amount < 0 ? 'bad' : 'ok'}>${fmtMoney(r.amount)}</span>` },
              { key: 'kind', label: 'Type' }, { key: 'label', label: 'Libellé' }, { key: 'counterparty', label: 'Contrepartie' },
            ]} />
            ${d.truncated ? html`<div class="faint" style="padding:8px 14px">Affichage limité aux 2 000 derniers mouvements (export CSV complet).</div>` : null}
          </${Card}>
        </div>`;
      }}</${Async}>`}
  </div>`;
}

function GraphTab({ sel, setSel }) {
  const st = useRpc(ready(sel) ? 'analyzer.bank.graph' : null, lockParams(sel), [sel.investigationId, sel.targetId, sel.days]);
  return html`<div class="col" style="gap:12px">
    <${BankSelector} sel=${sel} setSel=${setSel} />
    ${!ready(sel) ? html`<${Empty} text="Le graphe des liens nécessite une autorisation active d'un juge pour la cible." icon="lock" />`
      : html`<${Async} state=${st}>${(g) => html`<${Card} title=${`Liens financiers — ${g.target.label}`}>
          <${RelationGraph} graph=${g} />
          <div style="height:10px"></div>
          <${Table} rows=${g.edges.filter((e) => e.kind !== 'role').sort((a, b) => b.amount - a.amount)} rowKey="from" maxHeight=${220} columns=${[
            { key: 'from', label: 'De', render: (e) => (g.nodes.find((n) => n.id === e.from) || {}).label || e.from },
            { key: 'to', label: 'Vers', render: (e) => (g.nodes.find((n) => n.id === e.to) || {}).label || e.to },
            { key: 'amount', label: 'Montant', num: true, render: (e) => fmtMoney(e.amount) },
            { key: 'count', label: 'Mouvements', num: true, render: (e) => (e.kind === 'donation' ? 'dons déclarés' : e.count) },
          ]} />
        </${Card}>`}</${Async}>`}
  </div>`;
}

// ---------------------------------------------------------------------------------------------
export function AnalyzerApp({ params = {} }) {
  const session = useSession();
  const bank = can(session.role, 'mcca.bank');
  const [tab, setTab] = useState(params.tab && (params.tab !== 'bank' && params.tab !== 'graph' || bank) ? params.tab : 'queue');
  const [job, setJob] = useState(params.job || '');
  const [sel, setSel] = useState({ investigationId: params.investigationId || '', targetType: params.targetType || '', targetId: params.targetId || '', days: 30 });
  const openCompany = (j) => { setJob(j); setTab('company'); };
  const tabs = [
    { id: 'queue', label: 'Déclarations à vérifier' }, { id: 'anomalies', label: 'Anomalies' }, { id: 'company', label: 'Entreprise' },
    bank && { id: 'bank', label: 'Mouvements sous mandat' }, bank && { id: 'graph', label: 'Graphe des liens' },
  ].filter(Boolean);
  return html`<${Page} title="Financial Analyzer" sub="Analyse des déclarations de toutes les entreprises et des mouvements bancaires sous autorisation judiciaire — usage interne M.C.C.A.">
    <${Tabs} tabs=${tabs} value=${tab} onChange=${setTab} />
    <div style="height:12px"></div>
    ${tab === 'queue' ? html`<${QueueTab} onCompany=${openCompany} />` : null}
    ${tab === 'anomalies' ? html`<${AnomaliesTab} onCompany=${openCompany} />` : null}
    ${tab === 'company' ? html`<${CompanyTab} job=${job} setJob=${setJob} />` : null}
    ${tab === 'bank' ? html`<${BankTab} sel=${sel} setSel=${setSel} />` : null}
    ${tab === 'graph' ? html`<${GraphTab} sel=${sel} setSel=${setSel} />` : null}
  </${Page}>`;
}
