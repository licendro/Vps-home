import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { DEFAULT_TEMPLATES } from './templates.js';

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'db', user: process.env.DB_USER, password: process.env.DB_PASS,
  database: process.env.DB_NAME || 'govtablet', connectionLimit: 10, charset: 'utf8mb4',
});

export async function audit(actor, action, details) {
  await pool.execute('INSERT INTO audit_log (actor, action, details) VALUES (?,?,?)',
    [actor, action, JSON.stringify(details ?? {})]);
}

const MIGRATIONS = [
  `CREATE TABLE IF NOT EXISTS agents (id INT AUTO_INCREMENT PRIMARY KEY, identifier VARCHAR(64) UNIQUE, username VARCHAR(32) UNIQUE, password_hash VARCHAR(100), grade TINYINT DEFAULT 0, active TINYINT DEFAULT 1, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`,
  `ALTER TABLE agents ADD COLUMN IF NOT EXISTS display_name VARCHAR(100)`,
  `ALTER TABLE agents ADD COLUMN IF NOT EXISTS role_title VARCHAR(64) DEFAULT 'Agent'`,
  `ALTER TABLE agents ADD COLUMN IF NOT EXISTS failed_attempts INT DEFAULT 0`,
  `ALTER TABLE agents ADD COLUMN IF NOT EXISTS locked_until DATETIME NULL`,
  `ALTER TABLE agents ADD COLUMN IF NOT EXISTS token_version INT DEFAULT 0`,
  `ALTER TABLE agents ADD COLUMN IF NOT EXISTS last_login DATETIME NULL`,
  `CREATE TABLE IF NOT EXISTS citizens (id INT AUTO_INCREMENT PRIMARY KEY, identifier VARCHAR(64) UNIQUE, name VARCHAR(100), dob VARCHAR(20), phone VARCHAR(20), INDEX(name))`,
  `CREATE TABLE IF NOT EXISTS records (id INT AUTO_INCREMENT PRIMARY KEY, citizen_id INT, type VARCHAR(16), content TEXT, amount DECIMAL(12,2), author_id INT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX(citizen_id))`,
  `CREATE TABLE IF NOT EXISTS audit_log (id INT AUTO_INCREMENT PRIMARY KEY, actor VARCHAR(64), action VARCHAR(64), details JSON, at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS access_codes (id INT AUTO_INCREMENT PRIMARY KEY, code VARCHAR(32) UNIQUE, grade TINYINT DEFAULT 0, role_title VARCHAR(64) DEFAULT 'Agent', uses_left INT DEFAULT 1, expires_at DATETIME NULL, created_by VARCHAR(32), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS registers (id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(32) UNIQUE, name VARCHAR(100), prefix VARCHAR(10), next_number INT DEFAULT 1, min_grade TINYINT DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS templates (id INT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(48) UNIQUE, name VARCHAR(100), register_slug VARCHAR(32), fields JSON, body MEDIUMTEXT, min_grade TINYINT DEFAULT 0, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP)`,
  `CREATE TABLE IF NOT EXISTS documents (id INT AUTO_INCREMENT PRIMARY KEY, number VARCHAR(32), register_slug VARCHAR(32), template_slug VARCHAR(48), title VARCHAR(200), data JSON, status VARCHAR(16) DEFAULT 'valide', author_id INT, author_name VARCHAR(100), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, INDEX(register_slug), INDEX(created_at))`,
];

const REGISTERS = [
  ['decrets', 'Registre des décrets', 'DEC', 7],
  ['arretes', 'Registre des arrêtés', 'ARR', 5],
  ['etat-civil', "Registre d'état civil", 'EC', 2],
  ['licences', 'Registre des licences et permis', 'LIC', 2],
  ['courriers', 'Registre des courriers officiels', 'CO', 1],
  ['pv', 'Registre des procès-verbaux', 'PV', 1],
];

export async function migrate() {
  for (let i = 0; i < 30; i++) {
    try { await pool.query('SELECT 1'); break; } catch { await new Promise(r => setTimeout(r, 2000)); }
  }
  for (const m of MIGRATIONS) await pool.query(m);
  for (const [slug, name, prefix, g] of REGISTERS)
    await pool.execute('INSERT IGNORE INTO registers (slug,name,prefix,min_grade) VALUES (?,?,?,?)', [slug, name, prefix, g]);
  for (const t of DEFAULT_TEMPLATES)
    await pool.execute('INSERT IGNORE INTO templates (slug,name,register_slug,fields,body,min_grade) VALUES (?,?,?,?,?,?)',
      [t.slug, t.name, t.register, JSON.stringify(t.fields), t.body, t.min_grade ?? 0]);
  const [[{ n }]] = await pool.query('SELECT COUNT(*) n FROM agents WHERE grade >= 10');
  if (!n) {
    const pwd = crypto.randomBytes(9).toString('base64url');
    await pool.execute(`INSERT INTO agents (identifier, username, display_name, password_hash, grade, role_title)
      VALUES ('web:admin','admin','Administrateur',?,10,'Administrateur')
      ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash), grade=10`, [await bcrypt.hash(pwd, 12)]);
    console.log('==================================================');
    console.log(`  COMPTE ADMIN CRÉÉ  ->  identifiant: admin   mot de passe: ${pwd}`);
    console.log('  Change-le dès la première connexion (Mon compte).');
    console.log('==================================================');
  }
}
