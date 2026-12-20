// Build : cœur JS pour FiveM (server/core.js) + interface (web/dist) partagée par le jeu et le site.
//   node scripts/build.mjs           build complet
//   node scripts/build.mjs --watch   reconstruit à chaque modification
import * as esbuild from 'esbuild';
import { cpSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const res = join(root, 'fivem', 'orion_irs');
const watch = process.argv.includes('--watch');

const server = {
  entryPoints: [join(root, 'adapters/fivem/entry.js')],
  outfile: join(res, 'server/core.js'),
  bundle: true, platform: 'node', format: 'cjs', target: 'node16', charset: 'utf8', legalComments: 'none',
  banner: { js: '// orion_irs — cœur serveur (généré par scripts/build.mjs, ne pas modifier : sources dans orion/core).' },
  logLevel: 'info',
};
const web = {
  entryPoints: [join(root, 'web/src/main.js')],
  outfile: join(res, 'web/dist/app.js'),
  bundle: true, platform: 'browser', format: 'iife', target: ['chrome103'], minify: !watch, charset: 'utf8', legalComments: 'none',
  loader: { '.css': 'css' }, logLevel: 'info',
};
mkdirSync(join(res, 'web/dist'), { recursive: true });
cpSync(join(root, 'web/index.html'), join(res, 'web/dist/index.html'));
if (watch) {
  for (const o of [server, web]) (await esbuild.context(o)).watch();
} else {
  await Promise.all([esbuild.build(server), esbuild.build(web)]);
}
