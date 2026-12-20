// Barème fiscal : propositions du M.C.C.A (onglet Barème de Fiscalité) et validation du Gouverneur (gov.taxsettings).
import {
  html, useState, Page, Card, Button, Badge, Field, Input, Select, Textarea, Check, Empty, Async, Modal, Table,
  rpc, useRpc, useAction, confirmDialog, fmtMoney, fmtDateTime, ScaleView, RulesList, DAYS, pct,
} from './shared.js';

const REQ_STATUS = { pending: ['En attente du Gouverneur', 'warn'], accepted: ['Validé', 'ok'], refused: ['Refusé', 'bad'], cancelled: ['Retiré', ''] };
const asScale = (r) => ({ day: r.day, mode: r.mode, rate: r.rate, brackets: r.brackets || [], lateFee: r.late_fee, missingFine: r.missing_fine });

/** Formulaire de proposition, prérempli avec le barème en vigueur. */
function ProposeForm({ current, onClose, onDone }) {
  const [f, setF] = useState({
    day: String(current.day), mode: current.mode, rate: String(Math.round(current.rate * 10000) / 100),
    brackets: (current.brackets || []).map((b) => ({ upto: b.upto === null || b.upto === undefined ? '' : String(b.upto), rate: String(b.rate) })),
    late: current.lateFee ? { firstRate: String(current.lateFee.firstRate), dailyRate: String(current.lateFee.dailyRate), maxRate: String(current.lateFee.maxRate) } : { firstRate: '5', dailyRate: '7', maxRate: '30' },
    miss: { enabled: current.missingFine ? current.missingFine.enabled !== false : true, perDay: String((current.missingFine || {}).perDay ?? 5000), maxDays: (current.missingFine || {}).maxDays ? String(current.missingFine.maxDays) : '', procedureAfter: String((current.missingFine || {}).procedureAfter ?? 7) },
    reason: '',
  });
  const [run, busy] = useAction();
  const set = (k, v) => setF({ ...f, [k]: v });
  const setB = (i, k, v) => set('brackets', f.brackets.map((b, j) => (j === i ? { ...b, [k]: v } : b)));
  const submit = async () => {
    const payload = {
      day: Number(f.day), mode: f.mode, rate: f.rate, reason: f.reason,
      brackets: f.brackets.map((b, i) => ({ upto: i === f.brackets.length - 1 ? null : b.upto, rate: b.rate })),
      lateFee: f.late, missingFine: f.miss,
    };
    if (await run(() => rpc('tax.scale.propose', payload), 'Proposition transmise au Gouverneur.')) { onDone(); onClose(); }
  };
  return html`<${Modal} title="Proposer un nouveau barème" wide onClose=${onClose} footer=${html`<${Button} onClick=${onClose}>Annuler</${Button}><${Button} kind="primary" busy=${busy} disabled=${f.reason.trim().length < 10} onClick=${submit}>Transmettre au Gouverneur</${Button}>`}>
    <div class="col" style="gap:12px">
      <div class="grid c3">
        <${Field} label="Jour de déclaration"><${Select} value=${f.day} onChange=${(e) => set('day', e.currentTarget.value)} options=${[1, 2, 3, 4, 5, 6, 7].map((d) => ({ value: String(d), label: DAYS[d] }))} /></${Field}>
        <${Field} label="Mode de calcul"><${Select} value=${f.mode} onChange=${(e) => set('mode', e.currentTarget.value)} options=${[{ value: 'flat', label: 'Taux unique' }, { value: 'progressive', label: 'Barème progressif' }]} /></${Field}>
        <${Field} label="Taux unique (%)"><${Input} value=${f.rate} inputmode="decimal" onInput=${(e) => set('rate', e.currentTarget.value)} /></${Field}>
      </div>
      <${Field} label="Tranches du barème progressif (taux en %)" hint="Chaque tranche est taxée à son taux ; la dernière n'a pas de plafond.">
        <div class="col" style="gap:6px">${f.brackets.map((b, i) => html`<div class="row">
          <span class="faint" style="width:70px">Tranche ${i + 1}</span>
          ${i < f.brackets.length - 1 ? html`<${Input} style="max-width:180px" placeholder="Plafond ($)" value=${b.upto} onInput=${(e) => setB(i, 'upto', e.currentTarget.value)} />` : html`<span style="width:180px" class="muted">Au-delà</span>`}
          <${Input} style="max-width:110px" placeholder="Taux %" value=${b.rate} onInput=${(e) => setB(i, 'rate', e.currentTarget.value)} />
          ${f.brackets.length > 1 ? html`<${Button} size="sm" kind="ghost" icon="trash" onClick=${() => set('brackets', f.brackets.filter((_, j) => j !== i))} />` : null}
        </div>`)}
        ${f.brackets.length < 10 ? html`<div><${Button} size="sm" icon="plus" onClick=${() => set('brackets', [...f.brackets.slice(0, -1), { upto: '', rate: '' }, f.brackets[f.brackets.length - 1] || { upto: '', rate: '0' }])}>Ajouter une tranche</${Button}></div>` : null}</div>
      </${Field}>
      <div class="grid c3">
        <${Field} label="Majoration J+1 (%)"><${Input} value=${f.late.firstRate} onInput=${(e) => set('late', { ...f.late, firstRate: e.currentTarget.value })} /></${Field}>
        <${Field} label="Puis par jour (%)"><${Input} value=${f.late.dailyRate} onInput=${(e) => set('late', { ...f.late, dailyRate: e.currentTarget.value })} /></${Field}>
        <${Field} label="Plafond (%)"><${Input} value=${f.late.maxRate} onInput=${(e) => set('late', { ...f.late, maxRate: e.currentTarget.value })} /></${Field}>
      </div>
      <div class="grid c3">
        <${Field} label="Amende de non-déclaration ($/jour)"><${Input} value=${f.miss.perDay} onInput=${(e) => set('miss', { ...f.miss, perDay: e.currentTarget.value })} /></${Field}>
        <${Field} label="Plafond (jours, vide = aucun)"><${Input} value=${f.miss.maxDays} onInput=${(e) => set('miss', { ...f.miss, maxDays: e.currentTarget.value })} /></${Field}>
        <${Field} label="Procédure après (jours)"><${Input} value=${f.miss.procedureAfter} onInput=${(e) => set('miss', { ...f.miss, procedureAfter: e.currentTarget.value })} /></${Field}>
      </div>
      <${Check} label="Amende de non-déclaration active" checked=${f.miss.enabled} onChange=${(c) => set('miss', { ...f.miss, enabled: c })} />
      <${Field} label="Motif de la proposition (transmis au Gouverneur)"><${Textarea} rows="3" value=${f.reason} onInput=${(e) => set('reason', e.currentTarget.value)} /></${Field}>
    </div>
  </${Modal}>`;
}

