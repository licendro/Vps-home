// Graphe relationnel (dirigeant / employés / associations / sociétés / tiers) : disposition force-dirigée simple,
// calculée une fois (pas d'animation), rendu SVG. Les couleurs viennent du thème (variables CSS).
import { html, useMemo, useState, fmtMoney } from '../../ui/kit.js';

export const NODE_TYPES = {
  target: ['Cible', 'var(--gold)'],
  boss: ['Dirigeant', 'var(--c2)'],
  employee: ['Employé', 'var(--c1)'],
  person: ['Particulier', 'var(--c3)'],
  company: ['Société', 'var(--c4)'],
  association: ['Association', 'var(--c5)'],
  external: ['Tiers', 'var(--slate-400)'],
};

/** Disposition : répulsion entre nœuds, ressorts sur les arêtes, gravité vers le centre ; la cible est fixée au centre. */
function layout(nodes, edges, W, H) {
  const pos = new Map();
  const n = nodes.length;
  nodes.forEach((nd, i) => {
    const a = (i / Math.max(1, n)) * Math.PI * 2;
    const r = nd.type === 'target' ? 0 : Math.min(W, H) * 0.35;
    pos.set(nd.id, { x: W / 2 + r * Math.cos(a), y: H / 2 + r * Math.sin(a), vx: 0, vy: 0, fixed: nd.type === 'target' });
  });
  const k = Math.sqrt((W * H) / Math.max(1, n)) * 0.6;
  for (let it = 0; it < 220; it++) {
    const temp = 18 * (1 - it / 220) + 0.5;
    for (const a of nodes) {
      const pa = pos.get(a.id); pa.vx = 0; pa.vy = 0;
      for (const b of nodes) {
        if (a === b) continue;
        const pb = pos.get(b.id);
        let dx = pa.x - pb.x, dy = pa.y - pb.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        const f = (k * k) / d;
        pa.vx += (dx / d) * f; pa.vy += (dy / d) * f;
      }
    }
    for (const e of edges) {
      const pa = pos.get(e.from), pb = pos.get(e.to);
      if (!pa || !pb) continue;
      const dx = pa.x - pb.x, dy = pa.y - pb.y;
      const d = Math.max(1, Math.hypot(dx, dy));
      const f = (d * d) / k;
      pa.vx -= (dx / d) * f; pa.vy -= (dy / d) * f;
      pb.vx += (dx / d) * f; pb.vy += (dy / d) * f;
    }
    for (const nd of nodes) {
      const p = pos.get(nd.id);
      if (p.fixed) continue;
      p.vx += (W / 2 - p.x) * 0.02; p.vy += (H / 2 - p.y) * 0.02;
      const v = Math.hypot(p.vx, p.vy) || 1;
      p.x += (p.vx / v) * Math.min(v, temp); p.y += (p.vy / v) * Math.min(v, temp);
      p.x = Math.max(40, Math.min(W - 40, p.x)); p.y = Math.max(24, Math.min(H - 24, p.y));
    }
  }
  return pos;
}

export function RelationGraph({ graph, height = 460 }) {
  const W = 900, H = height;
  const [hover, setHover] = useState(null);
  const nodes = graph ? graph.nodes : [];
  const edges = graph ? graph.edges : [];
  const pos = useMemo(() => layout(nodes, edges, W, H), [graph]);
  if (!nodes.length) return html`<div class="empty">Aucune relation à afficher.</div>`;
  const maxAmount = Math.max(1, ...edges.map((e) => e.amount || 0));
  const width = (e) => (e.kind === 'role' ? 1 : 1.5 + 5 * Math.sqrt((e.amount || 0) / maxAmount));
  const linked = (id) => hover && (hover === id || edges.some((e) => (e.from === hover && e.to === id) || (e.to === hover && e.from === id)));
  const used = [...new Set(nodes.map((n) => n.type))];
  return html`<div>
    <svg viewBox=${`0 0 ${W} ${H}`} width="100%" style="display:block;background:var(--bg-2);border-radius:var(--radius)">
      <defs><marker id="orion-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="var(--slate-400)" /></marker></defs>
      ${edges.map((e) => {
        const a = pos.get(e.from), b = pos.get(e.to);
        if (!a || !b) return null;
        const dim = hover && !(e.from === hover || e.to === hover);
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.max(1, Math.hypot(dx, dy));
        const x2 = b.x - (dx / d) * 16, y2 = b.y - (dy / d) * 16;
        return html`<g opacity=${dim ? 0.15 : 0.9}>
          <line x1=${a.x} y1=${a.y} x2=${x2} y2=${y2} stroke=${e.kind === 'donation' ? 'var(--c5)' : e.kind === 'role' ? 'var(--line-strong)' : 'var(--slate-400)'}
            stroke-width=${width(e)} stroke-dasharray=${e.kind === 'role' ? '4 4' : ''} marker-end=${e.kind === 'role' ? '' : 'url(#orion-arrow)'}>
            <title>${e.kind === 'role' ? e.label : `${fmtMoney(e.amount)}${e.count ? ` · ${e.count} mouvement(s)` : ''}${e.label ? ` · ${e.label}` : ''}`}</title></line>
          ${e.kind !== 'role' && (!hover || !dim) && e.amount ? html`<text x=${(a.x + b.x) / 2} y=${(a.y + b.y) / 2 - 4} text-anchor="middle" font-size="10.5" fill="var(--muted)">${fmtMoney(e.amount)}</text>` : null}
        </g>`;
      })}
      ${nodes.map((nd) => {
        const p = pos.get(nd.id);
        const [, color] = NODE_TYPES[nd.type] || NODE_TYPES.external;
        const r = nd.type === 'target' ? 14 : 9;
        const dim = hover && !linked(nd.id);
        return html`<g opacity=${dim ? 0.25 : 1} onMouseEnter=${() => setHover(nd.id)} onMouseLeave=${() => setHover(null)} style="cursor:default">
          <circle cx=${p.x} cy=${p.y} r=${r + 6} fill="transparent" />
          <circle cx=${p.x} cy=${p.y} r=${r} fill=${color} stroke="var(--bg-2)" stroke-width="2" />
          <text x=${p.x} y=${p.y + r + 13} text-anchor="middle" font-size="11" fill="var(--text)">${String(nd.label).slice(0, 26)}</text>
          <title>${(NODE_TYPES[nd.type] || NODE_TYPES.external)[0]} — ${nd.label}${nd.volume ? ` · volume ${fmtMoney(nd.volume)}` : ''}</title>
        </g>`;
      })}
    </svg>
    <div class="row wrap" style="gap:14px;font-size:12px;margin-top:6px">
      ${used.map((t) => html`<span class="row" style="gap:6px"><i style=${`width:10px;height:10px;border-radius:50%;display:inline-block;background:${(NODE_TYPES[t] || NODE_TYPES.external)[1]}`}></i>${(NODE_TYPES[t] || NODE_TYPES.external)[0]}</span>`)}
      <span class="faint">Flèche = sens des fonds · épaisseur = montant · pointillés = lien de structure</span>
    </div>
  </div>`;
}
