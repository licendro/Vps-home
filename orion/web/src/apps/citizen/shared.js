// Composants partagés des apps du domaine « citizen » : statuts, chronologie, fil de messages,
// liens, formulaire dynamique (généré depuis le type de dossier), courrier.
import {
  html, useState, useEffect, Button, Field, Input, Textarea, Select, Check, Badge, Empty, ExtLink, Icon,
  fmtDateTime, fmtDate, fmtAgo, fmtMoney, cx,
} from '../../ui/kit.js';

export * from '../../ui/kit.js';

export const CASE_STATUS = {
  draft: ['Brouillon', ''], submitted: ['Déposé', 'info'], review: ['En instruction', 'gold'], missing: ['Pièces manquantes', 'warn'],
  accepted: ['Accepté', 'ok'], refused: ['Refusé', 'bad'], closed: ['Clos', ''],
};
export const SUBSIDY_STATUS = {
  submitted: ['Déposée', 'info'], review: ['En instruction', 'gold'], missing: ['Pièces manquantes', 'warn'],
  awaiting_gov: ['En attente de validation financière', 'warn'], approved: ['Approuvée', 'ok'], refused: ['Refusée', 'bad'],
  active: ['Versements en cours', 'ok'], done: ['Versée', ''],
};
export const TICKET_STATUS = { open: ['En attente du M.C.C.A', 'info'], pending: ['Réponse reçue', 'gold'], closed: ['Clos', ''] };
export const SLOT_STATUS = { open: ['Libre', 'info'], booked: ['Réservé', 'gold'], cancelled: ['Annulé', 'bad'], done: ['Tenu', 'ok'] };
export const PRIORITY = [['Normale', ''], ['Haute', 'warn'], ['Urgente', 'bad']];

/** Étapes du suivi citoyen : Déposé -> En instruction -> (Pièces manquantes) -> Décision -> Clos */
export function CaseSteps({ status }) {
  const steps = [['submitted', 'Déposé'], ['review', 'En instruction'], ['decided', 'Décision'], ['closed', 'Clos']];
  const idx = { draft: -1, submitted: 0, review: 1, missing: 1, accepted: 2, refused: 2, closed: 3 }[status] ?? 0;
  return html`<div class="row" style="gap:6px;flex-wrap:wrap">${steps.map(([k, l], i) => html`
    <span class="row" style="gap:6px">
      <span class=${cx('badge', i < idx ? 'ok' : i === idx ? (status === 'missing' ? 'warn' : status === 'refused' ? 'bad' : 'gold') : '')}>
        ${i === 1 && status === 'missing' ? 'Pièces manquantes' : i === 2 && (status === 'accepted' || status === 'refused') ? (status === 'accepted' ? 'Accepté' : 'Refusé') : l}</span>
      ${i < steps.length - 1 ? html`<span class="faint">›</span>` : null}
    </span>`)}</div>`;
}

export function Timeline({ events }) {
  if (!events || !events.length) return html`<div class="faint">Aucun événement.</div>`;
  const tone = (k) => (['accepted', 'approved', 'done', 'active', 'paid'].includes(k) ? 'ok' : ['refused', 'withdrawn'].includes(k) ? 'bad' : ['decided', 'awaiting_gov', 'missing'].includes(k) ? 'gold' : '');
  return html`<div class="timeline">${events.map((e) => html`<div key=${e.id} class=${cx('ev', tone(e.kind))}>
    <div style="font-size:13px">${e.label}${e.public === false ? html` <${Badge}>interne</${Badge}>` : null}</div>
    <div class="faint" style="font-size:11.5px">${fmtDateTime(e.created_at)}${e.actor_name ? ` · ${e.actor_name}` : ''}</div></div>`)}</div>`;
}

export function LinkList({ links }) {
  if (!links || !links.length) return html`<span class="faint">Aucun lien.</span>`;
  return html`<div class="col" style="gap:4px">${links.map((l, i) => html`<div key=${i} class="row" style="gap:6px"><${Icon} name="link" size=${14} />
    <span class="muted" style="font-size:12.5px">${l.label || 'Lien'} :</span> <${ExtLink} href=${l.url} /></div>`)}</div>`;
}

/**
 * Éditeur de liens : defs = liens attendus [{ key, label, required }] + liens libres (max).
 * value = [{ key, label, url }]
 */
