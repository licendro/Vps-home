import { Router } from 'express';
import { z } from 'zod';
import { pool, audit } from '../db.js';
import { requireUser, requireGrade, ADMIN } from '../middleware/auth.js';
import { fillTemplate, wrapDocument } from '../render.js';
import { convertHtml } from '../libreoffice.js';
const r = Router();
r.use(requireUser);
const ORG = process.env.ORG_NAME || 'Gouvernement de San Andreas';
const parse = (t) => ({ ...t, fields: typeof t.fields === 'string' ? JSON.parse(t.fields) : t.fields });

r.get('/registers', async (req, res) => {
  const [rows] = await pool.execute(`SELECT r.*, (SELECT COUNT(*) FROM documents d WHERE d.register_slug=r.slug) total
    FROM registers r WHERE min_grade<=? ORDER BY name`, [req.user.grade]);
  res.json(rows);
});
r.get('/templates', async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM templates WHERE min_grade<=? ORDER BY name', [req.user.grade]);
  res.json(rows.map(parse));
});

const fieldSchema = z.object({ key: z.string().regex(/^\w{1,40}$/), label: z.string().max(100), type: z.enum(['text', 'textarea', 'date', 'number', 'select']),
  required: z.boolean().optional(), options: z.array(z.string().max(100)).optional() });
const tplSchema = z.object({ slug: z.string().regex(/^[a-z0-9-]{2,48}$/), name: z.string().min(2).max(100), register_slug: z.string(),
  fields: z.array(fieldSchema).max(60), body: z.string().max(200000), min_grade: z.number().int().min(0).max(10) });

