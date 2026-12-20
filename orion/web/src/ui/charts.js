// Graphiques SVG légers (aucune dépendance). Couleurs : variables --c1..--c6 de theme.css.
import { h } from 'preact';
import { useState } from 'preact/hooks';
import htm from 'htm';
const html = htm.bind(h);

const COLORS = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)', 'var(--c6)'];
const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });
const compact = (v) => {
  const a = Math.abs(v);
  if (a >= 1e6) return nf.format(v / 1e6) + ' M';
  if (a >= 1e3) return nf.format(v / 1e3) + ' k';
  return nf.format(v);
};
function niceTicks(min, max, n = 4) {
  if (min === max) { max = min + 1; }
  const span = max - min, step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n) || 10 * mag;
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
  const out = []; for (let v = lo; v <= hi + step / 2; v += step) out.push(+v.toFixed(10));
  return out;
}

/** Courbe miniature. values : nombres. */
export function Sparkline({ values = [], width = 110, height = 28, color = 'var(--c1)' }) {
  const v = values.filter(Number.isFinite);
  if (v.length < 2) return html`<span class="faint">—</span>`;
  const min = Math.min(...v), max = Math.max(...v), r = max - min || 1;
  const pts = v.map((x, i) => `${(i / (v.length - 1)) * (width - 2) + 1},${height - 2 - ((x - min) / r) * (height - 4)}`).join(' ');
  return html`<svg width=${width} height=${height} viewBox=${`0 0 ${width} ${height}`}><polyline points=${pts} fill="none" stroke=${color} stroke-width="1.6" stroke-linejoin="round" /></svg>`;
}

/**
 * Courbes.
 *   labels : libellés de l'axe X (ex. semaines) ; series : [{ label, values, color? , dashed? }]
 *   format : (v) => texte des valeurs (infobulle) ; height en px.
 */
export function LineChart({ labels = [], series = [], height = 220, format = compact, zero = true }) {
  const [hover, setHover] = useState(null);
  const W = 640, H = height, L = 52, R = 12, T = 12, B = 26;
  const all = series.flatMap((s) => s.values).filter(Number.isFinite);
  if (!all.length || labels.length < 1) return html`<div class="empty">Pas encore de données.</div>`;
  const ticks = niceTicks(zero ? Math.min(0, ...all) : Math.min(...all), Math.max(...all));
  const y0 = ticks[0], y1 = ticks[ticks.length - 1];
  const x = (i) => L + (labels.length === 1 ? (W - L - R) / 2 : (i / (labels.length - 1)) * (W - L - R));
  const y = (v) => T + (1 - (v - y0) / (y1 - y0 || 1)) * (H - T - B);
  const every = Math.ceil(labels.length / 8);
  return html`<div style="position:relative">
    <svg viewBox=${`0 0 ${W} ${H}`} width="100%" style="display:block" onMouseLeave=${() => setHover(null)}>
      ${ticks.map((t) => html`<g><line x1=${L} x2=${W - R} y1=${y(t)} y2=${y(t)} stroke="var(--line)" /><text x=${L - 6} y=${y(t) + 4} text-anchor="end" font-size="10.5" fill="var(--faint)">${compact(t)}</text></g>`)}
      ${labels.map((lb, i) => (i % every === 0 ? html`<text x=${x(i)} y=${H - 7} text-anchor="middle" font-size="10.5" fill="var(--faint)">${lb}</text>` : null))}
      ${series.map((s, si) => {
        const pts = s.values.map((v, i) => (Number.isFinite(v) ? `${x(i)},${y(v)}` : null)).filter(Boolean).join(' ');
        return html`<polyline points=${pts} fill="none" stroke=${s.color || COLORS[si % 6]} stroke-width="2" stroke-dasharray=${s.dashed ? '5 4' : ''} stroke-linejoin="round" />`;
      })}
      ${hover !== null ? html`<line x1=${x(hover)} x2=${x(hover)} y1=${T} y2=${H - B} stroke="var(--line-strong)" />` : null}
      ${hover !== null ? series.map((s, si) => (Number.isFinite(s.values[hover]) ? html`<circle cx=${x(hover)} cy=${y(s.values[hover])} r="3.5" fill=${s.color || COLORS[si % 6]} />` : null)) : null}
      ${labels.map((_, i) => html`<rect x=${x(i) - (W - L - R) / Math.max(1, labels.length - 1) / 2} y=${T} width=${(W - L - R) / Math.max(1, labels.length - 1)} height=${H - T - B} fill="transparent" onMouseEnter=${() => setHover(i)} />`)}
    </svg>
    ${series.length > 1 ? html`<div class="row wrap" style="gap:14px;font-size:12px;margin-top:4px">${series.map((s, si) => html`<span class="row" style="gap:6px"><i style=${`width:12px;height:3px;background:${s.color || COLORS[si % 6]};display:inline-block`}></i>${s.label}</span>`)}</div>` : null}
    ${hover !== null ? html`<div class="card" style=${`position:absolute;top:0;right:0;padding:6px 10px;font-size:12px;pointer-events:none`}>
      <div class="faint">${labels[hover]}</div>${series.map((s) => html`<div>${s.label} : <b class="num">${Number.isFinite(s.values[hover]) ? format(s.values[hover]) : '—'}</b></div>`)}</div>` : null}
  </div>`;
}

