// Domaine « vps » : routes HTTP du cœur sur le VPS (connexion, RPC, synchro FiveM signée, interface).
// Lance une app Express sur un port aléatoire avec une base MariaDB jetable.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { freshDb, TEST_CONFIG } from './helpers.js';
import { createCore } from '../core/index.js';
import { hashPassword } from '../core/modules/base/index.js';
import { createOrionRouter } from '../../backend/src/orion/router.js';
import { mountOrion } from '../../backend/src/orion/index.js';
import { sanitizeForPdf, createPdfRenderer } from '../../backend/src/orion/pdf.js';

const require = createRequire(new URL('../../backend/package.json', import.meta.url));
const express = require('express');

const JWT = 'jwt-secret-de-test-0123456789abcdef0123456789';
const HMAC = 'hmac-secret-de-test-0123456789abcdef01234567';
const quiet = { info() {}, warn() {}, error: (...a) => { if (process.env.ORION_TEST_LOG) console.error(...a); } };

let db, core, servers = [];

async function serve(opts = {}) {
  const app = express();
  app.set('trust proxy', false);
  const router = createOrionRouter({ core, jwtSecret: JWT, fivemSecret: HMAC, log: quiet, loginDelayMs: 5, ...opts });
  mountOrion(app, { router });
  const srv = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
  servers.push(srv);
  const base = `http://127.0.0.1:${srv.address().port}`;
  const call = async (path, { method = 'POST', body, headers = {}, raw } = {}) => {
    const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: raw ?? (body === undefined ? undefined : JSON.stringify(body)) });
    const text = await r.text();
    let json = null; try { json = JSON.parse(text); } catch { /* texte */ }
    return { status: r.status, json, text, headers: r.headers };
  };
  return { base, call, router };
}

const signed = (body, { ts = Math.floor(Date.now() / 1000), secret = HMAC } = {}) => {
  const payload = JSON.stringify(body);
  const sig = crypto.createHmac('sha256', secret).update(String(ts) + payload).digest('hex');
  return { raw: payload, headers: { 'x-ts': String(ts), 'x-sig': sig } };
};

before(async () => {
  db = await freshDb();
  core = createCore({ db, origin: 'vps', config: structuredClone(TEST_CONFIG), log: quiet });
  await core.init();
  // Instantanés du jeu (comme poussés par FiveM) + compte web créé en jeu
  await core.store.upsertBy('orion_game_jobs', { name: 'unemployed' }, { label: 'Sans emploi', grades: [{ grade: 0, name: 'unemployed', label: 'Sans emploi' }] });
  await core.store.upsertBy('orion_game_characters', { identifier: 'char:citizen' }, { firstname: 'Jean', lastname: 'Citoyen', job: 'unemployed' });
  await core.store.insert('orion_accounts', { identifier: 'char:citizen', handle: 'jean.citoyen', name: 'Jean Citoyen', web_hash: hashPassword('motdepasse-solide'), token_version: 0, last_seen: 0, prefs: {} });
  // Compte dont le personnage n'existe plus dans les instantanés
  await core.store.insert('orion_accounts', { identifier: 'char:ghost', handle: 'fantome', name: 'Fantôme', web_hash: hashPassword('motdepasse-solide'), token_version: 0, last_seen: 0, prefs: {} });
});

after(async () => {
  for (const s of servers) await new Promise((ok) => s.close(ok));
  if (db) await db.drop();
});

