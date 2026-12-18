import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { pool, audit } from '../db.js';
import { sign, requireFiveM } from '../middleware/auth.js';
const r = Router();

// Connexion web (identifiants créés en jeu)
r.post('/login', async (req, res) => {
  const p = z.object({ username: z.string().min(3).max(32), password: z.string().min(8).max(128) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'invalid' });
  const [[u]] = await pool.execute('SELECT * FROM agents WHERE username=? AND active=1', [p.data.username]);
  if (!u || !(await bcrypt.compare(p.data.password, u.password_hash))) return res.status(401).json({ error: 'bad credentials' });
  await audit(u.username, 'login_web', { ip: req.ip });
  res.json({ token: sign({ id: u.id, username: u.username, grade: u.grade, identifier: u.identifier }) });
});

// Le serveur FiveM émet un token pour la tablette en jeu
r.post('/ingame-token', requireFiveM, async (req, res) => {
  const [[u]] = await pool.execute('SELECT * FROM agents WHERE identifier=? AND active=1', [String(req.body.identifier)]);
  if (!u) return res.status(404).json({ error: 'not an agent' });
  res.json({ token: sign({ id: u.id, username: u.username, grade: u.grade, identifier: u.identifier }) });
});

// Création/mise à jour compte web depuis le jeu
r.post('/register', requireFiveM, async (req, res) => {
  const p = z.object({ identifier: z.string(), username: z.string().min(3).max(32), password: z.string().min(8), grade: z.number().int().min(0).max(10) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'invalid' });
  const hash = await bcrypt.hash(p.data.password, 12);
  await pool.execute(`INSERT INTO agents (identifier, username, password_hash, grade) VALUES (?,?,?,?)
    ON DUPLICATE KEY UPDATE username=VALUES(username), password_hash=VALUES(password_hash), grade=VALUES(grade)`,
    [p.data.identifier, p.data.username, hash, p.data.grade]);
  await audit('fivem', 'register', { identifier: p.data.identifier });
  res.json({ ok: true });
});
export default r;
