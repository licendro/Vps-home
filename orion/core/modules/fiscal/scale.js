// Barème fiscal : proposition par le M.C.C.A (mcca.taxAdmin) -> validation ou refus par le Gouverneur.
// Les réglages validés sont stockés dans orion_tax_settings('scale') et s'appliquent aux déclarations suivantes.
import { str, id as vid, int, arr, bool, obj } from '../../lib/validate.js';
import { DAYS } from './assess.js';
import { fail } from '../../lib/util.js';
import { T, n } from './helpers.js';

const PC_WEB = ['pc', 'web'];
const SCALE_KEYS = ['day', 'mode', 'rate', 'brackets', 'lateFee', 'missingFine'];
const num = (v, { min, max, label, dec = 2 }) => {
  const x = typeof v === 'string' ? Number(v.replace(',', '.').replace(/\s/g, '')) : Number(v);
  if (v === '' || v === null || v === undefined || !Number.isFinite(x) || x < min || x > max) fail(`${label} invalide (${min} à ${max}).`);
  return Math.round(x * 10 ** dec) / 10 ** dec;
};

/** Résumé lisible d'un barème (journal, notifications). */
export function scaleText(s) {
  const br = (s.brackets || []).map((b) => `${b.upto === null || b.upto === undefined ? '+' : b.upto}:${b.rate}%`).join(' ');
  return `déclaration le ${DAYS[s.day] || '?'}, ${s.mode === 'progressive' ? `barème progressif (${br})` : `taux unique ${Math.round(n(s.rate) * 10000) / 100} %`}`
    + (s.lateFee ? `, majorations ${s.lateFee.firstRate} % puis +${s.lateFee.dailyRate} %/jour (plafond ${s.lateFee.maxRate} %)` : '')
    + (s.missingFine ? `, amende de non-déclaration ${s.missingFine.enabled === false ? 'désactivée' : `${s.missingFine.perDay} $/jour, procédure après ${s.missingFine.procedureAfter} j`}` : '');
}