r.post('/templates', requireGrade(ADMIN), async (req, res) => {
  const p = tplSchema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.issues[0].path.join('.') + ' : ' + p.error.issues[0].message });
  const t = p.data;
  await pool.execute(`INSERT INTO templates (slug,name,register_slug,fields,body,min_grade) VALUES (?,?,?,?,?,?)
    ON DUPLICATE KEY UPDATE name=VALUES(name), register_slug=VALUES(register_slug), fields=VALUES(fields), body=VALUES(body), min_grade=VALUES(min_grade)`,
    [t.slug, t.name, t.register_slug, JSON.stringify(t.fields), t.body, t.min_grade]);
  await audit(req.user.username, 'template_save', { slug: t.slug });
  res.json({ ok: true });
});
r.delete('/templates/:slug', requireGrade(ADMIN), async (req, res) => {
  await pool.execute('DELETE FROM templates WHERE slug=?', [req.params.slug]);
  await audit(req.user.username, 'template_delete', { slug: req.params.slug });
  res.json({ ok: true });
});
r.post('/registers', requireGrade(ADMIN), async (req, res) => {
  const p = z.object({ slug: z.string().regex(/^[a-z0-9-]{2,32}$/), name: z.string().min(2).max(100), prefix: z.string().regex(/^[A-Z0-9]{1,10}$/), min_grade: z.number().int().min(0).max(10) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Champs invalides' });
  await pool.execute('INSERT INTO registers (slug,name,prefix,min_grade) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE name=VALUES(name), prefix=VALUES(prefix), min_grade=VALUES(min_grade)',
    [p.data.slug, p.data.name, p.data.prefix, p.data.min_grade]);
  await audit(req.user.username, 'register_save', p.data);
  res.json({ ok: true });
});

async function buildHtml(doc) {
  const [[t]] = await pool.execute('SELECT * FROM templates WHERE slug=?', [doc.template_slug]);
  const [[reg]] = await pool.execute('SELECT name FROM registers WHERE slug=?', [doc.register_slug]);
  const data = typeof doc.data === 'string' ? JSON.parse(doc.data) : doc.data;
  const inner = fillTemplate(t?.body || '<p>Modèle supprimé.</p>', data);
  return wrapDocument({ title: doc.title, number: doc.number, registerName: reg?.name || '', inner, org: ORG });
}

// Créer un document : numérotation atomique dans le registre
r.post('/documents', async (req, res) => {
  const p = z.object({ template: z.string(), values: z.record(z.string().max(20000)) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: 'Champs invalides' });
  const [[t]] = await pool.execute('SELECT * FROM templates WHERE slug=? AND min_grade<=?', [p.data.template, req.user.grade]);
  if (!t) return res.status(403).json({ error: 'Modèle inaccessible' });
  const fields = parse(t).fields;
  for (const f of fields) if (f.required && !String(p.data.values[f.key] ?? '').trim()) return res.status(400).json({ error: `Champ requis : ${f.label}` });
  const values = Object.fromEntries(fields.map((f) => [f.key, String(p.data.values[f.key] ?? '')]));
  const conn = await pool.getConnection();
  let number, id;
  try {
    await conn.beginTransaction();
    const [[reg]] = await conn.execute('SELECT * FROM registers WHERE slug=? FOR UPDATE', [t.register_slug]);
    if (!reg) throw new Error('Registre introuvable');
    number = `${reg.prefix}-${new Date().getFullYear()}-${String(reg.next_number).padStart(4, '0')}`;
    await conn.execute('UPDATE registers SET next_number=next_number+1 WHERE id=?', [reg.id]);
    Object.assign(values, { numero: number, date_emission: new Date().toISOString().slice(0, 10),
      auteur: req.user.display_name || req.user.username, fonction: req.user.role_title || '', registre: reg.name });
    const title = `${t.name} — ${values.objet || values.nom || values.titulaire || values.destinataire?.split('\n')[0] || number}`.slice(0, 200);
    const [x] = await conn.execute('INSERT INTO documents (number, register_slug, template_slug, title, data, author_id, author_name) VALUES (?,?,?,?,?,?,?)',
      [number, reg.slug, t.slug, title, JSON.stringify(values), req.user.id, values.auteur]);
    id = x.insertId;
    await conn.commit();
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  await audit(req.user.username, 'document_create', { id, number });
  res.json({ id, number });
});

r.get('/documents', async (req, res) => {
  const q = `%${String(req.query.q || '').slice(0, 64)}%`;
  const reg = String(req.query.register || '');
  const [rows] = await pool.execute(`SELECT d.id, d.number, d.register_slug, d.template_slug, d.title, d.status, d.author_name, d.created_at
    FROM documents d JOIN registers r ON r.slug=d.register_slug
    WHERE r.min_grade<=? AND (?='' OR d.register_slug=?) AND (d.title LIKE ? OR d.number LIKE ? OR d.author_name LIKE ?)
    ORDER BY d.id DESC LIMIT 300`, [req.user.grade, reg, reg, q, q, q]);
  res.json(rows);
});

async function loadDoc(req, res) {
  const [[d]] = await pool.execute(`SELECT d.* FROM documents d JOIN registers r ON r.slug=d.register_slug WHERE d.id=? AND r.min_grade<=?`, [Number(req.params.id), req.user.grade]);
  if (!d) res.status(404).json({ error: 'Introuvable' });
  return d;
}
r.get('/documents/:id', async (req, res) => { const d = await loadDoc(req, res); if (d) res.json(d); });
r.get('/documents/:id/preview', async (req, res) => {
  const d = await loadDoc(req, res); if (!d) return;
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
  res.type('html').send(await buildHtml(d));
});
r.get('/documents/:id/file.:fmt(pdf|odt|docx)', async (req, res) => {
  const d = await loadDoc(req, res); if (!d) return;
  const buf = await convertHtml(await buildHtml(d), req.params.fmt);
  await audit(req.user.username, 'document_export', { id: d.id, fmt: req.params.fmt });
  const types = { pdf: 'application/pdf', odt: 'application/vnd.oasis.opendocument.text', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
  res.setHeader('Content-Type', types[req.params.fmt]);
  res.setHeader('Content-Disposition', `${req.query.dl ? 'attachment' : 'inline'}; filename="${d.number}.${req.params.fmt}"`);
  res.send(buf);
});
r.patch('/documents/:id/status', requireGrade(5), async (req, res) => {
  const p = z.object({ status: z.enum(['valide', 'annule', 'archive']) }).safeParse(req.body);
  if (!p.success) return res.status(400).end();
  await pool.execute('UPDATE documents SET status=? WHERE id=?', [p.data.status, Number(req.params.id)]);
  await audit(req.user.username, 'document_status', { id: req.params.id, status: p.data.status });
  res.json({ ok: true });
});
r.get('/stats', async (req, res) => {
  const [[a]] = await pool.query('SELECT COUNT(*) docs, SUM(created_at > NOW() - INTERVAL 7 DAY) week FROM documents');
  const [[b]] = await pool.query('SELECT COUNT(*) agents FROM agents WHERE active=1');
  const [[c]] = await pool.query('SELECT COUNT(*) regs FROM registers');
  res.json({ docs: a.docs, week: Number(a.week || 0), agents: b.agents, registers: c.regs });
});
export default r;
