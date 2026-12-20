// Adaptateur SQL FiveM : oxmysql (même base que ESX).
const ox = () => global.exports.oxmysql;

function call(fn, sql, params) {
  return new Promise((resolve, reject) => {
    // oxmysql ne rappelle pas toujours en cas d'erreur SQL : délai de garde pour ne jamais bloquer.
    const timer = setTimeout(() => reject(new Error(`délai SQL dépassé : ${sql.slice(0, 120)}`)), 15000);
    try {
      ox()[fn](sql, params || [], (res, err) => {
        clearTimeout(timer);
        if (err) reject(new Error(String(err))); else resolve(res);
      }, global.GetCurrentResourceName());
    } catch (e) { clearTimeout(timer); reject(e); }
  });
}

export function createFivemDb() {
  return {
    async query(sql, params = []) {
      const rows = await call('query', sql, params);
      if (rows === null || rows === undefined) throw new Error(`requête SQL en échec : ${sql.slice(0, 120)}`);
      return Array.isArray(rows) ? rows : [];
    },
    async execute(sql, params = []) {
      const res = await call('query', sql, params);
      if (res === null || res === undefined) throw new Error(`requête SQL en échec : ${sql.slice(0, 120)}`);
      return { affectedRows: res.affectedRows || 0, insertId: res.insertId || 0 };
    },
  };
}
