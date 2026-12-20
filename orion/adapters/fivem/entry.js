// Point d'entrée serveur JS de la ressource FiveM orion_irs (bundlé en fivem/orion_irs/server/core.js).
//
// Lua -> JS (exports de cette ressource) :
//   Orion_SetSession(src, { device, postId, postLabel } | nil)   fixe l'appareil de la session (Lua décide après vérifs)
//   Orion_RoleOf(identifier, cb)                                 rôle calculé (ou nil)
//   Orion_Call(src, method, params, cb)                          appel d'une méthode au nom du joueur
//   Orion_SystemCall(method, params, cb)                         appel « système » (tâches Lua internes)
//   Orion_RefreshCharacter(identifier)                           après changement de métier / connexion
//   Orion_Status(cb)                                             état du pont web
// Réseau (client -> serveur) :
//   'orion_irs:rpc' (reqId, method, params)  ->  'orion_irs:rpc:res' (reqId, { data } | { error })
import http from 'node:http';
import https from 'node:https';
import crypto from 'node:crypto';
import { createCore } from '../../core/index.js';
import { startSnapshots } from '../../core/lib/snapshot-game.js';
import { createFivemDb } from './db.js';
import { createFivemGame } from './game.js';

const RES = GetCurrentResourceName();
const sessions = new Map(); // src -> { device, postId, postLabel }
let core = null;

function luaCall(name, ...args) {
  return new Promise((resolve) => {
    try { global.exports[RES][name](...args, (r) => resolve(r)); } catch (e) { console.error(`[orion_irs] ${name}: ${e}`); resolve(null); }
  });
}

async function main() {
  // Config Lua (partagée) + config du pont (serveur uniquement), exposées par server/config_export.lua.
  const config = await luaCall('Orion_GetConfig');
  const bridge = (await luaCall('Orion_GetBridgeConfig')) || {};
  config.WebBridge = { ...(config.WebBridge || {}), Enabled: !!bridge.Enabled, SyncIntervalSec: bridge.SyncIntervalSec, SnapshotIntervalSec: bridge.SnapshotIntervalSec };

  const game = createFivemGame();
  const c = createCore({
    db: createFivemDb(), game, origin: 'fivem', config,
    log: { info: (...a) => console.log('[orion_irs]', ...a), error: (...a) => console.error('^1[orion_irs]^7', ...a), warn: (...a) => console.log('^3[orion_irs]^7', ...a) },
  });
  await c.init();
  core = c;
  global.OrionCore = core;
  startSnapshots(core, game);

  // ---- Pont web (mode hybride) -----------------------------------------------------------
  const apiUrl = String(bridge.ApiUrl || '').replace(/\/+$/, '');
  const secret = String(bridge.HmacSecret || '');
  const bridgeOn = !!bridge.Enabled && /^https?:\/\//.test(apiUrl) && secret.length >= 32;
  if (bridge.Enabled && !bridgeOn) core.log.warn('pont web désactivé : ApiUrl (http/https) et HmacSecret (32 caractères min.) requis dans server/bridge_config.lua');
  core.networkStatus = () => ({ mode: bridgeOn ? (core.sync.state.online ? 'online' : 'offline') : 'local', lastSync: core.sync.state.lastOk || null });

  function post(path, body) {
    return new Promise((resolve, reject) => {
      const payload = JSON.stringify(body);
      const ts = String(Math.floor(Date.now() / 1000));
      const sig = crypto.createHmac('sha256', secret).update(ts + payload).digest('hex');
      const u = new URL(apiUrl + path);
      const lib = u.protocol === 'https:' ? https : http;
      const req = lib.request(u, { method: 'POST', timeout: 15000, headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload), 'x-ts': ts, 'x-sig': sig } }, (res) => {
        let data = '';
        res.setEncoding('utf8');
        res.on('data', (c) => { data += c; if (data.length > 50e6) req.destroy(new Error('réponse trop grande')); });
        res.on('end', () => {
          if (res.statusCode !== 200) return reject(new Error(`HTTP ${res.statusCode}`));
          try { resolve(JSON.parse(data)); } catch { reject(new Error('JSON invalide')); }
        });
      });
      req.on('timeout', () => req.destroy(new Error('délai dépassé')));
      req.on('error', reject);
      req.end(payload);
    });
  }
  if (bridgeOn) {
    const every = Math.max(10, Number(bridge.SyncIntervalSec) || 30) * 1000;
    let wasOnline = null;
    core.every('bridge-sync', every, async () => {
      const ok = await core.sync.push((body) => post('/api/orion/fivem/sync', body));
      if (ok !== wasOnline) core.log.info(ok ? 'pont web : connecté au VPS.' : `pont web : VPS injoignable (${core.sync.state.lastError}), mode autonome.`);
      wasOnline = ok;
    }, 'fivem');
  }

  setInterval(() => { core.tick().catch((e) => core.log.error(e)); }, 1000);

  core.log.info(`prêt (${bridgeOn ? 'mode hybride, VPS ' + apiUrl : 'mode autonome'}).`);
  emit('orion_irs:coreReady');
}

// ---- Sessions et appels (enregistrés tout de suite ; refusent poliment tant que le cœur démarre) ----
// ---- Sessions et appels ------------------------------------------------------------------
const identifierOf = (src) => { try { return global.exports[RES].Orion_GetIdentifier(src) || null; } catch { return null; } };
const ctxOf = (src) => {
  const s = sessions.get(String(src)) || {};
  return { identifier: identifierOf(src), device: s.device || 'tablet', src: Number(src), postId: s.postId || null, postLabel: s.postLabel || null };
};

onNet('orion_irs:rpc', async (reqId, method, params) => {
  const src = global.source;
  if (!core) return emitNet('orion_irs:rpc:res', src, reqId, { error: 'Démarrage en cours, réessayez.', code: 'starting' });
  const res = await core.call(ctxOf(src), String(method || ''), params);
  emitNet('orion_irs:rpc:res', src, reqId, res);
});
on('playerDropped', () => { sessions.delete(String(global.source)); });

global.exports('Orion_SetSession', (src, sess) => {
  if (!sess) sessions.delete(String(src));
  else sessions.set(String(src), { device: sess.device === 'pc' ? 'pc' : 'tablet', postId: sess.postId || null, postLabel: sess.postLabel || null });
});
global.exports('Orion_RoleOf', (identifier, cb) => { if (!core) return cb(false); core.roleOf(identifier).then((r) => cb(r || false), () => cb(false)); });
global.exports('Orion_Call', (src, method, params, cb) => { if (!core) return cb && cb({ error: 'Démarrage en cours.' }); core.call(ctxOf(src), method, params).then((r) => cb && cb(r)); });
global.exports('Orion_SystemCall', (method, params, cb) => {
  if (!core) return cb && cb({ error: 'Démarrage en cours.' });
  core.call({ ...core.SYSTEM }, method, params).then((r) => cb && cb(r));
});
global.exports('Orion_RefreshCharacter', (identifier) => { if (core && core.refreshCharacter) core.refreshCharacter(identifier).catch(() => {}); });
global.exports('Orion_Status', (cb) => cb(core ? core.networkStatus() : { mode: 'starting' }));


// Les exports Lua de game.lua / config_export.lua doivent être enregistrés avant : on attend un tick.
setTimeout(() => { main().catch((e) => console.error('^1[orion_irs] démarrage impossible :^7', e && e.stack || e)); }, 500);
