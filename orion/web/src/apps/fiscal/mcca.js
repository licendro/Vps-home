// M.C.C.A : Fiscalité (mcca.taxation), Associations (mcca.associations), Trésorerie & mouvements (mcca.treasury).
import {
  html, useState, useEffect, Page, Card, Stat, Button, Badge, Table, Tabs, Field, Input, Select, Textarea, Check, Empty, Async, KV, ExtLink, Modal, SearchInput,
  rpc, useRpc, useAction, useSession, can, confirmDialog, fmtMoney, fmtDate, fmtDateTime, LineChart, BarChart, toast,
  DeclFields, readDecl, AssessRows, TaxStatus, ScaleView, RulesList, ReceiptModal, assessTax, weekLabel, weekShort, pct, DAYS,
} from './shared.js';
import { redressPenalty } from '../../../../core/modules/fiscal/assess.js';
import { ScaleRequests } from './scale.js';

// ---------------------------------------------------------------------------------------------
// Redressement fiscal
// ---------------------------------------------------------------------------------------------
function RedressModal({ id, onClose, onDone }) {
  const st = useRpc('tax.admin.redressInfo', { id }, [id]);
  const [v, setV] = useState(null);
  const [level, setLevel] = useState('1');
  const [reason, setReason] = useState('');
  const [run, busy] = useAction();
  useEffect(() => {
    if (st.data && !v) { const x = st.data.declaration; setV({ revenue: String(x.revenue), charges: String(x.charges), nondeductible: String(x.nondeductible), assoc: x.assoc_id || '', donation: x.donation ? String(x.donation) : '' }); }
  }, [st.data]);
  return html`<${Modal} title="Redressement fiscal" wide onClose=${onClose}>
    <${Async} state=${st}>${(info) => {
      if (!v) return null;
      const x = info.declaration;
      const read = readDecl(v, info.associations);
      const r = read.a ? assessTax(read.a, info.terms, { donationCap: info.donationCap, linked: read.linked }) : null;
      const evaded = r ? r.tax - info.baseTax : 0;
      const lv = Number(level);
      const { rate, penalty } = redressPenalty({ evaded, level: lv, levels: Object.fromEntries(Object.entries(info.levels).map(([k, o]) => [k, o.rate])), grace: info.grace, recidive: info.recidive });
      const apply = async () => {
        if (read.error) return toast(read.error, 'bad');
        const ok = await confirmDialog('Appliquer le redressement ?', `${fmtMoney(evaded + penalty)} seront à payer par ${x.job_label}. Un avis lui sera envoyé.`, { danger: true, okLabel: 'Appliquer' });
        if (!ok) return;
        const res = await run(() => rpc('tax.admin.redress', { id, ...read.a, level: lv, reason }), 'Redressement appliqué.');
        if (res) { onDone && onDone(); onClose(); }
      };
      return html`<div class="col" style="gap:12px">
        <div class="alert">${x.job_label} · ${weekLabel(x.week)} — impôt déjà établi : <b>${fmtMoney(info.baseTax)}</b>. Recalcul ${info.terms.mode === 'flat' ? `au taux unique de ${pct(info.terms.rate)}` : 'au barème progressif'} appliqué à cette déclaration.
          ${info.recidive ? html` <${Badge} tone="bad">Récidive : amende doublée</${Badge}>` : null}${info.grace ? html` <${Badge} tone="warn">Période d'adaptation</${Badge}>` : null}</div>
        <${DeclFields} value=${v} onChange=${setV} associations=${info.associations} donationCap=${info.donationCap} />
        <div class="grid c2">
          <${Field} label="Niveau de sanction"><${Select} value=${level} onChange=${(e) => setLevel(e.currentTarget.value)}
            options=${[1, 2, 3, 4].map((l) => ({ value: String(l), label: `Niveau ${l} — ${pct(info.levels[l].rate, 0)} de l'impôt éludé${info.levels[l].banWeeks ? `, dons bloqués ${info.levels[l].banWeeks} sem.` : ''}` }))} /></${Field}>
          <${Field} label="Motif (journalisé et communiqué à l'entreprise)"><${Textarea} rows="2" maxlength="500" value=${reason} onInput=${(e) => setReason(e.currentTarget.value)} /></${Field}>
        </div>
        ${r ? html`<${Card} title="Résultat">
          <div class="row between"><span>Impôt recalculé</span><b class="num">${fmtMoney(r.tax)}</b></div>
          <div class="row between"><span>Impôt éludé</span><b class=${evaded > 0 ? 'num bad' : 'num'}>${fmtMoney(evaded)}</b></div>
          <div class="row between"><span>Amende (${pct(rate, 0)}${info.recidive ? ', doublée' : ''})</span><b class="num">${fmtMoney(evaded > 0 ? penalty : 0)}</b></div>
          <div class="row between" style="font-size:15px;border-top:1px solid var(--line-strong);padding-top:6px"><b>À payer par l'entreprise</b><b class="num gold">${evaded > 0 ? fmtMoney(evaded + penalty) : 'Aucun impôt éludé'}</b></div>
        </${Card}>` : html`<div class="faint">${read.error}</div>`}
        ${info.settlements.length ? html`<${Table} rows=${info.settlements} columns=${[
          { key: 'created_at', label: 'Date', render: (s) => fmtDate(s.created_at) }, { key: 'agent_name', label: 'Agent' },
          { key: 'evaded', label: 'Éludé', num: true, render: (s) => fmtMoney(s.evaded) }, { key: 'level', label: 'Niveau', render: (s) => `N${s.level}${s.doubled ? ' ×2' : ''}` },
          { key: 'penalty', label: 'Amende', num: true, render: (s) => fmtMoney(s.penalty) }]} />` : null}
        <div class="row end"><${Button} onClick=${onClose}>Annuler</${Button}><${Button} kind="danger" busy=${busy} disabled=${!r || evaded <= 0 || reason.trim().length < 10} onClick=${apply}>Appliquer le redressement</${Button}></div>
      </div>`;
    }}</${Async}>
  </${Modal}>`;
}

