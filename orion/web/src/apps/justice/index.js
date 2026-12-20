// Apps du domaine « justice / registre » : registre & fiches, Business Lookup (tablette), mandats DOJ,
// séquestres (PC), annonces lb-phone, fiche entreprise du patron.
import { registerApp } from '../../registry.js';
import { RegistryApp, LookupApp, BusinessRegistryApp } from './registry.js';
import { WarrantsApp } from './warrants.js';
import { SeizuresApp, CommsApp } from './operations.js';

registerApp({ id: 'mcca.registry', title: 'Registre & fiches', icon: 'building', group: 'mcca', need: 'mcca.view', devices: ['pc', 'web'], order: 20, component: RegistryApp, size: [1120, 720] });
registerApp({ id: 'mcca.lookup', title: 'Business Lookup', icon: 'magnifier', group: 'mcca', need: 'mcca.view', devices: ['tablet'], order: 20, component: LookupApp });
registerApp({ id: 'justice.warrants', title: 'Mandats DOJ', icon: 'gavel', group: 'justice', need: 'staff', devices: ['pc', 'tablet', 'web'], order: 30, component: WarrantsApp, size: [1060, 680] });
registerApp({ id: 'mcca.seizures', title: 'Séquestres', icon: 'lock', group: 'mcca', need: 'mcca.freeze', devices: ['pc'], order: 60, component: SeizuresApp, size: [1060, 700] });
registerApp({ id: 'mcca.comms', title: 'Annonces entreprises', icon: 'megaphone', group: 'mcca', need: 'mcca.comms', devices: ['pc', 'web'], order: 70, component: CommsApp, size: [1000, 660] });
registerApp({ id: 'business.registry', title: 'Ma fiche au registre', icon: 'briefcase', group: 'business', need: 'boss', devices: ['pc', 'tablet', 'web'], order: 30, component: BusinessRegistryApp, size: [900, 640] });
