// Apps du domaine « mcca » : registerApp({...}) — voir ../../registry.js et ARCHITECTURE.md.
import { registerApp } from '../../registry.js';
import { HomeApp, AgendaApp, LegalApp, LawsApp, BudgetApp } from './daily.js';
import { InvestigationsApp } from './investigations.js';
import { NotesApp } from './notes.js';
import { ReportsApp } from './reports.js';
import { makeEnforcementApp, ComplianceApp } from './enforcement.js';

const PC_WEB = ['pc', 'web'];
const ALL = ['pc', 'tablet', 'web'];

registerApp({ id: 'mcca.home', title: 'Ma journée', icon: 'home', group: 'mcca', need: 'mcca', devices: PC_WEB, component: HomeApp, order: 1, size: [1000, 680] });
registerApp({ id: 'mcca.agenda', title: 'Agenda', icon: 'calendar', group: 'mcca', need: 'mcca', devices: ALL, component: AgendaApp, order: 5, size: [1000, 640] });
registerApp({ id: 'mcca.reports', title: 'Rédaction', icon: 'file', group: 'mcca', need: 'mcca.reports', devices: PC_WEB, component: ReportsApp, order: 10, size: [1120, 720] });
registerApp({ id: 'mcca.investigations', title: 'Enquêtes', icon: 'search', group: 'mcca', need: 'mcca.investigations', devices: PC_WEB, component: InvestigationsApp, order: 12, size: [1120, 720] });
registerApp({ id: 'mcca.notes', title: 'Notes', icon: 'note', group: 'mcca', need: 'mcca.notes', devices: ALL, component: NotesApp, order: 14, size: [900, 640] });
registerApp({ id: 'mcca.controls', title: 'Contrôles et sanctions', icon: 'shield', group: 'mcca', need: 'mcca.view', devices: PC_WEB, component: makeEnforcementApp('controls'), order: 16, size: [1120, 700] });
// Raccourcis (liens d'échéances / notifications) vers le même écran, onglet ouvert directement.
registerApp({ id: 'mcca.notices', title: 'Mises en demeure', icon: 'alert', group: 'mcca', need: 'mcca.view', devices: PC_WEB, component: makeEnforcementApp('notices'), order: 17, hidden: true, size: [1120, 700] });
registerApp({ id: 'mcca.sanctions', title: 'Amendes', icon: 'alert', group: 'mcca', need: 'mcca.view', devices: PC_WEB, component: makeEnforcementApp('sanctions'), order: 18, hidden: true, size: [1120, 700] });
registerApp({ id: 'mcca.licences', title: 'Licences', icon: 'file', group: 'mcca', need: 'mcca.view', devices: PC_WEB, component: makeEnforcementApp('licences'), order: 19, hidden: true, size: [1120, 700] });
registerApp({ id: 'mcca.budget', title: 'Budget', icon: 'chart', group: 'gov', need: ['mcca.budget', 'governor'], devices: PC_WEB, component: BudgetApp, order: 30, size: [1100, 700] });
registerApp({ id: 'mcca.legal', title: 'Référence légale', icon: 'book', group: 'mcca', need: 'mcca', devices: ALL, component: LegalApp, order: 40, size: [900, 680] });
registerApp({ id: 'citizen.laws', title: 'Lois et règlements', icon: 'book', group: 'citizen', need: 'any', devices: ALL, component: LawsApp, order: 40 });
registerApp({ id: 'business.compliance', title: 'Conformité', icon: 'shield', group: 'business', need: 'boss', devices: ALL, component: ComplianceApp, order: 30 });