/** Barres horizontales. items : [{ label, value, color? , note? }] */
export function BarChart({ items = [], format = compact, max }) {
  if (!items.length) return html`<div class="empty">Pas encore de données.</div>`;
  const m = max || Math.max(...items.map((i) => Math.abs(i.value) || 0)) || 1;
  return html`<div class="col" style="gap:7px">${items.map((it, i) => html`<div>
    <div class="row between" style="font-size:12.5px"><span class="ellipsis">${it.label}</span><span class="num">${format(it.value)}${it.note ? html` <span class="faint">${it.note}</span>` : null}</span></div>
    <div style="height:7px;background:var(--bg-2);border-radius:4px;overflow:hidden"><div style=${`height:100%;width:${Math.max(1, (Math.abs(it.value) / m) * 100)}%;background:${it.color || (it.value < 0 ? 'var(--bad)' : COLORS[i % 6])}`}></div></div>
  </div>`)}</div>`;
}

/** Anneau de répartition. items : [{ label, value }] */
export function Donut({ items = [], size = 150, format = compact }) {
  const total = items.reduce((a, i) => a + Math.max(0, i.value || 0), 0);
  if (!total) return html`<div class="empty">Pas encore de données.</div>`;
  let acc = 0; const r = 15.915;
  return html`<div class="row" style="gap:16px;align-items:center">
    <svg viewBox="0 0 42 42" width=${size} height=${size}>${items.map((it, i) => {
      const p = (Math.max(0, it.value) / total) * 100; const off = 25 - acc; acc += p;
      return html`<circle cx="21" cy="21" r=${r} fill="none" stroke=${COLORS[i % 6]} stroke-width="6" stroke-dasharray=${`${p} ${100 - p}`} stroke-dashoffset=${off}><title>${it.label} : ${format(it.value)}</title></circle>`;
    })}</svg>
    <div class="col" style="gap:4px;font-size:12.5px">${items.map((it, i) => html`<span class="row" style="gap:7px"><i style=${`width:10px;height:10px;border-radius:2px;background:${COLORS[i % 6]};display:inline-block`}></i>${it.label} <b class="num">${Math.round((it.value / total) * 100)} %</b></span>`)}</div>
  </div>`;
}

/** Jauge 0..100 (score de risque / conformité). invert = true : haut = mauvais. */
export function Gauge({ value = 0, label = '', invert = false, size = 120 }) {
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  const good = invert ? 100 - v : v;
  const color = good >= 75 ? 'var(--ok)' : good >= 50 ? 'var(--warn)' : 'var(--bad)';
  const a = (v / 100) * Math.PI, R = 40;
  const x = 50 - R * Math.cos(a), y = 50 - R * Math.sin(a);
  return html`<svg viewBox="0 0 100 60" width=${size} height=${size * 0.6}>
    <path d="M10 50 A40 40 0 0 1 90 50" fill="none" stroke="var(--bg-2)" stroke-width="9" stroke-linecap="round" />
    <path d=${`M10 50 A40 40 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}`} fill="none" stroke=${color} stroke-width="9" stroke-linecap="round" />
    <text x="50" y="47" text-anchor="middle" font-size="17" font-weight="700" fill="var(--text)">${Math.round(v)}</text>
    ${label ? html`<text x="50" y="58" text-anchor="middle" font-size="7.5" fill="var(--faint)">${label}</text>` : null}
  </svg>`;
}