export function LinksEditor({ defs = [], value = [], onChange, max = 6, hosts }) {
  const byKey = (k) => (value.find((l) => l.key === k) || {}).url || '';
  const free = value.filter((l) => !l.key || !defs.some((d) => d.key === l.key));
  const setKey = (d, url) => onChange([...value.filter((l) => l.key !== d.key), ...(url ? [{ key: d.key, label: d.label, url }] : [])]);
  const setFree = (list) => onChange([...value.filter((l) => l.key && defs.some((d) => d.key === l.key)), ...list]);
  return html`<div class="col" style="gap:8px">
    ${defs.map((d) => html`<${Field} key=${d.key} label=${`${d.label}${d.required ? ' *' : ''}`}>
      <${Input} placeholder="https://docs.google.com/…" value=${byKey(d.key)} onInput=${(e) => setKey(d, e.currentTarget.value.trim())} /></${Field}>`)}
    ${free.map((l, i) => html`<div key=${'f' + i} class="row">
      <${Input} style="max-width:160px" placeholder="Intitulé" value=${l.label || ''} onInput=${(e) => setFree(free.map((x, j) => (j === i ? { ...x, label: e.currentTarget.value } : x)))} />
      <${Input} placeholder="https://…" value=${l.url || ''} onInput=${(e) => setFree(free.map((x, j) => (j === i ? { ...x, url: e.currentTarget.value.trim() } : x)))} />
      <${Button} kind="ghost" size="sm" icon="trash" onClick=${() => setFree(free.filter((_, j) => j !== i))} /></div>`)}
    ${free.length < max ? html`<div><${Button} size="sm" icon="plus" onClick=${() => setFree([...free, { label: '', url: '' }])}>Ajouter un lien</${Button}></div>` : null}
    ${hosts && hosts.length ? html`<div class="faint" style="font-size:11.5px">Liens https uniquement. Hébergeurs acceptés : ${hosts.slice(0, 6).join(', ')}${hosts.length > 6 ? '…' : ''}</div>` : null}
  </div>`;
}
export const cleanLinkList = (list) => (list || []).filter((l) => l && l.url && l.url.trim());

/** Formulaire généré depuis la définition du type de dossier. */
export function DynamicForm({ type, values, onChange, jobs = [], sectors = [], disabled }) {
  const set = (k, v) => onChange({ ...values, [k]: v });
  return html`<div class="grid c2">${type.fields.map((f) => {
    const v = values[f.key] ?? '';
    const label = `${f.label}${f.required ? ' *' : ''}`;
    const common = { disabled, value: v, onInput: (e) => set(f.key, e.currentTarget.value) };
    let input;
    switch (f.type) {
      case 'textarea': input = html`<${Textarea} ...${common} />`; break;
      case 'money': input = html`<${Input} type="number" min="0" step="1" ...${common} placeholder="$" />`; break;
      case 'number': input = html`<${Input} type="number" min="0" step="1" ...${common} />`; break;
      case 'date': input = html`<${Input} type="date" ...${common} />`; break;
      case 'choice': case 'statut': input = html`<${Select} placeholder="— Choisir —" options=${f.options} ...${common} onChange=${common.onInput} />`; break;
      case 'job': input = html`<${Select} placeholder="— Choisir un métier —" options=${jobs.map((j) => ({ value: j.name, label: j.label }))} ...${common} onChange=${common.onInput} />`; break;
      case 'sector': input = html`<${Select} placeholder="— Secteur —" options=${sectors.map((s) => ({ value: s.id, label: s.label }))} ...${common} onChange=${common.onInput} />`; break;
      case 'check': return html`<div key=${f.key} style="grid-column:1/-1"><${Check} label=${f.label} checked=${!!values[f.key]} onChange=${(c) => set(f.key, c)} /></div>`;
      default: input = html`<${Input} ...${common} />`;
    }
    return html`<div key=${f.key} style=${f.type === 'textarea' ? 'grid-column:1/-1' : ''}><${Field} label=${label} hint=${f.hint}>${input}</${Field}></div>`;
  })}</div>`;
}

/** Valeurs lisibles d'un dossier. */
export function FieldValues({ type, fields, jobs = [], sectors = [] }) {
  if (!type) return html`<pre class="mono">${JSON.stringify(fields, null, 2)}</pre>`;
  const show = (f, v) => {
    if (v === undefined || v === null || v === '') return html`<span class="faint">—</span>`;
    if (f.type === 'money') return fmtMoney(v);
    if (f.type === 'date') return fmtDate(v);
    if (f.type === 'check') return v ? 'Oui' : 'Non';
    if (f.type === 'job') return (jobs.find((j) => j.name === v) || {}).label || v;
    if (f.type === 'sector') return (sectors.find((s) => s.id === v) || {}).label || v;
    if (f.type === 'textarea') return html`<div style="white-space:pre-wrap">${v}</div>`;
    return String(v);
  };
  return html`<dl class="kv">${type.fields.map((f) => html`<dt>${f.label}</dt><dd>${show(f, fields[f.key])}</dd>`)}</dl>`;
}

