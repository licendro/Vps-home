// Rédaction (« PDF Reports ») : modèles configurables, variables auto-remplies, éditeur riche,
// cycle Brouillon -> Relecture (2ᵉ agent) -> Approuvé -> Signé (verrouillé), versions, PDF, envoi.
import crypto from 'node:crypto';
import { str, id, oneOf, richText, esc } from '../../lib/validate.js';
import { weekOf, addDays } from '../../lib/util.js';
import { PC_WEB, ALL, fmtD, fmtMoney } from './lib.js';
import { VARIABLES, CATEGORIES } from './defaults.js';

const KEY = /^[a-z0-9_]{2,40}$/;
const REF_TYPES = ['company', 'person', 'investigation', 'case', 'ticket', 'sanction', 'notice', 'licence', 'control', 'subsidy'];

/** Sceau stylisé (SVG inline, couleurs du thème papier). */
export const SEAL = `<svg viewBox="0 0 64 64" width="58" height="58" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#0B1628" stroke="#D4AF37" stroke-width="2.5"/><circle cx="32" cy="32" r="23" fill="none" stroke="#D4AF37" stroke-width="1" stroke-dasharray="2 2"/><path d="M32 14l4.2 9.1 9.8 1-7.4 6.6 2.2 9.8L32 35.4l-8.8 5.1 2.2-9.8-7.4-6.6 9.8-1z" fill="#D4AF37"/><text x="32" y="52" font-size="6" text-anchor="middle" fill="#D4AF37" font-family="Georgia">M.C.C.A</text></svg>`;

const PAPER_CSS = `body{margin:0;background:#e7e9ee}.paper{background:#FBFAF6;color:#1B2432;font:14px/1.55 Georgia,"Times New Roman",serif;padding:42px 48px;max-width:820px;margin:20px auto;box-shadow:0 4px 18px rgba(0,0,0,.25);position:relative}
.paper h1,.paper h2,.paper h3{color:#0B1628}.paper table{border-collapse:collapse;width:100%;margin:6px 0}.paper td,.paper th{border:1px solid #9AA5B4;padding:5px 8px;text-align:left}
.paper blockquote{border-left:3px solid #C5A059;margin:8px 0;padding:4px 12px;color:#33465F;font-style:italic}
.letterhead{display:flex;align-items:center;gap:14px;border-bottom:2px solid #0B1628;padding-bottom:12px;margin-bottom:18px}.letterhead .t1{font-weight:700;letter-spacing:.08em;font-size:13px}.letterhead .t2{font-size:12px;color:#33465F}
.meta{display:flex;justify-content:space-between;font-size:12px;color:#33465F;margin-bottom:14px}.sign{margin-top:30px;border-top:1px solid #9AA5B4;padding-top:10px;font-size:12.5px}
.sign .who{font-weight:700}.sign .code{font-family:monospace;font-size:11px;color:#52647D}.wm{position:absolute;top:40%;left:0;right:0;text-align:center;font-size:72px;color:rgba(239,68,68,.12);transform:rotate(-24deg);pointer-events:none;font-weight:700}
@media print{body{background:#fff}.paper{box-shadow:none;margin:0;max-width:none}}`;