test('vps : connexion au site, RPC web, révocation', async () => {
  const { call } = await serve();

  // Refus
  let r = await call('/api/orion/auth/login', { body: { handle: 'jean.citoyen', password: 'mauvais' } });
  assert.equal(r.status, 401);
  assert.match(r.json.error, /Identifiants incorrects/);
  assert.equal(r.json.token, undefined);
  r = await call('/api/orion/auth/login', { body: { handle: 'inconnu', password: 'x' } });
  assert.equal(r.status, 401);
  r = await call('/api/orion/auth/login', { body: { handle: ['jean'], password: 'x' } });
  assert.equal(r.status, 400);
  r = await call('/api/orion/auth/login', { body: { handle: 'fantome', password: 'motdepasse-solide' } });
  assert.equal(r.status, 403);

  // Acceptation (identifiant insensible à la casse)
  r = await call('/api/orion/auth/login', { body: { handle: 'Jean.Citoyen', password: 'motdepasse-solide' } });
  assert.equal(r.status, 200);
  assert.ok(r.json.token);
  assert.equal(r.json.handle, 'jean.citoyen');
  assert.equal(r.headers.get('cache-control'), 'no-store');
  const token = r.json.token;
  const auth = { Authorization: `Bearer ${token}` };

  // Audit
  const logs = await core.store.find('orion_audit_log', { action: 'web_login' });
  assert.equal(logs.length, 1);
  assert.equal(logs[0].device, 'web');
  assert.ok((await core.store.find('orion_audit_log', { action: 'web_login_fail' })).length >= 2);

  // RPC avec le device 'web' fixé par le serveur
  r = await call('/api/orion/rpc', { body: { method: 'session.open', params: {} }, headers: auth });
  assert.equal(r.status, 200);
  assert.equal(r.json.data.role.name, 'Jean Citoyen');
  assert.equal(r.json.data.device, 'web');
  // Même route sous /orion/ (base calculée par l'interface)
  r = await call('/orion/api/orion/rpc', { body: { method: 'session.open' }, headers: auth });
  assert.equal(r.status, 200);
  assert.equal(r.json.data.account.handle, 'jean.citoyen');
  // Méthode réservée à un autre appareil : refus lisible
  r = await call('/api/orion/rpc', { body: { method: 'account.setWebPassword', params: { password: 'nouveaumotdepasse' } }, headers: auth });
  assert.equal(r.status, 200);
  assert.equal(r.json.code, 'device');
  r = await call('/api/orion/rpc', { body: { method: 'nexiste.pas' }, headers: auth });
  assert.equal(r.json.error, 'Fonction inconnue.');
  r = await call('/api/orion/rpc', { body: { method: '../etc' }, headers: auth });
  assert.equal(r.status, 400);

  // Sans jeton / jeton falsifié / signé avec un autre secret
  r = await call('/api/orion/rpc', { body: { method: 'session.open' } });
  assert.equal(r.status, 401);
  r = await call('/api/orion/rpc', { body: { method: 'session.open' }, headers: { Authorization: `Bearer ${token.slice(0, -3)}abc` } });
  assert.equal(r.status, 401);
  const jwt = createRequire(new URL('../../backend/package.json', import.meta.url))('jsonwebtoken');
  const acc = await core.store.findOne('orion_accounts', { handle: 'jean.citoyen' });
  const forged = jwt.sign({ aid: acc.id, tv: 0 }, 'autre-secret-0123456789abcdef', { audience: 'orion', issuer: 'orion-vps' });
  r = await call('/api/orion/rpc', { body: { method: 'session.open' }, headers: { Authorization: `Bearer ${forged}` } });
  assert.equal(r.status, 401);

  // Corps trop volumineux
  r = await call('/api/orion/rpc', { raw: JSON.stringify({ method: 'session.open', params: { x: 'a'.repeat(3 * 1024 * 1024) } }), headers: auth });
  assert.equal(r.status, 413);

  // Révocation : token_version change -> 401 immédiat
  await core.store.update('orion_accounts', acc.id, { token_version: 1 });
  r = await call('/api/orion/rpc', { body: { method: 'session.open' }, headers: auth });
  assert.equal(r.status, 401);
  assert.equal(r.json.code, 'auth');
  // Nouvelle connexion -> nouveau jeton valide ; accès web retiré -> 401
  r = await call('/api/orion/auth/login', { body: { handle: 'jean.citoyen', password: 'motdepasse-solide' } });
  const t2 = r.json.token;
  r = await call('/api/orion/rpc', { body: { method: 'session.open' }, headers: { Authorization: `Bearer ${t2}` } });
  assert.equal(r.status, 200);
  await core.store.update('orion_accounts', acc.id, { web_hash: null });
  r = await call('/api/orion/rpc', { body: { method: 'session.open' }, headers: { Authorization: `Bearer ${t2}` } });
  assert.equal(r.status, 401);
  await core.store.update('orion_accounts', acc.id, { web_hash: hashPassword('motdepasse-solide') });
});

