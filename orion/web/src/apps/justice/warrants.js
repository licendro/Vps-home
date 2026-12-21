// Mandats DOJ : juges (délivrance, décision sur les demandes, révocation), M.C.C.A (demandes, suivi, transmission).
import {
  html, useState, useEffect, useRpc, rpc, useAction, Page, Card, Tabs, KV, Badge, StatusBadge, Button, Select, Async, Empty, Loading, ErrorBox,
  SearchInput, Check, Field, confirmDialog, fmtDateTime, fmtAgo, can,
} from '../../ui/kit.js';
import { WARRANT_STATE, REQUEST_STATUS, SEIZURE_STATUS, TARGET_TYPE, RightsBadges, WarrantBadge, Split, ListItem, WarrantForm, DocView, fmtHours, fmtRemaining, useJusticeConfig } from './shared.js';

export function WarrantsApp({ params = {}, session, open }) {
  const judge = can(session.role, 'judge');
  const mcca = can(session.role, 'mcca');
  const [tab, setTab] = useState(params.tab || 'warrants');
  const [form, setForm] = useState(null);
  const [nonce, setNonce] = useState(0);
  const pending = useRpc('warrants.requests', { status: 'pending' }, [nonce]);
  useEffect(() => { if (params.tab) setTab(params.tab); else if (params.id) setTab('warrants'); }, [params._t]);
  return html`<${Page} title="Mandats DOJ" sub=${judge ? 'Délivrance, décisions et révocations — Department of Justice.' : 'Demandes de mandat et suivi des mandats délivrés.'}
    actions=${html`${mcca ? html`<${Button} icon="send" onClick=${() => setForm('request')}>Demander un mandat</${Button}>` : null}
      ${judge ? html`<${Button} kind="primary" icon="gavel" onClick=${() => setForm('create')}>Délivrer un mandat</${Button}>` : null}`}>
    <${Tabs} value=${tab} onChange=${setTab} tabs=${[{ id: 'warrants', label: 'Mandats' }, { id: 'requests', label: 'Demandes', count: (pending.data || []).length }]} />
    ${tab === 'warrants' ? html`<${WarrantsPane} key=${'w' + nonce} initial=${params.tab ? null : params.id} session=${session} open=${open} />` : html`<${RequestsPane} key=${'r' + nonce} initial=${params.tab === 'requests' ? params.id : null} session=${session} onChange=${() => setNonce(nonce + 1)} />`}
    ${form ? html`<${WarrantForm} mode=${form} onClose=${() => setForm(null)} onDone=${() => { setNonce(nonce + 1); setTab(form === 'request' ? 'requests' : 'warrants'); }} />` : null}
  </${Page}>`;
}

function WarrantsPane({ initial, session, open }) {
  const [filter, setFilter] = useState(initial ? 'all' : 'active');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(initial || null);
  const st = useRpc('warrants.list', { filter, q }, [filter, q]);
  return html`<${Split}
    left=${html`<${Card} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${SearchInput} value=${q} onInput=${setQ} placeholder="Cible, n°, référence, juge…" />
        <${Select} value=${filter} onChange=${(e) => setFilter(e.currentTarget.value)} options=${[{ value: 'active', label: 'Actifs' }, { value: 'expired', label: 'Expirés' }, { value: 'revoked', label: 'Révoqués' }, { value: 'all', label: 'Tous' }]} />
      </div>
      <${Async} state=${st}>${(rows) => (rows.length ? html`<div class="list" style="max-height:520px;overflow:auto">${rows.map((w) => html`<${ListItem} key=${w.id} on=${w.id === sel} onClick=${() => setSel(w.id)}
        title=${w.target_label} sub=${`${w.number} · ${TARGET_TYPE[w.target_type]} · ${w.state === 'active' ? fmtRemaining(w.remaining_ms) : fmtDateTime(w.expires_at)}`} right=${html`<${WarrantBadge} w=${w} />`} />`)}</div>` : html`<${Empty} icon="gavel" text="Aucun mandat." />`)}</${Async}>
    </${Card}>`}
    right=${sel ? html`<${WarrantDetail} key=${sel} id=${sel} session=${session} open=${open} onChange=${st.reload} />` : html`<${Card}><${Empty} icon="gavel" text="Sélectionnez un mandat." /></${Card}>`} />`;
}

