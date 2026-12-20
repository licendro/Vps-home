// Adaptateur « jeu » côté FiveM : appelle les exports Lua de server/game.lua (même ressource).
// Toutes les fonctions Lua sont asynchrones avec rappel final : exports.orion_irs:X(args..., cb).
// (Un export Lua appelé depuis JS ne peut pas « yield » : le Lua fait son travail dans un thread et rappelle cb.)

const RES = () => global.GetCurrentResourceName();
function lua(name, ...args) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Lua ${name} : délai dépassé`)), 20000);
    try {
      global.exports[RES()][name](...args, (res) => { clearTimeout(timer); resolve(res); });
    } catch (e) { clearTimeout(timer); reject(e); }
  });
}
// Les tables Lua vides arrivent parfois comme {} au lieu de [] : on normalise.
const list = (v) => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : []);

export function createFivemGame() {
  return {
    canExecute: true,
    getCharacter: (identifier) => lua('Orion_GetCharacter', identifier).then((c) => c || null),
    listCharacters: () => lua('Orion_ListCharacters').then(list),
    searchCharacters: (text, limit = 25) => lua('Orion_SearchCharacters', String(text || ''), limit).then(list),
    listJobs: () => lua('Orion_ListJobs').then((jobs) => list(jobs).map((j) => ({ ...j, grades: list(j.grades) }))),
    listEmployees: (job) => lua('Orion_ListEmployees', job).then(list),
    bankTx: (ownerType, ownerId, since = 0) => lua('Orion_BankTx', ownerType, ownerId, since).then(list),
    bankTxSince: (since) => lua('Orion_BankTxSince', since).then(list),
    isOnline: (identifier) => lua('Orion_IsOnline', identifier).then(Boolean),
    /** action = { id, kind, payload } -> { ok, result?, error?, retry? }. Le Lua est idempotent par action.id. */
    executeAction: (action) => lua('Orion_ExecuteAction', action).then((r) => r || { ok: false, error: 'pas de réponse', retry: true }),
  };
}
