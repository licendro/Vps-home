// Catalogue des applications. Chaque domaine enregistre ses apps dans web/src/apps/<domaine>/index.js :
//
//   registerApp({
//     id: 'mcca.cases',            // unique, préfixé par le domaine
//     title: 'Dossiers citoyens',
//     icon: 'folder',              // nom d'icône (ui/icons.js)
//     group: 'mcca',               // 'citizen' | 'business' | 'mcca' | 'gov' | 'justice' | 'system'
//     need: 'mcca.cases',          // même syntaxe que le serveur (affichage ; le serveur revérifie)
//     devices: ['pc', 'web'],      // où l'app apparaît : 'pc' | 'tablet' | 'web'
//     component: CasesApp,         // reçoit { params, open(appId, params), close(), session }
//     order: 10,                   // tri dans le menu
//     size: [1000, 680],           // taille initiale de la fenêtre Orion OS (optionnel)
//   });
import { can } from './ui/kit.js';

const apps = new Map();
export function registerApp(app) {
  if (apps.has(app.id)) throw new Error(`app déjà enregistrée : ${app.id}`);
  apps.set(app.id, { devices: ['pc', 'tablet', 'web'], group: 'system', order: 50, need: 'any', ...app });
}
export const getApp = (id) => apps.get(id);

export const GROUPS = {
  citizen: 'Mon espace citoyen',
  business: 'Espace entreprise',
  service: 'Mon service',
  mcca: 'M.C.C.A — Pôle finance',
  justice: 'Justice',
  gov: 'Gouvernement',
  system: 'Système',
};

/** Apps visibles pour cette session (rôle + appareil). */
export function visibleApps(session) {
  if (!session) return [];
  return [...apps.values()]
    .filter((a) => a.devices.includes(session.device) && can(session.role, a.need))
    .sort((a, b) => (a.order - b.order) || a.title.localeCompare(b.title));
}