test('vps : synchro FiveM signée HMAC (refus, anti-rejeu, application)', async () => {
  const { call } = await serve();
  const now = Date.now();
  const change = {
    tbl: 'orion_notifications', pk: 'NOTIFTEST0000000000000001',
    data: { id: 'NOTIFTEST0000000000000001', identifier: 'char:citizen', title: 'Venue de FiveM', body: 'ok', link: null, read_at: null, created_at: now, updated_at: now, deleted: 0, origin: 'fivem' },
  };
  const body = { cursor: 0, changes: [change] };

  // Signature fausse
  let s = signed(body, { secret: 'mauvais-secret-0123456789abcdef0123456789' });
  let r = await call('/api/orion/fivem/sync', { raw: s.raw, headers: s.headers });
  assert.equal(r.status, 401);
  // Sans en-têtes
  r = await call('/api/orion/fivem/sync', { raw: JSON.stringify(body) });
  assert.equal(r.status, 401);
  // Corps modifié après signature
  s = signed(body);
  r = await call('/api/orion/fivem/sync', { raw: s.raw.replace('Venue', 'Vexue'), headers: s.headers });
  assert.equal(r.status, 401);
  // Horodatage trop vieux (signature pourtant correcte)
  s = signed(body, { ts: Math.floor(Date.now() / 1000) - 120 });
  r = await call('/api/orion/fivem/sync', { raw: s.raw, headers: s.headers });
  assert.equal(r.status, 401);
  assert.match(r.json.error, /Horodatage/);
  assert.equal(await core.store.get('orion_notifications', change.pk), null);

  // Acceptation et application
  s = signed(body);
  r = await call('/api/orion/fivem/sync', { raw: s.raw, headers: s.headers });
  assert.equal(r.status, 200);
  assert.ok(Array.isArray(r.json.changes));
  assert.ok(r.json.changes.some((c) => c.tbl === 'orion_accounts'), 'les changements VPS redescendent');
  assert.ok(typeof r.json.cursor === 'number');
  const n = await core.store.get('orion_notifications', change.pk);
  assert.equal(n.title, 'Venue de FiveM');
  // Rejeu exact refusé
  r = await call('/api/orion/fivem/sync', { raw: s.raw, headers: s.headers });
  assert.equal(r.status, 409);

  // Santé
  r = await call('/api/orion/health', { method: 'GET' });
  assert.equal(r.status, 200);
  assert.equal(r.json.ok, true);
  assert.ok(r.json.lastSync > 0);

  // Pont non configuré
  const off = await serve({ fivemSecret: '' });
  s = signed(body);
  r = await off.call('/api/orion/fivem/sync', { raw: s.raw, headers: s.headers });
  assert.equal(r.status, 503);
});

