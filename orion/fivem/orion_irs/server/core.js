// orion_irs — cœur serveur (généré par scripts/build.mjs, ne pas modifier : sources dans orion/core).
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// adapters/fivem/entry.js
var import_node_http = __toESM(require("node:http"), 1);
var import_node_https = __toESM(require("node:https"), 1);
var import_node_crypto2 = __toESM(require("node:crypto"), 1);

// core/db/schema.js
var REGISTRY = /* @__PURE__ */ new Map();
function table(name, columns, opts = {}) {
  if (!name.startsWith("orion_")) throw new Error(`table ${name} : préfixe orion_ obligatoire`);
  const replicate = opts.replicate !== false;
  const indexes = (opts.indexes || []).map((i) => `,
  ${i}`).join("");
  const std = replicate ? `\`id\` VARCHAR(26) NOT NULL,
  \`created_at\` BIGINT NOT NULL,
  \`updated_at\` BIGINT NOT NULL,
  \`deleted\` TINYINT(1) NOT NULL DEFAULT 0,
  \`origin\` VARCHAR(8) NOT NULL DEFAULT '',
  ` : "";
  const pk = replicate ? ",\n  PRIMARY KEY (`id`),\n  KEY `upd` (`updated_at`)" : "";
  const ddl = `CREATE TABLE IF NOT EXISTS \`${name}\` (
  ${std}${columns.trim().replace(/,\s*$/, "")}${pk}${indexes}
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;
  const def = { name, replicate, json: opts.json || [], bool: opts.bool || [], ddl, columns: parseColumns(columns, replicate) };
  REGISTRY.set(name, def);
  return def;
}
function parseColumns(columns, replicate) {
  const out = replicate ? ["id", "created_at", "updated_at", "deleted", "origin"] : [];
  for (const m of columns.matchAll(/^\s*`([a-z0-9_]+)`/gim)) out.push(m[1]);
  return out;
}
table("orion_changes", `
  \`seq\` BIGINT NOT NULL AUTO_INCREMENT,
  \`tbl\` VARCHAR(64) NOT NULL,
  \`pk\` VARCHAR(26) NOT NULL,
  \`data\` LONGTEXT NOT NULL,
  \`origin\` VARCHAR(8) NOT NULL,
  \`at\` BIGINT NOT NULL,
  PRIMARY KEY (\`seq\`)`, { replicate: false, indexes: ["KEY `tbl_pk` (`tbl`, `pk`)"] });
table("orion_kv", `
  \`k\` VARCHAR(100) NOT NULL,
  \`v\` LONGTEXT NULL,
  PRIMARY KEY (\`k\`)`, { replicate: false });
table("orion_counters", `
  \`prefix\` VARCHAR(40) NOT NULL,
  \`value\` INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (\`prefix\`)`, { replicate: false });
table("orion_settings", `
  \`k\` VARCHAR(100) NOT NULL,
  \`v\` LONGTEXT NULL`, { json: ["v"], indexes: ["UNIQUE KEY `k` (`k`)"] });
table("orion_accounts", `
  \`identifier\` VARCHAR(100) NOT NULL,
  \`handle\` VARCHAR(40) NOT NULL,
  \`name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`web_hash\` VARCHAR(200) NULL,
  \`token_version\` INT NOT NULL DEFAULT 0,
  \`last_seen\` BIGINT NOT NULL DEFAULT 0,
  \`prefs\` LONGTEXT NULL`, { json: ["prefs"], indexes: ["UNIQUE KEY `identifier` (`identifier`)", "UNIQUE KEY `handle` (`handle`)"] });
table("orion_audit_log", `
  \`actor_identifier\` VARCHAR(100) NOT NULL DEFAULT '',
  \`actor_name\` VARCHAR(150) NOT NULL DEFAULT '',
  \`actor_grade\` VARCHAR(80) NOT NULL DEFAULT '',
  \`device\` VARCHAR(10) NOT NULL DEFAULT '',
  \`action\` VARCHAR(60) NOT NULL,
  \`target\` VARCHAR(200) NOT NULL DEFAULT '',
  \`details\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`ref_type\` VARCHAR(40) NULL,
  \`ref_id\` VARCHAR(26) NULL`, { indexes: ["KEY `action` (`action`)", "KEY `actor` (`actor_identifier`)", "KEY `ref` (`ref_type`, `ref_id`)", "KEY `created` (`created_at`)"] });
table("orion_fivem_actions", `
  \`kind\` VARCHAR(40) NOT NULL,
  \`payload\` LONGTEXT NOT NULL,
  \`dedupe\` VARCHAR(120) NULL,
  \`status\` VARCHAR(10) NOT NULL DEFAULT 'pending',
  \`attempts\` INT NOT NULL DEFAULT 0,
  \`result\` LONGTEXT NULL,
  \`error\` VARCHAR(500) NULL,
  \`done_at\` BIGINT NULL,
  \`ref_type\` VARCHAR(40) NULL,
  \`ref_id\` VARCHAR(26) NULL`, { json: ["payload", "result"], indexes: ["KEY `status` (`status`)", "UNIQUE KEY `dedupe` (`dedupe`)"] });
table("orion_notifications", `
  \`identifier\` VARCHAR(100) NOT NULL,
  \`title\` VARCHAR(150) NOT NULL,
  \`body\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`link\` VARCHAR(200) NULL,
  \`read_at\` BIGINT NULL`, { indexes: ["KEY `who` (`identifier`, `read_at`)"] });
table("orion_game_characters", `
  \`identifier\` VARCHAR(100) NOT NULL,
  \`firstname\` VARCHAR(80) NOT NULL DEFAULT '',
  \`lastname\` VARCHAR(80) NOT NULL DEFAULT '',
  \`dob\` VARCHAR(20) NOT NULL DEFAULT '',
  \`sex\` VARCHAR(5) NOT NULL DEFAULT '',
  \`phone\` VARCHAR(30) NOT NULL DEFAULT '',
  \`job\` VARCHAR(60) NOT NULL DEFAULT '',
  \`grade\` INT NOT NULL DEFAULT 0,
  \`grade_name\` VARCHAR(60) NOT NULL DEFAULT '',
  \`grade_label\` VARCHAR(80) NOT NULL DEFAULT '',
  \`group_name\` VARCHAR(40) NOT NULL DEFAULT '',
  \`bank\` BIGINT NOT NULL DEFAULT 0,
  \`cash\` BIGINT NOT NULL DEFAULT 0,
  \`snap_at\` BIGINT NOT NULL DEFAULT 0`, { indexes: ["UNIQUE KEY `identifier` (`identifier`)", "KEY `job` (`job`)"] });
table("orion_game_jobs", `
  \`name\` VARCHAR(60) NOT NULL,
  \`label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`grades\` LONGTEXT NOT NULL,
  \`society_balance\` BIGINT NULL,
  \`employees\` INT NOT NULL DEFAULT 0,
  \`snap_at\` BIGINT NOT NULL DEFAULT 0`, { json: ["grades"], indexes: ["UNIQUE KEY `name` (`name`)"] });
