// Espace entreprise : Impôts (business.tax), Règles en vigueur (business.rules), Courriers reçus (business.docs).
import {
  html, useState, useEffect, useMemo, Page, Card, Stat, Button, Badge, Table, Tabs, Field, Input, Empty, Async, KV, ExtLink, Modal,
  rpc, useRpc, useAction, confirmDialog, fmtMoney, fmtDate, fmtDateTime, cx,
  DeclFields, readDecl, AssessRows, TaxStatus, ScaleView, RulesList, ReceiptModal, DocBody, assessTax, weekLabel, pct, DAYS,
} from './shared.js';

const EMPTY = { revenue: '', charges: '', nondeductible: '', assoc: '', donation: '' };
const SHEET = /^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+/;

// ---------------------------------------------------------------------------------------------
// Impôts
// ---------------------------------------------------------------------------------------------
function DeclareCard({ d, target, lateW, onDone }) {
  const [v, setV] = useState(EMPTY);
  const [step, setStep] = useState('form');
  const [run, busy] = useAction();
  useEffect(() => { setV(EMPTY); setStep('form'); }, [target]);
  const assocs = d.associations || [];
  const read = readDecl(v, assocs);
  const preview = read.a ? assessTax(read.a, d, { donationCap: d.donationCap, linked: read.linked }) : null;
  const live = assessTax({ revenue: Number(v.revenue) || 0, charges: Number(v.charges) || 0, nondeductible: Number(v.nondeductible) || 0, donation: v.assoc ? Number(v.donation) || 0 : 0 },
    d, { donationCap: d.donationCap, linked: read.linked });
  const fine = lateW && !lateW.paid ? lateW.fine : 0;
  const send = async () => {
    const r = await run(() => rpc('tax.boss.declare', { week: target, ...read.a }), 'Déclaration envoyée.');
    if (r) onDone();
  };
  return html`<${Card} title=${`Déclarer — ${weekLabel(target)}`} actions=${lateW ? html`<${Badge} tone="bad">En retard</${Badge}>` : html`<${Badge} tone="ok">Ouvert aujourd'hui</${Badge}>`}>
    ${lateW ? html`<div class="alert bad" style="margin-bottom:10px">Cette semaine n'a pas été déclarée à temps. ${lateW.paid
      ? `L'amende de ${fmtMoney(lateW.fine)} est déjà payée : il reste l'impôt à régler.`
      : `L'amende de ${fmtMoney(lateW.fine)} est conservée (elle ne grimpe plus une fois la déclaration envoyée) et s'ajoute à l'impôt.`}</div>` : null}
    ${d.donationBan ? html`<div class="alert bad" style="margin-bottom:10px">Dons bloqués jusqu'au ${fmtDate(d.donationBan)} (sanction fiscale).</div>` : null}
    ${step === 'form' ? html`
      <${DeclFields} value=${v} onChange=${setV} associations=${assocs} donationCap=${d.donationCap} />
      <div class="grid c2" style="margin-top:12px">
        <${Stat} label="Bénéfice imposable" value=${fmtMoney(live.taxable)} />
        <${Stat} label=${fine ? 'Impôt + amende' : 'Impôt à payer'} value=${fmtMoney(live.tax + fine)} tone="gold" hint=${d.mode === 'flat' ? `Taux unique ${pct(d.rate)}` : 'Barème progressif'} />
      </div>
      ${read.linked ? html`<div class="alert" style="margin-top:10px">L'association choisie est dirigée par la direction de votre entreprise : le don ne sera pas déductible.</div>` : null}
      <div class="row between wrap" style="margin-top:12px">
        <span class="faint" style="font-size:12px">Une seule déclaration par semaine : elle ne pourra plus être modifiée.</span>
        <${Button} kind="primary" icon="check" disabled=${!!read.error} title=${read.error || ''} onClick=${() => setStep('recap')}>Vérifier la déclaration</${Button}>
      </div>
      ${read.error && (v.revenue || v.charges) ? html`<div class="faint" style="font-size:12px;margin-top:4px">${read.error}</div>` : null}`
    : html`
      <div class="card-title">Récapitulatif avant envoi</div>
      <${AssessRows} a=${read.a} r=${preview} assocName=${read.assocName} />
      ${lateW ? html`<div class="row between" style="padding:6px 0"><span>Amende pour défaut de déclaration${lateW.paid ? ' (déjà payée)' : ''}</span><b class="num">${lateW.paid ? '' : '+ '}${fmtMoney(lateW.fine)}</b></div>` : null}
      <div class="row between" style="font-size:15px;padding-top:6px"><b>Total à payer</b><b class="num gold">${fmtMoney(preview.tax + fine)}</b></div>
      <div class="row end" style="margin-top:12px"><${Button} onClick=${() => setStep('form')}>Modifier</${Button}><${Button} kind="primary" icon="send" busy=${busy} onClick=${send}>Valider et envoyer</${Button}></div>`}
  </${Card}>`;
}

function BookCard({ d, onDone }) {
  const [url, setUrl] = useState(d.book ? d.book.url : '');
  const [login, setLogin] = useState(d.book ? d.book.login || '' : '');
  const [password, setPassword] = useState(d.book ? d.book.password || '' : '');
  const [run, busy] = useAction();
  const sheet = SHEET.test(url.trim());
  const save = async () => { if (await run(() => rpc('tax.boss.setBook', { url: url.trim(), login: sheet ? '' : login, password: sheet ? '' : password }), url.trim() ? 'Lien de comptabilité enregistré.' : 'Lien retiré.')) onDone(); };
  return html`<${Card} title="Comptabilité de l'entreprise" actions=${d.book ? html`<${Badge} tone="ok">Lien enregistré</${Badge}>` : html`<${Badge}>Facultatif</${Badge}>`}>
    <div class="col" style="gap:8px">
      <${Field} label="Google Sheets ou site de comptabilité (https)"><${Input} value=${url} maxlength="300" placeholder="https://docs.google.com/spreadsheets/d/…" onInput=${(e) => setUrl(e.currentTarget.value)} /></${Field}>
      ${url.trim() && !sheet ? html`<div class="grid c2">
        <${Field} label="Identifiant du site"><${Input} value=${login} maxlength="100" autocomplete="off" onInput=${(e) => setLogin(e.currentTarget.value)} /></${Field}>
        <${Field} label="Mot de passe du site"><${Input} value=${password} maxlength="100" autocomplete="off" onInput=${(e) => setPassword(e.currentTarget.value)} /></${Field}>
      </div>` : null}
      <div class="row between wrap">
        <span class="faint" style="font-size:12px">${d.book ? `Modifié le ${fmtDate(d.book.set_at)} par ${d.book.set_name}. ` : ''}Recommandé : il facilite les contrôles. Partagez la feuille en lecture « à toute personne disposant du lien ».</span>
        <div class="row">${d.book ? html`<${ExtLink} href=${d.book.url}>Ouvrir</${ExtLink}>` : null}<${Button} kind="primary" busy=${busy} onClick=${save}>Enregistrer</${Button}></div>
      </div>
    </div>
  </${Card}>`;
}

function TaxApp({ params = {} }) {
  const st = useRpc('tax.boss.overview', {}, []);
  const [tab, setTab] = useState('week');
  const [open, setOpen] = useState(params.id || null);
  const [run, busy] = useAction();
  useEffect(() => { if (params.id) setOpen(params.id); }, [params.id]);
  // Rafraîchit tant qu'un paiement est en cours d'exécution en jeu
  useEffect(() => {
    if (!st.data || !st.data.paying) return undefined;
    const h = setTimeout(st.reload, 4000); return () => clearTimeout(h);
  }, [st.data]);
  const pay = async (decl, after) => {
    const ok = await confirmDialog('Payer cet impôt ?', `${fmtMoney(decl.due)} seront prélevés sur le compte société et versés à la trésorerie de l'État.`, { okLabel: 'Payer' });
    if (!ok) return;
    const r = await run(() => rpc('tax.boss.pay', { id: decl.id }), 'Paiement lancé : il est exécuté en jeu dans quelques instants.');
    if (r) { st.reload(); after && after(); }
  };
  return html`<${Page} title="Impôts" sub=${st.data ? `${st.data.company} — déclaration hebdomadaire, chaque ${DAYS[st.data.day]}` : 'Déclaration hebdomadaire'}
    actions=${html`<${Button} size="sm" icon="refresh" onClick=${st.reload}>Actualiser</${Button}>`}>
    <${Async} state=${st}>${(d) => {
      if (!d.taxable) return html`<${Empty} text="Votre entreprise n'est pas soumise à l'impôt." />`;
      const lateW = d.lateWeeks[0] || null;
      const target = lateW ? lateW.week : !d.current && d.open ? d.week : null;
      const cols = [
        { key: 'week', label: 'Semaine', render: (h) => weekLabel(h.week) },
        { key: 'taxable', label: 'Bénéfice imposable', num: true, render: (h) => (h.missing ? '—' : fmtMoney(h.taxable)) },
        { key: 'tax', label: 'Impôt', num: true, render: (h) => fmtMoney(h.tax) },
        { key: 'due', label: 'Reste dû', num: true, render: (h) => (h.status === 'declared' && h.due ? html`<b class="warn">${fmtMoney(h.due)}</b>` : '—') },
        { key: 'status', label: 'État', render: (h) => html`<${TaxStatus} d=${h} />` },
        { key: 'act', label: '', render: (h) => (h.status === 'declared' && h.due > 0 ? html`<${Button} size="sm" kind="primary" busy=${busy} onClick=${(e) => { e.stopPropagation(); pay(h); }}>Payer</${Button}>` : null) },
      ];
      return html`<div class="col" style="gap:12px">
        <div class="grid c4">
          <${Stat} label="Semaine à déclarer" value=${weekLabel(d.week).replace('semaine du ', '')} hint=${d.open ? 'Déclarations ouvertes' : `Ouvertes le ${DAYS[d.day]}`} />
          <${Stat} label="Reste à payer" value=${fmtMoney(d.dueTotal)} tone=${d.dueTotal ? 'warn' : 'ok'} hint=${`${d.unpaid.length} semaine(s)`} />
          <${Stat} label="Semaines non déclarées" value=${d.lateWeeks.length} tone=${d.lateWeeks.length ? 'bad' : ''} />
          <${Stat} label="Comptabilité" value=${d.book ? 'Déposée' : 'Non déposée'} tone=${d.book ? 'ok' : ''} />
        </div>
        <${Tabs} value=${tab} onChange=${setTab} tabs=${[
          { id: 'week', label: 'Semaine en cours' }, { id: 'unpaid', label: 'À payer', count: d.unpaid.length },
          { id: 'history', label: 'Historique' }, { id: 'books', label: 'Comptabilité' }, { id: 'subsidies', label: 'Subventions', count: d.subsidies.filter((s) => s.status === 'active').length },
        ]} />
        ${tab === 'week' ? html`<div class="grid c2" style="align-items:start">
          ${target ? html`<${DeclareCard} d=${d} target=${target} lateW=${lateW} onDone=${st.reload} />`
            : d.current ? html`<${Card} title=${`Déclaration — ${weekLabel(d.current.week)}`}>
                <div class="col" style="gap:10px"><div class="row between"><${TaxStatus} d=${d.current} /><b class="num gold">${fmtMoney(d.current.status === 'declared' ? d.current.due : 0)}</b></div>
                <div class="row end"><${Button} onClick=${() => setOpen(d.current.id)}>Voir le reçu</${Button}>${d.current.status === 'declared' && d.current.due > 0 ? html`<${Button} kind="primary" busy=${busy} onClick=${() => pay(d.current)}>Payer</${Button}>` : null}</div></div>
              </${Card}>`
            : html`<${Card} title="Déclarations fermées"><div class="muted">Les déclarations sont ouvertes uniquement le <b>${DAYS[d.day]}</b>, pour la semaine écoulée. Revenez ce jour-là.</div></${Card}>`}
          <${Card} title="Barème en vigueur"><div class="col" style="gap:10px"><${ScaleView} s=${d} /><${RulesList} s=${d} /></div></${Card}>
        </div>` : null}
        ${tab === 'unpaid' ? html`<${Card} flush><${Table} rows=${d.unpaid} columns=${cols} onRow=${(h) => setOpen(h.id)} empty="Rien à payer : votre entreprise est à jour." /></${Card}>` : null}
        ${tab === 'history' ? html`<${Card} flush><${Table} rows=${d.history} columns=${cols} onRow=${(h) => setOpen(h.id)} empty="Aucune déclaration." /></${Card}>` : null}
        ${tab === 'books' ? html`<${BookCard} d=${d} onDone=${st.reload} />` : null}
        ${tab === 'subsidies' ? html`<${Card} flush><${Table} rows=${d.subsidies} empty="Aucune subvention." columns=${[
          { key: 'number', label: 'N°' }, { key: 'amount', label: 'Par semaine', num: true, render: (s) => fmtMoney(s.amount) },
          { key: 'paid_weeks', label: 'Versements', render: (s) => `${s.paid_weeks}${s.weeks ? ` / ${s.weeks}` : ''}` },
          { key: 'total_paid', label: 'Total reçu', num: true, render: (s) => fmtMoney(s.total_paid) },
          { key: 'status', label: 'État', render: (s) => html`<${Badge} tone=${s.status === 'active' ? 'ok' : ''}>${s.status === 'active' ? 'En cours' : s.status === 'done' ? 'Terminée' : 'Arrêtée'}</${Badge}>` },
        ]} /></${Card}>` : null}
        ${open ? html`<${ReceiptModal} id=${open} onClose=${() => setOpen(null)} onChanged=${st.reload}
          footer=${(decl, reload) => (decl.status === 'declared' && decl.due > 0 ? html`<${Button} kind="primary" busy=${busy} onClick=${() => pay(decl, reload)}>Payer ${fmtMoney(decl.due)}</${Button}>` : null)} />` : null}
      </div>`;
    }}</${Async}>
  </${Page}>`;
}

// ---------------------------------------------------------------------------------------------
// Règles en vigueur
// ---------------------------------------------------------------------------------------------
function RulesApp() {
  const st = useRpc('tax.rules', {}, []);
  return html`<${Page} title="Règles en vigueur" sub="Barème fiscal et textes publiés par le M.C.C.A">
    <${Async} state=${st}>${(d) => html`<div class="grid c2" style="align-items:start">
      <${Card} title=${d.doc ? `${d.doc.title} (version ${d.doc.version})` : 'Texte des règles'}>
        ${d.doc ? html`<div class="col" style="gap:10px">
          ${d.doc.url ? html`<div class="row"><${ExtLink} href=${d.doc.url}>Ouvrir le document PDF</${ExtLink}></div>` : null}
          <${DocBody} body=${d.doc.body} />
          <div class="faint" style="font-size:12px">Publié le ${fmtDateTime(d.doc.at)} par ${d.doc.published_name}.</div>
        </div>` : html`<${Empty} text="Aucun texte publié pour le moment." icon="doc" />`}
      </${Card}>
      <div class="col" style="gap:12px">
        <${Card} title="Barème en vigueur"><${ScaleView} s=${d} /></${Card}>
        <${Card} title="Échéances et sanctions"><${RulesList} s=${d} /></${Card}>
      </div>
    </div>`}</${Async}>
  </${Page}>`;
}

// ---------------------------------------------------------------------------------------------
// Courriers reçus
// ---------------------------------------------------------------------------------------------
function DocsApp({ params = {} }) {
  const st = useRpc('fiscal.docs.inbox', {}, []);
  const [sel, setSel] = useState(params.id || null);
  const [filter, setFilter] = useState('all');
  useEffect(() => { if (params.id) setSel(params.id); }, [params.id]);
  const open = async (doc) => {
    setSel(doc.id);
    if (!doc.read_at) {
      try { await rpc('fiscal.docs.read', { id: doc.id }); st.setData((x) => ({ ...x, unread: Math.max(0, x.unread - 1), list: x.list.map((y) => (y.id === doc.id ? { ...y, read_at: Date.now() } : y)) })); } catch { /* lu au prochain chargement */ }
    }
  };
  useEffect(() => { if (st.data && sel) { const d = st.data.list.find((x) => x.id === sel); if (d && !d.read_at) open(d); } }, [st.data && st.data.list.length, sel]);
  return html`<${Page} title="Courriers reçus" sub="Documents transmis par le gouvernement à votre entreprise">
    <${Async} state=${st}>${(d) => {
      const list = d.list.filter((x) => filter === 'all' || (filter === 'unread' ? !x.read_at : x.kind === filter));
      const cur = d.list.find((x) => x.id === sel);
      return html`<div class="split">
        <${Card} flush>
          <div style="padding:10px"><${Tabs} value=${filter} onChange=${setFilter} tabs=${[{ id: 'all', label: 'Tous' }, { id: 'unread', label: 'Non lus', count: d.unread }]} /></div>
          ${list.length ? html`<div class="list scroll" style="max-height:520px">${list.map((x) => html`<div class=${cx('item', x.id === sel && 'on')} onClick=${() => open(x)}>
            <div class="row between"><b class="ellipsis" style=${x.read_at ? 'font-weight:500' : ''}>${x.title}</b>${x.read_at ? null : html`<${Badge} tone="gold">Nouveau</${Badge}>`}</div>
            <div class="faint" style="font-size:12px">${d.kinds[x.kind] || x.kind} · ${fmtDate(x.created_at)}</div></div>`)}</div>` : html`<${Empty} text="Aucun courrier." icon="mail" />`}
        </${Card}>
        <${Card}>${cur ? html`<div class="col" style="gap:10px">
          <div class="row between wrap"><h2 style="margin:0">${cur.title}</h2><${Badge} tone=${cur.kind === 'formal_notice' || cur.kind === 'warrant' ? 'bad' : 'info'}>${d.kinds[cur.kind] || cur.kind}</${Badge}></div>
          <div class="faint" style="font-size:12px">Envoyé le ${fmtDateTime(cur.created_at)} par ${cur.sent_name}${cur.sent_service ? ` — ${cur.sent_service}` : ''}${cur.read_at ? ` · lu le ${fmtDateTime(cur.read_at)}${cur.read_name ? ` par ${cur.read_name}` : ''}` : ''}</div>
          ${cur.url ? html`<div class="alert info"><${ExtLink} href=${cur.url}>Ouvrir le document joint (PDF)</${ExtLink}></div>` : null}
          <div class="paper" style="padding:24px 28px"><${DocBody} body=${cur.body} /></div>
        </div>` : html`<${Empty} text="Sélectionnez un courrier." icon="mail" />`}</${Card}>
      </div>`;
    }}</${Async}>
  </${Page}>`;
}

export { TaxApp, RulesApp, DocsApp };