test('vps : limitation des tentatives de connexion', async () => {
  // Limite par IP
  const a = await serve({ loginLimit: { max: 3 }, lockout: { max: 100 } });
  for (let i = 0; i < 3; i++) {
    const r = await a.call('/api/orion/auth/login', { body: { handle: 'inconnu' + i, password: 'x' } });
    assert.equal(r.status, 401);
  }
  let r = await a.call('/api/orion/auth/login', { body: { handle: 'jean.citoyen', password: 'motdepasse-solide' } });
  assert.equal(r.status, 429);
  assert.match(r.json.error, /Trop de tentatives/);

  // Blocage par identifiant (même avec le bon mot de passe ensuite)
  const b = await serve({ loginLimit: { max: 100 }, lockout: { max: 3 } });
  for (let i = 0; i < 3; i++) await b.call('/api/orion/auth/login', { body: { handle: 'jean.citoyen', password: 'faux' + i } });
  r = await b.call('/api/orion/auth/login', { body: { handle: 'jean.citoyen', password: 'motdepasse-solide' } });
  assert.equal(r.status, 429);
  assert.equal(r.json.code, 'locked');
  // Un autre identifiant n'est pas bloqué
  r = await b.call('/api/orion/auth/login', { body: { handle: 'fantome', password: 'motdepasse-solide' } });
  assert.equal(r.status, 403);

  // Délai minimal anti force brute
  const c = await serve({ loginDelayMs: 250 });
  const t0 = Date.now();
  await c.call('/api/orion/auth/login', { body: { handle: 'inconnu', password: 'x' } });
  assert.ok(Date.now() - t0 >= 240);
});

test('vps : interface servie sous /orion/', async () => {
  const { call } = await serve();
  let r = await fetch((await serve()).base + '/orion', { redirect: 'manual' });
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('location'), '/orion/');
  r = await call('/orion/', { method: 'GET' });
  assert.equal(r.status, 200);
  assert.match(r.text, /app\.js/);
  assert.equal(r.headers.get('cache-control'), 'no-store');
  r = await call('/orion/app.js', { method: 'GET' });
  assert.equal(r.status, 200);
  assert.match(r.headers.get('cache-control'), /max-age=300/);
  r = await call('/orion/%2e%2e/%2e%2e/backend/package.json', { method: 'GET' });
  assert.notEqual(r.status, 200);
  r = await call('/orion/nope.js', { method: 'GET' });
  assert.equal(r.status, 404);
});

test('vps : PDF officiel (assainissement + LibreOffice)', async () => {
  const clean = sanitizeForPdf('<p onclick="x()">Texte</p><script>alert(1)</script><img src="http://evil/x.png"><img src="data:image/png;base64,AAAA"><a href="file:///etc/passwd">lien</a><iframe src="http://x"></iframe>');
  assert.doesNotMatch(clean, /script|onclick|evil|iframe|file:/);
  assert.match(clean, /data:image\/png;base64,AAAA/);
  assert.match(clean, /Texte/);

  // Rendu factice : vérifie l'en-tête officiel et le contrôle de sortie
  let seen = '';
  const fake = createPdfRenderer({ branding: () => ({ gov: 'ÉTAT DE TEST' }), convert: async (html) => { seen = html; return Buffer.from('%PDF-1.7 test'); } });
  const buf = await fake.render('<p>Corps</p>', { title: 'Rapport <b>', number: 'RAP-2026-0002' });
  assert.equal(buf.subarray(0, 4).toString(), '%PDF');
  assert.match(seen, /ÉTAT DE TEST/);
  assert.match(seen, /Rapport &lt;b&gt;/);
  assert.match(seen, /RAP-2026-0002/);
  const bad = createPdfRenderer({ convert: async () => Buffer.from('pas un pdf') });
  await assert.rejects(bad.render('<p>x</p>', { title: 't' }), (e) => e.expose && /PDF/.test(e.message));

  // Vrai LibreOffice si disponible sur la machine
  const { execFileSync } = await import('node:child_process');
  let hasSoffice = true;
  try { execFileSync('soffice', ['--version'], { stdio: 'ignore', timeout: 30000 }); } catch { hasSoffice = false; }
  if (!hasSoffice) return;
  const real = createPdfRenderer();
  const pdf = await real.render('<h2>Constat</h2><p>Contrôle effectué le 20 décembre.</p><table><tr><th>Poste</th><td>1 200 $</td></tr></table>', { title: 'Rapport de contrôle' });
  assert.equal(pdf.subarray(0, 4).toString(), '%PDF');
  assert.ok(pdf.length > 1000);
});
