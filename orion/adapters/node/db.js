// Adaptateur SQL Node (VPS + tests) : mysql2/promise.
import mysql from 'mysql2/promise';

export function createNodeDb(opts) {
  const pool = mysql.createPool({ waitForConnections: true, connectionLimit: 10, supportBigNumbers: true, bigNumberStrings: false, ...opts });
  return {
    pool,
    async query(sql, params = []) { const [rows] = await pool.query(sql, params); return rows; },
    async execute(sql, params = []) { const [res] = await pool.query(sql, params); return { affectedRows: res.affectedRows || 0, insertId: res.insertId || 0 }; },
    async close() { await pool.end(); },
  };
}
