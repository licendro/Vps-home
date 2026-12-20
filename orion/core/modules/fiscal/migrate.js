// Reprise unique des données jdev_irs (événement 'migrate.jdev', côté FiveM) — idempotente (colonne legacy_id).
// Tables reprises : jdev_irs_tax_settings, jdev_irs_tax_associations, jdev_irs_tax, jdev_irs_tax_settlements,
// jdev_irs_tax_books, jdev_irs_documents, jdev_irs_tax_setting_requests, jdev_irs_subsidies,
// jdev_irs_subsidy_payments, jdev_irs_treasury_income.
import { addDays } from '../../lib/util.js';
import { docBody } from './docs.js';
import { T, n } from './helpers.js';

const ms = (s) => (s === null || s === undefined || s === '' ? null : n(s) * 1000);
const flag = (v) => v === true || v === 1 || v === '1';
const json = (v, d = null) => { if (v === null || v === undefined || v === '') return d; if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch { return d; } };
const brackets = (v) => (Array.isArray(json(v)) ? json(v).map((b) => ({ upto: b && b.upto !== undefined && b.upto !== null ? n(b.upto) : null, rate: n(b && b.rate) })) : null);

export default function registerMigration(core, F) {
  const { store } = core;

  /** Copie les lignes d'une ancienne table si elles n'ont pas déjà été reprises. */
  async function copy(tables, legacy, target, map) {
    if (!tables.has(legacy)) return 0;
    const done = new Set((await store.query(`SELECT legacy_id FROM ${target} WHERE legacy_id IS NOT NULL`)).map((r) => String(r.legacy_id)));
    let count = 0;
    for (const r of await store.query(`SELECT * FROM \`${legacy}\``)) {
      const key = String(r.id ?? r.job ?? '');
      if (!key || done.has(key)) continue;
      const row = await map(r);
      if (!row) continue;
      await store.insert(target, { ...row, legacy_id: key });
      count++;
    }
    if (count) core.log.info(`[orion] reprise ${legacy} -> ${target} : ${count} ligne(s)`);
    return count;
  }
  const idMap = async (target) => new Map((await store.query(`SELECT id, legacy_id FROM ${target} WHERE legacy_id IS NOT NULL`)).map((r) => [String(r.legacy_id), r.id]));

  core.on('migrate.jdev', async ({ tables = [] } = {}) => {
    const has = new Set(tables);

    // Réglages (barème en vigueur, règles publiées, début des amendes de non-déclaration)
    if (has.has('jdev_irs_tax_settings') && !(await F.getSetting('scale'))) {
      const kv = Object.fromEntries((await store.query('SELECT k, v FROM jdev_irs_tax_settings')).map((r) => [r.k, json(r.v)]));
      const base = F.defaultScale();
      const scale = { ...base };
      if (kv.day) scale.day = Math.min(7, Math.max(1, n(kv.day)));
      if (kv.mode === 'flat' || kv.mode === 'progressive') scale.mode = kv.mode;
      if (kv.rate !== undefined && kv.rate !== null) scale.rate = n(kv.rate);
      if (brackets(kv.brackets)) scale.brackets = brackets(kv.brackets);
      if (kv.lateFee && typeof kv.lateFee === 'object') scale.lateFee = { firstRate: n(kv.lateFee.firstRate), dailyRate: n(kv.lateFee.dailyRate), maxRate: n(kv.lateFee.maxRate) };
      if (kv.missingFine && typeof kv.missingFine === 'object') scale.missingFine = { enabled: kv.missingFine.enabled !== false, perDay: n(kv.missingFine.perDay), maxDays: kv.missingFine.maxDays ? n(kv.missingFine.maxDays) : null, procedureAfter: n(kv.missingFine.procedureAfter) || 7 };
      await F.saveSetting('scale', scale);
      if (kv.missing_since) await F.saveSetting('missing_since', ms(kv.missing_since));
      if (kv.rules_doc && kv.rules_doc.url && !(await store.findOne(T.rules, {}))) {
        await store.insert(T.rules, { version: 1, title: String(kv.rules_doc.title || 'Règles en vigueur').slice(0, 150), url: String(kv.rules_doc.url).slice(0, 500),
          active: true, published_by: 'legacy', published_name: String(kv.rules_doc.name || 'Pôle finance').slice(0, 150), created_at: ms(kv.rules_doc.at) || core.now() });
      }
    }

    await copy(has, 'jdev_irs_tax_associations', T.assoc, (r) => ({
      name: String(r.name || '').slice(0, 100), leaders: json(r.leaders, []), active: flag(r.active),
      created_by: r.created_by || '', created_name: r.created_name || '', updated_name: r.updated_name || null, created_at: ms(r.created_at) || core.now(),
    }));
    const assocIds = await idMap(T.assoc);

    await copy(has, 'jdev_irs_tax', T.decl, (r) => {
      const deductible = r.deductible !== null && r.deductible !== undefined ? n(r.deductible) : n(r.charges) - n(r.nondeductible);
      return {
        job: r.job, job_label: r.job_label || r.job, week: String(r.week), revenue: n(r.revenue), charges: n(r.charges), nondeductible: n(r.nondeductible),
        deductible, before_donation: r.profit_before !== null && r.profit_before !== undefined ? n(r.profit_before) : n(r.revenue) - deductible,
        donation: n(r.donation), donation_kept: n(r.donation_kept), assoc_id: r.donation_assoc ? assocIds.get(String(r.donation_assoc)) || null : null,
        assoc_name: r.donation_assoc_name || null, taxable: r.taxable !== null && r.taxable !== undefined ? n(r.taxable) : n(r.profit), tax: n(r.tax),
        mode: r.tax_mode === 'progressive' || (!r.tax_mode && json(r.brackets, []).length) ? 'progressive' : 'flat', rate: n(r.tax_rate),
        brackets: brackets(r.brackets), surcharge: n(r.surcharge), surcharge_frozen: flag(r.surcharge_frozen), missing: flag(r.missing),
        procedure_flag: flag(r.procedure_flag), status: r.status === 'paid' ? 'paid' : 'declared',
        declared_by: r.declared_by || '', declared_name: r.declared_name || '', declared_at: ms(r.declared_at) || 0, paid_at: ms(r.paid_at),
        paid_by: r.paid_by || null, paid_name: r.paid_name || null, sheet_url: r.sheet || null, last_surcharge_at: ms(r.last_surcharge_at),
        surcharge_waived: n(r.surcharge_waived), waived_by: r.waived_by || null, waived_name: r.waived_name || null, waived_at: ms(r.waived_at), waive_reason: r.waive_reason || null,
        redress_due: n(r.redress_due), redress_paid: n(r.redress_paid), base_paid: flag(r.base_paid), plan_paid: n(r.plan_paid),
        paid_total: r.status === 'paid' ? n(r.tax) + (flag(r.base_paid) ? 0 : n(r.surcharge)) + n(r.redress_paid) : n(r.redress_paid),
        created_at: ms(r.declared_at) || core.now(),
      };
    });
    const declIds = await idMap(T.decl);

    await copy(has, 'jdev_irs_tax_settlements', T.settlements, (r) => {
      const taxId = declIds.get(String(r.tax_id));
      if (!taxId) return null;
      return {
        tax_id: taxId, job: r.job, job_label: r.job_label || r.job, week: String(r.week), agent_identifier: r.agent_identifier || '', agent_name: r.agent_name || '',
        original: json(r.original), corrected: json(r.corrected), original_tax: n(r.original_tax), corrected_tax: n(r.corrected_tax), evaded: n(r.evaded),
        level: n(r.level) || 1, applied_level: n(r.applied_level) || n(r.level) || 1, penalty_rate: n(r.penalty_rate), penalty: n(r.penalty),
        doubled: flag(r.doubled), ban_until: ms(r.ban_until), reason: String(r.reason || '').slice(0, 500), created_at: ms(r.created_at) || core.now(),
      };
    });

    await copy(has, 'jdev_irs_tax_books', T.books, async (r) => (await store.findOne(T.books, { job: r.job }) ? null : {
      job: r.job, url: String(r.url || '').slice(0, 300), login: r.login || null, password: r.password || null,
      set_by: r.set_by || '', set_name: r.set_name || '', set_at: ms(r.set_at) || 0,
    }));

    await copy(has, 'jdev_irs_documents', T.docs, (r) => ({
      job: r.business, job_label: r.business_label || r.business, kind: F.docKinds()[r.kind] ? r.kind : 'other', title: String(r.title || 'Document').slice(0, 150),
      body: docBody(r.body || r.note || '') || null, url: r.url || null, ref_type: r.warrant_id ? 'legacy_warrant' : null, ref_id: r.warrant_id ? String(r.warrant_id) : null,
      sent_by: r.sent_by || '', sent_name: r.sent_name || '', sent_service: 'M.C.C.A — Pôle finance',
      read_at: ms(r.read_at), read_name: r.read_name || null, created_at: ms(r.sent_at) || core.now(),
    }));

    await copy(has, 'jdev_irs_tax_setting_requests', T.requests, (r) => ({
      number: `BAR-ANCIEN-${r.id}`, day: n(r.day) || 1, mode: r.mode === 'progressive' ? 'progressive' : 'flat', rate: n(r.rate), brackets: brackets(r.brackets),
      reason: 'Reprise jdev_irs', requested_by: r.requested_by || '', requested_name: r.requested_name || '',
      status: r.status === 'accepted' || r.status === 'refused' ? r.status : 'cancelled', decided_by: r.decided_by || null, decided_name: r.decided_name || null,
      decided_at: ms(r.decided_at), decision: r.decision || null, created_at: ms(r.requested_at) || core.now(),
    }));

    await copy(has, 'jdev_irs_subsidies', T.subsidies, (r) => {
      const once = r.kind === 'once';
      const weeks = once ? 1 : r.weeks_left === null || r.weeks_left === undefined ? 0 : n(r.weeks_left) + n(r.paid_count);
      const active = flag(r.active) && !(once && n(r.paid_count) > 0);
      return {
        request_id: null, job: r.job, job_label: r.job_label || r.job, amount: n(r.amount), weeks, paid_weeks: n(r.paid_count),
        status: active ? 'active' : (weeks && n(r.paid_count) >= weeks ? 'done' : 'stopped'), next_week: r.last_week ? addDays(String(r.last_week), 7) : F.week(),
        number: `SUB-ANCIEN-${r.id}`, reason: String(r.reason || '').slice(0, 500), total_paid: n(r.total_paid), last_week: r.last_week || null,
        last_error: r.last_error || null, created_by: r.created_by || '', created_name: r.created_name || '', ended_at: ms(r.ended_at), created_at: ms(r.created_at) || core.now(),
      };
    });
    const subIds = await idMap(T.subsidies);
    await copy(has, 'jdev_irs_subsidy_payments', T.payments, (r) => (subIds.get(String(r.subsidy_id)) ? {
      subsidy_id: subIds.get(String(r.subsidy_id)), job: r.job, job_label: r.job_label || r.job, amount: n(r.amount), week: String(r.week),
      status: 'paid', paid_at: ms(r.at), created_at: ms(r.at) || core.now(),
    } : null));

    await copy(has, 'jdev_irs_treasury_income', T.income, (r) => ({ week: String(r.week), amount: n(r.amount), at: ms(r.at) || 0 }));
  });
}