/** Amende manuelle infligée par le M.C.C.A pour une semaine donnée. */
function FineModal({ job, label, week, onClose, onDone }) {
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [run, busy] = useAction();
  const ok = Number(amount) >= 1 && reason.trim().length >= 10;
  const go = async () => { if (await run(() => rpc('tax.admin.fine', { job, week, amount: Number(amount), reason }), 'Amende infligée.')) { onDone && onDone(); onClose(); } };
  return html`<${Modal} title=${`Infliger une amende — ${label}`} onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}>
    <${Button} kind="danger" busy=${busy} disabled=${!ok} onClick=${go}>Infliger l'amende</${Button}>`}>
    <div class="alert">${weekLabel(week)} — l'amende s'ajoute à ce que l'entreprise doit payer depuis son espace Impôts. Les patrons sont prévenus.</div>
    <${Field} label="Montant ($)"><${Input} type="number" min="1" value=${amount} onInput=${(e) => setAmount(e.currentTarget.value)} /></${Field}>
    <${Field} label="Motif (communiqué à l'entreprise, 10 caractères minimum)"><${Textarea} rows="3" maxlength="500" value=${reason} onInput=${(e) => setReason(e.currentTarget.value)} /></${Field}>
  </${Modal}>`;
}

/** Actions M.C.C.A sur une déclaration (pied de la fenêtre reçu). */
function adminFooter(canDo, setRedress, setFine) {
  return (d, reload) => {
    const reopen = async () => {
      const paid = Number(d.paid_total) || 0;
      const reason = await confirmDialog('Annuler la déclaration', `${weekLabel(d.week)} — ${d.job_label} : impôt, majorations, amendes et redressement de la semaine sont effacés${paid ? `, ${fmtMoney(paid)} déjà payés sont remboursés depuis la trésorerie` : ''}. L'entreprise pourra refaire sa déclaration.`, { danger: true, okLabel: paid ? 'Annuler et rembourser' : 'Annuler la déclaration', input: { label: 'Justification (10 caractères minimum)', required: true } });
      if (!reason) return;
      try { const r = await rpc('tax.admin.reopen', { id: d.id, reason, refund: true }); toast(r.refunded ? `Déclaration annulée, ${fmtMoney(r.refunded)} remboursés.` : 'Déclaration annulée.', 'ok'); reload(); } catch (e) { toast(e.message, 'bad'); }
    };
    const waive = async () => {
      const reason = await confirmDialog(d.missing ? "Retirer l'amende" : 'Retirer la majoration', `${fmtMoney(d.surcharge)} seront retirés. Elle ne reprendra plus ensuite.`, { okLabel: 'Retirer', input: { label: 'Justification (10 caractères minimum)', required: true } });
      if (!reason) return;
      try { await rpc('tax.admin.waive', { id: d.id, reason }); toast('Majoration retirée.', 'ok'); reload(); } catch (e) { toast(e.message, 'bad'); }
    };
    return html`
      ${canDo.waive && d.status === 'declared' && !d.base_paid && Number(d.surcharge) > 0 ? html`<${Button} onClick=${waive}>Retirer la majoration</${Button}>` : null}
      ${canDo.redress && !d.missing && (d.status === 'declared' || d.status === 'paid') ? html`<${Button} kind="danger" onClick=${() => setRedress(d.id)}>Redressement</${Button}>` : null}
      ${canDo.waive && setFine && d.status !== 'paying' ? html`<${Button} kind="danger" onClick=${() => setFine({ job: d.job, label: d.job_label, week: d.week })}>Amende</${Button}>` : null}
      ${canDo.waive && d.status !== 'paying' && !d.reopened ? html`<${Button} kind="danger" onClick=${reopen}>${Number(d.paid_total) ? 'Annuler et rembourser' : 'Annuler la déclaration'}</${Button}>` : null}`;
  };
}