table("orion_game_bank_tx", `
  \`src_key\` VARCHAR(60) NOT NULL,
  \`owner_type\` VARCHAR(10) NOT NULL,
  \`owner_id\` VARCHAR(100) NOT NULL,
  \`kind\` VARCHAR(20) NOT NULL DEFAULT '',
  \`label\` VARCHAR(150) NOT NULL DEFAULT '',
  \`amount\` BIGINT NOT NULL,
  \`counterparty\` VARCHAR(100) NULL,
  \`at\` BIGINT NOT NULL`, { indexes: ["UNIQUE KEY `src_key` (`src_key`)", "KEY `owner` (`owner_type`, `owner_id`, `at`)"] });
table("orion_companies", `
  \`job\` VARCHAR(60) NOT NULL,
  \`label\` VARCHAR(100) NOT NULL DEFAULT '',
  \`statut\` VARCHAR(40) NOT NULL DEFAULT '',
  \`sector\` VARCHAR(40) NOT NULL DEFAULT '',
  \`status\` VARCHAR(12) NOT NULL DEFAULT 'active',
  \`lawyer\` VARCHAR(150) NOT NULL DEFAULT '',
  \`address\` VARCHAR(200) NOT NULL DEFAULT '',
  \`phone\` VARCHAR(30) NOT NULL DEFAULT '',
  \`boss_phone\` VARCHAR(30) NOT NULL DEFAULT '',
  \`registered_at\` BIGINT NULL,
  \`book_url\` VARCHAR(300) NULL,
  \`book_login\` VARCHAR(100) NULL,
  \`book_password\` VARCHAR(200) NULL,
  \`public_note\` VARCHAR(1000) NOT NULL DEFAULT '',
  \`meta\` LONGTEXT NULL`, { json: ["meta"], indexes: ["UNIQUE KEY `job` (`job`)", "KEY `sector` (`sector`)"] });

