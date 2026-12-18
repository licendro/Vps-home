import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { pool, audit } from '../db.js';
import { requireUser, requireGrade, ADMIN } from '../middleware/auth.js';
const r = Router();
r.use(requireUser, requireGrade(ADMIN));

r.get('/users', async (_q, res) => {
  const [rows] = await pool.query('SELECT id, username, display_name, grade, role_title, active, last_login, locked_until, created_at FROM agents ORDER BY grade DESC, username');
  res.json(rows);
});
r.post('/users', async (req, res) => {
  const p = z.object({ username: z.string().regex(/^[a-zA-Z0-9_.-]{3,32}$/), display_name: z.string().min(2).max(100),
    grade: z.number().int().min(0).max(10), role_title: z.string().min(2).max(64) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Champs invalides' });
  if (p.data.grade > req.user.grade) return res.status(403).json({ error: 'Grade supérieur au vôtre' });
  const pwd = crypto.randomBytes(9).toString('base64url') + 'A1';
  try {
    await pool.execute('INSERT INTO agents (identifier, username, display_name, password_hash, grade, role_title) VALUES (?,?,?,?,?,?)',
      [`web:${p.data.username}`, p.data.username, p.data.display_name, await bcrypt.hash(pwd, 12), p.data.grade, p.data.role_title]);
  } catch { return res.status(409).json({ error: 'Identifiant déjà pris' }); }
  await audit(req.user.username, 'user_create', { username: p.data.username });
  res.json({ password: pwd });
});
r.patch('/users/:id', async (req, res) => {
  const p = z.object({ display_name: z.string().min(2).max(100).optional(), grade: z.number().int().min(0).max(10).optional(),
    role_title: z.string().min(2).max(64).optional(), active: z.boolean().optional() }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Champs invalides' });
  const id = Number(req.params.id);
  const [[t]] = await pool.execute('SELECT grade FROM agents WHERE id=?', [id]);
  if (!t) return res.status(404).end();
  if (t.grade > req.user.grade || (p.data.grade ?? 0) > req.user.grade) return res.status(403).json({ error: 'Grade supérieur au vôtre' });
  if (id === req.user.id && (p.data.active === false || (p.data.grade ?? 99) < req.user.grade)) return res.status(400).json({ error: 'Impossible sur votre propre compte' });
  const d = p.data;
  await pool.execute(`UPDATE agents SET display_name=COALESCE(?,display_name), grade=COALESCE(?,grade), role_title=COALESCE(?,role_title),
    active=COALESCE(?,active), token_version=token_version+1, locked_until=NULL, failed_attempts=0 WHERE id=?`,
    [d.display_name ?? null, d.grade ?? null, d.role_title ?? null, d.active === undefined ? null : +d.active, id]);
  await audit(req.user.username, 'user_update', { id, ...d });
  res.json({ ok: true });
});
r.post('/users/:id/reset-password', async (req, res) => {
  const id = Number(req.params.id);
  const [[t]] = await pool.execute('SELECT grade, username FROM agents WHERE id=?', [id]);
  if (!t || t.grade > req.user.grade) return res.status(403).end();
  const pwd = crypto.randomBytes(9).toString('base64url') + 'A1';
  await pool.execute('UPDATE agents SET password_hash=?, token_version=token_version+1, locked_until=NULL, failed_attempts=0 WHERE id=?', [await bcrypt.hash(pwd, 12), id]);
  await audit(req.user.username, 'user_reset_password', { username: t.username });
  res.json({ password: pwd });
});

r.get('/access-codes', async (_q, res) => {
  const [rows] = await pool.query('SELECT * FROM access_codes ORDER BY id DESC LIMIT 200');
  res.json(rows);
});
r.post('/access-codes', async (req, res) => {
  const p = z.object({ grade: z.number().int().min(0).max(10), role_title: z.string().min(2).max(64),
    uses: z.number().int().min(1).max(100), days: z.number().int().min(1).max(365) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Champs invalides' });
  if (p.data.grade > req.user.grade) return res.status(403).json({ error: 'Grade supérieur au vôtre' });
  const code = crypto.randomBytes(6).toString('hex').toUpperCase().match(/.{4}/g).join('-');
  await pool.execute('INSERT INTO access_codes (code, grade, role_title, uses_left, expires_at, created_by) VALUES (?,?,?,?, NOW() + INTERVAL ? DAY, ?)',
    [code, p.data.grade, p.data.role_title, p.data.uses, p.data.days, req.user.username]);
  await audit(req.user.username, 'access_code_create', { code, grade: p.data.grade });
  res.json({ code });
});
r.delete('/access-codes/:id', async (req, res) => {
  await pool.execute('DELETE FROM access_codes WHERE id=?', [Number(req.params.id)]);
  await audit(req.user.username, 'access_code_delete', { id: req.params.id });
  res.json({ ok: true });
});
r.get('/audit', async (req, res) => {
  const q = `%${String(req.query.q || '').slice(0, 64)}%`;
  const [rows] = await pool.execute('SELECT * FROM audit_log WHERE actor LIKE ? OR action LIKE ? ORDER BY id DESC LIMIT 300', [q, q]);
  res.json(rows);
});
export default r;
