import { Router } from 'express';
import { z } from 'zod';
import { pool, audit } from '../db.js';
import { requireUser, requireGrade } from '../middleware/auth.js';
const r = Router();
r.use(requireUser);

// Dossiers citoyens / casiers
r.get('/citizens', async (req, res) => {
  const q = `%${String(req.query.q || '').slice(0, 64)}%`;
  const [rows] = await pool.execute('SELECT * FROM citizens WHERE name LIKE ? LIMIT 50', [q]);
  res.json(rows);
});
r.post('/records', async (req, res) => {
  const p = z.object({ citizen_id: z.number().int(), type: z.enum(['note','amende','casier','decret']), content: z.string().max(5000), amount: z.number().nonnegative().optional() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'invalid' });
  const d = p.data;
  const [x] = await pool.execute('INSERT INTO records (citizen_id, type, content, amount, author_id) VALUES (?,?,?,?,?)',
    [d.citizen_id, d.type, d.content, d.amount ?? null, req.user.id]);
  await audit(req.user.username, 'record_create', { id: x.insertId, ...d });
  res.json({ id: x.insertId });
});
r.get('/records/:citizenId', async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM records WHERE citizen_id=? ORDER BY created_at DESC', [Number(req.params.citizenId)]);
  res.json(rows);
});
r.delete('/records/:id', requireGrade(5), async (req, res) => {
  await pool.execute('DELETE FROM records WHERE id=?', [Number(req.params.id)]);
  await audit(req.user.username, 'record_delete', { id: req.params.id });
  res.json({ ok: true });
});
r.get('/audit', requireGrade(8), async (_req, res) => {
  const [rows] = await pool.execute('SELECT * FROM audit_log ORDER BY id DESC LIMIT 200');
  res.json(rows);
});
export default r;
