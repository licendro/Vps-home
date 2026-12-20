// Notes : composeur (mentions @agent), liste, app « Notes » (PC / site) et « Quick Field Notes » (tablette).
import {
  html, useState, useEffect, useRpc, useAction, useSession, rpc, Page, Card, Button, Field, Select, Textarea, Check, Badge, Async, SearchInput, Empty,
  fmtAgo, confirmDialog, useAgents, CompanySelect, PersonPicker, Chips,
} from './shared.js';

const REF_LABEL = { company: 'Entreprise', person: 'Personne', investigation: 'Enquête', case: 'Dossier', ticket: 'Ticket' };

/** Zone de saisie d'une note ; « @ » propose les agents (identifiant de connexion). */
export function NoteComposer({ refType, refId, onSaved, field = false, compact = false }) {
  const [body, setBody] = useState('');
  const [priv, setPriv] = useState(false);
  const [pin, setPin] = useState(false);
  const [run, busy] = useAction();
  const agents = useAgents();
  const m = /@([a-z0-9._-]*)$/i.exec(body);
  const sugg = m ? agents.filter((a) => a.handle && (a.handle.startsWith(m[1].toLowerCase()) || a.name.toLowerCase().includes(m[1].toLowerCase()))).slice(0, 6) : [];
  const save = () => run(() => rpc('mcca.notes.create', { body, refType: refType || undefined, refId: refId || undefined, visibility: priv ? 'private' : 'service', pinned: pin, field }), 'Note enregistrée.')
    .then((r) => { if (r) { setBody(''); setPin(false); onSaved && onSaved(r); } });
  return html`<div class="col" style="margin-bottom:12px;position:relative">
    <${Textarea} value=${body} style=${compact ? 'min-height:70px' : ''} placeholder="Votre note… (@identifiant pour mentionner un collègue)" onInput=${(e) => setBody(e.currentTarget.value)} />
    ${sugg.length ? html`<div class="card" style="padding:4px;position:absolute;top:92px;left:0;z-index:20;min-width:260px">${sugg.map((a) => html`<div class="list"><div class="item" onClick=${() => setBody(body.replace(/@([a-z0-9._-]*)$/i, '@' + a.handle + ' '))}>
      <b>@${a.handle}</b> <span class="muted">${a.name}</span></div></div>`)}</div>` : null}
    <div class="row between wrap">
      <div class="row wrap"><${Check} label="Privée (moi seul)" checked=${priv} onChange=${setPriv} /><${Check} label="Épingler" checked=${pin} onChange=${setPin} /></div>
      <${Button} kind="primary" icon="check" busy=${busy} disabled=${!body.trim()} onClick=${save}>Enregistrer</${Button}>
    </div>
  </div>`;
}

const highlight = (text) => String(text).split(/(@[a-z0-9][a-z0-9._-]+)/gi).map((p, i) => (i % 2 ? html`<b class="gold">${p}</b>` : p));

export function NoteList({ notes, onChange, showRef = false }) {
  const [run] = useAction();
  const session = useSession();
  if (!notes || !notes.length) return html`<${Empty} text="Aucune note." icon="note" />`;
  return html`<div class="col">${notes.map((n) => html`<div class="card" style=${`padding:10px 12px;${n.pinned ? 'border-color:var(--gold)' : ''}`}>
    <div class="row between"><div class="row wrap" style="gap:6px;font-size:12px">
      ${n.pinned ? html`<${Badge} tone="gold">Épinglée</${Badge}>` : null}${n.visibility === 'private' ? html`<${Badge}>Privée</${Badge}>` : null}${n.field ? html`<${Badge} tone="info">Terrain</${Badge}>` : null}
      ${showRef && n.ref_type ? html`<${Badge} tone="info">${REF_LABEL[n.ref_type] || n.ref_type} · ${n.ref_label || ''}</${Badge}>` : null}
      <b>${n.author_name}</b><span class="faint">${fmtAgo(n.created_at)}</span></div>
      <div class="row" style="gap:2px">
        ${n.visibility === 'service' || n.author_identifier === session.role.identifier ? html`<${Button} size="sm" kind="ghost" icon="pin" title=${n.pinned ? 'Désépingler' : 'Épingler'} onClick=${() => run(() => rpc('mcca.notes.update', { id: n.id, pinned: !n.pinned })).then(onChange)} />` : null}
        ${n.author_identifier === session.role.identifier ? html`<${Button} size="sm" kind="ghost" icon="trash" onClick=${async () => { if (await confirmDialog('Supprimer cette note ?', '', { danger: true, okLabel: 'Supprimer' })) run(() => rpc('mcca.notes.delete', { id: n.id }), 'Note supprimée.').then(onChange); }} />` : null}
      </div></div>
    <div style="white-space:pre-wrap;margin-top:4px">${highlight(n.body)}</div>
  </div>`)}</div>`;
}