export default function registerDocuments(core, lib) {
  const { store } = core;
  const M = () => lib.cfg();

  // ---------------------------------------------------------------------------------------
  // Modèles : défauts -> config Lua -> surcharges en base (responsables)
  // ---------------------------------------------------------------------------------------
  async function templates() {
    const out = {};
    for (const [k, t] of Object.entries(M().templates || {})) if (t && t.body) out[k] = { key: k, prefix: 'DOC', public: false, category: 'courrier', docKind: 'other', ...t, custom: false };
    for (const r of await store.find('orion_document_templates', {}, { order: 'updated_at ASC' })) {
      if (!r.active) { delete out[r.tkey]; continue; }
      out[r.tkey] = { ...(out[r.tkey] || { prefix: 'DOC', public: r.category !== 'interne' && r.category !== 'enquete', docKind: 'other' }),
        key: r.tkey, label: r.label, category: r.category, title: r.title, body: r.body, custom: true };
    }
    return out;
  }
  async function template(key) {
    const t = (await templates())[key];
    if (!t) core.fail('Modèle de document inconnu.');
    return t;
  }

  // ---------------------------------------------------------------------------------------
  // Variables auto-remplies
  // ---------------------------------------------------------------------------------------
  async function buildVars(ctx, { job = null, personId = null, refType = null, refId = null, extra = {}, number = '' }) {
    const h = lib.header();
    const now = core.now();
    const v = {
      gouvernement: h.gov, service: h.service, ville: h.city, date: fmtD(now),
      heure: new Date(now).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), numero: number,
      agent: ctx.role.name, grade: lib.grade(ctx.role), semaine: weekOf(now),
    };
    let refLabel = null;
    const D = core.DAY;
    if (refType && refId) {
      if (refType === 'sanction') {
        const s = await store.get('orion_sanctions', refId);
        if (s) { job = job || s.job; Object.assign(v, { reference: s.number, motif: s.motif, montant: fmtMoney(s.amount), echeance: fmtD(s.due_at || now + (M().fineDays || 3) * D) }); refLabel = `Amende ${s.number}`; }
      } else if (refType === 'notice') {
        const n = await store.get('orion_notices', refId);
        if (n) { job = job || n.job; Object.assign(v, { reference: n.number, motif: n.motif, echeance: fmtD(n.due_at), delai: String(Math.max(0, Math.round((Number(n.due_at) - Number(n.created_at)) / D))) }); refLabel = `Mise en demeure ${n.number}`; }
      } else if (refType === 'licence') {
        const l = await store.get('orion_licences', refId);
        if (l) {
          job = job || l.job;
          Object.assign(v, { licence: l.number, reference: l.number, motif: l.reason || '', echeance: fmtD(l.suspended_until || l.ends_at),
            date_reprise: fmtD((l.withdrawn_at || now) + (M().licence.reapplyDays || 14) * D) });
          refLabel = `Licence ${l.number}`;
        }
      } else if (refType === 'control') {
        const c = await store.get('orion_controls', refId);
        if (c) {
          job = job || c.job;
          const d = c.data || {};
          Object.assign(v, { reference: c.number, resultat: c.result, constats: d.constats || d.notes || '', motif: d.motif || c.ctrl_type });
          refLabel = `Contrôle ${c.number}`;
        }
      } else if (refType === 'investigation') {
        const i = await store.get('orion_investigations', refId);
        if (i) {
          v.enquete = `${i.number} — ${i.title}`; v.reference = i.number; refLabel = `Enquête ${i.number}`;
          if (i.target_type === 'business') job = job || i.target_id;
          if (i.target_type === 'person') { personId = personId || i.target_id; v.personne = i.target_label || ''; }
        }
      } else if (refType === 'case') {
        const c = await lib.safeOne('SELECT * FROM orion_cases WHERE id = ? AND deleted = 0', [refId]);
        if (c) { v.dossier = `${c.number} — ${c.title}`; v.reference = c.number; v.personne = c.applicant_name || ''; job = job || c.business_job || null; refLabel = `Dossier ${c.number}`; }
      } else if (refType === 'subsidy') {
        const r = await lib.safeOne('SELECT * FROM orion_subsidy_requests WHERE id = ? AND deleted = 0', [refId]);
        if (r) { job = job || r.job; Object.assign(v, { reference: r.number, montant: fmtMoney(r.amount_proposed || r.amount_requested), motif: r.reason || '' }); refLabel = `Demande ${r.number}`; }
      } else if (refType === 'company') { job = job || refId; }
      else if (refType === 'person') { personId = personId || refId; }
    }
    if (job) {
      const c = await lib.company(job);
      if (c) {
        Object.assign(v, { entreprise: c.label, statut: c.statut || '—', adresse: c.address || '—', avocat: c.lawyer || '—', secteur: c.sector || '—', dirigeant: (await lib.leader(job)) || '—' });
        refLabel = refLabel || c.label;
        const t = await lib.safeOne('SELECT * FROM orion_tax_declarations WHERE job = ? AND deleted = 0 ORDER BY week DESC LIMIT 1', [job]);
        if (t) {
          const st = { declared: 'déclaré, à payer', paying: 'paiement en cours', paid: 'payé', reset: 'annulé' }[t.status] || t.status;
          Object.assign(v, { semaine: t.week, ca: fmtMoney(t.revenue), charges: fmtMoney(t.charges), benefice: fmtMoney(t.taxable), impot: fmtMoney(Number(t.tax) + Number(t.surcharge || 0)), statut_impot: Number(t.missing) ? 'non déclaré' : st });
        } else Object.assign(v, { ca: '—', charges: '—', benefice: '—', impot: '—', statut_impot: 'aucune déclaration' });
      }
    }
    if (personId && !v.personne) v.personne = await lib.personName(personId);
    v.periode = `du ${fmtD(new Date(`${v.semaine}T12:00:00`).getTime())} au ${fmtD(new Date(`${addDays(v.semaine, 6)}T12:00:00`).getTime())}`;
    // Valeurs saisies par l'agent (prioritaires)
    const x = extra && typeof extra === 'object' ? extra : {};
    for (const k of ['motif', 'personne', 'reference', 'periode', 'delai', 'licence', 'resultat', 'constats']) if (x[k] !== undefined && x[k] !== '') v[k] = str(x[k], 1000);
    if (x.montant !== undefined && x.montant !== '') v.montant = /^\d+$/.test(String(x.montant)) ? fmtMoney(x.montant) : str(x.montant, 60);
    if (x.echeance) v.echeance = /^\d{4}-\d{2}-\d{2}$/.test(String(x.echeance)) ? fmtD(new Date(`${x.echeance}T12:00:00`).getTime()) : str(x.echeance, 60);
    return { vars: v, job, refLabel };
  }

  /** Remplace {{var}} et {{article:XXX}} (valeurs échappées). Inconnue -> [var]. */
  function fill(text, vars) {
    const legal = M().legal || [];
    return String(text || '').replace(/\{\{\s*([a-z_]+)(?::([^}]{1,30}))?\s*\}\}/gi, (m, k, arg) => {
      const key = k.toLowerCase();
      if (key === 'article') {
        const a = legal.find((l) => String(l.article) === String(arg).trim());
        return a ? `Art. ${esc(a.article)} — ${esc(a.text)}` : `[article ${esc(arg)}]`;
      }
      if (key === 'personne' && vars.entreprise && !vars.personne) return '';
      const val = vars[key];
      return val === undefined || val === null || val === '' ? `[${esc(key)}]` : esc(val);
    });
  }
  lib.fillTemplate = fill;

  // ---------------------------------------------------------------------------------------
  // Droits
  // ---------------------------------------------------------------------------------------
  async function canSee(role, doc) {
    if (!doc) return false;
    if (doc.ref_type === 'investigation' && doc.ref_id && lib.canSeeInvestigation) return lib.canSeeInvestigation(role, doc.ref_id);
    return true;
  }
  async function getDoc(ctx, docId) {
    const d = await store.get('orion_documents', id(docId, 'Document'));
    if (!d || !(await canSee(ctx.role, d))) core.fail('Document introuvable.');
    return d;
  }
  const isAuthor = (ctx, d) => d.author_identifier === ctx.identifier;
  function flags(ctx, d) {
    const mgr = lib.isManager(ctx.role);
    const draft = d.status === 'draft' && !d.locked;
    return {
      canEdit: draft && (isAuthor(ctx, d) || mgr),
      canRequestReview: draft && (isAuthor(ctx, d) || mgr),
      canReview: d.status === 'review' && !isAuthor(ctx, d) && (!d.reviewer_identifier || d.reviewer_identifier === ctx.identifier || mgr),
      canSign: !d.locked && (d.status === 'approved' || (d.status === 'draft' && !M().requireReview)) && (isAuthor(ctx, d) || d.reviewer_identifier === ctx.identifier || mgr),
      canSend: d.status === 'signed' && !!d.public,
      canDelete: d.status !== 'signed' && (isAuthor(ctx, d) || mgr),
    };
  }

  async function addVersion(ctx, d, note) {
    await store.insert('orion_document_versions', { document_id: d.id, version: d.version, title: d.title, html: d.html,
      author_identifier: ctx.identifier, author_name: ctx.role.name, note: String(note || '').slice(0, 300) });
  }

  // ---------------------------------------------------------------------------------------
  // Rendu papier officiel
  // ---------------------------------------------------------------------------------------
  function integrity(d) {
    return crypto.createHash('sha256').update(`${d.id}|${d.number}|${d.title}|${d.html}|${d.signed_by}|${d.signed_at}`).digest('hex').slice(0, 16).toUpperCase();
  }
  function paper(d) {
    const h = lib.header();
    const sig = d.status === 'signed'
      ? `<div class="sign"><div>Signé électroniquement par</div><div class="who">${esc(d.signed_name)}${d.signed_grade ? ', ' + esc(d.signed_grade) : ''}</div>
<div>le ${esc(fmtD(d.signed_at))} à ${esc(new Date(Number(d.signed_at)).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }))}${d.reviewer_name ? ` — relu par ${esc(d.reviewer_name)}` : ''}</div>
<div class="code">Code d'intégrité : ${integrity(d)}</div></div>`
      : '';
    const wm = d.status === 'signed' ? '' : `<div class="wm">${d.status === 'draft' ? 'BROUILLON' : 'PROJET'}</div>`;
    return `<div class="paper">${wm}<div class="letterhead">${SEAL}<div><div class="t1">${esc(h.gov)}</div><div class="t2">${esc(h.service)}${h.motto ? ' — ' + esc(h.motto) : ''}</div></div></div>
<div class="meta"><span>N° ${esc(d.number)}</span><span>${esc(h.city)}, le ${esc(fmtD(d.signed_at || d.updated_at || d.created_at))}</span></div>
<h1 style="font-size:20px;margin:0 0 14px">${esc(d.title)}</h1><div class="body">${d.html}</div>${sig}</div>`;
  }
  const standalone = (d) => `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${esc(d.number)} — ${esc(d.title)}</title><style>${PAPER_CSS}</style></head><body>${paper(d)}</body></html>`;
  lib.paperHtml = paper;
  lib.standaloneHtml = standalone;

  // ---------------------------------------------------------------------------------------
  // RPC
  // ---------------------------------------------------------------------------------------
  core.rpc('mcca.reports.templates', { need: 'mcca.reports', devices: PC_WEB }, async () => ({
    templates: Object.values(await templates()).map((t) => ({ key: t.key, label: t.label, category: t.category, public: !!t.public, title: t.title, body: t.body, custom: !!t.custom })),
    variables: VARIABLES.map(([key, label]) => ({ key, label })), categories: CATEGORIES, requireReview: !!M().requireReview,
  }));

  core.rpc('mcca.reports.templates.save', { need: ['mcca.manage', 'governor'], devices: PC_WEB }, async (ctx, p) => {
    const key = str(p.key, 40).toLowerCase();
    if (!KEY.test(key)) core.fail('Clé du modèle invalide (lettres minuscules, chiffres, _).');
    const row = {
      label: str(p.label, 120, { required: true, label: 'Nom du modèle' }), category: oneOf(p.category, Object.keys(CATEGORIES), 'Catégorie'),
      title: str(p.title, 200), body: richText(p.body), active: p.active !== false, updated_name: ctx.role.name,
    };
    if (!row.body.trim() && row.active) core.fail('Contenu du modèle obligatoire.');
    const r = await store.upsertBy('orion_document_templates', { tkey: key }, row);
    await core.audit(ctx, 'mcca_template', { target: row.label, details: row.active ? 'Modèle enregistré' : 'Modèle désactivé' });
    return r;
  });
  core.rpc('mcca.reports.templates.reset', { need: ['mcca.manage', 'governor'], devices: PC_WEB }, async (ctx, p) => {
    const r = await store.findOne('orion_document_templates', { tkey: str(p.key, 40) });
    if (r) { await store.remove('orion_document_templates', r.id); await core.audit(ctx, 'mcca_template', { target: r.label, details: 'Modèle remis par défaut' }); }
    return { ok: true };
  });

  core.rpc('mcca.reports.list', { need: 'mcca.reports', devices: PC_WEB }, async (ctx, p) => {
    const where = ['deleted = 0']; const params = [];
    if (p.status) { where.push('status = ?'); params.push(oneOf(p.status, ['draft', 'review', 'approved', 'signed'], 'Statut')); }
    if (p.mine) { where.push('(author_identifier = ? OR reviewer_identifier = ?)'); params.push(ctx.identifier, ctx.identifier); }
    if (p.toReview) { where.push("status = 'review' AND author_identifier <> ? AND (reviewer_identifier IS NULL OR reviewer_identifier = ?)"); params.push(ctx.identifier, ctx.identifier); }
    if (p.refType) { where.push('ref_type = ?'); params.push(oneOf(p.refType, REF_TYPES, 'Rattachement')); }
    if (p.refId) { where.push('ref_id = ?'); params.push(str(p.refId, 40)); }
    if (p.job) { where.push('(job = ? OR sent_job = ?)'); params.push(str(p.job, 60), str(p.job, 60)); }
    if (p.q) { const t = `%${str(p.q, 80)}%`; where.push('(title LIKE ? OR number LIKE ? OR job_label LIKE ? OR html LIKE ?)'); params.push(t, t, t, t); }
    const rows = store.decodeAll('orion_documents', await store.query(
      `SELECT id, number, template, category, title, status, version, public, locked, job, job_label, ref_type, ref_id, ref_label, author_identifier, author_name,
       reviewer_name, reviewer_identifier, signed_name, signed_at, sent_job, sent_at, created_at, updated_at, deleted FROM orion_documents WHERE ${where.join(' AND ')} ORDER BY updated_at DESC LIMIT 300`, params));
    const out = [];
    for (const r of rows) if (await canSee(ctx.role, r)) out.push(r);
    return out;
  });

  core.rpc('mcca.reports.get', { need: 'mcca.reports', devices: PC_WEB }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    const versions = await store.query('SELECT id, version, title, author_name, note, created_at FROM orion_document_versions WHERE document_id = ? AND deleted = 0 ORDER BY version DESC', [d.id]);
    return { ...d, versions: versions.map((v) => ({ ...v, created_at: Number(v.created_at) })), paper: paper(d), integrity: d.status === 'signed' ? integrity(d) : null, ...flags(ctx, d) };
  });

  core.rpc('mcca.reports.preview', { need: 'mcca.reports', devices: PC_WEB }, async (ctx, p) => {
    const t = await template(str(p.template, 40));
    const { vars } = await buildVars(ctx, { job: p.job ? str(p.job, 60) : null, personId: p.personId ? str(p.personId, 100) : null,
      refType: p.refType ? oneOf(p.refType, REF_TYPES, 'Rattachement') : null, refId: p.refId ? str(p.refId, 40) : null, extra: p.extra, number: '[numéro]' });
    return { title: fill(t.title, vars).replace(/<[^>]*>/g, ''), html: richText(fill(t.body, vars)), vars };
  });

  core.rpc('mcca.reports.create', { need: 'mcca.reports', devices: PC_WEB }, async (ctx, p) => {
    const t = await template(str(p.template || 'libre', 40));
    const refType = p.refType ? oneOf(p.refType, REF_TYPES, 'Rattachement') : null;
    const refId = refType && p.refId ? str(p.refId, 100, { required: true, label: 'Référence' }) : null;
    if (refType === 'investigation' && lib.canSeeInvestigation && !(await lib.canSeeInvestigation(ctx.role, refId))) core.fail('Enquête introuvable.');
    const number = await store.nextNumber(String(t.prefix || 'DOC').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6) || 'DOC');
    const { vars, job, refLabel } = await buildVars(ctx, { job: p.job ? str(p.job, 60) : null, personId: p.personId ? str(p.personId, 100) : null, refType, refId, extra: p.extra, number });
    const title = (p.title ? str(p.title, 200) : '') || fill(t.title, vars).replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').slice(0, 200) || t.label;
    const html = richText(p.html ? fill(String(p.html), vars) : fill(t.body, vars));
    const company = job ? await lib.company(job) : null;
    const d = await store.insert('orion_documents', {
      number, template: t.key, category: t.category, title, html, status: 'draft', version: 1, public: !!t.public, locked: false,
      job: company ? company.job : null, job_label: company ? company.label : null, ref_type: refType, ref_id: refId, ref_label: refLabel,
      author_identifier: ctx.identifier, author_name: ctx.role.name,
    });
    await addVersion(ctx, d, 'Création');
    if (refType === 'investigation') {
      await store.insert('orion_investigation_items', { investigation_id: refId, kind: 'link', title: `Document ${number} — ${title}`, ref_type: 'document', ref_id: d.id,
        at: core.now(), author_identifier: ctx.identifier, author_name: ctx.role.name });
    }
    await core.audit(ctx, 'mcca_doc_create', { target: title, details: `${number} (${t.label})`, refType: 'document', refId: d.id });
    return { ...d, ...flags(ctx, d) };
  });

  core.rpc('mcca.reports.save', { need: 'mcca.reports', devices: PC_WEB }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    if (d.locked || d.status === 'signed') core.fail('Document signé : modification impossible.');
    if (d.status !== 'draft') core.fail('Document en relecture : demandez son renvoi en brouillon pour le modifier.');
    if (!flags(ctx, d).canEdit) core.fail('Seul le rédacteur (ou un responsable) peut modifier ce brouillon.');
    const title = p.title !== undefined ? str(p.title, 200, { required: true, label: 'Titre' }) : d.title;
    const html = p.html !== undefined ? richText(p.html) : d.html;
    if (title === d.title && html === d.html) return { ...d, unchanged: true, ...flags(ctx, d) };
    const up = await store.update('orion_documents', d.id, { title, html, version: d.version + 1 }, { status: 'draft', version: d.version });
    if (!up) core.fail('Le document a été modifié entre-temps : rechargez-le.');
    await addVersion(ctx, up, str(p.note, 300) || 'Modification');
    return { ...up, ...flags(ctx, up) };
  });

  core.rpc('mcca.reports.restore', { need: 'mcca.reports', devices: PC_WEB }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    if (d.locked || d.status !== 'draft' || !flags(ctx, d).canEdit) core.fail('Restauration impossible : le document n\'est pas un brouillon modifiable.');
    const v = await store.findOne('orion_document_versions', { document_id: d.id, version: Number(p.version) || 0 });
    if (!v) core.fail('Version introuvable.');
    const up = await store.update('orion_documents', d.id, { title: v.title, html: v.html, version: d.version + 1 }, { version: d.version });
    if (!up) core.fail('Le document a été modifié entre-temps : rechargez-le.');
    await addVersion(ctx, up, `Restauration de la version ${v.version}`);
    await core.audit(ctx, 'mcca_doc_restore', { target: d.title, details: `${d.number} : version ${v.version} restaurée`, refType: 'document', refId: d.id });
    return { ...up, ...flags(ctx, up) };
  });

  core.rpc('mcca.reports.version', { need: 'mcca.reports', devices: PC_WEB }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    const v = await store.findOne('orion_document_versions', { document_id: d.id, version: Number(p.version) || 0 });
    if (!v) core.fail('Version introuvable.');
    return v;
  });

  core.rpc('mcca.reports.requestReview', { need: 'mcca.reports', devices: PC_WEB }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    if (!flags(ctx, d).canRequestReview) core.fail('Seul un brouillon de votre main peut être soumis à relecture.');
    let reviewer = null;
    if (p.reviewer) {
      const rid = str(p.reviewer, 100);
      if (rid === d.author_identifier) core.fail('Le relecteur doit être un autre agent que le rédacteur.');
      const r = await lib.isAgent(rid);
      if (!r || !(r.governor || r.perms.reports)) core.fail('Relecteur invalide : agent M.C.C.A habilité à la rédaction requis.');
      reviewer = r;
    }
    const up = await store.update('orion_documents', d.id, { status: 'review', review_requested_at: core.now(), reviewer_identifier: reviewer ? reviewer.identifier : null,
      reviewer_name: reviewer ? reviewer.name : null, review_note: null }, { status: 'draft' });
    if (!up) core.fail('Document modifié entre-temps : rechargez-le.');
    if (reviewer) await core.notify(reviewer.identifier, 'Document à relire', `${d.number} — ${d.title} (de ${ctx.role.name})`, { link: `app:mcca.reports?id=${d.id}` });
    await core.audit(ctx, 'mcca_doc_review_request', { target: d.title, details: `${d.number}${reviewer ? ' → ' + reviewer.name : ''}`, refType: 'document', refId: d.id });
    return { ...up, ...flags(ctx, up) };
  });

  core.rpc('mcca.reports.review', { need: 'mcca.reports', devices: PC_WEB }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    if (d.status !== 'review') core.fail('Ce document n\'est pas en relecture.');
    if (isAuthor(ctx, d)) core.fail('La relecture doit être faite par un autre agent que le rédacteur.');
    if (!flags(ctx, d).canReview) core.fail('Ce document est assigné à un autre relecteur.');
    const decision = oneOf(p.decision, ['approve', 'reject'], 'Décision');
    const note = str(p.note, 1000, { multiline: true });
    if (decision === 'reject' && note.length < 3) core.fail('Indiquez les corrections attendues.');
    const up = await store.update('orion_documents', d.id, {
      status: decision === 'approve' ? 'approved' : 'draft', reviewer_identifier: ctx.identifier, reviewer_name: ctx.role.name, reviewed_at: core.now(), review_note: note || null,
    }, { status: 'review' });
    if (!up) core.fail('Document modifié entre-temps : rechargez-le.');
    await core.notify(d.author_identifier, decision === 'approve' ? 'Document approuvé' : 'Document renvoyé en brouillon',
      `${d.number} — ${d.title}${note ? ' : ' + note : ''} (${ctx.role.name})`, { link: `app:mcca.reports?id=${d.id}` });
    await core.audit(ctx, 'mcca_doc_review', { target: d.title, details: `${d.number} : ${decision === 'approve' ? 'approuvé' : 'renvoyé'}${note ? ' — ' + note : ''}`, refType: 'document', refId: d.id });
    return { ...up, ...flags(ctx, up) };
  });

  core.rpc('mcca.reports.sign', { need: 'mcca.reports', devices: PC_WEB }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    if (d.locked || d.status === 'signed') core.fail('Document déjà signé.');
    if (d.status !== 'approved' && !(d.status === 'draft' && !M().requireReview)) core.fail('Le document doit être relu et approuvé par un 2ᵉ agent avant signature.');
    if (!flags(ctx, d).canSign) core.fail('Seuls le rédacteur, le relecteur ou un responsable peuvent signer.');
    const up = await store.update('orion_documents', d.id, { status: 'signed', locked: true, signed_by: ctx.identifier, signed_name: ctx.role.name,
      signed_grade: lib.grade(ctx.role), signed_at: core.now(), version: d.version + 1 }, { status: d.status, version: d.version });
    if (!up) core.fail('Document modifié entre-temps : rechargez-le.');
    await addVersion(ctx, up, 'Signature');
    await core.audit(ctx, 'mcca_doc_sign', { target: d.title, details: `${d.number} signé (code ${integrity(up)})`, refType: 'document', refId: d.id });
    return { ...up, integrity: integrity(up), ...flags(ctx, up) };
  });

  core.rpc('mcca.reports.delete', { need: 'mcca.reports', devices: PC_WEB }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    if (!flags(ctx, d).canDelete) core.fail(d.status === 'signed' ? 'Un document signé ne peut pas être supprimé.' : 'Suppression réservée au rédacteur ou à un responsable.');
    await store.remove('orion_documents', d.id);
    await core.audit(ctx, 'mcca_doc_delete', { target: d.title, details: d.number, refType: 'document', refId: d.id });
    return { ok: true };
  });

  core.rpc('mcca.reports.render', { need: 'mcca.reports', devices: PC_WEB }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    return { html: standalone(d), filename: `${d.number}.html` };
  });

  // PDF : LibreOffice sur le VPS (core.pdf) ; en jeu, aperçu HTML imprimable.
  core.rpc('mcca.reports.pdf', { need: 'mcca.reports', devices: PC_WEB, rate: 6 }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    await core.audit(ctx, 'mcca_doc_export', { target: d.title, details: d.number, refType: 'document', refId: d.id });
    if (core.pdf && typeof core.pdf.render === 'function') {
      try {
        const buf = await core.pdf.render(standalone(d), { title: `${d.number} — ${d.title}` });
        return { pdf: Buffer.from(buf).toString('base64'), filename: `${d.number}.pdf`, mime: 'application/pdf' };
      } catch (e) { core.log.warn && core.log.warn(`[orion] PDF ${d.number} : ${e && e.message || e}`); }
    }
    return { html: standalone(d), filename: `${d.number}.html`, printable: true };
  });

  // Envoi à une entreprise : document signé et transmissible uniquement.
  core.rpc('mcca.reports.send', { need: 'mcca.reports', devices: PC_WEB }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    if (d.status !== 'signed') core.fail('Seul un document signé peut être envoyé.');
    if (!d.public || d.ref_type === 'investigation') core.fail('Document interne : il ne peut pas être transmis à une entreprise.');
    const c = await lib.business(p.job || d.job);
    const t = (await templates())[d.template];
    if (core.bizdocs && typeof core.bizdocs.send === 'function') {
      const text = d.html.replace(/<\/(p|h\d|li|tr|div|blockquote)>/gi, '\n').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
      await core.bizdocs.send({ job: c.job, kind: (t && t.docKind) || 'letter', title: `${d.number} · ${d.title}`,
        body: `${text}\n\n— Signé par ${d.signed_name}${d.signed_grade ? ', ' + d.signed_grade : ''}, le ${fmtD(d.signed_at)} (code ${integrity(d)})`, url: null, refType: 'document', refId: d.id }, ctx);
    } else {
      await lib.notifyBosses(c.job, 'Courrier officiel du M.C.C.A', `${d.number} — ${d.title}`);
    }
    const up = await store.update('orion_documents', d.id, { sent_job: c.job, sent_at: core.now(), sent_by: ctx.role.name });
    await core.audit(ctx, 'mcca_doc_send', { target: c.label, details: `${d.number} — ${d.title}`, refType: 'document', refId: d.id });
    return { ...up, ...flags(ctx, up) };
  });

  // Rattachement à une enquête ou à un dossier citoyen.
  core.rpc('mcca.reports.attach', { need: 'mcca.reports', devices: PC_WEB }, async (ctx, p) => {
    const d = await getDoc(ctx, p.id);
    const refType = oneOf(p.refType, ['investigation', 'case'], 'Rattachement');
    const refId = str(p.refId, 40, { required: true, label: 'Référence' });
    let label;
    if (refType === 'investigation') {
      if (!lib.canSeeInvestigation || !(await lib.canSeeInvestigation(ctx.role, refId))) core.fail('Enquête introuvable.');
      const i = await store.get('orion_investigations', refId);
      label = `Enquête ${i.number}`;
      await store.insert('orion_investigation_items', { investigation_id: refId, kind: 'link', title: `Document ${d.number} — ${d.title}`, ref_type: 'document', ref_id: d.id,
        at: core.now(), author_identifier: ctx.identifier, author_name: ctx.role.name });
    } else {
      const c = await lib.safeOne('SELECT number, title FROM orion_cases WHERE id = ? AND deleted = 0', [refId]);
      if (!c) core.fail('Dossier introuvable.');
      label = `Dossier ${c.number}`;
    }
    const patch = { ref_type: refType, ref_id: refId, ref_label: label };
    if (refType === 'investigation') patch.public = false; // un document d'enquête ne sort jamais
    const up = await store.update('orion_documents', d.id, patch);
    await core.audit(ctx, 'mcca_doc_attach', { target: d.title, details: `${d.number} → ${label}`, refType: 'document', refId: d.id });
    return { ...up, ...flags(ctx, up) };
  });

  // Patron : lecture d'un document SIGNÉ envoyé à son entreprise.
  core.rpc('business.compliance.document', { need: 'boss', devices: ALL }, async (ctx, p) => {
    const d = await store.get('orion_documents', id(p.id));
    if (!d || d.sent_job !== ctx.role.boss.job || d.status !== 'signed' || !d.public) core.fail('Document introuvable.');
    return { number: d.number, title: d.title, paper: paper(d), sent_at: d.sent_at };
  });

  // 2ᵉ écran : documents SIGNÉS, transmissibles, hors enquête.
  core.mirror.register('document', async (refId) => {
    const d = await store.get('orion_documents', String(refId || ''));
    if (!d || d.status !== 'signed' || !d.public || d.ref_type === 'investigation') return null;
    return { number: d.number, title: d.title, html: paper(d), signed_name: d.signed_name, signed_grade: d.signed_grade, signed_at: d.signed_at, header: lib.header() };
  });

}
