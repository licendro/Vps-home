// Composants partagés des apps fiscales. Le calcul vient de core/modules/fiscal/assess.js (le même que le serveur).
import {
  html, useState, useMemo, Field, Input, Select, Badge, KV, Table, fmtMoney, fmtDate, fmtDateTime, ExtLink, Button, Modal, rpc, useAction, useRpc, Async,
} from '../../ui/kit.js';
import {
  assessTax, amountDue, bracketRows, weekLabel, DAYS, TAX_STATUS, taxStatusKey,
} from '../../../../core/modules/fiscal/assess.js';
import { ProjectButton } from '../devices/project.js';

export * from '../../ui/kit.js';
export { assessTax, amountDue, bracketRows, weekLabel, DAYS, ProjectButton };

export const pct = (r, d = 2) => `${(Math.round((Number(r) || 0) * 100 * 10 ** d) / 10 ** d).toLocaleString('fr-FR')} %`;
export const isInt = (s) => /^\d+$/.test(String(s ?? '').trim());
export const weekShort = (w) => (w ? `${w.slice(8, 10)}/${w.slice(5, 7)}` : '—');

/** Badge d'état d'une déclaration. */
export function TaxStatus({ d }) {
  if (!d) return html`<${Badge} tone="bad">Non déclaré</${Badge}>`;
  const k = taxStatusKey(d);
  if (k === 'missing') return html`<${Badge} tone="bad">Non déclaré${Number(d.surcharge) ? ` · ${fmtMoney(d.surcharge)}` : ''}</${Badge}>`;
  if (k === 'missing_paid') return html`<${Badge} tone="warn">Amende payée, à déclarer</${Badge}>`;
  const [label, tone] = TAX_STATUS[d.status] || [d.status, ''];
  return html`<span class="row" style="gap:5px">
    <${Badge} tone=${tone}>${d.status === 'declared' && d.base_paid ? 'Redressement à payer' : label}</${Badge}>
    ${d.procedure_flag ? html`<${Badge} tone="bad">Procédure</${Badge}>` : null}
    ${d.late ? html`<${Badge} tone="warn">Tardive</${Badge}>` : null}
  </span>`;
}

/** Barème en vigueur (taux unique ou tranches). */
export function ScaleView({ s, compact }) {
  if (!s) return null;
  if (s.mode !== 'progressive') {
    return html`<div class="row between"><span>Taux unique sur le bénéfice imposable</span><b class="num gold">${pct(s.rate)}</b></div>`;
  }
  return html`<div class="col" style="gap:6px">
    <${Table} rows=${bracketRows(s.brackets).map((b, i) => ({ id: i, ...b }))} columns=${[
      { key: 'from', label: 'Tranche de bénéfice', render: (b) => (b.to === null ? `Au-delà de ${fmtMoney(b.from)}` : `${fmtMoney(b.from)} à ${fmtMoney(b.to)}`) },
      { key: 'rate', label: 'Taux', num: true, render: (b) => `${b.rate} %` },
    ]} />
    ${compact ? null : html`<div class="faint" style="font-size:12px">Barème progressif : chaque tranche de bénéfice imposable est taxée à son propre taux.</div>`}
  </div>`;
}

/** Règles annexes : jour, majorations, amende, dons. */
export function RulesList({ s }) {
  if (!s) return null;
  const lf = s.lateFee, mf = s.missingFine;
  return html`<${KV} items=${[
    ['Jour de déclaration', html`Chaque <b>${DAYS[s.day]}</b>, pour la semaine écoulée`],
    lf ? ['Retard de paiement', `+${lf.firstRate} % le lendemain, puis +${lf.dailyRate} % par jour (plafond ${lf.maxRate} %)`] : ['Retard de paiement', 'Aucune majoration'],
    mf && mf.enabled !== false ? ['Défaut de déclaration', `${fmtMoney(mf.perDay)} par jour de retard${mf.maxDays ? ` (${mf.maxDays} jours max.)` : ''}, procédure après ${mf.procedureAfter} jours`] : ['Défaut de déclaration', 'Pas d\'amende'],
    ['Dons aux associations', `Déductibles dans la limite de ${pct(s.donationCap ?? 0.6, 0)} du bénéfice avant don ; jamais si l'association est dirigée par la direction de l'entreprise`],
  ]} />`;
}

/**
 * Formulaire des 4 champs (CA, charges, dont non déductibles, don) avec calcul en direct.
 *   value = { revenue, charges, nondeductible, assoc, donation } (chaînes) ; onChange(value)
 */
