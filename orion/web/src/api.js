// Transport unique vers le cœur Orion.
//   En jeu (NUI / DUI / app lb-tablet)  : POST https://<ressource>/rpc  -> client Lua -> serveur (orion_irs:rpc)
//   Sur le site (VPS)                   : POST /api/orion/rpc avec le jeton de session
// Les apps n'utilisent QUE `rpc(method, params)` : jamais de fetch direct.

// Page servie par la ressource (https://cfx-nui-orion_irs/…) : vrai aussi dans une app de tablette (fw-phone, lb-tablet…).
const nuiHost = typeof location !== 'undefined' && String(location.hostname || '').startsWith('cfx-nui-') ? location.hostname.slice(8) : null;
export const inGame = typeof window !== 'undefined' && (typeof window.GetParentResourceName === 'function' || !!nuiHost);
export const resourceName = nuiHost || (inGame ? window.GetParentResourceName() : 'orion_irs');

const TOKEN_KEY = 'orion.token';
export const auth = {
  get token() { try { return sessionStorage.getItem(TOKEN_KEY) || ''; } catch { return ''; } },
  set token(v) { try { if (v) sessionStorage.setItem(TOKEN_KEY, v); else sessionStorage.removeItem(TOKEN_KEY); } catch { /* stockage indisponible */ } },
};
export const webBase = (() => {
  if (inGame) return '';
  const p = location.pathname.replace(/\/[^/]*$/, '');
  return p.replace(/\/$/, '');
})();

export class RpcError extends Error { constructor(message, code) { super(message); this.code = code; } }

const listeners = new Set();
/** Appelé quand une session expire (site web) : le shell revient à l'écran de connexion. */
export const onAuthLost = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

/** Appelle une méthode serveur. Renvoie `data`, ou lève RpcError(message lisible). */
export async function rpc(method, params = {}) {
  let res;
  try {
    if (inGame) {
      const r = await fetch(`https://${resourceName}/rpc`, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify({ method, params }) });
      res = await r.json();
    } else {
      const r = await fetch(`${webBase}/api/orion/rpc`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth.token}` }, body: JSON.stringify({ method, params }),
      });
      if (r.status === 401) { auth.token = ''; listeners.forEach((fn) => fn()); throw new RpcError('Session expirée, reconnectez-vous.', 'auth'); }
      res = await r.json();
    }
  } catch (e) {
    if (e instanceof RpcError) throw e;
    throw new RpcError(inGame ? 'Pas de réponse du serveur.' : 'Serveur injoignable.', 'network');
  }
  if (!res) throw new RpcError('Pas de réponse du serveur.', 'network');
  if (res.error) throw new RpcError(res.error, res.code);
  return res.data;
}

/** Message vers le client Lua (fermer l'interface, etc.). Sans effet sur le site. */
export async function nui(name, data = {}) {
  if (!inGame) return null;
  try {
    const r = await fetch(`https://${resourceName}/${name}`, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8' }, body: JSON.stringify(data) });
    return await r.json();
  } catch { return null; }
}

/** Connexion au site (VPS). */
export async function webLogin(handle, password) {
  const r = await fetch(`${webBase}/api/orion/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ handle, password }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.token) throw new RpcError(j.error || 'Identifiants incorrects.', 'auth');
  auth.token = j.token;
  return j;
}
export function webLogout() { auth.token = ''; listeners.forEach((fn) => fn()); }