// core/lib/util.js
var B32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
function newId(now = Date.now()) {
  let t = now, time = "";
  for (let i = 0; i < 10; i++) {
    time = B32[t % 32] + time;
    t = Math.floor(t / 32);
  }
  let rnd = "";
  for (let i = 0; i < 16; i++) rnd += B32[Math.floor(Math.random() * 32)];
  return time + rnd;
}
var OrionError = class extends Error {
  constructor(message, code = "invalid") {
    super(message);
    this.code = code;
    this.expose = true;
  }
};
var fail = (message, code) => {
  throw new OrionError(message, code);
};
var locks = /* @__PURE__ */ new Map();
async function withLock(key, fn) {
  const prev = locks.get(key) || Promise.resolve();
  let release;
  const mine = new Promise((r) => {
    release = r;
  });
  const chained = prev.then(() => mine);
  locks.set(key, chained);
  await prev;
  try {
    return await fn();
  } finally {
    release();
    if (locks.get(key) === chained) locks.delete(key);
  }
}
var DAY = 864e5;
var WEEK = 7 * DAY;
var fold = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// core/lib/store.js
var IDENT = /^[a-z0-9_]+$/;
var q = (name) => {
  if (!IDENT.test(name)) throw new Error(`identifiant SQL invalide : ${name}`);
  return "`" + name + "`";
};
var Store = class {
  /**
   * @param {{query:Function, execute:Function}} db  adaptateur SQL (oxmysql côté FiveM, mysql2 côté VPS)
   * @param {'fivem'|'vps'|'test'} origin
   */
  constructor(db, origin, now = () => Date.now()) {
    this.db = db;
    this.origin = origin;
    this.now = now;
    this.listeners = [];
  }
  def(tableName) {
    const d = REGISTRY.get(tableName);
    if (!d) throw new Error(`table inconnue : ${tableName}`);
    return d;
  }
  // ---- lectures --------------------------------------------------------------------------
  async query(sql, params = []) {
    return await this.db.query(sql, params) || [];
  }
  async one(sql, params = []) {
    return (await this.query(sql, params))[0] || null;
  }
  async scalar(sql, params = []) {
    const r = await this.one(sql, params);
    return r ? Object.values(r)[0] : null;
  }
  /** Décode les colonnes JSON / booléennes d'une ligne lue en SQL brut. */
  decode(tableName, row) {
    if (!row) return row;
    const d = this.def(tableName);
    for (const c of d.json) {
      if (typeof row[c] === "string") {
        try {
          row[c] = JSON.parse(row[c]);
        } catch {
          row[c] = null;
        }
      }
    }
    for (const c of d.bool) row[c] = row[c] === 1 || row[c] === true || row[c] === "1";
    if ("deleted" in row) row.deleted = row.deleted === 1 || row.deleted === true;
    for (const k of ["created_at", "updated_at"]) if (row[k] !== void 0 && row[k] !== null) row[k] = Number(row[k]);
    return row;
  }
  decodeAll(tableName, rows) {
    return rows.map((r) => this.decode(tableName, r));
  }
  async get(tableName, id2) {
    if (!id2) return null;
    const r = await this.one(`SELECT * FROM ${q(tableName)} WHERE id = ? AND deleted = 0`, [id2]);
    return this.decode(tableName, r);
  }
  /**
   * Recherche simple : where = { col: valeur | [valeurs] | null }.
   * opts = { order: 'created_at DESC', limit: 100, offset: 0, withDeleted: false }
   */
  async find(tableName, where = {}, opts = {}) {
    const d = this.def(tableName);
    const cond = [];
    const params = [];
    if (d.replicate && !opts.withDeleted) cond.push("deleted = 0");
    for (const [k, v] of Object.entries(where)) {
      if (!d.columns.includes(k)) throw new Error(`colonne inconnue ${tableName}.${k}`);
      if (v === null) cond.push(`${q(k)} IS NULL`);
      else if (Array.isArray(v)) {
        if (!v.length) return [];
        cond.push(`${q(k)} IN (${v.map(() => "?").join(",")})`);
        params.push(...v);
      } else {
        cond.push(`${q(k)} = ?`);
        params.push(v);
      }
    }
    let sql = `SELECT * FROM ${q(tableName)}${cond.length ? " WHERE " + cond.join(" AND ") : ""}`;
    if (opts.order) {
      const parts = String(opts.order).split(",").map((p) => {
        const [col, dir] = p.trim().split(/\s+/);
        if (!d.columns.includes(col)) throw new Error(`tri inconnu ${col}`);
        return `${q(col)} ${String(dir || "ASC").toUpperCase() === "DESC" ? "DESC" : "ASC"}`;
      });
      sql += " ORDER BY " + parts.join(", ");
    }
    if (opts.limit) sql += ` LIMIT ${Math.max(1, Math.min(5e3, opts.limit | 0))}`;
    if (opts.offset) sql += ` OFFSET ${Math.max(0, opts.offset | 0)}`;
    return this.decodeAll(tableName, await this.query(sql, params));
  }
  async findOne(tableName, where, opts = {}) {
    return (await this.find(tableName, where, { ...opts, limit: 1 }))[0] || null;
  }
  // ---- écritures -------------------------------------------------------------------------
  encodeRow(d, row) {
    const out = {};
    for (const [k, v] of Object.entries(row)) {
      if (!d.columns.includes(k)) throw new Error(`colonne inconnue ${d.name}.${k}`);
      if (d.json.includes(k)) out[k] = v === null || v === void 0 ? null : JSON.stringify(v);
      else if (typeof v === "boolean") out[k] = v ? 1 : 0;
      else if (v !== null && typeof v === "object") throw new Error(`${d.name}.${k} : objet non déclaré en json`);
      else out[k] = v === void 0 ? null : v;
    }
    return out;
  }
  async rawInsert(d, row) {
    const enc = this.encodeRow(d, row);
    const cols = Object.keys(enc);
    await this.db.execute(`INSERT INTO ${q(d.name)} (${cols.map(q).join(",")}) VALUES (${cols.map(() => "?").join(",")})`, cols.map((c) => enc[c]));
  }
  /** Insère et renvoie la ligne complète (id généré). */
  async insert(tableName, row) {
    const d = this.def(tableName);
    if (!d.replicate) {
      await this.rawInsert(d, row);
      return row;
    }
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
  async update(tableName, id2, patch, guard = null) {
    const d = this.def(tableName);
    const t = this.now();
    const enc = this.encodeRow(d, { ...patch, updated_at: t });
    delete enc.id;
    delete enc.created_at;
    delete enc.origin;
    const sets = Object.keys(enc).map((c) => `${q(c)} = ?`);
    const params = Object.values(enc);
    const cond = ["id = ?", "deleted = 0"];
    params.push(id2);
    if (guard) for (const [k, v] of Object.entries(guard)) {
      if (!d.columns.includes(k)) throw new Error(`colonne inconnue ${tableName}.${k}`);
      if (v === null) cond.push(`${q(k)} IS NULL`);
      else {
        cond.push(`${q(k)} = ?`);
        params.push(typeof v === "boolean" ? v ? 1 : 0 : v);
      }
    }
    const res = await this.db.execute(`UPDATE ${q(tableName)} SET ${sets.join(", ")} WHERE ${cond.join(" AND ")}`, params);
    if (!res || !res.affectedRows) return null;
    if (d.replicate) await this.logChange(d, id2);
    return this.get(tableName, id2);
  }
  /** Suppression douce (répliquée). */
  async remove(tableName, id2) {
    const d = this.def(tableName);
    const res = await this.db.execute(`UPDATE ${q(tableName)} SET deleted = 1, updated_at = ? WHERE id = ? AND deleted = 0`, [this.now(), id2]);
    if (res && res.affectedRows && d.replicate) await this.logChange(d, id2);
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
  async logChange(d, id2, origin = this.origin) {
    const row = await this.one(`SELECT * FROM ${q(d.name)} WHERE id = ?`, [id2]);
    if (!row) return;
    for (const k of Object.keys(row)) if (typeof row[k] === "bigint") row[k] = Number(row[k]);
    await this.db.execute(
      "INSERT INTO orion_changes (tbl, pk, data, origin, at) VALUES (?, ?, ?, ?, ?)",
      [d.name, id2, JSON.stringify(row), origin, this.now()]
    );
    for (const fn of this.listeners) {
      try {
        fn(d.name, row);
      } catch {
      }
    }
  }
  onChange(fn) {
    this.listeners.push(fn);
  }
  /** Changements locaux postérieurs à seq, hors ceux reçus de `excludeOrigin`. */
  async changesSince(seq, excludeOrigin, limit = 500) {
    const rows = await this.query(
      "SELECT seq, tbl, pk, data, origin FROM orion_changes WHERE seq > ? AND origin <> ? ORDER BY seq LIMIT ?",
      [Number(seq) || 0, excludeOrigin, limit]
    );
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
    const sets = cols.filter((c) => c !== "id").map((c) => `${q(c)} = VALUES(${q(c)})`);
    try {
      await this.db.execute(
        `INSERT INTO ${q(d.name)} (${cols.map(q).join(",")}) VALUES (${cols.map(() => "?").join(",")}) ON DUPLICATE KEY UPDATE ${sets.join(", ")}`,
        cols.map((c) => row[c])
      );
    } catch (e) {
      if (String(e && e.code || e).includes("DUP")) return false;
      throw e;
    }
    await this.logChange(d, change.pk, remoteOrigin);
    return true;
  }
  // ---- numérotation lisible (DOS-2026-0042) ------------------------------------------------
  /** FiveM produit des numéros impairs, le VPS des pairs : jamais de doublon, même hors ligne. */
  async nextNumber(prefix, year = new Date(this.now()).getFullYear()) {
    const key = `${prefix}-${year}`;
    const v = await withLock("counter:" + key, async () => {
      await this.db.execute("INSERT INTO orion_counters (prefix, value) VALUES (?, 1) ON DUPLICATE KEY UPDATE value = value + 1", [key]);
      return Number(await this.scalar("SELECT value FROM orion_counters WHERE prefix = ?", [key])) || 1;
    });
    const n = this.origin === "vps" ? v * 2 : v * 2 - 1;
    return `${prefix}-${year}-${String(n).padStart(4, "0")}`;
  }
  // ---- petit stockage clé/valeur local -------------------------------------------------------
  async kvGet(k) {
    const v = await this.scalar("SELECT v FROM orion_kv WHERE k = ?", [k]);
    try {
      return v === null ? null : JSON.parse(v);
    } catch {
      return null;
    }
  }
  async kvSet(k, v) {
    await this.db.execute("INSERT INTO orion_kv (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)", [k, JSON.stringify(v)]);
  }
};

// core/lib/roles.js
var MCCA_PERMS = [
  "view",
  "freeze",
  "logs",
  "tax",
  "taxAdmin",
  "taxWaive",
  "docs",
  "assoc",
  "redress",
  "comms",
  "cases",
  "subsidies",
  "analyzer",
  "bank",
  "investigations",
  "reports",
  "controls",
  "budget",
  "agenda",
  "notes",
  "manage"
];
function computeRole(ch, cfg, jobOf) {
  if (!ch) return null;
  const job = ch.job || "";
  const gradeName = ch.grade_name || "";
  const gradeLabel = ch.grade_label || "";
  const role = {
    identifier: ch.identifier,
    name: `${ch.firstname || ""} ${ch.lastname || ""}`.trim() || ch.identifier,
    job,
    grade: Number(ch.grade) || 0,
    gradeName,
    gradeLabel,
    citizen: true,
    boss: null,
    service: null,
    mcca: false,
    governor: false,
    judge: false,
    admin: false,
    perms: {}
  };
  const gov = cfg.Gov || {};
  if (job === (gov.job || "gouvernement")) {
    for (const [sid, svc] of Object.entries(cfg.Services || {})) {
      const g = svc.grades && svc.grades[gradeName];
      if (g) {
        const perms = expandPerms(g.perms || {}, !!svc.mcca);
        role.service = { id: sid, label: svc.label || sid, mcca: !!svc.mcca, gradeLabel: g.label || gradeLabel, perms };
        if (svc.mcca) {
          role.mcca = true;
          role.perms = perms;
        }
        break;
      }
    }
  }
  const gv = cfg.Governor || {};
  if (job === (gv.job || "gouvernement")) {
    const names = (gv.grades || []).map(fold);
    const key = fold(gv.matchLabel || "gouverneur");
    if (names.includes(fold(gradeName)) || key && (fold(gradeName).includes(key) || fold(gradeLabel).includes(key))) {
      role.governor = true;
      role.perms = Object.fromEntries(MCCA_PERMS.map((p) => [p, true]));
    }
  }
  for (const j of cfg.Judges || []) {
    if (job === j.job && (!j.grades || j.grades.includes(gradeName))) role.judge = true;
  }
  const adminGroups = cfg.Admins && cfg.Admins.groups || { admin: true, superadmin: true };
  if (ch.group_name && adminGroups[ch.group_name]) role.admin = true;
  const biz = cfg.Business || {};
  if (job && !(biz.ignored || {})[job] && !(biz.exempt || {})[job]) {
    const j = jobOf(job);
    if (j && isBossGrade(j, role.grade, gradeName, gradeLabel, biz)) role.boss = { job, label: j.label || job };
  }
  return role;
}
function expandPerms(perms, isMcca) {
  if (perms.all) return Object.fromEntries((isMcca ? MCCA_PERMS : Object.keys(perms)).map((p) => [p, true]));
  return { ...perms };
}
function isBossGrade(job, grade, gradeName, gradeLabel, biz) {
  const grades = (job.grades || []).map((g) => Number(g.grade)).filter(Number.isFinite);
  const uniq = [...new Set(grades)].sort((a, b) => b - a);
  const top = uniq.slice(0, Math.max(1, Number(biz.bossGrades) || 2));
  if (top.includes(Number(grade))) return true;
  const extra = [...biz.bossGradeNames || [], ...biz.coBossGrades || []].map(fold);
  return extra.includes(fold(gradeName)) || extra.includes(fold(gradeLabel));
}
function has(role, need) {
  if (!role) return false;
  if (!need || need === "any" || need === "citizen") return true;
  if (Array.isArray(need)) return need.some((n) => has(role, n));
  if (need === "boss") return !!role.boss;
  if (need === "gov") return !!role.service || role.governor;
  if (need === "mcca") return role.mcca || role.governor;
  if (need.startsWith("mcca.")) return role.governor || role.mcca && !!role.perms[need.slice(5)];
  if (need.startsWith("service.")) {
    const p = need.slice(8);
    return role.governor || !!role.service && !!role.service.perms[p];
  }
  if (need === "governor") return role.governor;
  if (need === "judge") return role.judge;
  if (need === "admin") return role.admin;
  if (need === "staff") return role.mcca || role.judge || role.governor;
  return false;
}

// core/lib/actions.js
var MAX_ATTEMPTS = 5;
function createActions(core2) {
  const { store } = core2;
  const doneHandlers = /* @__PURE__ */ new Map();
  const api = {
    /**
     * @param {string} kind     'money.debit' | 'money.credit' | 'money.transfer' | 'seizure.collect' | 'seizure.release' | 'notify' | 'phone.broadcast'
     * @param {object} payload  données de l'action (voir contrat)
     * @param {object} opts     { dedupe, refType, refId }
     */
    async enqueue(kind, payload, { dedupe = null, refType = null, refId = null } = {}) {
      if (dedupe) {
        const ex = await store.findOne("orion_fivem_actions", { dedupe }, { withDeleted: true });
        if (ex) return ex;
      }
      const row = await store.insert("orion_fivem_actions", { kind, payload, dedupe, status: "pending", ref_type: refType, ref_id: refId });
      if (core2.game.canExecute) setTimeout(() => api.run().catch(() => {
      }), 0);
      return row;
    },
    /** Réagir quand une action d'un type est terminée (côté FiveM) : fn(action, result). */
    onDone(kind, fn) {
      doneHandlers.set(kind, [...doneHandlers.get(kind) || [], fn]);
    },
    onFailed(kind, fn) {
      doneHandlers.set("!" + kind, [...doneHandlers.get("!" + kind) || [], fn]);
    },
    async run() {
      if (!core2.game.canExecute) return;
      const rows = await store.find("orion_fivem_actions", { status: "pending" }, { order: "created_at ASC", limit: 50 });
      for (const a of rows) {
        const claimed = await store.update("orion_fivem_actions", a.id, { status: "running", attempts: (a.attempts || 0) + 1 }, { status: "pending" });
        if (!claimed) continue;
        let res;
        try {
          res = await core2.game.executeAction({ id: a.id, kind: a.kind, payload: a.payload });
        } catch (e) {
          res = { ok: false, error: String(e && e.message || e), retry: true };
        }
        if (res && res.ok) {
          await store.update("orion_fivem_actions", a.id, { status: "done", result: res.result ?? null, error: null, done_at: core2.now() });
          for (const fn of doneHandlers.get(a.kind) || []) {
            try {
              await fn(a, res.result ?? null);
            } catch (e) {
              core2.log.error(`[orion] action ${a.kind} terminée, suite : ${e && e.stack || e}`);
            }
          }
        } else {
          const retry = res && res.retry && claimed.attempts < MAX_ATTEMPTS;
          await store.update("orion_fivem_actions", a.id, { status: retry ? "pending" : "failed", error: String(res && res.error || "échec").slice(0, 500) });
          if (!retry) for (const fn of doneHandlers.get("!" + a.kind) || []) {
            try {
              await fn(a, res && res.error);
            } catch (e) {
              core2.log.error(`[orion] action ${a.kind} échouée, suite : ${e && e.stack || e}`);
            }
          }
        }
      }
    }
  };
  core2.every("actions", 5e3, () => api.run(), "fivem");
  core2.every("actions-recover", 6e4, async () => {
    const stale = await store.query("SELECT id FROM orion_fivem_actions WHERE status = 'running' AND updated_at < ? AND deleted = 0", [core2.now() - 12e4]);
    for (const r of stale) await store.update("orion_fivem_actions", r.id, { status: "pending" }, { status: "running" });
  }, "fivem");
  return api;
}

// core/lib/sync.js
var BATCH = 500;
function createSync(core2) {
  const { store } = core2;
  const state = { online: false, lastOk: 0, lastError: "", enabled: false };
  return {
    state,
    /** Côté FiveM : un cycle de synchro. transport(body) => Promise<réponse JSON> (signée HMAC par l'hôte). */
    async push(transport) {
      state.enabled = true;
      let sentSeq = Number(await store.kvGet("sync.sent")) || 0;
      let recvCursor = Number(await store.kvGet("sync.recv")) || 0;
      for (let round = 0; round < 20; round++) {
        const changes = await store.changesSince(sentSeq, "vps", BATCH);
        let res;
        try {
          res = await transport({ cursor: recvCursor, changes: changes.map(({ tbl, pk, data }) => ({ tbl, pk, data })) });
        } catch (e) {
          state.online = false;
          state.lastError = String(e && e.message || e);
          return false;
        }
        if (!res || res.error) {
          state.online = false;
          state.lastError = res ? res.error : "réponse vide";
          return false;
        }
        if (changes.length) {
          sentSeq = changes[changes.length - 1].seq;
          await store.kvSet("sync.sent", sentSeq);
        }
        for (const c of res.changes || []) await store.applyRemote(c, "vps");
        if (res.cursor !== void 0) {
          recvCursor = Number(res.cursor) || recvCursor;
          await store.kvSet("sync.recv", recvCursor);
        }
        state.online = true;
        state.lastOk = core2.now();
        state.lastError = "";
        if (changes.length < BATCH && !res.more) break;
      }
      await core2.emit("synced", {});
      return true;
    },
    /** Côté VPS : traite un lot reçu de FiveM. */
    async handle(body) {
      const incoming = Array.isArray(body && body.changes) ? body.changes.slice(0, BATCH) : [];
      for (const c of incoming) await store.applyRemote(c, "fivem");
      const out = await store.changesSince(Number(body && body.cursor) || 0, "fivem", BATCH);
      state.online = true;
      state.lastOk = core2.now();
      if (incoming.length) await core2.emit("synced", {});
      return {
        changes: out.map(({ tbl, pk, data }) => ({ tbl, pk, data })),
        cursor: out.length ? out[out.length - 1].seq : Number(body && body.cursor) || 0,
        more: out.length === BATCH
      };
    },
    /** Purge du journal déjà synchronisé (garde 14 jours). */
    async prune() {
      await store.db.execute("DELETE FROM orion_changes WHERE at < ?", [core2.now() - 14 * 864e5]);
    }
  };
}

// core/lib/snapshot-game.js
function snapshotGame(store) {
  const char = (r) => r && { ...r, grade: Number(r.grade) || 0, bank: Number(r.bank) || 0, cash: Number(r.cash) || 0, online: false };
  return {
    canExecute: false,
    async getCharacter(identifier) {
      return char(await store.findOne("orion_game_characters", { identifier }));
    },
    async searchCharacters(text, limit = 25) {
      const t = `%${String(text || "").replace(/[%_]/g, "")}%`;
      const rows = await store.query(
        `SELECT * FROM orion_game_characters WHERE deleted = 0 AND (CONCAT(firstname, ' ', lastname) LIKE ? OR identifier LIKE ? OR phone LIKE ?) ORDER BY lastname LIMIT ?`,
        [t, t, t, Math.min(100, limit)]
      );
      return rows.map(char);
    },
    async listJobs() {
      return (await store.find("orion_game_jobs", {}, { order: "label" })).map((j) => ({ ...j, society_balance: j.society_balance === null ? null : Number(j.society_balance) }));
    },
    async listEmployees(job) {
      return (await store.find("orion_game_characters", { job }, { order: "grade DESC" })).map(char);
    },
    async bankTx(ownerType, ownerId, since = 0) {
      return (await store.query(
        "SELECT at, amount, label, kind, counterparty FROM orion_game_bank_tx WHERE deleted = 0 AND owner_type = ? AND owner_id = ? AND at >= ? ORDER BY at",
        [ownerType, ownerId, since]
      )).map((r) => ({ ...r, at: Number(r.at), amount: Number(r.amount) }));
    },
    async isOnline() {
      return false;
    },
    async executeAction() {
      return { ok: false, error: "Serveur de jeu hors ligne", retry: true };
    },
    fold
  };
}
function startSnapshots(core2, live) {
  const { store } = core2;
  const same = (a, b, keys) => keys.every((k) => String(a[k] ?? "") === String(b[k] ?? ""));
  async function snapJobs() {
    const jobs = await live.listJobs();
    const cur = new Map((await store.find("orion_game_jobs", {})).map((j) => [j.name, j]));
    for (const j of jobs) {
      const row = { name: j.name, label: j.label || j.name, grades: j.grades || [], society_balance: j.society_balance ?? null, employees: j.employees || 0 };
      const c = cur.get(j.name);
      if (c && same(c, row, ["label", "society_balance", "employees"]) && JSON.stringify(c.grades) === JSON.stringify(row.grades)) continue;
      await store.upsertBy("orion_game_jobs", { name: j.name }, { ...row, snap_at: core2.now() });
    }
  }
  const KEYS = ["firstname", "lastname", "dob", "sex", "phone", "job", "grade", "grade_name", "grade_label", "group_name", "bank", "cash"];
  async function snapCharacters() {
    const list2 = await live.listCharacters();
    const cur = new Map((await store.find("orion_game_characters", {})).map((c) => [c.identifier, c]));
    for (const ch of list2) {
      const c = cur.get(ch.identifier);
      const row = Object.fromEntries(KEYS.map((k) => [k, ch[k] ?? (k === "grade" || k === "bank" || k === "cash" ? 0 : "")]));
      if (c && same(c, row, KEYS)) continue;
      await store.upsertBy("orion_game_characters", { identifier: ch.identifier }, { ...row, snap_at: core2.now() });
    }
  }
  async function snapBank() {
    const since = Number(await store.kvGet("snap.bank")) || core2.now() - 30 * 864e5;
    const rows = await live.bankTxSince(since);
    let max = since;
    for (const r of rows) {
      const exists = await store.findOne("orion_game_bank_tx", { src_key: r.src_key });
      if (!exists) await store.insert("orion_game_bank_tx", r);
      if (r.at > max) max = r.at;
    }
    await store.kvSet("snap.bank", max);
  }
  core2.refreshCharacter = async (identifier) => {
    const ch = await live.getCharacter(identifier);
    if (!ch) return;
    const row = Object.fromEntries(KEYS.map((k) => [k, ch[k] ?? (k === "grade" || k === "bank" || k === "cash" ? 0 : "")]));
    const c = await store.findOne("orion_game_characters", { identifier });
    if (!c || !same(c, row, KEYS)) await store.upsertBy("orion_game_characters", { identifier }, { ...row, snap_at: core2.now() });
  };
  const intervalMs = (Number(core2.cfg("WebBridge.SnapshotIntervalSec", 300)) || 300) * 1e3;
  core2.every("snap-jobs", intervalMs, snapJobs, "fivem");
  core2.every("snap-characters", intervalMs, snapCharacters, "fivem");
  core2.every("snap-bank", intervalMs, snapBank, "fivem");
  return { snapJobs, snapCharacters, snapBank };
}

// core/modules/base/index.js
var import_node_crypto = __toESM(require("node:crypto"), 1);

// core/lib/validate.js
var CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
function str(v, max = 200, { required = false, label = "Champ", multiline = false } = {}) {
  if (v === void 0 || v === null) v = "";
  if (typeof v === "number") v = String(v);
  if (typeof v !== "string") fail(`${label} invalide.`);
  let s = v.replace(CTRL, "");
  if (!multiline) s = s.replace(/[\r\n\t]+/g, " ");
  s = s.trim().slice(0, max);
  if (required && !s) fail(`${label} obligatoire.`);
  return s;
}
function id(v, label = "Identifiant") {
  if (typeof v !== "string" || !/^[0-9A-Za-z_:.-]{1,64}$/.test(v)) fail(`${label} invalide.`);
  return v;
}

// core/modules/base/index.js
function hashPassword(password) {
  const salt = import_node_crypto.default.randomBytes(16).toString("hex");
  const hash = import_node_crypto.default.scryptSync(password, salt, 32).toString("hex");
  return `scrypt$${salt}$${hash}`;
}
function checkPassword(password, stored) {
  const [algo, salt, hash] = String(stored || "").split("$");
  if (algo !== "scrypt" || !salt || !hash) return false;
  const h = import_node_crypto.default.scryptSync(String(password), salt, 32);
  const ref = Buffer.from(hash, "hex");
  return ref.length === h.length && import_node_crypto.default.timingSafeEqual(ref, h);
}
function publicRole(role) {
  return {
    identifier: role.identifier,
    name: role.name,
    job: role.job,
    gradeLabel: role.gradeLabel,
    citizen: true,
    boss: role.boss,
    governor: role.governor,
    judge: role.judge,
    admin: role.admin,
    mcca: role.mcca,
    service: role.service ? { id: role.service.id, label: role.service.label, mcca: role.service.mcca, gradeLabel: role.service.gradeLabel, perms: role.service.perms } : null,
    perms: role.perms
  };
}
async function register(core2) {
  const { store } = core2;
  core2.ensureAccount = async (role) => {
    let acc = await store.findOne("orion_accounts", { identifier: role.identifier });
    if (acc) {
      if (acc.name !== role.name || core2.now() - (acc.last_seen || 0) > 36e5) {
        acc = await store.update("orion_accounts", acc.id, { name: role.name, last_seen: core2.now() }) || acc;
      }
      return acc;
    }
    const base = fold(role.name).replace(/[^a-z0-9]+/g, ".").replace(/^\.+|\.+$/g, "").slice(0, 30) || "citoyen";
    let handle = base;
    for (let i = 2; await store.findOne("orion_accounts", { handle }, { withDeleted: true }); i++) handle = `${base}${i}`;
    acc = await store.insert("orion_accounts", { identifier: role.identifier, handle, name: role.name, last_seen: core2.now(), prefs: {} });
    await core2.audit({ identifier: role.identifier, device: "system", role }, "account_create", { target: role.name, details: `Compte ${handle} créé automatiquement` });
    return acc;
  };
  core2.rpc("session.open", { need: "any" }, async (ctx) => {
    const acc = await core2.ensureAccount(ctx.role);
    const unread = Number(await store.scalar("SELECT COUNT(*) FROM orion_notifications WHERE identifier = ? AND read_at IS NULL AND deleted = 0", [ctx.identifier])) || 0;
    return {
      account: { handle: acc.handle, name: acc.name, webAccess: !!acc.web_hash, prefs: acc.prefs || {} },
      role: publicRole(ctx.role),
      device: ctx.device,
      post: ctx.postLabel || null,
      network: core2.networkStatus ? core2.networkStatus() : { mode: core2.origin === "vps" ? "web" : "local" },
      unread,
      branding: core2.cfg("Branding", {})
    };
  });
  core2.rpc("notifications.list", { need: "any" }, async (ctx) => store.find("orion_notifications", { identifier: ctx.identifier }, { order: "created_at DESC", limit: 50 }));
  core2.rpc("notifications.read", { need: "any" }, async (ctx, p) => {
    if (p.all) {
      const rows = await store.find("orion_notifications", { identifier: ctx.identifier, read_at: null });
      for (const r of rows) await store.update("orion_notifications", r.id, { read_at: core2.now() });
      return { ok: true };
    }
    const n = await store.get("orion_notifications", id(p.id));
    if (!n || n.identifier !== ctx.identifier) core2.fail("Notification introuvable.");
    await store.update("orion_notifications", n.id, { read_at: core2.now() });
    return { ok: true };
  });
  core2.rpc("account.prefs", { need: "any" }, async (ctx, p) => {
    const acc = await core2.ensureAccount(ctx.role);
    const prefs = { ...acc.prefs || {} };
    for (const k of ["theme", "wallpaper", "compact", "sound"]) if (k in (p || {})) prefs[k] = str(String(p[k]), 40);
    await store.update("orion_accounts", acc.id, { prefs });
    return prefs;
  });
  core2.rpc("account.setWebPassword", { need: "any", devices: ["pc", "tablet"] }, async (ctx, p) => {
    const pw = typeof p.password === "string" ? p.password : "";
    if (pw.length < 8 || pw.length > 100) core2.fail("Mot de passe : 8 à 100 caractères.");
    const acc = await core2.ensureAccount(ctx.role);
    await store.update("orion_accounts", acc.id, { web_hash: hashPassword(pw), token_version: (acc.token_version || 0) + 1 });
    await core2.audit(ctx, "account_web_password", { target: acc.handle });
    return { handle: acc.handle };
  });
  core2.rpc("account.revokeWeb", { need: "any" }, async (ctx) => {
    const acc = await core2.ensureAccount(ctx.role);
    await store.update("orion_accounts", acc.id, { web_hash: null, token_version: (acc.token_version || 0) + 1 });
    await core2.audit(ctx, "account_web_revoke", { target: acc.handle });
    return { ok: true };
  });
  core2.webLogin = async (handle, password) => {
    const acc = await store.findOne("orion_accounts", { handle: str(handle, 40).toLowerCase() });
    if (!acc || !acc.web_hash || !checkPassword(password, acc.web_hash)) return null;
    return acc;
  };
  core2.rpc("audit.list", { need: "mcca.logs", devices: ["pc", "web"] }, async (ctx, p) => {
    const where = [];
    const params = [];
    if (p.action) {
      where.push("action = ?");
      params.push(str(p.action, 60));
    }
    if (p.actor) {
      where.push("actor_identifier = ?");
      params.push(str(p.actor, 100));
    }
    if (p.q) {
      const t = `%${str(p.q, 60)}%`;
      where.push("(target LIKE ? OR details LIKE ? OR actor_name LIKE ?)");
      params.push(t, t, t);
    }
    const rows = await store.query(`SELECT * FROM orion_audit_log WHERE deleted = 0${where.length ? " AND " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 300`, params);
    return store.decodeAll("orion_audit_log", rows);
  });
  core2.rpc("people.search", { need: "gov" }, async (ctx, p) => {
    const q2 = str(p.q, 60);
    if (q2.length < 2) return [];
    const rows = await core2.game.searchCharacters(q2, 25);
    return rows.map((c) => ({ identifier: c.identifier, name: `${c.firstname} ${c.lastname}`.trim(), job: c.job, dob: c.dob }));
  });
  core2.rpc("jobs.list", { need: "any" }, async () => {
    const jobs = await core2.jobs();
    return [...jobs.values()].map((j) => ({ name: j.name, label: j.label }));
  });
  core2.every("notif-prune", 36e5, async () => {
    await store.db.execute("DELETE FROM orion_notifications WHERE created_at < ? AND read_at IS NOT NULL", [core2.now() - 60 * core2.DAY]);
  });
  core2.every("changes-prune", 6 * 36e5, () => core2.sync.prune());
}

// core/modules/fiscal/index.js
async function register2(core2) {
}

// core/modules/justice/index.js
async function register3(core2) {
}

// core/modules/citizen/index.js
async function register4(core2) {
}

// core/modules/analyzer/index.js
async function register5(core2) {
}

// core/modules/mcca/index.js
async function register6(core2) {
}

// core/modules/devices/index.js
async function register7(core2) {
}

// core/modules/index.js
var MODULES = [register, register3, register2, register4, register5, register6, register7];

// core/index.js
var DEVICES = ["pc", "tablet", "web"];
function createCore({ db, game, origin, config, log = console, now = () => Date.now() }) {
  const store = new Store(db, origin, now);
  const core2 = {
    origin,
    store,
    log,
    now,
    config: config || {},
    game: game || snapshotGame(store),
    methods: /* @__PURE__ */ new Map(),
    timers: [],
    hooks: /* @__PURE__ */ new Map(),
    DAY,
    fail,
    OrionError,
    withLock
  };
  core2.cfg = (path, fallback) => {
    let v = core2.config;
    for (const k of String(path).split(".")) {
      if (v == null) break;
      v = v[k];
    }
    return v === void 0 || v === null ? fallback : v;
  };
  core2.reloadConfig = async () => {
    if (origin === "fivem") {
      await store.upsertBy("orion_settings", { k: "config" }, { v: core2.config });
    } else {
      const row = await store.findOne("orion_settings", { k: "config" });
      if (row && row.v) core2.config = row.v;
    }
  };
  const jobsCache = { at: 0, map: /* @__PURE__ */ new Map() };
  core2.jobs = async (force = false) => {
    if (force || now() - jobsCache.at > 6e4) {
      const list2 = await core2.game.listJobs();
      jobsCache.map = new Map(list2.map((j) => [j.name, j]));
      jobsCache.at = now();
    }
    return jobsCache.map;
  };
  core2.roleOf = async (identifier) => {
    if (!identifier) return null;
    const ch = await core2.game.getCharacter(identifier);
    if (!ch) return null;
    const jobs = await core2.jobs();
    return computeRole(ch, core2.config, (name) => jobs.get(name) || null);
  };
  core2.has = has;
  core2.rpc = (name, spec, handler) => {
    if (core2.methods.has(name)) throw new Error(`méthode déjà déclarée : ${name}`);
    core2.methods.set(name, { name, need: spec.need ?? "any", devices: spec.devices || DEVICES, rate: spec.rate || 30, handler });
  };
  const hits = /* @__PURE__ */ new Map();
  core2.call = async (ctx, name, params) => {
    const m = core2.methods.get(name);
    if (!m) return { error: "Fonction inconnue." };
    try {
      if (!ctx || !ctx.identifier) return { error: "Session invalide.", code: "auth" };
      if (ctx.device !== "system" && !m.devices.includes(ctx.device)) {
        return { error: ctx.device === "tablet" ? "Disponible uniquement sur un poste Orion OS." : "Non disponible sur cet appareil.", code: "device" };
      }
      const key = ctx.identifier;
      const t = now();
      let h = hits.get(key);
      if (!h || t - h.start > 1e4) {
        h = { start: t, n: 0 };
        hits.set(key, h);
      }
      if (++h.n > 120) return { error: "Trop de requêtes, patientez quelques secondes.", code: "rate" };
      const role = ctx.device === "system" ? ctx.role : await core2.roleOf(ctx.identifier);
      if (!role) return { error: "Personnage introuvable.", code: "auth" };
      if (!has(role, m.need)) return { error: "Accès refusé.", code: "forbidden" };
      const data = await m.handler({ ...ctx, role }, params && typeof params === "object" ? params : {});
      return { data: data === void 0 ? null : data };
    } catch (e) {
      if (e && e.expose) return { error: e.message, code: e.code };
      log.error(`[orion] ${name} : ${e && e.stack || e}`);
      return { error: "Erreur serveur.", code: "server" };
    }
  };
  core2.on = (event, fn) => {
    if (!core2.hooks.has(event)) core2.hooks.set(event, []);
    core2.hooks.get(event).push(fn);
  };
  core2.emit = async (event, payload) => {
    for (const fn of core2.hooks.get(event) || []) {
      try {
        await fn(payload);
      } catch (e) {
        log.error(`[orion] événement ${event} : ${e && e.stack || e}`);
      }
    }
  };
  core2.audit = async (ctx, action, { target = "", details = "", refType = null, refId = null } = {}) => {
    const r = ctx && ctx.role;
    await store.insert("orion_audit_log", {
      actor_identifier: ctx && ctx.identifier || "system",
      actor_name: r ? r.name : "Système",
      actor_grade: r ? r.governor ? "Gouverneur" : r.service && r.service.gradeLabel || r.gradeLabel || "" : "auto",
      device: ctx && ctx.device || "system",
      action: String(action).slice(0, 60),
      target: String(target || "").slice(0, 200),
      details: String(details || "").slice(0, 1e3),
      ref_type: refType,
      ref_id: refId
    });
    await core2.emit("audit", { ctx, action, target, details, refType, refId });
  };
  core2.SYSTEM = { identifier: "system", device: "system", role: { identifier: "system", name: "Système", citizen: true, perms: {}, governor: true, mcca: true } };
  core2.notify = async (identifier, title, body = "", { link = null, sms = false } = {}) => {
    if (!identifier) return;
    await store.insert("orion_notifications", { identifier, title: String(title).slice(0, 150), body: String(body).slice(0, 1e3), link });
    if (sms) await core2.actions.enqueue("notify", { identifier, title, text: body });
  };
  core2.every = (name, ms, fn, where = "both") => {
    if (where !== "both" && where !== origin) return;
    core2.timers.push({ name, ms, fn, last: 0, running: false });
  };
  core2.tick = async () => {
    const t = now();
    for (const tm of core2.timers) {
      if (tm.running || t - tm.last < tm.ms) continue;
      tm.running = true;
      tm.last = t;
      try {
        await tm.fn();
      } catch (e) {
        log.error(`[orion] tâche ${tm.name} : ${e && e.stack || e}`);
      }
      tm.running = false;
    }
  };
  core2.mirror = { resolvers: /* @__PURE__ */ new Map(), register(kind, fn) {
    core2.mirror.resolvers.set(kind, fn);
  } };
  core2.pdf = null;
  core2.actions = createActions(core2);
  core2.sync = createSync(core2);
  core2.init = async () => {
    for (const d of REGISTRY.values()) await db.execute(d.ddl, []);
    await migrateColumns(store);
    await core2.reloadConfig();
    for (const mod of MODULES) await mod(core2);
    if (origin === "fivem" && !await store.kvGet("migrated.jdev_irs")) {
      const legacy = await store.query("SHOW TABLES LIKE 'jdev_irs_%'");
      if (legacy.length) {
        log.info(`reprise des données jdev_irs (${legacy.length} tables)…`);
        await core2.emit("migrate.jdev", { tables: legacy.map((r) => Object.values(r)[0]) });
      }
      await store.kvSet("migrated.jdev_irs", { at: now() });
    }
    await core2.emit("ready", {});
    if (origin === "vps") core2.every("config", 6e4, core2.reloadConfig, "vps");
  };
  return core2;
}
async function migrateColumns(store) {
  for (const d of REGISTRY.values()) {
    const cols = await store.query(`SHOW COLUMNS FROM \`${d.name}\``);
    const have = new Set(cols.map((c) => c.Field));
    const lines = d.ddl.split("\n");
    for (const c of d.columns) {
      if (have.has(c)) continue;
      const line = lines.find((l) => l.trim().startsWith("`" + c + "`"));
      if (line) await store.db.execute(`ALTER TABLE \`${d.name}\` ADD COLUMN ${line.trim().replace(/,$/, "")}`, []);
    }
  }
}

// adapters/fivem/db.js
var ox = () => global.exports.oxmysql;
function call(fn, sql, params) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`délai SQL dépassé : ${sql.slice(0, 120)}`)), 15e3);
    try {
      ox()[fn](sql, params || [], (res, err) => {
        clearTimeout(timer);
        if (err) reject(new Error(String(err)));
        else resolve(res);
      }, global.GetCurrentResourceName());
    } catch (e) {
      clearTimeout(timer);
      reject(e);
    }
  });
}
function createFivemDb() {
  return {
    async query(sql, params = []) {
      const rows = await call("query", sql, params);
      if (rows === null || rows === void 0) throw new Error(`requête SQL en échec : ${sql.slice(0, 120)}`);
      return Array.isArray(rows) ? rows : [];
    },
    async execute(sql, params = []) {
      const res = await call("query", sql, params);
      if (res === null || res === void 0) throw new Error(`requête SQL en échec : ${sql.slice(0, 120)}`);
      return { affectedRows: res.affectedRows || 0, insertId: res.insertId || 0 };
    }
  };
}