export default function registerScale(core, F) {
  const { store } = core;

  /** Valide une proposition (port de requestTaxSettings). */
  function readScale(p, current) {
    const day = int(p.day, { min: 1, max: 7, label: 'Jour de déclaration' });
    const mode = p.mode === 'progressive' ? 'progressive' : 'flat';
    const raw = arr(p.brackets, 10, 'Tranches');
    if (!raw.length) core.fail('Entre 1 et 10 tranches.');
    const brackets = [];
    let prev = 0;
    raw.forEach((b, i) => {
      const last = i === raw.length - 1;
      const rate = num(b && b.rate, { min: 0, max: 100, label: `Taux (tranche ${i + 1})` });
      let upto = null;
      if (!last) {
        upto = int(b && b.upto, { min: 1, max: F.maxAmount(), label: `Plafond (tranche ${i + 1})` });
        if (upto <= prev) core.fail(`Plafond invalide (tranche ${i + 1}) : il doit dépasser la tranche précédente.`);
        prev = upto;
      }
      brackets.push({ upto, rate });
    });
    let rate = current.rate;
    if (mode === 'flat' || (p.rate !== undefined && p.rate !== '' && p.rate !== null)) rate = num(p.rate, { min: 0, max: 100, label: 'Taux unique' }) / 100;
    rate = Math.round(rate * 1e6) / 1e6;
    let lateFee = current.lateFee;
    if (p.lateFee) {
      const l = obj(p.lateFee, 'Majorations');
      const first = num(l.firstRate ?? l.first, { min: 0, max: 100, label: 'Majoration initiale' });
      const daily = num(l.dailyRate ?? l.daily, { min: 0, max: 100, label: 'Majoration quotidienne' });
      const max = num(l.maxRate ?? l.max, { min: 0, max: 1000, label: 'Plafond de majoration' });
      if (max < first) core.fail('Plafond de majoration invalide : il doit être au moins égal à la majoration initiale.');
      lateFee = { firstRate: first, dailyRate: daily, maxRate: max };
    }
    let missingFine = current.missingFine;
    if (p.missingFine) {
      const m = obj(p.missingFine, 'Amende de non-déclaration');
      missingFine = {
        enabled: m.enabled === undefined ? true : bool(m.enabled),
        perDay: int(m.perDay, { min: 0, max: F.maxAmount(), label: 'Amende par jour' }),
        maxDays: m.maxDays === '' || m.maxDays === null || m.maxDays === undefined ? null : int(m.maxDays, { min: 1, max: 365, label: 'Plafond en jours' }),
        procedureAfter: int(m.procedureAfter, { min: 1, max: 365, label: 'Délai de procédure' }),
      };
    }
    return { day, mode, rate, brackets, lateFee, missingFine };
  }

  const pick = (s) => Object.fromEntries(SCALE_KEYS.map((k) => [k, s[k] ?? null]));

  core.rpc('tax.scale.list', { need: ['governor', 'mcca.taxAdmin', 'mcca.tax'] }, async (ctx) => {
    if (ctx.device === 'tablet' && !ctx.role.governor) core.fail('Disponible uniquement sur un poste Orion OS.', 'device');
    const current = await F.settings();
    const requests = await store.find(T.requests, {}, { order: 'created_at DESC', limit: 100 });
    requests.sort((a, b) => (a.status === 'pending' ? 0 : 1) - (b.status === 'pending' ? 0 : 1));
    return {
      current: pick(current), donationCap: current.donationCap, requests,
      pending: requests.filter((r) => r.status === 'pending').length,
      can: { propose: core.has(ctx.role, 'mcca.taxAdmin'), decide: !!ctx.role.governor },
    };
  });

  core.rpc('tax.scale.propose', { need: 'mcca.taxAdmin', devices: PC_WEB }, async (ctx, p) => {
    const reason = str(p.reason, 1000, { label: 'Motif', multiline: true });
    if (reason.length < 10) core.fail('Motif de la proposition obligatoire (10 caractères minimum).');
    const current = await F.settings();
    const s = readScale(p, current);
    if (await store.findOne(T.requests, { status: 'pending' })) core.fail('Une proposition est déjà en attente de validation du Gouverneur : annulez-la ou attendez la décision.');
    const row = await store.insert(T.requests, {
      number: await store.nextNumber('BAR'), day: s.day, mode: s.mode, rate: s.rate, brackets: s.brackets, late_fee: s.lateFee, missing_fine: s.missingFine,
      previous: pick(current), reason, requested_by: ctx.identifier, requested_name: ctx.role.name, status: 'pending',
    });
    await core.audit(ctx, 'tax_settings_request', { target: row.number, refType: 'tax_setting_request', refId: row.id, details: `${scaleText(s)}. Motif : ${reason}` });
    await F.notifyMany(await F.governors(), 'Barème fiscal à valider', `${row.number} proposé par ${ctx.role.name} : ${scaleText(s)}`, { link: 'app:gov.taxsettings', sms: true });
    return row;
  });

  core.rpc('tax.scale.cancel', { need: 'mcca.taxAdmin', devices: PC_WEB }, async (ctx, p) => {
    const r = await store.get(T.requests, vid(p.id, 'Proposition'));
    if (!r) core.fail('Proposition introuvable.');
    const done = await store.update(T.requests, r.id, { status: 'cancelled', decided_by: ctx.identifier, decided_name: ctx.role.name, decided_at: core.now(), decision: 'Proposition retirée' }, { status: 'pending' });
    if (!done) core.fail('Proposition déjà traitée.');
    await core.audit(ctx, 'tax_settings_cancel', { target: r.number, refType: 'tax_setting_request', refId: r.id });
    return done;
  });

  core.rpc('tax.scale.decide', { need: 'governor' }, async (ctx, p) => {
    const r = await store.get(T.requests, vid(p.id, 'Proposition'));
    if (!r) core.fail('Proposition introuvable.');
    if (r.status !== 'pending') core.fail('Proposition déjà traitée.');
    const accept = bool(p.accept);
    const decision = str(p.decision, 1000, { multiline: true });
    if (!accept && decision.length < 5) core.fail('Motif du refus obligatoire.');
    const done = await store.update(T.requests, r.id, {
      status: accept ? 'accepted' : 'refused', decided_by: ctx.identifier, decided_name: ctx.role.name, decided_at: core.now(), decision: decision || null,
    }, { status: 'pending' });
    if (!done) core.fail('Proposition déjà traitée.');
    const s = { day: r.day, mode: r.mode, rate: r.rate, brackets: r.brackets, lateFee: r.late_fee, missingFine: r.missing_fine };
    if (accept) await F.saveSetting('scale', s);
    await core.audit(ctx, accept ? 'tax_settings_accept' : 'tax_settings_refuse', { target: r.number, refType: 'tax_setting_request', refId: r.id,
      details: accept ? `Barème en vigueur : ${scaleText(s)}${decision ? `. ${decision}` : ''}` : `Refus : ${decision}` });
    await core.notify(r.requested_by, accept ? 'Barème fiscal validé' : 'Barème fiscal refusé',
      `${r.number} ${accept ? 'validé' : 'refusé'} par ${ctx.role.name}${decision ? ` : ${decision}` : ''}.`, { link: 'app:mcca.taxation?tab=scale' });
    return done;
  });
}
