const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nl = (s) => esc(s).replace(/\n/g, '<br>');
const fmtDate = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : v);

export function fillTemplate(body, values) {
  let out = body
    .replace(/\{\{#si (\w+)\}\}([\s\S]*?)\{\{\/si\}\}/g, (_, k, inner) => (String(values[k] ?? '').trim() ? inner : ''))
    .replace(/\{\{#lignes (\w+)\}\}([\s\S]*?)\{\{\/lignes\}\}/g, (_, k, inner) =>
      String(values[k] ?? '').split('\n').map((l) => l.trim()).filter(Boolean)
        .map((l, i) => inner.replace(/\{\{i\}\}/g, i + 1).replace(/\{\{ligne\}\}/g, esc(l))).join(''))
    .replace(/\{\{saut_de_page\}\}/g, '<p style="page-break-before: always"></p>');
  return out.replace(/\{\{(\w+)\}\}/g, (_, k) => nl(fmtDate(values[k] ?? '')));
}

export function wrapDocument({ title, number, registerName, inner, org }) {
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
@page { size: 21cm 29.7cm; margin: 2cm 2.2cm 2cm 2.2cm; }
body { font-family: 'Liberation Serif', 'DejaVu Serif', serif; font-size: 12pt; color: #111; line-height: 1.45; }
h1 { font-size: 18pt; text-align: center; letter-spacing: 2px; margin: 18pt 0 6pt; color: #0b1f3a; }
h2 { font-size: 13pt; text-align: center; margin: 14pt 0 6pt; color: #0b1f3a; text-transform: uppercase; }
.center { text-align: center; } .right { text-align: right; } .pre { text-align: left; }
table.grid { width: 100%; border-collapse: collapse; margin: 10pt 0; }
table.grid td { border: 1px solid #555; padding: 5pt 8pt; } table.grid td:first-child { width: 32%; background: #eef2f7; font-weight: bold; }
.head td { border: none; } .foot { font-size: 8pt; color: #666; text-align: center; margin-top: 30pt; }
</style></head><body>
<table class="head" width="100%"><tr>
<td width="60%"><b style="font-size:13pt;color:#0b1f3a">${esc(org)}</b><br><span style="font-size:9pt">${esc(registerName)}</span></td>
<td width="40%" style="text-align:right;font-size:9pt">N° <b>${esc(number)}</b></td></tr></table>
<hr style="border:0;border-top:2px solid #c9a227">
${inner}
<p class="foot">Document officiel n° ${esc(number)} — ${esc(org)} — toute falsification est passible de poursuites.</p>
</body></html>`;
}
