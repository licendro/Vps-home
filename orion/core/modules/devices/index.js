// Domaine « devices » : postes Orion OS posables (2 au total), 2ᵉ écran visiteur, projection publique.
//
// Le placement passe TOUJOURS par le Lua serveur (server/devices.lua) : il vérifie le rôle, la distance réelle
// et lance le gizmo côté client, puis appelle ces méthodes en « système » (Orion_SystemCall) avec `actor`
// = identifier du joueur (connu du serveur, jamais fourni par le client). Le cœur revérifie le rôle de l'acteur.
//
// État diffusé au jeu : événement serveur local 'orion_irs:devices:state' (FiveM seulement) ; le Lua le recopie
// dans GlobalState pour les clients (props, DUI). Seul le contenu PUBLIC projeté y figure.
import { str, id, bool, oneOf } from '../../lib/validate.js';

/** Contenus projetables (ARCHITECTURE.md § 7). Tout autre kind est refusé, même si un resolver existe. */
export const MIRROR_WHITELIST = ['tax_summary', 'company_public', 'subsidy_notice', 'sanction', 'notice', 'document'];
export const MIRROR_LABELS = {
  tax_summary: "Résumé d'imposition", company_public: 'Fiche publique entreprise', subsidy_notice: 'Avis de subvention',
  sanction: 'Amende', notice: 'Mise en demeure', document: 'Document signé',
};
const MAX_CONTENT = 32000; // octets JSON max projetés
const SYSTEM_ONLY = ['system'];

function coord(v, label) {
  const n = Number(v);
  if (!Number.isFinite(n) || Math.abs(n) > 20000) throw Object.assign(new Error(`${label} invalide.`), { expose: true });
  return Math.round(n * 1000) / 1000;
}
function rot(v) { const n = Number(v); return Number.isFinite(n) ? Math.round((((n % 360) + 360) % 360) * 100) / 100 : 0; }

