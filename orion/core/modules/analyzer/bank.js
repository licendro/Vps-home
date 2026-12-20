// Module B — détections sur les mouvements bancaires (fonctions PURES).
// Ne sont appelées QU'APRÈS le double verrou (appareil + autorisation d'un juge) : voir index.js.
// Mouvement : { at (ms), amount ($, + entrée / − sortie), label, kind, counterparty }
import { weekOf, fold } from '../../lib/util.js';

const abs = Math.abs;
const H = 3600000;
const slim = (t) => ({ at: t.at, amount: t.amount, label: t.label || '', kind: t.kind || '', counterparty: t.counterparty || '' });

/** Fractionnement : au moins `structuringCount` mouvements de même sens, juste sous le seuil, dans une fenêtre de N heures. */
export function detectStructuring(tx, cfg) {
  const thr = cfg.reportThreshold, lo = thr * (1 - cfg.band), win = cfg.structuringHours * H;
  const out = [];
  for (const dir of [1, -1]) {
    const c = tx.filter((t) => Math.sign(t.amount) === dir && abs(t.amount) >= lo && abs(t.amount) < thr).sort((a, b) => a.at - b.at);
    let i = 0;
    while (i < c.length) {
      let j = i;
      while (j < c.length && c[j].at - c[i].at <= win) j++;
      if (j - i >= cfg.structuringCount) {
        const items = c.slice(i, j);
        out.push({ direction: dir > 0 ? 'in' : 'out', from: items[0].at, to: items[items.length - 1].at, count: items.length,
          total: items.reduce((s, t) => s + abs(t.amount), 0), threshold: thr, items: items.map(slim) });
        i = j;
      } else i++;
    }
  }
  return out.sort((a, b) => a.from - b.from);
}

/** Allers-retours : sortie vers un tiers puis retour (>= ratio du montant) du même tiers sous N heures (et l'inverse). */
export function detectRoundTrips(tx, cfg) {
  const win = cfg.roundTripHours * H;
  const list = tx.filter((t) => t.counterparty && abs(t.amount) >= cfg.roundTripMin).sort((a, b) => a.at - b.at);
  const used = new Set();
  const out = [];
  for (let i = 0; i < list.length; i++) {
    const o = list[i];
    if (used.has(i)) continue;
    for (let j = i + 1; j < list.length; j++) {
      const r = list[j];
      if (r.at - o.at > win) break;
      if (used.has(j) || r.counterparty !== o.counterparty || Math.sign(r.amount) === Math.sign(o.amount)) continue;
      const back = abs(r.amount) / abs(o.amount);
      if (back >= cfg.roundTripRatio && back <= 2 - cfg.roundTripRatio) {
        used.add(i); used.add(j);
        out.push({ counterparty: o.counterparty, first: slim(o), back: slim(r), hours: Math.round(((r.at - o.at) / H) * 10) / 10,
          amount: abs(o.amount), returned: abs(r.amount), ratio: Math.round(back * 1000) / 1000, direction: o.amount < 0 ? 'out-in' : 'in-out' });
        break;
      }
    }
  }
  return out;
}

const isCash = (t, kinds) => { const k = fold(t.kind); const l = fold(t.label); return kinds.some((x) => k === fold(x) || k.includes(fold(x)) || l.includes(fold(x))); };

/** Espèces : dépôts + retraits d'une semaine comparés au CA déclaré de la semaine. declared : Map(week -> CA) */
export function detectCash(tx, declared, cfg) {
  const byWeek = new Map();
  for (const t of tx) {
    if (!isCash(t, cfg.cashKinds || [])) continue;
    const w = weekOf(t.at);
    const e = byWeek.get(w) || { week: w, deposits: 0, withdrawals: 0, count: 0 };
    if (t.amount > 0) e.deposits += t.amount; else e.withdrawals += -t.amount;
    e.count++;
    byWeek.set(w, e);
  }
  const out = [];
  for (const e of byWeek.values()) {
    const vol = e.deposits + e.withdrawals;
    const dec = declared.has(e.week) ? declared.get(e.week) : null;
    if (vol >= cfg.cashMin && (dec === null || vol > cfg.cashRatio * dec)) {
      out.push({ ...e, volume: vol, declared: dec, ratio: dec ? Math.round((vol / dec) * 1000) / 1000 : null });
    }
  }
  return out.sort((a, b) => a.week.localeCompare(b.week));
}

/** Opérations nocturnes répétées (heure serveur) d'un montant élevé, par semaine. */
export function detectNight(tx, cfg) {
  const inNight = (h) => (cfg.nightStart <= cfg.nightEnd ? h >= cfg.nightStart && h < cfg.nightEnd : h >= cfg.nightStart || h < cfg.nightEnd);
  const byWeek = new Map();
  for (const t of tx) {
    if (abs(t.amount) < cfg.nightMin || !inNight(new Date(t.at).getHours())) continue;
    const w = weekOf(t.at);
    const e = byWeek.get(w) || { week: w, count: 0, total: 0, items: [] };
    e.count++; e.total += abs(t.amount); e.items.push(slim(t));
    byWeek.set(w, e);
  }
  return [...byWeek.values()].filter((e) => e.count >= cfg.nightCount).sort((a, b) => a.week.localeCompare(b.week));
}

/** Écart réel (entrées bancaires) vs CA déclaré, par semaine. weeks = liste de lundis ; declared = Map(week -> CA) | null */
export function realVsDeclared(tx, weeks, declared) {
  const real = new Map(weeks.map((w) => [w, { in: 0, out: 0 }]));
  for (const t of tx) {
    const e = real.get(weekOf(t.at));
    if (!e) continue;
    if (t.amount > 0) e.in += t.amount; else e.out += -t.amount;
  }
  return weeks.map((w) => {
    const r = real.get(w);
    const dec = declared && declared.has(w) ? declared.get(w) : null;
    const delta = dec === null ? null : r.in - dec;
    return { week: w, real: r.in, outflow: r.out, declared: dec, delta, deltaPct: dec ? Math.round((delta / dec) * 1000) / 10 : null };
  });
}

/**
 * Graphe relationnel : nœuds (cible, dirigeants, employés, associations, sociétés, tiers) et arêtes (flux cumulés).
 * resolve(counterparty) -> { id, label, type } ; links = [{ from, to, label }] liens de structure (dirige / emploie).
 */
export function buildGraph({ target, tx, resolve, people = [], links = [] }) {
  const nodes = new Map();
  const node = (n) => { if (!nodes.has(n.id)) nodes.set(n.id, { id: n.id, label: n.label, type: n.type, volume: 0 }); return nodes.get(n.id); };
  const root = node({ id: target.id, label: target.label, type: 'target' });
  for (const p of people) node(p);
  const edges = new Map();
  for (const t of tx) {
    if (!t.counterparty) continue;
    const cp = node(resolve(t.counterparty));
    if (cp.id === root.id) continue;
    const [from, to] = t.amount < 0 ? [root.id, cp.id] : [cp.id, root.id];
    const k = `${from}>${to}`;
    const e = edges.get(k) || { from, to, amount: 0, count: 0, kind: 'flow' };
    e.amount += abs(t.amount); e.count++;
    edges.set(k, e);
    cp.volume += abs(t.amount); root.volume += abs(t.amount);
  }
  const list = [...edges.values()];
  for (const l of links) if (nodes.has(l.from) && nodes.has(l.to)) list.push({ from: l.from, to: l.to, amount: 0, count: 0, kind: 'role', label: l.label });
  return { nodes: [...nodes.values()], edges: list };
}