// ---------------------------------------------------------------------------------------------
// Fiscalité : semaine, entreprise, comptabilités, courriers, barème
// ---------------------------------------------------------------------------------------------
function WeekTab({ week, setWeek, onCompany }) {
  const st = useRpc('tax.admin.week', { week }, [week]);
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const [redress, setRedress] = useState(null);
  const [fine, setFine] = useState(null);
  const [run, busy] = useAction();
  return html`<${Async} state=${st}>${(d) => {
    const flt = (x) => {
      if (q && !`${x.label} ${x.job}`.toLowerCase().includes(q.toLowerCase())) return false;
      const k = !x.decl || x.decl.missing ? 'none' : x.decl.status === 'paid' || x.decl.status === 'reset' ? 'paid' : 'pending';
      return filter === 'all' || filter === k;
    };
    const rows = d.list.filter(flt);
    const reset = async (x) => {
      const reason = await confirmDialog(`Remettre à zéro — ${x.label}`, `La ${weekLabel(d.selected)} sera réglée à 0 $, sans débit ni amende (entreprise sans patron, paiement bloqué...).`, { danger: true, okLabel: 'Remettre à zéro', input: { label: 'Justification (10 caractères minimum)', required: true } });
      if (reason && await run(() => rpc('tax.admin.reset', { job: x.job, week: d.selected, reason }), 'Semaine remise à zéro.')) st.reload();
    };
    return html`<div class="col" style="gap:12px">
      <div class="row wrap between">
        <div class="row wrap">
          <${Select} value=${d.selected} onChange=${(e) => setWeek(e.currentTarget.value)} options=${d.weeks.map((w) => ({ value: w, label: `${weekLabel(w)}${w === d.week ? ' (à déclarer)' : ''}` }))} />
          <${SearchInput} value=${q} onInput=${setQ} placeholder="Entreprise…" />
        </div>
        <span class="faint" style="font-size:12px">Échéance : ${fmtDateTime(d.deadline)} · déclaration chaque ${DAYS[d.day]}</span>
      </div>
      <div class="grid c4">
        <${Stat} label="Déclarées" value=${`${d.stats.declared} / ${d.stats.companies}`} />
        <${Stat} label="Non déclarées" value=${d.stats.missing} tone=${d.stats.missing ? 'bad' : ''} />
        <${Stat} label="Impôt établi" value=${fmtMoney(d.stats.tax)} hint=${`dont ${fmtMoney(d.stats.surcharge)} de majorations / amendes`} />
        <${Stat} label="Encaissé / reste dû" value=${fmtMoney(d.stats.collected)} hint=${`${fmtMoney(d.stats.due)} restent dus`} tone="gold" />
      </div>
      <${Tabs} value=${filter} onChange=${setFilter} tabs=${[{ id: 'all', label: 'Toutes' }, { id: 'none', label: 'Non déclarées' }, { id: 'pending', label: 'À payer' }, { id: 'paid', label: 'Réglées' }]} />
      <${Card} flush><${Table} rows=${rows} rowKey="job" maxHeight=${460} empty="Aucune entreprise." onRow=${(x) => (x.decl ? setOpen(x.decl.id) : onCompany(x.job))} columns=${[
        { key: 'label', label: 'Entreprise', render: (x) => html`<div>${x.label}</div><div class="faint mono" style="font-size:11px">${x.job}</div>` },
        { key: 'st', label: 'État', render: (x) => html`<${TaxStatus} d=${x.decl} />` },
        { key: 'revenue', label: 'CA', num: true, render: (x) => (x.decl && !x.decl.missing ? fmtMoney(x.decl.revenue) : '—') },
        { key: 'taxable', label: 'Imposable', num: true, render: (x) => (x.decl && !x.decl.missing ? fmtMoney(x.decl.taxable) : '—') },
        { key: 'tax', label: 'Impôt', num: true, render: (x) => (x.decl ? html`${fmtMoney(x.decl.tax)}${Number(x.decl.surcharge) ? html`<div class="warn" style="font-size:11px">+ ${fmtMoney(x.decl.surcharge)}</div>` : null}` : '—') },
        { key: 'due', label: 'Reste dû', num: true, render: (x) => (x.decl && x.decl.status === 'declared' ? fmtMoney(x.decl.due) : '—') },
        { key: 'book', label: 'Compta', render: (x) => (x.book ? html`<${Badge} tone="ok">Oui</${Badge}>` : html`<${Badge}>Non</${Badge}>`) },
        { key: 'act', label: '', render: (x) => html`<div class="row" style="gap:4px" onClick=${(e) => e.stopPropagation()}>
          <${Button} size="sm" kind="ghost" icon="building" title="Historique de l'entreprise" onClick=${() => onCompany(x.job)} />
          ${d.can.waive && !(x.decl && x.decl.status === 'paying') ? html`<${Button} size="sm" kind="ghost" icon="gavel" title="Infliger une amende" onClick=${() => setFine({ job: x.job, label: x.label, week: d.selected })} />` : null}
          ${d.can.waive && (!x.decl || x.decl.missing || x.decl.status === 'declared') && !(x.decl && x.decl.redress_due) ? html`<${Button} size="sm" kind="ghost" icon="refresh" title="Remettre à zéro" busy=${busy} onClick=${() => reset(x)} />` : null}
        </div>` },
      ]} /></${Card}>
      ${open ? html`<${ReceiptModal} id=${open} onClose=${() => setOpen(null)} onChanged=${st.reload} footer=${adminFooter(d.can, (id) => { setOpen(null); setRedress(id); }, (f) => { setOpen(null); setFine(f); })} />` : null}
      ${redress ? html`<${RedressModal} id=${redress} onClose=${() => setRedress(null)} onDone=${st.reload} />` : null}
      ${fine ? html`<${FineModal} ...${fine} onClose=${() => setFine(null)} onDone=${st.reload} />` : null}
    </div>`;
  }}</${Async}>`;
}