// adapters/fivem/game.js
var RES = () => global.GetCurrentResourceName();
function lua(name, ...args) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Lua ${name} : délai dépassé`)), 2e4);
    try {
      global.exports[RES()][name](...args, (res) => {
        clearTimeout(timer);
        resolve(res);
      });
    } catch (e) {
      clearTimeout(timer);
      reject(e);
    }
  });
}
var list = (v) => Array.isArray(v) ? v : v && typeof v === "object" ? Object.values(v) : [];
function createFivemGame() {
  return {
    canExecute: true,
    getCharacter: (identifier) => lua("Orion_GetCharacter", identifier).then((c) => c || null),
    listCharacters: () => lua("Orion_ListCharacters").then(list),
    searchCharacters: (text, limit = 25) => lua("Orion_SearchCharacters", String(text || ""), limit).then(list),
    listJobs: () => lua("Orion_ListJobs").then((jobs) => list(jobs).map((j) => ({ ...j, grades: list(j.grades) }))),
    listEmployees: (job) => lua("Orion_ListEmployees", job).then(list),
    bankTx: (ownerType, ownerId, since = 0) => lua("Orion_BankTx", ownerType, ownerId, since).then(list),
    bankTxSince: (since) => lua("Orion_BankTxSince", since).then(list),
    isOnline: (identifier) => lua("Orion_IsOnline", identifier).then(Boolean),
    /** action = { id, kind, payload } -> { ok, result?, error?, retry? }. Le Lua est idempotent par action.id. */
    executeAction: (action) => lua("Orion_ExecuteAction", action).then((r) => r || { ok: false, error: "pas de réponse", retry: true })
  };
}

// adapters/fivem/entry.js
var RES2 = GetCurrentResourceName();
var sessions = /* @__PURE__ */ new Map();
var core = null;
function luaCall(name, ...args) {
  return new Promise((resolve) => {
    try {
      global.exports[RES2][name](...args, (r) => resolve(r));
    } catch (e) {
      console.error(`[orion_irs] ${name}: ${e}`);
      resolve(null);
    }
  });
}
async function main() {
  const config = await luaCall("Orion_GetConfig");
  const bridge = await luaCall("Orion_GetBridgeConfig") || {};
  config.WebBridge = { ...config.WebBridge || {}, Enabled: !!bridge.Enabled, SyncIntervalSec: bridge.SyncIntervalSec, SnapshotIntervalSec: bridge.SnapshotIntervalSec };
  const game = createFivemGame();
  const c = createCore({
    db: createFivemDb(),
    game,
    origin: "fivem",
    config,
    log: { info: (...a) => console.log("[orion_irs]", ...a), error: (...a) => console.error("^1[orion_irs]^7", ...a), warn: (...a) => console.log("^3[orion_irs]^7", ...a) }
  });
  await c.init();
  core = c;
  global.OrionCore = core;
  startSnapshots(core, game);
  const apiUrl = String(bridge.ApiUrl || "").replace(/\/+$/, "");
  const secret = String(bridge.HmacSecret || "");
  const bridgeOn = !!bridge.Enabled && /^https?:\/\//.test(apiUrl) && secret.length >= 32;
  if (bridge.Enabled && !bridgeOn) core.log.warn("pont web désactivé : ApiUrl (http/https) et HmacSecret (32 caractères min.) requis dans server/bridge_config.lua");
  core.networkStatus = () => ({ mode: bridgeOn ? core.sync.state.online ? "online" : "offline" : "local", lastSync: core.sync.state.lastOk || null });
  function post(path, body) {
    return new Promise((resolve, reject) => {
      const payload = JSON.stringify(body);
      const ts = String(Math.floor(Date.now() / 1e3));
      const sig = import_node_crypto2.default.createHmac("sha256", secret).update(ts + payload).digest("hex");
      const u = new URL(apiUrl + path);
      const lib = u.protocol === "https:" ? import_node_https.default : import_node_http.default;
      const req = lib.request(u, { method: "POST", timeout: 15e3, headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload), "x-ts": ts, "x-sig": sig } }, (res) => {
        let data = "";
        res.setEncoding("utf8");
        res.on("data", (c2) => {
          data += c2;
          if (data.length > 5e7) req.destroy(new Error("réponse trop grande"));
        });
        res.on("end", () => {
          if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
          try {
            resolve(JSON.parse(data));
          } catch {
            reject(new Error("JSON invalide"));
          }
        });
      });
      req.on("timeout", () => req.destroy(new Error("délai dépassé")));
      req.on("error", reject);
      req.end(payload);
    });
  }
  if (bridgeOn) {
    const every = Math.max(10, Number(bridge.SyncIntervalSec) || 30) * 1e3;
    let wasOnline = null;
    core.every("bridge-sync", every, async () => {
      const ok = await core.sync.push((body) => post("/api/orion/fivem/sync", body));
      if (ok !== wasOnline) core.log.info(ok ? "pont web : connecté au VPS." : `pont web : VPS injoignable (${core.sync.state.lastError}), mode autonome.`);
      wasOnline = ok;
    }, "fivem");
  }
  setInterval(() => {
    core.tick().catch((e) => core.log.error(e));
  }, 1e3);
  core.log.info(`prêt (${bridgeOn ? "mode hybride, VPS " + apiUrl : "mode autonome"}).`);
  emit("orion_irs:coreReady");
}
var identifierOf = (src) => {
  try {
    return global.exports[RES2].Orion_GetIdentifier(src) || null;
  } catch {
    return null;
  }
};
var ctxOf = (src) => {
  const s = sessions.get(String(src)) || {};
  return { identifier: identifierOf(src), device: s.device || "tablet", src: Number(src), postId: s.postId || null, postLabel: s.postLabel || null };
};
onNet("orion_irs:rpc", async (reqId, method, params) => {
  const src = global.source;
  if (!core) return emitNet("orion_irs:rpc:res", src, reqId, { error: "Démarrage en cours, réessayez.", code: "starting" });
  const res = await core.call(ctxOf(src), String(method || ""), params);
  emitNet("orion_irs:rpc:res", src, reqId, res);
});
on("playerDropped", () => {
  sessions.delete(String(global.source));
});
global.exports("Orion_SetSession", (src, sess) => {
  if (!sess) sessions.delete(String(src));
  else sessions.set(String(src), { device: sess.device === "pc" ? "pc" : "tablet", postId: sess.postId || null, postLabel: sess.postLabel || null });
});
global.exports("Orion_RoleOf", (identifier, cb) => {
  if (!core) return cb(false);
  core.roleOf(identifier).then((r) => cb(r || false), () => cb(false));
});
global.exports("Orion_Call", (src, method, params, cb) => {
  if (!core) return cb && cb({ error: "Démarrage en cours." });
  core.call(ctxOf(src), method, params).then((r) => cb && cb(r));
});
global.exports("Orion_SystemCall", (method, params, cb) => {
  if (!core) return cb && cb({ error: "Démarrage en cours." });
  core.call({ ...core.SYSTEM }, method, params).then((r) => cb && cb(r));
});
global.exports("Orion_RefreshCharacter", (identifier) => {
  if (core && core.refreshCharacter) core.refreshCharacter(identifier).catch(() => {
  });
});
global.exports("Orion_Status", (cb) => cb(core ? core.networkStatus() : { mode: "starting" }));
setTimeout(() => {
  main().catch((e) => console.error("^1[orion_irs] démarrage impossible :^7", e && e.stack || e));
}, 500);
