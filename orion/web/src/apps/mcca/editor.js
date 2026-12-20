// Éditeur de texte riche (contentEditable) : titres, gras/italique/souligné, listes, tableau,
// alignement, citation, article de loi. Le contenu est nettoyé côté serveur (validate.richText).
import { html, useRef, useEffect, useState, Icon, Modal, SearchInput, useRpc, Async } from './shared.js';

export const PAPER_STYLE = `.paper{position:relative}.paper .meta{display:flex;justify-content:space-between;font-size:12px;color:#33465F;margin-bottom:14px}
.paper .sign{margin-top:30px;border-top:1px solid #9AA5B4;padding-top:10px;font-size:12.5px}.paper .sign .who{font-weight:700}.paper .sign .code{font-family:var(--font-mono);font-size:11px;color:#52647D}
.paper .wm{position:absolute;top:40%;left:0;right:0;text-align:center;font-size:72px;color:rgba(239,68,68,.12);transform:rotate(-24deg);pointer-events:none;font-weight:700}
.paper blockquote{border-left:3px solid #C5A059;margin:8px 0;padding:4px 12px;color:#33465F;font-style:italic}
.rte-bar{display:flex;flex-wrap:wrap;gap:2px;padding:6px;border:1px solid var(--line-strong);border-bottom:0;border-radius:var(--radius) var(--radius) 0 0;background:var(--panel-2);position:sticky;top:0;z-index:2}
.rte-bar button{background:none;border:1px solid transparent;color:var(--text);height:28px;min-width:28px;padding:0 6px;border-radius:5px;cursor:pointer;font-weight:700;font-size:12.5px;display:inline-flex;align-items:center;justify-content:center}
.rte-bar button:hover{background:rgba(255,255,255,.08);border-color:var(--line)}.rte-bar .sep{width:1px;background:var(--line-strong);margin:3px 4px}
.rte{min-height:380px;border:1px solid var(--line-strong);border-radius:0 0 var(--radius) var(--radius);outline:none}
.rte.paper{max-width:none;border-radius:0 0 var(--radius) var(--radius);box-shadow:none;padding:26px 32px}.rte:focus{border-color:var(--gold)}`;

const exec = (cmd, val = null) => { try { document.execCommand(cmd, false, val); } catch { /* commande non supportée */ } };

export function RichEditor({ initial = '', onChange, docKey }) {
  const ref = useRef(null);
  const [legal, setLegal] = useState(false);
  const saved = useRef(null);
  useEffect(() => { if (ref.current) ref.current.innerHTML = initial || '<p><br></p>'; }, [docKey]);
  const emit = () => onChange && ref.current && onChange(ref.current.innerHTML);
  const keepSel = () => { const s = window.getSelection(); if (s && s.rangeCount) saved.current = s.getRangeAt(0); };
  const restoreSel = () => { const s = window.getSelection(); if (saved.current && s) { s.removeAllRanges(); s.addRange(saved.current); } };
  const cmd = (c, v) => (e) => { e.preventDefault(); ref.current.focus(); exec(c, v); emit(); };
  const insert = (markup) => { ref.current.focus(); restoreSel(); exec('insertHTML', markup); emit(); };
  const table = (e) => {
    e.preventDefault();
    const rows = 3, cols = 3; // tableau 3 x 3 ; Tab / Entrée pour compléter, lignes ajoutées par copier-coller
    const tr = (cell) => `<tr>${Array.from({ length: cols }, () => cell).join('')}</tr>`;
    insert(`<table><tbody>${tr('<th>Titre</th>')}${Array.from({ length: rows - 1 }, () => tr('<td>&nbsp;</td>')).join('')}</tbody></table><p><br></p>`);
  };
  const addRow = (e) => {
    e.preventDefault();
    const sel = window.getSelection();
    const n = sel && sel.anchorNode;
    const el = n && (n.nodeType === 1 ? n : n.parentElement);
    const tr = el && ref.current.contains(el) ? el.closest('tr') : null;
    if (!tr) return;
    const row = document.createElement('tr');
    for (let i = 0; i < tr.children.length; i++) { const td = document.createElement('td'); td.innerHTML = '&nbsp;'; row.appendChild(td); }
    tr.after(row); emit();
  };
  const B = (title, onDown, label) => html`<button type="button" title=${title} onMouseDown=${onDown}>${label}</button>`;
  return html`<div>
    <style>${PAPER_STYLE}</style>
    <div class="rte-bar">
      ${B('Paragraphe', cmd('formatBlock', '<p>'), '¶')}${B('Titre 1', cmd('formatBlock', '<h2>'), 'H1')}${B('Titre 2', cmd('formatBlock', '<h3>'), 'H2')}${B('Titre 3', cmd('formatBlock', '<h4>'), 'H3')}
      <span class="sep"></span>
      ${B('Gras', cmd('bold'), html`<b>G</b>`)}${B('Italique', cmd('italic'), html`<i>I</i>`)}${B('Souligné', cmd('underline'), html`<u>S</u>`)}${B('Barré', cmd('strikeThrough'), html`<s>B</s>`)}
      <span class="sep"></span>
      ${B('Liste à puces', cmd('insertUnorderedList'), '•')}${B('Liste numérotée', cmd('insertOrderedList'), '1.')}${B('Citation', cmd('formatBlock', '<blockquote>'), '❝')}
      ${B('Tableau', table, html`<${Icon} name="grid" size=${15} />`)}${B('Ajouter une ligne au tableau', addRow, '+▤')}${B('Ligne de séparation', cmd('insertHorizontalRule'), '—')}
      <span class="sep"></span>
      ${B('Aligner à gauche', cmd('justifyLeft'), '⇤')}${B('Centrer', cmd('justifyCenter'), '↔')}${B('Aligner à droite', cmd('justifyRight'), '⇥')}${B('Justifier', cmd('justifyFull'), '≡')}
      <span class="sep"></span>
      ${B('Insérer un article de loi', (e) => { e.preventDefault(); keepSel(); setLegal(true); }, html`<${Icon} name="scale" size=${15} />`)}
      ${B('Annuler', cmd('undo'), '↶')}${B('Rétablir', cmd('redo'), '↷')}${B('Effacer la mise en forme', cmd('removeFormat'), '⌫')}
    </div>
    <div ref=${ref} class="rte paper" contentEditable="true" spellcheck="true" onInput=${emit} onBlur=${() => { keepSel(); emit(); }} onKeyUp=${keepSel} onMouseUp=${keepSel}></div>
    ${legal ? html`<${LegalPicker} onClose=${() => setLegal(false)} onPick=${(a) => { setLegal(false); insert(`<blockquote>Art. ${escapeHtml(a.article)} — ${escapeHtml(a.text)}</blockquote><p><br></p>`); }} />` : null}
  </div>`;
}

export const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function LegalPicker({ onClose, onPick }) {
  const [q, setQ] = useState('');
  const st = useRpc('mcca.legal', { q }, [q]);
  return html`<${Modal} title="Insérer un article de loi" onClose=${onClose}>
    <${SearchInput} value=${q} onInput=${setQ} placeholder="Article, mot-clé…" />
    <${Async} state=${st}>${(d) => html`<div class="list" style="max-height:50vh;overflow:auto">${d.legal.map((a) => html`<div class="item" onClick=${() => onPick(a)}><b class="gold">Art. ${a.article}</b> — ${a.text}</div>`)}</div>`}</${Async}>
  </${Modal}>`;
}
