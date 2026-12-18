import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import auth from './routes/auth.js';
import records from './routes/records.js';

for (const k of ['JWT_SECRET', 'FIVEM_API_KEY', 'DB_USER', 'DB_PASS'])
  if (!process.env[k]) { console.error(`Missing env ${k}`); process.exit(1); }

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: (process.env.CORS_ORIGINS || '').split(',').concat(['https://cfx-nui-gov_tablet', 'nui://gov_tablet']) }));
app.use(express.json({ limit: '100kb' }));
app.use('/api/auth/login', rateLimit({ windowMs: 15 * 60e3, limit: 10 }));
app.use('/api', rateLimit({ windowMs: 60e3, limit: 120 }));
app.get('/api/health', (_q, s) => s.json({ ok: true }));
app.use('/api/auth', auth);
app.use('/api', records);
app.use((err, _q, s, _n) => { console.error(err); s.status(500).json({ error: 'server error' }); });
app.listen(3000, () => console.log('gov-tablet-api :3000'));