export function NotesApp({ params = {} }) {
  const session = useSession();
  const tablet = session.device === 'tablet';
  const [scope, setScope] = useState(tablet ? 'field' : 'all');
  const [q, setQ] = useState('');
  const [ref, setRef] = useState({ type: '', job: '', person: null });
  const refType = ref.type || undefined;
  const refId = ref.type === 'company' ? ref.job : ref.type === 'person' ? ref.person && ref.person.identifier : undefined;
  const st = useRpc('mcca.notes.list', { q, scope: scope === 'all' ? undefined : scope, refType: refId ? refType : undefined, refId }, [scope, q, refType, refId]);
  const one = useRpc(params.id ? 'mcca.notes.get' : null, { id: params.id }, [params.id]);
  useEffect(() => { if (params.id) setScope('all'); }, [params.id]);
  return html`<${Page} title=${tablet ? 'Notes de terrain' : 'Notes'} sub=${tablet ? 'Quick Field Notes — saisie rapide sur le terrain.' : 'Notes de service, épinglées, mentions et recherche plein texte.'}
    actions=${html`<${SearchInput} value=${q} onInput=${setQ} placeholder="Rechercher dans les notes…" />`}>
    ${one.data ? html`<${Card} title="Note mentionnée"><${NoteList} notes=${[one.data]} showRef onChange=${one.reload} /></${Card}>` : null}
    <${Card} title="Nouvelle note">
      ${!tablet ? html`<div class="grid c2" style="margin-bottom:8px">
        <${Field} label="Rattacher à"><${Select} value=${ref.type} placeholder="— Note libre —" onChange=${(e) => setRef({ type: e.currentTarget.value, job: '', person: null })}
          options=${[{ value: 'company', label: 'Une entreprise' }, { value: 'person', label: 'Une personne' }]} /></${Field}>
        ${ref.type === 'company' ? html`<${Field} label="Entreprise"><${CompanySelect} value=${ref.job} onChange=${(v) => setRef({ ...ref, job: v })} /></${Field}>` : null}
        ${ref.type === 'person' ? html`<${Field} label="Personne"><${PersonPicker} value=${ref.person && ref.person.identifier} label=${ref.person && ref.person.name} onChange=${(v) => setRef({ ...ref, person: v })} /></${Field}>` : null}
      </div>` : null}
      <${NoteComposer} refType=${refId ? refType : undefined} refId=${refId} field=${tablet} compact=${tablet} onSaved=${st.reload} />
    </${Card}>
    <${Chips} value=${scope} onChange=${setScope} items=${tablet ? [['field', 'Terrain'], ['mine', 'Mes notes'], ['pinned', 'Épinglées']]
      : [['all', 'Toutes'], ['mine', 'Mes notes'], ['mentions', 'Mes mentions'], ['pinned', 'Épinglées'], ['field', 'Terrain'], ['private', 'Privées']]} />
    <${Async} state=${st}>${(rows) => html`<${NoteList} notes=${rows} showRef onChange=${st.reload} />`}</${Async}>
  </${Page}>`;
}
