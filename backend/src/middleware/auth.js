import jwt from 'jsonwebtoken';
import crypto from 'crypto';
const SECRET = process.env.JWT_SECRET;
const FIVEM_KEY = process.env.FIVEM_API_KEY;

// Auth utilisateur web/NUI via JWT
export function requireUser(req, res, next) {
  const h = req.headers.authorization || '';
  try { req.user = jwt.verify(h.replace('Bearer ', ''), SECRET); next(); }
  catch { res.status(401).json({ error: 'unauthorized' }); }
}
export const requireGrade = (min) => (req, res, next) =>
  req.user?.grade >= min ? next() : res.status(403).json({ error: 'forbidden' });

// Auth serveur FiveM : HMAC(timestamp + body) avec clé partagée, anti-rejeu 30s
export function requireFiveM(req, res, next) {
  const ts = req.headers['x-ts'], sig = req.headers['x-sig'] || '';
  if (!ts || Math.abs(Date.now() / 1000 - Number(ts)) > 30) return res.status(401).end();
  const exp = crypto.createHmac('sha256', FIVEM_KEY).update(ts + JSON.stringify(req.body || {})).digest('hex');
  if (sig.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp)))
    return res.status(401).end();
  next();
}
export const sign = (u) => jwt.sign(u, SECRET, { expiresIn: '8h' });
