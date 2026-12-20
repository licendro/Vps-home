import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { migrate } from './db.js';
import auth from './routes/auth.js';
import records from './routes/records.js';
import users from './routes/users.js';
import documents from './routes/documents.js';
import { startOrion, mountOrion } from './orion/index.js';

for (const k of ['JWT_SECRET', 'FIVEM_API_KEY', 'DB_USER', 'DB_PASS'])
  if (!process.env[k]) { console.error(`Missing env ${k}`); process.exit(1); }

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const app = express();
app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: { directives: { 'script-src': ["'self'"], 'img-src': ["'self'", 'data:', 'blob:'], 'frame-src': ["'self'", 'blob:'], 'frame-ancestors': ["'self'"], 'upgrade-insecure-requests': null } },
  crossOriginEmbedderPolicy: false, strictTransportSecurity: false,
}));
// Orion (site gouvernemental) : monté AVANT express.json (la synchro FiveM vérifie la signature du corps brut)
// et avant CORS (même origine uniquement). Le cœur démarre après la base ; d'ici là les routes répondent 503.
let orion = null;
if (process.env.ORION_ENABLED !== 'false') mountOrion(app, () => orion);
app.use(cors({ origin: (process.env.CORS_ORIGINS || '').split(',').concat(['https://cfx-nui-gov_tablet', 'nui://gov_tablet']) }));
app.use(express.json({ limit: '300kb' }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60e3, limit: 20 }));
app.use('/api/auth/signup', rateLimit({ windowMs: 60 * 60e3, limit: 10 }));
app.use('/api', rateLimit({ windowMs: 60e3, limit: 300 }));
app.get('/api/health', (_q, s) => s.json({ ok: true }));
app.use('/api/auth', auth);
app.use('/api/admin', users);
app.use('/api', documents);
app.use('/api', records);
app.use('/api', (_q, s) => s.status(404).json({ error: 'Not found' }));
app.use('/vendor/three', express.static(path.join(root, 'node_modules/three/build'), { maxAge: '7d' }));
app.use(express.static(path.join(root, 'web'), { extensions: ['html'] }));
app.use((err, _q, s, _n) => { console.error(err); s.status(500).json({ error: 'Erreur serveur' }); });

await migrate();
if (process.env.ORION_ENABLED !== 'false') {
  try { orion = await startOrion({ log: console }); }
  catch (e) { console.error(`[orion] démarrage impossible, routes /api/orion indisponibles : ${e && e.stack || e}`); }
}
const port = Number(process.env.PORT || 3000);
const server = app.listen(port, () => console.log(`gov-tablet-api :${port}`));
const shutdown = () => {
  server.close(async () => { if (orion) await orion.stop(); process.exit(0); });
  setTimeout(() => process.exit(0), 10000).unref();
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
