import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { pool } from '../db.js';
const SECRET = process.env.JWT_SECRET;
const FIVEM_KEY = process.env.FIVEM_API_KEY;

export const sign = (u) => jwt.sign(
  { id: u.id, username: u.username, grade: u.grade, tv: u.token_version ?? 0 }, SECRET, { expiresIn: '8h' });

// Vérifie le JWT puis relit l'agent en base : désactivation / changement de grade immédiats
export async function requireUser(req, res, next) {
  try {
    const p = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SECRET);
    const [[u]] = await pool.execute('SELECT id, username, display_name, grade, role_title, active, token_version, identifier FROM agents WHERE id=?', [p.id]);
    if (!u || !u.active || u.token_version !== p.tv) throw new Error();
    req.user = u; next();
  } catch { res.status(401).json({ error: 'Session expirée' }); }
}
export const requireGrade = (min) => (req, res, next) =>
  req.user?.grade >= min ? next() : res.status(403).json({ error: 'Accès refusé' });
export const ADMIN = 9;

// Auth serveur FiveM : HMAC(timestamp + body), anti-rejeu 30s
export function requireFiveM(req, res, next) {
  const ts = req.headers['x-ts'], sig = req.headers['x-sig'] || '';
  if (!ts || Math.abs(Date.now() / 1000 - Number(ts)) > 30) return res.status(401).end();
  const exp = crypto.createHmac('sha256', FIVEM_KEY).update(ts + JSON.stringify(req.body || {})).digest('hex');
  if (sig.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp)))
    return res.status(401).end();
  next();
}
