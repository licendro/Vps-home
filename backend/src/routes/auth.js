import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { pool, audit } from '../db.js';
import { sign, requireFiveM, requireUser } from '../middleware/auth.js';
const r = Router();
const pwdSchema = z.string().min(10, '10 caractères minimum').max(128)
  .regex(/[A-Z]/, 'Une majuscule requise').regex(/[0-9]/, 'Un chiffre requis');
const MAX_FAIL = 5, LOCK_MIN = 15;

r.post('/login', async (req, res) => {
  const p = z.object({ username: z.string().min(2).max(32), password: z.string().min(1).max(128) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Champs invalides' });
  const [[u]] = await pool.execute('SELECT * FROM agents WHERE username=?', [p.data.username]);
  if (u?.locked_until && new Date(u.locked_until) > new Date())
    return res.status(423).json({ error: `Compte verrouillé, réessayez dans ${LOCK_MIN} min` });
  if (!u || !u.active || !(await bcrypt.compare(p.data.password, u.password_hash || ''))) {
    if (u) await pool.execute(`UPDATE agents SET failed_attempts=failed_attempts+1,
      locked_until=IF(failed_attempts+1>=?, NOW() + INTERVAL ? MINUTE, NULL) WHERE id=?`, [MAX_FAIL, LOCK_MIN, u.id]);
    await audit(p.data.username, 'login_fail', { ip: req.ip });
    return res.status(401).json({ error: 'Identifiants incorrects' });
  }
  await pool.execute('UPDATE agents SET failed_attempts=0, locked_until=NULL, last_login=NOW() WHERE id=?', [u.id]);
  await audit(u.username, 'login', { ip: req.ip });
  res.json({ token: sign(u) });
});

// Inscription avec code d'accès
r.post('/signup', async (req, res) => {
  const p = z.object({
    code: z.string().min(4).max(32), username: z.string().regex(/^[a-zA-Z0-9_.-]{3,32}$/, 'Identifiant invalide'),
    display_name: z.string().min(2).max(100), password: pwdSchema,
  }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.issues[0].message });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[c]] = await conn.execute('SELECT * FROM access_codes WHERE code=? AND uses_left>0 AND (expires_at IS NULL OR expires_at>NOW()) FOR UPDATE', [p.data.code.trim().toUpperCase()]);
    if (!c) { await conn.rollback(); return res.status(400).json({ error: "Code d'accès invalide ou expiré" }); }
    const [[ex]] = await conn.execute('SELECT id FROM agents WHERE username=?', [p.data.username]);
    if (ex) { await conn.rollback(); return res.status(409).json({ error: 'Identifiant déjà pris' }); }
    await conn.execute('UPDATE access_codes SET uses_left=uses_left-1 WHERE id=?', [c.id]);
    await conn.execute('INSERT INTO agents (identifier, username, display_name, password_hash, grade, role_title) VALUES (?,?,?,?,?,?)',
      [`web:${p.data.username}`, p.data.username, p.data.display_name, await bcrypt.hash(p.data.password, 12), c.grade, c.role_title]);
    await conn.commit();
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  await audit(p.data.username, 'signup', { code: p.data.code });
  res.json({ ok: true });
});

r.get('/me', requireUser, (req, res) => res.json(req.user));

r.post('/password', requireUser, async (req, res) => {
  const p = z.object({ current: z.string(), next: pwdSchema }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.issues[0].message });
  const [[u]] = await pool.execute('SELECT password_hash FROM agents WHERE id=?', [req.user.id]);
  if (!(await bcrypt.compare(p.data.current, u.password_hash))) return res.status(400).json({ error: 'Mot de passe actuel incorrect' });
  await pool.execute('UPDATE agents SET password_hash=?, token_version=token_version+1 WHERE id=?', [await bcrypt.hash(p.data.next, 12), req.user.id]);
  await audit(req.user.username, 'password_change', {});
  const [[nu]] = await pool.execute('SELECT * FROM agents WHERE id=?', [req.user.id]);
  res.json({ token: sign(nu) });
});

// --- Routes appelées par le serveur FiveM ---
r.post('/ingame-token', requireFiveM, async (req, res) => {
  const [[u]] = await pool.execute('SELECT * FROM agents WHERE identifier=? AND active=1', [String(req.body.identifier)]);
  if (!u) return res.status(404).json({ error: 'not an agent' });
  res.json({ token: sign(u) });
});
r.post('/register', requireFiveM, async (req, res) => {
  const p = z.object({ identifier: z.string(), username: z.string().min(3).max(32), password: z.string().min(8), grade: z.number().int().min(0).max(10) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'invalid' });
  await pool.execute(`INSERT INTO agents (identifier, username, password_hash, grade) VALUES (?,?,?,?)
    ON DUPLICATE KEY UPDATE username=VALUES(username), password_hash=VALUES(password_hash), grade=VALUES(grade)`,
    [p.data.identifier, p.data.username, await bcrypt.hash(p.data.password, 12), p.data.grade]);
  await audit('fivem', 'register', { identifier: p.data.identifier });
  res.json({ ok: true });
});
export default r;
