// Documents envoyés aux entreprises (core.bizdocs) et règles en vigueur publiées par le M.C.C.A.
import { str, id as vid, url as vurl, oneOf, richText, esc, bool } from '../../lib/validate.js';
import { T, n } from './helpers.js';

const PC_WEB = ['pc', 'web'];

/** Corps de document : HTML assaini (liste blanche) ; un texte brut est converti en paragraphes. */
export function docBody(v) {
  const s = typeof v === 'string' ? v.slice(0, 100000) : '';
  if (!s.trim()) return '';
  if (/<[a-z][\s\S]*>/i.test(s)) return richText(s, 100000);
  return s.split(/\n{2,}|\r?\n/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');
}

export default function registerDocs(core, F) {
  const { store } = core;

  const cleanUrl = (u, label = 'Lien') => vurl(u, { allowedHosts: F.allowedHosts(), label });
  const serviceOf = (ctx) => {
    const r = ctx && ctx.role;
    if (!r) return 'Gouvernement';
    if (ctx.identifier === 'system') return 'M.C.C.A — Pôle finance';
    if (r.service) return r.service.label;
    if (r.governor) return 'Gouverneur';
    if (r.judge) return 'Department of Justice';
    return '';
  };

  /**
   * Envoie un document dans la boîte « Courriers reçus » d'une entreprise.
   * Utilisé par justice (mandats), mcca (mises en demeure, courriers), fiscal (redressements).
   * @param {{job, kind, title, body?, url?, refType?, refId?}} doc   body : HTML (assaini) ou texte brut
   * @param {object} ctx  contexte de l'expéditeur (core.SYSTEM par défaut)
   */
  async function send(doc, ctx = core.SYSTEM) {
    const kinds = F.docKinds();
    const kind = oneOf(String(doc.kind || 'other'), Object.keys(kinds), 'Type de document');
    const title = str(doc.title, 150, { required: true, label: 'Titre' });
    const job = str(doc.job, 60, { required: true, label: 'Entreprise' });
    const body = docBody(doc.body);
    const u = doc.url ? cleanUrl(doc.url, 'Lien du document') : '';
    if (!body && !u) core.fail('Ajoutez un lien PDF ou un message.');
    const jobs = await core.jobs();
    if (!jobs.has(job)) core.fail('Entreprise introuvable.');
    const label = jobs.get(job).label || job;
    const row = await store.insert(T.docs, {
      job, job_label: label, kind, title, body: body || null, url: u || null,
      ref_type: doc.refType ? String(doc.refType).slice(0, 40) : null, ref_id: doc.refId ? String(doc.refId).slice(0, 40) : null,
      sent_by: (ctx && ctx.identifier) || 'system', sent_name: (ctx && ctx.role && ctx.role.name) || 'Système', sent_service: serviceOf(ctx),
    });
    await core.audit(ctx, 'doc_send', { target: label, refType: 'biz_document', refId: row.id, details: `${kinds[kind]} : ${title}` });
    await F.notifyBosses(job, `Nouveau courrier : ${kinds[kind]}`, title, { link: `app:business.docs?id=${row.id}`, sms: true });
    return row;
  }
  core.bizdocs = { send, kinds: () => F.docKinds() };

  // ---- Espace entreprise : boîte de réception ------------------------------------------------
  core.rpc('fiscal.docs.inbox', { need: 'boss' }, async (ctx) => {
    const list = await store.find(T.docs, { job: ctx.role.boss.job }, { order: 'created_at DESC', limit: 200 });
    return { list, unread: list.filter((d) => !d.read_at).length, kinds: F.docKinds() };
  });
  core.rpc('fiscal.docs.read', { need: 'boss' }, async (ctx, p) => {
    const d = await store.get(T.docs, vid(p.id, 'Document'));
    if (!d || d.job !== ctx.role.boss.job) core.fail('Document introuvable.');
    if (d.read_at) return d;
    return (await store.update(T.docs, d.id, { read_at: core.now(), read_by: ctx.identifier, read_name: ctx.role.name }, { read_at: null })) || d;
  });

  // ---- M.C.C.A : envoi et suivi ---------------------------------------------------------------
  core.rpc('fiscal.docs.send', { need: 'mcca.docs', devices: PC_WEB }, async (ctx, p) => {
    const doc = { kind: p.kind, title: p.title, body: str(p.body, 20000, { multiline: true }), url: p.url };
    if (p.job === '__all__') {
      let sent = 0;
      for (const c of await F.companies()) { await send({ ...doc, job: c.job }, ctx); sent++; }
      if (!sent) core.fail('Aucune entreprise destinataire.');
      return { ok: true, sent };
    }
    const job = str(p.job, 60, { required: true, label: 'Entreprise' });
    const row = await send({ ...doc, job }, ctx);
    return { ok: true, sent: 1, id: row.id };
  });
  core.rpc('fiscal.docs.sent', { need: ['mcca.docs', 'mcca.view'], devices: PC_WEB }, async (ctx, p) => {
    const where = {};
    if (p.job) where.job = str(p.job, 60);
    if (p.kind) where.kind = str(p.kind, 20);
    const list = await store.find(T.docs, where, { order: 'created_at DESC', limit: 300 });
    return { list, kinds: F.docKinds(), companies: await F.companies(), allowedHosts: F.allowedHosts() };
  });

  // ---- Règles en vigueur ----------------------------------------------------------------------
  core.rpc('tax.rules', { need: 'any' }, async (ctx) => {
    const s = await F.settings();
    const doc = await store.findOne(T.rules, { active: true }, { order: 'version DESC' });
    const canEdit = core.has(ctx.role, 'mcca.docs');
    const levels = F.redressCfg();
    return {
      day: s.day, mode: s.mode, rate: s.rate, brackets: s.brackets, lateFee: s.lateFee, missingFine: s.missingFine, donationCap: s.donationCap,
      doc: doc ? { id: doc.id, version: doc.version, title: doc.title, url: doc.url, body: doc.body, published_name: doc.published_name, at: doc.created_at } : null,
      versions: canEdit ? (await store.find(T.rules, {}, { order: 'version DESC', limit: 50 })).map((r) => ({
        id: r.id, version: r.version, title: r.title, url: r.url, active: r.active, published_name: r.published_name, at: r.created_at, withdrawn_at: r.withdrawn_at,
      })) : [],
      recidivismWeeks: levels.recidivismWeeks, canEdit, allowedHosts: canEdit ? F.allowedHosts() : null,
    };
  });
  core.rpc('tax.rules.version', { need: 'mcca.docs', devices: PC_WEB }, async (ctx, p) => {
    const r = await store.get(T.rules, vid(p.id, 'Version'));
    if (!r) core.fail('Version introuvable.');
    return r;
  });

  core.rpc('tax.rules.publish', { need: 'mcca.docs', devices: PC_WEB }, async (ctx, p) => {
    const title = str(p.title, 150, { label: 'Titre' });
    if (title.length < 3) core.fail('Titre obligatoire.');
    const u = p.url ? cleanUrl(p.url, 'Lien PDF') : '';
    const body = docBody(str(p.body, 50000, { multiline: true }));
    if (!u && !body) core.fail('Ajoutez un lien PDF ou le texte des règles.');
    const version = n(await store.scalar(`SELECT MAX(version) FROM ${T.rules} WHERE deleted = 0`)) + 1;
    for (const r of await store.find(T.rules, { active: true })) await store.update(T.rules, r.id, { active: false });
    const row = await store.insert(T.rules, { version, title, url: u || null, body: body || null, active: true, published_by: ctx.identifier, published_name: ctx.role.name });
    await core.audit(ctx, 'rules_update', { target: 'Règles en vigueur', refType: 'tax_rules', refId: row.id, details: `Version ${version} : ${title}${u ? ` — ${u}` : ''}` });
    let notified = 0;
    if (bool(p.notify)) {
      for (const c of await F.companies()) {
        await send({ job: c.job, kind: 'notice', title: `Mise à jour des règles en vigueur (version ${version})`, url: u || null, refType: 'tax_rules', refId: row.id,
          body: `<p>Les règles fiscales en vigueur ont été mises à jour : « ${esc(title)} ».</p><p>Consultez-les dans l'application « Règles en vigueur » de votre espace entreprise.</p>` }, ctx);
        notified++;
      }
    }
    return { ok: true, id: row.id, version, notified };
  });
  core.rpc('tax.rules.withdraw', { need: 'mcca.docs', devices: PC_WEB }, async (ctx) => {
    const cur = await store.find(T.rules, { active: true });
    if (!cur.length) core.fail('Aucune règle publiée.');
    for (const r of cur) await store.update(T.rules, r.id, { active: false, withdrawn_at: core.now(), withdrawn_name: ctx.role.name });
    await core.audit(ctx, 'rules_update', { target: 'Règles en vigueur', details: 'Document retiré' });
    return { ok: true };
  });

  return { send };
}
