// Apps du domaine « citizen » : Mon espace citoyen, Espace entreprise (subventions, contact),
// M.C.C.A (instruction, subventions, messages & RDV), services simplifiés, Gouvernement.
import { registerApp } from '../../registry.js';
import { CasesApp, DecisionsApp, InfoApp } from './citizen.js';
import { InstructionApp, DeskApp } from './instruction.js';
import { BusinessSubsidiesApp, BusinessContactApp } from './business.js';
import { McSubsidiesApp, InboxApp, ValidationsApp, PublicationsApp } from './staff.js';

const ALL = ['pc', 'tablet', 'web'];
const PC_WEB = ['pc', 'web'];

// Mon espace citoyen
registerApp({ id: 'citizen.cases', title: 'Mes dossiers', icon: 'folder', group: 'citizen', need: 'any', devices: ALL, order: 10, component: CasesApp, size: [1080, 700] });
registerApp({ id: 'citizen.decisions', title: 'Mes décisions', icon: 'seal', group: 'citizen', need: 'any', devices: ALL, order: 20, component: DecisionsApp, size: [1000, 700] });
registerApp({ id: 'citizen.info', title: 'Infos publiques', icon: 'megaphone', group: 'citizen', need: 'any', devices: ALL, order: 30, component: InfoApp, size: [960, 680] });

// Espace entreprise
registerApp({ id: 'business.subsidies', title: 'Subventions', icon: 'coins', group: 'business', need: 'boss', devices: ALL, order: 40, component: BusinessSubsidiesApp, size: [1040, 700] });
registerApp({ id: 'business.contact', title: 'Contacter le M.C.C.A', icon: 'chat', group: 'business', need: 'boss', devices: ALL, order: 50, component: BusinessContactApp, size: [1040, 700] });

// Services simplifiés (aucun accès PC) — un agent M.C.C.A y retrouve aussi ses « dossiers simples » sur tablette
registerApp({ id: 'service.desk', title: 'Dossiers du service', icon: 'inbox', group: 'service', need: 'service.cases', devices: ['tablet', 'web'], order: 10, component: DeskApp, size: [1080, 700] });

// M.C.C.A
registerApp({ id: 'mcca.instruction', title: 'Instruction des dossiers', icon: 'folder', group: 'mcca', need: 'mcca.cases', devices: PC_WEB, order: 30, component: InstructionApp, size: [1120, 720] });
registerApp({ id: 'mcca.subsidies', title: 'Subventions', icon: 'coins', group: 'mcca', need: 'mcca.subsidies', devices: PC_WEB, order: 31, component: McSubsidiesApp, size: [1100, 720] });
registerApp({ id: 'mcca.inbox', title: 'Messages entreprises & RDV', icon: 'mail', group: 'mcca', need: 'mcca', devices: ALL, order: 32, component: InboxApp, size: [1100, 720] });

// Gouvernement
registerApp({ id: 'gov.validations', title: 'Validations financières', icon: 'seal', group: 'gov', need: 'governor', devices: ALL, order: 10, component: ValidationsApp, size: [1080, 700] });
registerApp({ id: 'gov.publications', title: 'Publications', icon: 'megaphone', group: 'gov', need: ['governor', 'mcca.comms'], devices: ALL, order: 20, component: PublicationsApp, size: [1080, 700] });
