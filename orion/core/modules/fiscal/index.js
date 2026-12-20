// Domaine « fiscal » : impôts hebdomadaires, barème (validation du Gouverneur), associations, livres comptables,
// règles en vigueur, documents envoyés aux entreprises (core.bizdocs), trésorerie & mouvements, moteur de
// versement des subventions, reprise jdev_irs. Voir ARCHITECTURE.md §6 et §11.
import { makeHelpers, T } from './helpers.js';
import registerTax from './tax.js';
import registerScale from './scale.js';
import registerAssoc from './assoc.js';
import registerDocs from './docs.js';
import registerTreasury from './treasury.js';
import registerMigration from './migrate.js';

export default async function register(core) {
  const F = makeHelpers(core);
  // core.bizdocs d'abord : utilisé par les redressements et par les autres domaines.
  const docs = registerDocs(core, F);
  const tax = registerTax(core, F);
  registerScale(core, F);
  registerAssoc(core, F);
  const treasury = registerTreasury(core, F);
  registerMigration(core, F);

  // Barème initial : copie de Config.Tax (FiveM fait foi ; le VPS lit Config.Tax tant qu'aucun barème n'est validé).
  core.on('ready', async () => {
    if (core.origin === 'fivem' && !(await core.store.findOne(T.settings, { k: 'scale' }))) {
      const { donationCap, ...scale } = await F.settings();
      await F.saveSetting('scale', scale);
    }
  });

  // API interne (tâches périodiques, tests, autres hôtes).
  core.fiscal = {
    settings: F.settings, info: tax.info, requestPayment: tax.requestPayment,
    sweepLateFees: tax.sweepLateFees, sweepMissing: tax.sweepMissing,
    sweepSubsidies: treasury.sweepSubsidies, treasurySync: treasury.sync, ledger: treasury.ledger,
    createSubsidyFromRequest: treasury.createFromRequest, sendDocument: docs.send,
  };
}
