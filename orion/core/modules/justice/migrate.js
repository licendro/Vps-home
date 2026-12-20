// Reprise unique (et rejouable sans doublon) des données jdev_irs du domaine justice / registre :
//   jdev_irs_companies (registre M.C.C.A), jdev_irs_business_phones, jdev_irs_announcements,
//   jdev_irs_warrants, jdev_irs_warrant_requests, jdev_irs_seizures + jdev_irs_seized_funds, jdev_irs_logs -> orion_audit_log.
// Idempotence : colonne legacy_id (mandats, demandes, séquestres, fonds, annonces), champs vides seulement (registre),
// curseur orion_kv pour le journal.
import { fold } from '../../lib/util.js';
import { registryCfg, isRegistryJob } from './shared.js';

const IDENT = /^jdev_irs_[a-z_]+$/;

export default function migrate(core, reg) {
  const { store } = core;

  const sec = (v) => (v === null || v === undefined || v === '' ? null : Number(v) * 1000);
  const s = (v, max) => String(v ?? '').slice(0, max);
  const digits = (v) => { const d = String(v ?? '').replace(/[^\d+]/g, ''); return /^\+?\d{3,15}$/.test(d) ? d : ''; };

  async function rows(have, table, sql) {
    if (!have.has(table) || !IDENT.test(table)) return [];
    try { return await store.query(sql.replace('$T', '`' + table + '`')); } catch (e) { core.log.warn && core.log.warn(`[orion] reprise ${table} : ${e.message}`); return []; }
  }
  async function columns(table) {
    try { return new Set((await store.query(`SHOW COLUMNS FROM \`${table}\``)).map((c) => c.Field)); } catch { return new Set(); }
  }
  const byLegacy = async (tbl, legacyId) => store.findOne(tbl, { legacy_id: Number(legacyId) }, { withDeleted: true });

  function sectorOf(text) {
    const f = fold(text);
    if (!f) return null;
    const list = registryCfg(core).sectors;
    const hit = list.find((x) => fold(x.id) === f || fold(x.label) === f)
      || list.find((x) => f.includes(fold(x.id)) || fold(x.label).split(/[^a-z]+/).filter((w) => w.length > 3).some((w) => f.includes(w)));
    return hit ? hit.id : null;
  }

  async function run(tables) {
    const have = new Set(tables || []);
    const stats = {};
    // Fiches existantes d'abord (une par métier).
    try { await reg.syncRegistry(); } catch (e) { core.log.warn && core.log.warn(`[orion] reprise : registre non synchronisé (${e.message})`); }

    // ---- Registre M.C.C.A ------------------------------------------------------------------------
    const cfg = registryCfg(core);
    const jobs = await core.jobs();
    stats.companies = 0;
    for (const r of await rows(have, 'jdev_irs_companies', 'SELECT * FROM $T')) {
      if (!r.job || !/^[A-Za-z0-9_.-]{1,60}$/.test(r.job)) continue;
      if (!jobs.has(r.job) && !isRegistryJob(core, r.job)) continue;
      const { company: c } = await reg.ensureCompany(r.job, (jobs.get(r.job) || {}).label || r.job);
      const meta = { ...(c.meta || {}) };
      if (meta.legacy) continue; // déjà reprise
      const patch = {};
      const auto = !!meta.auto;
      if (r.statut && cfg.statuts.includes(r.statut) && (auto || !c.statut)) patch.statut = r.statut;
      const sector = sectorOf(r.secteur);
      if (sector && (auto || !c.sector || c.sector === cfg.defaultSector)) patch.sector = sector;
      if (r.adresse && !c.address) patch.address = s(r.adresse, 200);
      if (r.avocat && !c.lawyer) patch.lawyer = s(r.avocat, 150);
      meta.legacy = { at: core.now(), secteur: r.secteur || null, contact: r.contact || null, updated_name: r.updated_name || null, updated_at: sec(r.updated_at) };
      // Notes internes de l'ancien registre : conservées en interne, jamais publiées.
      if (r.notes) meta.legacy_notes = s(r.notes, 4000);
      meta.auto = false;
      await store.update('orion_companies', c.id, { ...patch, meta });
      stats.companies++;
    }

    // ---- Téléphones -----------------------------------------------------------------------------
    stats.phones = 0;
    for (const r of await rows(have, 'jdev_irs_business_phones', 'SELECT * FROM $T')) {
      const c = await reg.getCompany(r.job);
      if (!c) continue;
      const patch = {};
      if (!c.phone && digits(r.phone)) patch.phone = digits(r.phone);
      if (!c.boss_phone && digits(r.boss_phone) && digits(r.boss_phone) !== (patch.phone || c.phone)) patch.boss_phone = digits(r.boss_phone);
      if (Object.keys(patch).length) { await store.update('orion_companies', c.id, patch); stats.phones++; }
    }

    // ---- Annonces -------------------------------------------------------------------------------
    stats.announcements = 0;
    for (const r of await rows(have, 'jdev_irs_announcements', 'SELECT * FROM $T ORDER BY id')) {
      if (await byLegacy('orion_announcements', r.id)) continue;
      await store.insert('orion_announcements', {
        message: s(r.message, 1200), target: 'Toutes les entreprises (jdev_irs)', jobs: null, companies: Number(r.recipients) || 0, numbers: Number(r.recipients) || 0,
        sent: Number(r.recipients) || 0, status: 'done', sent_by: s(r.sent_by, 100), sent_name: s(r.sent_name, 150), legacy_id: Number(r.id),
        created_at: sec(r.sent_at) || core.now(),
      });
      stats.announcements++;
    }

    // ---- Mandats --------------------------------------------------------------------------------
    const warrantMap = new Map();
    stats.warrants = 0;
    for (const r of await rows(have, 'jdev_irs_warrants', 'SELECT *, UNIX_TIMESTAMP(expires_at) AS expires_ts, UNIX_TIMESTAMP(created_at) AS created_ts FROM $T ORDER BY id')) {
      let w = await byLegacy('orion_warrants', r.id);
      if (!w) {
        const created = sec(r.created_ts) || core.now();
        const expires = sec(r.expires_ts) || created;
        w = await store.insert('orion_warrants', {
          number: `MAN-J${String(r.id).padStart(4, '0')}`, target_type: r.target_type === 'business' ? 'business' : 'person', target_id: s(r.target_id, 100), target_label: s(r.target_label, 150),
          can_transactions: !!Number(r.can_transactions), can_freeze: !!Number(r.can_freeze), reason: s(r.reason, 1000), reference: s(r.reference, 60),
          judge_identifier: s(r.judge_identifier, 100), judge_name: s(r.judge_name, 150), expires_at: expires, revoked: !!Number(r.revoked),
          investigation_id: null, hours: Math.max(0, Math.round((expires - created) / 3600000)), expired_notified: expires <= core.now(), legacy_id: Number(r.id), created_at: created,
        });
        stats.warrants++;
      }
      warrantMap.set(Number(r.id), w.id);
    }
    const mapWarrant = async (legacyId) => {
      if (legacyId === null || legacyId === undefined) return null;
      if (warrantMap.has(Number(legacyId))) return warrantMap.get(Number(legacyId));
      const w = await byLegacy('orion_warrants', legacyId);
      return w ? w.id : null;
    };

    // ---- Demandes de mandat -------------------------------------------------------------------------
    stats.requests = 0;
    for (const table of ['jdev_irs_warrant_requests', 'jdev_irs_requests']) {
      const cols = have.has(table) ? await columns(table) : new Set();
      if (!cols.has('target_id')) continue;
      for (const r of await rows(have, table, 'SELECT * FROM $T ORDER BY id')) {
        if (await byLegacy('orion_warrant_requests', r.id)) continue;
        const status = ['pending', 'accepted', 'refused'].includes(r.status) ? r.status : 'refused';
        const wid = await mapWarrant(r.warrant_id);
        const req = await store.insert('orion_warrant_requests', {
          number: `DMA-J${String(r.id).padStart(4, '0')}`, target_type: r.target_type === 'business' ? 'business' : 'person', target_id: s(r.target_id, 100), target_label: s(r.target_label, 150),
          want_transactions: !!Number(r.want_transactions), want_freeze: !!Number(r.want_freeze), hours: Number(r.hours) || 0, reason: s(r.reason, 4000),
          reference: s(r.reference, 60), agent_identifier: s(r.agent_id ?? r.agent_identifier, 100), agent_name: s(r.agent_name, 150), status,
          judge_identifier: r.judge_id ?? r.judge_identifier ?? null, judge_name: r.judge_name ?? null, decided_at: sec(r.decided_at), decision: r.decision ? s(r.decision, 1000) : null,
          warrant_id: wid, legacy_id: Number(r.id), created_at: sec(r.created) || core.now(),
        });
        if (wid) {
          const w = await store.get('orion_warrants', wid);
          if (w && !w.request_id) await store.update('orion_warrants', wid, { request_id: req.id });
        }
        stats.requests++;
      }
    }

    // ---- Séquestres et fonds ----------------------------------------------------------------------
    stats.seizures = 0;
    const funds = await rows(have, 'jdev_irs_seized_funds', 'SELECT *, UNIX_TIMESTAMP(created_at) AS created_ts FROM $T ORDER BY id');
    for (const r of await rows(have, 'jdev_irs_seizures', 'SELECT *, UNIX_TIMESTAMP(created_at) AS created_ts, UNIX_TIMESTAMP(released_at) AS released_ts FROM $T ORDER BY id')) {
      let sz = await byLegacy('orion_seizures', r.id);
      const mine = funds.filter((f) => Number(f.seizure_id) === Number(r.id));
      const total = mine.reduce((a, f) => a + (Number(f.amount) || 0), 0);
      if (!sz) {
        const active = !!Number(r.active);
        sz = await store.insert('orion_seizures', {
          target_type: r.target_type === 'business' ? 'business' : 'person', target_id: s(r.target_id, 100), target_label: s(r.target_label, 150),
          warrant_id: (await mapWarrant(r.warrant_id)) || '', active, total, status: active ? 'active' : 'released',
          agent_identifier: s(r.agent_identifier, 100), agent_name: s(r.agent_name, 150), last_sweep_at: core.now(),
          released_by: r.released_by ? s(r.released_by, 150) : null, released_at: sec(r.released_ts), returned: active ? null : total,
          legacy_id: Number(r.id), created_at: sec(r.created_ts) || core.now(),
        });
        stats.seizures++;
      }
      for (const f of mine) {
        if (await byLegacy('orion_seized_funds', f.id)) continue;
        await store.insert('orion_seized_funds', {
          seizure_id: sz.id, source: s(f.source, 20), ref: s(f.ref, 100), label: s(f.label, 150), amount: Number(f.amount) || 0, legacy_id: Number(f.id), created_at: sec(f.created_ts) || core.now(),
        });
      }
    }

    // ---- Journal -> orion_audit_log (curseur : rejouable sans doublon) ----------------------------------
    stats.logs = 0;
    if (have.has('jdev_irs_logs')) {
      let last = Number(await store.kvGet('jdev.justice.logs')) || 0;
      for (;;) {
        const batch = await store.query('SELECT *, UNIX_TIMESTAMP(created_at) AS created_ts FROM `jdev_irs_logs` WHERE id > ? ORDER BY id LIMIT 500', [last]).catch(() => []);
        if (!batch.length) break;
        for (const r of batch) {
          const wid = await mapWarrant(r.warrant_id);
          await store.insert('orion_audit_log', {
            actor_identifier: s(r.agent_identifier, 100), actor_name: s(r.agent_name, 150), actor_grade: s(r.agent_grade, 80), device: 'jdev',
            action: s(r.action, 60), target: s(r.target, 200), details: s(r.details, 1000), ref_type: wid ? 'warrant' : null, ref_id: wid,
            created_at: sec(r.created_ts) || core.now(),
          });
          last = Number(r.id);
          stats.logs++;
        }
        await store.kvSet('jdev.justice.logs', last);
      }
    }
    core.log.info && core.log.info(`[orion] reprise jdev_irs (justice) : ${JSON.stringify(stats)}`);
    return stats;
  }

  core.on('migrate.jdev', async ({ tables } = {}) => { await run(tables); });
  return { run };
}
