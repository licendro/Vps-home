// Courrier de décision (HTML imprimable, contenu entièrement échappé).
import { esc } from '../../lib/validate.js';

const fmtDate = (t) => new Date(t).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
const nl2br = (s) => esc(s).replace(/\n/g, '<br>');

/**
 * @param {object} o { branding, serviceLabel, number, typeLabel, applicant, title, accepted, reason, agentName, agentGrade, at, extra: [[k, v]] }
 */
export function decisionLetter(o) {
  const b = o.branding || {};
  const rows = (o.extra || []).filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `<tr><th style="text-align:left;width:38%">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('');
  return `<div class="letterhead"><div><div class="t1">${esc(b.gov || 'GOUVERNEMENT DE SAN ANDREAS')}</div>
<div class="t2">${esc(o.serviceLabel || '')}</div></div></div>
<p style="text-align:right">${esc(b.city || 'Los Santos')}, le ${esc(fmtDate(o.at))}</p>
<p><b>Destinataire :</b> ${esc(o.applicant)}<br><b>Référence :</b> ${esc(o.number)}<br><b>Objet :</b> ${esc(o.typeLabel)} — ${esc(o.title)}</p>
<h2 style="text-align:center">DÉCISION ${o.accepted ? "D'ACCEPTATION" : 'DE REFUS'}</h2>
<p>Madame, Monsieur,</p>
<p>Après instruction de votre dossier n° <b>${esc(o.number)}</b>, l'administration a pris la décision suivante :
<b>${o.accepted ? 'votre demande est acceptée' : 'votre demande est refusée'}</b>.</p>
${rows ? `<table>${rows}</table>` : ''}
<h3>Motifs</h3>
<p>${nl2br(o.reason)}</p>
${o.accepted ? '' : "<p><small>Cette décision peut faire l'objet d'un nouveau dépôt accompagné d'éléments nouveaux, ou d'une contestation auprès du service.</small></p>"}
<p>Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.</p>
<p style="text-align:right"><b>${esc(o.agentName)}</b><br>${esc(o.agentGrade || '')}<br>${esc(o.serviceLabel || '')}</p>`;
}