function CompanyTab({ job, setJob }) {
  const jobs = useRpc('tax.admin.books', {}, []);
  const st = useRpc(job ? 'tax.admin.company' : null, { job }, [job]);
  const session = useSession();
  const canDo = { waive: can(session.role, 'mcca.taxWaive'), redress: can(session.role, 'mcca.redress') };
  const [open, setOpen] = useState(null);
  const [redress, setRedress] = useState(null);
  return html`<div class="col" style="gap:12px">
    <${Select} value=${job || ''} placeholder="Choisir une entreprise…" onChange=${(e) => setJob(e.currentTarget.value)}
      options=${((jobs.data && jobs.data.list) || []).map((c) => ({ value: c.job, label: c.label }))} />
    ${!job ? html`<${Empty} text="Sélectionnez une entreprise pour voir son historique fiscal." icon="building" />` : html`<${Async} state=${st}>${(d) => {
      const series = d.history.slice().reverse();
      return html`<div class="col" style="gap:12px">
        <div class="grid c4">
          <${Stat} label="Impôt établi (52 sem.)" value=${fmtMoney(d.totals.tax)} />
          <${Stat} label="Versé" value=${fmtMoney(d.totals.paid)} tone="ok" />
          <${Stat} label="Reste dû" value=${fmtMoney(d.totals.due)} tone=${d.totals.due ? 'warn' : ''} />
          <${Stat} label="Semaines non déclarées" value=${d.totals.missing} tone=${d.totals.missing ? 'bad' : ''} hint=${d.recidive ? 'Récidive en cours' : d.donationBan ? `Dons bloqués jusqu'au ${fmtDate(d.donationBan)}` : ''} />
        </div>
        <${Card} title="Chiffre d'affaires, bénéfice imposable et impôt"><${LineChart} labels=${series.map((h) => weekShort(h.week))} format=${fmtMoney} series=${[
          { label: "Chiffre d'affaires", values: series.map((h) => (h.missing ? null : Number(h.revenue))) },
          { label: 'Bénéfice imposable', values: series.map((h) => (h.missing ? null : Number(h.taxable))) },
          { label: 'Impôt', values: series.map((h) => Number(h.tax)) }]} /></${Card}>
        ${d.book ? html`<${Card} title="Comptabilité"><${KV} items=${[['Lien', html`<${ExtLink} href=${d.book.url} />`], d.book.login ? ['Identifiant', html`<code class="mono">${d.book.login}</code>`] : null, d.book.login ? ['Mot de passe', html`<code class="mono">${d.book.password}</code>`] : null, ['Déposé', `${fmtDate(d.book.set_at)} par ${d.book.set_name}`]]} /></${Card}>` : null}
        <${Card} flush><${Table} rows=${d.history} onRow=${(h) => setOpen(h.id)} empty="Aucune déclaration." columns=${[
          { key: 'week', label: 'Semaine', render: (h) => weekLabel(h.week) },
          { key: 'revenue', label: 'CA', num: true, render: (h) => (h.missing ? '—' : fmtMoney(h.revenue)) },
          { key: 'charges', label: 'Charges', num: true, render: (h) => (h.missing ? '—' : fmtMoney(h.charges)) },
          { key: 'margin', label: 'Bénéfice / CA', num: true, render: (h) => (!h.missing && Number(h.revenue) ? pct(h.before_donation / h.revenue, 1) : '—') },
          { key: 'tax', label: 'Impôt', num: true, render: (h) => fmtMoney(h.tax) },
          { key: 'due', label: 'Reste dû', num: true, render: (h) => (h.status === 'declared' ? fmtMoney(h.due) : '—') },
          { key: 'st', label: 'État', render: (h) => html`<${TaxStatus} d=${h} />` }]} /></${Card}>
        ${d.settlements.length ? html`<${Card} title="Redressements"><${Table} rows=${d.settlements} columns=${[
          { key: 'created_at', label: 'Date', render: (s) => fmtDate(s.created_at) }, { key: 'week', label: 'Semaine', render: (s) => weekShort(s.week) },
          { key: 'agent_name', label: 'Agent' }, { key: 'evaded', label: 'Éludé', num: true, render: (s) => fmtMoney(s.evaded) },
          { key: 'level', label: 'Niveau', render: (s) => `N${s.level}${s.doubled ? ' ×2' : ''}` }, { key: 'penalty', label: 'Amende', num: true, render: (s) => fmtMoney(s.penalty) },
          { key: 'reason', label: 'Motif' }]} /></${Card}>` : null}
        ${open ? html`<${ReceiptModal} id=${open} onClose=${() => setOpen(null)} onChanged=${st.reload} footer=${adminFooter(canDo, (id) => { setOpen(null); setRedress(id); })} />` : null}
        ${redress ? html`<${RedressModal} id=${redress} onClose=${() => setRedress(null)} onDone=${st.reload} />` : null}
      </div>`;
    }}</${Async}>`}
  </div>`;
}

function BooksTab() {
  const st = useRpc('tax.admin.books', {}, []);
  const [filter, setFilter] = useState('all');
  const copy = (s) => { try { navigator.clipboard.writeText(s); toast('Copié.', 'ok'); } catch { toast(s); } };
  return html`<${Async} state=${st}>${(d) => html`<div class="col" style="gap:12px">
    <div class="grid c2"><${Stat} label="Comptabilités déposées" value=${`${d.deposited} / ${d.total}`} /><${Stat} label="Non déposées" value=${d.total - d.deposited} /></div>
    <${Tabs} value=${filter} onChange=${setFilter} tabs=${[{ id: 'all', label: 'Toutes' }, { id: 'yes', label: 'Déposées' }, { id: 'no', label: 'Manquantes' }]} />
    <${Card} flush><${Table} rowKey="job" rows=${d.list.filter((x) => filter === 'all' || (filter === 'yes') === !!x.book)} columns=${[
      { key: 'label', label: 'Entreprise' },
      { key: 'by', label: 'Déposée par', render: (x) => (x.book ? html`${x.book.set_name}<div class="faint" style="font-size:11px">${fmtDate(x.book.set_at)}</div>` : html`<${Badge}>Non déposée</${Badge}>`) },
      { key: 'url', label: 'Lien et identifiants', render: (x) => (x.book ? html`<${ExtLink} href=${x.book.url} />${x.book.login ? html`<div style="font-size:12px">Identifiant <code class="mono">${x.book.login}</code> <${Button} size="sm" kind="ghost" onClick=${() => copy(x.book.login)}>Copier</${Button}> · Mot de passe <code class="mono">${x.book.password}</code> <${Button} size="sm" kind="ghost" onClick=${() => copy(x.book.password)}>Copier</${Button}></div>` : html`<div class="faint" style="font-size:11px">Google Sheets</div>`}` : '—') },
    ]} /></${Card}>
  </div>`}</${Async}>`;
}

function DocsTab() {
  const session = useSession();
  const st = useRpc('fiscal.docs.sent', {}, []);
  const [form, setForm] = useState({ job: '', kind: 'reminder', title: '', url: '', body: '' });
  const [show, setShow] = useState(false);
  const [run, busy] = useAction();
  const canSend = can(session.role, 'mcca.docs');
  const set = (k) => (e) => setForm({ ...form, [k]: e.currentTarget.value });
  const send = async () => {
    if (form.job === '__all__' && !(await confirmDialog('Envoyer à toutes les entreprises ?', 'Le document sera déposé dans la boîte de chaque entreprise imposable.'))) return;
    const r = await run(() => rpc('fiscal.docs.send', form), 'Document envoyé.');
    if (r) { setShow(false); setForm({ job: '', kind: 'reminder', title: '', url: '', body: '' }); st.reload(); }
  };
  return html`<${Async} state=${st}>${(d) => html`<div class="col" style="gap:12px">
    <div class="row between"><span class="muted">${d.list.length} document(s) envoyé(s) · ${d.list.filter((x) => !x.read_at).length} non lu(s)</span>
      ${canSend ? html`<${Button} kind="primary" icon="send" onClick=${() => setShow(true)}>Nouveau document</${Button}>` : null}</div>
    <${Card} flush><${Table} rows=${d.list} maxHeight=${480} columns=${[
      { key: 'created_at', label: 'Date', render: (x) => fmtDateTime(x.created_at) },
      { key: 'job_label', label: 'Entreprise' }, { key: 'kind', label: 'Type', render: (x) => d.kinds[x.kind] || x.kind },
      { key: 'title', label: 'Titre' }, { key: 'sent_name', label: 'Expéditeur', render: (x) => html`${x.sent_name}<div class="faint" style="font-size:11px">${x.sent_service}</div>` },
      { key: 'read', label: 'Lu', render: (x) => (x.read_at ? html`<${Badge} tone="ok">Lu ${fmtDate(x.read_at)}</${Badge}>` : html`<${Badge} tone="warn">Non lu</${Badge}>`) }]} /></${Card}>
    ${show ? html`<${Modal} title="Envoyer un document à une entreprise" onClose=${() => setShow(false)} footer=${html`<${Button} onClick=${() => setShow(false)}>Annuler</${Button}><${Button} kind="primary" busy=${busy} onClick=${send}>Envoyer</${Button}>`}>
      <div class="col" style="gap:10px">
        <div class="grid c2">
          <${Field} label="Destinataire"><${Select} value=${form.job} onChange=${set('job')} placeholder="Choisir…" options=${[{ value: '__all__', label: 'Toutes les entreprises' }, ...d.companies.map((c) => ({ value: c.job, label: c.label }))]} /></${Field}>
          <${Field} label="Type"><${Select} value=${form.kind} onChange=${set('kind')} options=${Object.entries(d.kinds).filter(([k]) => k !== 'warrant').map(([value, label]) => ({ value, label }))} /></${Field}>
        </div>
        <${Field} label="Titre"><${Input} value=${form.title} maxlength="150" onInput=${set('title')} /></${Field}>
        <${Field} label="Lien PDF (https, facultatif)" hint=${d.allowedHosts ? `Hébergeurs autorisés : ${d.allowedHosts.join(', ')}` : 'Tout lien https.'}><${Input} value=${form.url} onInput=${set('url')} placeholder="https://…" /></${Field}>
        <${Field} label="Message"><${Textarea} rows="6" value=${form.body} onInput=${set('body')} /></${Field}>
      </div>
    </${Modal}>` : null}
  </div>`}</${Async}>`;
}

function RulesTab() {
  const st = useRpc('tax.rules', {}, []);
  const [form, setForm] = useState({ title: '', url: '', body: '', notify: false });
  const [run, busy] = useAction();
  const publish = async () => { if (await run(() => rpc('tax.rules.publish', form), 'Règles publiées.')) { setForm({ title: '', url: '', body: '', notify: false }); st.reload(); } };
  const withdraw = async () => { if (await confirmDialog('Retirer les règles publiées ?', '', { danger: true }) && await run(() => rpc('tax.rules.withdraw'), 'Règles retirées.')) st.reload(); };
  return html`<${Async} state=${st}>${(d) => html`<div class="grid c2" style="align-items:start">
    <${Card} title="Publier une nouvelle version">
      <div class="col" style="gap:10px">
        <${Field} label="Titre"><${Input} value=${form.title} maxlength="150" onInput=${(e) => setForm({ ...form, title: e.currentTarget.value })} /></${Field}>
        <${Field} label="Lien PDF (https)"><${Input} value=${form.url} onInput=${(e) => setForm({ ...form, url: e.currentTarget.value })} placeholder="https://…" /></${Field}>
        <${Field} label="Texte des règles"><${Textarea} rows="8" value=${form.body} onInput=${(e) => setForm({ ...form, body: e.currentTarget.value })} /></${Field}>
        <${Check} label="Prévenir toutes les entreprises (courrier « Notification »)" checked=${form.notify} onChange=${(c) => setForm({ ...form, notify: c })} />
        <div class="row end">${d.doc ? html`<${Button} kind="danger" onClick=${withdraw}>Retirer la version en vigueur</${Button}>` : null}<${Button} kind="primary" busy=${busy} onClick=${publish}>Publier</${Button}></div>
      </div>
    </${Card}>
    <${Card} title="Versions" flush><${Table} rows=${d.versions} empty="Aucune version publiée." columns=${[
      { key: 'version', label: 'V.' }, { key: 'title', label: 'Titre', render: (r) => html`${r.title}${r.url ? html` · <${ExtLink} href=${r.url}>PDF</${ExtLink}>` : null}` },
      { key: 'at', label: 'Publiée', render: (r) => html`${fmtDate(r.at)}<div class="faint" style="font-size:11px">${r.published_name}</div>` },
      { key: 'active', label: '', render: (r) => (r.active ? html`<${Badge} tone="ok">En vigueur</${Badge}>` : html`<${Badge}>Archivée</${Badge}>`) }]} /></${Card}>
  </div>`}</${Async}>`;
}

function TaxationApp({ params = {} }) {
  const session = useSession();
  const [tab, setTab] = useState(params.tab || 'week');
  const [week, setWeek] = useState(params.week || null);
  const [job, setJob] = useState(params.job || null);
  useEffect(() => { if (params.tab) setTab(params.tab); if (params.job) { setJob(params.job); setTab('company'); } }, [params.tab, params.job]);
  const tabs = [{ id: 'week', label: 'Par semaine' }, { id: 'company', label: 'Par entreprise' }, { id: 'books', label: 'Comptabilités' },
    can(session.role, ['mcca.docs', 'mcca.view']) && { id: 'docs', label: 'Courriers' }, can(session.role, 'mcca.docs') && { id: 'rules', label: 'Règles en vigueur' },
    { id: 'scale', label: 'Barème' }].filter(Boolean);
  return html`<${Page} title="Fiscalité" sub="Déclarations, paiements, majorations et redressements des entreprises">
    <${Tabs} tabs=${tabs} value=${tab} onChange=${setTab} />
    <div style="height:12px"></div>
    ${tab === 'week' ? html`<${WeekTab} week=${week} setWeek=${setWeek} onCompany=${(j) => { setJob(j); setTab('company'); }} />` : null}
    ${tab === 'company' ? html`<${CompanyTab} job=${job} setJob=${setJob} />` : null}
    ${tab === 'books' ? html`<${BooksTab} />` : null}
    ${tab === 'docs' ? html`<${DocsTab} />` : null}
    ${tab === 'rules' ? html`<${RulesTab} />` : null}
    ${tab === 'scale' ? html`<${ScaleRequests} />` : null}
  </${Page}>`;
}

// ---------------------------------------------------------------------------------------------
// Associations
// ---------------------------------------------------------------------------------------------
function AssocForm({ a, roles, onClose, onDone }) {
  const [name, setName] = useState(a ? a.name : '');
  const [description, setDescription] = useState(a ? a.description : '');
  const [leaders, setLeaders] = useState(a ? a.leaders || [] : []);
  const [q, setQ] = useState('');
  const found = useRpc(q.length >= 2 ? 'people.search' : null, { q }, [q]);
  const [run, busy] = useAction();
  const save = async () => { if (await run(() => rpc('fiscal.assoc.save', { id: a ? a.id : undefined, name, description, leaders: leaders.map((l) => ({ identifier: l.identifier, role: l.role })) }), 'Association enregistrée.')) { onDone(); onClose(); } };
  return html`<${Modal} title=${a ? `Modifier — ${a.name}` : 'Nouvelle association'} onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}><${Button} kind="primary" busy=${busy} onClick=${save}>Enregistrer</${Button}>`}>
    <div class="col" style="gap:10px">
      <${Field} label="Nom"><${Input} value=${name} maxlength="100" onInput=${(e) => setName(e.currentTarget.value)} /></${Field}>
      <${Field} label="Objet (facultatif)"><${Textarea} rows="2" maxlength="500" value=${description} onInput=${(e) => setDescription(e.currentTarget.value)} /></${Field}>
      <${Field} label="Dirigeants" hint="Un don d'une entreprise dont la direction dirige l'association n'est pas déductible.">
        <div class="col" style="gap:6px">
          ${leaders.map((l, i) => html`<div class="row"><span class="grow">${l.name}</span>
            <${Select} value=${l.role} style="width:180px" onChange=${(e) => setLeaders(leaders.map((x, j) => (j === i ? { ...x, role: e.currentTarget.value } : x)))} options=${roles} />
            <${Button} size="sm" kind="ghost" icon="trash" onClick=${() => setLeaders(leaders.filter((_, j) => j !== i))} /></div>`)}
          <${SearchInput} value=${q} onInput=${setQ} placeholder="Ajouter un citoyen (nom)…" />
          ${q.length >= 2 && found.data ? html`<div class="list">${found.data.filter((c) => !leaders.some((l) => l.identifier === c.identifier)).slice(0, 6).map((c) => html`<div class="item" onClick=${() => { setLeaders([...leaders, { identifier: c.identifier, name: c.name, role: roles[0] }]); setQ(''); }}>${c.name} <span class="faint">${c.dob || ''}</span></div>`)}</div>` : null}
        </div>
      </${Field}>
    </div>
  </${Modal}>`;
}

