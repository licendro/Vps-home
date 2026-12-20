// Domaine « justice / registre » (voir ARCHITECTURE.md §9) :
//   registre des entreprises (orion_companies), fiches particuliers, mandats DOJ et demandes,
//   séquestres (PC uniquement), annonces lb-phone, reprise des tables jdev_irs du domaine.
import registry from './registry.js';
import people from './people.js';
import warrants from './warrants.js';
import seizures from './seizures.js';
import comms from './comms.js';
import migrate from './migrate.js';

export default async function register(core) {
  const reg = registry(core);
  people(core);
  const war = warrants(core, reg);
  const sez = seizures(core, { ...reg, targetLabel: war.targetLabel });
  comms(core, reg);
  const mig = migrate(core, reg);

  // API lisible par les autres domaines (lecture / délégation, pas d'accès direct en écriture aux tables).
  core.registry = {
    get: reg.getCompany,
    publicView: reg.publicCompany,
    setBook: reg.setBook,
    sync: reg.syncRegistry,
  };
  // Outils internes (tests, maintenance).
  core.justice = {
    syncRegistry: reg.syncRegistry,
    applyCase: reg.applyCase,
    checkExpirations: war.checkExpirations,
    sweepSeizures: sez.sweepSeizures,
    migrate: mig.run,
  };
}
