// Registre des entreprises (orion_companies) : création automatique depuis les métiers ESX, fiche M.C.C.A complète,
// fiche publique (2ᵉ écran, annuaire), corrections proposées par les patrons, création / reprise d'entreprise (dossiers).
import { str, int, bool, id as vid, url as vurl, date as vdate, oneOf } from '../../lib/validate.js';
import { parseYmd } from '../../lib/util.js';
import {
  PC_WEB, ALL, registryCfg, sectorLabel, durations, fieldState, fieldAllowed, fieldLocked, companyId, jobName, isRegistryJob,
  cleanPhone, activeWarrants, pick, decorateWarrant, hasTable, bossesOf, fullName, gradeLabelOf, COMPANY_STATUS,
} from './shared.js';

/** Champs qu'un patron peut proposer de corriger (validation M.C.C.A). */
export const PROPOSABLE = ['statut', 'sector', 'lawyer', 'address', 'phone', 'boss_phone', 'public_note'];
export const FIELD_LABELS = {
  statut: 'Statut juridique', sector: "Secteur d'activité", lawyer: 'Avocat désigné', address: 'Adresse',
  phone: "Téléphone de l'entreprise", boss_phone: 'Téléphone du patron', public_note: 'Compte rendu public',
  status: 'Situation', registered_at: "Date d'enregistrement",
};