function AssociationsApp() {
  const st = useRpc('fiscal.assoc.list', {}, []);
  const [edit, setEdit] = useState(null);
  const [sel, setSel] = useState(null);
  const dons = useRpc(sel ? 'fiscal.assoc.donations' : null, { id: sel }, [sel]);
  const [run] = useAction();
  return html`<${Page} title="Associations" sub="Bénéficiaires de dons déductibles et leurs dirigeants"
    actions=${st.data && st.data.canEdit ? html`<${Button} kind="primary" icon="plus" onClick=${() => setEdit({})}>Nouvelle association</${Button}>` : null}>
    <${Async} state=${st}>${(d) => html`<div class="col" style="gap:12px">
      <${Card} flush><${Table} rows=${d.list} selected=${sel} onRow=${(a) => setSel(a.id)} empty="Aucune association." columns=${[
        { key: 'name', label: 'Association', render: (a) => html`<b>${a.name}</b>${a.description ? html`<div class="faint" style="font-size:11.5px">${a.description}</div>` : null}` },
        { key: 'leaders', label: 'Dirigeants', render: (a) => ((a.leaders || []).length ? a.leaders.map((l) => `${l.name} (${l.role})`).join(', ') : '—') },
        { key: 'total', label: 'Dons reçus', num: true, render: (a) => html`${fmtMoney(a.stats.total)}<div class="faint" style="font-size:11px">${a.stats.donors} entreprise(s)</div>` },
        { key: 'kept', label: 'Déduits', num: true, render: (a) => fmtMoney(a.stats.kept) },
        { key: 'active', label: 'État', render: (a) => (a.active ? html`<${Badge} tone="ok">Active</${Badge}>` : html`<${Badge}>Inactive</${Badge}>`) },
        { key: 'act', label: '', render: (a) => (d.canEdit ? html`<div class="row" style="gap:4px" onClick=${(e) => e.stopPropagation()}>
          <${Button} size="sm" kind="ghost" icon="pen" onClick=${() => setEdit(a)} />
          <${Button} size="sm" kind="ghost" onClick=${() => run(() => rpc('fiscal.assoc.setActive', { id: a.id, active: !a.active }), a.active ? 'Association désactivée.' : 'Association activée.').then(st.reload)}>${a.active ? 'Désactiver' : 'Activer'}</${Button}>
          <${Button} size="sm" kind="ghost" icon="trash" onClick=${async () => { if (await confirmDialog(`Supprimer « ${a.name} » ?`, 'Les déclarations passées gardent le nom de l\'association.', { danger: true })) run(() => rpc('fiscal.assoc.remove', { id: a.id }), 'Association supprimée.').then(st.reload); }} />
        </div>` : null) },
      ]} /></${Card}>
      ${sel ? html`<${Card} title="Dons reçus"><${Async} state=${dons} empty="Aucun don déclaré.">${(rows) => html`<${Table} rows=${rows} columns=${[
        { key: 'week', label: 'Semaine', render: (r) => weekLabel(r.week) }, { key: 'job_label', label: 'Entreprise' },
        { key: 'donation', label: 'Don', num: true, render: (r) => fmtMoney(r.donation) }, { key: 'kept', label: 'Déduit', num: true, render: (r) => fmtMoney(r.kept) },
        { key: 'linked', label: '', render: (r) => (r.linked ? html`<${Badge} tone="warn">Lié à la direction</${Badge}>` : null) }]} />`}</${Async}></${Card}>` : null}
      ${edit ? html`<${AssocForm} a=${edit.id ? edit : null} roles=${d.roles} onClose=${() => setEdit(null)} onDone=${st.reload} />` : null}
    </div>`}</${Async}>
  </${Page}>`;
}

