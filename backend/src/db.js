import mysql from 'mysql2/promise';
export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'db', user: process.env.DB_USER, password: process.env.DB_PASS,
  database: process.env.DB_NAME || 'govtablet', connectionLimit: 10,
});
export async function audit(actor, action, details) {
  await pool.execute('INSERT INTO audit_log (actor, action, details) VALUES (?,?,?)',
    [actor, action, JSON.stringify(details ?? {})]);
}