export default function registry(core) {
  const { store } = core;

  const getCompany = (job) => store.findOne('orion_companies', { job });

  /** Valide une valeur de champ de fiche (M.C.C.A ou proposition de patron). */
  function cleanField(k, v) {
    const cfg = registryCfg(core);
    switch (k) {
      case 'statut': { const s = str(v, 40); if (s && !cfg.statuts.includes(s)) core.fail('Statut juridique invalide.'); return s; }
      case 'sector': { const s = str(v, 40); if (!cfg.sectors.some((x) => x.id === s)) core.fail("Secteur d'activité invalide."); return s; }
      case 'lawyer': return str(v, 150);
      case 'address': return str(v, 200);
      case 'phone': return cleanPhone(v, "Téléphone de l'entreprise");
      case 'boss_phone': return cleanPhone(v, 'Téléphone du patron');
      case 'public_note': return str(v, 1000, { multiline: true });
      case 'status': return oneOf(v, Object.keys(COMPANY_STATUS), 'Situation');
      case 'registered_at': { const d = vdate(v); return d ? parseYmd(d) : null; }
      default: return core.fail('Champ inconnu.');
    }
  }

  /** Données publiques d'une fiche (annuaire, 2ᵉ écran, espace patron). Jamais de donnée interne. */
  function publicCompany(c) {
    if (!c) return null;
    return {
      job: c.job, label: c.label || c.job, statut: c.statut || '', sector: c.sector || '', sectorLabel: sectorLabel(core, c.sector),
      status: c.status, statusLabel: COMPANY_STATUS[c.status] || c.status, address: c.address || '', phone: c.phone || '',
      lawyer: c.lawyer || '', registered_at: c.registered_at || null, public_note: c.public_note || '',
    };
  }

  async function emitUpdated(c) { if (c) await core.emit('company.updated', { company: c }); }

  /** Crée la fiche si absente (id déterministe), sinon renvoie l'existante. */
  async function ensureCompany(job, label, extra = {}) {
    const cur = await store.findOne('orion_companies', { job }, { withDeleted: true });
    if (cur && !cur.deleted) return { company: cur, created: false };
    if (cur) {
      await store.db.execute('UPDATE orion_companies SET deleted = 0 WHERE id = ?', [cur.id]);
      return { company: await store.update('orion_companies', cur.id, { label: label || cur.label, ...extra }), created: false };
    }
    const cfg = registryCfg(core);
    const row = {
      id: companyId(job), job, label: label || job, statut: cfg.defaultStatut, sector: cfg.defaultSector, status: 'active',
      registered_at: core.now(), meta: { auto: true }, ...extra,
    };
    try {
      return { company: await store.insert('orion_companies', row), created: true };
    } catch (e) {
      // Créée entre-temps (réplication) : on relit.
      const again = await getCompany(job);
      if (again) return { company: again, created: false };
      throw e;
    }
  }

  /** Une fiche par métier ESX soumis au registre ; libellé tenu à jour. Tâche FiveM. */
  async function syncRegistry() {
    const jobs = await core.jobs(true);
    const existing = new Map((await store.find('orion_companies', {})).map((c) => [c.job, c]));
    let created = 0, updated = 0;
    for (const j of jobs.values()) {
      if (!isRegistryJob(core, j.name)) continue;
      const cur = existing.get(j.name);
      if (!cur) {
        const r = await ensureCompany(j.name, j.label || j.name);
        if (r.created) { created++; await emitUpdated(r.company); }
      } else if (j.label && cur.label !== j.label) {
        const c = await store.update('orion_companies', cur.id, { label: j.label });
        updated++; await emitUpdated(c);
      }
    }
    if (created) core.log.info && core.log.info(`[orion] registre : ${created} fiche(s) créée(s)`);
    return { created, updated };
  }

  async function notifyBosses(job, title, body, link = 'app:business.registry') {
    for (const b of await bossesOf(core, job)) await core.notify(b.identifier, title, body, { link });
  }

  // ---------------------------------------------------------------------------------------------
  // Configuration (listes déroulantes de l'interface)
  // ---------------------------------------------------------------------------------------------
  core.rpc('registry.config', { need: 'any' }, async () => {
    const cfg = registryCfg(core);
    return {
      statuts: cfg.statuts, sectors: cfg.sectors, statusLabels: COMPANY_STATUS, durations: durations(core),
      fields: Object.fromEntries(['person', 'business'].map((k) => [k, Object.fromEntries(['identity', 'employees', 'vehicles', 'balance', 'transactions'].map((f) => [f, fieldState(core, k, f)]))])),
      proposable: PROPOSABLE, fieldLabels: FIELD_LABELS,
    };
  });

  // ---------------------------------------------------------------------------------------------
  // Annuaire public (tout citoyen) et fiche publique
  // ---------------------------------------------------------------------------------------------
  core.rpc('registry.directory', { need: 'any' }, async (ctx, p) => {
    const q = str(p.q, 60).toLowerCase();
    const sector = str(p.sector, 40);
    const rows = await store.find('orion_companies', { status: ['active', 'suspended'] }, { order: 'label' });
    return rows.filter((c) => (!sector || c.sector === sector) && (!q || `${c.label} ${c.job}`.toLowerCase().includes(q))).map(publicCompany);
  });
  core.rpc('registry.public', { need: 'any' }, async (ctx, p) => {
    const c = await getCompany(jobName(p.job));
    if (!c) core.fail('Entreprise introuvable.');
    return publicCompany(c);
  });

  // 2ᵉ écran : fiche publique uniquement (refId = métier ou id de fiche).
  core.mirror.register('company_public', async (refId) => {
    const ref = String(refId || '');
    const c = (await store.get('orion_companies', ref)) || (await getCompany(ref));
    if (!c) return null;
    const pub = publicCompany(c);
    const jobs = await core.jobs();
    const j = jobs.get(c.job);
    return { ...pub, employees: j ? Number(j.employees) || 0 : null };
  });

  // ---------------------------------------------------------------------------------------------
  // Registre M.C.C.A
  // ---------------------------------------------------------------------------------------------
  core.rpc('registry.companies', { need: 'mcca.view', devices: ALL }, async (ctx, p) => {
    const q = str(p.q, 60).toLowerCase();
    const statut = str(p.statut, 40), sector = str(p.sector, 40), status = str(p.status, 12);
    const rows = (await store.find('orion_companies', {}, { order: 'label' }))
      .filter((c) => (!statut || c.statut === statut) && (!sector || c.sector === sector) && (!status || c.status === status)
        && (!q || `${c.label} ${c.job} ${c.lawyer} ${c.phone}`.toLowerCase().includes(q)));
    const t = core.now();
    const w = await store.query("SELECT target_id, MAX(can_transactions) AS tx, MAX(can_freeze) AS fr FROM orion_warrants WHERE deleted = 0 AND revoked = 0 AND target_type = 'business' AND expires_at > ? GROUP BY target_id", [t]);
    const wm = new Map(w.map((r) => [r.target_id, r]));
    const s = await store.query("SELECT target_id FROM orion_seizures WHERE deleted = 0 AND active = 1 AND target_type = 'business'");
    const sm = new Set(s.map((r) => r.target_id));
    const pr = await store.query("SELECT job, COUNT(*) AS n FROM orion_company_proposals WHERE deleted = 0 AND status = 'pending' GROUP BY job");
    const pm = new Map(pr.map((r) => [r.job, Number(r.n)]));
    const jobs = await core.jobs();
    return rows.map((c) => ({
      ...publicCompany(c), boss_phone: c.boss_phone || '',
      employees: jobs.get(c.job) ? Number(jobs.get(c.job).employees) || 0 : null,
      warrant: wm.has(c.job) ? { transactions: !!Number(wm.get(c.job).tx), freeze: !!Number(wm.get(c.job).fr) } : null,
      seized: sm.has(c.job), proposals: pm.get(c.job) || 0,
    }));
  });

  /** Recherche entreprise sur tablette (Business Lookup) : fiche réduite, lecture seule. */
  core.rpc('registry.lookup', { need: 'mcca.view', devices: ALL }, async (ctx, p) => {
    const c = await getCompany(jobName(p.job));
    if (!c) core.fail('Entreprise introuvable.');
    const jobs = await core.jobs();
    const ws = await activeWarrants(core, 'business', c.job);
    const seized = await store.findOne('orion_seizures', { target_type: 'business', target_id: c.job, active: 1 });
    const bosses = (await bossesOf(core, c.job)).map((b) => ({ name: fullName(b), grade: b.grade_label || '', phone: b.phone || '' }));
    await core.audit(ctx, 'lookup_business', { target: c.label, details: 'Recherche entreprise (tablette)', refType: 'company', refId: c.id });
    return {
      ...publicCompany(c), boss_phone: c.boss_phone || '', bosses,
      employees: jobs.get(c.job) ? Number(jobs.get(c.job).employees) || 0 : null,
      warrant: ws.length ? { transactions: !!pick(ws, 'transactions'), freeze: !!pick(ws, 'freeze'), expires_at: ws[0].expires_at } : null,
      seized: !!seized,
    };
  });

  /** Fiche entreprise complète (PC / site M.C.C.A). Consultation journalisée. */
  core.rpc('registry.company', { need: 'mcca.view', devices: PC_WEB }, async (ctx, p) => {
    const job = jobName(p.job);
    const c = await getCompany(job);
    if (!c) core.fail('Entreprise introuvable.');
    const t = core.now();
    const jobs = await core.jobs(true); // solde société à jour (séquestre, paiements)
    const j = jobs.get(job) || null;
    const ws = await activeWarrants(core, 'business', job);
    const tx = pick(ws, 'transactions'), fr = pick(ws, 'freeze');
    const res = {
      company: { ...c, book_password: core.has(ctx.role, 'mcca.tax') ? c.book_password : (c.book_password ? '••••••' : null) },
      public: publicCompany(c),
      esx: j ? { label: j.label, employees: Number(j.employees) || 0, grades: j.grades || [] } : null,
      warrant: tx || fr ? { transactions: !!tx, freeze: !!fr, ids: ws.map((w) => w.id) } : null,
      locks: {}, canEdit: core.has(ctx.role, 'mcca.tax'), canFreeze: core.has(ctx.role, 'mcca.freeze'),
    };
    // Employés (Config.Fields.business.employees)
    if (fieldAllowed(core, 'business', 'employees', tx, fr)) {
      const bossIds = new Set((await bossesOf(core, job)).map((b) => b.identifier));
      res.employees = (await core.game.listEmployees(job)).map((e) => ({
        identifier: e.identifier, name: fullName(e), grade: Number(e.grade) || 0, gradeLabel: e.grade_label || gradeLabelOf(jobs, job, e.grade), phone: e.phone || '', boss: bossIds.has(e.identifier),
      })).sort((a, b) => b.grade - a.grade || a.name.localeCompare(b.name));
    } else res.locks.employees = fieldLocked(core, 'business', 'employees', tx, fr);
    // Solde du compte société
    if (fieldAllowed(core, 'business', 'balance', tx, fr)) res.society = j && j.society_balance !== null && j.society_balance !== undefined ? Number(j.society_balance) : null;
    else res.locks.balance = fieldLocked(core, 'business', 'balance', tx, fr);
    // Véhicules : aucune source de données dans Orion (fouille / contrôle terrain en RP).
    res.locks.vehicles = fieldLocked(core, 'business', 'vehicles', tx, fr);
    // Mouvements bancaires (30 derniers jours) sous mandat
    let txCount = null;
    if (fieldAllowed(core, 'business', 'transactions', tx, fr)) {
      const rows = await core.game.bankTx('business', job, t - 30 * core.DAY);
      res.transactions = rows.sort((a, b) => b.at - a.at).slice(0, 300);
      txCount = rows.length;
    } else res.locks.transactions = fieldLocked(core, 'business', 'transactions', tx, fr);
    // Déclarations récentes (domaine fiscal, lecture seule)
    res.declarations = [];
    if (hasTable('orion_tax_declarations')) {
      try {
        res.declarations = (await store.query(
          'SELECT id, week, revenue, charges, taxable, tax, surcharge, status, missing, declared_name, declared_at, paid_at FROM orion_tax_declarations WHERE deleted = 0 AND job = ? ORDER BY week DESC LIMIT 12', [job]))
          .map((r) => ({ ...r, revenue: Number(r.revenue) || 0, charges: Number(r.charges) || 0, taxable: Number(r.taxable) || 0, tax: Number(r.tax) || 0, surcharge: Number(r.surcharge) || 0, missing: !!Number(r.missing), declared_at: Number(r.declared_at) || null, paid_at: r.paid_at ? Number(r.paid_at) : null }));
      } catch { res.declarations = []; }
    }
    // Mandats, séquestre, propositions
    res.warrants = (await store.find('orion_warrants', { target_type: 'business', target_id: job }, { order: 'created_at DESC', limit: 30 })).map((w) => decorateWarrant(w, t));
    const s = await store.findOne('orion_seizures', { target_type: 'business', target_id: job, active: 1 });
    res.seizure = s ? { ...s, funds: await store.find('orion_seized_funds', { seizure_id: s.id }, { order: 'created_at ASC' }) } : null;
    res.proposals = await store.find('orion_company_proposals', { job }, { order: 'created_at DESC', limit: 10 });

    await core.audit(ctx, txCount !== null ? 'view_business_transactions' : 'view_business', {
      target: c.label, details: txCount !== null ? `${txCount} mouvement(s) consulté(s) sous mandat` : (fr ? 'Fiche consultée (mandat de gel actif)' : 'Fiche consultée'),
      refType: tx ? 'warrant' : 'company', refId: tx ? tx.id : c.id,
    });
    return res;
  });

  /** Mise à jour de la fiche par le M.C.C.A. */
  core.rpc('registry.update', { need: 'mcca.tax', devices: PC_WEB }, async (ctx, p) => {
    const job = jobName(p.job);
    const c = await getCompany(job);
    if (!c) core.fail('Entreprise introuvable.');
    const patch = {};
    for (const k of [...PROPOSABLE, 'status', 'registered_at']) if (k in p) patch[k] = cleanField(k, p[k]);
    if (patch.registered_at === null) delete patch.registered_at;
    const changed = Object.keys(patch).filter((k) => String(patch[k] ?? '') !== String(c[k] ?? ''));
    if (!changed.length) return c;
    const reason = str(p.reason, 500);
    if (changed.includes('status') && patch.status !== 'active' && reason.length < 5) core.fail('Motif obligatoire pour suspendre ou fermer une entreprise.');
    const meta = { ...(c.meta || {}) };
    if (changed.includes('status')) {
      meta.statusHistory = [...(meta.statusHistory || []), { at: core.now(), from: c.status, to: patch.status, by: ctx.role.name, reason }].slice(-20);
    }
    const upd = await store.update('orion_companies', c.id, { ...Object.fromEntries(changed.map((k) => [k, patch[k]])), meta });
    await core.audit(ctx, 'company_update', {
      target: c.label, refType: 'company', refId: c.id,
      details: changed.map((k) => `${FIELD_LABELS[k] || k} : ${k === 'registered_at' ? new Date(patch[k]).toLocaleDateString('fr-FR') : (k === 'status' ? COMPANY_STATUS[patch[k]] : patch[k]) || '—'}`).join(' · ') + (reason ? ` — ${reason}` : ''),
    });
    if (changed.includes('status')) {
      await notifyBosses(job, `Registre : ${upd.label} — ${COMPANY_STATUS[upd.status]}`, reason || "La situation de votre entreprise au registre a été mise à jour par le M.C.C.A.");
    }
    await emitUpdated(upd);
    return upd;
  });

  // ---------------------------------------------------------------------------------------------
  // Espace patron : sa fiche, propositions de correction
  // ---------------------------------------------------------------------------------------------
  core.rpc('business.registry.mine', { need: 'boss', devices: ALL }, async (ctx) => {
    const job = ctx.role.boss.job;
    let c = await getCompany(job);
    if (!c && core.origin === 'fivem' && isRegistryJob(core, job)) c = (await ensureCompany(job, ctx.role.boss.label)).company;
    const proposals = await store.find('orion_company_proposals', { job }, { order: 'created_at DESC', limit: 15 });
    return {
      company: c ? { ...publicCompany(c), boss_phone: c.boss_phone || '', book_url: c.book_url || '', book_login: c.book_login || '', hasBookPassword: !!c.book_password } : null,
      proposals, pending: proposals.find((x) => x.status === 'pending') || null,
    };
  });

  core.rpc('business.registry.propose', { need: 'boss', devices: ALL }, async (ctx, p) => {
    const job = ctx.role.boss.job;
    const c = await getCompany(job);
    if (!c) core.fail("La fiche de votre entreprise n'est pas encore créée au registre.");
    if (c.status === 'closed') core.fail('Entreprise fermée au registre : contactez le M.C.C.A.');
    const input = p.changes && typeof p.changes === 'object' && !Array.isArray(p.changes) ? p.changes : {};
    const changes = {}, previous = {};
    for (const k of PROPOSABLE) {
      if (!(k in input)) continue;
      const v = cleanField(k, input[k]);
      if (String(v ?? '') !== String(c[k] ?? '')) { changes[k] = v; previous[k] = c[k] ?? ''; }
    }
    if (!Object.keys(changes).length) core.fail('Aucune modification par rapport à la fiche actuelle.');
    const message = str(p.message, 1000, { multiline: true });
    const pending = await store.findOne('orion_company_proposals', { job, status: 'pending' });
    let row;
    if (pending) {
      row = await store.update('orion_company_proposals', pending.id, { changes, previous, message, proposer_identifier: ctx.identifier, proposer_name: ctx.role.name }, { status: 'pending' });
      if (!row) core.fail('La proposition précédente vient d\'être traitée : réessayez.');
    } else {
      row = await store.insert('orion_company_proposals', { job, job_label: c.label, proposer_identifier: ctx.identifier, proposer_name: ctx.role.name, changes, previous, message, status: 'pending' });
    }
    await core.audit(ctx, 'company_propose', { target: c.label, details: Object.keys(changes).map((k) => FIELD_LABELS[k]).join(', '), refType: 'company', refId: c.id });
    return row;
  });

  core.rpc('business.registry.cancel', { need: 'boss', devices: ALL }, async (ctx, p) => {
    const pr = await store.get('orion_company_proposals', vid(p.id));
    if (!pr || pr.job !== ctx.role.boss.job) core.fail('Proposition introuvable.');
    const r = await store.update('orion_company_proposals', pr.id, { status: 'cancelled', decided_at: core.now(), decided_name: ctx.role.name }, { status: 'pending' });
    if (!r) core.fail('Proposition déjà traitée.');
    return r;
  });

  /** Lien du livre de comptes (Google Sheets) : renseigné par le patron, lu par le M.C.C.A et le domaine fiscal. */
  core.rpc('business.registry.setBook', { need: 'boss', devices: ALL }, async (ctx, p) => {
    const job = ctx.role.boss.job;
    const c = await getCompany(job);
    if (!c) core.fail("La fiche de votre entreprise n'est pas encore créée au registre.");
    const hosts = core.cfg('Registry.bookHosts', null) || ['docs.google.com'];
    const u = vurl(p.url, { allowedHosts: Array.isArray(hosts) ? hosts : Object.values(hosts), label: 'Lien du livre de comptes' });
    const patch = { book_url: u || null, book_login: str(p.login, 100) || null };
    if (typeof p.password === 'string' && p.password !== '') patch.book_password = str(p.password, 200);
    if (!u) { patch.book_login = null; patch.book_password = null; }
    const upd = await store.update('orion_companies', c.id, patch);
    await core.audit(ctx, 'company_book', { target: c.label, details: u ? 'Livre de comptes renseigné' : 'Livre de comptes retiré', refType: 'company', refId: c.id });
    await emitUpdated(upd);
    return { ok: true };
  });

  // ---------------------------------------------------------------------------------------------
  // Traitement des propositions (M.C.C.A)
  // ---------------------------------------------------------------------------------------------
  core.rpc('registry.proposals', { need: 'mcca.view', devices: PC_WEB }, async (ctx, p) => {
    const status = str(p.status, 12) || 'pending';
    return store.find('orion_company_proposals', status === 'all' ? {} : { status }, { order: 'created_at DESC', limit: 200 });
  });

  core.rpc('registry.proposals.decide', { need: 'mcca.tax', devices: PC_WEB }, async (ctx, p) => {
    const pr = await store.get('orion_company_proposals', vid(p.id));
    if (!pr) core.fail('Proposition introuvable.');
    const accept = bool(p.accept);
    const decision = str(p.decision, 1000, { multiline: true });
    if (!accept && decision.length < 5) core.fail('Motif du refus obligatoire.');
    const c = await getCompany(pr.job);
    if (!c) core.fail('Entreprise introuvable.');
    let patch = {};
    if (accept) {
      // Les valeurs sont revalidées (la config a pu changer) ; l'agent peut n'en retenir qu'une partie.
      const keep = Array.isArray(p.fields) ? p.fields.map(String) : Object.keys(pr.changes || {});
      for (const k of Object.keys(pr.changes || {})) if (PROPOSABLE.includes(k) && keep.includes(k)) patch[k] = cleanField(k, pr.changes[k]);
      if (!Object.keys(patch).length) core.fail('Aucun champ retenu.');
    }
    const r = await store.update('orion_company_proposals', pr.id, {
      status: accept ? 'accepted' : 'refused', decided_by: ctx.identifier, decided_name: ctx.role.name, decided_at: core.now(), decision,
    }, { status: 'pending' });
    if (!r) core.fail('Proposition déjà traitée.');
    let upd = c;
    if (accept) upd = await store.update('orion_companies', c.id, patch);
    await core.audit(ctx, accept ? 'company_propose_accept' : 'company_propose_refuse', {
      target: c.label, details: accept ? Object.keys(patch).map((k) => `${FIELD_LABELS[k]} : ${patch[k] || '—'}`).join(' · ') : decision, refType: 'company', refId: c.id,
    });
    await core.notify(pr.proposer_identifier, accept ? 'Correction de fiche acceptée' : 'Correction de fiche refusée',
      accept ? `Votre fiche ${c.label} a été mise à jour par le M.C.C.A.${decision ? ' ' + decision : ''}` : decision, { link: 'app:business.registry' });
    if (accept) await emitUpdated(upd);
    return r;
  });

  // ---------------------------------------------------------------------------------------------
  // Dossiers citoyens acceptés : création / reprise d'entreprise
  // ---------------------------------------------------------------------------------------------
  async function applyCase(cs, caseType) {
    if (!cs || cs.status !== 'accepted') return null;
    const kind = (caseType && caseType.registry) || ({ company_create: 'create', company_takeover: 'takeover' })[cs.type] || null;
    if (!['create', 'takeover', 'association'].includes(kind)) return null;
    const isTakeover = kind === 'takeover';
    const f = cs.fields && typeof cs.fields === 'object' ? cs.fields : {};
    const job = String(f.job || cs.business_job || '').trim();
    if (!job || !/^[A-Za-z0-9_.-]{1,60}$/.test(job)) { core.log.warn && core.log.warn(`[orion] dossier ${cs.number} : métier absent ou invalide, registre non mis à jour`); return null; }
    const cfg = registryCfg(core);
    const jobs = await core.jobs();
    const statut = cfg.statuts.includes(f.statut) ? f.statut : null;
    const sector = cfg.sectors.find((s) => s.id === f.sector || s.label === f.sector);
    const label = str(f.label || f.name || '', 100) || (jobs.get(job) && jobs.get(job).label) || null;
    const owner = { identifier: str(f.owner || cs.applicant_identifier || '', 100), name: str(f.owner_name || f.ownerName || cs.applicant_name || '', 150) };
    const { company: cur } = await ensureCompany(job, label || job, {
      ...(statut ? { statut } : {}), ...(sector ? { sector: sector.id } : {}), meta: { auto: false },
    });
    const meta = { ...(cur.meta || {}) };
    meta.auto = false;
    meta.cases = [...(meta.cases || []).filter((x) => x.number !== cs.number), { number: cs.number, type: cs.type, at: cs.decided_at || core.now() }].slice(-20);
    if (isTakeover) meta.takeovers = [...(meta.takeovers || []), { at: cs.decided_at || core.now(), from: meta.owner || null, to: owner, case: cs.number }].slice(-20);
    if (owner.identifier || owner.name) meta.owner = owner;
    const patch = { meta, status: 'active' };
    if (statut) patch.statut = statut;
    if (sector) patch.sector = sector.id;
    if (label && label !== cur.label && !jobs.get(job)) patch.label = label;
    for (const k of ['address', 'lawyer']) if (f[k]) patch[k] = str(f[k], k === 'address' ? 200 : 150);
    for (const k of ['phone', 'boss_phone']) if (f[k]) { try { patch[k] = cleanPhone(f[k]); } catch { /* numéro illisible : ignoré */ } }
    if (!isTakeover && !(cur.meta && cur.meta.cases && cur.meta.cases.length)) patch.registered_at = cs.decided_at || core.now();
    const upd = await store.update('orion_companies', cur.id, patch);
    await core.audit(core.SYSTEM, isTakeover ? 'company_takeover_case' : 'company_create_case', {
      target: upd.label, details: `Dossier ${cs.number} accepté${owner.name ? ` — ${owner.name}` : ''}`, refType: 'company', refId: upd.id,
    });
    await emitUpdated(upd);
    return upd;
  }
  core.on('case.decided', async ({ case: cs, caseType } = {}) => { await applyCase(cs, caseType); });

  /** Livre de comptes : écriture déléguée (domaine fiscal). */
  async function setBook(job, { url = null, login = null, password } = {}, ctx = core.SYSTEM) {
    const c = await getCompany(job);
    if (!c) return null;
    const patch = { book_url: url || null, book_login: login || null };
    if (password !== undefined) patch.book_password = password || null;
    const upd = await store.update('orion_companies', c.id, patch);
    await core.audit(ctx, 'company_book', { target: c.label, details: url ? 'Livre de comptes renseigné' : 'Livre de comptes retiré', refType: 'company', refId: c.id });
    await emitUpdated(upd);
    return upd;
  }

  core.every('registry-sync', registryCfg(core).syncMinutes * 60000, syncRegistry, 'fivem');
  core.on('ready', async () => { if (core.origin === 'fivem') await syncRegistry(); });

  return { getCompany, ensureCompany, syncRegistry, publicCompany, applyCase, setBook, notifyBosses, cleanField, int };
}
