// Apps du socle : Mon compte (accès au site web), Journal d'audit.
import { registerApp } from '../../registry.js';
import {
  html, useState, Page, Card, Field, Input, Button, KV, Table, Badge, useRpc, useAction, rpc, useSession, fmtDateTime, SearchInput, Async, inGameHint,
} from './shared.js';

function AccountApp() {
  const session = useSession();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [run, busy] = useAction();
  const inGame = session.device !== 'web';
  const save = async () => {
    if (pw !== pw2) return run(async () => { throw new Error('Les deux mots de passe ne correspondent pas.'); });
    const r = await run(() => rpc('account.setWebPassword', { password: pw }), 'Accès au site activé.');
    if (r) { setPw(''); setPw2(''); session.refresh && session.refresh(); }
    return r;
  };
  const r = session.role;
  return html`<${Page} title="Mon compte" sub="Compte lié à votre personnage, créé automatiquement.">
    <div class="grid c2">
      <${Card} title="Identité">
        <${KV} items=${[
          ['Nom', r.name], ['Identifiant du site', html`<code class="mono gold">${session.account.handle}</code>`],
          ['Métier', r.job || '—'], ['Grade', r.gradeLabel || '—'],
          ['Habilitations', html`<span class="row wrap" style="gap:5px">${[
            html`<${Badge}>Citoyen</${Badge}>`, r.boss && html`<${Badge} tone="info">Direction · ${r.boss.label}</${Badge}>`,
            r.service && html`<${Badge} tone="gold">${r.service.label}</${Badge}>`, r.governor && html`<${Badge} tone="gold">Gouverneur</${Badge}>`,
            r.judge && html`<${Badge} tone="info">Magistrat</${Badge}>`].filter(Boolean)}</span>`],
        ]} />
      </${Card}>
      <${Card} title="Accès au site web">
        <div class="col">
          <div class=${session.account.webAccess ? 'alert ok' : 'alert info'}>${session.account.webAccess ? 'Accès au site actif.' : "L'accès au site n'est pas encore activé."}
            ${' '}Connectez-vous avec l'identifiant <b class="mono">${session.account.handle}</b>.</div>
          ${inGame ? html`
            <${Field} label="Nouveau mot de passe" hint="8 caractères minimum. Il remplace l'ancien et déconnecte les autres sessions."><${Input} type="password" value=${pw} onInput=${(e) => setPw(e.currentTarget.value)} /></${Field}>
            <${Field} label="Confirmer"><${Input} type="password" value=${pw2} onInput=${(e) => setPw2(e.currentTarget.value)} /></${Field}>
            <div class="row end">
              ${session.account.webAccess ? html`<${Button} kind="danger" busy=${busy} onClick=${() => run(() => rpc('account.revokeWeb'), 'Accès au site révoqué.').then(() => session.refresh && session.refresh())}>Révoquer l'accès</${Button}>` : null}
              <${Button} kind="primary" busy=${busy} disabled=${pw.length < 8} onClick=${save}>${session.account.webAccess ? 'Changer le mot de passe' : "Activer l'accès"}</${Button}>
            </div>` : html`<div class="muted">${inGameHint}</div>`}
        </div>
      </${Card}>
    </div>
  </${Page}>`;
}

function AuditApp() {
  const [q, setQ] = useState('');
  const st = useRpc('audit.list', { q }, [q]);
  return html`<${Page} title="Journal d'audit" sub="Toutes les actions sensibles, horodatées." actions=${html`<${SearchInput} value=${q} onInput=${setQ} />`}>
    <${Card} flush><${Async} state=${st}>${(rows) => html`<${Table} maxHeight=${640} rows=${rows} columns=${[
      { key: 'created_at', label: 'Date', render: (r) => fmtDateTime(r.created_at), width: '130px' },
      { key: 'actor_name', label: 'Agent', render: (r) => html`<div>${r.actor_name}</div><div class="faint" style="font-size:11.5px">${r.actor_grade} · ${r.device}</div>` },
      { key: 'action', label: 'Action', render: (r) => html`<code class="mono">${r.action}</code>` },
      { key: 'target', label: 'Cible' },
      { key: 'details', label: 'Détails', render: (r) => html`<span class="muted" style="font-size:12.5px">${r.details}</span>` },
    ]} />`}</${Async}></${Card}>
  </${Page}>`;
}

registerApp({ id: 'base.account', title: 'Mon compte', icon: 'user', group: 'system', need: 'any', order: 900, component: AccountApp, size: [760, 520] });
registerApp({ id: 'base.audit', title: "Journal d'audit", icon: 'clock', group: 'system', need: 'mcca.logs', devices: ['pc', 'web'], order: 910, component: AuditApp });
