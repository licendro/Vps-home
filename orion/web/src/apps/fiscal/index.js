// Apps du domaine « fiscal » : registerApp({...}) — voir ../../registry.js et ARCHITECTURE.md.
import { registerApp } from '../../registry.js';
import { TaxApp, RulesApp, DocsApp } from './business.js';
import { TaxationApp, AssociationsApp, TreasuryApp } from './mcca.js';
import { GovTaxSettingsApp } from './scale.js';

const PC_WEB = ['pc', 'web'];

// Espace entreprise (patron / co-patron) : tablette, site et PC.
registerApp({ id: 'business.tax', title: 'Impôts', icon: 'receipt', group: 'business', need: 'boss', order: 10, component: TaxApp, size: [1040, 700] });
registerApp({ id: 'business.rules', title: 'Règles en vigueur', icon: 'scale', group: 'business', need: 'boss', order: 30, component: RulesApp, size: [960, 640] });
registerApp({ id: 'business.docs', title: 'Courriers reçus', icon: 'mail', group: 'business', need: 'boss', order: 20, component: DocsApp, size: [1000, 660] });

// M.C.C.A — Pôle finance (PC Orion OS + site).
registerApp({ id: 'mcca.taxation', title: 'Fiscalité', icon: 'coins', group: 'mcca', need: 'mcca.tax', devices: PC_WEB, order: 20, component: TaxationApp, size: [1180, 760] });
registerApp({ id: 'mcca.associations', title: 'Associations', icon: 'users', group: 'mcca', need: ['mcca.assoc', 'mcca.tax'], devices: PC_WEB, order: 45, component: AssociationsApp, size: [1000, 660] });
registerApp({ id: 'mcca.treasury', title: 'Trésorerie & mouvements', icon: 'bank', group: 'mcca', need: 'mcca.tax', devices: PC_WEB, order: 25, component: TreasuryApp, size: [1140, 740] });

// Gouverneur : validation du barème (tous appareils).
registerApp({ id: 'gov.taxsettings', title: 'Barème fiscal', icon: 'seal', group: 'gov', need: 'governor', order: 30, component: GovTaxSettingsApp, size: [1040, 700] });