export default async function register(core) {
  const { store } = core;
  const maxPc = () => Math.max(1, Math.min(10, Number(core.cfg('PC.MaxTotal', 2)) || 2));

  const posts = () => store.find('orion_pc_posts', {}, { order: 'slot' });
  const screenOf = (pcId) => store.findOne('orion_pc_secondary_screens', { pc_id: pcId });

  /** Contexte d'audit pour un acteur désigné par le Lua serveur. */
  async function actorCtx(identifier, need) {
    const who = str(identifier, 100, { required: true, label: 'Acteur' });
    const role = await core.roleOf(who);
    if (!role) core.fail('Personnage introuvable.');
    if (need && !core.has(role, need)) core.fail('Accès refusé.');
    return { identifier: who, device: 'pc', role };
  }

  function publicScreen(s, pcById) {
    const pc = pcById.get(s.pc_id);
    return {
      id: s.id, pcId: s.pc_id, slot: pc ? pc.slot : 1, model: s.model,
      x: s.x, y: s.y, z: s.z, rx: s.rx, ry: s.ry, rz: s.rz, hidden: !!s.hidden,
      content: !s.hidden && s.content_kind ? { kind: s.content_kind, label: MIRROR_LABELS[s.content_kind] || s.content_kind, data: s.content, at: s.projected_at } : null,
    };
  }

  /** État complet pour le jeu (props + écrans). */
  async function state() {
    const list = await posts();
    const byId = new Map(list.map((p) => [p.id, p]));
    const screens = (await store.find('orion_pc_secondary_screens', {})).filter((s) => byId.has(s.pc_id));
    return {
      posts: list.map((p) => ({ id: p.id, slot: p.slot, label: p.label, model: p.model, x: p.x, y: p.y, z: p.z, rx: p.rx, ry: p.ry, rz: p.rz, placedBy: p.placed_by, placedName: p.placed_name })),
      screens: screens.map((s) => publicScreen(s, byId)),
      max: maxPc(),
    };
  }

  async function publish() {
    if (core.origin !== 'fivem' || typeof globalThis.emit !== 'function') return;
    try { globalThis.emit('orion_irs:devices:state', await state()); } catch (e) { core.log.error(`[orion] devices : diffusion de l'état : ${e && e.message || e}`); }
  }
  core.devices = { state, publish, MIRROR_WHITELIST };
  core.on('ready', publish);

  // ---------------------------------------------------------------------------------------
  // Postes Orion OS
  // ---------------------------------------------------------------------------------------
  core.rpc('devices.pc.list', { need: 'mcca', devices: ['pc', 'web', 'tablet'] }, async () => (await state()).posts);
  core.rpc('devices.state', { need: 'mcca', devices: SYSTEM_ONLY }, async () => state());

  core.rpc('devices.pc.place', { need: 'mcca', devices: SYSTEM_ONLY }, async (_ctx, p) => {
    const ctx = await actorCtx(p.actor, 'mcca');
    const row = {
      label: str(p.label, 80) || String(core.cfg('PC.defaultLabel', 'Poste Orion OS')),
      x: coord(p.x, 'Position'), y: coord(p.y, 'Position'), z: coord(p.z, 'Position'),
      rx: rot(p.rx), ry: rot(p.ry), rz: rot(p.rz), placed_by: ctx.identifier, placed_name: ctx.role.name,
    };
    const created = await core.withLock('devices:pc', async () => {
      const list = await posts();
      if (list.length >= maxPc()) core.fail(`Nombre maximal de postes atteint (${maxPc()}).`);
      const used = new Set(list.map((x) => Number(x.slot)));
      let slot = 1;
      while (used.has(slot)) slot++;
      const model = str(p.model, 80) || String(core.cfg(`PC.slots.${slot}.model`, '') || '');
      return store.insert('orion_pc_posts', { ...row, slot, model });
    });
    await core.audit(ctx, 'pc_place', { target: created.label, details: `Poste ${created.slot} posé en ${row.x}, ${row.y}, ${row.z}`, refType: 'pc', refId: created.id });
    await publish();
    return created;
  });

  core.rpc('devices.pc.remove', { need: 'any', devices: SYSTEM_ONLY }, async (_ctx, p) => {
    const ctx = await actorCtx(p.actor);
    const post = await store.get('orion_pc_posts', id(p.id, 'Poste'));
    if (!post) core.fail('Poste introuvable.');
    const r = ctx.role;
    if (post.placed_by !== ctx.identifier && !core.has(r, 'mcca.manage') && !r.admin) core.fail('Seul le poseur, un responsable M.C.C.A ou un administrateur peut retirer ce poste.');
    await store.remove('orion_pc_posts', post.id);
    const scr = await screenOf(post.id);
    if (scr) await store.remove('orion_pc_secondary_screens', scr.id);
    await core.audit(ctx, 'pc_remove', { target: post.label, details: `Poste ${post.slot} retiré`, refType: 'pc', refId: post.id });
    await publish();
    return { ok: true, id: post.id };
  });

  // ---------------------------------------------------------------------------------------
  // 2ᵉ écran visiteur (un par poste)
  // ---------------------------------------------------------------------------------------
  core.rpc('devices.screen.place', { need: 'mcca', devices: SYSTEM_ONLY }, async (_ctx, p) => {
    const ctx = await actorCtx(p.actor, 'mcca');
    const post = await store.get('orion_pc_posts', id(p.postId, 'Poste'));
    if (!post) core.fail('Poste introuvable.');
    const pos = { x: coord(p.x, 'Position'), y: coord(p.y, 'Position'), z: coord(p.z, 'Position'), rx: rot(p.rx), ry: rot(p.ry), rz: rot(p.rz) };
    const maxFrom = Number(core.cfg('Screen.maxFromPc', 8)) || 8;
    if (Math.hypot(pos.x - post.x, pos.y - post.y, pos.z - post.z) > maxFrom) core.fail(`L'écran doit être à moins de ${maxFrom} m du poste.`);
    const model = str(p.model, 80) || String(core.cfg(`Screen.slots.${post.slot}.model`, '') || '');
    const row = await core.withLock('devices:screen:' + post.id, () =>
      store.upsertBy('orion_pc_secondary_screens', { pc_id: post.id }, { ...pos, model, hidden: true, content_kind: null, content_ref: null, content: null, projected_by: null, projected_name: null, projected_at: null, placed_by: ctx.identifier }));
    await core.audit(ctx, 'screen_place', { target: post.label, details: 'Écran visiteur posé (masqué par défaut)', refType: 'pc', refId: post.id });
    await publish();
    return row;
  });

  async function myScreen(ctx, required = true) {
    if (!ctx.postId) core.fail('Session de poste introuvable.');
    const post = await store.get('orion_pc_posts', String(ctx.postId));
    if (!post) core.fail('Poste introuvable.');
    const scr = await screenOf(post.id);
    if (!scr && required) core.fail("Aucun écran visiteur n'est posé pour ce poste.");
    return { post, scr };
  }

  core.rpc('devices.screen.state', { need: 'mcca', devices: ['pc'] }, async (ctx) => {
    const { post, scr } = await myScreen(ctx, false);
    const kinds = MIRROR_WHITELIST.filter((k) => core.mirror.resolvers.has(k)).map((k) => ({ kind: k, label: MIRROR_LABELS[k] }));
    return {
      post: { id: post.id, label: post.label, slot: post.slot },
      screen: scr ? {
        id: scr.id, hidden: !!scr.hidden, placedAt: scr.created_at,
        content: scr.content_kind ? { kind: scr.content_kind, label: MIRROR_LABELS[scr.content_kind] || scr.content_kind, refId: scr.content_ref, data: scr.content, by: scr.projected_name, at: scr.projected_at } : null,
      } : null,
      kinds,
    };
  });

  core.rpc('devices.screen.hide', { need: 'mcca', devices: ['pc'] }, async (ctx, p) => {
    const { post, scr } = await myScreen(ctx);
    const hidden = p.hidden === undefined ? true : bool(p.hidden);
    await store.update('orion_pc_secondary_screens', scr.id, { hidden });
    await core.audit(ctx, hidden ? 'screen_hide' : 'screen_show', { target: post.label, refType: 'pc', refId: post.id });
    await publish();
    return { hidden };
  });

  core.rpc('devices.screen.remove', { need: 'mcca', devices: ['pc'] }, async (ctx) => {
    const { post, scr } = await myScreen(ctx);
    await store.remove('orion_pc_secondary_screens', scr.id);
    await core.audit(ctx, 'screen_remove', { target: post.label, refType: 'pc', refId: post.id });
    await publish();
    return { ok: true };
  });

  // ---------------------------------------------------------------------------------------
  // Projection : liste blanche + resolver du domaine propriétaire ; seule sa sortie est stockée.
  // ---------------------------------------------------------------------------------------
  core.rpc('devices.mirror.project', { need: 'mcca', devices: ['pc'] }, async (ctx, p) => {
    const kind = oneOf(String(p.kind || ''), MIRROR_WHITELIST, 'Contenu');
    const resolver = core.mirror.resolvers.get(kind);
    if (!resolver) core.fail("Ce contenu n'est pas projetable.");
    const refId = str(p.refId, 64, { required: true, label: 'Référence' });
    const { post, scr } = await myScreen(ctx);
    const out = await resolver(refId, ctx);
    if (!out || typeof out !== 'object') core.fail('Contenu introuvable ou non projetable (document non signé, brouillon...).');
    const json = JSON.stringify(out);
    if (json.length > MAX_CONTENT) core.fail('Contenu trop volumineux pour le 2ᵉ écran.');
    const content = JSON.parse(json);
    await store.update('orion_pc_secondary_screens', scr.id, {
      content_kind: kind, content_ref: refId, content, hidden: false,
      projected_by: ctx.identifier, projected_name: ctx.role.name, projected_at: core.now(),
    });
    await core.audit(ctx, 'screen_project', { target: post.label, details: `${MIRROR_LABELS[kind]} (${refId})`, refType: kind, refId: refId.slice(0, 26) });
    await publish();
    return { kind, label: MIRROR_LABELS[kind], data: content };
  });

  core.rpc('devices.mirror.clear', { need: 'mcca', devices: ['pc'] }, async (ctx) => {
    const { post, scr } = await myScreen(ctx);
    await store.update('orion_pc_secondary_screens', scr.id, { content_kind: null, content_ref: null, content: null, projected_at: core.now() });
    await core.audit(ctx, 'screen_clear', { target: post.label, refType: 'pc', refId: post.id });
    await publish();
    return { ok: true };
  });

  core.rpc('devices.mirror.kinds', { need: 'mcca', devices: ['pc'] }, async () =>
    MIRROR_WHITELIST.filter((k) => core.mirror.resolvers.has(k)).map((k) => ({ kind: k, label: MIRROR_LABELS[k] })));
}