/** Comparaison ancien / proposé. */
function Compare({ r }) {
  return html`<div class="grid c2" style="align-items:start">
    <div><div class="card-title">Barème actuel (au dépôt)</div>${r.previous ? html`<div class="col" style="gap:8px"><${ScaleView} s=${r.previous} compact /><${RulesList} s=${r.previous} /></div>` : html`<span class="faint">—</span>`}</div>
    <div><div class="card-title gold">Barème proposé</div><div class="col" style="gap:8px"><${ScaleView} s=${asScale(r)} compact /><${RulesList} s=${asScale(r)} /></div></div>
  </div>`;
}

/** Liste des propositions + barème en vigueur (M.C.C.A et Gouverneur). */
export function ScaleRequests({ governor }) {
  const st = useRpc('tax.scale.list', {}, []);
  const [show, setShow] = useState(false);
  const [sel, setSel] = useState(null);
  const [run, busy] = useAction();
  const decide = async (r, accept) => {
    const decision = await confirmDialog(accept ? `Valider le barème ${r.number} ?` : `Refuser le barème ${r.number} ?`,
      accept ? 'Il s\'appliquera immédiatement aux prochaines déclarations.' : '', { danger: !accept, okLabel: accept ? 'Valider' : 'Refuser', input: { label: accept ? 'Observation (facultatif)' : 'Motif du refus', required: !accept } });
    if (decision === null || decision === false) return;
    if (await run(() => rpc('tax.scale.decide', { id: r.id, accept, decision: decision || '' }), accept ? 'Barème validé et en vigueur.' : 'Proposition refusée.')) { setSel(null); st.reload(); }
  };
  const cancel = async (r) => { if (await confirmDialog('Retirer cette proposition ?') && await run(() => rpc('tax.scale.cancel', { id: r.id }), 'Proposition retirée.')) { setSel(null); st.reload(); } };
  return html`<${Async} state=${st}>${(d) => {
    const cur = { ...d.current, donationCap: d.donationCap };
    const pending = d.requests.filter((r) => r.status === 'pending');
    return html`<div class="col" style="gap:12px">
      ${governor && !pending.length ? html`<div class="alert ok">Aucune proposition de barème en attente de votre validation.</div>` : null}
      ${pending.map((r) => html`<${Card} title=${`${r.number} — en attente de validation`} actions=${html`<${Badge} tone="warn">À valider</${Badge}>`}>
        <div class="col" style="gap:10px">
          <div class="muted">Proposé par <b>${r.requested_name}</b> le ${fmtDateTime(r.created_at)}. Motif : ${r.reason}</div>
          <${Compare} r=${r} />
          <div class="row end">
            ${d.can.propose && !d.can.decide ? html`<${Button} onClick=${() => cancel(r)}>Retirer</${Button}>` : null}
            ${d.can.decide ? html`<${Button} kind="danger" busy=${busy} onClick=${() => decide(r, false)}>Refuser</${Button}><${Button} kind="primary" busy=${busy} onClick=${() => decide(r, true)}>Valider</${Button}>` : null}
          </div>
        </div>
      </${Card}>`)}
      <div class="grid c2" style="align-items:start">
        <${Card} title="Barème en vigueur" actions=${d.can.propose && !pending.length ? html`<${Button} size="sm" kind="primary" icon="pen" onClick=${() => setShow(true)}>Proposer un changement</${Button}>` : null}>
          <div class="col" style="gap:10px"><${ScaleView} s=${cur} /><${RulesList} s=${cur} /></div>
        </${Card}>
        <${Card} title="Historique des propositions" flush><${Table} rows=${d.requests} onRow=${setSel} empty="Aucune proposition." columns=${[
          { key: 'number', label: 'N°' }, { key: 'created_at', label: 'Date', render: (r) => fmtDateTime(r.created_at) },
          { key: 'mode', label: 'Proposition', render: (r) => (r.mode === 'flat' ? `Taux unique ${pct(r.rate)}` : 'Barème progressif') },
          { key: 'status', label: 'Décision', render: (r) => html`<${Badge} tone=${(REQ_STATUS[r.status] || [])[1]}>${(REQ_STATUS[r.status] || [r.status])[0]}</${Badge}>` }]} /></${Card}>
      </div>
      ${show ? html`<${ProposeForm} current=${d.current} onClose=${() => setShow(false)} onDone=${st.reload} />` : null}
      ${sel ? html`<${Modal} title=${`Proposition ${sel.number}`} wide onClose=${() => setSel(null)}>
        <div class="col" style="gap:10px">
          <div class="muted">Proposée par ${sel.requested_name} le ${fmtDateTime(sel.created_at)} — ${sel.reason}</div>
          ${sel.decided_name ? html`<div class="alert">${(REQ_STATUS[sel.status] || [sel.status])[0]} par ${sel.decided_name} le ${fmtDateTime(sel.decided_at)}${sel.decision ? ` : ${sel.decision}` : ''}</div>` : null}
          <${Compare} r=${sel} />
        </div>
      </${Modal}>` : null}
    </div>`;
  }}</${Async}>`;
}

export function GovTaxSettingsApp() {
  return html`<${Page} title="Barème fiscal" sub="Validation des propositions du M.C.C.A — Pôle finance"><${ScaleRequests} governor /></${Page}>`;
}