// ---------------------------------------------------------------------------------------------
// Trésorerie & mouvements
// ---------------------------------------------------------------------------------------------
function Overview() {
  const st = useRpc('fiscal.treasury.overview', {}, []);
  return html`<${Async} state=${st}>${(d) => html`<div class="col" style="gap:12px">
    <div class="grid c4">
      <${Stat} label="Solde de la trésorerie" value=${d.balance === null ? '—' : fmtMoney(d.balance)} tone="gold" hint=${`Compte « ${d.treasury} »`} />
      <${Stat} label="Recettes fiscales (60 j)" value=${fmtMoney(d.totals.taxIn)} tone="ok" />
      <${Stat} label="Impôts restant dus" value=${fmtMoney(d.open.due)} hint=${`${d.open.count} déclaration(s)`} tone=${d.open.due ? 'warn' : ''} />
      <${Stat} label="Subventions versées (60 j)" value=${fmtMoney(d.totals.subsidies)} hint=${`${d.subsidies.active} en cours · ${fmtMoney(d.subsidies.weekly)}/sem.`} />
    </div>
    <${Card} title="Flux par semaine"><${LineChart} labels=${d.weeks.map((w) => weekShort(w.week))} format=${fmtMoney} series=${[
      { label: 'Impôts encaissés', values: d.weeks.map((w) => w.taxIn) }, { label: 'Amendes', values: d.weeks.map((w) => w.fines) },
      { label: 'Subventions versées', values: d.weeks.map((w) => w.subsidies) }, { label: 'Recettes de la ville', values: d.weeks.map((w) => w.externalIn), dashed: true }]} /></${Card}>
    <div class="grid c2" style="align-items:start">
      <${Card} title="Répartition (60 jours)"><${BarChart} format=${fmtMoney} items=${[
        { label: 'Impôts', value: d.totals.taxIn }, { label: 'Amendes', value: d.totals.fines }, { label: 'Autres encaissements', value: d.totals.otherIn },
        { label: 'Recettes de la ville', value: d.totals.externalIn }, { label: 'Subventions', value: -d.totals.subsidies },
        { label: 'Autres décaissements', value: -(d.totals.otherOut + d.totals.externalOut) }]} /></${Card}>
      <${Card} title=${`Retards et procédures (${d.lateCount})`} flush><${Table} rows=${d.late} empty="Aucun retard." columns=${[
        { key: 'job_label', label: 'Entreprise' }, { key: 'week', label: 'Semaine', render: (x) => weekShort(x.week) },
        { key: 'due', label: 'Dû', num: true, render: (x) => fmtMoney(x.due) },
        { key: 'f', label: '', render: (x) => html`${x.missing ? html`<${Badge} tone="bad">Non déclaré</${Badge}>` : null}${x.procedure ? html` <${Badge} tone="bad">Procédure</${Badge}>` : null}${Number(x.redress) ? html` <${Badge} tone="warn">Redressement</${Badge}>` : null}` }]} /></${Card}>
    </div>
    <${Card} title="Déclarations par semaine" flush><${Table} rowKey="week" rows=${d.weeks.slice().reverse()} columns=${[
      { key: 'week', label: 'Semaine', render: (w) => weekLabel(w.week) }, { key: 'declared', label: 'Déclarées', num: true },
      { key: 'missing', label: 'Défauts', num: true }, { key: 'paid', label: 'Réglées', num: true },
      { key: 'taxDue', label: 'Impôt établi', num: true, render: (w) => fmtMoney(w.taxDue) }, { key: 'open', label: 'Reste dû', num: true, render: (w) => fmtMoney(w.open) },
      { key: 'taxIn', label: 'Encaissé', num: true, render: (w) => fmtMoney(w.taxIn) }]} /></${Card}>
  </div>`}</${Async}>`;
}

