// Accès aux données : lectures SQL libres, écritures UNIQUEMENT via insert / update / remove / upsertBy
// pour que chaque changement soit journalisé dans orion_changes puis répliqué (FiveM <-> VPS).
import { REGISTRY } from '../db/schema.js';
import { newId, fail, withLock } from './util.js';

const IDENT = /^[a-z0-9_]+$/;
const q = (name) => { if (!IDENT.test(name)) throw new Error(`identifiant SQL invalide : ${name}`); return '`' + name + '`'; };

export class Store {
  /**
   * @param {{query:Function, execute:Function}} db  adaptateur SQL (oxmysql côté FiveM, mysql2 côté VPS)
   * @param {'fivem'|'vps'|'test'} origin
   */
  constructor(db, origin, now = () => Date.now()) {
    this.db = db; this.origin = origin; this.now = now;
    this.listeners = [];
  }

  def(tableName) {
    const d = REGISTRY.get(tableName);
    if (!d) throw new Error(`table inconnue : ${tableName}`);
    return d;
  }

  // ---- lectures --------------------------------------------------------------------------
  async query(sql, params = []) { return (await this.db.query(sql, params)) || []; }
  async one(sql, params = []) { return (await this.query(sql, params))[0] || null; }
  async scalar(sql, params = []) { const r = await this.one(sql, params); return r ? Object.values(r)[0] : null; }

  /** Décode les colonnes JSON / booléennes d'une ligne lue en SQL brut. */
  decode(tableName, row) {
    if (!row) return row;
    const d = this.def(tableName);
    for (const c of d.json) {
      if (typeof row[c] === 'string') { try { row[c] = JSON.parse(row[c]); } catch { row[c] = null; } }
    }
    for (const c of d.bool) row[c] = row[c] === 1 || row[c] === true || row[c] === '1';
    if ('deleted' in row) row.deleted = row.deleted === 1 || row.deleted === true;
    for (const k of ['created_at', 'updated_at']) if (row[k] !== undefined && row[k] !== null) row[k] = Number(row[k]);
    return row;
  }
  decodeAll(tableName, rows) { return rows.map((r) => this.decode(tableName, r)); }

  async get(tableName, id) {
    if (!id) return null;
    const r = await this.one(`SELECT * FROM ${q(tableName)} WHERE id = ? AND deleted = 0`, [id]);
    return this.decode(tableName, r);
  }

  /**
   * Recherche simple : where = { col: valeur | [valeurs] | null }.
   * opts = { order: 'created_at DESC', limit: 100, offset: 0, withDeleted: false }
   */
  async find(tableName, where = {}, opts = {}) {
    const d = this.def(tableName);
    const cond = []; const params = [];
    if (d.replicate && !opts.withDeleted) cond.push('deleted = 0');
    for (const [k, v] of Object.entries(where)) {
      if (!d.columns.includes(k)) throw new Error(`colonne inconnue ${tableName}.${k}`);
      if (v === null) cond.push(`${q(k)} IS NULL`);
      else if (Array.isArray(v)) {
        if (!v.length) return [];
        cond.push(`${q(k)} IN (${v.map(() => '?').join(',')})`); params.push(...v);
      } else { cond.push(`${q(k)} = ?`); params.push(v); }
    }
    let sql = `SELECT * FROM ${q(tableName)}${cond.length ? ' WHERE ' + cond.join(' AND ') : ''}`;
    if (opts.order) {
      const parts = String(opts.order).split(',').map((p) => {
        const [col, dir] = p.trim().split(/\s+/);
        if (!d.columns.includes(col)) throw new Error(`tri inconnu ${col}`);
        return `${q(col)} ${String(dir || 'ASC').toUpperCase() === 'DESC' ? 'DESC' : 'ASC'}`;
      });
      sql += ' ORDER BY ' + parts.join(', ');
    }
    if (opts.limit) sql += ` LIMIT ${Math.max(1, Math.min(5000, opts.limit | 0))}`;
    if (opts.offset) sql += ` OFFSET ${Math.max(0, opts.offset | 0)}`;
    return this.decodeAll(tableName, await this.query(sql, params));
  }
  async findOne(tableName, where, opts = {}) { return (await this.find(tableName, where, { ...opts, limit: 1 }))[0] || null; }

