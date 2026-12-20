// Domaine « mcca » : outils du quotidien du pôle finance (voir ARCHITECTURE.md).
//   home.js            Accueil « Ma journée »
//   documents.js       Rédaction (modèles, variables, relecture, signature, versions, PDF, envoi)
//   investigations.js  Dossiers d'enquête (confidentialité, chronologie, pièces, membres)
//   notes.js           Notes (mentions @agent, épinglées, terrain)
//   agenda.js          Agenda, échéances automatiques, tâches
//   enforcement.js     Contrôles/PV, mises en demeure, amendes, licences, budget, référence légale, conformité patron
//   migrate.js         Reprise des tables M.C.C.A de jdev_irs
import { createLib } from './lib.js';
import registerEnforcement from './enforcement.js';
import registerDocuments from './documents.js';
import registerInvestigations from './investigations.js';
import registerNotes from './notes.js';
import registerAgenda from './agenda.js';
import registerHome from './home.js';
import registerMigration from './migrate.js';

export default async function register(core) {
  const lib = createLib(core);
  registerInvestigations(core, lib);
  registerEnforcement(core, lib);
  registerDocuments(core, lib);
  registerNotes(core, lib);
  registerAgenda(core, lib);
  registerHome(core, lib);
  registerMigration(core, lib);
}
