// Vérifie la syntaxe de tous les fichiers Lua des ressources orion_irs et orion_vehicle (luac5.4 -p).
// Les hachages FiveM `nom_de_modele` (backticks) ne sont pas du Lua standard : remplacés par 0 avant analyse.
import { readFileSync, writeFileSync, readdirSync, statSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';

const root = join(new URL('.', import.meta.url).pathname, '..', 'fivem');
const tmp = mkdtempSync(join(tmpdir(), 'lua-'));
let bad = 0, n = 0;
const walk = (d) => readdirSync(d).forEach((f) => {
  const p = join(d, f);
  if (statSync(p).isDirectory()) return walk(p);
  if (!p.endsWith('.lua')) return;
  n++;
  const src = readFileSync(p, 'utf8').replace(/`[^`\n]*`/g, '0');
  const t = join(tmp, 'f.lua'); writeFileSync(t, src);
  try { execFileSync('luac5.4', ['-p', t], { stdio: 'pipe' }); }
  catch (e) { bad++; console.error(`✗ ${p.replace(root + '/', '')}: ${String(e.stderr).replace(t, '').trim()}`); }
});
for (const r of ['orion_irs', 'orion_vehicle']) walk(join(root, r));
console.log(`${n} fichiers Lua, ${bad} en erreur`);
process.exit(bad ? 1 : 0);
