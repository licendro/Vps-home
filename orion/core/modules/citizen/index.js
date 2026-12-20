// Domaine « citizen » : Mon espace citoyen (dossiers), services simplifiés, subventions
// (circuit M.C.C.A -> gouverneur), contact entreprise <-> M.C.C.A (tickets, rendez-vous), publications.
// Voir ARCHITECTURE.md (§3, §6, §11).
import registerCases from './cases.js';
import registerSubsidies from './subsidies.js';
import registerContact from './contact.js';
import registerGov from './gov.js';

export default async function register(core) {
  registerCases(core);
  registerSubsidies(core);
  registerContact(core);
  registerGov(core);
}
