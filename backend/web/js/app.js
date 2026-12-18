import { api, esc, toast, token } from './api.js';
if (!token.get()) location.href = '/';
const $ = (s, el = document) => el.querySelector(s);
const view = $('#view');
let ME = null;
const ADMIN = 9;
const fmt = (d) => d ? new Date(d).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—';
const statusTag = (s) => `<span class="tag ${s === 'valide' ? 'green' : s === 'annule' ? 'red' : 'gray'}">${esc(s)}</span>`;

const modal = { open(html, wide) { $('#modal').classList.toggle('wide', !!wide); $('#modal-box').innerHTML = html; $('#modal').classList.add('open'); },
  close() { $('#modal').classList.remove('open'); } };
$('#modal').addEventListener('click', (e) => (e.target.id === 'modal' || e.target.dataset.close !== undefined) && modal.close());

function header(title, sub = '', actions = '') {
  return `<div class="top"><div><button class="btn sm menu-btn" id="menu">☰</button><h1>${title}</h1><p class="mut">${sub}</p></div><div class="cta">${actions}</div></div>`;
}
document.addEventListener('click', (e) => { if (e.target.id === 'menu') $('#side').classList.toggle('open'); });

async function openFile(id, fmtx, dl) {
  toast('Génération LibreOffice en cours…');
  const res = await api(`/documents/${id}/file.${fmtx}${dl ? '?dl=1' : ''}`, { raw: true });
  const url = URL.createObjectURL(await res.blob());
  if (dl) { const a = Object.assign(document.createElement('a'), { href: url, download: `${id}.${fmtx}` });
    const cd = res.headers.get('content-disposition'); const m = cd && cd.match(/filename="([^"]+)"/); if (m) a.download = m[1]; a.click(); }
  else modal.open(`<div class="top"><h3>Aperçu PDF</h3><button class="btn sm" data-close>Fermer</button></div><iframe class="preview" src="${url}"></iframe>`, true);
}

async function showDoc(id) {
  const d = await api('/documents/' + id);
  const html = await (await api(`/documents/${id}/preview`, { raw: true })).text();
  modal.open(`<div class="top"><div><span class="tag">${esc(d.number)}</span><h3 style="margin-top:6px">${esc(d.title)}</h3>
    <p class="mut">Par ${esc(d.author_name)} · ${fmt(d.created_at)} · ${statusTag(d.status)}</p></div>
    <div class="cta"><button class="btn sm gold" data-f="pdf">PDF</button><button class="btn sm" data-f="pdf" data-dl>⬇ PDF</button>
    <button class="btn sm" data-f="odt" data-dl>⬇ ODT (LibreOffice)</button><button class="btn sm" data-f="docx" data-dl>⬇ Word</button>
    ${ME.grade >= 5 ? `<select id="st" style="width:auto"><option value="">Statut…</option><option>valide</option><option>annule</option><option>archive</option></select>` : ''}
    <button class="btn sm" data-close>✕</button></div></div>
    <iframe class="preview" sandbox="" id="pv"></iframe>`, true);
  $('#pv').srcdoc = html;
  $('#modal-box').querySelectorAll('[data-f]').forEach((b) => b.onclick = () => openFile(id, b.dataset.f, b.hasAttribute('data-dl')).catch((e) => toast(e.message)));
  const st = $('#st'); if (st) st.onchange = async () => { if (!st.value) return; await api(`/documents/${id}/status`, { method: 'PATCH', body: { status: st.value } }); toast('Statut mis à jour'); modal.close(); route(); };
}

