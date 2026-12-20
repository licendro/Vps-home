// Reprise unique des tables M.C.C.A de jdev_irs (server/mcca.lua, Mcca.Init) — idempotente via legacy_id.
// Les dates de jdev_irs sont en secondes : converties en ms.
import { esc } from '../../lib/validate.js';
import { addDays } from '../../lib/util.js';

const LETTER_TEMPLATES = { md: 'mise_en_demeure', avert: 'avertissement', amende: 'amende', impot: 'rappel_impot', susp: 'suspension_licence', ret: 'retrait_licence', libre: 'libre' };
const ms = (s) => (s === null || s === undefined || s === '' ? null : Number(s) * 1000);
const year = (s) => new Date(ms(s) || Date.now()).getFullYear();
const pad = (n, w) => String(Number(n) || 0).padStart(w, '0');
const J = (v) => { if (v && typeof v === 'object') return v; try { const r = JSON.parse(v || ''); return r && typeof r === 'object' ? r : null; } catch { return null; } };

export default function registerMigration(core, lib) {
  const { store } = core;

  async function copy(table, legacyRows, mapRow) {
    let n = 0;
    const ids = new Map();
    for (const r of legacyRows) {
      const legacy = String(r.id);
      const ex = await store.findOne(table, { legacy_id: legacy }, { withDeleted: true });
      if (ex) { ids.set(legacy, ex.id); continue; }
      const row = await mapRow(r);
      if (!row) continue;
      const ins = await store.insert(table, { ...row, legacy_id: legacy });
      ids.set(legacy, ins.id); n++;
    }
    return { n, ids };
  }

  core.on('migrate.jdev', async ({ tables = [] } = {}) => {
    const has = (t) => tables.includes(t);
    const report = [];
    const rows = async (t, order = 'id') => (has(t) ? store.query(`SELECT * FROM \`${t}\` ORDER BY ${order}`) : []);

    // Contrôles -> orion_controls
    const ctrl = await copy('orion_controls', await rows('jdev_irs_controls'), async (r) => ({
      number: `PV-${year(r.at)}-${pad(r.id, 3)}`, job: r.job, job_label: r.job_label || r.job, kind: r.kind === 'hyg' ? 'hyg' : 'fin', ctrl_type: r.ctrl_type || '',
      result: r.result || 'Conforme', transmitted: Number(r.transmitted) === 1, at: ms(r.at) || core.now(), agent_identifier: r.agent_id || '', agent_name: r.agent_name || '',
      amount: Number(r.amount) || 0, data: J(r.data) || {}, next_at: ms(r.next_at), created_at: ms(r.at) || undefined,
    }));
    report.push(`${ctrl.n} contrôle(s)`);

    // Mises en demeure -> orion_notices
    const notices = await copy('orion_notices', await rows('jdev_irs_notices'), async (r) => ({
      number: `MD-${year(r.created_at)}-${pad(r.id, 3)}`, job: r.job, job_label: r.job_label || r.job, control_id: r.control_id ? ctrl.ids.get(String(r.control_id)) || null : null,
      motif: String(r.motif || '').slice(0, 600), state: r.state === 'failed' ? 'failed' : r.state === 'open' ? 'open' : 'done', due_at: ms(r.due_at) || core.now(),
      created_name: r.created_name || '', closed_name: r.closed_name || null, closed_at: ms(r.closed_at), created_at: ms(r.created_at) || undefined,
    }));
    report.push(`${notices.n} mise(s) en demeure`);

    // Amendes -> orion_sanctions
    const sanc = await copy('orion_sanctions', await rows('jdev_irs_sanctions'), async (r) => ({
      number: `A-${year(r.created_at)}-${pad(r.id, 3)}`, job: r.job, job_label: r.job_label || r.job,
      control_id: r.control_id ? ctrl.ids.get(String(r.control_id)) || null : null, notice_id: r.notice_id ? notices.ids.get(String(r.notice_id)) || null : null,
      motif: String(r.motif || '').slice(0, 600), amount: Number(r.amount) || 0,
      status: { pending: 'proposed', validated: 'validated', paying: 'validated', paid: 'paid', cancelled: 'cancelled' }[r.status] || 'proposed',
      due_at: ms(r.due_at), created_name: r.created_name || '', decided_name: r.decided_name || null, decided_at: ms(r.decided_at), note: r.note || null,
      paid_name: r.paid_name || null, paid_at: ms(r.paid_at), paid_how: r.paid_how || null, created_at: ms(r.created_at) || undefined,
    }));
    report.push(`${sanc.n} amende(s)`);

    // Licences + fiches
    const lic = await copy('orion_licences', await rows('jdev_irs_licences'), async (r) => ({
      number: `L-${pad(r.id, 4)}`, job: r.job, job_label: r.job_label || r.job, holder: r.holder || '', event: r.event || '',
      state: ['active', 'suspended', 'withdrawn'].includes(r.state) ? r.state : 'active', issued_name: r.issued_name || '', issued_at: ms(r.issued_at) || core.now(),
      starts_at: ms(r.starts_at) || core.now(), ends_at: ms(r.ends_at) || core.now(), suspended_until: ms(r.suspended_until), withdrawn_at: ms(r.withdrawn_at),
      reason: r.reason || null, created_at: ms(r.issued_at) || undefined,
    }));
    const sheets = await copy('orion_competition_sheets', await rows('jdev_irs_licence_sheets'), async (r) => {
      const lid = lic.ids.get(String(r.licence_id));
      if (!lid) return null;
      return { licence_id: lid, job: r.job, title: r.title || '', event_at: ms(r.event_at) || core.now(), received_at: ms(r.received_at) || core.now(),
        late: Number(r.late) === 1, details: String(r.details || '').slice(0, 1000), sent_name: r.sent_name || '', created_at: ms(r.received_at) || undefined };
    });
    report.push(`${lic.n} licence(s), ${sheets.n} fiche(s)`);

    // Courriers -> documents signés (les courriers de jdev_irs étaient définitifs)
    const letters = await copy('orion_documents', await rows('jdev_irs_letters'), async (r) => {
      const html = String(r.body || '').split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
      const at = ms(r.created_at) || core.now();
      return { number: `C-${year(r.created_at)}-${pad(r.id, 3)}`, template: LETTER_TEMPLATES[r.type] || 'libre', category: 'courrier', title: String(r.subject || 'Courrier').slice(0, 200),
        html, status: 'signed', version: 1, public: true, locked: true, job: r.job, job_label: r.job_label || r.job, author_name: r.created_name || '',
        signed_name: r.created_name || '', signed_grade: '', signed_at: at, sent_job: r.doc_id ? r.job : null, sent_at: r.doc_id ? at : null, sent_by: r.doc_id ? r.created_name : null, created_at: at };
    });
    for (const docId of letters.ids.values()) {
      if (!(await store.findOne('orion_document_versions', { document_id: docId }))) {
        const d = await store.get('orion_documents', docId);
        if (d) await store.insert('orion_document_versions', { document_id: d.id, version: 1, title: d.title, html: d.html, author_name: d.author_name, note: 'Reprise jdev_irs' });
      }
    }
    report.push(`${letters.n} courrier(s)`);

    // Budgets
    const budgets = await copy('orion_budgets', await rows('jdev_irs_budget'), async (r) => {
      const start = /^\d{4}-\d{2}-\d{2}$/.test(String(r.start_date)) ? String(r.start_date) : new Date().toISOString().slice(0, 10);
      return { label: r.label || 'Budget', start_date: start, end_date: addDays(start, (Number(lib.cfg().budget.days) || 14) - 1), status: r.status === 'closed' ? 'closed' : 'open',
        opening: Number(r.opening) || 0, items: (J(r.lines) || []).map((l) => ({ label: String(l.label || ''), kind: l.kind === 'Recette' ? 'Recette' : 'Dépense', planned: Number(l.planned) || 0, actual: Number(l.actual) || 0 })),
        misc: (J(r.misc) || []).map((l) => ({ label: String(l.label || ''), amount: Number(l.amount) || 0 })), updated_name: r.updated_name || '' };
    });
    report.push(`${budgets.n} budget(s)`);

    core.log.info(`[orion] reprise M.C.C.A jdev_irs : ${report.join(', ')}`);
  });
}