export function DeclFields({ value, onChange, associations = [], terms, donationCap, disabled }) {
  const set = (k) => (e) => onChange({ ...value, [k]: e.currentTarget.value });
  const ndErr = isInt(value.nondeductible) && isInt(value.charges) && Number(value.nondeductible) > Number(value.charges) ? 'Ne peut pas dépasser le total des charges.' : null;
  const bad = (k) => (value[k] !== '' && value[k] !== undefined && !isInt(value[k]) ? 'Nombre entier positif uniquement.' : null);
  return html`<div class="col" style="gap:10px">
    <div class="grid c3">
      <${Field} label="Chiffre d'affaires ($)" error=${bad('revenue')}><${Input} inputmode="numeric" value=${value.revenue} onInput=${set('revenue')} placeholder="0" disabled=${disabled} /></${Field}>
      <${Field} label="Total des charges ($)" error=${bad('charges')}><${Input} inputmode="numeric" value=${value.charges} onInput=${set('charges')} placeholder="0" disabled=${disabled} /></${Field}>
      <${Field} label="Dont non déductibles ($)" error=${bad('nondeductible') || ndErr}><${Input} inputmode="numeric" value=${value.nondeductible} onInput=${set('nondeductible')} placeholder="0" disabled=${disabled} /></${Field}>
    </div>
    <div class="grid c2">
      <${Field} label="Don à une association (facultatif)">
        <${Select} value=${value.assoc || ''} onChange=${set('assoc')} disabled=${disabled || !associations.length} placeholder=${associations.length ? 'Aucun don' : 'Aucune association disponible'}
          options=${associations.map((a) => ({ value: a.id, label: `${a.name}${a.active === false ? ' (inactive)' : ''}${a.linked ? ' — don non déductible' : ''}` }))} />
      </${Field}>
      <${Field} label="Montant du don ($)" error=${bad('donation')} hint=${`Déductible jusqu'à ${pct(donationCap ?? 0.6, 0)} du bénéfice avant don.`}>
        <${Input} inputmode="numeric" value=${value.donation} onInput=${set('donation')} placeholder="0" disabled=${disabled || !value.assoc} />
      </${Field}>
    </div>
  </div>`;
}

/** Lecture du formulaire : { a } ou { error } (mêmes contrôles que le serveur). */
export function readDecl(v, associations = []) {
  const raw = { revenue: String(v.revenue ?? '').trim(), charges: String(v.charges ?? '').trim(), nondeductible: String(v.nondeductible ?? '').trim() || '0', donation: String(v.donation ?? '').trim() || '0' };
  if (!raw.revenue || !raw.charges) return { error: "Renseignez le chiffre d'affaires et le total des charges." };
  if (![raw.revenue, raw.charges, raw.nondeductible, raw.donation].every(isInt)) return { error: 'Montants invalides : nombres entiers positifs uniquement.' };
  const a = { revenue: Number(raw.revenue), charges: Number(raw.charges), nondeductible: Number(raw.nondeductible), donation: Number(raw.donation), assoc: v.assoc || null };
  if (a.nondeductible > a.charges) return { error: 'Les charges non déductibles ne peuvent pas dépasser le total des charges.' };
  if (a.donation > 0 && !a.assoc) return { error: "Choisissez l'association bénéficiaire du don." };
  if (!a.assoc) a.donation = 0;
  const assoc = associations.find((x) => x.id === a.assoc);
  return { a, linked: !!(assoc && assoc.linked), assocName: assoc ? assoc.name : null };
}

/** Lignes de calcul (aperçu en direct, reçu). */
export function AssessRows({ a, r, assocName }) {
  const rows = [
    ["Chiffre d'affaires", fmtMoney(a.revenue)],
    ['Charges déductibles', `− ${fmtMoney(r.deductible)}`, `${fmtMoney(a.charges)} de charges dont ${fmtMoney(a.nondeductible)} non déductibles`],
    ['Bénéfice avant don', fmtMoney(r.before)],
    a.donation ? ['Don retenu', `− ${fmtMoney(r.kept)}`, r.linked ? `Don de ${fmtMoney(a.donation)} à ${assocName || "l'association"} non déductible (association liée à la direction)` : r.excess > 0 ? `Don de ${fmtMoney(a.donation)} plafonné` : assocName || ''] : null,
    ['Bénéfice imposable', fmtMoney(r.taxable)],
    ['Impôt', fmtMoney(r.tax), r.mode === 'flat' ? `Taux unique ${pct(r.rate)}` : `Barème progressif (taux effectif ${pct(r.rate)})`],
  ].filter(Boolean);
  return html`<div class="col" style="gap:4px">${rows.map(([k, v, hint]) => html`<div class="row between" style="border-bottom:1px dashed var(--line);padding:4px 0">
    <span>${k}${hint ? html`<div class="faint" style="font-size:11.5px">${hint}</div>` : null}</span><b class="num">${v}</b></div>`)}</div>`;
}

/** Reçu d'une déclaration enregistrée. */
export function Receipt({ d, settlements = [] }) {
  const missing = d.missing;
  const a = { revenue: d.revenue, charges: d.charges, nondeductible: d.nondeductible, donation: d.donation };
  const r = { deductible: d.deductible, before: d.before_donation, kept: d.donation_kept, excess: d.donation - d.donation_kept, taxable: d.taxable, tax: d.tax, mode: d.mode, rate: d.rate, linked: d.assoc_linked };
  const due = d.due ?? amountDue(d);
  return html`<div class="col" style="gap:10px">
    <div class="row between wrap"><div><b>${d.job_label}</b> · ${weekLabel(d.week)}</div><${TaxStatus} d=${d} /></div>
    ${missing ? html`<div class="alert bad">Aucune déclaration n'a été envoyée pour cette semaine : une amende de ${fmtMoney(d.surcharge)} court par jour de retard.</div>`
      : html`<${AssessRows} a=${a} r=${r} assocName=${d.assoc_name} />`}
    <div class="col" style="gap:4px">
      ${!missing && Number(d.surcharge) ? html`<div class="row between"><span>Majoration de retard</span><b class="num warn">+ ${fmtMoney(d.surcharge)}</b></div>` : null}
      ${Number(d.surcharge_waived) ? html`<div class="row between"><span>Majoration retirée${d.waive_reason ? html` <span class="faint">(${d.waive_reason})</span>` : null}</span><b class="num ok">− ${fmtMoney(d.surcharge_waived)}</b></div>` : null}
      ${Number(d.redress_due) ? html`<div class="row between"><span>Redressement fiscal à payer</span><b class="num bad">+ ${fmtMoney(d.redress_due)}</b></div>` : null}
      ${Number(d.redress_paid) ? html`<div class="row between"><span>Redressement / amende déjà réglés</span><b class="num">${fmtMoney(d.redress_paid)}</b></div>` : null}
      ${Number(d.paid_total) ? html`<div class="row between"><span>Total déjà versé</span><b class="num ok">${fmtMoney(d.paid_total)}</b></div>` : null}
      <div class="row between" style="font-size:15px;border-top:1px solid var(--line-strong);padding-top:6px"><b>Reste à payer</b><b class="num gold">${fmtMoney(d.status === 'declared' ? due : 0)}</b></div>
    </div>
    ${d.pay_error && d.status === 'declared' ? html`<div class="alert bad">Dernier paiement refusé : ${d.pay_error}</div>` : null}
    ${d.status === 'paying' ? html`<div class="alert info">Paiement de ${fmtMoney(d.pay_amount)} en cours d'exécution en jeu.</div>` : null}
    <div class="faint" style="font-size:12px">
      ${missing ? 'Défaut constaté automatiquement' : `Déclarée par ${d.declared_name} le ${fmtDateTime(d.declared_at)}`}${d.paid_at && d.status === 'paid' ? ` · payée le ${fmtDateTime(d.paid_at)}` : ''}
      ${d.sheet_url ? html` · Comptabilité : <${ExtLink} href=${d.sheet_url}>ouvrir</${ExtLink}>` : null}
    </div>
    ${settlements.length ? html`<div><div class="card-title">Redressements</div><${Table} rows=${settlements} columns=${[
      { key: 'created_at', label: 'Date', render: (s) => fmtDate(s.created_at) },
      { key: 'evaded', label: 'Éludé', num: true, render: (s) => fmtMoney(s.evaded) },
      { key: 'level', label: 'Niveau', render: (s) => `N${s.level}${s.doubled ? ' ×2' : ''}` },
      { key: 'penalty', label: 'Amende', num: true, render: (s) => fmtMoney(s.penalty) },
      { key: 'reason', label: 'Motif', render: (s) => html`<span class="muted" style="font-size:12px">${s.reason}</span>` },
    ]} /></div>` : null}
  </div>`;
}

/** Fenêtre « reçu » d'une déclaration, chargée par id (patron ou M.C.C.A). */
export function ReceiptModal({ id, onClose, footer, onChanged }) {
  const st = useRpc('tax.declaration', { id }, [id]);
  return html`<${Modal} title="Déclaration fiscale" wide onClose=${onClose} footer=${html`
      ${st.data ? html`<${ProjectButton} kind="tax_summary" refId=${id} />` : null}
      ${st.data && footer ? footer(st.data.declaration, () => { st.reload(); onChanged && onChanged(); }) : null}
      <${Button} onClick=${onClose}>Fermer</${Button}>`}>
    <${Async} state=${st}>${(x) => html`<${Receipt} d=${x.declaration} settlements=${x.settlements} />`}</${Async}>
  </${Modal}>`;
}

/** Corps HTML d'un document (assaini côté serveur, liste blanche). */
export const DocBody = ({ body }) => (body ? html`<div class="doc-body" style="line-height:1.55" dangerouslySetInnerHTML=${{ __html: body }}></div>` : null);

