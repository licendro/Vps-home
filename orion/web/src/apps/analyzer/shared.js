// Éléments partagés des apps du domaine « analyzer ».
import { html, Badge, toast, fmtPct, fmtNum, Select } from '../../ui/kit.js';

export const LEVELS = { critical: ['Critique', 'bad'], high: ['Élevé', 'warn'], medium: ['Moyen', 'gold'], low: ['Faible', 'info'] };
export const ANOMALY_STATUS = { new: ['Nouvelle', 'info'], reviewed: ['Examinée', 'gold'], dismissed: ['Écartée', ''], transmitted: ['Transmise', 'bad'] };
export const RULES = {
  jump: 'Saut brutal', internal: 'Incohérence interne', sector: 'Marge hors secteur', charges: 'Charges gonflées',
  payroll: 'CA sans masse salariale', donation: 'Dons répétés / sous seuil', round: 'Chiffres ronds', status: 'Statut juridique',
};
export const GRADE_TONE = { A: 'ok', B: 'info', C: 'warn', D: 'bad' };
export const WINDOW_OPTIONS = [{ value: '4', label: '4 semaines' }, { value: '12', label: '12 semaines' }, { value: '26', label: '26 semaines' }];

export const LevelBadge = ({ level }) => { const l = LEVELS[level] || [level, '']; return html`<${Badge} tone=${l[1]}>${l[0]}</${Badge}>`; };
export const StatusBadge2 = ({ status }) => { const s = ANOMALY_STATUS[status] || [status, '']; return html`<${Badge} tone=${s[1]}>${s[0]}</${Badge}>`; };

/** Score de risque : badge chiffré, ton selon le niveau. */
export function ScoreBadge({ score }) {
  if (score === null || score === undefined) return html`<span class="faint">—</span>`;
  const tone = score >= 75 ? 'bad' : score >= 50 ? 'warn' : score >= 25 ? 'gold' : 'ok';
  return html`<${Badge} tone=${tone}><span class="num">${score}</span></${Badge}>`;
}
export const GradeBadge = ({ grade, label }) => html`<${Badge} tone=${GRADE_TONE[grade] || ''}>${grade}${label ? ` · ${label}` : ''}</${Badge}>`;

/** Semaine AAAA-MM-JJ -> « 12/10 » */
export const wk = (w) => (w ? `${w.slice(8, 10)}/${w.slice(5, 7)}` : '—');
export const pctOrDash = (r) => fmtPct(r, 1);
export const deltaTone = (r, invert = false) => (r === null || r === undefined ? '' : (r > 0) !== invert ? 'ok' : 'bad');
export const fmtDelta = (r) => (r === null || r === undefined ? '—' : `${r > 0 ? '+' : ''}${fmtNum(r * 100, 1)} %`);

/** Téléchargement d'un CSV (site / navigateur) ; en jeu, copie dans le presse-papiers à défaut. */
export async function downloadCsv({ filename, csv }) {
  try {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    if (typeof window.invokeNative === 'function' && navigator.clipboard) { await navigator.clipboard.writeText(csv); toast('CSV copié dans le presse-papiers.', 'ok'); }
  } catch {
    try { await navigator.clipboard.writeText(csv); toast('CSV copié dans le presse-papiers.', 'ok'); } catch { toast("Export impossible sur cet appareil.", 'bad'); }
  }
}

export const WindowSelect = ({ value, onChange }) => html`<${Select} value=${String(value)} options=${WINDOW_OPTIONS} onChange=${(e) => onChange(Number(e.currentTarget.value))} style="width:auto" />`;
