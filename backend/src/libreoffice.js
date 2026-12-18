import { execFile } from 'child_process';
import { mkdtemp, writeFile, readFile, rm } from 'fs/promises';
import { tmpdir } from 'os';
import path from 'path';

// LibreOffice ne supporte qu'une conversion à la fois par profil : file d'attente série
let queue = Promise.resolve();
const FORMATS = { pdf: 'pdf:writer_pdf_Export', odt: 'odt', docx: 'docx:"MS Word 2007 XML"' };

export function convertHtml(html, format = 'pdf') {
  const run = async () => {
    const dir = await mkdtemp(path.join(tmpdir(), 'doc-'));
    try {
      const src = path.join(dir, 'document.html');
      await writeFile(src, html, 'utf8');
      await new Promise((ok, ko) => execFile('soffice', [
        '--headless', '--norestore', '--nologo', `-env:UserInstallation=file:///tmp/lo/profile`,
        '--infilter=HTML (StarWriter)', '--convert-to', FORMATS[format].replace(/"/g, ''), '--outdir', dir, src,
      ], { timeout: 60000 }, (e, _o, err) => (e ? ko(new Error(err || e.message)) : ok())));
      return await readFile(path.join(dir, `document.${format}`));
    } finally { await rm(dir, { recursive: true, force: true }); }
  };
  const p = queue.then(run, run);
  queue = p.catch(() => {});
  return p;
}