/** Fil de messages façon conversation. side 'citizen' à gauche (vue agent) ou à droite (vue demandeur). */
export function Thread({ messages, meSide = 'citizen', empty = 'Aucun message pour le moment.' }) {
  if (!messages || !messages.length) return html`<${Empty} icon="chat" text=${empty} />`;
  return html`<div class="col" style="gap:8px">${messages.map((m) => {
    const mine = m.side === meSide;
    return html`<div key=${m.id} style=${`display:flex;justify-content:${mine ? 'flex-end' : 'flex-start'}`}>
      <div style=${`max-width:82%;padding:8px 11px;border-radius:10px;border:1px solid var(--line-strong);background:${mine ? 'var(--gold-dim)' : 'var(--panel-2)'}`}>
        <div class="faint" style="font-size:11px;margin-bottom:3px">${m.author_name}${m.side === 'agent' ? ' · Administration' : ''} · ${fmtAgo(m.created_at)}</div>
        <div style="white-space:pre-wrap;font-size:13px">${m.body}</div>
        ${m.links && m.links.length ? html`<div style="margin-top:6px"><${LinkList} links=${m.links} /></div>` : null}
      </div></div>`;
  })}</div>`;
}

/** Zone de réponse (texte + liens facultatifs + réponses types). */
export function Composer({ onSend, busy, templates, vars = {}, placeholder = 'Votre message…', allowLinks = true, extra }) {
  const [body, setBody] = useState('');
  const [links, setLinks] = useState([]);
  const [showLinks, setShowLinks] = useState(false);
  const apply = (id) => {
    const t = (templates || []).find((x) => x.id === id);
    if (t) setBody(t.text.replace(/\{nom\}/g, vars.nom || '').replace(/\{numero\}/g, vars.numero || ''));
  };
  const send = async (opts) => {
    const ok = await onSend(body.trim(), cleanLinkList(links), opts);
    if (ok !== undefined && ok !== false) { setBody(''); setLinks([]); setShowLinks(false); }
  };
  return html`<div class="col" style="gap:8px">
    ${templates && templates.length ? html`<${Select} placeholder="Réponses types…" options=${templates.map((t) => ({ value: t.id, label: t.label }))} value="" onChange=${(e) => apply(e.currentTarget.value)} />` : null}
    <${Textarea} value=${body} placeholder=${placeholder} onInput=${(e) => setBody(e.currentTarget.value)} style="min-height:70px" />
    ${showLinks ? html`<${LinksEditor} value=${links} onChange=${setLinks} max=${4} />` : null}
    <div class="row between">
      ${allowLinks ? html`<${Button} size="sm" kind="ghost" icon="link" onClick=${() => setShowLinks(!showLinks)}>${showLinks ? 'Masquer les liens' : 'Joindre un lien'}</${Button}>` : html`<span></span>`}
      <div class="row">${extra ? extra(body, send) : null}<${Button} kind="primary" size="sm" icon="send" busy=${busy} disabled=${!body.trim()} onClick=${() => send()}>Envoyer</${Button}></div>
    </div></div>`;
}

export function Notes({ notes, onAdd, busy }) {
  const [body, setBody] = useState('');
  return html`<div class="col" style="gap:8px">
    <div class="alert warn" style="font-size:12px">Notes internes : jamais visibles du demandeur.</div>
    <div class="row"><${Input} value=${body} placeholder="Ajouter une note interne…" onInput=${(e) => setBody(e.currentTarget.value)} />
      <${Button} size="sm" icon="plus" busy=${busy} disabled=${!body.trim()} onClick=${async () => { if (await onAdd(body.trim())) setBody(''); }}>Ajouter</${Button}></div>
    ${notes && notes.length ? notes.map((n) => html`<div key=${n.id} class="card" style="padding:8px 11px">
      <div class="faint" style="font-size:11px">${n.author_name} · ${fmtDateTime(n.created_at)}</div>
      <div style="white-space:pre-wrap;font-size:13px">${n.body}</div></div>`) : html`<div class="faint">Aucune note.</div>`}
  </div>`;
}

/** Courrier officiel (HTML généré et échappé par le serveur). */
export function Letter({ html: content }) {
  return html`<div class="paper" dangerouslySetInnerHTML=${{ __html: content || '' }}></div>`;
}

/** Télécharge un PDF renvoyé en base64. */
export function downloadPdf(r) {
  if (!r || !r.base64) return;
  const bin = atob(r.base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
  const a = document.createElement('a'); a.href = url; a.download = r.filename || 'document.pdf'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

/** Liste maître (colonne gauche) réutilisable. */
export function MasterList({ items, selected, onSelect, render, empty = 'Aucun élément.' }) {
  if (!items || !items.length) return html`<${Empty} text=${empty} />`;
  return html`<div class="list">${items.map((it) => html`<div key=${it.id} class=${cx('item', selected === it.id && 'on')} onClick=${() => onSelect(it.id)}>${render(it)}</div>`)}</div>`;
}

/** Garde la sélection depuis params (ex. lien de notification « app:citizen.cases?id=… »). */
export function useSelected(initial) {
  const [sel, setSel] = useState(initial || null);
  useEffect(() => { if (initial) setSel(initial); }, [initial]);
  return [sel, setSel];
}

export const dueTone = (r) => (r.overdue ? 'bad' : r.due_at && r.due_at - Date.now() < 86400000 ? 'warn' : '');