const views = {
  async dash() {
    const [s, docs] = await Promise.all([api('/stats'), api('/documents')]);
    view.innerHTML = header(`Bonjour, ${esc(ME.display_name || ME.username)}`, `${esc(ME.role_title || '')} · Grade ${ME.grade}`, `<a class="btn gold" href="#/nouveau">✒️ Nouveau document</a>`) + `
      <div class="kpis">
        <div class="kpi glass"><span>Documents émis</span><b>${s.docs}</b></div>
        <div class="kpi glass"><span>Cette semaine</span><b style="color:var(--gold2)">${s.week}</b></div>
        <div class="kpi glass"><span>Agents actifs</span><b>${s.agents}</b></div>
        <div class="kpi glass"><span>Registres</span><b>${s.registers}</b></div>
      </div>
      <div class="glass tw"><h3 style="padding:14px">Derniers documents</h3>${docTable(docs.slice(0, 8))}</div>`;
    bindDocTable();
  },
  async nouveau(slug) {
    const tpls = await api('/templates');
    const t = tpls.find((x) => x.slug === slug);
    if (!t) {
      view.innerHTML = header('Nouveau document', 'Choisissez un modèle officiel. LibreOffice s\'occupe de la mise en page.') +
        `<div class="grid2">${tpls.map((x) => `<div class="card glass click" data-s="${esc(x.slug)}"><span class="tag">${esc(x.register_slug)}</span>
        <h3>${esc(x.name)}</h3><p class="mut">${x.fields.length} champs · grade ${x.min_grade}+</p></div>`).join('') || '<div class="empty">Aucun modèle accessible.</div>'}</div>`;
      view.querySelectorAll('[data-s]').forEach((c) => c.onclick = () => (location.hash = '#/nouveau/' + c.dataset.s));
      return;
    }
    view.innerHTML = header(esc(t.name), `Registre : ${esc(t.register_slug)} — numéro attribué automatiquement`, `<a class="btn" href="#/nouveau">← Modèles</a>`) +
      `<form class="glass" style="padding:26px;max-width:860px" id="f-doc">
      ${t.fields.map((f) => `<label>${esc(f.label)}${f.required ? ' *' : ''}</label>${input(f)}`).join('')}
      <div class="err"></div><div class="cta" style="margin-top:18px"><button class="btn gold">Générer et enregistrer au registre</button></div></form>`;
    $('#f-doc').onsubmit = async (e) => {
      e.preventDefault(); const btn = e.target.querySelector('button'); btn.disabled = true;
      try { const r = await api('/documents', { body: { template: t.slug, values: Object.fromEntries(new FormData(e.target)) } });
        toast(`Document ${r.number} enregistré`); location.hash = '#/documents'; setTimeout(() => showDoc(r.id), 300);
      } catch (x) { $('.err', e.target).textContent = x.message; } finally { btn.disabled = false; }
    };
  },
  async documents() {
    const regs = await api('/registers');
    view.innerHTML = header('Documents', 'Tous les documents émis auxquels votre grade donne accès.', `<a class="btn gold" href="#/nouveau">✒️ Nouveau</a>`) +
      `<div class="toolbar"><input id="q" placeholder="Rechercher (numéro, titre, auteur)…"><select id="rg"><option value="">Tous les registres</option>${regs.map((r) => `<option value="${esc(r.slug)}">${esc(r.name)}</option>`).join('')}</select></div>
      <div class="glass tw" id="list"></div>`;
    const load = async () => { $('#list').innerHTML = docTable(await api(`/documents?q=${encodeURIComponent($('#q').value)}&register=${$('#rg').value}`)); bindDocTable(); };
    let t; $('#q').oninput = () => { clearTimeout(t); t = setTimeout(load, 250); }; $('#rg').onchange = load; load();
  },
  async registres() {
    const regs = await api('/registers');
    view.innerHTML = header('Registres officiels', 'Chaque document reçoit un numéro unique et séquentiel dans son registre.',
      ME.grade >= ADMIN ? `<button class="btn" id="new-reg">+ Registre</button>` : '') +
      `<div class="grid2">${regs.map((r) => `<div class="card glass click" data-r="${esc(r.slug)}"><span class="tag">${esc(r.prefix)}</span>
        <h3>${esc(r.name)}</h3><p class="mut">${r.total} acte(s) · prochain n° ${r.next_number} · grade ${r.min_grade}+</p></div>`).join('')}</div>`;
    view.querySelectorAll('[data-r]').forEach((c) => c.onclick = async () => {
      const docs = await api('/documents?register=' + c.dataset.r);
      view.innerHTML = header(esc(regs.find((r) => r.slug === c.dataset.r).name), `${docs.length} acte(s)`, `<a class="btn" href="#/registres">← Registres</a>`) + `<div class="glass tw">${docTable(docs)}</div>`;
      bindDocTable();
    });
    $('#new-reg')?.addEventListener('click', () => formModal('Nouveau registre', [
      ['slug', 'Identifiant (ex: contrats)'], ['name', 'Nom'], ['prefix', 'Préfixe (ex: CTR)'], ['min_grade', 'Grade minimum', 'number'],
    ], async (d) => { await api('/registers', { body: { ...d, prefix: d.prefix.toUpperCase(), min_grade: +d.min_grade } }); route(); }));
  },
  async modeles() {
    const [tpls, regs] = await Promise.all([api('/templates'), api('/registers')]);
    view.innerHTML = header('Modèles de documents', 'Variables : {{champ}}, {{numero}}, {{date_emission}}, {{auteur}}, {{fonction}} · {{saut_de_page}} · {{#si champ}}…{{/si}} · {{#lignes champ}}{{i}} {{ligne}}{{/lignes}}',
      `<button class="btn gold" id="new">+ Nouveau modèle</button>`) +
      `<div class="grid2">${tpls.map((t) => `<div class="card glass click" data-s="${esc(t.slug)}"><span class="tag">${esc(t.register_slug)}</span><h3>${esc(t.name)}</h3><p class="mut">${esc(t.slug)} · grade ${t.min_grade}+</p></div>`).join('')}</div>`;
    const edit = (t = { slug: '', name: '', register_slug: regs[0]?.slug, min_grade: 0, fields: [{ key: 'objet', label: 'Objet', type: 'text', required: true }], body: '<h1>TITRE N° {{numero}}</h1>\n<p>{{objet}}</p>' }) => {
      view.innerHTML = header(t.name ? 'Modifier : ' + esc(t.name) : 'Nouveau modèle', '', `<a class="btn" href="#/modeles">← Retour</a>`) + `
      <form id="f-t" class="editor"><div class="glass" style="padding:22px">
        <div class="row"><div><label>Identifiant</label><input name="slug" value="${esc(t.slug)}" ${t.slug ? 'readonly' : ''} required></div><div><label>Nom</label><input name="name" value="${esc(t.name)}" required></div></div>
        <div class="row"><div><label>Registre</label><select name="register_slug">${regs.map((r) => `<option ${r.slug === t.register_slug ? 'selected' : ''} value="${esc(r.slug)}">${esc(r.name)}</option>`).join('')}</select></div>
        <div><label>Grade minimum</label><input name="min_grade" type="number" min="0" max="10" value="${t.min_grade}"></div></div>
        <label>Champs (JSON) — types : text, textarea, date, number, select</label><textarea name="fields" style="min-height:220px;font-family:monospace;font-size:.85em">${esc(JSON.stringify(t.fields, null, 2))}</textarea>
        <label>Mise en page (HTML)</label><textarea name="body" style="min-height:320px;font-family:monospace;font-size:.85em">${esc(t.body)}</textarea>
        <div class="err"></div><div class="cta" style="margin-top:14px"><button class="btn gold">Enregistrer</button>${t.slug ? '<button type="button" class="btn danger" id="del">Supprimer</button>' : ''}</div>
      </div><div class="glass" style="padding:16px"><p class="mut" style="margin-bottom:10px">Aperçu (valeurs d'exemple)</p><iframe class="preview" sandbox="" id="pv"></iframe></div></form>`;
      const f = $('#f-t');
      const prev = () => { try { const fields = JSON.parse(f.fields.value); let h = f.body.value;
        fields.forEach((x) => (h = h.replaceAll(`{{${x.key}}}`, `<span style="background:#fff3c4">[${esc(x.label)}]</span>`)));
        h = h.replace(/\{\{saut_de_page\}\}/g, '<hr style="border:2px dashed #c9a227"><p style="text-align:center;color:#999">— nouvelle page —</p>').replace(/\{\{[#\/][^}]*\}\}/g, '');
        $('#pv').srcdoc = `<body style="font-family:serif;padding:30px;line-height:1.5">${h}</body>`; } catch {} };
      f.oninput = prev; prev();
      f.onsubmit = async (e) => { e.preventDefault(); try { const d = Object.fromEntries(new FormData(f));
        await api('/templates', { body: { ...d, min_grade: +d.min_grade, fields: JSON.parse(d.fields) } }); toast('Modèle enregistré'); location.hash = '#/modeles'; route();
      } catch (x) { $('.err', f).textContent = x.message; } };
      $('#del')?.addEventListener('click', async () => { if (confirm('Supprimer ce modèle ?')) { await api('/templates/' + t.slug, { method: 'DELETE' }); location.hash = '#/modeles'; route(); } });
    };
    $('#new').onclick = () => edit();
    view.querySelectorAll('[data-s]').forEach((c) => c.onclick = () => edit(tpls.find((t) => t.slug === c.dataset.s)));
  },
  async utilisateurs() {
    const users = await api('/admin/users');
    view.innerHTML = header('Utilisateurs', `${users.length} compte(s)`, `<button class="btn gold" id="new">+ Créer un agent</button>`) +
      `<div class="glass tw"><table class="t"><tr><th>Agent</th><th>Fonction</th><th>Grade</th><th>Statut</th><th>Dernière connexion</th><th></th></tr>
      ${users.map((u) => `<tr><td><b>${esc(u.display_name || u.username)}</b><br><small class="mut">@${esc(u.username)}</small></td><td>${esc(u.role_title)}</td><td>${u.grade}</td>
      <td>${u.active ? (u.locked_until && new Date(u.locked_until) > new Date() ? '<span class="tag red">verrouillé</span>' : '<span class="tag green">actif</span>') : '<span class="tag gray">désactivé</span>'}</td>
      <td>${fmt(u.last_login)}</td><td style="white-space:nowrap"><button class="btn sm" data-e="${u.id}">Modifier</button> <button class="btn sm" data-p="${u.id}">🔑</button></td></tr>`).join('')}</table></div>`;
    $('#new').onclick = () => formModal('Créer un agent', [['username', 'Identifiant'], ['display_name', 'Nom RP'], ['role_title', 'Fonction (ex: Ministre)'], ['grade', 'Grade (0-10)', 'number']],
      async (d) => { const r = await api('/admin/users', { body: { ...d, grade: +d.grade } }); secret('Agent créé', `Mot de passe provisoire de <b>${esc(d.username)}</b> :`, r.password); });
    view.querySelectorAll('[data-e]').forEach((b) => b.onclick = () => { const u = users.find((x) => x.id == b.dataset.e);
      formModal('Modifier ' + u.username, [['display_name', 'Nom RP', 'text', u.display_name], ['role_title', 'Fonction', 'text', u.role_title], ['grade', 'Grade', 'number', u.grade],
        ['active', 'Statut', ['1:Actif', '0:Désactivé'], u.active ? '1' : '0']],
        async (d) => { await api('/admin/users/' + u.id, { method: 'PATCH', body: { ...d, grade: +d.grade, active: d.active === '1' } }); toast('Agent mis à jour'); route(); }); });
    view.querySelectorAll('[data-p]').forEach((b) => b.onclick = async () => { if (!confirm('Réinitialiser le mot de passe ?')) return;
      const r = await api(`/admin/users/${b.dataset.p}/reset-password`, { body: {} }); secret('Mot de passe réinitialisé', 'Nouveau mot de passe provisoire :', r.password); });
  },
  async codes() {
    const codes = await api('/admin/access-codes');
    view.innerHTML = header("Codes d'accès", "Donnez un code à un joueur : il crée lui-même son compte avec le grade prévu.", `<button class="btn gold" id="new">+ Générer un code</button>`) +
      `<div class="glass tw"><table class="t"><tr><th>Code</th><th>Fonction</th><th>Grade</th><th>Utilisations restantes</th><th>Expire</th><th>Créé par</th><th></th></tr>
      ${codes.map((c) => `<tr><td><span class="secret" style="font-size:.9em;margin:0">${esc(c.code)}</span></td><td>${esc(c.role_title)}</td><td>${c.grade}</td><td>${c.uses_left}</td><td>${fmt(c.expires_at)}</td><td>${esc(c.created_by)}</td>
      <td><button class="btn sm danger" data-d="${c.id}">Révoquer</button></td></tr>`).join('') || '<tr><td colspan="7" class="empty">Aucun code.</td></tr>'}</table></div>`;
    $('#new').onclick = () => formModal("Générer un code d'accès", [['role_title', 'Fonction', 'text', 'Agent'], ['grade', 'Grade', 'number', 1], ['uses', 'Nombre d\'utilisations', 'number', 1], ['days', 'Validité (jours)', 'number', 7]],
      async (d) => { const r = await api('/admin/access-codes', { body: { role_title: d.role_title, grade: +d.grade, uses: +d.uses, days: +d.days } }); secret('Code généré', 'Transmettez ce code :', r.code); });
    view.querySelectorAll('[data-d]').forEach((b) => b.onclick = async () => { await api('/admin/access-codes/' + b.dataset.d, { method: 'DELETE' }); route(); });
  },
  async journal() {
    view.innerHTML = header("Journal d'audit", 'Chaque action sensible est enregistrée.') + `<div class="toolbar"><input id="q" placeholder="Filtrer par agent ou action…"></div><div class="glass tw" id="list"></div>`;
    const load = async () => { const rows = await api('/admin/audit?q=' + encodeURIComponent($('#q').value));
      $('#list').innerHTML = `<table class="t"><tr><th>Date</th><th>Agent</th><th>Action</th><th>Détails</th></tr>${rows.map((r) => `<tr><td>${fmt(r.at)}</td><td>${esc(r.actor)}</td><td><span class="tag ${/fail|delete/.test(r.action) ? 'red' : ''}">${esc(r.action)}</span></td><td><small class="mut">${esc(typeof r.details === 'string' ? r.details : JSON.stringify(r.details))}</small></td></tr>`).join('')}</table>`; };
    let t; $('#q').oninput = () => { clearTimeout(t); t = setTimeout(load, 250); }; load();
  },
  async compte() {
    view.innerHTML = header('Mon compte', `@${esc(ME.username)} · ${esc(ME.role_title)} · grade ${ME.grade}`, `<button class="btn danger" id="out">Se déconnecter</button>`) +
      `<form class="glass" id="f-pw" style="padding:26px;max-width:480px"><h3>Changer de mot de passe</h3>
      <label>Mot de passe actuel</label><input type="password" name="current" required autocomplete="current-password">
      <label>Nouveau (10+ car., 1 majuscule, 1 chiffre)</label><input type="password" name="next" required autocomplete="new-password">
      <div class="err"></div><button class="btn gold" style="margin-top:14px">Mettre à jour</button></form>`;
    $('#out').onclick = () => { token.clear(); location.href = '/'; };
    $('#f-pw').onsubmit = async (e) => { e.preventDefault(); try { const r = await api('/auth/password', { body: Object.fromEntries(new FormData(e.target)) }); token.set(r.token); toast('Mot de passe modifié'); e.target.reset(); } catch (x) { $('.err', e.target).textContent = x.message; } };
  },
};

function input(f) {
  const req = f.required ? 'required' : '';
  if (f.type === 'textarea') return `<textarea name="${esc(f.key)}" ${req}></textarea>`;
  if (f.type === 'select') return `<select name="${esc(f.key)}" ${req}>${(f.options || []).map((o) => `<option>${esc(o)}</option>`).join('')}</select>`;
  return `<input name="${esc(f.key)}" type="${f.type === 'date' ? 'date' : f.type === 'number' ? 'number' : 'text'}" ${req}>`;
}
function docTable(docs) {
  if (!docs.length) return '<div class="empty">Aucun document.</div>';
  return `<table class="t"><tr><th>Numéro</th><th>Titre</th><th>Auteur</th><th>Date</th><th>Statut</th></tr>${docs.map((d) =>
    `<tr class="click" data-id="${d.id}" style="cursor:pointer"><td><span class="tag">${esc(d.number)}</span></td><td>${esc(d.title)}</td><td>${esc(d.author_name)}</td><td>${fmt(d.created_at)}</td><td>${statusTag(d.status)}</td></tr>`).join('')}</table>`;
}
function bindDocTable() { view.querySelectorAll('tr[data-id]').forEach((tr) => tr.onclick = () => showDoc(tr.dataset.id).catch((e) => toast(e.message))); }
function formModal(title, fields, onSubmit) {
  modal.open(`<h3>${title}</h3><form id="mf">${fields.map(([k, l, type = 'text', v = '']) => `<label>${l}</label>${Array.isArray(type)
    ? `<select name="${k}">${type.map((o) => { const [val, lab] = o.split(':'); return `<option value="${val}" ${String(v) === val ? 'selected' : ''}>${lab}</option>`; }).join('')}</select>`
    : `<input name="${k}" type="${type}" value="${esc(v ?? '')}" required>`}`).join('')}<div class="err"></div>
    <div class="cta" style="margin-top:14px"><button class="btn gold">Valider</button><button type="button" class="btn" data-close>Annuler</button></div></form>`);
  $('#mf').onsubmit = async (e) => { e.preventDefault(); try { await onSubmit(Object.fromEntries(new FormData(e.target))); if (!$('#modal-box .secret')) modal.close(); } catch (x) { $('.err', e.target).textContent = x.message; } };
}
function secret(title, txt, value) {
  modal.open(`<h3>${title}</h3><p class="mut" style="margin-top:8px">${txt}</p><div class="secret">${esc(value)}</div><p class="mut" style="font-size:.85em">Il ne sera plus affiché. Copiez-le maintenant.</p>
    <button class="btn gold" data-close style="margin-top:14px">J'ai copié</button>`);
  $('#modal-box [data-close]').addEventListener('click', () => route());
}

async function route() {
  const [name = '', arg] = location.hash.replace(/^#\/?/, '').split('/');
  const v = views[name] ? name : 'dash';
  document.querySelectorAll('.side a[data-v]').forEach((a) => a.classList.toggle('on', a.dataset.v === v));
  $('#side').classList.remove('open');
  if (['modeles', 'utilisateurs', 'codes', 'journal'].includes(v) && ME.grade < ADMIN) return (location.hash = '#/');
  view.innerHTML = '<div class="empty">Chargement…</div>';
  try { await views[v](arg); } catch (e) { view.innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}

ME = await api('/auth/me');
$('#me-name').textContent = ME.display_name || ME.username; $('#me-role').textContent = `${ME.role_title || ''} · G${ME.grade}`;
$('#me-av').textContent = (ME.display_name || ME.username).slice(0, 1).toUpperCase();
if (ME.grade < ADMIN) document.querySelectorAll('.admin-only').forEach((e) => e.remove());
addEventListener('hashchange', route); route();