function Ledger() {
  const [days, setDays] = useState('60');
  const [kind, setKind] = useState('');
  const st = useRpc('fiscal.treasury.ledger', { days: Number(days) }, [days]);
  return html`<${Async} state=${st}>${(d) => {
    const rows = d.list.filter((m) => !kind || m.kind === kind);
    const kinds = [...new Map(d.list.map((m) => [m.kind, m.kindLabel])).entries()];
    return html`<div class="col" style="gap:12px">
      <div class="row wrap">
        <${Select} value=${days} onChange=${(e) => setDays(e.currentTarget.value)} options=${[{ value: '7', label: '7 jours' }, { value: '30', label: '30 jours' }, { value: '60', label: '60 jours' }, { value: '180', label: '180 jours' }]} />
        <${Select} value=${kind} onChange=${(e) => setKind(e.currentTarget.value)} placeholder="Tous les mouvements" options=${kinds.map(([value, label]) => ({ value, label }))} />
        <span class="muted">Entrées ${fmtMoney(rows.filter((m) => m.amount > 0).reduce((s, m) => s + m.amount, 0))} · Sorties ${fmtMoney(rows.filter((m) => m.amount < 0).reduce((s, m) => s - m.amount, 0))}</span>
      </div>
      <${Card} flush><${Table} rows=${rows} maxHeight=${520} empty="Aucun mouvement sur la période." columns=${[
        { key: 'at', label: 'Date', render: (m) => fmtDateTime(m.at) }, { key: 'kindLabel', label: 'Type', render: (m) => html`<${Badge} tone=${m.amount > 0 ? 'ok' : 'warn'}>${m.kindLabel}</${Badge}>` },
        { key: 'label', label: 'Contrepartie' }, { key: 'detail', label: 'Détail', render: (m) => html`<span class="muted" style="font-size:12px">${m.detail}</span>` },
        { key: 'amount', label: 'Montant', num: true, render: (m) => html`<b class=${m.amount > 0 ? 'ok' : 'bad'}>${m.amount > 0 ? '+' : '−'} ${fmtMoney(Math.abs(m.amount))}</b>` }]} /></${Card}>
    </div>`;
  }}</${Async}>`;
}