function WarrantDetail({ id, session, open, onChange }) {
  const st = useRpc('warrants.get', { id }, [id]);
  const [run, busy] = useAction();
  if (st.loading && !st.data) return html`<${Card}><${Loading} /></${Card}>`;
  if (st.error) return html`<${ErrorBox} error=${st.error} onRetry=${st.reload} />`;
  const { warrant: w, request, seizures, investigation, canRevoke, canTransmit } = st.data;
  const reload = () => { st.reload(); onChange && onChange(); };
  const revoke = async () => {
    const reason = await confirmDialog(`Révoquer le mandat ${w.number} ?`, 'Les séquestres liés seront levés automatiquement.', { danger: true, okLabel: 'Révoquer', input: { label: 'Motif (facultatif)' } });
    if (reason === null) return;
    if (await run(() => rpc('warrants.revoke', { id: w.id, reason }), 'Mandat révoqué.')) reload();
  };
  const transmit = async () => {
    if (!(await confirmDialog("Transmettre le mandat à l'entreprise ?", `Une copie du mandat sera déposée dans l'Espace entreprise de ${w.target_label}.`, { okLabel: 'Transmettre' }))) return;
    if (await run(() => rpc('warrants.transmit', { id: w.id }), "Mandat transmis à l'entreprise.")) reload();
  };
  const fiche = () => open && (w.target_type === 'business' ? open('mcca.registry', { tab: 'companies', job: w.target_id }) : open('mcca.registry', { tab: 'people', identifier: w.target_id }));
  return html`<div class="col">
    <${Card} title=${html`Mandat <span class="mono">${w.number}</span>`} actions=${html`<${WarrantBadge} w=${w} />`}>
      <${KV} items=${[
        ['Cible', html`<b>${w.target_label}</b> <span class="faint">· ${TARGET_TYPE[w.target_type]}</span>`],
        ['Droits', html`<${RightsBadges} tx=${w.can_transactions} fr=${w.can_freeze} />`],
        ['Délivré par', `${w.judge_name} — ${fmtDateTime(w.created_at)}`],
        ['Durée', w.hours ? fmtHours(w.hours) : '—'],
        ['Échéance', html`${fmtDateTime(w.expires_at)}${w.state === 'active' ? html` <span class="faint">(${fmtRemaining(w.remaining_ms)})</span>` : ''}`],
        w.reference ? ['Référence', w.reference] : null,
        investigation ? ['Enquête', `${investigation.number} — ${investigation.title}`] : (w.investigation_id ? ['Enquête', html`<code class="mono">${w.investigation_id}</code>`] : null),
        w.revoked ? ['Révocation', `${w.revoked_name || '—'} — ${fmtDateTime(w.revoked_at)}${w.revoke_reason ? ' · ' + w.revoke_reason : ''}`] : null,
        w.target_type === 'business' ? ['Transmission', w.transmitted_at ? `Transmis le ${fmtDateTime(w.transmitted_at)}` : 'Non transmis'] : null,
      ]} />
      <div style="margin-top:10px;white-space:pre-wrap" class="muted">${w.reason}</div>
      <${DocView} w=${w} />
      <div class="row end wrap" style="margin-top:12px">
        ${can(session.role, 'mcca.view') && session.device !== 'tablet' ? html`<${Button} size="sm" icon="doc" onClick=${fiche}>Ouvrir la fiche</${Button}>` : null}
        ${canTransmit ? html`<${Button} size="sm" icon="send" busy=${busy} onClick=${transmit}>Transmettre à l'entreprise</${Button}>` : null}
        ${canRevoke ? html`<${Button} size="sm" kind="danger" busy=${busy} onClick=${revoke}>Révoquer</${Button}>` : null}
      </div>
    </${Card}>
    ${request ? html`<${Card} title="Demande d'origine"><${KV} items=${[['N°', request.number], ['Agent', `${request.agent_name} — ${fmtDateTime(request.created_at)}`], request.decision ? ['Décision', request.decision] : null]} /></${Card}>` : null}
    ${seizures.length ? html`<${Card} title="Séquestres liés"><div class="list">${seizures.map((s) => html`<div class="item" style="cursor:default"><div class="row between"><span>${fmtDateTime(s.created_at)} — ${s.agent_name}</span><${StatusBadge} status=${s.status} map=${SEIZURE_STATUS} /></div></div>`)}</div></${Card}>` : null}
  </div>`;
}

function RequestsPane({ initial, session, onChange }) {
  const [status, setStatus] = useState(initial ? 'all' : 'pending');
  const [mine, setMine] = useState(false);
  const [sel, setSel] = useState(initial || null);
  const st = useRpc('warrants.requests', { status, mine }, [status, mine]);
  return html`<${Split}
    left=${html`<${Card} flush>
      <div class="col" style="padding:10px;gap:6px">
        <${Select} value=${status} onChange=${(e) => setStatus(e.currentTarget.value)} options=${[{ value: 'pending', label: 'En attente' }, { value: 'accepted', label: 'Accordées' }, { value: 'refused', label: 'Refusées' }, { value: 'all', label: 'Toutes' }]} />
        ${can(session.role, 'mcca') ? html`<${Check} label="Mes demandes uniquement" checked=${mine} onChange=${setMine} />` : null}
      </div>
      <${Async} state=${st}>${(rows) => (rows.length ? html`<div class="list" style="max-height:520px;overflow:auto">${rows.map((r) => html`<${ListItem} key=${r.id} on=${r.id === sel} onClick=${() => setSel(r.id)}
        title=${r.target_label} sub=${`${r.number} · ${r.agent_name} · ${fmtAgo(r.created_at)}`} right=${html`<${StatusBadge} status=${r.status} map=${REQUEST_STATUS} />`} />`)}</div>` : html`<${Empty} text="Aucune demande." />`)}</${Async}>
    </${Card}>`}
    right=${sel && st.data && st.data.find((r) => r.id === sel) ? html`<${RequestDetail} key=${sel} r=${st.data.find((r) => r.id === sel)} session=${session} onChange=${() => { st.reload(); onChange && onChange(); }} />`
      : html`<${Card}><${Empty} text="Sélectionnez une demande." /></${Card}>`} />`;
}

function RequestDetail({ r, session, onChange }) {
  const cfg = useJusticeConfig();
  const [hours, setHours] = useState(String(r.hours));
  const [tx, setTx] = useState(!!r.want_transactions);
  const [fr, setFr] = useState(!!r.want_freeze);
  const [run, busy] = useAction();
  const judge = can(session.role, 'judge');
  const decide = async (accept) => {
    const decision = accept ? await confirmDialog('Accorder le mandat ?', `${r.target_label} — ${fmtHours(Number(hours))}`, { okLabel: 'Délivrer', input: { label: 'Observations (facultatif)' } })
      : await confirmDialog('Refuser la demande', '', { danger: true, okLabel: 'Refuser', input: { label: 'Motif du refus', required: true } });
    if (decision === null) return;
    if (await run(() => rpc('warrants.decide', { id: r.id, accept, decision, hours: Number(hours), transactions: tx, freeze: fr }), accept ? 'Mandat délivré.' : 'Demande refusée.')) onChange();
  };
  const cancel = async () => {
    if (!(await confirmDialog('Retirer cette demande ?', '', { danger: true, okLabel: 'Retirer' }))) return;
    if (await run(() => rpc('warrants.cancelRequest', { id: r.id }), 'Demande retirée.')) onChange();
  };
  return html`<div class="col">
    <${Card} title=${html`Demande <span class="mono">${r.number}</span>`} actions=${html`<${StatusBadge} status=${r.status} map=${REQUEST_STATUS} />`}>
      <${KV} items=${[
        ['Cible', html`<b>${r.target_label}</b> <span class="faint">· ${TARGET_TYPE[r.target_type]}</span>`],
        ['Droits demandés', html`<${RightsBadges} tx=${r.want_transactions} fr=${r.want_freeze} />`], ['Durée demandée', fmtHours(r.hours)],
        ['Rédigée par', `${r.agent_name} — ${fmtDateTime(r.created_at)}`], r.reference ? ['Référence', r.reference] : null,
        r.investigation_id ? ['Enquête', html`<code class="mono">${r.investigation_id}</code>`] : null,
        r.judge_name ? ['Magistrat', `${r.judge_name} — ${fmtDateTime(r.decided_at)}`] : null, r.decision ? ['Décision', r.decision] : null,
      ]} />
      <h4 style="margin:12px 0 4px">Exposé des motifs</h4>
      <div style="white-space:pre-wrap">${r.reason}</div>
      <${DocView} w=${r} />
    </${Card}>
    ${judge && r.status === 'pending' ? html`<${Card} title="Décision du magistrat">
      <div class="grid c2">
        <${Field} label="Droits accordés"><div class="col" style="gap:6px">
          ${r.want_transactions ? html`<${Check} label="Consultation des mouvements bancaires" checked=${tx} onChange=${setTx} />` : null}
          ${r.want_freeze ? html`<${Check} label="Gel et mise sous séquestre des avoirs" checked=${fr} onChange=${setFr} />` : null}
        </div></${Field}>
        <${Field} label="Durée"><${Select} value=${hours} onChange=${(e) => setHours(e.currentTarget.value)} options=${(cfg.durations || []).map((h) => ({ value: String(h), label: fmtHours(h) }))} /></${Field}>
      </div>
      <div class="row end" style="margin-top:10px">
        <${Button} kind="danger" busy=${busy} onClick=${() => decide(false)}>Refuser</${Button}>
        <${Button} kind="primary" icon="gavel" busy=${busy} disabled=${!tx && !fr} onClick=${() => decide(true)}>Accorder</${Button}>
      </div>
    </${Card}>` : null}
    ${!judge && r.status === 'pending' && (r.agent_identifier === session.role.identifier || can(session.role, 'mcca.manage')) ? html`<div class="row end"><${Button} kind="danger" busy=${busy} onClick=${cancel}>Retirer la demande</${Button}></div>` : null}
  </div>`;
}

export { WARRANT_STATE, Badge };
