// Trésorerie & mouvements (port de Dash.Get / Dash.Ledger / Treasury.Sync) et moteur de versement des subventions.
// Les subventions ne sont JAMAIS créées ici sans validation du Gouverneur : uniquement sur l'événement
// 'subsidy.approved' (émis par le domaine citoyen) ; le M.C.C.A peut seulement les arrêter ou relancer un versement échoué.
import { str, id as vid } from '../../lib/validate.js';
import { withLock, addDays, DAY } from '../../lib/util.js';
import { amountDue, weekLabel } from './assess.js';
import { T, n } from './helpers.js';

const PC_WEB = ['pc', 'web'];
const MONEY_KINDS = ['money.transfer', 'money.credit', 'money.debit'];
const fmt = (v) => `${new Intl.NumberFormat('fr-FR').format(Math.round(n(v)))} $`;

export default function registerTreasury(core, F) {
  const { store } = core;
  const api = {};

  // ---------------------------------------------------------------------------------------------
  // Mouvements connus (file d'actions) et mouvements extérieurs (écart de solde)
  // ---------------------------------------------------------------------------------------------
  /** Effet d'une action d'argent sur le compte de la trésorerie (+ entrée, - sortie, 0 sinon). */
  const effect = (a, treasury) => {
    const p = a.payload || {};
    const amount = n((a.result && (a.result.amount ?? a.result.given ?? a.result.taken)) ?? p.amount);
    if (a.kind === 'money.transfer') {
      const inT = p.to && p.to.type === 'business' && p.to.id === treasury;
      const outT = p.from && p.from.type === 'business' && p.from.id === treasury;
      return inT === outT ? 0 : inT ? amount : -amount;
    }
    if (p.targetType !== 'business' || p.targetId !== treasury) return 0;
    return a.kind === 'money.credit' ? amount : a.kind === 'money.debit' ? -amount : 0;
  };
  const doneActions = async (from, to) => store.decodeAll('orion_fivem_actions', await store.query(
    `SELECT * FROM orion_fivem_actions WHERE deleted = 0 AND status = 'done' AND kind IN (?, ?, ?) AND done_at > ? AND done_at <= ? ORDER BY done_at DESC LIMIT 5000`,
    [...MONEY_KINDS, from, to]));

  const category = (a, sign) => {
    const rt = String(a.ref_type || '');
    if (rt === 'tax_declaration') return 'tax';
    if (rt === 'subsidy_payment') return 'subsidy';
    if (/sanction|fine|amende/i.test(rt)) return 'fine';
    if (/seiz|sequest/i.test(rt)) return sign > 0 ? 'seizure' : 'release';
    return sign > 0 ? 'other_in' : 'other_out';
  };
  const CATEGORY_LABEL = {
    tax: 'Impôt', subsidy: 'Subvention', fine: 'Amende', seizure: 'Séquestre', release: 'Restitution',
    other_in: 'Encaissement', other_out: 'Décaissement', external_in: 'Recette de la ville', external_out: 'Sortie hors Orion',
  };

  /** Relève le solde de la trésorerie et enregistre les mouvements qui ne viennent pas d'Orion. */
  api.sync = async () => {
    const treasury = F.treasury();
    const at = core.now();
    const j = (await core.jobs(true)).get(treasury);
    if (!j || j.society_balance === null || j.society_balance === undefined) return null;
    const balance = n(j.society_balance);
    const st = await store.kvGet('fiscal.treasury');
    if (st && Number.isFinite(st.balance)) {
      const own = (await doneActions(n(st.at), at)).reduce((s, a) => s + effect(a, treasury), 0);
      const external = balance - st.balance - own;
      if (external !== 0) await store.insert(T.income, { week: F.week(at), amount: external, at, balance });
    }
    await store.kvSet('fiscal.treasury', { balance, at });
    return balance;
  };
  core.every('treasury-sync', 300000, api.sync, 'fivem');

  /** Registre des mouvements de la trésorerie depuis `since` (du plus récent au plus ancien). */
  api.ledger = async (since) => {
    const treasury = F.treasury();
    const jobs = await core.jobs();
    const out = [];
    for (const a of await doneActions(since, core.now() + 1)) {
      const amount = effect(a, treasury);
      if (!amount) continue;
      const p = a.payload || {};
      const other = a.kind === 'money.transfer' ? (amount > 0 ? p.from : p.to) : null;
      const cat = category(a, amount);
      const who = other ? (other.type === 'business' ? (jobs.get(other.id) || {}).label || other.id : 'Particulier') : '';
      out.push({ id: a.id, at: n(a.done_at), week: F.week(n(a.done_at)), amount, kind: cat, kindLabel: CATEGORY_LABEL[cat], label: who || CATEGORY_LABEL[cat], detail: p.reason || '', refType: a.ref_type, refId: a.ref_id });
    }
    for (const r of await store.query(`SELECT * FROM ${T.income} WHERE deleted = 0 AND at >= ? ORDER BY at DESC LIMIT 1000`, [since])) {
      const amount = n(r.amount);
      const kind = amount > 0 ? 'external_in' : 'external_out';
      out.push({ id: r.id, at: n(r.at), week: r.week, amount, kind, kindLabel: CATEGORY_LABEL[kind], label: CATEGORY_LABEL[kind],
        detail: amount > 0 ? "Entrée sur le compte du gouvernement venant d'une autre ressource (taxes de la ville, amendes...)" : 'Retrait ou paiement fait depuis le compte du gouvernement par une autre ressource' });
    }
    out.sort((a, b) => b.at - a.at);
    return out.slice(0, 1500);
  };

  const balanceNow = async () => {
    const j = (await core.jobs()).get(F.treasury());
    return j && j.society_balance !== null && j.society_balance !== undefined ? n(j.society_balance) : null;
  };

  core.rpc('fiscal.treasury.overview', { need: 'mcca.tax', devices: PC_WEB }, async () => {
    if (core.origin === 'fivem') await api.sync().catch(() => null);
    const weeks = F.weeks(8);
    const oldest = weeks[weeks.length - 1];
    const byWeek = new Map(weeks.map((w) => [w, { week: w, declared: 0, paid: 0, missing: 0, taxDue: 0, open: 0, taxIn: 0, fines: 0, subsidies: 0, otherIn: 0, otherOut: 0, externalIn: 0, externalOut: 0 }]));
    for (const d of await store.query(`SELECT * FROM ${T.decl} WHERE deleted = 0 AND week >= ?`, [oldest])) {
      const w = byWeek.get(d.week);
      if (!w) continue;
      const row = store.decode(T.decl, d);
      if (row.missing) w.missing++; else if (row.status !== 'reset') w.declared++;
      if (row.status === 'paid') w.paid++;
      w.taxDue += n(row.tax);
      if (row.status === 'declared') w.open += amountDue(row);
    }
    const since = Math.min(core.now() - 60 * DAY, new Date(`${oldest}T00:00:00`).getTime());
    const ledger = await api.ledger(since);
    const totals = { taxIn: 0, fines: 0, subsidies: 0, otherIn: 0, otherOut: 0, externalIn: 0, externalOut: 0 };
    const key = { tax: 'taxIn', fine: 'fines', subsidy: 'subsidies', seizure: 'otherIn', other_in: 'otherIn', release: 'otherOut', other_out: 'otherOut', external_in: 'externalIn', external_out: 'externalOut' };
    for (const m of ledger) {
      const k = key[m.kind];
      const v = Math.abs(m.amount);
      if (m.at >= core.now() - 60 * DAY) totals[k] += v;
      const w = byWeek.get(m.week);
      if (w) w[k] += v;
    }
    const openRows = (await store.find(T.decl, { status: 'declared' })).map((d) => ({ ...d, due: amountDue(d) })).filter((d) => d.due > 0);
    const late = openRows.filter((d) => n(d.surcharge) > 0 || d.missing || d.procedure_flag || n(d.redress_due) > 0).sort((a, b) => b.due - a.due);
    const subs = await store.find(T.subsidies, { status: 'active' });
    return {
      balance: await balanceNow(), treasury: F.treasury(), weeks: weeks.slice().reverse().map((w) => byWeek.get(w)), totals,
      open: { count: openRows.length, due: openRows.reduce((s, d) => s + d.due, 0) },
      late: late.slice(0, 10).map((d) => ({ id: d.id, job: d.job, job_label: d.job_label, week: d.week, due: d.due, surcharge: d.surcharge, missing: d.missing, procedure: d.procedure_flag, redress: d.redress_due })),
      lateCount: late.length,
      subsidies: {
        active: subs.length, weekly: subs.reduce((s, x) => s + n(x.amount), 0),
        remaining: subs.reduce((s, x) => s + (n(x.weeks) > 0 ? n(x.amount) * Math.max(0, n(x.weeks) - n(x.paid_weeks)) : 0), 0),
        paid: n(await store.scalar(`SELECT COALESCE(SUM(total_paid), 0) FROM ${T.subsidies} WHERE deleted = 0`)),
      },
    };
  });

  core.rpc('fiscal.treasury.ledger', { need: 'mcca.tax', devices: PC_WEB }, async (ctx, p) => {
    const days = Math.min(180, Math.max(7, Number(p.days) || 60));
    const list = await api.ledger(core.now() - days * DAY);
    return { list, days, balance: await balanceNow() };
  });

  // ---------------------------------------------------------------------------------------------
  // Subventions : création sur validation du Gouverneur, versements hebdomadaires
  // ---------------------------------------------------------------------------------------------
  api.createFromRequest = async (request) => {
    if (!request || !request.id || !request.job) return null;
    return withLock(`subsidy-request:${request.id}`, async () => {
      const exists = await store.findOne(T.subsidies, { request_id: request.id }, { withDeleted: true });
      if (exists) return exists;
      const amount = Math.floor(n(request.amount_proposed) || n(request.amount_requested));
      const weeks = Math.min(520, Math.max(1, Math.floor(n(request.weeks)) || 1));
      if (amount <= 0) {
        await core.audit(core.SYSTEM, 'subsidy_invalid', { target: request.job_label || request.job, refType: 'subsidy_request', refId: request.id, details: 'Montant nul : aucune subvention créée.' });
        return null;
      }
      const label = request.job_label || await F.jobLabel(request.job);
      const sub = await store.insert(T.subsidies, {
        request_id: request.id, job: request.job, job_label: label, amount, weeks, paid_weeks: 0, status: 'active', next_week: F.week(),
        number: request.number || await store.nextNumber('SUB'), reason: str(request.reason, 500, { multiline: true }),
        created_by: 'system', created_name: 'Validation du Gouverneur',
      });
      await core.audit(core.SYSTEM, 'subsidy_create', { target: label, refType: 'subsidy', refId: sub.id,
        details: `${sub.number} : ${fmt(amount)} par semaine pendant ${weeks} semaine(s), prélevés sur la trésorerie` });
      await core.emit('subsidy.created', { requestId: request.id, subsidyId: sub.id });
      await F.notifyBosses(request.job, 'Subvention accordée', `${fmt(amount)} par semaine pendant ${weeks} semaine(s). Premier versement dans les prochaines minutes.`, { link: 'app:business.tax' });
      if (core.origin === 'fivem') await api.sweepSubsidies().catch((e) => core.log.error(`[orion] subventions : ${e && e.stack || e}`));
      return sub;
    });
  };
  core.on('subsidy.approved', async ({ request } = {}) => { await api.createFromRequest(request); });

  /** Met en file le versement de la semaine en cours (une tentative automatique par semaine). */
  const enqueuePayment = async (sub, week, attempt = 0) => {
    const pay = await store.insert(T.payments, { subsidy_id: sub.id, request_id: sub.request_id, job: sub.job, job_label: sub.job_label, amount: sub.amount, week, status: 'pending', attempt });
    const action = await core.actions.enqueue('money.transfer', {
      from: { type: 'business', id: F.treasury() }, to: { type: 'business', id: sub.job }, amount: n(sub.amount),
      reason: `Subvention ${sub.number || ''} — ${weekLabel(week)}`.trim(),
    }, { dedupe: attempt ? `subsidy:${sub.id}:${week}:r${attempt}` : `subsidy:${sub.id}:${week}`, refType: 'subsidy_payment', refId: pay.id });
    await store.update(T.payments, pay.id, { action_id: action.id });
    return pay;
  };

  api.sweepSubsidies = async () => {
    const week = F.week();
    let queued = 0;
    for (const s of await store.find(T.subsidies, { status: 'active' })) {
      await withLock(`subsidy:${s.id}`, async () => {
        const sub = await store.get(T.subsidies, s.id);
        if (!sub || sub.status !== 'active' || (sub.next_week && sub.next_week > week)) return;
        if (n(sub.weeks) > 0 && n(sub.paid_weeks) >= n(sub.weeks)) {
          await store.update(T.subsidies, sub.id, { status: 'done', ended_at: core.now() }, { status: 'active' });
          return;
        }
        if (await store.findOne(T.payments, { subsidy_id: sub.id, week })) return;
        await enqueuePayment(sub, week);
        queued++;
      });
    }
    return queued;
  };
  core.every('subsidies', 60000, api.sweepSubsidies, 'fivem');

  core.actions.onDone('money.transfer', async (a) => {
    if (a.ref_type !== 'subsidy_payment') return;
    const pay = await store.get(T.payments, a.ref_id);
    if (!pay || pay.status === 'paid') return;
    await withLock(`subsidy:${pay.subsidy_id}`, async () => {
      await store.update(T.payments, pay.id, { status: 'paid', paid_at: core.now(), error: null });
      const sub = await store.get(T.subsidies, pay.subsidy_id);
      if (!sub) return;
      const paidWeeks = n(sub.paid_weeks) + 1;
      const finished = n(sub.weeks) > 0 && paidWeeks >= n(sub.weeks);
      await store.update(T.subsidies, sub.id, {
        paid_weeks: paidWeeks, total_paid: n(sub.total_paid) + n(pay.amount), last_week: pay.week, last_error: null,
        next_week: addDays(pay.week, 7), ...(sub.status === 'active' && finished ? { status: 'done', ended_at: core.now() } : {}),
      });
      await core.audit(core.SYSTEM, 'subsidy_pay', { target: sub.job_label, refType: 'subsidy', refId: sub.id,
        details: `${sub.number} : ${fmt(pay.amount)} versés (${weekLabel(pay.week)}, versement ${paidWeeks}${n(sub.weeks) ? `/${sub.weeks}` : ''})` });
      await F.notifyBosses(sub.job, 'Subvention versée', `${fmt(pay.amount)} versés sur le compte de l'entreprise (${weekLabel(pay.week)}).`, { link: 'app:business.tax' });
      await core.emit('subsidy.paid', { requestId: sub.request_id, subsidyId: sub.id, amount: n(pay.amount), week: pay.week });
    });
  });
  core.actions.onFailed('money.transfer', async (a, error) => {
    if (a.ref_type !== 'subsidy_payment') return;
    const pay = await store.get(T.payments, a.ref_id);
    if (!pay || pay.status !== 'pending') return;
    const msg = String(error || 'versement refusé').slice(0, 250);
    await store.update(T.payments, pay.id, { status: 'failed', error: msg });
    const sub = await store.get(T.subsidies, pay.subsidy_id);
    if (sub) await store.update(T.subsidies, sub.id, { last_error: msg });
    await core.audit(core.SYSTEM, 'subsidy_failed', { target: pay.job_label, refType: 'subsidy', refId: pay.subsidy_id, details: `${weekLabel(pay.week)} : versement de ${fmt(pay.amount)} non effectué (${msg})` });
    await F.notifyMany(await F.mccaWith('taxAdmin'), 'Subvention non versée', `${pay.job_label} — ${weekLabel(pay.week)} : ${msg}`, { link: 'app:mcca.treasury?tab=subsidies' });
  });

  core.rpc('fiscal.subsidies.list', { need: ['mcca.tax', 'mcca.subsidies', 'mcca.taxAdmin'], devices: PC_WEB }, async (ctx) => {
    const list = await store.find(T.subsidies, {}, { order: 'created_at DESC', limit: 300 });
    list.sort((a, b) => (a.status === 'active' ? 0 : 1) - (b.status === 'active' ? 0 : 1));
    const payments = await store.find(T.payments, {}, { order: 'created_at DESC', limit: 100 });
    return { list, payments, balance: await balanceNow(), week: F.week(), canAdmin: core.has(ctx.role, 'mcca.taxAdmin') };
  });

  core.rpc('fiscal.subsidies.stop', { need: 'mcca.taxAdmin', devices: PC_WEB }, async (ctx, p) => {
    const id = vid(p.id, 'Subvention');
    const reason = str(p.reason, 500, { label: 'Motif', multiline: true });
    if (reason.length < 5) core.fail("Motif de l'arrêt obligatoire.");
    return withLock(`subsidy:${id}`, async () => {
      const sub = await store.get(T.subsidies, id);
      if (!sub) core.fail('Subvention introuvable.');
      const done = await store.update(T.subsidies, id, { status: 'stopped', ended_at: core.now(), stopped_by: ctx.identifier, stopped_name: ctx.role.name, stop_reason: reason }, { status: 'active' });
      if (!done) core.fail('Subvention déjà terminée ou arrêtée.');
      await core.audit(ctx, 'subsidy_stop', { target: sub.job_label, refType: 'subsidy', refId: id, details: `${sub.number} arrêtée après ${sub.paid_weeks} versement(s). Motif : ${reason}` });
      await F.notifyBosses(sub.job, 'Subvention arrêtée', `${sub.number} : les versements sont interrompus. Motif : ${reason}`, { link: 'app:business.tax' });
      return done;
    });
  });

  core.rpc('fiscal.subsidies.retry', { need: 'mcca.taxAdmin', devices: PC_WEB }, async (ctx, p) => {
    const id = vid(p.id, 'Subvention');
    return withLock(`subsidy:${id}`, async () => {
      const sub = await store.get(T.subsidies, id);
      if (!sub || sub.status !== 'active') core.fail('Subvention introuvable ou terminée.');
      const week = F.week();
      const pays = await store.find(T.payments, { subsidy_id: id, week }, { order: 'created_at DESC' });
      if (!pays.length) core.fail("Aucun versement n'a encore été tenté cette semaine : il partira automatiquement.");
      if (pays.some((x) => x.status !== 'failed')) core.fail('Le versement de la semaine est déjà effectué ou en cours.');
      const pay = await enqueuePayment(sub, week, pays.length);
      await core.audit(ctx, 'subsidy_retry', { target: sub.job_label, refType: 'subsidy', refId: id, details: `${sub.number} : nouvelle tentative de versement (${weekLabel(week)})` });
      return pay;
    });
  });

  return api;
}