  // ---- écritures -------------------------------------------------------------------------
  encodeRow(d, row) {
    const out = {};
    for (const [k, v] of Object.entries(row)) {
      if (!d.columns.includes(k)) throw new Error(`colonne inconnue ${d.name}.${k}`);
      if (d.json.includes(k)) out[k] = v === null || v === undefined ? null : JSON.stringify(v);
      else if (typeof v === 'boolean') out[k] = v ? 1 : 0;
      else if (v !== null && typeof v === 'object') throw new Error(`${d.name}.${k} : objet non déclaré en json`);
      else out[k] = v === undefined ? null : v;
    }
    return out;
  }

  async rawInsert(d, row) {
    const enc = this.encodeRow(d, row);
    const cols = Object.keys(enc);
    await this.db.execute(`INSERT INTO ${q(d.name)} (${cols.map(q).join(',')}) VALUES (${cols.map(() => '?').join(',')})`, cols.map((c) => enc[c]));
  }

  /** Insère et renvoie la ligne complète (id généré). */
  async insert(tableName, row) {
    const d = this.def(tableName);
    if (!d.replicate) { await this.rawInsert(d, row); return row; }
    const t = this.now();
    const full = { ...row, id: row.id || newId(t), created_at: row.created_at || t, updated_at: t, deleted: 0, origin: this.origin };
    await this.rawInsert(d, full);
    await this.logChange(d, full.id);
    return this.decode(tableName, { ...full });
  }

  /**
   * Met à jour. `guard` (optionnel) = conditions supplémentaires { col: valeur } qui doivent être vraies
   * (mise à jour conditionnelle atomique : statut attendu...). Renvoie la ligne à jour, ou null si rien n'a changé.
   */
  async update(tableName, id, patch, guard = null) {
    const d = this.def(tableName);
    const t = this.now();
    const enc = this.encodeRow(d, { ...patch, updated_at: t });
    delete enc.id; delete enc.created_at; delete enc.origin;
    const sets = Object.keys(enc).map((c) => `${q(c)} = ?`);
    const params = Object.values(enc);
    const cond = ['id = ?', 'deleted = 0']; params.push(id);
    if (guard) for (const [k, v] of Object.entries(guard)) {
      if (!d.columns.includes(k)) throw new Error(`colonne inconnue ${tableName}.${k}`);
      if (v === null) cond.push(`${q(k)} IS NULL`); else { cond.push(`${q(k)} = ?`); params.push(typeof v === 'boolean' ? (v ? 1 : 0) : v); }
    }
    const res = await this.db.execute(`UPDATE ${q(tableName)} SET ${sets.join(', ')} WHERE ${cond.join(' AND ')}`, params);
    if (!res || !res.affectedRows) return null;
    if (d.replicate) await this.logChange(d, id);
    return this.get(tableName, id);
  }

  /** Suppression douce (répliquée). */
  async remove(tableName, id) {
    const d = this.def(tableName);
    const res = await this.db.execute(`UPDATE ${q(tableName)} SET deleted = 1, updated_at = ? WHERE id = ? AND deleted = 0`, [this.now(), id]);
    if (res && res.affectedRows && d.replicate) await this.logChange(d, id);
    return !!(res && res.affectedRows);
  }

  /** Insère ou met à jour selon une clé unique métier (ex. { identifier }). */
  async upsertBy(tableName, key, row) {
    const cur = await this.findOne(tableName, key, { withDeleted: true });
    if (!cur) return this.insert(tableName, { ...key, ...row });
    if (cur.deleted) await this.db.execute(`UPDATE ${q(tableName)} SET deleted = 0 WHERE id = ?`, [cur.id]);
    return this.update(tableName, cur.id, row);
  }

