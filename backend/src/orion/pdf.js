// PDF « document officiel » pour le cœur Orion (core.pdf), via LibreOffice headless.
//   core.pdf = createPdfRenderer({ branding: () => core.cfg('Branding', {}) })
//   const buf = await core.pdf.render(html, { title, number, subtitle })
//
// - Le HTML fourni par les modules est déjà assaini (validate.richText) ; on retire en plus tout ce qui
//   pourrait faire charger une ressource externe par LibreOffice (scripts, iframes, liens, images distantes).
// - Conversion en série (un seul profil LibreOffice), délai de 60 s, dossier temporaire supprimé
//   dans tous les cas (voir ../libreoffice.js).
import { convertHtml } from '../libreoffice.js';

const MAX_HTML = 5 * 1024 * 1024;
const RENDER_TIMEOUT = 90000; // attente maximale, file d'attente comprise

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Retire les éléments actifs et les ressources externes (seules les images data: sont gardées). */
export function sanitizeForPdf(html) {
  let out = String(html ?? '');
  out = out.replace(/<\s*(script|style|iframe|object|embed|frameset|applet|form|svg|math|noscript|template)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  out = out.replace(/<\s*\/?\s*(script|style|iframe|object|embed|frame|frameset|applet|meta|link|base|form|svg|math|noscript|template)\b[^>]*>/gi, '');
  // Attributs d'évènement et URL actives
  out = out.replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  out = out.replace(/\s+(src|href|background|lowsrc|dynsrc|xlink:href|srcset|poster|action|formaction)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, (m, attr, val) => {
    const v = val.replace(/^["']|["']$/g, '').trim();
    if (attr.toLowerCase() === 'src' && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(v)) return m;
    return '';
  });
  out = out.replace(/url\s*\(\s*(['"]?)(?!data:image\/)[^)]*\1\s*\)/gi, 'none');
  return out;
}

/** Feuille de style « document officiel » (A4, en-tête, pied de page). */
export function officialDocument(inner, { title = 'Document', number = '', subtitle = '', branding = {} } = {}) {
  const gov = branding.gov || 'GOUVERNEMENT DE SAN ANDREAS';
  const dept = subtitle || branding.department || 'Pôle Finance — M.C.C.A';
  const city = branding.city || 'Los Santos';
  const date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
@page { size: 21cm 29.7cm; margin: 1.8cm 2cm 1.8cm 2cm; }
body { font-family: 'Liberation Serif', 'DejaVu Serif', serif; font-size: 11.5pt; color: #111; line-height: 1.45; }
h1 { font-size: 17pt; text-align: center; margin: 14pt 0 8pt; color: #0b1f3a; letter-spacing: 1px; }
h2 { font-size: 13pt; margin: 12pt 0 6pt; color: #0b1f3a; text-transform: uppercase; }
h3 { font-size: 12pt; margin: 10pt 0 4pt; color: #0b1f3a; }
p { margin: 0 0 6pt; text-align: justify; }
table { border-collapse: collapse; width: 100%; margin: 8pt 0; }
td, th { border: 1px solid #777; padding: 4pt 6pt; font-size: 10.5pt; vertical-align: top; }
th { background: #e8edf4; color: #0b1f3a; text-align: left; }
blockquote { border-left: 3px solid #c9a227; margin: 6pt 0; padding: 2pt 10pt; color: #333; }
.o-head td { border: none; padding: 0; }
.o-foot { font-size: 8pt; color: #666; text-align: center; margin-top: 24pt; border-top: 1px solid #bbb; padding-top: 4pt; }
</style></head><body>
<table class="o-head" width="100%"><tr>
<td width="65%"><b style="font-size:13pt;color:#0b1f3a">${esc(gov)}</b><br><span style="font-size:9pt;color:#333">${esc(dept)}</span></td>
<td width="35%" style="text-align:right;font-size:9pt">${number ? `N° <b>${esc(number)}</b><br>` : ''}${esc(city)}, le ${esc(date)}</td>
</tr></table>
<hr style="border:0;border-top:2px solid #c9a227;margin:6pt 0 10pt">
<h1>${esc(title)}</h1>
${inner}
<p class="o-foot">${esc(gov)} — ${number ? `document n° ${esc(number)} — ` : ''}document officiel, toute falsification est passible de poursuites.</p>
</body></html>`;
}

/**
 * @param {{ branding?: () => object, convert?: (html: string, format: string) => Promise<Buffer> }} opts
 * @returns {{ render: (html: string, opts?: { title?: string, number?: string, subtitle?: string }) => Promise<Buffer> }}
 */
export function createPdfRenderer({ branding = () => ({}), convert = convertHtml } = {}) {
  return {
    async render(html, opts = {}) {
      const src = String(html ?? '');
      if (src.length > MAX_HTML) throw Object.assign(new Error('Document trop volumineux pour la génération PDF.'), { expose: true, code: 'pdf' });
      const doc = officialDocument(sanitizeForPdf(src), { ...opts, branding: (branding && branding()) || {} });
      let timer;
      try {
        const buf = await Promise.race([
          convert(doc, 'pdf'),
          new Promise((_, ko) => { timer = setTimeout(() => ko(new Error('délai de génération PDF dépassé')), RENDER_TIMEOUT); }),
        ]);
        if (!Buffer.isBuffer(buf) || buf.subarray(0, 4).toString() !== '%PDF') throw new Error('sortie LibreOffice invalide');
        return buf;
      } catch (e) {
        if (e && e.expose) throw e;
        throw Object.assign(new Error('La génération du PDF a échoué, réessayez plus tard.'), { expose: true, code: 'pdf', cause: e });
      } finally { clearTimeout(timer); }
    },
  };
}