function Subsidies() {
  const st = useRpc('fiscal.subsidies.list', {}, []);
  const [run, busy] = useAction();
  const stop = async (s) => {
    const reason = await confirmDialog(`Arrêter la subvention ${s.number} ?`, `${s.job_label} ne recevra plus de versement.`, { danger: true, okLabel: 'Arrêter', input: { label: 'Motif', required: true } });
    if (reason && await run(() => rpc('fiscal.subsidies.stop', { id: s.id, reason }), 'Subvention arrêtée.')) st.reload();
  };
  const STATUS = { active: ['En cours', 'ok'], done: ['Terminée', ''], stopped: ['Arrêtée', 'bad'] };
  return html`<${Async} state=${st}>${(d) => html`<div class="col" style="gap:12px">
    <div class="alert">Les subventions sont instruites par le M.C.C.A et <b>validées par le Gouverneur</b> (application Subventions) ; elles sont ensuite versées ici chaque semaine depuis la trésorerie${d.balance !== null ? ` (solde actuel ${fmtMoney(d.balance)})` : ''}.</div>
    <${Card} flush><${Table} rows=${d.list} empty="Aucune subvention." columns=${[
      { key: 'number', label: 'N°' }, { key: 'job_label', label: 'Entreprise' },
      { key: 'amount', label: 'Par semaine', num: true, render: (s) => fmtMoney(s.amount) },
      { key: 'paid', label: 'Versements', render: (s) => `${s.paid_weeks}${s.weeks ? ` / ${s.weeks}` : ''}` },
      { key: 'total_paid', label: 'Total versé', num: true, render: (s) => fmtMoney(s.total_paid) },
      { key: 'next', label: 'Prochain', render: (s) => (s.status === 'active' ? weekShort(s.next_week) : '—') },
      { key: 'status', label: 'État', render: (s) => html`<${Badge} tone=${(STATUS[s.status] || [])[1]}>${(STATUS[s.status] || [s.status])[0]}</${Badge}>${s.last_error && s.status === 'active' ? html`<div class="bad" style="font-size:11px">${s.last_error}</div>` : null}` },
      { key: 'act', label: '', render: (s) => (d.canAdmin && s.status === 'active' ? html`<div class="row" style="gap:4px">
        ${s.last_error ? html`<${Button} size="sm" busy=${busy} onClick=${() => run(() => rpc('fiscal.subsidies.retry', { id: s.id }), 'Nouvelle tentative lancée.').then(st.reload)}>Relancer</${Button}>` : null}
        <${Button} size="sm" kind="danger" onClick=${() => stop(s)}>Arrêter</${Button}></div>` : null) },
    ]} /></${Card}>
    <${Card} title="Derniers versements" flush><${Table} rows=${d.payments} empty="Aucun versement." columns=${[
      { key: 'created_at', label: 'Date', render: (p) => fmtDateTime(p.paid_at || p.created_at) }, { key: 'job_label', label: 'Entreprise' },
      { key: 'week', label: 'Semaine', render: (p) => weekShort(p.week) }, { key: 'amount', label: 'Montant', num: true, render: (p) => fmtMoney(p.amount) },
      { key: 'status', label: 'État', render: (p) => html`<${Badge} tone=${p.status === 'paid' ? 'ok' : p.status === 'failed' ? 'bad' : 'info'}>${p.status === 'paid' ? 'Versé' : p.status === 'failed' ? `Échec : ${p.error || ''}` : 'En cours'}</${Badge}>` }]} /></${Card}>
  </div>`}</${Async}>`;
}

function TreasuryApp({ params = {} }) {
  const [tab, setTab] = useState(params.tab || 'overview');
  useEffect(() => { if (params.tab) setTab(params.tab); }, [params.tab]);
  return html`<${Page} title="Trésorerie & mouvements" sub="Solde de l'État, recettes fiscales, amendes, subventions">
    <${Tabs} value=${tab} onChange=${setTab} tabs=${[{ id: 'overview', label: "Vue d'ensemble" }, { id: 'ledger', label: 'Registre des mouvements' }, { id: 'subsidies', label: 'Subventions en cours' }]} />
    <div style="height:12px"></div>
    ${tab === 'overview' ? html`<${Overview} />` : tab === 'ledger' ? html`<${Ledger} />` : html`<${Subsidies} />`}
  </${Page}>`;
}

export { TaxationApp, AssociationsApp, TreasuryApp, RulesList, ScaleView };