  // ---- journal de réplication ------------------------------------------------------------
  async logChange(d, id, origin = this.origin) {
    const row = await this.one(`SELECT * FROM ${q(d.name)} WHERE id = ?`, [id]);
    if (!row) return;
    for (const k of Object.keys(row)) if (typeof row[k] === 'bigint') row[k] = Number(row[k]);
    await this.db.execute('INSERT INTO orion_changes (tbl, pk, data, origin, at) VALUES (?, ?, ?, ?, ?)',
      [d.name, id, JSON.stringify(row), origin, this.now()]);
    for (const fn of this.listeners) { try { fn(d.name, row); } catch { /* écouteur fautif ignoré */ } }
  }
  onChange(fn) { this.listeners.push(fn); }

  /** Changements locaux postérieurs à seq, hors ceux reçus de `excludeOrigin`. */
  async changesSince(seq, excludeOrigin, limit = 500) {
    const rows = await this.query('SELECT seq, tbl, pk, data, origin FROM orion_changes WHERE seq > ? AND origin <> ? ORDER BY seq LIMIT ?',
      [Number(seq) || 0, excludeOrigin, limit]);
    return rows.map((r) => ({ seq: Number(r.seq), tbl: r.tbl, pk: r.pk, data: JSON.parse(r.data) }));
  }

  /** Applique un changement reçu de l'autre côté : le plus récent (updated_at) gagne. */
  async applyRemote(change, remoteOrigin) {
    const d = REGISTRY.get(change.tbl);
    if (!d || !d.replicate || !change.data || change.data.id !== change.pk) return false;
    const row = {};
    for (const c of d.columns) if (c in change.data) row[c] = change.data[c];
    const cur = await this.one(`SELECT updated_at FROM ${q(d.name)} WHERE id = ?`, [change.pk]);
    if (cur && Number(cur.updated_at) > Number(row.updated_at)) return false;
    const cols = Object.keys(row);
    const sets = cols.filter((c) => c !== 'id').map((c) => `${q(c)} = VALUES(${q(c)})`);
    try {
      await this.db.execute(`INSERT INTO ${q(d.name)} (${cols.map(q).join(',')}) VALUES (${cols.map(() => '?').join(',')}) ON DUPLICATE KEY UPDATE ${sets.join(', ')}`,
        cols.map((c) => row[c]));
    } catch (e) {
      // Conflit sur une clé unique métier (ex. même handle créé des deux côtés) : on garde la version locale.
      if (String(e && e.code || e).includes('DUP')) return false;
      throw e;
    }
    await this.logChange(d, change.pk, remoteOrigin);
    return true;
  }

  // ---- numérotation lisible (DOS-2026-0042) ------------------------------------------------
  /** FiveM produit des numéros impairs, le VPS des pairs : jamais de doublon, même hors ligne. */
  async nextNumber(prefix, year = new Date(this.now()).getFullYear()) {
    const key = `${prefix}-${year}`;
    const v = await withLock('counter:' + key, async () => {
      await this.db.execute('INSERT INTO orion_counters (prefix, value) VALUES (?, 1) ON DUPLICATE KEY UPDATE value = value + 1', [key]);
      return Number(await this.scalar('SELECT value FROM orion_counters WHERE prefix = ?', [key])) || 1;
    });
    const n = this.origin === 'vps' ? v * 2 : v * 2 - 1;
    return `${prefix}-${year}-${String(n).padStart(4, '0')}`;
  }

  // ---- petit stockage clé/valeur local -------------------------------------------------------
  async kvGet(k) { const v = await this.scalar('SELECT v FROM orion_kv WHERE k = ?', [k]); try { return v === null ? null : JSON.parse(v); } catch { return null; } }
  async kvSet(k, v) { await this.db.execute('INSERT INTO orion_kv (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)', [k, JSON.stringify(v)]); }
}

export { fail };
