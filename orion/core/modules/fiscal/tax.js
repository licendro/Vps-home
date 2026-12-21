// Impôts hebdomadaires : déclaration, paiement (file d'actions), majorations, défauts de déclaration,
// retrait de majoration, remise à zéro, redressement fiscal, livres comptables.
// Port fidèle de jdev_irs (Tax.*, Settlement.*, taxBoss, taxDeclare, taxPay, waiveSurcharge, taxReset, taxRedress).
const PC_WEB = ['pc', 'web'];
import { str, money, id as vid, date, url as vurl, int, bool } from '../../lib/validate.js';
import { withLock, DAY, parseYmd } from '../../lib/util.js';
import {
  assessTax, amountDue, lateFeeRate, lateSurcharge, missingFineAmount, weekDeadline, calendarDays, isoDay,
  levelValue, redressPenalty, weekLabel, DAYS,
} from './assess.js';
import { T, n } from './helpers.js';

const SHEET = /^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+/;
const fmt = (v) => `${new Intl.NumberFormat('fr-FR').format(Math.round(n(v)))} $`;
const pct = (r) => `${Math.round(n(r) * 10000) / 100} %`;
const day = (t) => new Date(t).toLocaleDateString('fr-FR');

export default function registerTax(core, F) {
  const { store } = core;
  const api = {};

  // ---------------------------------------------------------------------------------------------
  // Lectures
  // ---------------------------------------------------------------------------------------------
  const getDecl = (id) => store.get(T.decl, id);
  const findDecl = (job, week) => store.findOne(T.decl, { job, week }, { order: 'created_at ASC' });
  /** Ajoute les montants calculés utiles à l'affichage. */
  const decorate = (d) => (d ? { ...d, due: amountDue(d), label: weekLabel(d.week) } : d);
  api.decorate = decorate;

  /** Semaine à déclarer (la semaine écoulée), jour d'ouverture et barème en vigueur. */
  api.info = async () => {
    const s = await F.settings();
    const now = core.now();
    const today = isoDay(now);
    return {
      day: s.day, dayLabel: DAYS[s.day], mode: s.mode, rate: s.rate, brackets: s.brackets, lateFee: s.lateFee, missingFine: s.missingFine,
      donationCap: s.donationCap, week: F.week(now - 7 * DAY), currentWeek: F.week(now), today, open: today === s.day,
    };
  };

  api.bookOf = async (job) => store.findOne(T.books, { job }, { order: 'updated_at DESC' });

  /** Fin du blocage des dons (ms) ou null. */
  api.donationBan = async (job) => {
    const t = n(await store.scalar(`SELECT MAX(ban_until) FROM ${T.settlements} WHERE job = ? AND deleted = 0`, [job]));
    return t > core.now() ? t : null;
  };
  const recidivism = async (job) => {
    const c = F.redressCfg();
    const since = core.now() - c.recidivismWeeks * 7 * DAY;
    return n(await store.scalar(`SELECT COUNT(*) FROM ${T.settlements} WHERE job = ? AND applied_level >= ? AND created_at >= ? AND deleted = 0`,
      [job, c.recidivismLevel, since])) > 0;
  };
  const graceUntil = () => {
    const g = F.redressCfg().gracePeriodUntil;
    const t = g ? parseYmd(String(g)) : null;
    return t ? t - 12 * 3600000 : null; // début de journée
  };
  const settlementsOf = (taxId) => store.find(T.settlements, { tax_id: taxId }, { order: 'created_at DESC' });

  /** true si l'un des identifiants dirige l'association. */
  api.assocLinked = (assoc, identifiers) => {
    const set = new Set(identifiers);
    return (assoc.leaders || []).some((l) => l && set.has(l.identifier));
  };

  /** Lecture des 4 champs (formulaire patron et redressement). */
  function readDeclaration(p) {
    const max = F.maxAmount();
    const a = {
      revenue: money(p.revenue, { max, label: "Chiffre d'affaires" }),
      charges: money(p.charges, { max, label: 'Total des charges' }),
      nondeductible: money(p.nondeductible === '' || p.nondeductible === undefined || p.nondeductible === null ? 0 : p.nondeductible, { max, label: 'Charges non déductibles' }),
    };
    if (a.nondeductible > a.charges) core.fail('Les charges non déductibles ne peuvent pas dépasser le total des charges.');
    let donation = p.donation === '' || p.donation === undefined || p.donation === null ? 0 : money(p.donation, { max, label: 'Montant du don' });
    let assoc = p.assoc ? vid(String(p.assoc), 'Association') : null;
    if (donation > 0 && !assoc) core.fail("Choisissez l'association bénéficiaire du don.");
    if (!assoc || donation === 0) { assoc = null; donation = 0; }
    return { ...a, donation, assoc };
  }

  // ---------------------------------------------------------------------------------------------
  // Espace entreprise
  // ---------------------------------------------------------------------------------------------
  core.rpc('tax.boss.overview', { need: 'boss' }, async (ctx) => {
    const { job, label } = ctx.role.boss;
    const info = await api.info();
    const history = (await store.find(T.decl, { job }, { order: 'week DESC', limit: 40 })).map(decorate);
    const current = history.find((h) => h.week === info.week) || null;
    const lateWeeks = history.filter((h) => h.missing && (h.status === 'declared' || h.status === 'paid'))
      .map((h) => ({ id: h.id, week: h.week, fine: n(h.surcharge), paid: h.status === 'paid' })).reverse();
    const unpaid = history.filter((h) => h.status === 'declared' && h.due > 0);
    const direction = [...await F.bossesOf(job), ctx.identifier];
    const ban = await api.donationBan(job);
    const associations = ban ? [] : (await store.find(T.assoc, { active: true }, { order: 'name ASC' }))
      .map((a) => ({ id: a.id, name: a.name, linked: api.assocLinked(a, direction) }));
    const book = await api.bookOf(job);
    const subsidies = await store.find(T.subsidies, { job }, { order: 'created_at DESC', limit: 10 });
    return {
      company: label, job, taxable: F.isTaxable(job), ...info, current, history, lateWeeks, unpaid,
      dueTotal: unpaid.reduce((s, h) => s + h.due, 0),
      paying: history.filter((h) => h.status === 'paying').length,
      book: book ? { url: book.url, login: book.login, password: book.password, set_name: book.set_name, set_at: book.set_at } : null,
      associations, donationBan: ban,
      subsidies: subsidies.map((s) => ({ id: s.id, number: s.number, amount: s.amount, weeks: s.weeks, paid_weeks: s.paid_weeks, status: s.status, total_paid: s.total_paid, next_week: s.next_week })),
    };
  });

  core.rpc('tax.boss.declare', { need: 'boss' }, async (ctx, p) => {
    const { job, label } = ctx.role.boss;
    if (!F.isTaxable(job)) core.fail("Votre entreprise n'est pas soumise à l'impôt.");
    const a = readDeclaration(p);
    const info = await api.info();
    const week = p.week ? date(p.week, { label: 'Semaine' }) : info.week;
    return withLock(`tax:${job}:${week}`, async () => {
      const row = await findDecl(job, week);
      let late = false;
      const reopened = !!(row && row.reopened && row.missing && (row.status === 'declared' || row.status === 'paid'));
      if (row && row.missing && (row.status === 'declared' || row.status === 'paid')) late = !reopened;
      else if (row && !reopened) core.fail('Déclaration déjà envoyée pour cette semaine.');
      else if (week !== info.week || !info.open) core.fail(`Les déclarations sont ouvertes uniquement le ${info.dayLabel}, pour la semaine écoulée.`);

      let assoc = null, linked = false;
      if (a.assoc) {
        assoc = await store.get(T.assoc, a.assoc);
        if (!assoc || !assoc.active) core.fail('Association introuvable ou inactive.');
        const ban = await api.donationBan(job);
        if (ban) core.fail(`Dons bloqués pour votre entreprise jusqu'au ${day(ban)} (sanction fiscale).`);
        linked = api.assocLinked(assoc, [...await F.bossesOf(job), ctx.identifier]);
      }
      const r = assessTax(a, info, { donationCap: info.donationCap, linked });
      const book = await api.bookOf(job);
      const now = core.now();
      const fields = {
        job_label: label, revenue: a.revenue, charges: a.charges, nondeductible: a.nondeductible, deductible: r.deductible,
        before_donation: r.before, donation: a.donation, donation_kept: r.kept, assoc_id: assoc ? assoc.id : null,
        assoc_name: assoc ? assoc.name : null, assoc_linked: linked, taxable: r.taxable, tax: r.tax, mode: r.mode, rate: r.rate,
        brackets: info.brackets, declared_by: ctx.identifier, declared_name: ctx.role.name, declared_at: now, sheet_url: book ? book.url : null,
      };
      let decl;
      if (reopened) {
        // Semaine rouverte par le M.C.C.A (erreur de déclaration) : nouvelle déclaration normale, sans amende.
        decl = await store.update(T.decl, row.id, {
          ...fields, late: false, missing: false, reopened: false, base_paid: false, surcharge: 0, surcharge_frozen: true, status: 'declared', paid_at: null,
        }, { status: row.status, missing: true });
        if (!decl) core.fail('Déclaration déjà envoyée pour cette semaine.');
      } else if (late) {
        // Déclaration tardive : remplace la ligne « défaut de déclaration ». L'amende déjà courue reste due (figée)
        // et s'ajoute à l'impôt ; si elle a déjà été payée, elle est conservée comme réglée.
        const finePaid = row.status === 'paid';
        decl = await store.update(T.decl, row.id, {
          ...fields, late: true, missing: false, base_paid: false, surcharge_frozen: true, status: 'declared', paid_at: null,
          redress_paid: finePaid ? n(row.redress_paid) + n(row.surcharge) : n(row.redress_paid), surcharge: finePaid ? 0 : n(row.surcharge),
        }, { status: row.status, missing: true });
        if (!decl) core.fail('Déclaration déjà envoyée pour cette semaine.');
      } else {
        decl = await store.insert(T.decl, { job, week, ...fields, status: 'declared' });
      }
      if (linked) {
        await core.audit(ctx, 'tax_donation_refused', { target: label, refType: 'tax_declaration', refId: decl.id,
          details: `${weekLabel(week)} : don de ${fmt(a.donation)} à « ${assoc.name} » non déductible (association liée à la direction)` });
      }
      await core.audit(ctx, 'tax_declare', { target: label, refType: 'tax_declaration', refId: decl.id,
        details: `${late ? 'Déclaration TARDIVE — ' : ''}${weekLabel(week)} : CA ${fmt(a.revenue)}, charges ${fmt(a.charges)} (dont ${fmt(a.nondeductible)} non déductibles), bénéfice avant don ${fmt(r.before)}, don retenu ${fmt(r.kept)}${assoc ? ` à ${assoc.name}` : ''}, bénéfice imposable ${fmt(r.taxable)}, impôt ${fmt(r.tax)} (${r.mode === 'flat' ? 'taux unique' : 'taux effectif'} ${pct(r.rate)})` });
      await core.emit('tax.declared', { declaration: decl });
      return decorate(decl);
    });
  });

  /** Lance le paiement d'une déclaration (compte société -> trésorerie, exécuté en jeu). */
  api.requestPayment = async (ctx, id, { job = null } = {}) => withLock(`taxpay:${id}`, async () => {
    const d = await getDecl(id);
    if (!d || (job && d.job !== job)) core.fail('Cette déclaration ne concerne pas votre entreprise.');
    if (d.status === 'paying') core.fail('Paiement déjà en cours : il sera exécuté en jeu dans quelques instants.');
    if (d.status !== 'declared') core.fail(d.status === 'paid' ? 'Impôt déjà payé.' : 'Rien à payer sur cette semaine.');
    const amount = amountDue(d);
    const payBase = !d.base_paid;
    const now = core.now();
    if (amount <= 0) {
      const done = await store.update(T.decl, d.id, { status: 'paid', paid_at: now, paid_by: ctx.identifier, paid_name: ctx.role.name, pay_error: null }, { status: 'declared' });
      if (!done) core.fail('Paiement déjà en cours.');
      await core.audit(ctx, 'tax_pay', { target: d.job_label, refType: 'tax_declaration', refId: d.id, details: `${weekLabel(d.week)} : rien à payer, semaine soldée` });
      await core.emit('tax.paid', { declaration: done });
      return { status: 'paid', amount: 0 };
    }
    const attempt = n(d.pay_attempts) + 1;
    const claimed = await store.update(T.decl, d.id, {
      status: 'paying', pay_amount: amount, pay_redress: n(d.redress_due), pay_base: payBase, pay_attempts: attempt, pay_error: null,
      paid_by: ctx.identifier, paid_name: ctx.role.name,
    }, { status: 'declared' });
    if (!claimed) core.fail('Paiement déjà en cours.');
    const parts = [payBase ? `impôt ${fmt(n(d.tax))}` : null, payBase && n(d.surcharge) ? `majoration ${fmt(d.surcharge)}` : null,
      n(d.redress_due) ? `redressement ${fmt(d.redress_due)}` : null].filter(Boolean).join(', ');
    const action = await core.actions.enqueue('money.transfer', {
      from: { type: 'business', id: d.job }, to: { type: 'business', id: F.treasury() }, amount,
      reason: `Impôt ${weekLabel(d.week)} — ${d.job_label}`,
    }, { dedupe: `tax:${d.id}:${attempt}`, refType: 'tax_declaration', refId: d.id });
    await store.update(T.decl, d.id, { pay_action_id: action.id });
    await core.audit(ctx, 'tax_pay_request', { target: d.job_label, refType: 'tax_declaration', refId: d.id,
      details: `${weekLabel(d.week)} : paiement de ${fmt(amount)} demandé (${parts})` });
    return { status: 'paying', amount };
  });

  core.rpc('tax.boss.pay', { need: 'boss' }, async (ctx, p) => api.requestPayment(ctx, vid(p.id, 'Déclaration'), { job: ctx.role.boss.job }));

  // Retour de l'action en jeu : paiement effectué ou refusé.
  core.actions.onDone('money.transfer', async (a) => {
    if (a.ref_type !== 'tax_declaration') return;
    await withLock(`taxpay:${a.ref_id}`, async () => {
      const d = await getDecl(a.ref_id);
      if (!d) return;
      if (d.status !== 'paying' || a.dedupe !== `tax:${d.id}:${d.pay_attempts}`) {
        await core.audit(core.SYSTEM, 'tax_pay_orphan', { target: d.job_label, refType: 'tax_declaration', refId: d.id,
          details: `Virement de ${fmt(a.payload && a.payload.amount)} exécuté alors que la déclaration n'attendait plus ce paiement (statut ${d.status}) : à régulariser.` });
        return;
      }
      const done = await store.update(T.decl, d.id, {
        status: 'paid', paid_at: core.now(), paid_total: n(d.paid_total) + n(d.pay_amount), pay_error: null,
        redress_paid: n(d.redress_paid) + n(d.pay_redress), redress_due: Math.max(0, n(d.redress_due) - n(d.pay_redress)),
        plan_paid: d.pay_base ? 0 : n(d.plan_paid),
      }, { status: 'paying' });
      if (!done) return;
      await core.audit(core.SYSTEM, 'tax_paid', { target: d.job_label, refType: 'tax_declaration', refId: d.id,
        details: `${weekLabel(d.week)} : ${fmt(d.pay_amount)} versés à la trésorerie (payé par ${d.paid_name || '—'})` });
      if (d.paid_by) await core.notify(d.paid_by, 'Impôt payé', `${d.job_label} — ${weekLabel(d.week)} : ${fmt(d.pay_amount)} versés à la trésorerie.`, { link: 'app:business.tax' });
      await core.emit('tax.paid', { declaration: done });
    });
  });
  core.actions.onFailed('money.transfer', async (a, error) => {
    if (a.ref_type !== 'tax_declaration') return;
    await withLock(`taxpay:${a.ref_id}`, async () => {
      const d = await getDecl(a.ref_id);
      if (!d || d.status !== 'paying' || a.dedupe !== `tax:${d.id}:${d.pay_attempts}`) return;
      const msg = String(error || 'paiement refusé').slice(0, 250);
      await store.update(T.decl, d.id, { status: 'declared', pay_error: msg }, { status: 'paying' });
      await core.audit(core.SYSTEM, 'tax_pay_failed', { target: d.job_label, refType: 'tax_declaration', refId: d.id, details: `${weekLabel(d.week)} : ${msg}` });
      if (d.paid_by) await core.notify(d.paid_by, "Paiement de l'impôt refusé", `${d.job_label} — ${weekLabel(d.week)} : ${msg}. Approvisionnez le compte société puis réessayez.`, { link: 'app:business.tax', sms: true });
    });
  });

  core.rpc('tax.boss.setBook', { need: 'boss' }, async (ctx, p) => {
    const { job, label } = ctx.role.boss;
    const raw = str(p.url, 300);
    if (!raw) {
      const cur = await api.bookOf(job);
      if (cur) await store.remove(T.books, cur.id);
      await core.audit(ctx, 'tax_book', { target: label, details: 'Lien de comptabilité retiré' });
      return { ok: true, book: null };
    }
    const u = vurl(raw, { label: 'Lien de comptabilité' });
    let login = str(p.login, 100), password = str(p.password, 100);
    if (SHEET.test(u)) { login = null; password = null; }
    else if (!login || !password) core.fail("Pour un site de comptabilité, indiquez aussi l'identifiant et le mot de passe de connexion.");
    const book = await store.upsertBy(T.books, { job }, { url: u, login, password, set_by: ctx.identifier, set_name: ctx.role.name, set_at: core.now() });
    await core.audit(ctx, 'tax_book', { target: label, details: u + (login ? ' (identifiants fournis)' : '') });
    return { ok: true, book: { url: book.url, login: book.login, password: book.password, set_name: book.set_name, set_at: book.set_at } };
  });

  // Détail d'une déclaration : patron (la sienne) ou M.C.C.A.
  core.rpc('tax.declaration', { need: ['boss', 'mcca.tax', 'mcca.view'] }, async (ctx, p) => {
    const d = await getDecl(vid(p.id, 'Déclaration'));
    const staff = core.has(ctx.role, ['mcca.tax', 'mcca.view']);
    if (!d || (!staff && d.job !== (ctx.role.boss && ctx.role.boss.job))) core.fail('Déclaration introuvable.');
    const settlements = (await settlementsOf(d.id)).map((s) => (staff ? s : {
      id: s.id, created_at: s.created_at, original_tax: s.original_tax, corrected_tax: s.corrected_tax, evaded: s.evaded,
      level: s.level, penalty: s.penalty, doubled: s.doubled, ban_until: s.ban_until, reason: s.reason,
    }));
    return { declaration: decorate(d), settlements };
  });

  // ---------------------------------------------------------------------------------------------
  // M.C.C.A : vue par semaine, retrait de majoration, remise à zéro, redressement
  // ---------------------------------------------------------------------------------------------
  core.rpc('tax.admin.week', { need: 'mcca.tax', devices: PC_WEB }, async (ctx, p) => {
    const info = await api.info();
    const weeks = F.weeks(12);
    const selected = p.week ? date(p.week, { label: 'Semaine' }) : info.week;
    const rows = (await store.find(T.decl, { week: selected }, { order: 'created_at ASC' })).map(decorate);
    const byJob = new Map();
    for (const r of rows) if (!byJob.has(r.job)) byJob.set(r.job, r);
    const books = new Map((await store.find(T.books, {})).map((b) => [b.job, b]));
    const companies = await F.companies();
    const seen = new Set(companies.map((c) => c.job));
    for (const r of rows) if (!seen.has(r.job)) { companies.push({ job: r.job, label: r.job_label || r.job }); seen.add(r.job); }
    const list = companies.map((c) => ({ job: c.job, label: c.label, decl: byJob.get(c.job) || null, book: books.has(c.job) }));
    const sumOf = (f) => list.reduce((s, x) => s + (x.decl ? f(x.decl) : 0), 0);
    const real = list.filter((x) => x.decl && !x.decl.missing && x.decl.status !== 'reset');
    return {
      ...info, weeks, selected, deadline: weekDeadline(selected, info.day), list,
      stats: {
        companies: list.length, declared: real.length, missing: list.filter((x) => !x.decl || x.decl.missing).length,
        paid: list.filter((x) => x.decl && x.decl.status === 'paid').length,
        revenue: sumOf((d) => (d.missing ? 0 : n(d.revenue))), tax: sumOf((d) => n(d.tax)), surcharge: sumOf((d) => n(d.surcharge)),
        due: sumOf((d) => (d.status === 'declared' ? d.due : 0)), collected: sumOf((d) => n(d.paid_total)),
      },
      can: { admin: core.has(ctx.role, 'mcca.taxAdmin'), waive: core.has(ctx.role, 'mcca.taxWaive'), redress: core.has(ctx.role, 'mcca.redress') },
    };
  });

  core.rpc('tax.admin.company', { need: ['mcca.tax', 'mcca.view'], devices: PC_WEB }, async (ctx, p) => {
    const job = str(p.job, 60, { required: true, label: 'Entreprise' });
    const history = (await store.find(T.decl, { job }, { order: 'week DESC', limit: 52 })).map(decorate);
    const settlements = await store.find(T.settlements, { job }, { order: 'created_at DESC', limit: 50 });
    const book = core.has(ctx.role, 'mcca.tax') ? await api.bookOf(job) : null;
    const subsidies = await store.find(T.subsidies, { job }, { order: 'created_at DESC', limit: 20 });
    return {
      job, label: history[0] ? history[0].job_label : await F.jobLabel(job), history, settlements, book, subsidies,
      donationBan: await api.donationBan(job), recidive: await recidivism(job),
      totals: {
        tax: history.reduce((s, d) => s + n(d.tax), 0), paid: history.reduce((s, d) => s + n(d.paid_total), 0),
        due: history.reduce((s, d) => s + (d.status === 'declared' ? d.due : 0), 0),
        missing: history.filter((d) => d.missing).length,
      },
    };
  });

  core.rpc('tax.admin.books', { need: 'mcca.tax', devices: PC_WEB }, async () => {
    const books = new Map((await store.find(T.books, {})).map((b) => [b.job, b]));
    const list = (await F.companies()).map((c) => ({ ...c, book: books.get(c.job) || null }));
    return { list, total: list.length, deposited: list.filter((x) => x.book).length };
  });

  core.rpc('tax.admin.waive', { need: 'mcca.taxWaive', devices: PC_WEB }, async (ctx, p) => {
    const id = vid(p.id, 'Déclaration');
    const reason = str(p.reason, 500, { label: 'Justification', multiline: true });
    if (reason.length < 10) core.fail('Justification obligatoire (10 caractères minimum).');
    return withLock(`taxpay:${id}`, async () => {
      const d = await getDecl(id);
      if (!d) core.fail('Déclaration introuvable.');
      if (d.status !== 'declared') core.fail(d.status === 'paid' ? 'Impôt déjà payé.' : d.status === 'paying' ? 'Paiement en cours, réessayez.' : 'Aucune majoration à retirer.');
      if (d.base_paid) core.fail('Impôt déjà payé.');
      if (n(d.surcharge) <= 0) core.fail('Aucune majoration à retirer.');
      const done = await store.update(T.decl, d.id, {
        surcharge_waived: n(d.surcharge_waived) + n(d.surcharge), surcharge: 0, procedure_flag: false, surcharge_frozen: true,
        waived_by: ctx.identifier, waived_name: ctx.role.name, waived_at: core.now(), waive_reason: reason,
      }, { status: 'declared', surcharge: d.surcharge });
      if (!done) core.fail('La majoration vient de changer, réessayez.');
      await core.audit(ctx, 'tax_waive', { target: d.job_label, refType: 'tax_declaration', refId: d.id,
        details: `${weekLabel(d.week)} : ${d.missing ? 'amende' : 'majoration'} de ${fmt(d.surcharge)} retirée. Justification : ${reason}` });
      await F.notifyBosses(d.job, d.missing ? 'Amende retirée' : 'Majoration retirée', `${weekLabel(d.week)} : ${fmt(d.surcharge)} retirés par le M.C.C.A.`, { link: 'app:business.tax' });
      return { ok: true, amount: n(d.surcharge), declaration: decorate(done) };
    });
  });

  core.rpc('tax.admin.reset', { need: 'mcca.taxWaive', devices: PC_WEB }, async (ctx, p) => {
    const job = str(p.job, 60, { required: true, label: 'Entreprise' });
    const all = bool(p.all);
    const reason = str(p.reason, 500, { label: 'Justification', multiline: true });
    if (reason.length < 10) core.fail('Justification obligatoire (10 caractères minimum).');
    if (!F.isTaxable(job)) core.fail('Entreprise introuvable.');
    const label = await F.jobLabel(job);
    const info = await api.info();
    const now = core.now();
    let weeks;
    if (all) weeks = F.weeks(6).filter((w) => weekDeadline(w, info.day) < now);
    else {
      const w = date(p.week, { required: true, label: 'Semaine' });
      if (w > F.week(now)) core.fail('Semaine invalide.');
      weeks = [w];
    }
    const agent = { waived_by: ctx.identifier, waived_name: ctx.role.name, waived_at: now, waive_reason: reason };
    const zero = { revenue: 0, charges: 0, nondeductible: 0, deductible: 0, before_donation: 0, donation: 0, donation_kept: 0, taxable: 0, tax: 0 };
    let count = 0, paying = 0;
    for (const w of weeks) {
      await withLock(`tax:${job}:${w}`, async () => {
        const row = await findDecl(job, w);
        if (!row) {
          await store.insert(T.decl, { job, job_label: label, week: w, ...zero, status: 'reset', surcharge_frozen: true, declared_by: ctx.identifier,
            declared_name: ctx.role.name, declared_at: now, paid_at: now, paid_by: ctx.identifier, paid_name: ctx.role.name, ...agent });
          count++;
          return;
        }
        if (row.status === 'paying') { paying++; return; }
        const eligible = n(row.redress_due) === 0 && (row.missing || row.status === 'declared') && (!all || row.missing);
        if (!eligible) return;
        await withLock(`taxpay:${row.id}`, async () => {
          const done = await store.update(T.decl, row.id, {
            ...zero, surcharge_waived: n(row.surcharge_waived) + n(row.surcharge), surcharge: 0, redress_due: 0, procedure_flag: false,
            surcharge_frozen: true, base_paid: false, missing: false, status: 'reset', paid_at: now, paid_by: ctx.identifier, paid_name: ctx.role.name, ...agent,
          }, { status: row.status });
          if (done) count++;
        });
      });
    }
    if (!count) core.fail(paying ? 'Un paiement est en cours sur cette semaine : attendez son exécution en jeu.' : 'Rien à remettre à zéro (impôt déjà payé, redressement en cours ou aucune semaine échue).');
    await core.audit(ctx, 'tax_reset', { target: label, details: `${count} semaine(s) remise(s) à zéro (${all ? 'toutes les semaines échues' : weekLabel(weeks[0])}). Justification : ${reason}` });
    return { ok: true, count };
  });

  /** Amende manuelle (le M.C.C.A décide seul des amendes) : s'ajoute à ce que l'entreprise doit pour la semaine. */
  core.rpc('tax.admin.fine', { need: 'mcca.taxWaive', devices: PC_WEB }, async (ctx, p) => {
    const job = str(p.job, 60, { required: true, label: 'Entreprise' });
    const week = date(p.week, { required: true, label: 'Semaine' });
    const amount = int(p.amount, { min: 1, max: F.maxAmount(), label: 'Montant' });
    const reason = str(p.reason, 500, { label: 'Motif', multiline: true });
    if (reason.length < 10) core.fail('Motif obligatoire (10 caractères minimum).');
    if (!F.isTaxable(job)) core.fail('Entreprise introuvable.');
    const label = await F.jobLabel(job);
    const now = core.now();
    const decl = await withLock(`tax:${job}:${week}`, async () => {
      const row = await findDecl(job, week);
      if (!row) {
        return store.insert(T.decl, { job, job_label: label, week, status: 'declared', missing: true, surcharge: amount, surcharge_frozen: true,
          declared_by: 'system', declared_name: 'Amende M.C.C.A', declared_at: now, last_surcharge_at: now });
      }
      return withLock(`taxpay:${row.id}`, async () => {
        const d = await getDecl(row.id);
        if (d.status === 'paying') core.fail('Paiement en cours sur cette semaine : réessayez dans un instant.');
        let upd;
        if (d.status === 'declared' && !d.base_paid) upd = { surcharge: n(d.surcharge) + amount, surcharge_frozen: true, last_surcharge_at: now };
        else upd = { redress_due: n(d.redress_due) + amount, status: 'declared', base_paid: d.status === 'declared' ? d.base_paid : true, surcharge_frozen: true };
        const done = await store.update(T.decl, d.id, upd, { status: d.status });
        if (!done) core.fail('La déclaration vient de changer, réessayez.');
        return done;
      });
    });
    await core.audit(ctx, 'tax_fine', { target: label, refType: 'tax_declaration', refId: decl.id, details: `${weekLabel(week)} : amende de ${fmt(amount)}. Motif : ${reason}` });
    await F.notifyBosses(job, 'Amende fiscale', `${weekLabel(week)} : amende de ${fmt(amount)} infligée par le M.C.C.A. Motif : ${reason}. Réglez-la depuis l'espace Impôts.`, { link: 'app:business.tax', sms: true });
    return { ok: true, declaration: decorate(decl) };
  });

  /** Annule une semaine (erreur de déclaration) : rembourse ce qui a été payé et permet à l'entreprise de redéclarer. */
  core.rpc('tax.admin.reopen', { need: 'mcca.taxWaive', devices: PC_WEB }, async (ctx, p) => {
    const id = vid(p.id, 'Déclaration');
    const refund = p.refund === undefined ? true : bool(p.refund);
    const reason = str(p.reason, 500, { label: 'Justification', multiline: true });
    if (reason.length < 10) core.fail('Justification obligatoire (10 caractères minimum).');
    const first = await getDecl(id);
    if (!first) core.fail('Déclaration introuvable.');
    return withLock(`tax:${first.job}:${first.week}`, () => withLock(`taxpay:${id}`, async () => {
      const d = await getDecl(id);
      if (d.status === 'paying') core.fail('Paiement en cours : attendez son exécution en jeu.');
      if (d.reopened) core.fail('Cette semaine est déjà rouverte : en attente de la nouvelle déclaration.');
      const paid = refund ? n(d.paid_total) : 0;
      const zero = { revenue: 0, charges: 0, nondeductible: 0, deductible: 0, before_donation: 0, donation: 0, donation_kept: 0, taxable: 0, tax: 0 };
      const done = await store.update(T.decl, d.id, {
        ...zero, surcharge: 0, redress_due: 0, redress_paid: 0, plan_paid: 0, paid_total: refund ? 0 : n(d.paid_total), base_paid: false, procedure_flag: false,
        surcharge_frozen: true, missing: true, reopened: true, late: false, status: 'declared', paid_at: null, pay_error: null,
        declared_by: 'system', declared_name: 'Rouverte par le M.C.C.A', assoc_id: null, assoc_name: null, assoc_linked: false,
        waived_by: ctx.identifier, waived_name: ctx.role.name, waived_at: core.now(), waive_reason: reason,
      }, { status: d.status });
      if (!done) core.fail('La déclaration vient de changer, réessayez.');
      if (paid > 0) {
        await core.actions.enqueue('money.transfer', {
          from: { type: 'business', id: F.treasury() }, to: { type: 'business', id: d.job }, amount: paid,
          reason: `Remboursement impôt ${weekLabel(d.week)} — ${d.job_label}`,
        }, { dedupe: `taxrefund:${d.id}:${core.now()}`, refType: 'tax_refund', refId: d.id });
      }
      await core.audit(ctx, 'tax_reopen', { target: d.job_label, refType: 'tax_declaration', refId: d.id,
        details: `${weekLabel(d.week)} annulée (impôt ${fmt(d.tax)}, majoration/amende ${fmt(d.surcharge)}, redressement ${fmt(d.redress_due)})${paid ? `, ${fmt(paid)} remboursés` : ''} ; nouvelle déclaration possible. Justification : ${reason}` });
      await F.notifyBosses(d.job, 'Déclaration annulée', `${weekLabel(d.week)} : votre déclaration a été annulée par le M.C.C.A${paid ? ` et ${fmt(paid)} vous sont remboursés` : ''}. Vous pouvez la refaire depuis l'espace Impôts.`, { link: 'app:business.tax', sms: true });
      return { ok: true, refunded: paid, declaration: decorate(done) };
    }));
  });
  core.actions.onFailed('money.transfer', async (a, error) => {
    if (a.ref_type !== 'tax_refund') return;
    const d = await getDecl(a.ref_id);
    await core.audit(core.SYSTEM, 'tax_refund_failed', { target: d ? d.job_label : a.ref_id, refType: 'tax_declaration', refId: a.ref_id,
      details: `Remboursement de ${fmt(a.payload && a.payload.amount)} refusé : ${String(error || '').slice(0, 200)} (trésorerie insuffisante ?) — à régulariser.` });
  });

  const declarationTerms = async (d) => {
    const brackets = Array.isArray(d.brackets) && d.brackets.length ? d.brackets : (await F.settings()).brackets;
    return d.mode === 'flat' ? { mode: 'flat', rate: n(d.rate), brackets } : { mode: 'progressive', brackets };
  };
  const levelsMap = () => {
    const c = F.redressCfg();
    const out = {};
    for (let l = 1; l <= 4; l++) out[l] = { rate: n(levelValue(c.levels, l)), banWeeks: n(levelValue(c.banWeeks, l)) };
    return out;
  };

  core.rpc('tax.admin.redressInfo', { need: 'mcca.redress', devices: PC_WEB }, async (ctx, p) => {
    const d = await getDecl(vid(p.id, 'Déclaration'));
    if (!d) core.fail('Déclaration introuvable.');
    const settlements = await settlementsOf(d.id);
    const grace = graceUntil();
    return {
      declaration: decorate(d), settlements, terms: await declarationTerms(d), levels: levelsMap(),
      associations: await (async () => {
        const direction = [d.declared_by, ...await F.bossesOf(d.job)];
        return (await store.find(T.assoc, {}, { order: 'name ASC' })).map((a) => ({ id: a.id, name: a.name, active: a.active, linked: api.assocLinked(a, direction) }));
      })(),
      grace: grace !== null && n(d.declared_at) < grace, recidive: await recidivism(d.job),
      baseTax: settlements.length ? n(settlements[0].corrected_tax) : n(d.tax), donationCap: F.donationCap(),
    };
  });

  core.rpc('tax.admin.redress', { need: 'mcca.redress', devices: PC_WEB }, async (ctx, p) => {
    const id = vid(p.id, 'Déclaration');
    const a = readDeclaration(p);
    const level = int(p.level, { min: 1, max: 4, label: 'Niveau de sanction' });
    const reason = str(p.reason, 500, { label: 'Motif', multiline: true });
    if (reason.length < 10) core.fail('Motif obligatoire (10 caractères minimum).');
    const levels = F.redressCfg().levels;
    if (!Number.isFinite(Number(levelValue(levels, level)))) core.fail('Niveau de sanction invalide.');
    return withLock(`taxpay:${id}`, async () => {
      const d = await getDecl(id);
      if (!d) core.fail('Déclaration introuvable.');
      if (d.status === 'paying') core.fail('Paiement en cours, réessayez.');
      if (d.missing) core.fail("Semaine non déclarée : le redressement porte sur une déclaration envoyée.");
      if (d.status !== 'declared' && d.status !== 'paid') core.fail('Cette ligne ne peut pas être redressée.');
      let assoc = null;
      if (a.assoc) { assoc = await store.get(T.assoc, a.assoc); if (!assoc) core.fail('Association introuvable.'); }
      const linked = assoc ? api.assocLinked(assoc, [d.declared_by, ...await F.bossesOf(d.job)]) : false;
      const r = assessTax(a, await declarationTerms(d), { donationCap: F.donationCap(), linked });
      const settlements = await settlementsOf(d.id);
      const base = settlements.length ? n(settlements[0].corrected_tax) : n(d.tax);
      const evaded = r.tax - base;
      if (evaded <= 0) core.fail(`Aucun impôt éludé : impôt recalculé ${fmt(r.tax)} pour ${fmt(base)} déjà établi.`);
      const grace = graceUntil();
      const inGrace = grace !== null && n(d.declared_at) < grace;
      const doubled = await recidivism(d.job);
      const { rate, penalty } = redressPenalty({ evaded, level, levels, grace: inGrace, recidive: doubled });
      const banWeeks = n(levelValue(F.redressCfg().banWeeks, level));
      const banUntil = banWeeks > 0 ? core.now() + banWeeks * 7 * DAY : null;
      const total = evaded + penalty;
      const wasPaid = d.status === 'paid';
      const done = await store.update(T.decl, d.id, {
        redress_due: n(d.redress_due) + total, status: 'declared',
        base_paid: wasPaid ? true : d.base_paid, surcharge_frozen: wasPaid ? true : d.surcharge_frozen,
      }, { status: d.status });
      if (!done) core.fail('Cette ligne ne peut pas être redressée.');
      const s = await store.insert(T.settlements, {
        tax_id: d.id, job: d.job, job_label: d.job_label, week: d.week, agent_identifier: ctx.identifier, agent_name: ctx.role.name,
        original: { revenue: d.revenue, charges: d.charges, nondeductible: d.nondeductible, donation: d.donation, assoc: d.assoc_name, tax: base },
        corrected: { revenue: a.revenue, charges: a.charges, nondeductible: a.nondeductible, donation: a.donation, assoc: assoc ? assoc.name : null,
          deductible: r.deductible, before: r.before, kept: r.kept, taxable: r.taxable, tax: r.tax, mode: r.mode, rate: r.rate },
        original_tax: base, corrected_tax: r.tax, evaded, level, applied_level: level, penalty_rate: rate, penalty, doubled, grace: inGrace,
        ban_until: banUntil, reason,
      });
      await core.audit(ctx, 'tax_redress', { target: d.job_label, refType: 'tax_declaration', refId: d.id,
        details: `${weekLabel(d.week)} : impôt ${fmt(base)} -> ${fmt(r.tax)}, éludé ${fmt(evaded)}, niveau ${level} (${pct(rate)})${doubled ? ', récidive (amende doublée)' : ''}, amende ${fmt(penalty)}, total à payer ${fmt(total)}${banUntil ? `, dons bloqués jusqu'au ${day(banUntil)}` : ''}. Motif : ${reason}` });
      if (core.bizdocs) {
        await core.bizdocs.send({
          job: d.job, kind: 'decision', title: `Avis de redressement fiscal — ${weekLabel(d.week)}`, refType: 'tax_settlement', refId: s.id,
          body: [`Après contrôle de votre déclaration (${weekLabel(d.week)}), l'impôt est rectifié de ${fmt(base)} à ${fmt(r.tax)}.`,
            `Impôt éludé : ${fmt(evaded)}. Amende (niveau ${level}, ${pct(rate)}${doubled ? ', doublée pour récidive' : ''}) : ${fmt(penalty)}.`,
            `Total à payer depuis l'espace Impôts : ${fmt(total)}.`, banUntil ? `Dons aux associations bloqués jusqu'au ${day(banUntil)}.` : '',
            `Motif : ${reason}`].filter(Boolean).join('\n'),
        }, ctx);
      }
      return { ok: true, id: s.id, evaded, penalty, total, doubled, banUntil, declaration: decorate(done) };
    });
  });

  // ---------------------------------------------------------------------------------------------
  // Tâches périodiques (FiveM uniquement : une seule autorité sur les montants)
  // ---------------------------------------------------------------------------------------------
  /** Majorations de retard : +first le lendemain de la déclaration, +daily par jour, plafond -> procédure. */
  const autoFines = () => core.cfg('Tax.autoFines', false) === true;
  api.sweepLateFees = async () => {
    if (!autoFines()) return 0;
    const s = await F.settings();
    const fee = s.lateFee;
    if (!fee) return 0;
    const now = core.now();
    const rows = await store.find(T.decl, { status: 'declared', surcharge_frozen: false, missing: false });
    let changed = 0;
    for (const d of rows) {
      const daysLate = calendarDays(n(d.declared_at) || now, now);
      if (daysLate < 1) continue;
      const rate = lateFeeRate(daysLate, fee);
      const surcharge = lateSurcharge(d.tax, daysLate, fee);
      let cur = d;
      if (surcharge !== n(d.surcharge)) {
        cur = await store.update(T.decl, d.id, { surcharge, last_surcharge_at: now }, { status: 'declared', surcharge_frozen: false });
        if (!cur) continue;
        changed++;
      }
      if (rate >= n(fee.maxRate) && !d.procedure_flag) {
        const up = await store.update(T.decl, d.id, { procedure_flag: true }, { procedure_flag: false });
        if (up) {
          await core.audit(core.SYSTEM, 'tax_procedure', { target: d.job_label, refType: 'tax_declaration', refId: d.id,
            details: `${weekLabel(d.week)} : majoration plafonnée à ${rate} % (${fmt(surcharge)}), impôt de ${fmt(d.tax)} toujours impayé` });
          await F.notifyBosses(d.job, 'Impôt impayé : procédure engagée', `${weekLabel(d.week)} : majoration plafonnée (${fmt(surcharge)}). Réglez sans délai depuis l'espace Impôts.`, { link: 'app:business.tax', sms: true });
          await core.emit('tax.procedure', { declaration: up, kind: 'late' });
        }
      }
    }
    return changed;
  };

  /** Dernière échéance passée (moins 1 ms) : point de départ des amendes sur un serveur déjà en service. */
  const lastDeadline = (now, d) => {
    for (let i = 0; i < 3; i++) { const dl = weekDeadline(F.week(now - i * 7 * DAY), d); if (dl <= now) return dl - 1; }
    return now;
  };

  /** Défauts de déclaration : amende par jour de retard après l'échéance ; procédure au bout de N jours. */
  api.sweepMissing = async () => {
    if (!autoFines()) return 0;
    const s = await F.settings();
    const cfg = s.missingFine;
    if (!cfg || cfg.enabled === false) return 0;
    const now = core.now();
    let since = n(await F.getSetting('missing_since'));
    if (!since) {
      const any = n(await store.scalar(`SELECT COUNT(*) FROM ${T.decl} WHERE missing = 0 AND deleted = 0`));
      since = any > 0 ? lastDeadline(now, s.day) : now;
      await F.saveSetting('missing_since', since);
    }
    const companies = await F.companies();
    let created = 0;
    for (let i = 0; i < 6; i++) {
      const week = F.week(now - i * 7 * DAY);
      const deadline = weekDeadline(week, s.day);
      const daysLate = calendarDays(deadline, now);
      if (daysLate < 1 || deadline <= since) continue;
      const fine = missingFineAmount(daysLate, cfg);
      const byJob = new Map();
      for (const r of await store.find(T.decl, { week }, { order: 'created_at ASC' })) if (!byJob.has(r.job)) byJob.set(r.job, r);
      for (const c of companies) {
        const row = byJob.get(c.job);
        if (!row) {
          const ins = await withLock(`tax:${c.job}:${week}`, async () => {
            if (await findDecl(c.job, week)) return null;
            return store.insert(T.decl, { job: c.job, job_label: c.label, week, status: 'declared', missing: true, surcharge: fine,
              declared_by: 'system', declared_name: 'Défaut de déclaration', declared_at: deadline, last_surcharge_at: now });
          });
          if (ins) {
            created++;
            await core.audit(core.SYSTEM, 'tax_missing', { target: c.label, refType: 'tax_declaration', refId: ins.id,
              details: `${weekLabel(week)} : aucune déclaration, amende de ${fmt(fine)} (${fmt(cfg.perDay)} par jour de retard)` });
            await F.notifyBosses(c.job, 'Impôts non déclarés', `${weekLabel(week)} : une amende de ${fmt(cfg.perDay)} court chaque jour de retard. Déclarez depuis l'espace Impôts.`, { link: 'app:business.tax', sms: true });
          }
        } else if (row.missing && row.status === 'declared' && !row.surcharge_frozen) {
          if (fine !== n(row.surcharge)) await store.update(T.decl, row.id, { surcharge: fine, last_surcharge_at: now }, { status: 'declared', surcharge_frozen: false });
          if (daysLate >= (n(cfg.procedureAfter) || 7) && !row.procedure_flag) {
            const up = await store.update(T.decl, row.id, { procedure_flag: true }, { procedure_flag: false });
            if (up) {
              await core.audit(core.SYSTEM, 'tax_procedure', { target: row.job_label, refType: 'tax_declaration', refId: row.id,
                details: `${weekLabel(week)} : non déclaré depuis ${daysLate} jours, amende de ${fmt(fine)}, procédure engagée` });
              await core.emit('tax.procedure', { declaration: up, kind: 'missing' });
            }
          }
        }
      }
    }
    return created;
  };

  core.every('tax-late-fees', 60000, api.sweepLateFees, 'fivem');
  core.every('tax-missing', 60000, api.sweepMissing, 'fivem');

  // ---------------------------------------------------------------------------------------------
  // 2ᵉ écran : résumé PUBLIC d'une déclaration (aucune donnée interne : ni agent, ni justification, ni redressement détaillé)
  // ---------------------------------------------------------------------------------------------
  core.mirror.register('tax_summary', async (refId) => {
    const d = await getDecl(String(refId || ''));
    if (!d) return null;
    return {
      title: 'Résumé de déclaration fiscale', company: d.job_label, week: d.week, weekLabel: weekLabel(d.week),
      missing: !!d.missing, revenue: n(d.revenue), charges: n(d.charges), deductible: n(d.deductible), before: n(d.before_donation),
      donation: n(d.donation_kept), taxable: n(d.taxable), tax: n(d.tax), mode: d.mode, rate: n(d.rate), surcharge: n(d.surcharge),
      redress: n(d.redress_due), due: d.status === 'declared' ? amountDue(d) : 0, paid: n(d.paid_total), status: d.status,
      declaredAt: d.missing ? null : n(d.declared_at), paidAt: d.paid_at || null,
    };
  });

  return api;
}
